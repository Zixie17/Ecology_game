export type GameId = 'sorting' | 'memory' | 'quiz' | 'catcher';

export type LeaderboardTab = 'all' | GameId | 'groups';

export interface PlayerProfile {
  playerId: string;
  name: string;
  group: string;
}

export interface ScoreRecord {
  playerId: string;
  name: string;
  group: string;
  game: GameId;
  score: number;
  updatedAt: number;
}

export interface LeaderboardEntry {
  playerId: string;
  name: string;
  group: string;
  score: number;
  rank: number;
  isNormalized?: boolean;
  gamesPlayed?: number;
}

export interface GroupLeaderboardEntry {
  group: string;
  totalScore: number;
  playersCount: number;
  rank: number;
}

export interface LeaderboardResponse {
  game: LeaderboardTab;
  entries: LeaderboardEntry[];
  groups: GroupLeaderboardEntry[];
  source: 'api' | 'local';
  updatedAt: number;
}

export interface AppConfig {
  disabledGames: GameId[];
  hiddenPlayers: string[];
  source?: 'api' | 'local';
}

export interface LastGameResult {
  game: GameId;
  score: number;
  isNewRecord: boolean;
  personalBest: number;
  rank: number | null;
  savedLocally: boolean;
  fact?: string;
  details?: string;
}

export interface GameMeta {
  id: GameId;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  accentClass: string;
  badgeText: string;
}
