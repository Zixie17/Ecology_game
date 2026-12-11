import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Card } from '../../components/Card';
import { useApp } from '../../context/AppContext';
import {
  GAME_BALANCE,
  HARD_MAX_SCORE,
  getCatcherComboMultiplier,
} from '../../lib/constants';

export interface CatcherHudSnapshot {
  score: number;
  lives: number;
  timeLeftSec: number;
}

interface CatcherGameProps {
  paused: boolean;
  onPauseRequest: () => void;
  onHudChange: (hud: CatcherHudSnapshot) => void;
  onGameOver: (finalScore: number) => void;
}

type EntityKind =
  | 'apple'
  | 'leaf'
  | 'water'
  | 'sun'
  | 'trash'
  | 'oil'
  | 'plastic'
  | 'magnet'
  | 'shield'
  | 'slow';

interface FallingEntity {
  id: number;
  kind: EntityKind;
  category: 'good' | 'bad' | 'bonus';
  x: number; // 0..width
  y: number;
  radius: number;
  speed: number;
}

const GOOD_KINDS: EntityKind[] = ['apple', 'leaf', 'water', 'sun'];
const BAD_KINDS: EntityKind[] = ['trash', 'oil', 'plastic'];
const BONUS_KINDS: EntityKind[] = ['magnet', 'shield', 'slow'];

function drawEntity(ctx: CanvasRenderingContext2D, item: FallingEntity): void {
  const { x, y, radius: r, kind } = item;
  ctx.save();
  ctx.translate(x, y);

  // Круглая подложка для чёткой видимости на проекторе и телефоне
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  if (item.category === 'good') {
    ctx.fillStyle = '#ecfdf5';
    ctx.strokeStyle = '#10b981';
  } else if (item.category === 'bad') {
    ctx.fillStyle = '#fef2f2';
    ctx.strokeStyle = '#ef4444';
  } else {
    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#f59e0b';
  }
  ctx.lineWidth = 2.5;
  ctx.fill();
  ctx.stroke();

  // Векторная иконка внутри
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.round(r * 0.95)}px sans-serif`;

  const symbolMap: Record<EntityKind, { text: string; color: string }> = {
    apple: { text: '🍎', color: '#dc2626' },
    leaf: { text: '🌿', color: '#16a34a' },
    water: { text: '💧', color: '#0284c7' },
    sun: { text: '☀️', color: '#eab308' },
    trash: { text: '🗑️', color: '#475569' },
    oil: { text: '🛢️', color: '#1e293b' },
    plastic: { text: '🧴', color: '#64748b' },
    magnet: { text: '🧲', color: '#dc2626' },
    shield: { text: '🛡️', color: '#0284c7' },
    slow: { text: '⏳', color: '#d97706' },
  };

  const sym = symbolMap[kind];
  ctx.fillStyle = sym.color;
  ctx.fillText(sym.text, 0, 1);

  ctx.restore();
}

export const CatcherGame: React.FC<CatcherGameProps> = ({
  paused,
  onPauseRequest,
  onHudChange,
  onGameOver,
}) => {
  const { playSound } = useApp();
  const prefersReducedMotion = useReducedMotion();

  const [countdown, setCountdown] = useState(3);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const countdownRef = useRef(countdown);
  countdownRef.current = countdown;

  const callbacksRef = useRef({ onHudChange, onGameOver, onPauseRequest, playSound });
  callbacksRef.current = { onHudChange, onGameOver, onPauseRequest, playSound };

  // Обратный отсчёт 3-2-1
  useEffect(() => {
    if (paused || countdown <= 0) return;
    const timer = window.setTimeout(() => {
      setCountdown((c) => c - 1);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [paused, countdown]);

  // Автопауза при сворачивании вкладки
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        callbacksRef.current.onPauseRequest();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Основной игровой цикл Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 340;
    let height = container.clientHeight || 400;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const nextW = Math.max(280, Math.floor(rect.width));
      const nextH = Math.max(260, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(nextW * dpr);
      canvas.height = Math.floor(nextH * dpr);
      canvas.style.width = `${nextW}px`;
      canvas.style.height = `${nextH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Пропорционально переносим корзину при ресайзе/повороте
      if (width > 0) {
        basketX = (basketX / width) * nextW;
      }
      width = nextW;
      height = nextH;
      basketX = Math.max(basketWidth / 2, Math.min(width - basketWidth / 2, basketX));
    };

    const basketWidth = 86;
    const basketHeight = 26;
    let basketX = width / 2;
    let targetPointerX: number | null = null;
    const keys = { left: false, right: false };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(container);
    window.addEventListener('resize', resizeCanvas);

    // Игровое состояние
    let score = 0;
    let lives: number = GAME_BALANCE.catcher.lives;
    let timeLeftSec: number = GAME_BALANCE.catcher.durationSec;
    let elapsedGameSec = 0;
    let streak = 0;
    let magnetLeftSec = 0;
    let slowLeftSec = 0;
    let shieldActive = false;
    let spawnAccumulatorMs = 400;
    let nextEntityId = 1;
    let entities: FallingEntity[] = [];
    let finished = false;
    let lastHudSec = -1;

    const syncHud = () => {
      const roundedSec = Math.max(0, Math.ceil(timeLeftSec));
      if (
        roundedSec !== lastHudSec ||
        true
      ) {
        lastHudSec = roundedSec;
        callbacksRef.current.onHudChange({
          score,
          lives,
          timeLeftSec: roundedSec,
        });
      }
    };
    syncHud();

    // Клавиатура ← → и A/D
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'ф' || e.key === 'Ф') {
        keys.left = true;
        targetPointerX = null;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'в' || e.key === 'В') {
        keys.right = true;
        targetPointerX = null;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'ф' || e.key === 'Ф') {
        keys.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'в' || e.key === 'В') {
        keys.right = false;
      }
    };

    const updatePointerFromEvent = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetPointerX = e.clientX - rect.left;
    };
    const onPointerDown = (e: PointerEvent) => {
      updatePointerFromEvent(e);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || e.buttons > 0) {
        updatePointerFromEvent(e);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);

    const spawnEntity = () => {
      const progress = Math.min(1, elapsedGameSec / GAME_BALANCE.catcher.durationSec);
      const { baseFallSpeedPxPerSec, maxFallSpeedPxPerSec } = GAME_BALANCE.catcher;
      const baseSpeed =
        baseFallSpeedPxPerSec + (maxFallSpeedPxPerSec - baseFallSpeedPxPerSec) * progress;

      const roll = Math.random();
      let category: 'good' | 'bad' | 'bonus';
      let kind: EntityKind;

      if (roll < 0.08) {
        category = 'bonus';
        kind = BONUS_KINDS[Math.floor(Math.random() * BONUS_KINDS.length)];
      } else if (roll < 0.36) {
        category = 'bad';
        kind = BAD_KINDS[Math.floor(Math.random() * BAD_KINDS.length)];
      } else {
        category = 'good';
        kind = GOOD_KINDS[Math.floor(Math.random() * GOOD_KINDS.length)];
      }

      const radius = 20;
      const x = radius + 8 + Math.random() * Math.max(20, width - (radius + 8) * 2);
      entities.push({
        id: nextEntityId++,
        kind,
        category,
        x,
        y: -radius,
        radius,
        speed: baseSpeed * (0.9 + Math.random() * 0.25),
      });
    };

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));

      if (!finished && !pausedRef.current && countdownRef.current <= 0) {
        // Таймеры раунда и бонусов (останавливаются на паузе)
        elapsedGameSec += dt;
        timeLeftSec = Math.max(0, timeLeftSec - dt);
        if (magnetLeftSec > 0) magnetLeftSec = Math.max(0, magnetLeftSec - dt);
        if (slowLeftSec > 0) slowLeftSec = Math.max(0, slowLeftSec - dt);

        // Движение корзины
        const keyboardSpeed = 520;
        if (keys.left) basketX -= keyboardSpeed * dt;
        if (keys.right) basketX += keyboardSpeed * dt;
        if (targetPointerX !== null) {
          const diff = targetPointerX - basketX;
          basketX += diff * Math.min(1, dt * 18);
        }
        basketX = Math.max(basketWidth / 2, Math.min(width - basketWidth / 2, basketX));

        // Спавн предметов
        const progress = Math.min(1, elapsedGameSec / GAME_BALANCE.catcher.durationSec);
        const currentIntervalMs =
          GAME_BALANCE.catcher.baseSpawnIntervalMs -
          (GAME_BALANCE.catcher.baseSpawnIntervalMs - GAME_BALANCE.catcher.minSpawnIntervalMs) *
            progress;
        spawnAccumulatorMs += dt * 1000;
        if (spawnAccumulatorMs >= currentIntervalMs) {
          spawnAccumulatorMs = 0;
          spawnEntity();
        }

        // Обновление падающих объектов
        const basketTop = height - basketHeight - 14;
        const speedFactor = slowLeftSec > 0 ? 0.52 : 1;
        const nextEntities: FallingEntity[] = [];

        for (const item of entities) {
          item.y += item.speed * speedFactor * dt;

          // Магнит притягивает полезные предметы
          if (magnetLeftSec > 0 && item.category === 'good') {
            const dx = basketX - item.x;
            item.x += dx * Math.min(1, dt * 5.5);
          }

          // Проверка столкновения с корзиной
          const hitX = Math.abs(item.x - basketX) <= basketWidth / 2 + item.radius * 0.7;
          const hitY =
            item.y + item.radius >= basketTop && item.y - item.radius <= basketTop + basketHeight;

          if (hitX && hitY) {
            if (item.category === 'good') {
              streak += 1;
              const mult = getCatcherComboMultiplier(streak);
              const pts = GAME_BALANCE.catcher.basePoints * mult;
              score = Math.min(HARD_MAX_SCORE.catcher, score + pts);
              callbacksRef.current.playSound(mult >= 2 ? 'combo' : 'correct');
            } else if (item.category === 'bonus') {
              callbacksRef.current.playSound('combo');
              if (item.kind === 'magnet') magnetLeftSec = GAME_BALANCE.catcher.magnetDurationSec;
              if (item.kind === 'slow') slowLeftSec = GAME_BALANCE.catcher.slowMoDurationSec;
              if (item.kind === 'shield') shieldActive = true;
            } else {
              // Вредный предмет
              if (shieldActive) {
                shieldActive = false;
                callbacksRef.current.playSound('click');
              } else {
                streak = 0;
                lives = Math.max(0, lives - 1);
                callbacksRef.current.playSound('wrong');
                if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
                  navigator.vibrate(140);
                }
              }
            }
            continue;
          }

          // Пропуск за нижний край
          if (item.y - item.radius > height) {
            if (item.category === 'good') {
              streak = 0;
            }
            continue;
          }

          nextEntities.push(item);
        }
        entities = nextEntities;
        syncHud();

        if (lives <= 0 || timeLeftSec <= 0) {
          finished = true;
          callbacksRef.current.onGameOver(Math.min(score, HARD_MAX_SCORE.catcher));
        }
      }

      // Отрисовка сцены
      ctx.clearRect(0, 0, width, height);

      // Фон неба/луга
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#ecfdf5');
      grad.addColorStop(1, '#d1fae5');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Индикаторы активных бонусов
      let badgeX = 12;
      const drawBadge = (label: string, color: string) => {
        ctx.fillStyle = color;
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(label, badgeX, 22);
        badgeX += ctx.measureText(label).width + 14;
      };
      if (shieldActive) drawBadge('🛡️ Щит', '#0369a1');
      if (magnetLeftSec > 0) drawBadge(`🧲 ${Math.ceil(magnetLeftSec)}с`, '#dc2626');
      if (slowLeftSec > 0) drawBadge(`⏳ ${Math.ceil(slowLeftSec)}с`, '#d97706');
      if (streak >= 3) {
        drawBadge(`🔥 ×${getCatcherComboMultiplier(streak)}`, '#047857');
      }

      // Падающие предметы
      for (const item of entities) {
        drawEntity(ctx, item);
      }

      // Корзина
      const bx = basketX - basketWidth / 2;
      const by = height - basketHeight - 14;
      ctx.save();
      ctx.fillStyle = shieldActive ? '#0284c7' : '#059669';
      ctx.strokeStyle = '#064e3b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, basketWidth, basketHeight, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ЭКО', basketX, by + basketHeight / 2);
      ctx.restore();

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <Card padding="none" className="game-play-zone relative overflow-hidden">
      <div
        ref={containerRef}
        className="relative w-full h-[380px] sm:h-[460px] touch-none select-none"
      >
        <canvas ref={canvasRef} className="block w-full h-full touch-none" />

        {countdown > 0 && (
          <div className="absolute inset-0 bg-white/85 backdrop-blur-sm flex flex-col items-center justify-center text-center gap-2 z-10">
            <div className="text-sm font-extrabold uppercase tracking-wider text-eco-700">
              Эко-Ловец
            </div>
            <motion.div
              key={countdown}
              initial={prefersReducedMotion ? undefined : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-6xl font-extrabold text-ink-primary tabular-nums"
            >
              {countdown}
            </motion.div>
            <p className="text-xs sm:text-sm font-semibold text-ink-secondary px-4">
              Лови 🍎🌿💧☀️ • Избегай 🗑️🛢️🧴 • Мышь, палец или ← → / A D
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};
