import { sendJson, type ApiRequest, type ApiResponse } from './_lib/http.ts';
import { isRedisConfigured } from './_lib/redis.ts';
import { loadConfig } from './_lib/store.ts';

/** GET /api/config — возвращает { enabledGames, hiddenPlayers, competitionFinished } без PIN */
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'GET') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  if (!isRedisConfigured()) {
    sendJson(res, 500, { ok: false, error: 'Database is not configured' });
    return;
  }

  try {
    const config = await loadConfig();
    sendJson(res, 200, {
      enabledGames: config.enabledGames,
      hiddenPlayers: config.hiddenPlayers,
      competitionFinished: config.competitionFinished,
    });
  } catch (err) {
    console.error('[api/config] error:', err);
    sendJson(res, 500, { ok: false, error: 'Internal server error' });
  }
}
