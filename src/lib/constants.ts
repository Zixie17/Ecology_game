import type { GameId, GameMeta } from '../types';
export {
  calculateCatcherHardMax,
  calculateQuizHardMax,
  calculateSortingHardMax,
  DATA_VERSION,
  GAME_BALANCE,
  GAME_IDS,
  getCatcherComboMultiplier,
  getSortingComboMultiplier,
  getSortingEmptyFieldDelayMs,
  getSortingFallSpeedPctPerSec,
  getSortingMaxActiveItems,
  getSortingSpawnIntervalMs,
  GROUP_TOP_N,
  HARD_MAX_SCORE,
  normalizeScore,
  REFERENCE_MAX_SCORE,
  UI_LIMITS,
} from '../../shared/constants';

export const APP_TITLE = 'EcoArena';
export const APP_SUBTITLE = 'Экологические мини-игры для колледжа';

/**
 * Маршруты, на которых работает киоск-таймер бездействия (60 сек).
 * Во время активной игры и паузы таймер не срабатывает.
 */
export const KIOSK_IDLE_ALLOWED_PATHS = ['/', '/result', '/leaderboard', '/rules'] as const;

export interface GameThemeStyle {
  gradientClass: string;
  badgeClass: string;
  borderHoverClass: string;
  accentBarClass: string;
  buttonVariant: 'primary' | 'secondary';
}

export const GAME_THEME_STYLES: Record<GameId, GameThemeStyle> = {
  sorting: {
    gradientClass: 'from-emerald-500 to-teal-600',
    badgeClass: 'bg-eco-50 text-eco-800 border-eco-200',
    borderHoverClass: 'hover:border-eco-300',
    accentBarClass: 'from-eco-500 via-teal-500 to-eco-400',
    buttonVariant: 'primary',
  },
  memory: {
    gradientClass: 'from-cyan-600 to-teal-600',
    badgeClass: 'bg-teal-50 text-teal-900 border-teal-200',
    borderHoverClass: 'hover:border-teal-300',
    accentBarClass: 'from-cyan-500 via-teal-500 to-emerald-400',
    buttonVariant: 'secondary',
  },
  quiz: {
    gradientClass: 'from-amber-500 to-orange-500',
    badgeClass: 'bg-sun-50 text-sun-800 border-sun-200',
    borderHoverClass: 'hover:border-sun-200',
    accentBarClass: 'from-sun-400 via-amber-500 to-coral-400',
    buttonVariant: 'primary',
  },
  catcher: {
    gradientClass: 'from-lime-600 to-emerald-600',
    badgeClass: 'bg-eco-50 text-eco-800 border-eco-200',
    borderHoverClass: 'hover:border-eco-300',
    accentBarClass: 'from-lime-500 via-eco-500 to-teal-500',
    buttonVariant: 'primary',
  },
};

export const GAMES_META: Record<GameId, GameMeta> = {
  sorting: {
    id: 'sorting',
    title: 'Сортировка мусора',
    subtitle: '120 сек • 3 жизни • 6 баков',
    description:
      'Перетаскивай предметы или нажимай 1–6 (тап по баку), чтобы отправить их в верный контейнер. С 4-го уровня открываются опасные отходы.',
    icon: '',
    accentClass: 'from-emerald-500 to-teal-600',
    badgeText: 'Скорость и реакция',
  },
  memory: {
    id: 'memory',
    title: 'Эко-Мемори',
    subtitle: '3 уровня сетки',
    description: 'Находи пары «предмет — категория» за минимальное число ходов и время.',
    icon: '',
    accentClass: 'from-cyan-600 to-teal-600',
    badgeText: 'Память и логика',
  },
  quiz: {
    id: 'quiz',
    title: 'Эко-Викторина',
    subtitle: '10 вопросов • 15 сек',
    description: 'Отвечай быстро, собирай серию правильных ответов и узнавай факты.',
    icon: '',
    accentClass: 'from-amber-500 to-orange-500',
    badgeText: 'Знания и темп',
  },
  catcher: {
    id: 'catcher',
    title: 'Эко-Ловец',
    subtitle: '120 сек • Canvas',
    description: 'Лови полезные ресурсы корзиной, уклоняйся от мусора и собирай бонусы.',
    icon: '',
    accentClass: 'from-lime-600 to-emerald-600',
    badgeText: 'Ловкость',
  },
};

export const UI_TEXT = {
  nav: {
    play: 'Играть',
    leaderboard: 'Рейтинг',
    rules: 'Как играть',
    home: 'В меню',
    back: 'Назад',
    pause: 'Пауза',
    resume: 'Продолжить',
    restart: 'Заново',
    exit: 'Выйти',
    changeNickname: 'Сменить имя',
    soundOn: 'Звук включён',
    soundOff: 'Звук выключен',
    fullscreenEnter: 'Полный экран',
    fullscreenExit: 'Выйти из полного экрана',
  },
  messages: {
    sharedLeaderboard: 'Рейтинг общий',
    savedLocally: 'Нет связи, результат сохранён на этом устройстве',
    gameDisabled: 'Эта игра временно отключена организатором',
    emptyLeaderboard: 'Пока нет результатов. Станьте первым!',
    notFoundTitle: 'Страница не найдена',
    notFoundBody: 'Похоже, такой страницы в EcoArena нет. Вернёмся в главное меню?',
  },
} as const;
