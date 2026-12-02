import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { KIOSK_IDLE_ALLOWED_PATHS, UI_LIMITS } from '../lib/constants';

/**
 * Киоск-таймер бездействия (60 секунд).
 * Работает только на экранах лобби, результата, рейтинга и правил.
 * Во время активной игры и паузы (/play/*) не срабатывает.
 */
export function useKioskIdle(): void {
  const location = useLocation();
  const navigate = useNavigate();

  const isAllowedRoute = (KIOSK_IDLE_ALLOWED_PATHS as readonly string[]).includes(
    location.pathname,
  );

  useEffect(() => {
    if (!isAllowedRoute) return;

    let timerId = 0;

    const resetTimer = () => {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        if (location.pathname !== '/') {
          navigate('/', { replace: true });
        }
      }, UI_LIMITS.kioskIdleTimeoutMs);
    };

    const events: (keyof WindowEventMap)[] = [
      'pointerdown',
      'mousemove',
      'keydown',
      'touchstart',
      'scroll',
    ];

    resetTimer();
    for (const evt of events) {
      window.addEventListener(evt, resetTimer, { passive: true });
    }

    return () => {
      window.clearTimeout(timerId);
      for (const evt of events) {
        window.removeEventListener(evt, resetTimer);
      }
    };
  }, [isAllowedRoute, location.pathname, navigate]);
}
