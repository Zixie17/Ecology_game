import {
  defaultServerConfig,
  sanitizeServerConfig,
  type PlayerRecord,
  type ServerConfig,
} from './core.js';
import { REDIS_KEYS, getRedis } from './redis.js';

function parsePlayerRecord(raw: unknown): PlayerRecord | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw) as PlayerRecord;
      return parsed && typeof parsed.playerId === 'string' ? parsed : null;
    } catch {
      return null;
    }
  }
  if (typeof raw === 'object' && 'playerId' in (raw as Record<string, unknown>)) {
    return raw as PlayerRecord;
  }
  return null;
}

export async function loadConfig(): Promise<ServerConfig> {
  const redis = getRedis();
  if (!redis) return defaultServerConfig();

  const raw = await redis.get<unknown>(REDIS_KEYS.config);
  if (!raw) return defaultServerConfig();

  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (parsed && typeof parsed === 'object') {
      return sanitizeServerConfig(parsed as Partial<ServerConfig>);
    }
  } catch {
    // повреждённый конфиг сбрасывается на значения по умолчанию
  }
  return defaultServerConfig();
}

export async function saveConfig(config: ServerConfig): Promise<ServerConfig> {
  const redis = getRedis();
  const sanitized = sanitizeServerConfig(config);
  if (redis) {
    await redis.set(REDIS_KEYS.config, JSON.stringify(sanitized));
  }
  return sanitized;
}

export async function loadPlayers(): Promise<PlayerRecord[]> {
  const redis = getRedis();
  if (!redis) return [];

  const all = await redis.hgetall<Record<string, unknown>>(REDIS_KEYS.players);
  if (!all) return [];

  const list: PlayerRecord[] = [];
  for (const val of Object.values(all)) {
    const parsed = parsePlayerRecord(val);
    if (parsed) list.push(parsed);
  }
  return list;
}

export async function loadPlayer(playerId: string): Promise<PlayerRecord | null> {
  const redis = getRedis();
  if (!redis) return null;
  const raw = await redis.hget<unknown>(REDIS_KEYS.players, playerId);
  return parsePlayerRecord(raw);
}

export async function savePlayer(record: PlayerRecord): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  await redis.hset(REDIS_KEYS.players, { [record.playerId]: JSON.stringify(record) });
}

export async function incrementTotalPlays(): Promise<number> {
  const redis = getRedis();
  if (!redis) return 0;
  return redis.incr(REDIS_KEYS.totalPlays);
}

export async function loadTotalPlays(): Promise<number> {
  const redis = getRedis();
  if (!redis) return 0;
  const val = await redis.get<number | string | null>(REDIS_KEYS.totalPlays);
  const num = typeof val === 'number' ? val : Number(val ?? 0);
  return Number.isFinite(num) ? num : 0;
}

export async function resetLeaderboard(): Promise<ServerConfig> {
  const redis = getRedis();
  const cleanConfig = defaultServerConfig();
  if (!redis) return cleanConfig;

  let cursor = '0';
  do {
    const [nextCursor, keys] = await redis.scan(cursor, { match: 'eco:*', count: 100 });
    cursor = String(nextCursor);
    if (Array.isArray(keys) && keys.length > 0) {
      await redis.unlink(...keys);
    }
  } while (cursor !== '0');

  await redis.set(REDIS_KEYS.config, JSON.stringify(cleanConfig));
  return cleanConfig;
}

export async function savePlayersBulk(records: PlayerRecord[]): Promise<void> {
  const redis = getRedis();
  if (!redis || records.length === 0) return;
  const payload: Record<string, string> = {};
  for (const r of records) {
    payload[r.playerId] = JSON.stringify(r);
  }
  await redis.hset(REDIS_KEYS.players, payload);
}

export async function checkIpRateLimit(key: string, limit: number, windowSec = 60): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return true;
  const count = await redis.incr(key);
  if (count === 1) {
    await redis.expire(key, windowSec);
  }
  return count <= limit;
}

export async function getIpCounter(key: string): Promise<number> {
  const redis = getRedis();
  if (!redis) return 0;
  const val = await redis.get<number | string | null>(key);
  const num = typeof val === 'number' ? val : Number(val ?? 0);
  return Number.isFinite(num) ? num : 0;
}

export async function recordIpFailure(key: string, windowSec = 60): Promise<number> {
  const redis = getRedis();
  if (!redis) return 1;
  const count = await redis.incr(key);
  if (count === 1) {
    await redis.expire(key, windowSec);
  }
  return count;
}

export async function clearIpFailure(key: string): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  await redis.del(key);
}

export async function acquirePlayerCooldown(playerId: string, cooldownSec: number): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return true;
  const result = await redis.set(`eco:rl-player:${playerId}`, '1', {
    nx: true,
    ex: cooldownSec,
  });
  return result === 'OK';
}
