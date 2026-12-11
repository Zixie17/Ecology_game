import type { GameId } from './types.js';

export const GAME_IDS: GameId[] = ['sorting', 'memory', 'quiz', 'catcher'];

/**
 * Версия клиентских данных в localStorage.
 * При изменении очищает старые тестовые профили, рекорды и кэш на устройствах.
 */
export const DATA_VERSION = '2026-12-clean-v2';

/**
 * Сколько лучших игроков каждой группы суммируются в командном зачёте.
 * Значение 0 означает «считать всех участников группы».
 */
export const GROUP_TOP_N = 10;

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
    basePoints: 10,
    maxComboMultiplier: 4,
    comboThresholds: [
      { streak: 12, multiplier: 4 },
      { streak: 7, multiplier: 3 },
      { streak: 3, multiplier: 2 },
    ] as const,
    magnetDurationSec: 5,
    slowMoDurationSec: 5,
    baseSpawnIntervalMs: 920,
    minSpawnIntervalMs: 460,
    baseFallSpeedPxPerSec: 180,
    maxFallSpeedPxPerSec: 380,
    hardMaxSafetyMargin: 1.2,
  },
} as const;

export function getSortingComboMultiplier(streak: number): number {
  for (const rule of GAME_BALANCE.sorting.comboThresholds) {
    if (streak >= rule.streak) return rule.multiplier;
  }
  return 1;
}

export function getCatcherComboMultiplier(streak: number): number {
  for (const rule of GAME_BALANCE.catcher.comboThresholds) {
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

export function calculateQuizHardMax(): number {
  const { questionsPerRound, basePoints, maxSpeedBonus, streakBonusStep, streakBonusMax } =
    GAME_BALANCE.quiz;
  let total = 0;
  for (let i = 0; i < questionsPerRound; i += 1) {
    const streakBonus = Math.min(streakBonusMax, i * streakBonusStep);
    total += basePoints + maxSpeedBonus + streakBonus;
  }
  return Math.ceil(total * 1.2);
}

export function calculateCatcherHardMax(): number {
  const {
    durationSec,
    minSpawnIntervalMs,
    basePoints,
    maxComboMultiplier,
    hardMaxSafetyMargin,
  } = GAME_BALANCE.catcher;
  const maxItems = Math.ceil((durationSec * 1000) / minSpawnIntervalMs);
  const maxScore = maxItems * basePoints * maxComboMultiplier;
  return Math.ceil(maxScore * hardMaxSafetyMargin);
}

/**
 * Эталонный максимум каждой игры для приведения общего рейтинга к шкале ~1000.
 */
export const REFERENCE_MAX_SCORE: Record<GameId, number> = {
  sorting: 2500,
  catcher: 2500,
  memory: 1000,
  quiz: 2000,
};

/**
 * Жёсткий серверный потолок очков (с запасом от предельной скорости набора за раунд).
 */
export const HARD_MAX_SCORE: Record<GameId, number> = {
  sorting: calculateSortingHardMax(),
  catcher: calculateCatcherHardMax(),
  memory: 1000,
  quiz: calculateQuizHardMax(),
};

/**
 * Лимиты интерфейса, киоска, рейтинга и серверной валидации.
 */
export const UI_LIMITS = {
  nicknameMinLen: 2,
  nicknameMaxLen: 16,
  groupMinLen: 2,
  groupMaxLen: 12,
  leaderboardTopN: 20,
  leaderboardAutoRefreshMs: 10_000,
  kioskIdleTimeoutMs: 60_000,
  scoreSubmitCooldownMs: 5_000,
  ipRateLimitPerMin: 60,
  adminPinFailLimitPerMin: 10,
} as const;

export function normalizeScore(game: GameId, score: number): number {
  const ref = REFERENCE_MAX_SCORE[game];
  if (!ref || score <= 0) return 0;
  return Math.round((score / ref) * 1000);
}
