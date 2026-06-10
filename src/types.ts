export interface MatchSettings {
  widesEnabled: boolean;
  widesValue: number;
  noBallsEnabled: boolean;
  noBallsValue: number;
  byesEnabled: boolean;
  legByesEnabled: boolean;
  theme: 'light' | 'dark';
}

export interface TeamState {
  name: string;
  playersCount: number;
  isBattingFirst: boolean;
  playersList?: string[];
}

export type BallType = 'normal' | 'wide' | 'noball' | 'bye' | 'legbye' | 'wicket';

export interface BallRecord {
  run: number; // runs off the bat
  extraRun: number; // runs from extras (wide, noball, etc.)
  type: BallType;
  wicket: {
    type: 'bowled' | 'caught' | 'runout' | 'lbw' | 'stumped' | 'hitwicket' | 'other';
    playerOut: string;
  } | null;
  batsman: string;
  bowler: string;
}

export interface InningState {
  battingTeam: string;
  bowlingTeam: string;
  runs: number;
  wickets: number;
  balls: BallRecord[];
  isComplete: boolean;
}

export interface MatchRecord {
  id: string;
  date: string;
  team1: TeamState;
  team2: TeamState;
  oversLimit: number;
  innings: InningState[];
  winner: string;
  winDetail: string;
  settings: MatchSettings;
  strikerMode?: 'single' | 'double';
}
