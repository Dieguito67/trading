export const COOKIE_NAME = "trade_arena_session";
export const JWT_SECRET = process.env.JWT_SECRET || "trade-arena-dev-secret";

export const ERRORS = {
  UNAUTHORIZED: "You must be logged in to perform this action",
  GAME_NOT_FOUND: "Game not found",
  INVALID_POSITION: "Invalid position parameters",
  INSUFFICIENT_BALANCE: "Insufficient balance",
  ALREADY_IN_GAME: "You are already in a game",
  CLAN_NOT_FOUND: "Clan not found",
  CLAN_NAME_TAKEN: "Clan name already taken",
  ALREADY_IN_CLAN: "You are already in a clan",
} as const;

export const ELO = {
  WIN: 25,
  LOSS: -15,
  RANKS: {
    BRONZE: { min: 0, max: 1199, label: "Bronze" },
    SILVER: { min: 1200, max: 1499, label: "Silver" },
    GOLD: { min: 1500, max: 1799, label: "Gold" },
    DIAMOND: { min: 1800, max: 2099, label: "Diamond" },
    LEGEND: { min: 2100, max: Infinity, label: "Legend" },
  },
} as const;

export const GAME = {
  STARTING_BALANCE: 100_000,
  MAX_LEVERAGE: 1000,
  MIN_LEVERAGE: 1,
  RAKE_PERCENT: 7.5,
  PLAYERS_PER_GAME: 3,
} as const;
