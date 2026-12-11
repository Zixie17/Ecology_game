import { UI_LIMITS } from '../shared/constants.ts';
import { normalizeGroup } from '../shared/group.ts';
import {
  applyPlayerScore,
  computePlayerRankInGame,
  computePlayerTotal,
  validateScoreSubmission,
} from './_lib/core.ts';
import { getClientIp, readBody, sendJson, type ApiRequest, type ApiResponse } from './_lib/http.ts';
import { isRedisConfigured } from './_lib/redis.ts';
import {
  acquirePlayerCooldown,
  checkIpRateLimit,
  incrementTotalPlays,
  loadConfig,
  loadPlayer,
  loadPlayers,
  savePlayer,
} from './_lib/store.ts';

/** POST /api/score — { playerId, name, group, game, score } */
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const body = readBody(req);
  const validation = validateScoreSubmission(body);
  if (!validation.ok) {
    sendJson(res, 400, { ok: false, error: validation.error });
    return;
  }

  if (!isRedisConfigured()) {
    sendJson(res, 500, { ok: false, error: 'Database is not configured' });
    return;
  }

  const submission = validation.data;

  try {
    const config = await loadConfig();
    if (config.competitionFinished) {
      sendJson(res, 403, {
        ok: false,
        error: 'Соревнование завершено. Приём новых результатов остановлен.',
      });
      return;
    }

    const existing = await loadPlayer(submission.playerId);
    if (existing && existing.group && normalizeGroup(existing.group) !== submission.group) {
      sendJson(res, 403, {
        ok: false,
        error: 'Группу может изменить только организатор после первого результата.',
      });
      return;
    }

    const ip = getClientIp(req);
    const ipAllowed = await checkIpRateLimit(
      `eco:rl-ip:${ip}`,
      UI_LIMITS.ipRateLimitPerMin,
      60,
    );
    if (!ipAllowed) {
      sendJson(res, 429, { ok: false, error: 'Too many requests from this IP' });
      return;
    }

    const cooldownSec = Math.ceil(UI_LIMITS.scoreSubmitCooldownMs / 1000);
    const cooldownOk = await acquirePlayerCooldown(submission.playerId, cooldownSec);
    if (!cooldownOk) {
      sendJson(res, 429, { ok: false, error: 'Слишком частая отправка. Подождите 5 секунд.' });
      return;
    }

    const { record, isNewRecord, personalBest } = applyPlayerScore(existing, submission);
    await Promise.all([savePlayer(record), incrementTotalPlays()]);

    const players = await loadPlayers();
    const rank = computePlayerRankInGame(
      players,
      config.hiddenPlayers,
      submission.playerId,
      submission.game,
    );

    sendJson(res, 200, {
      ok: true,
      personalBest,
      isNewRecord,
      rank,
      total: computePlayerTotal(record.bests),
    });
  } catch (err) {
    console.error('[api/score] error:', err);
    sendJson(res, 500, { ok: false, error: 'Internal server error' });
  }
}
