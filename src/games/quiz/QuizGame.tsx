import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { IconAlert, IconCheck, IconFlame, IconSparkles } from '../../components/Icons';
import { useApp } from '../../context/AppContext';
import questionsRaw from '../../data/questions.json';
import { GAME_BALANCE, HARD_MAX_SCORE } from '../../lib/constants';

export interface QuizQuestion {
  id: string;
  category: string;
  text: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

interface PreparedQuestion {
  id: string;
  category: string;
  text: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface QuizHudSnapshot {
  score: number;
  timeLeftSec: number;
}

interface QuizGameProps {
  paused: boolean;
  onPauseRequest: () => void;
  onHudChange: (hud: QuizHudSnapshot) => void;
  onGameOver: (finalScore: number) => void;
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function prepareRoundQuestions(): PreparedQuestion[] {
  const pool = questionsRaw as QuizQuestion[];
  const selected = shuffleArray(pool).slice(0, GAME_BALANCE.quiz.questionsPerRound);
  return selected.map((q) => {
    const indexed = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.correctIndex,
    }));
    const shuffled = shuffleArray(indexed);
    return {
      id: q.id,
      category: q.category,
      text: q.text,
      options: shuffled.map((o) => o.text),
      correctOptionIndex: shuffled.findIndex((o) => o.isCorrect),
      explanation: q.explanation,
    };
  });
}

export const QuizGame: React.FC<QuizGameProps> = ({
  paused,
  onPauseRequest,
  onHudChange,
  onGameOver,
}) => {
  const { playSound } = useApp();
  const prefersReducedMotion = useReducedMotion();

  const questions = useMemo(() => prepareRoundQuestions(), []);
  const totalQuestions = questions.length;
  const questionDurationMs = GAME_BALANCE.quiz.secondsPerQuestion * 1000;

  const [countdown, setCountdown] = useState<number>(3);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(questionDurationMs);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [lastEarned, setLastEarned] = useState(0);

  const finishedRef = useRef(false);
  const answerLockRef = useRef(false);
  const scoreRef = useRef(0);

  const currentQuestion = questions[currentIdx];
  const isAnswered = selectedIdx !== null || timedOut;

  // Синхронизация HUD
  useEffect(() => {
    onHudChange({
      score,
      timeLeftSec: Math.ceil(timeLeftMs / 1000),
    });
  }, [score, timeLeftMs, onHudChange]);

  // Автопауза при сворачивании вкладки
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden' && !finishedRef.current) {
        onPauseRequest();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [onPauseRequest]);

  // Обратный отсчёт 3-2-1
  useEffect(() => {
    if (paused || countdown <= 0) return;
    const timer = window.setTimeout(() => {
      setCountdown((c) => c - 1);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [paused, countdown]);

  const advanceNext = useCallback(() => {
    if (finishedRef.current) return;
    if (currentIdx + 1 >= totalQuestions) {
      finishedRef.current = true;
      onGameOver(Math.min(scoreRef.current, HARD_MAX_SCORE.quiz));
      return;
    }
    answerLockRef.current = false;
    setCurrentIdx((i) => i + 1);
    setSelectedIdx(null);
    setTimedOut(false);
    setLastEarned(0);
    setTimeLeftMs(questionDurationMs);
  }, [currentIdx, totalQuestions, onGameOver, questionDurationMs]);

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (paused || countdown > 0 || answerLockRef.current || finishedRef.current) return;
      answerLockRef.current = true;
      setSelectedIdx(optionIndex);

      const isCorrect = optionIndex === currentQuestion.correctOptionIndex;
      if (isCorrect) {
        const speedBonus = Math.round(
          (Math.max(0, timeLeftMs) / questionDurationMs) * GAME_BALANCE.quiz.maxSpeedBonus,
        );
        const streakBonus = Math.min(
          GAME_BALANCE.quiz.streakBonusMax,
          streak * GAME_BALANCE.quiz.streakBonusStep,
        );
        const earned = GAME_BALANCE.quiz.basePoints + speedBonus + streakBonus;
        const nextScore = Math.min(HARD_MAX_SCORE.quiz, scoreRef.current + earned);
        scoreRef.current = nextScore;
        setScore(nextScore);
        setLastEarned(earned);
        setStreak((s) => s + 1);
        playSound(streak + 1 >= 2 ? 'combo' : 'correct');
      } else {
        setLastEarned(0);
        setStreak(0);
        playSound('wrong');
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(120);
        }
      }
    },
    [
      paused,
      countdown,
      currentQuestion,
      timeLeftMs,
      questionDurationMs,
      streak,
      playSound,
    ],
  );

  // Таймер вопроса (на паузе и после ответа остановлен)
  useEffect(() => {
    if (paused || countdown > 0 || isAnswered || finishedRef.current) return;

    let lastTick = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = now - lastTick;
      lastTick = now;
      setTimeLeftMs((prev) => {
        const next = prev - dt;
        if (next <= 0) {
          if (!answerLockRef.current) {
            answerLockRef.current = true;
            setTimedOut(true);
            setStreak(0);
            setLastEarned(0);
            playSound('wrong');
          }
          return 0;
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(timer);
  }, [paused, countdown, isAnswered, playSound]);

  // Автопереход через 3 секунды после ответа (останавливается на паузе)
  useEffect(() => {
    if (paused || !isAnswered || finishedRef.current) return;
    const timer = window.setTimeout(() => {
      advanceNext();
    }, GAME_BALANCE.quiz.explanationAutoAdvanceMs);
    return () => window.clearTimeout(timer);
  }, [paused, isAnswered, advanceNext]);

  // Управление с клавиатуры: 1-4 для ответа, Enter/Space для "Далее"
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (paused || countdown > 0) return;
      if (!isAnswered && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleSelectOption(Number(e.key) - 1);
      } else if (isAnswered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        advanceNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused, countdown, isAnswered, handleSelectOption, advanceNext]);

  if (countdown > 0) {
    return (
      <Card padding="lg" className="min-h-[340px] flex flex-col items-center justify-center text-center gap-3">
        <div className="text-sm font-extrabold uppercase tracking-wider text-eco-700">
          Эко-Викторина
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
          10 вопросов • клавиши 1–4 или касание
        </p>
      </Card>
    );
  }

  const timePct = Math.max(0, Math.min(100, (timeLeftMs / questionDurationMs) * 100));

  return (
    <Card className="game-play-zone space-y-4">
      {/* Прогресс вопроса и серия */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <span className="rounded-pill bg-eco-50 border border-eco-200 px-3 py-1 text-xs font-extrabold text-eco-800">
            Вопрос {currentIdx + 1} / {totalQuestions}
          </span>
          <span className="rounded-pill bg-sun-50 border border-sun-200 px-2.5 py-1 text-xs font-bold text-sun-800 capitalize">
            {currentQuestion.category}
          </span>
        </div>

        {streak >= 2 && (
          <span className="inline-flex items-center gap-1 rounded-pill bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-extrabold text-amber-900">
            <IconFlame size={14} className="text-amber-600" />
            <span>Серия ×{streak}</span>
          </span>
        )}
      </div>

      {/* Полоса таймера */}
      <div className="h-2 w-full rounded-full bg-eco-100 overflow-hidden">
        <div
          className={[
            'h-full rounded-full transition-all duration-100',
            timePct > 35 ? 'bg-eco-500' : 'bg-coral-500',
          ].join(' ')}
          style={{ width: `${timePct}%` }}
        />
      </div>

      {/* Текст вопроса */}
      <h2 className="text-lg sm:text-xl font-extrabold text-ink-primary leading-snug">
        {currentQuestion.text}
      </h2>

      {/* Варианты ответа */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {currentQuestion.options.map((opt, idx) => {
          const isCorrectOption = idx === currentQuestion.correctOptionIndex;
          const isChosen = idx === selectedIdx;

          let styleClass =
            'bg-white border-eco-200 text-ink-primary hover:bg-eco-50 hover:border-eco-400';
          if (isAnswered) {
            if (isCorrectOption) {
              styleClass = 'bg-eco-50 border-eco-500 text-eco-950';
            } else if (isChosen) {
              styleClass = 'bg-coral-50 border-coral-400 text-coral-900';
            } else {
              styleClass = 'bg-surface-muted border-eco-100 text-ink-muted opacity-70';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered || paused}
              onClick={() => handleSelectOption(idx)}
              className={[
                'min-h-[54px] rounded-control border-2 px-3.5 py-2.5 text-left text-sm sm:text-base font-bold transition-colors flex items-center justify-between gap-2.5',
                styleClass,
              ].join(' ')}
            >
              <span className="flex items-start gap-2.5 min-w-0">
                <span className="w-6 h-6 rounded-lg bg-eco-100 text-eco-800 text-xs font-extrabold inline-flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-snug">{opt}</span>
              </span>
              {isAnswered && isCorrectOption && (
                <IconCheck size={18} className="text-eco-600 shrink-0" />
              )}
              {isAnswered && isChosen && !isCorrectOption && (
                <IconAlert size={18} className="text-coral-600 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Пояснение после ответа */}
      {isAnswered && (
        <div
          className={[
            'rounded-control border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3',
            selectedIdx === currentQuestion.correctOptionIndex
              ? 'bg-eco-50 border-eco-200'
              : 'bg-sun-50 border-sun-200',
          ].join(' ')}
        >
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-eco-800">
              <IconSparkles size={14} />
              <span>
                {timedOut
                  ? 'Время вышло'
                  : selectedIdx === currentQuestion.correctOptionIndex
                    ? `Верно! +${lastEarned} очков`
                    : 'Неверно'}
              </span>
            </div>
            <p className="text-sm font-semibold text-ink-primary">{currentQuestion.explanation}</p>
          </div>

          <Button size="sm" onClick={advanceNext} className="shrink-0">
            {currentIdx + 1 >= totalQuestions ? 'Завершить' : 'Далее'}
          </Button>
        </div>
      )}
    </Card>
  );
};
