import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { IconLeaf, IconRefresh } from '../../components/Icons';
import { useApp } from '../../context/AppContext';
import { WASTE_BINS, WASTE_ITEMS, type WasteCategory } from '../../data/items';
import { GAME_BALANCE, HARD_MAX_SCORE } from '../../lib/constants';
import { WasteItemSvg } from '../sorting/ItemArt';

type DifficultyId = '4x3' | '4x4' | '6x4';

interface DifficultySpec {
  id: DifficultyId;
  label: string;
  pairs: number;
  gridClass: string;
}

const DIFFICULTIES: DifficultySpec[] = [
  { id: '4x3', label: '4×3 (Лёгкий)', pairs: 6, gridClass: 'grid-cols-4' },
  { id: '4x4', label: '4×4 (Средний)', pairs: 8, gridClass: 'grid-cols-4' },
  { id: '6x4', label: '6×4 (Сложный)', pairs: 12, gridClass: 'grid-cols-4 sm:grid-cols-6' },
];

interface MemoryCard {
  uid: string;
  kind: 'item' | 'category';
  category: WasteCategory;
  itemId?: string;
  label: string;
  matched: boolean;
}

export interface MemoryHudSnapshot {
  score: number;
  timeLeftSec: number | null;
}

interface MemoryGameProps {
  paused: boolean;
  onPauseRequest: () => void;
  onHudChange: (hud: MemoryHudSnapshot) => void;
  onGameOver: (finalScore: number) => void;
}

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck(pairsCount: number): MemoryCard[] {
  const binMap = new Map(WASTE_BINS.map((b) => [b.id, b]));
  const pickedItems = shuffle(WASTE_ITEMS).slice(0, pairsCount);
  const cards: MemoryCard[] = [];

  pickedItems.forEach((item, idx) => {
    const bin = binMap.get(item.category);
    cards.push({
      uid: `item_${idx}_${item.id}`,
      kind: 'item',
      category: item.category,
      itemId: item.id,
      label: item.name,
      matched: false,
    });
    cards.push({
      uid: `cat_${idx}_${item.category}`,
      kind: 'category',
      category: item.category,
      label: bin?.shortLabel ?? item.category,
      matched: false,
    });
  });

  return shuffle(cards);
}

function computeMemoryScore(moves: number, elapsedSec: number): number {
  const { baseScore, movePenalty, secondPenalty, minScore } = GAME_BALANCE.memory;
  const raw = baseScore - moves * movePenalty - elapsedSec * secondPenalty;
  return Math.min(HARD_MAX_SCORE.memory, Math.max(minScore, raw));
}

export const MemoryGame: React.FC<MemoryGameProps> = ({
  paused,
  onPauseRequest,
  onHudChange,
  onGameOver,
}) => {
  const { playSound } = useApp();
  const prefersReducedMotion = useReducedMotion();

  const [difficulty, setDifficulty] = useState<DifficultySpec | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [openIndices, setOpenIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const lockRef = useRef(false);
  const finishedRef = useRef(false);
  const checkTimerRef = useRef<number | null>(null);

  const startWithDifficulty = useCallback(
    (spec: DifficultySpec) => {
      playSound('click');
      if (checkTimerRef.current !== null) {
        window.clearTimeout(checkTimerRef.current);
        checkTimerRef.current = null;
      }
      lockRef.current = false;
      finishedRef.current = false;
      setDifficulty(spec);
      setCards(buildDeck(spec.pairs));
      setOpenIndices([]);
      setMoves(0);
      setElapsedSec(0);
      setCountdown(3);
    },
    [playSound],
  );

  // Очистка таймера проверки при размонтировании
  useEffect(() => {
    return () => {
      if (checkTimerRef.current !== null) {
        window.clearTimeout(checkTimerRef.current);
      }
    };
  }, []);

  // Автопауза при сворачивании вкладки
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden' && difficulty && !finishedRef.current) {
        onPauseRequest();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [difficulty, onPauseRequest]);

  // Обратный отсчёт 3-2-1
  useEffect(() => {
    if (paused || countdown <= 0) return;
    const timer = window.setTimeout(() => {
      setCountdown((c) => c - 1);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [paused, countdown]);

  // Секундомер игры
  useEffect(() => {
    if (!difficulty || paused || countdown > 0 || finishedRef.current) return;
    const timer = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [difficulty, paused, countdown]);

  // Обновление HUD
  useEffect(() => {
    if (!difficulty) {
      onHudChange({ score: 0, timeLeftSec: null });
      return;
    }
    onHudChange({
      score: computeMemoryScore(moves, elapsedSec),
      timeLeftSec: elapsedSec,
    });
  }, [difficulty, moves, elapsedSec, onHudChange]);

  const handleCardClick = (index: number) => {
    if (!difficulty || paused || countdown > 0 || lockRef.current || finishedRef.current) return;
    const target = cards[index];
    if (!target || target.matched || openIndices.includes(index)) return;

    playSound('click');
    const nextOpen = [...openIndices, index];
    setOpenIndices(nextOpen);

    if (nextOpen.length < 2) return;

    lockRef.current = true;
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    const [firstIdx, secondIdx] = nextOpen;
    const first = cards[firstIdx];
    const second = cards[secondIdx];
    const isPairMatch =
      first.kind !== second.kind && first.category === second.category;

    if (isPairMatch) {
      playSound('correct');
      const updated = cards.map((c, idx) =>
        idx === firstIdx || idx === secondIdx ? { ...c, matched: true } : c,
      );
      setCards(updated);
      setOpenIndices([]);
      lockRef.current = false;

      if (updated.every((c) => c.matched)) {
        finishedRef.current = true;
        const finalScore = computeMemoryScore(nextMoves, elapsedSec);
        window.setTimeout(() => {
          onGameOver(finalScore);
        }, 420);
      }
    } else {
      playSound('wrong');
      checkTimerRef.current = window.setTimeout(() => {
        setOpenIndices([]);
        lockRef.current = false;
        checkTimerRef.current = null;
      }, 720);
    }
  };

  if (!difficulty) {
    return (
      <Card padding="lg" className="space-y-5 text-center">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-extrabold text-ink-primary">Выберите размер поля</h2>
          <p className="text-sm text-ink-secondary font-semibold">
            Находите пары «предмет — его категория переработки». Чем меньше ходов и времени — тем выше счёт.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {DIFFICULTIES.map((spec) => (
            <button
              key={spec.id}
              type="button"
              onClick={() => startWithDifficulty(spec)}
              className="min-h-[88px] rounded-card border-2 border-eco-200 bg-white hover:bg-eco-50 hover:border-eco-400 p-4 flex flex-col items-center justify-center gap-1 transition-colors shadow-sm"
            >
              <span className="text-lg font-extrabold text-ink-primary">{spec.label}</span>
              <span className="text-xs font-bold text-teal-700">{spec.pairs} пар</span>
            </button>
          ))}
        </div>
      </Card>
    );
  }

  if (countdown > 0) {
    return (
      <Card padding="lg" className="min-h-[320px] flex flex-col items-center justify-center text-center gap-3">
        <div className="text-sm font-extrabold uppercase tracking-wider text-teal-700">
          Эко-Мемори • {difficulty.label}
        </div>
        <motion.div
          key={countdown}
          initial={prefersReducedMotion ? undefined : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-6xl font-extrabold text-ink-primary tabular-nums"
        >
          {countdown}
        </motion.div>
        <p className="text-sm font-semibold text-ink-secondary">
          Соединяй предметы с их баками!
        </p>
      </Card>
    );
  }

  const binMap = new Map(WASTE_BINS.map((b) => [b.id, b]));

  return (
    <Card className="game-play-zone space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-ink-secondary">
          <span className="rounded-pill bg-eco-50 border border-eco-200 px-3 py-1 text-eco-800">
            Ходов: {moves}
          </span>
          <span className="rounded-pill bg-teal-50 border border-teal-200 px-3 py-1 text-teal-800">
            Время: {elapsedSec}с
          </span>
        </div>

        <Button
          size="sm"
          variant="outline"
          onClick={() => startWithDifficulty(difficulty)}
        >
          <IconRefresh size={15} />
          <span>Заново</span>
        </Button>
      </div>

      <div className={`grid ${difficulty.gridClass} gap-2 sm:gap-2.5`}>
        {cards.map((card, idx) => {
          const isFlipped = card.matched || openIndices.includes(idx);
          const bin = binMap.get(card.category);

          return (
            <button
              key={card.uid}
              type="button"
              disabled={isFlipped || paused}
              onClick={() => handleCardClick(idx)}
              aria-label={isFlipped ? card.label : 'Закрытая карточка'}
              className="relative aspect-[4/4.3] min-h-[60px] w-full [perspective:700px] focus:outline-none"
            >
              <div
                className={[
                  'relative w-full h-full rounded-control transition-transform duration-300 [transform-style:preserve-3d]',
                  isFlipped ? '[transform:rotateY(180deg)]' : '',
                ].join(' ')}
              >
                {/* Рубашка карточки */}
                <div className="absolute inset-0 rounded-control border-2 border-eco-300 bg-gradient-to-br from-eco-500 to-teal-600 text-white flex items-center justify-center shadow-sm [backface-visibility:hidden]">
                  <IconLeaf size={22} className="opacity-90" />
                </div>

                {/* Лицевая сторона */}
                <div
                  className={[
                    'absolute inset-0 rounded-control border-2 p-1.5 flex flex-col items-center justify-center text-center gap-1 [backface-visibility:hidden] [transform:rotateY(180deg)]',
                    card.matched
                      ? 'bg-eco-50 border-eco-400 opacity-85'
                      : card.kind === 'category'
                        ? `${bin?.accentBg ?? 'bg-teal-50'} ${bin?.accentBorder ?? 'border-teal-300'}`
                        : 'bg-white border-eco-200',
                  ].join(' ')}
                >
                  {card.kind === 'item' && card.itemId ? (
                    <>
                      <WasteItemSvg itemId={card.itemId} className="w-8 h-8 sm:w-10 sm:h-10 shrink-0" />
                      <span className="text-[10px] sm:text-xs font-extrabold text-ink-primary leading-tight line-clamp-2">
                        {card.label}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                        Бак
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-extrabold leading-tight ${bin?.accentText ?? 'text-ink-primary'}`}
                      >
                        {card.label}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
};
