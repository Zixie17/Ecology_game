import {
  GAME_IDS,
  GROUP_TOP_N,
  HARD_MAX_SCORE,
  UI_LIMITS,
  normalizeScore,
} from '../../shared/constants.ts';
import { normalizeGroup } from '../../shared/group.ts';
import { validateGroup, validateNickname } from '../../shared/profanity.ts';
import type {
  AdminPlayerRow,
  AdminStats,
  GameId,
  GroupLeaderboardEntry,
  LeaderboardEntry,
  LeaderboardResponse,
  LeaderboardTab,
} from '../../shared/types.ts';

export interface PlayerRecord {
  playerId: string;
  name: string;
  group: string;
  bests: Partial<Record<GameId, number>>;
  playsCount?: number;
  updatedAt: number;
}

export interface ServerConfig {
  enabledGames: GameId[];
  hiddenPlayers: string[];
  competitionFinished: boolean;
}

export interface ValidatedScoreSubmission {
  playerId: string;
  name: string;
  group: string;
  game: GameId;
  score: number;
}

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function defaultServerConfig(): ServerConfig {
  return {
    enabledGames: [...GAME_IDS],
    hiddenPlayers: [],
    competitionFinished: false,
  };
}

export function sanitizeServerConfig(
  raw: Partial<ServerConfig> & { disabledGames?: GameId[] },
): ServerConfig {
  let enabledGames: GameId[];
  if (Array.isArray(raw.enabledGames)) {
    const allowed = new Set(raw.enabledGames.filter((g): g is GameId => GAME_IDS.includes(g)));
    enabledGames = GAME_IDS.filter((g) => allowed.has(g));
  } else if (Array.isArray(raw.disabledGames)) {
    const disabled = new Set(raw.disabledGames);
    enabledGames = GAME_IDS.filter((g) => !disabled.has(g));
  } else {
    enabledGames = [...GAME_IDS];
  }

  const hiddenPlayers = Array.isArray(raw.hiddenPlayers)
    ? Array.from(
        new Set(
          raw.hiddenPlayers.filter(
            (id): id is string => typeof id === 'string' && id.trim().length > 0,
          ),
        ),
      )
    : [];

  return {
    enabledGames,
    hiddenPlayers,
    competitionFinished: Boolean(raw.competitionFinished),
  };
}

export function validateScoreSubmission(
  body: Record<string, unknown>,
): { ok: true; data: ValidatedScoreSubmission } | { ok: false; error: string } {
  const playerId = typeof body.playerId === 'string' ? body.playerId.trim() : '';
  if (!UUID_RE.test(playerId)) {
    return { ok: false, error: 'Invalid playerId: expected UUID' };
  }

  if (typeof body.name !== 'string') {
    return { ok: false, error: 'Invalid name' };
  }
  const cleanName = body.name.replace(/[\u0000-\u001f<>]/g, '').trim();
  const nickCheck = validateNickname(cleanName);
  if (!nickCheck.valid) {
    return { ok: false, error: nickCheck.error };
  }

  if (typeof body.group !== 'string') {
    return { ok: false, error: 'Укажи учебную группу' };
  }
  const groupCheck = validateGroup(body.group);
  if (!groupCheck.valid) {
    return { ok: false, error: groupCheck.error };
  }

  const game = body.game;
  if (typeof game !== 'string' || !(GAME_IDS as readonly string[]).includes(game)) {
    return { ok: false, error: 'Invalid game' };
  }
  const validGame = game as GameId;

  const score = body.score;
  if (
    typeof score !== 'number' ||
    !Number.isInteger(score) ||
    score < 0 ||
    score > HARD_MAX_SCORE[validGame]
  ) {
    return { ok: false, error: 'Score out of range' };
  }

  return {
    ok: true,
    data: {
      playerId,
      name: nickCheck.trimmed,
      group: groupCheck.normalized,
      game: validGame,
      score,
    },
  };
}

export function applyPlayerScore(
  existing: PlayerRecord | null,
  submission: ValidatedScoreSubmission,
  now = Date.now(),
): { record: PlayerRecord; isNewRecord: boolean; personalBest: number } {
  const prevBests: Partial<Record<GameId, number>> = existing?.bests ? { ...existing.bests } : {};
  const prevBest = prevBests[submission.game] ?? 0;
  const isNewRecord = submission.score > prevBest;
  const personalBest = Math.max(prevBest, submission.score);
  prevBests[submission.game] = personalBest;

  const record: PlayerRecord = {
    playerId: submission.playerId,
    name: submission.name,
    group: existing?.group ? normalizeGroup(existing.group) : submission.group,
    bests: prevBests,
    playsCount: (existing?.playsCount ?? 0) + 1,
    updatedAt: now,
  };

  return { record, isNewRecord, personalBest };
}

export function computePlayerTotal(bests: Partial<Record<GameId, number>>): number {
  let sum = 0;
  for (const game of GAME_IDS) {
    sum += normalizeScore(game, bests[game] ?? 0);
  }
  return sum;
}

export function computePlayerRankInGame(
  players: PlayerRecord[],
  hiddenPlayers: string[],
  playerId: string,
  game: GameId,
): number | null {
  const hidden = new Set(hiddenPlayers);
  if (hidden.has(playerId)) return null;

  const target = players.find((p) => p.playerId === playerId);
  if (!target) return null;
  const mine = target.bests[game] ?? 0;
  if (mine <= 0) return null;

  const better = players.filter(
    (p) => !hidden.has(p.playerId) && p.playerId !== playerId && (p.bests[game] ?? 0) > mine,
  ).length;
  return better + 1;
}

export function buildLeaderboardData(
  players: PlayerRecord[],
  config: ServerConfig,
  tab: LeaderboardTab,
  updatedAt = Date.now(),
): LeaderboardResponse {
  const hidden = new Set(config.hiddenPlayers);
  const visible = players.filter((p) => !hidden.has(p.playerId));

  let entries: LeaderboardEntry[] = [];
  if (tab === 'all' || tab === 'groups') {
    entries = visible
      .map((p) => ({
        player: p,
        total: computePlayerTotal(p.bests),
        gamesPlayed: GAME_IDS.filter((g) => (p.bests[g] ?? 0) > 0).length,
      }))
      .filter((item) => item.total > 0)
      .sort((a, b) => b.total - a.total || a.player.updatedAt - b.player.updatedAt)
      .slice(0, UI_LIMITS.leaderboardTopN)
      .map((item, idx) => ({
        playerId: item.player.playerId,
        name: item.player.name,
        group: normalizeGroup(item.player.group),
        score: item.total,
        rank: idx + 1,
        isNormalized: true,
        gamesPlayed: item.gamesPlayed,
      }));
  } else {
    entries = visible
      .filter((p) => (p.bests[tab] ?? 0) > 0)
      .sort((a, b) => (b.bests[tab] ?? 0) - (a.bests[tab] ?? 0) || a.updatedAt - b.updatedAt)
      .slice(0, UI_LIMITS.leaderboardTopN)
      .map((p, idx) => ({
        playerId: p.playerId,
        name: p.name,
        group: normalizeGroup(p.group),
        score: p.bests[tab] ?? 0,
        rank: idx + 1,
        isNormalized: false,
      }));
  }

  // Командный зачёт: сумма общих очков лучших GROUP_TOP_N участников каждой группы (0 = все)
  const byGroup = new Map<string, number[]>();
  for (const p of visible) {
    const group = normalizeGroup(p.group);
    if (!group) continue;
    const total = computePlayerTotal(p.bests);
    if (total <= 0) continue;
    const arr = byGroup.get(group) ?? [];
    arr.push(total);
    byGroup.set(group, arr);
  }

  const groups: GroupLeaderboardEntry[] = Array.from(byGroup.entries())
    .map(([group, scores]) => {
      const sorted = [...scores].sort((a, b) => b - a);
      const counted = GROUP_TOP_N > 0 ? sorted.slice(0, GROUP_TOP_N) : sorted;
      const totalScore = counted.reduce((sum, val) => sum + val, 0);
      return {
        group,
        totalScore,
        playersCount: scores.length,
        countedPlayersCount: counted.length,
      };
    })
    .sort(
      (a, b) =>
        b.totalScore - a.totalScore ||
        b.playersCount - a.playersCount ||
        a.group.localeCompare(b.group, 'ru'),
    )
    .map((g, idx) => ({
      ...g,
      rank: idx + 1,
    }));

  return {
    game: tab,
    entries,
    groups,
    competitionFinished: config.competitionFinished,
    source: 'api',
    updatedAt,
  };
}

export function buildAdminPlayersList(
  players: PlayerRecord[],
  config: ServerConfig,
  totalPlaysFromCounter?: number,
): { players: AdminPlayerRow[]; stats: AdminStats } {
  const hidden = new Set(config.hiddenPlayers);
  let sumPlays = 0;

  const rows: AdminPlayerRow[] = players
    .map((p) => {
      const playsCount = p.playsCount ?? GAME_IDS.filter((g) => (p.bests[g] ?? 0) > 0).length;
      sumPlays += playsCount;
      return {
        playerId: p.playerId,
        name: p.name,
        group: normalizeGroup(p.group),
        total: computePlayerTotal(p.bests),
        bests: p.bests,
        playsCount,
        hidden: hidden.has(p.playerId),
        updatedAt: p.updatedAt,
      };
    })
    .sort((a, b) => b.total - a.total || b.updatedAt - a.updatedAt);

  return {
    players: rows,
    stats: {
      playersCount: rows.length,
      totalPlays:
        typeof totalPlaysFromCounter === 'number' && totalPlaysFromCounter > sumPlays
          ? totalPlaysFromCounter
          : sumPlays,
    },
  };
}
