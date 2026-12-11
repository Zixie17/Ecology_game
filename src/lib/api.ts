import { HARD_MAX_SCORE } from './constants';
import { normalizeGroup } from './group';
import {
  buildLocalLeaderboard,
  clearGroupLocked,
  clearLocalScores,
  clearPendingScores,
  enqueuePendingScore,
  getLocalConfig,
  getPendingScores,
  removePendingScore,
  saveLocalConfig,
  saveLocalScore,
  setGroupLocked,
} from './storage';
import type {
  AdminAction,
  AdminPlayerRow,
  AdminStats,
  AppConfig,
  GameId,
  LeaderboardResponse,
  LeaderboardTab,
} from '../types';

export interface SubmitScorePayload {
  playerId: string;
  name: string;
  group: string;
  game: GameId;
  score: number;
}

export interface SubmitScoreResult {
  ok: boolean;
  savedLocally: boolean;
  personalBest: number;
  isNewRecord: boolean;
  rank: number | null;
  error?: string;
}

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 5000,
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

let isFlushingQueue = false;

/**
 * Повторно отправляет результаты, сохранённые локально при отсутствии сети.
 * Отправляет по одному за раз при восстановлении связи, чтобы не упереться в 5-сек cooldown на playerId.
 */
export async function flushPendingScores(): Promise<{ flushed: number; remaining: number }> {
  if (isFlushingQueue) {
    return { flushed: 0, remaining: getPendingScores().length };
  }
  const queue = getPendingScores();
  if (queue.length === 0) {
    return { flushed: 0, remaining: 0 };
  }

  isFlushingQueue = true;
  let flushed = 0;

  try {
    for (const item of queue) {
      try {
        const res = await fetchWithTimeout('/api/score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId: item.playerId,
            name: item.name,
            group: item.group,
            game: item.game,
            score: item.score,
          }),
        });

        const data = await parseJsonSafe<{ ok?: boolean }>(res);
        if (res.ok && data?.ok) {
          removePendingScore(item.id);
          setGroupLocked(item.playerId);
          flushed += 1;
          if (queue.length > 1) break;
        } else if (res.status === 400 || res.status === 403) {
          // Невалидные данные или отказ (соревнование завершено / группа заблокирована) удаляем из очереди
          removePendingScore(item.id);
        } else {
          // 429 или 5xx — оставляем в очереди до следующей попытки
          break;
        }
      } catch {
        // Нет сети — прерываем до следующего раза
        break;
      }
    }
  } finally {
    isFlushingQueue = false;
  }

  return { flushed, remaining: getPendingScores().length };
}

export async function submitScore(payload: SubmitScorePayload): Promise<SubmitScoreResult> {
  const cleanScore = Math.max(0, Math.floor(payload.score));
  const cappedScore = Math.min(cleanScore, HARD_MAX_SCORE[payload.game]);
  const normalizedPayload: SubmitScorePayload = {
    ...payload,
    name: payload.name.trim(),
    group: normalizeGroup(payload.group),
    score: cappedScore,
  };

  // Всегда сохраняем локально, чтобы личный рекорд не терялся даже без сети
  const local = saveLocalScore(normalizedPayload);

  try {
    const res = await fetchWithTimeout('/api/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(normalizedPayload),
    });

    const data = await parseJsonSafe<{
      ok?: boolean;
      personalBest?: number;
      rank?: number | null;
      error?: string;
    }>(res);

    if (!data) {
      throw new Error('API unavailable');
    }

    if (res.status === 400 || res.status === 403) {
      return {
        ok: false,
        savedLocally: true,
        personalBest: local.personalBest,
        isNewRecord: local.isNewRecord,
        rank: null,
        error: data.error ?? 'Результат не принят сервером',
      };
    }

    if (!res.ok || !data.ok) {
      enqueuePendingScore(normalizedPayload);
      const board = buildLocalLeaderboard(normalizedPayload.game);
      const entry = board.entries.find((e) => e.playerId === normalizedPayload.playerId);
      return {
        ok: true,
        savedLocally: true,
        personalBest: local.personalBest,
        isNewRecord: local.isNewRecord,
        rank: entry?.rank ?? null,
        error: data.error,
      };
    }

    setGroupLocked(normalizedPayload.playerId);
    return {
      ok: true,
      savedLocally: false,
      personalBest: data.personalBest ?? local.personalBest,
      isNewRecord: local.isNewRecord,
      rank: data.rank ?? null,
    };
  } catch {
    enqueuePendingScore(normalizedPayload);
    const board = buildLocalLeaderboard(normalizedPayload.game);
    const entry = board.entries.find((e) => e.playerId === normalizedPayload.playerId);
    return {
      ok: true,
      savedLocally: true,
      personalBest: local.personalBest,
      isNewRecord: local.isNewRecord,
      rank: entry?.rank ?? null,
    };
  }
}

export async function fetchLeaderboard(tab: LeaderboardTab): Promise<LeaderboardResponse> {
  const queryGame = tab === 'groups' ? 'all' : tab;
  try {
    const res = await fetchWithTimeout(`/api/leaderboard?game=${encodeURIComponent(queryGame)}`);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await parseJsonSafe<LeaderboardResponse>(res);
    if (!data || !Array.isArray(data.entries)) {
      throw new Error('Invalid leaderboard response');
    }

    // Связь есть — пробуем доотправить отложенные очки
    void flushPendingScores();

    return {
      ...data,
      game: tab,
      source: 'api',
      updatedAt: data.updatedAt ?? Date.now(),
    };
  } catch {
    return buildLocalLeaderboard(tab);
  }
}

export async function fetchConfig(): Promise<AppConfig> {
  try {
    const res = await fetchWithTimeout('/api/config');
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await parseJsonSafe<{
      enabledGames?: GameId[];
      disabledGames?: GameId[];
      hiddenPlayers?: string[];
      competitionFinished?: boolean;
    }>(res);
    if (!data) {
      throw new Error('Invalid config response');
    }

    const synced = saveLocalConfig({
      enabledGames: data.enabledGames,
      disabledGames: data.disabledGames,
      hiddenPlayers: data.hiddenPlayers ?? [],
      competitionFinished: Boolean(data.competitionFinished),
    });
    return { ...synced, source: 'api' };
  } catch {
    return getLocalConfig();
  }
}

async function callAdminApi<T extends { ok?: boolean; error?: string }>(
  pin: string,
  action: AdminAction,
  payload: Record<string, unknown> = {},
): Promise<{ status: number; data: T | null; networkError: boolean }> {
  try {
    const res = await fetchWithTimeout('/api/admin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-pin': pin,
      },
      body: JSON.stringify({ action, ...payload }),
    });
    const data = await parseJsonSafe<T>(res);
    return { status: res.status, data, networkError: !data };
  } catch {
    return { status: 0, data: null, networkError: true };
  }
}

export async function adminVerifyPin(pin: string): Promise<{ ok: boolean; error?: string }> {
  const { status, data, networkError } = await callAdminApi<{ ok?: boolean; error?: string }>(
    pin,
    'verify',
  );
  if (networkError) {
    return { ok: false, error: 'Нет связи с сервером. Проверьте подключение или запуск через vercel dev.' };
  }
  if (status === 401 || status === 429) {
    return { ok: false, error: data?.error ?? 'Неверный PIN-код' };
  }
  if (status >= 400 || !data?.ok) {
    return { ok: false, error: data?.error ?? 'Ошибка сервера' };
  }
  return { ok: true };
}

export async function adminResetLeaderboard(pin: string): Promise<{
  ok: boolean;
  config?: AppConfig;
  error?: string;
}> {
  const { status, data, networkError } = await callAdminApi<{
    ok?: boolean;
    config?: AppConfig;
    error?: string;
  }>(pin, 'reset');
  if (networkError) {
    return { ok: false, error: 'Нет связи с сервером. Рейтинг не сброшен.' };
  }
  if (status >= 400 || !data?.ok) {
    return { ok: false, error: data?.error ?? 'Ошибка сброса рейтинга' };
  }
  clearLocalScores();
  clearPendingScores();
  clearGroupLocked();
  const saved = data.config ? saveLocalConfig(data.config) : undefined;
  return { ok: true, config: saved ? { ...saved, source: 'api' } : undefined };
}

export async function adminSetCompetitionFinished(
  pin: string,
  finished: boolean,
): Promise<{ ok: boolean; config?: AppConfig; error?: string }> {
  const action: AdminAction = finished ? 'finishCompetition' : 'resumeCompetition';
  const { status, data, networkError } = await callAdminApi<{
    ok?: boolean;
    config?: AppConfig;
    error?: string;
  }>(pin, action);
  if (networkError) {
    return { ok: false, error: 'Нет связи с сервером.' };
  }
  if (status >= 400 || !data?.ok || !data.config) {
    return { ok: false, error: data?.error ?? 'Ошибка изменения статуса соревнования' };
  }
  const saved = saveLocalConfig(data.config);
  return { ok: true, config: { ...saved, source: 'api' } };
}

export async function adminSetPlayerGroup(
  pin: string,
  playerId: string,
  group: string,
): Promise<{ ok: boolean; error?: string }> {
  const { status, data, networkError } = await callAdminApi<{ ok?: boolean; error?: string }>(
    pin,
    'setPlayerGroup',
    { playerId, group },
  );
  if (networkError) {
    return { ok: false, error: 'Нет связи с сервером.' };
  }
  if (status >= 400 || !data?.ok) {
    return { ok: false, error: data?.error ?? 'Ошибка изменения группы' };
  }
  return { ok: true };
}

export async function adminMergeGroups(
  pin: string,
  fromGroup: string,
  toGroup: string,
): Promise<{ ok: boolean; mergedCount?: number; targetGroup?: string; error?: string }> {
  const { status, data, networkError } = await callAdminApi<{
    ok?: boolean;
    mergedCount?: number;
    targetGroup?: string;
    error?: string;
  }>(pin, 'mergeGroups', { fromGroup, toGroup });
  if (networkError) {
    return { ok: false, error: 'Нет связи с сервером.' };
  }
  if (status >= 400 || !data?.ok) {
    return { ok: false, error: data?.error ?? 'Ошибка объединения групп' };
  }
  return { ok: true, mergedCount: data.mergedCount ?? 0, targetGroup: data.targetGroup };
}

export async function adminSetGameEnabled(
  pin: string,
  game: GameId,
  enabled: boolean,
): Promise<{ ok: boolean; config?: AppConfig; error?: string }> {
  const { status, data, networkError } = await callAdminApi<{
    ok?: boolean;
    config?: { enabledGames: GameId[]; hiddenPlayers: string[] };
    error?: string;
  }>(pin, 'setGameEnabled', { game, enabled });

  if (networkError) {
    return { ok: false, error: 'Нет связи с сервером. Настройки не изменены.' };
  }
  if (status >= 400 || !data?.ok || !data.config) {
    return { ok: false, error: data?.error ?? 'Ошибка сохранения настроек' };
  }
  const saved = saveLocalConfig(data.config);
  return { ok: true, config: { ...saved, source: 'api' } };
}

export async function adminSetPlayerHidden(
  pin: string,
  playerId: string,
  hidden: boolean,
): Promise<{ ok: boolean; config?: AppConfig; error?: string }> {
  const action: AdminAction = hidden ? 'hidePlayer' : 'unhidePlayer';
  const { status, data, networkError } = await callAdminApi<{
    ok?: boolean;
    config?: { enabledGames: GameId[]; hiddenPlayers: string[] };
    error?: string;
  }>(pin, action, { playerId });

  if (networkError) {
    return { ok: false, error: 'Нет связи с сервером.' };
  }
  if (status >= 400 || !data?.ok || !data.config) {
    return { ok: false, error: data?.error ?? 'Ошибка обновления игрока' };
  }
  const saved = saveLocalConfig(data.config);
  return { ok: true, config: { ...saved, source: 'api' } };
}

export async function adminListPlayers(pin: string): Promise<{
  ok: boolean;
  players: AdminPlayerRow[];
  stats: AdminStats;
  config?: AppConfig;
  error?: string;
}> {
  const { status, data, networkError } = await callAdminApi<{
    ok?: boolean;
    players?: AdminPlayerRow[];
    stats?: AdminStats;
    config?: { enabledGames: GameId[]; hiddenPlayers: string[] };
    error?: string;
  }>(pin, 'listPlayers');

  if (networkError) {
    return {
      ok: false,
      players: [],
      stats: { playersCount: 0, totalPlays: 0 },
      error: 'Нет связи с сервером. Список игроков недоступен.',
    };
  }
  if (status >= 400 || !data?.ok) {
    return {
      ok: false,
      players: [],
      stats: { playersCount: 0, totalPlays: 0 },
      error: data?.error ?? 'Ошибка загрузки списка игроков',
    };
  }

  const savedConfig = data.config ? { ...saveLocalConfig(data.config), source: 'api' as const } : undefined;
  return {
    ok: true,
    players: data.players ?? [],
    stats: data.stats ?? { playersCount: (data.players ?? []).length, totalPlays: 0 },
    config: savedConfig,
  };
}
