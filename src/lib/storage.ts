import { GAME_IDS, UI_LIMITS, normalizeScore } from './constants';
import { normalizeGroup } from './group';
import type {
  AppConfig,
  GameId,
  GroupLeaderboardEntry,
  LastGameResult,
  LeaderboardEntry,
  LeaderboardResponse,
  LeaderboardTab,
  PlayerProfile,
  ScoreRecord,
} from '../types';

const KEYS = {
  player: 'ecoarena_player_v1',
  soundMuted: 'ecoarena_sound_muted_v1',
  scores: 'ecoarena_local_scores_v1',
  config: 'ecoarena_config_v1',
  lastResult: 'ecoarena_last_result_v1',
} as const;

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Игнорируем переполнение или запрет localStorage
  }
}

export function generatePlayerId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getPlayerProfile(): PlayerProfile {
  const stored = safeReadJson<Partial<PlayerProfile> | null>(KEYS.player, null);
  if (stored && typeof stored.playerId === 'string' && stored.playerId.length > 0) {
    return {
      playerId: stored.playerId,
      name: typeof stored.name === 'string' ? stored.name : '',
      group: typeof stored.group === 'string' ? stored.group : '',
    };
  }
  const fresh: PlayerProfile = {
    playerId: generatePlayerId(),
    name: '',
    group: '',
  };
  safeWriteJson(KEYS.player, fresh);
  return fresh;
}

export function savePlayerProfile(name: string, group: string): PlayerProfile {
  const current = getPlayerProfile();
  const next: PlayerProfile = {
    playerId: current.playerId,
    name: name.trim(),
    group: normalizeGroup(group),
  };
  safeWriteJson(KEYS.player, next);
  return next;
}

export function isSoundMuted(): boolean {
  return safeReadJson<boolean>(KEYS.soundMuted, false);
}

export function setSoundMuted(muted: boolean): void {
  safeWriteJson(KEYS.soundMuted, muted);
}

export function getLocalConfig(): AppConfig {
  const cfg = safeReadJson<Partial<AppConfig>>(KEYS.config, {});
  return {
    disabledGames: Array.isArray(cfg.disabledGames) ? cfg.disabledGames : [],
    hiddenPlayers: Array.isArray(cfg.hiddenPlayers) ? cfg.hiddenPlayers : [],
    source: 'local',
  };
}

export function saveLocalConfig(config: AppConfig): AppConfig {
  const sanitized: AppConfig = {
    disabledGames: Array.from(new Set(config.disabledGames)).filter((g): g is GameId =>
      GAME_IDS.includes(g),
    ),
    hiddenPlayers: Array.from(new Set(config.hiddenPlayers)).filter(
      (id) => typeof id === 'string' && id.trim().length > 0,
    ),
    source: 'local',
  };
  safeWriteJson(KEYS.config, sanitized);
  return sanitized;
}

export function getLocalScores(): ScoreRecord[] {
  const list = safeReadJson<ScoreRecord[]>(KEYS.scores, []);
  return Array.isArray(list) ? list : [];
}

export function saveLocalScore(record: Omit<ScoreRecord, 'updatedAt'>): {
  personalBest: number;
  isNewRecord: boolean;
} {
  const scores = getLocalScores();
  const existingIdx = scores.findIndex(
    (s) => s.playerId === record.playerId && s.game === record.game,
  );
  const prevBest = existingIdx >= 0 ? scores[existingIdx].score : 0;
  const isNewRecord = record.score > prevBest;
  const bestScore = Math.max(prevBest, record.score);
  const nextRecord: ScoreRecord = {
    ...record,
    group: normalizeGroup(record.group),
    score: bestScore,
    updatedAt: Date.now(),
  };

  if (existingIdx >= 0) {
    scores[existingIdx] = nextRecord;
  } else {
    scores.push(nextRecord);
  }
  safeWriteJson(KEYS.scores, scores);
  return { personalBest: bestScore, isNewRecord };
}

export function getPersonalBest(playerId: string, game: GameId): number {
  const match = getLocalScores().find((s) => s.playerId === playerId && s.game === game);
  return match ? match.score : 0;
}

export interface PlayerOverviewStats {
  bests: Partial<Record<GameId, number>>;
  totalNormalized: number;
  gamesPlayed: number;
}

export function getPlayerOverview(playerId: string): PlayerOverviewStats {
  const bests: Partial<Record<GameId, number>> = {};
  let totalNormalized = 0;
  let gamesPlayed = 0;

  for (const game of GAME_IDS) {
    const score = getPersonalBest(playerId, game);
    if (score > 0) {
      bests[game] = score;
      totalNormalized += normalizeScore(game, score);
      gamesPlayed += 1;
    }
  }

  return { bests, totalNormalized, gamesPlayed };
}

export function clearLocalScores(): void {
  safeWriteJson(KEYS.scores, []);
}

export function buildLocalLeaderboard(tab: LeaderboardTab): LeaderboardResponse {
  const config = getLocalConfig();
  const hidden = new Set(config.hiddenPlayers);
  const visibleScores = getLocalScores().filter((s) => !hidden.has(s.playerId));

  // Агрегация по игрокам для общего рейтинга и групп
  const byPlayer = new Map<
    string,
    {
      playerId: string;
      name: string;
      group: string;
      bestByGame: Partial<Record<GameId, number>>;
      totalNormalized: number;
    }
  >();

  for (const rec of visibleScores) {
    let player = byPlayer.get(rec.playerId);
    if (!player) {
      player = {
        playerId: rec.playerId,
        name: rec.name,
        group: rec.group,
        bestByGame: {},
        totalNormalized: 0,
      };
      byPlayer.set(rec.playerId, player);
    }
    if (rec.name) player.name = rec.name;
    if (rec.group) player.group = rec.group;
    const prev = player.bestByGame[rec.game] ?? 0;
    if (rec.score > prev) {
      player.bestByGame[rec.game] = rec.score;
    }
  }

  for (const player of byPlayer.values()) {
    let sum = 0;
    for (const game of GAME_IDS) {
      const s = player.bestByGame[game] ?? 0;
      sum += normalizeScore(game, s);
    }
    player.totalNormalized = sum;
  }

  let entries: LeaderboardEntry[] = [];
  if (tab === 'all') {
    entries = Array.from(byPlayer.values())
      .filter((p) => p.totalNormalized > 0)
      .sort((a, b) => b.totalNormalized - a.totalNormalized)
      .slice(0, UI_LIMITS.leaderboardTopN)
      .map((p, idx) => ({
        playerId: p.playerId,
        name: p.name,
        group: p.group,
        score: p.totalNormalized,
        rank: idx + 1,
        isNormalized: true,
        gamesPlayed: Object.keys(p.bestByGame).length,
      }));
  } else if (tab !== 'groups') {
    entries = visibleScores
      .filter((s) => s.game === tab)
      .sort((a, b) => b.score - a.score)
      .slice(0, UI_LIMITS.leaderboardTopN)
      .map((s, idx) => ({
        playerId: s.playerId,
        name: s.name,
        group: s.group,
        score: s.score,
        rank: idx + 1,
        isNormalized: false,
      }));
  }

  const byGroup = new Map<string, { totalScore: number; playersCount: number }>();
  for (const player of byPlayer.values()) {
    if (!player.group || player.totalNormalized <= 0) continue;
    const current = byGroup.get(player.group) ?? { totalScore: 0, playersCount: 0 };
    current.totalScore += player.totalNormalized;
    current.playersCount += 1;
    byGroup.set(player.group, current);
  }

  const groups: GroupLeaderboardEntry[] = Array.from(byGroup.entries())
    .sort((a, b) => b[1].totalScore - a[1].totalScore)
    .slice(0, UI_LIMITS.groupsTopN)
    .map(([group, stats], idx) => ({
      group,
      totalScore: stats.totalScore,
      playersCount: stats.playersCount,
      rank: idx + 1,
    }));

  return {
    game: tab,
    entries,
    groups,
    source: 'local',
    updatedAt: Date.now(),
  };
}

export function setLastGameResult(result: LastGameResult): void {
  safeWriteJson(KEYS.lastResult, result);
}

export function getLastGameResult(): LastGameResult | null {
  return safeReadJson<LastGameResult | null>(KEYS.lastResult, null);
}
