import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { APP_TITLE, UI_TEXT } from '../lib/constants';
import { getPlayerOverview } from '../lib/storage';
import { useApp } from '../context/AppContext';
import { useFullscreen } from '../hooks/useFullscreen';
import {
  EcoLogoMark,
  IconFullscreenEnter,
  IconFullscreenExit,
  IconStar,
  IconUser,
} from './Icons';
import { SoundToggle } from './SoundToggle';

export interface LayoutProps {
  children: React.ReactNode;
  hideTopBar?: boolean;
  maxWidthClass?: string;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  hideTopBar = false,
  maxWidthClass = 'max-w-6xl',
}) => {
  const { player, playSound } = useApp();
  const location = useLocation();
  const { isFullscreen, isSupported, toggleFullscreen } = useFullscreen();
  const overview = getPlayerOverview(player.playerId);

  return (
    <div className="min-h-screen eco-canvas-bg flex flex-col overflow-x-hidden">
      {/* Мягкий декоративный фон (не нагружает CPU, уважает prefers-reduced-motion) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <svg
          className="eco-float-slow absolute -top-6 right-[6%] w-28 h-28 text-eco-400/20 hidden md:block"
          viewBox="0 0 100 100"
          fill="currentColor"
        >
          <path d="M82 18C48 18 24 37 24 68c0 6 1.5 11.5 4 16.5 6.5-14 19-24 37-32-13.5 10-22.5 21-27.5 32.5 4.8 1.2 10 1.8 15.5 1.8 26 0 43-17.5 43-47 0-7.5-1.4-14.2-4-19-2.8-.6-6.2-.8-10-.8Z" />
        </svg>
        <svg
          className="eco-float-reverse absolute bottom-10 left-[4%] w-24 h-24 text-teal-500/15 hidden lg:block"
          viewBox="0 0 100 100"
          fill="currentColor"
        >
          <circle cx="50" cy="50" r="34" />
        </svg>
      </div>

      {!hideTopBar && (
        <header className="relative z-20 w-full px-3 sm:px-6 pt-3 sm:pt-4 lg:pt-3">
          <div
            className={`${maxWidthClass} mx-auto flex items-center justify-between gap-2 sm:gap-4 rounded-card bg-surface-glass backdrop-blur-md border border-white/90 shadow-card px-3 py-2 sm:px-5 sm:py-2`}
          >
            <Link
              to="/"
              onClick={() => playSound('click')}
              className="inline-flex items-center gap-2 sm:gap-2.5 font-extrabold text-lg sm:text-2xl text-eco-900 tracking-tight hover:text-eco-700 transition-colors shrink-0"
            >
              <EcoLogoMark size={32} className="shrink-0 shadow-sm rounded-xl sm:w-9 sm:h-9" />
              <span>{APP_TITLE}</span>
            </Link>

            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
              {location.pathname !== '/nickname' && (
                <Link
                  to="/nickname"
                  onClick={() => playSound('click')}
                  title={player.name ? UI_TEXT.nav.changeNickname : 'Указать имя'}
                  className="min-h-[48px] inline-flex items-center gap-1.5 sm:gap-2 rounded-control bg-eco-50/90 border border-eco-200/80 px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold text-eco-900 hover:bg-eco-100 hover:border-eco-300 transition-colors max-w-[96px] sm:max-w-none"
                >
                  <IconUser size={17} className="text-eco-700 shrink-0" />
                  {player.name ? (
                    <span className="truncate">
                      {player.name}
                      {player.group ? (
                        <span className="hidden sm:inline text-teal-700"> • {player.group}</span>
                      ) : null}
                    </span>
                  ) : (
                    <span className="hidden sm:inline">Профиль</span>
                  )}
                  {overview.totalNormalized > 0 && (
                    <span className="hidden md:inline-flex items-center gap-1 rounded-pill bg-white px-2 py-0.5 text-xs font-extrabold text-eco-800 border border-eco-200">
                      <IconStar size={13} className="text-sun-500" />
                      {overview.totalNormalized}
                    </span>
                  )}
                </Link>
              )}

              {isSupported && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    void toggleFullscreen();
                  }}
                  aria-label={
                    isFullscreen ? UI_TEXT.nav.fullscreenExit : UI_TEXT.nav.fullscreenEnter
                  }
                  title={
                    isFullscreen ? UI_TEXT.nav.fullscreenExit : UI_TEXT.nav.fullscreenEnter
                  }
                  className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-control border border-eco-200/80 bg-white/90 text-eco-900 shadow-sm hover:bg-eco-50 hover:border-eco-300 active:scale-[0.97] transition-all duration-fast"
                >
                  {isFullscreen ? (
                    <IconFullscreenExit size={20} />
                  ) : (
                    <IconFullscreenEnter size={20} />
                  )}
                </button>
              )}

              <SoundToggle compact />
            </div>
          </div>
        </header>
      )}

      <main className="relative z-10 flex-1 w-full px-3 sm:px-6 py-4 sm:py-5 lg:py-4">
        <div className={`${maxWidthClass} mx-auto w-full`}>{children}</div>
      </main>
    </div>
  );
};
