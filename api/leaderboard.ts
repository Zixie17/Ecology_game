import { GAME_IDS } from '../shared/constants.ts';
import type { GameId, LeaderboardTab } from '../shared/types.ts';
import { buildLeaderboardData } from './_lib/core.ts';
import { getQueryParam, sendJson, type ApiRequest, type ApiResponse } from './_lib/http.ts';
import { isRedisConfigured } from './_lib/redis.ts';
import { loadConfig, loadPlayers } from './_lib/store.ts';

function parseTab(raw: string): LeaderboardTab | null {
  if (!raw || raw === 'all') return 'all';
  if (raw === 'groups') return 'groups';
  if ((GAME_IDS as readonly string[]).includes(raw)) return raw as GameId;
  return null;
}

/** GET /api/leaderboard?game=all|sorting|memory|quiz|catcher */
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'GET') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const tab = parseTab(getQueryParam(req, 'game'));
  if (!tab) {
    sendJson(res, 400, { ok: false, error: 'Invalid game parameter' });
    return;
  }

  if (!isRedisConfigured()) {
    sendJson(res, 500, { ok: false, error: 'Database is not configured' });
    return;
  }

  try {
    const [players, config] = await Promise.all([loadPlayers(), loadConfig()]);
    const data = buildLeaderboardData(players, config, tab);
    sendJson(res, 200, data);
  } catch (err) {
    console.error('[api/leaderboard] error:', err);
    sendJson(res, 500, { ok: false, error: 'Internal server error' });
  }
}
