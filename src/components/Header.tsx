import React from 'react';
import { SoundToggle } from './SoundToggle';
import { UI_TEXT } from '../lib/constants';
import {
  IconArrowLeft,
  IconClock,
  IconHeart,
  IconPause,
  IconPlay,
  IconStar,
} from './Icons';

export interface HeaderProps {
  title: string;
  score: number;
  timeLeftSec?: number | null;
  lives?: number | null;
  maxLives?: number;
  paused?: boolean;
  onTogglePause?: () => void;
  onExit?: () => void;
}

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  score,
  timeLeftSec = null,
  lives = null,
  maxLives = 3,
  paused = false,
  onTogglePause,
  onExit,
}) => {
  const lowTime = timeLeftSec !== null && timeLeftSec <= 15;

  return (
    <header className="w-full rounded-card bg-surface-glass backdrop-blur-md border border-white/80 shadow-card px-3 py-2 sm:px-5 sm:py-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
        {/* Верхняя строка на телефоне: Назад + Заголовок + (на мобильном Пауза/Звук) */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            {onExit && (
              <button
                type="button"
                onClick={onExit}
                aria-label={UI_TEXT.nav.exit}
                className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-control border border-eco-200/80 bg-white text-ink-primary hover:bg-eco-50 active:scale-[0.97] transition-all duration-fast shrink-0"
              >
                <IconArrowLeft size={20} />
              </button>
            )}
            <span className="font-extrabold text-base sm:text-lg text-ink-primary truncate">
              {title}
            </span>
          </div>

          <div className="flex sm:hidden items-center gap-1.5 shrink-0">
            {onTogglePause && (
              <button
                type="button"
                onClick={onTogglePause}
                aria-label={paused ? UI_TEXT.nav.resume : UI_TEXT.nav.pause}
                className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-control border border-eco-200 bg-white text-eco-900 hover:bg-eco-50 active:scale-[0.97] transition-all duration-fast"
              >
                {paused ? <IconPlay size={18} /> : <IconPause size={18} />}
              </button>
            )}
            <SoundToggle compact />
          </div>
        </div>

        {/* Статус (очки, таймер, жизни) + на ПК Пауза/Звук */}
        <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-2.5 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <div
              aria-label={`Очки: ${score}`}
              className="inline-flex items-center gap-1.5 rounded-control bg-eco-50 border border-eco-200 px-2.5 sm:px-3 py-1.5 sm:py-2 text-eco-900 font-extrabold text-sm sm:text-base tabular-nums"
            >
              <IconStar size={17} className="text-sun-500" />
              <span>{score}</span>
            </div>

            {timeLeftSec !== null && (
              <div
                aria-label={`Осталось времени: ${formatTime(timeLeftSec)}`}
                className={[
                  'inline-flex items-center gap-1.5 rounded-control border px-2.5 sm:px-3 py-1.5 sm:py-2 font-extrabold text-sm sm:text-base tabular-nums',
                  lowTime
                    ? 'bg-coral-50 border-coral-200 text-coral-700 animate-pulse'
                    : 'bg-teal-50 border-teal-200 text-teal-900',
                ].join(' ')}
              >
                <IconClock size={17} />
                <span>{formatTime(timeLeftSec)}</span>
              </div>
            )}

            {lives !== null && (
              <div
                aria-label={`Жизни: ${lives} из ${maxLives}`}
                className="inline-flex items-center gap-1 rounded-control bg-coral-50/75 border border-coral-100 px-2.5 py-1.5 sm:py-2"
              >
                {Array.from({ length: maxLives }).map((_, idx) => (
                  <IconHeart
                    key={idx}
                    size={16}
                    className={idx < lives ? 'text-coral-500' : 'text-slate-300'}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-2 shrink-0">
            {onTogglePause && (
              <button
                type="button"
                onClick={onTogglePause}
                aria-label={paused ? UI_TEXT.nav.resume : UI_TEXT.nav.pause}
                className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-control border border-eco-200 bg-white text-eco-900 hover:bg-eco-50 active:scale-[0.97] transition-all duration-fast"
              >
                {paused ? <IconPlay size={18} /> : <IconPause size={18} />}
              </button>
            )}
            <SoundToggle compact />
          </div>
        </div>
      </div>
    </header>
  );
};
