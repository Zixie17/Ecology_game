export type GameId = 'sorting' | 'memory' | 'quiz' | 'catcher';

export type LeaderboardTab = 'groups' | 'all' | GameId;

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
  countedPlayersCount: number;
  rank: number;
}

export interface LeaderboardResponse {
  game: LeaderboardTab;
  entries: LeaderboardEntry[];
  groups: GroupLeaderboardEntry[];
  competitionFinished?: boolean;
  source: 'api' | 'local';
  updatedAt: number;
}

export interface AppConfig {
  enabledGames: GameId[];
  disabledGames: GameId[];
  hiddenPlayers: string[];
  competitionFinished: boolean;
  source?: 'api' | 'local';
}

export interface AdminPlayerRow {
  playerId: string;
  name: string;
  group: string;
  total: number;
  bests: Partial<Record<GameId, number>>;
  playsCount: number;
  hidden: boolean;
  updatedAt: number;
}

export interface AdminStats {
  playersCount: number;
  totalPlays: number;
}

export type AdminAction =
  | 'verify'
  | 'reset'
  | 'hidePlayer'
  | 'unhidePlayer'
  | 'setGameEnabled'
  | 'listPlayers'
  | 'finishCompetition'
  | 'resumeCompetition'
  | 'setPlayerGroup'
  | 'mergeGroups';
