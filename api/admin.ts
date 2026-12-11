import { GAME_IDS, UI_LIMITS } from '../shared/constants.js';
import { normalizeGroup } from '../shared/group.js';
import { validateGroup } from '../shared/profanity.js';
import type { AdminAction, GameId } from '../shared/types.js';
import { getAdminPinFromRequest, verifyAdminPin } from './_lib/auth.js';
import { buildAdminPlayersList } from './_lib/core.js';
import { getClientIp, readBody, sendJson, type ApiRequest, type ApiResponse } from './_lib/http.js';
import { isRedisConfigured } from './_lib/redis.js';
import {
  clearIpFailure,
  getIpCounter,
  loadConfig,
  loadPlayer,
  loadPlayers,
  loadTotalPlays,
  recordIpFailure,
  resetLeaderboard,
  saveConfig,
  savePlayer,
  savePlayersBulk,
} from './_lib/store.js';

const VALID_ACTIONS: readonly AdminAction[] = [
  'verify',
  'reset',
  'hidePlayer',
  'unhidePlayer',
  'setGameEnabled',
  'listPlayers',
  'finishCompetition',
  'resumeCompetition',
  'setPlayerGroup',
  'mergeGroups',
];

/**
 * POST /api/admin
 * Заголовок: x-admin-pin
 */
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const ip = getClientIp(req);
  const failKey = `eco:rl-admin-ip:${ip}`;

  try {
    if (isRedisConfigured()) {
      const failCount = await getIpCounter(failKey);
      if (failCount >= UI_LIMITS.adminPinFailLimitPerMin) {
        sendJson(res, 429, {
          ok: false,
          error: 'Слишком много неверных попыток. Подождите минуту.',
        });
        return;
      }
    }

    const pin = getAdminPinFromRequest(req);
    if (!verifyAdminPin(pin)) {
      if (isRedisConfigured()) {
        const nextFails = await recordIpFailure(failKey, 60);
        if (nextFails > UI_LIMITS.adminPinFailLimitPerMin) {
          sendJson(res, 429, {
            ok: false,
            error: 'Слишком много неверных попыток. Подождите минуту.',
          });
          return;
        }
      }
      sendJson(res, 401, { ok: false, error: 'Неверный PIN-код' });
      return;
    }

    if (isRedisConfigured()) {
      await clearIpFailure(failKey);
    }

    const body = readBody(req);
    const action = body.action;
    if (typeof action !== 'string' || !(VALID_ACTIONS as readonly string[]).includes(action)) {
      sendJson(res, 400, { ok: false, error: 'Invalid action' });
      return;
    }

    if (action === 'verify') {
      sendJson(res, 200, { ok: true });
      return;
    }

    if (!isRedisConfigured()) {
      sendJson(res, 500, { ok: false, error: 'Database is not configured' });
      return;
    }

    if (action === 'reset') {
      const cleanConfig = await resetLeaderboard();
      sendJson(res, 200, { ok: true, config: cleanConfig });
      return;
    }

    if (action === 'finishCompetition' || action === 'resumeCompetition') {
      const config = await loadConfig();
      const saved = await saveConfig({
        ...config,
        competitionFinished: action === 'finishCompetition',
      });
      sendJson(res, 200, { ok: true, config: saved });
      return;
    }

    if (action === 'hidePlayer' || action === 'unhidePlayer') {
      const playerId = typeof body.playerId === 'string' ? body.playerId.trim() : '';
      if (!playerId) {
        sendJson(res, 400, { ok: false, error: 'Invalid playerId' });
        return;
      }
      const config = await loadConfig();
      const hidden = new Set(config.hiddenPlayers);
      if (action === 'hidePlayer') {
        hidden.add(playerId);
      } else {
        hidden.delete(playerId);
      }
      const saved = await saveConfig({
        ...config,
        hiddenPlayers: Array.from(hidden),
      });
      sendJson(res, 200, { ok: true, config: saved });
      return;
    }

    if (action === 'setGameEnabled') {
      const game = body.game;
      const enabled = body.enabled;
      if (
        typeof game !== 'string' ||
        !(GAME_IDS as readonly string[]).includes(game) ||
        typeof enabled !== 'boolean'
      ) {
        sendJson(res, 400, { ok: false, error: 'Invalid game or enabled flag' });
        return;
      }
      const gameId = game as GameId;
      const config = await loadConfig();
      const enabledSet = new Set(config.enabledGames);
      if (enabled) {
        enabledSet.add(gameId);
      } else {
        enabledSet.delete(gameId);
      }
      const saved = await saveConfig({
        ...config,
        enabledGames: GAME_IDS.filter((g) => enabledSet.has(g)),
      });
      sendJson(res, 200, { ok: true, config: saved });
      return;
    }

    if (action === 'setPlayerGroup') {
      const playerId = typeof body.playerId === 'string' ? body.playerId.trim() : '';
      const rawGroup = typeof body.group === 'string' ? body.group : '';
      if (!playerId) {
        sendJson(res, 400, { ok: false, error: 'Invalid playerId' });
        return;
      }
      const check = validateGroup(rawGroup);
      if (!check.valid) {
        sendJson(res, 400, { ok: false, error: check.error });
        return;
      }
      const player = await loadPlayer(playerId);
      if (!player) {
        sendJson(res, 404, { ok: false, error: 'Игрок не найден' });
        return;
      }
      const updated = { ...player, group: check.normalized, updatedAt: Date.now() };
      await savePlayer(updated);
      sendJson(res, 200, { ok: true, player: updated });
      return;
    }

    if (action === 'mergeGroups') {
      const fromRaw = typeof body.fromGroup === 'string' ? body.fromGroup : '';
      const toRaw = typeof body.toGroup === 'string' ? body.toGroup : '';
      const fromNorm = normalizeGroup(fromRaw);
      const toCheck = validateGroup(toRaw);
      if (!fromNorm || !toCheck.valid) {
        sendJson(res, 400, { ok: false, error: 'Укажите исходную и целевую группы' });
        return;
      }
      if (fromNorm === toCheck.normalized) {
        sendJson(res, 400, { ok: false, error: 'Исходная и целевая группы совпадают' });
        return;
      }

      const players = await loadPlayers();
      const changed = players
        .filter((p) => normalizeGroup(p.group) === fromNorm)
        .map((p) => ({ ...p, group: toCheck.normalized, updatedAt: Date.now() }));

      if (changed.length > 0) {
        await savePlayersBulk(changed);
      }
      sendJson(res, 200, { ok: true, mergedCount: changed.length, targetGroup: toCheck.normalized });
      return;
    }

    // listPlayers
    const [players, config, totalPlays] = await Promise.all([
      loadPlayers(),
      loadConfig(),
      loadTotalPlays(),
    ]);
    const result = buildAdminPlayersList(players, config, totalPlays);
    sendJson(res, 200, {
      ok: true,
      players: result.players,
      stats: result.stats,
      config,
    });
  } catch (err) {
    console.error('[api/admin] error:', err);
    sendJson(res, 500, { ok: false, error: 'Internal server error' });
  }
}
