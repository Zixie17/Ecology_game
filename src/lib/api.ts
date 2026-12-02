import { HARD_MAX_SCORE } from './constants';
import { normalizeGroup } from './group';
import {
  buildLocalLeaderboard,
  clearLocalScores,
  getLocalConfig,
  saveLocalConfig,
  saveLocalScore,
} from './storage';
import type {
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

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      ok?: boolean;
      personalBest?: number;
      rank?: number | null;
      fallback?: boolean;
    };

    if (data.fallback) {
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

    return {
      ok: true,
      savedLocally: false,
      personalBest: data.personalBest ?? local.personalBest,
      isNewRecord: local.isNewRecord,
      rank: data.rank ?? null,
    };
  } catch {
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
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      throw new Error('Non-JSON response');
    }
    const data = (await res.json()) as LeaderboardResponse & { fallback?: boolean };
    if (data.fallback) {
      return buildLocalLeaderboard(tab);
    }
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
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      throw new Error('Non-JSON response');
    }
    const data = (await res.json()) as AppConfig & { fallback?: boolean };
    if (data.fallback) {
      return getLocalConfig();
    }
    const synced = saveLocalConfig({
      disabledGames: data.disabledGames ?? [],
      hiddenPlayers: data.hiddenPlayers ?? [],
    });
    return { ...synced, source: 'api' };
  } catch {
    return getLocalConfig();
  }
}

export async function adminResetLeaderboard(pin: string): Promise<{
  ok: boolean;
  source: 'api' | 'local';
  error?: string;
}> {
  try {
    const res = await fetchWithTimeout('/api/admin/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      throw new Error('API unavailable');
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, source: 'api', error: 'Неверный PIN-код' };
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    clearLocalScores();
    return { ok: true, source: 'api' };
  } catch {
    clearLocalScores();
    return { ok: true, source: 'local' };
  }
}

export async function adminManageConfig(
  pin: string,
  patch: Partial<Pick<AppConfig, 'disabledGames' | 'hiddenPlayers'>>,
): Promise<{ ok: boolean; config: AppConfig; source: 'api' | 'local'; error?: string }> {
  const current = getLocalConfig();
  const nextLocal: AppConfig = {
    disabledGames: patch.disabledGames ?? current.disabledGames,
    hiddenPlayers: patch.hiddenPlayers ?? current.hiddenPlayers,
  };

  try {
    const res = await fetchWithTimeout('/api/admin/manage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin, ...patch }),
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      throw new Error('API unavailable');
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, config: current, source: 'api', error: 'Неверный PIN-код' };
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as { config?: AppConfig };
    const saved = saveLocalConfig(data.config ?? nextLocal);
    return { ok: true, config: { ...saved, source: 'api' }, source: 'api' };
  } catch {
    const saved = saveLocalConfig(nextLocal);
    return { ok: true, config: saved, source: 'local' };
  }
}
