import type { GameId, GameMeta } from '../types';

export const APP_TITLE = 'EcoArena';
export const APP_SUBTITLE = 'Экологические мини-игры для колледжа';

export const GAME_IDS: GameId[] = ['sorting', 'memory', 'quiz', 'catcher'];

/**
 * Параметры раундов и баланса игр.
 */
export const GAME_BALANCE = {
  sorting: {
    durationSec: 120,
    lives: 3,
    learningDurationSec: 20,
    basePoints: 10,
    maxComboMultiplier: 5,
    comboThresholds: [
      { streak: 15, multiplier: 5 },
      { streak: 10, multiplier: 4 },
      { streak: 6, multiplier: 3 },
      { streak: 3, multiplier: 2 },
    ] as const,
    levelUpEvery: 10,
    hazardousUnlockLevel: 4,
    // Кривая появления и падения предметов (легко настраивается)
    baseSpawnIntervalMs: 1900,
    spawnDecayPerLevel: 0.87,
    minSpawnIntervalMs: 750,
    emptyFieldDelayFactor: 0.6,
    minEmptyFieldDelayMs: 650,
    initialSpawnDelayMs: 250,
    baseFallSpeedPctPerSec: 11,
    fallSpeedStepPctPerSec: 2.2,
    maxFallSpeedPctPerSec: 28,
    maxActiveItemsBase: 2,
    maxActiveItemsCap: 4,
    hintDurationMs: 2000,
    hardMaxSafetyMargin: 1.2,
  },
  memory: {
    baseScore: 1000,
    movePenalty: 10,
    secondPenalty: 2,
    minScore: 100,
  },
  quiz: {
    questionsPerRound: 10,
    secondsPerQuestion: 15,
    basePoints: 100,
    maxSpeedBonus: 100,
    streakBonusStep: 20,
    streakBonusMax: 100,
    explanationAutoAdvanceMs: 3000,
  },
  catcher: {
    durationSec: 120,
    lives: 3,
    magnetDurationSec: 5,
  },
} as const;

export function getSortingComboMultiplier(streak: number): number {
  for (const rule of GAME_BALANCE.sorting.comboThresholds) {
    if (streak >= rule.streak) return rule.multiplier;
  }
  return 1;
}

export function getSortingSpawnIntervalMs(level: number): number {
  const { baseSpawnIntervalMs, spawnDecayPerLevel, minSpawnIntervalMs } = GAME_BALANCE.sorting;
  return Math.max(
    minSpawnIntervalMs,
    Math.round(baseSpawnIntervalMs * Math.pow(spawnDecayPerLevel, Math.max(0, level - 1))),
  );
}

export function getSortingEmptyFieldDelayMs(level: number): number {
  const interval = getSortingSpawnIntervalMs(level);
  return Math.max(
    GAME_BALANCE.sorting.minEmptyFieldDelayMs,
    Math.round(interval * GAME_BALANCE.sorting.emptyFieldDelayFactor),
  );
}

export function getSortingFallSpeedPctPerSec(level: number): number {
  const { baseFallSpeedPctPerSec, fallSpeedStepPctPerSec, maxFallSpeedPctPerSec } =
    GAME_BALANCE.sorting;
  return Math.min(
    maxFallSpeedPctPerSec,
    baseFallSpeedPctPerSec + Math.max(0, level - 1) * fallSpeedStepPctPerSec,
  );
}

export function getSortingMaxActiveItems(level: number): number {
  if (level < 3) return GAME_BALANCE.sorting.maxActiveItemsBase;
  if (level < 5) return 3;
  return GAME_BALANCE.sorting.maxActiveItemsCap;
}

/**
 * Расчёт жёсткого потолка очков Игры 1 из реальных параметров баланса + 20% запас:
 * моделируем идеального игрока, мгновенно сортирующего каждый предмет сразу после появления,
 * при минимальной задержке между предметами на каждом уровне за 120 секунд.
 */
export function calculateSortingHardMax(): number {
  const {
    durationSec,
    initialSpawnDelayMs,
    levelUpEvery,
    basePoints,
    hardMaxSafetyMargin,
  } = GAME_BALANCE.sorting;
  let elapsedMs = initialSpawnDelayMs;
  const totalMs = durationSec * 1000;
  let streak = 0;
  let score = 0;

  while (elapsedMs <= totalMs) {
    streak += 1;
    const level = 1 + Math.floor((streak - 1) / levelUpEvery);
    score += basePoints * getSortingComboMultiplier(streak);
    elapsedMs += getSortingEmptyFieldDelayMs(level);
  }

  return Math.ceil(score * hardMaxSafetyMargin);
}

/**
 * Эталонный максимум каждой игры для приведения общего рейтинга к шкале ~1000.
 * Используется в расчёте общего зачёта: сумма нормированных лучших результатов по 4 играм.
 */
export const REFERENCE_MAX_SCORE: Record<GameId, number> = {
  sorting: 2500,
  catcher: 2500,
  memory: 1000,
  quiz: 2000,
};

/**
 * Жёсткий серверный потолок очков (с запасом от предельной скорости набора за раунд).
 * Результаты выше этого значения отклоняются сервером и локальной валидацией.
 */
export const HARD_MAX_SCORE: Record<GameId, number> = {
  sorting: calculateSortingHardMax(),
  catcher: 6500,
  memory: 1000,
  quiz: 3200,
};

/**
 * Лимиты интерфейса, киоска и рейтинга.
 */
export const UI_LIMITS = {
  nicknameMinLen: 2,
  nicknameMaxLen: 16,
  groupMaxLen: 20,
  leaderboardTopN: 20,
  groupsTopN: 10,
  leaderboardAutoRefreshMs: 10_000,
  kioskIdleTimeoutMs: 60_000,
  scoreSubmitCooldownMs: 5_000,
} as const;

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
    savedLocally: 'Результат сохранён на этом устройстве',
    gameDisabled: 'Эта игра временно отключена организатором',
    emptyLeaderboard: 'Пока нет результатов. Станьте первым!',
    notFoundTitle: 'Страница не найдена',
    notFoundBody: 'Похоже, такой страницы в EcoArena нет. Вернёмся в главное меню?',
  },
} as const;

export function normalizeScore(game: GameId, score: number): number {
  const ref = REFERENCE_MAX_SCORE[game];
  if (!ref || score <= 0) return 0;
  return Math.round((score / ref) * 1000);
}
