import { Redis } from '@upstash/redis';

let cachedRedis: Redis | null | undefined;

function resolveRedisCredentials(): { url: string; token: string } | null {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (upstashUrl && upstashToken) {
    return { url: upstashUrl, token: upstashToken };
  }

  const kvUrl = process.env.KV_REST_API_URL?.trim();
  const kvToken = process.env.KV_REST_API_TOKEN?.trim();
  if (kvUrl && kvToken) {
    return { url: kvUrl, token: kvToken };
  }

  return null;
}

export function isRedisConfigured(): boolean {
  return resolveRedisCredentials() !== null;
}

export function getRedis(): Redis | null {
  if (cachedRedis !== undefined) {
    return cachedRedis;
  }
  const creds = resolveRedisCredentials();
  if (!creds) {
    cachedRedis = null;
    return null;
  }

  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    cachedRedis = Redis.fromEnv();
  } else {
    cachedRedis = new Redis({ url: creds.url, token: creds.token });
  }
  return cachedRedis;
}

export const REDIS_KEYS = {
  players: 'eco:players',
  config: 'eco:config',
  totalPlays: 'eco:total_plays',
} as const;
