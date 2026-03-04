export type GameMode = "rapid" | "blitz" | "standard";
export type MarketCategory = "crypto" | "stocks" | "commodities" | "forex";
export type EntryType = "free" | "paid";
export type PositionSide = "long" | "short";
export type GamePhase = "idle" | "lobby" | "matchmaking" | "roulette" | "arena" | "results";
export type ChartType = "tradingview" | "linechart";

export interface TradingPair {
  symbol: string;
  label: string;
  category: MarketCategory;
  decimals: number;
}

export interface Position {
  id: string;
  pair: string;
  side: PositionSide;
  entryPrice: number;
  size: number;
  leverage: number;
  takeProfit: number | null;
  stopLoss: number | null;
  openedAt: number;
}

export interface PositionWithPnl extends Position {
  currentPrice: number;
  pnl: number;
  pnlPercent: number;
  isLiquidated: boolean;
}

export interface BotPlayer {
  id: string;
  name: string;
  avatar: string;
  style: "aggressive" | "conservative" | "scalper" | "swing";
  elo: number;
  rank: string;
  pnl: number;
  pnlPercent: number;
}

export interface GameResult {
  rank: number;
  pnl: number;
  pnlPercent: number;
  multiplier: number;
  prize: number;
  players: {
    id: string;
    name: string;
    avatar: string;
    pnl: number;
    pnlPercent: number;
    rank: number;
    isBot: boolean;
    isUser: boolean;
  }[];
}

export interface User {
  id: number;
  username: string;
  displayName: string;
  avatar: string | null;
  elo: number;
  rank: string;
  gamesPlayed: number;
  gamesWon: number;
  totalPnl: number;
  clanId: number | null;
  createdAt: string;
}

export interface Clan {
  id: number;
  name: string;
  tag: string;
  description: string;
  leaderId: number;
  memberCount: number;
  totalElo: number;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  avatar: string | null;
  message: string;
  timestamp: number;
  isSystem?: boolean;
}

export interface AcademyLesson {
  id: number;
  title: string;
  description: string;
  content: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  duration: string;
}

export interface UserPreferences {
  soundEnabled: boolean;
  chartType: ChartType;
  defaultLeverage: number;
  showOnboarding: boolean;
  notifications: boolean;
}

export const MODE_CONFIG: Record<GameMode, { label: string; duration: number; description: string }> = {
  rapid: { label: "Rapid", duration: 60, description: "1 minute of pure intensity" },
  blitz: { label: "Blitz", duration: 300, description: "5 minutes of strategic trading" },
  standard: { label: "Standard", duration: 900, description: "15 minutes for the pros" },
};
