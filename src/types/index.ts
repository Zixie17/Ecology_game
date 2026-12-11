export type {
  AdminAction,
  AdminPlayerRow,
  AdminStats,
  AppConfig,
  GameId,
  GroupLeaderboardEntry,
  LeaderboardEntry,
  LeaderboardResponse,
  LeaderboardTab,
} from '../../shared/types';
import type { GameId } from '../../shared/types';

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
