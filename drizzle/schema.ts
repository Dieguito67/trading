import { mysqlTable, int, varchar, text, float, boolean, timestamp, json } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").primaryKey().autoincrement(),
  username: varchar("username", { length: 255 }).notNull().unique(),
  displayName: varchar("display_name", { length: 255 }).notNull(),
  avatar: varchar("avatar", { length: 512 }),
  email: varchar("email", { length: 255 }),
  elo: int("elo").notNull().default(1000),
  gamesPlayed: int("games_played").notNull().default(0),
  gamesWon: int("games_won").notNull().default(0),
  totalPnl: float("total_pnl").notNull().default(0),
  clanId: int("clan_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const gameResults = mysqlTable("game_results", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").notNull(),
  mode: varchar("mode", { length: 50 }).notNull(),
  market: varchar("market", { length: 50 }).notNull(),
  pair: varchar("pair", { length: 50 }).notNull(),
  entryType: varchar("entry_type", { length: 20 }).notNull(),
  rank: int("rank").notNull(),
  pnl: float("pnl").notNull(),
  pnlPercent: float("pnl_percent").notNull(),
  multiplier: float("multiplier").notNull().default(2),
  prize: float("prize").notNull().default(0),
  duration: int("duration").notNull(),
  positionsCount: int("positions_count").notNull().default(0),
  eloChange: int("elo_change").notNull().default(0),
  opponentData: json("opponent_data"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userPreferences = mysqlTable("user_preferences", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").notNull().unique(),
  soundEnabled: boolean("sound_enabled").notNull().default(true),
  chartType: varchar("chart_type", { length: 20 }).notNull().default("tradingview"),
  defaultLeverage: int("default_leverage").notNull().default(10),
  showOnboarding: boolean("show_onboarding").notNull().default(true),
  notifications: boolean("notifications").notNull().default(true),
});

export const clans = mysqlTable("clans", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  tag: varchar("tag", { length: 10 }).notNull().unique(),
  description: text("description"),
  leaderId: int("leader_id").notNull(),
  memberCount: int("member_count").notNull().default(1),
  totalElo: int("total_elo").notNull().default(1000),
  createdAt: timestamp("created_at").defaultNow(),
});

export const academyProgress = mysqlTable("academy_progress", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").notNull(),
  lessonId: int("lesson_id").notNull(),
  completed: boolean("completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
});
