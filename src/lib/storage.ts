import { DATA_VERSION, GAME_IDS, GROUP_TOP_N, UI_LIMITS, normalizeScore } from './constants';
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
  dataVersion: 'ecoarena_data_version_v1',
  player: 'ecoarena_player_v1',
  soundMuted: 'ecoarena_sound_muted_v1',
  scores: 'ecoarena_local_scores_v1',
  pendingScores: 'ecoarena_pending_scores_v1',
  config: 'ecoarena_config_v1',
  lastResult: 'ecoarena_last_result_v1',
  groupLocked: 'ecoarena_group_locked_v1',
} as const;

export function ensureDataVersion(): void {
  if (typeof window === 'undefined') return;
  try {
    const current = window.localStorage.getItem(KEYS.dataVersion);
    if (current === DATA_VERSION) return;
    window.localStorage.removeItem(KEYS.player);
    window.localStorage.removeItem(KEYS.scores);
    window.localStorage.removeItem(KEYS.pendingScores);
    window.localStorage.removeItem(KEYS.config);
    window.localStorage.removeItem(KEYS.lastResult);
    window.localStorage.removeItem(KEYS.groupLocked);
    window.localStorage.setItem(KEYS.dataVersion, DATA_VERSION);
  } catch {
    // Игнорируем ограничения localStorage
  }
}

ensureDataVersion();

export interface PendingScoreItem {
  id: string;
  playerId: string;
  name: string;
  group: string;
  game: GameId;
  score: number;
  createdAt: number;
}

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
  const disabled = Array.isArray(cfg.disabledGames)
    ? Array.from(new Set(cfg.disabledGames)).filter((g): g is GameId => GAME_IDS.includes(g))
    : Array.isArray(cfg.enabledGames)
      ? GAME_IDS.filter((g) => !cfg.enabledGames!.includes(g))
      : [];
  const enabled = GAME_IDS.filter((g) => !disabled.includes(g));
  return {
    enabledGames: enabled,
    disabledGames: disabled,
    hiddenPlayers: Array.isArray(cfg.hiddenPlayers) ? cfg.hiddenPlayers : [],
    competitionFinished: Boolean(cfg.competitionFinished),
    source: 'local',
  };
}

export function saveLocalConfig(
  config: Pick<AppConfig, 'hiddenPlayers'> &
    Partial<Pick<AppConfig, 'enabledGames' | 'disabledGames' | 'competitionFinished'>>,
): AppConfig {
  const disabled = Array.isArray(config.disabledGames)
    ? Array.from(new Set(config.disabledGames)).filter((g): g is GameId => GAME_IDS.includes(g))
    : Array.isArray(config.enabledGames)
      ? GAME_IDS.filter((g) => !config.enabledGames!.includes(g))
      : [];
  const enabled = GAME_IDS.filter((g) => !disabled.includes(g));
  const sanitized: AppConfig = {
    enabledGames: enabled,
    disabledGames: disabled,
    hiddenPlayers: Array.from(new Set(config.hiddenPlayers)).filter(
      (id) => typeof id === 'string' && id.trim().length > 0,
    ),
    competitionFinished: Boolean(config.competitionFinished),
    source: 'local',
  };
  safeWriteJson(KEYS.config, sanitized);
  return sanitized;
}

export function isGroupLocked(playerId: string): boolean {
  const lockedFor = safeReadJson<string>(KEYS.groupLocked, '');
  if (lockedFor === playerId) return true;
  return getLocalScores().some((s) => s.playerId === playerId);
}

export function setGroupLocked(playerId: string): void {
  safeWriteJson(KEYS.groupLocked, playerId);
}

export function clearGroupLocked(): void {
  try {
    window.localStorage.removeItem(KEYS.groupLocked);
  } catch {
    // ignore
  }
}

export function getPendingScores(): PendingScoreItem[] {
  const list = safeReadJson<PendingScoreItem[]>(KEYS.pendingScores, []);
  return Array.isArray(list) ? list : [];
}

export function enqueuePendingScore(item: Omit<PendingScoreItem, 'id' | 'createdAt'>): PendingScoreItem {
  const queue = getPendingScores();
  const dedupeIdx = queue.findIndex(
    (q) => q.playerId === item.playerId && q.game === item.game,
  );
  const entry: PendingScoreItem = {
    ...item,
    group: normalizeGroup(item.group),
    id: `${item.playerId}:${item.game}:${Date.now()}`,
    createdAt: Date.now(),
  };
  if (dedupeIdx >= 0) {
    // Храним максимальный счёт для пары (playerId, game), чтобы не плодить дубли в очереди
    const existing = queue[dedupeIdx];
    queue[dedupeIdx] = {
      ...entry,
      score: Math.max(existing.score, entry.score),
    };
  } else {
    queue.push(entry);
  }
  safeWriteJson(KEYS.pendingScores, queue);
  return entry;
}

export function removePendingScore(id: string): void {
  const queue = getPendingScores().filter((item) => item.id !== id);
  safeWriteJson(KEYS.pendingScores, queue);
}

export function clearPendingScores(): void {
  safeWriteJson(KEYS.pendingScores, []);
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
  if (tab === 'all' || tab === 'groups') {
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
  } else {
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

  const byGroup = new Map<string, number[]>();
  for (const player of byPlayer.values()) {
    if (!player.group || player.totalNormalized <= 0) continue;
    const arr = byGroup.get(player.group) ?? [];
    arr.push(player.totalNormalized);
    byGroup.set(player.group, arr);
  }

  const groups: GroupLeaderboardEntry[] = Array.from(byGroup.entries())
    .map(([group, scores]) => {
      const sorted = [...scores].sort((a, b) => b - a);
      const counted = GROUP_TOP_N > 0 ? sorted.slice(0, GROUP_TOP_N) : sorted;
      return {
        group,
        totalScore: counted.reduce((sum, v) => sum + v, 0),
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
