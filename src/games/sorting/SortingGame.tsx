import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import {
  WASTE_BINS,
  pickRandomWasteItem,
  type WasteCategory,
  type WasteItem,
} from '../../data/items';
import {
  GAME_BALANCE,
  getSortingComboMultiplier,
  getSortingEmptyFieldDelayMs,
  getSortingFallSpeedPctPerSec,
  getSortingMaxActiveItems,
  getSortingSpawnIntervalMs,
} from '../../lib/constants';
import { BinIcon, WasteItemSvg } from './ItemArt';

export interface SortingHudSnapshot {
  score: number;
  lives: number;
  timeLeftSec: number;
  level: number;
  combo: number;
  multiplier: number;
  hazardousUnlocked: boolean;
}

export interface SortingGameProps {
  paused: boolean;
  onPauseRequest: () => void;
  onHudChange: (hud: SortingHudSnapshot) => void;
  onGameOver: (finalScore: number) => void;
}

interface ActiveEntity {
  uid: number;
  item: WasteItem;
  xPct: number;
  yPct: number;
  isDragging: boolean;
}

interface DragState {
  uid: number;
  pointerId: number;
}

interface FloatingPopup {
  id: number;
  bin: WasteCategory;
  text: string;
  isPositive: boolean;
}

export const SortingGame: React.FC<SortingGameProps> = ({
  paused,
  onPauseRequest,
  onHudChange,
  onGameOver,
}) => {
  const { playSound } = useApp();

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const itemNodeMapRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const binNodeMapRef = useRef<Map<WasteCategory, HTMLButtonElement>>(new Map());

  const itemsRef = useRef<ActiveEntity[]>([]);
  const resolvedIdsRef = useRef<Set<number>>(new Set());
  const nextUidRef = useRef(1);
  const nextPopupIdRef = useRef(1);
  const lastItemIdRef = useRef<string | null>(null);
  const lastSpawnXPctRef = useRef<number>(50);
  const dragRef = useRef<DragState | null>(null);
  const finishedRef = useRef(false);

  const hintTimerRef = useRef<number | null>(null);
  const binFlashTimerRef = useRef<number | null>(null);
  const unlockTimerRef = useRef<number | null>(null);
  const popupTimersRef = useRef<number[]>([]);

  const statsRef = useRef({
    score: 0,
    lives: GAME_BALANCE.sorting.lives as number,
    correctCount: 0,
    streak: 0,
    multiplier: 1,
    level: 1,
    elapsedActiveMs: 0,
    timeLeftSec: GAME_BALANCE.sorting.durationSec as number,
    nextSpawnInMs: GAME_BALANCE.sorting.initialSpawnDelayMs as number,
    hazardousUnlocked: false,
  });

  const [countdown, setCountdown] = useState<number | null>(3);
  const [renderEntities, setRenderEntities] = useState<ActiveEntity[]>([]);
  const [hazardousUnlocked, setHazardousUnlocked] = useState(false);
  const [hoveredBin, setHoveredBin] = useState<WasteCategory | null>(null);
  const [binFeedback, setBinFeedback] = useState<{
    bin: WasteCategory;
    type: 'correct' | 'wrong';
  } | null>(null);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [hintText, setHintText] = useState<string | null>(null);
  const [unlockNotice, setUnlockNotice] = useState(false);
  const [shakeActive, setShakeActive] = useState(false);

  const [hudMirror, setHudMirror] = useState({
    level: 1,
    combo: 0,
    multiplier: 1,
    elapsedActiveSec: 0,
  });

  const emitHud = useCallback(() => {
    const s = statsRef.current;
    onHudChange({
      score: s.score,
      lives: s.lives,
      timeLeftSec: s.timeLeftSec,
      level: s.level,
      combo: s.streak,
      multiplier: s.multiplier,
      hazardousUnlocked: s.hazardousUnlocked,
    });
  }, [onHudChange]);

  const clearFeedbackTimers = useCallback(() => {
    if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    if (binFlashTimerRef.current !== null) window.clearTimeout(binFlashTimerRef.current);
    if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
    for (const id of popupTimersRef.current) {
      window.clearTimeout(id);
    }
    popupTimersRef.current = [];
  }, []);

  useEffect(() => clearFeedbackTimers, [clearFeedbackTimers]);

  const triggerGameOver = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    dragRef.current = null;
    clearFeedbackTimers();
    onGameOver(statsRef.current.score);
  }, [clearFeedbackTimers, onGameOver]);

  const applyDomPosition = useCallback((entity: ActiveEntity) => {
    const node = itemNodeMapRef.current.get(entity.uid);
    const arena = arenaRef.current;
    if (!node || !arena) return;

    const w = arena.clientWidth;
    const h = arena.clientHeight;
    const xPx = (entity.xPct / 100) * w;
    const yPx = (entity.yPct / 100) * h;
    node.style.transform = `translate3d(${xPx}px, ${yPx}px, 0) translate(-50%, -50%)`;
  }, []);

  const syncEntityList = useCallback(() => {
    setRenderEntities([...itemsRef.current]);
  }, []);

  const showHint = useCallback((text: string) => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
    }
    setHintText(text);
    hintTimerRef.current = window.setTimeout(() => {
      setHintText(null);
    }, GAME_BALANCE.sorting.hintDurationMs);
  }, []);

  const flashBin = useCallback((bin: WasteCategory, type: 'correct' | 'wrong') => {
    if (binFlashTimerRef.current !== null) {
      window.clearTimeout(binFlashTimerRef.current);
    }
    setBinFeedback({ bin, type });
    binFlashTimerRef.current = window.setTimeout(() => {
      setBinFeedback(null);
    }, 300);
  }, []);

  const spawnPopup = useCallback((bin: WasteCategory, text: string, isPositive: boolean) => {
    const id = nextPopupIdRef.current++;
    setPopups((prev) => [...prev.slice(-5), { id, bin, text, isPositive }]);
    const timer = window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 650);
    popupTimersRef.current.push(timer);
  }, []);

  const triggerShake = useCallback(() => {
    setShakeActive(false);
    requestAnimationFrame(() => {
      setShakeActive(true);
    });
  }, []);

  const resolveItem = useCallback(
    (uid: number, chosenBin: WasteCategory | 'missed') => {
      if (finishedRef.current) return;
      if (resolvedIdsRef.current.has(uid)) return;

      const idx = itemsRef.current.findIndex((e) => e.uid === uid);
      if (idx === -1) return;

      resolvedIdsRef.current.add(uid);
      const [removed] = itemsRef.current.splice(idx, 1);
      if (dragRef.current?.uid === uid) {
        dragRef.current = null;
        setHoveredBin(null);
      }

      const s = statsRef.current;
      if (chosenBin === removed.item.category) {
        const prevMultiplier = s.multiplier;
        s.streak += 1;
        s.correctCount += 1;
        s.multiplier = getSortingComboMultiplier(s.streak);
        const points = GAME_BALANCE.sorting.basePoints * s.multiplier;
        s.score += points;
        s.level = 1 + Math.floor(s.correctCount / GAME_BALANCE.sorting.levelUpEvery);

        if (s.level >= GAME_BALANCE.sorting.hazardousUnlockLevel && !s.hazardousUnlocked) {
          s.hazardousUnlocked = true;
          setHazardousUnlocked(true);
          setUnlockNotice(true);
          if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
          unlockTimerRef.current = window.setTimeout(() => setUnlockNotice(false), 2600);
        }

        flashBin(chosenBin, 'correct');
        spawnPopup(
          chosenBin,
          s.multiplier > 1 ? `+${points} ×${s.multiplier}` : `+${points}`,
          true,
        );
        playSound(s.multiplier > prevMultiplier ? 'combo' : 'correct');
      } else {
        s.streak = 0;
        s.multiplier = 1;
        s.lives = Math.max(0, s.lives - 1);

        if (chosenBin !== 'missed') {
          flashBin(chosenBin, 'wrong');
          spawnPopup(chosenBin, '−1 ❤️', false);
          playSound('wrong');
        } else {
          playSound('lifeLost');
        }

        showHint(removed.item.hint);
        triggerShake();
      }

      setHudMirror({
        level: s.level,
        combo: s.streak,
        multiplier: s.multiplier,
        elapsedActiveSec: Math.floor(s.elapsedActiveMs / 1000),
      });
      syncEntityList();
      emitHud();

      if (s.lives <= 0) {
        triggerGameOver();
      }
    },
    [emitHud, flashBin, playSound, showHint, spawnPopup, syncEntityList, triggerGameOver, triggerShake],
  );

  const resolveLowestItem = useCallback(
    (binId: WasteCategory) => {
      if (paused || countdown !== null || finishedRef.current) return;
      const candidates = itemsRef.current.filter((e) => !e.isDragging);
      const pool = candidates.length > 0 ? candidates : itemsRef.current;
      if (pool.length === 0) return;

      let lowest = pool[0];
      for (const item of pool) {
        if (item.yPct > lowest.yPct) {
          lowest = item;
        }
      }
      resolveItem(lowest.uid, binId);
    },
    [paused, countdown, resolveItem],
  );

  const findBinAtPoint = useCallback(
    (clientX: number, clientY: number): WasteCategory | null => {
      const hitPad = 8;
      for (const bin of WASTE_BINS) {
        if (bin.id === 'hazardous' && !statsRef.current.hazardousUnlocked) continue;
        const el = binNodeMapRef.current.get(bin.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (
          clientX >= rect.left - hitPad &&
          clientX <= rect.right + hitPad &&
          clientY >= rect.top - hitPad &&
          clientY <= rect.bottom + hitPad
        ) {
          return bin.id;
        }
      }
      return null;
    },
    [],
  );

  // Обратный отсчёт 3, 2, 1 перед стартом
  useEffect(() => {
    if (paused || countdown === null || finishedRef.current) return;
    const timer = window.setTimeout(() => {
      setCountdown((prev) => {
        if (prev === null) return null;
        return prev > 1 ? prev - 1 : null;
      });
    }, 650);
    return () => window.clearTimeout(timer);
  }, [paused, countdown]);

  // Автопауза при сворачивании вкладки или потере фокуса окна
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && !paused && !finishedRef.current) {
        onPauseRequest();
      }
    };
    const handleBlur = () => {
      if (!paused && !finishedRef.current) {
        onPauseRequest();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
    };
  }, [paused, onPauseRequest]);

  // Клавиатура 1-6
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (paused || countdown !== null || finishedRef.current) return;
      if (e.repeat) return;
      const num = Number(e.key);
      if (!Number.isInteger(num) || num < 1 || num > 6) return;
      const bin = WASTE_BINS.find((b) => b.keyNumber === num);
      if (!bin) return;
      if (bin.id === 'hazardous' && !statsRef.current.hazardousUnlocked) return;
      e.preventDefault();
      resolveLowestItem(bin.id);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [paused, countdown, resolveLowestItem]);

  useEffect(() => {
    emitHud();
  }, [emitHud]);

  useEffect(() => {
    for (const entity of itemsRef.current) {
      applyDomPosition(entity);
    }
  }, [renderEntities, applyDomPosition]);

  // Основной игровой цикл requestAnimationFrame с дельтой времени
  useEffect(() => {
    if (paused || countdown !== null || finishedRef.current) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (finishedRef.current) return;
      const dtSec = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const s = statsRef.current;
      const dtMs = dtSec * 1000;
      s.elapsedActiveMs += dtMs;

      const nextTimeLeft = Math.max(
        0,
        Math.ceil(GAME_BALANCE.sorting.durationSec - s.elapsedActiveMs / 1000),
      );
      if (nextTimeLeft !== s.timeLeftSec) {
        s.timeLeftSec = nextTimeLeft;
        setHudMirror((prev) => ({
          ...prev,
          elapsedActiveSec: Math.floor(s.elapsedActiveMs / 1000),
        }));
        emitHud();
        if (nextTimeLeft <= 0) {
          triggerGameOver();
          return;
        }
      }

      if (itemsRef.current.length === 0) {
        const minEmptyWait = getSortingEmptyFieldDelayMs(s.level);
        if (s.nextSpawnInMs > minEmptyWait) {
          s.nextSpawnInMs = minEmptyWait;
        }
      }

      s.nextSpawnInMs -= dtMs;
      if (
        s.nextSpawnInMs <= 0 &&
        itemsRef.current.length < getSortingMaxActiveItems(s.level)
      ) {
        const nextWaste = pickRandomWasteItem(s.hazardousUnlocked, lastItemIdRef.current);
        lastItemIdRef.current = nextWaste.id;

        let xPct = 16 + Math.random() * 68;
        if (Math.abs(xPct - lastSpawnXPctRef.current) < 18) {
          xPct = xPct < 50 ? xPct + 24 : xPct - 24;
        }
        xPct = Math.max(14, Math.min(86, xPct));
        lastSpawnXPctRef.current = xPct;

        itemsRef.current.push({
          uid: nextUidRef.current++,
          item: nextWaste,
          xPct,
          yPct: 8,
          isDragging: false,
        });
        s.nextSpawnInMs = getSortingSpawnIntervalMs(s.level);
        syncEntityList();
      }

      const fallSpeed = getSortingFallSpeedPctPerSec(s.level);
      const missedUids: number[] = [];

      for (const entity of itemsRef.current) {
        if (!entity.isDragging) {
          entity.yPct += fallSpeed * dtSec;
        }
        applyDomPosition(entity);
        if (!entity.isDragging && entity.yPct >= 95) {
          missedUids.push(entity.uid);
        }
      }

      for (const uid of missedUids) {
        resolveItem(uid, 'missed');
        if (finishedRef.current) return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [paused, countdown, applyDomPosition, emitHud, resolveItem, syncEntityList, triggerGameOver]);

  const handleItemPointerDown = (e: React.PointerEvent<HTMLDivElement>, uid: number) => {
    if (paused || countdown !== null || finishedRef.current) return;
    const entity = itemsRef.current.find((item) => item.uid === uid);
    if (!entity) return;

    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    entity.isDragging = true;
    dragRef.current = { uid, pointerId: e.pointerId };
    syncEntityList();
  };

  const handleItemPointerMove = (e: React.PointerEvent<HTMLDivElement>, uid: number) => {
    if (!dragRef.current || dragRef.current.uid !== uid || dragRef.current.pointerId !== e.pointerId) {
      return;
    }
    const arena = arenaRef.current;
    const entity = itemsRef.current.find((item) => item.uid === uid);
    if (!arena || !entity) return;

    const rect = arena.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(6, Math.min(108, ((e.clientY - rect.top) / rect.height) * 100));
    entity.xPct = xPct;
    entity.yPct = yPct;
    applyDomPosition(entity);

    const overBin = findBinAtPoint(e.clientX, e.clientY);
    setHoveredBin((prev) => (prev === overBin ? prev : overBin));
  };

  const handleItemPointerUp = (e: React.PointerEvent<HTMLDivElement>, uid: number) => {
    if (!dragRef.current || dragRef.current.uid !== uid || dragRef.current.pointerId !== e.pointerId) {
      return;
    }
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Захват мог быть снят системой
    }

    const overBin = findBinAtPoint(e.clientX, e.clientY);
    if (overBin) {
      resolveItem(uid, overBin);
      return;
    }

    const entity = itemsRef.current.find((item) => item.uid === uid);
    if (entity) {
      entity.isDragging = false;
      entity.yPct = Math.min(entity.yPct, 82);
      applyDomPosition(entity);
    }
    dragRef.current = null;
    setHoveredBin(null);
    syncEntityList();
  };

  const visibleBins = hazardousUnlocked
    ? WASTE_BINS
    : WASTE_BINS.filter((b) => b.id !== 'hazardous');

  const learningActive = hudMirror.elapsedActiveSec < GAME_BALANCE.sorting.learningDurationSec;

  return (
    <div
      className={[
        'flex-1 min-h-0 flex flex-col gap-2 sm:gap-3',
        shakeActive ? 'eco-shake' : '',
      ].join(' ')}
      onAnimationEnd={() => setShakeActive(false)}
    >
      {/* Статус-лента уровня, комбо и обучения */}
      <div className="flex items-center justify-between gap-2 px-1 text-xs sm:text-sm font-extrabold">
        <div className="inline-flex items-center gap-2 rounded-pill bg-white/90 border border-eco-200 px-3 py-1 text-eco-900 shadow-sm">
          <span>Уровень {hudMirror.level}</span>
          {hudMirror.multiplier > 1 && (
            <span className="rounded-pill bg-sun-100 border border-sun-200 px-2 py-0.5 text-sun-800">
              ×{hudMirror.multiplier} ({hudMirror.combo})
            </span>
          )}
        </div>
        <div className="text-ink-muted font-bold">
          {learningActive
            ? `Подписи: ${GAME_BALANCE.sorting.learningDurationSec - hudMirror.elapsedActiveSec} с`
            : hazardousUnlocked
              ? 'Открыто 6 баков'
              : 'До 6-го бака: ур. 4'}
        </div>
      </div>

      {/* Игровое поле падения */}
      <div
        ref={arenaRef}
        data-testid="sorting-arena"
        className="game-play-zone relative flex-1 min-h-[220px] rounded-card bg-white/85 border border-white shadow-card overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-coral-100/50 to-transparent"
        />

        {/* Неблокирующие подсказки */}
        <div className="pointer-events-none absolute inset-x-3 top-2.5 z-40 flex flex-col items-center gap-1.5">
          <AnimatePresence>
            {hintText && (
              <motion.div
                key="hint"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
                data-testid="sorting-hint"
                className="rounded-pill bg-coral-50/95 border border-coral-200 px-3.5 py-1.5 text-xs sm:text-sm font-extrabold text-coral-800 shadow-sm text-center"
              >
                {hintText}
              </motion.div>
            )}
            {unlockNotice && (
              <motion.div
                key="unlock"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.2 }}
                className="rounded-pill bg-sun-100 border border-sun-300 px-3.5 py-1.5 text-xs sm:text-sm font-extrabold text-sun-900 shadow-sm text-center"
              >
                Уровень 4! Открыт бак «Опасные отходы» (кл. 6)
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Обратный отсчёт 3, 2, 1 */}
        <AnimatePresence>
          {countdown !== null && (
            <motion.div
              key={countdown}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              transition={{ duration: 0.2 }}
              data-testid="sorting-countdown"
              className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-eco-950/15 backdrop-blur-[1px]"
            >
              <div className="w-24 h-24 rounded-full bg-white shadow-elevated border-4 border-eco-500 flex items-center justify-center text-5xl font-extrabold text-eco-700">
                {countdown}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Падающие предметы */}
        {renderEntities.map((entity) => {
          const isBeingDragged = entity.isDragging;
          return (
            <div
              key={entity.uid}
              data-testid="falling-item"
              data-category={entity.item.category}
              ref={(el) => {
                if (el) itemNodeMapRef.current.set(entity.uid, el);
                else itemNodeMapRef.current.delete(entity.uid);
              }}
              onPointerDown={(e) => handleItemPointerDown(e, entity.uid)}
              onPointerMove={(e) => handleItemPointerMove(e, entity.uid)}
              onPointerUp={(e) => handleItemPointerUp(e, entity.uid)}
              onPointerCancel={(e) => handleItemPointerUp(e, entity.uid)}
              style={{
                left: 0,
                top: 0,
                touchAction: 'none',
                zIndex: isBeingDragged ? 30 : 10,
              }}
              className={[
                'absolute cursor-grab active:cursor-grabbing select-none',
                'flex flex-col items-center justify-center rounded-2xl border bg-white px-2.5 py-1.5 shadow-card',
                isBeingDragged
                  ? 'border-eco-500 ring-4 ring-eco-300/40 scale-105'
                  : 'border-eco-100 hover:border-eco-300',
              ].join(' ')}
            >
              <WasteItemSvg
                itemId={entity.item.id}
                className="w-12 h-12 sm:w-14 sm:h-14 pointer-events-none"
              />
              {learningActive && (
                <span className="mt-1 text-xs sm:text-sm font-extrabold text-ink-primary text-center max-w-[120px] leading-tight pointer-events-none">
                  {entity.item.name}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Ряд баков */}
      <div
        className={[
          'grid shrink-0',
          visibleBins.length === 6 ? 'grid-cols-6 gap-1 sm:gap-2.5' : 'grid-cols-5 gap-1.5 sm:gap-2.5',
        ].join(' ')}
      >
        {visibleBins.map((bin) => {
          const isHovered = hoveredBin === bin.id;
          const feedback = binFeedback?.bin === bin.id ? binFeedback.type : null;
          const binPopups = popups.filter((p) => p.bin === bin.id);

          return (
            <div key={bin.id} className="relative">
              {/* Всплывающие очки над баком */}
              <AnimatePresence>
                {binPopups.map((popup) => (
                  <motion.div
                    key={popup.id}
                    initial={{ opacity: 0, y: 4, scale: 0.85 }}
                    animate={{ opacity: 1, y: -22, scale: 1 }}
                    exit={{ opacity: 0, y: -34 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className={[
                      'pointer-events-none absolute left-1/2 -translate-x-1/2 -top-4 z-40 whitespace-nowrap rounded-pill px-2 py-0.5 text-xs sm:text-sm font-extrabold shadow-sm',
                      popup.isPositive
                        ? 'bg-eco-600 text-white'
                        : 'bg-coral-600 text-white',
                    ].join(' ')}
                  >
                    {popup.text}
                  </motion.div>
                ))}
              </AnimatePresence>

              <button
                type="button"
                data-testid={`bin-${bin.id}`}
                ref={(el) => {
                  if (el) binNodeMapRef.current.set(bin.id, el);
                  else binNodeMapRef.current.delete(bin.id);
                }}
                onClick={() => resolveLowestItem(bin.id)}
                aria-label={`${bin.label} (клавиша ${bin.keyNumber})`}
                className={[
                  'w-full min-h-[68px] sm:min-h-[82px] relative flex flex-col items-center justify-center gap-1 rounded-2xl border-2 px-0.5 sm:px-1 py-2 transition-all duration-fast',
                  'active:scale-[0.96]',
                  bin.accentBg,
                  bin.accentBorder,
                  bin.accentText,
                  isHovered ? 'ring-4 ring-eco-400/50 scale-105' : '',
                  feedback === 'correct'
                    ? '!border-eco-500 !bg-eco-100 ring-4 ring-eco-300/60 scale-105'
                    : feedback === 'wrong'
                      ? '!border-coral-500 !bg-coral-100 ring-4 ring-coral-300/60'
                      : '',
                ].join(' ')}
              >
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-flex absolute top-1.5 right-1.5 w-5 h-5 items-center justify-center rounded-md bg-white/90 border border-slate-200 text-[11px] font-extrabold text-slate-700"
                >
                  {bin.keyNumber}
                </span>
                <BinIcon category={bin.id} className="w-7 h-7 sm:w-9 sm:h-9 shrink-0" />
                <span
                  className={[
                    'font-extrabold leading-tight text-center max-w-full tracking-tight',
                    visibleBins.length === 6 ? 'text-[8.5px] sm:text-xs' : 'text-[9.5px] sm:text-xs',
                  ].join(' ')}
                >
                  {bin.shortLabel}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
