// Database helpers — in-memory storage for dev (replace with Drizzle + MySQL in production)
import type { User, Clan, GameResult, UserPreferences, AcademyLesson } from "../shared/types";

interface StoredUser {
  id: number;
  username: string;
  displayName: string;
  avatar: string | null;
  email: string | null;
  elo: number;
  gamesPlayed: number;
  gamesWon: number;
  totalPnl: number;
  clanId: number | null;
  createdAt: string;
}

interface StoredGameResult {
  id: number;
  userId: number;
  mode: string;
  market: string;
  pair: string;
  entryType: string;
  rank: number;
  pnl: number;
  pnlPercent: number;
  multiplier: number;
  prize: number;
  duration: number;
  positionsCount: number;
  eloChange: number;
  opponentData: unknown;
  createdAt: string;
}

interface StoredClan {
  id: number;
  name: string;
  tag: string;
  description: string;
  leaderId: number;
  memberCount: number;
  totalElo: number;
  createdAt: string;
}

interface StoredPreferences {
  userId: number;
  soundEnabled: boolean;
  chartType: string;
  defaultLeverage: number;
  showOnboarding: boolean;
  notifications: boolean;
}

interface StoredAcademyProgress {
  userId: number;
  lessonId: number;
  completed: boolean;
  completedAt: string | null;
}

// In-memory stores
const usersStore: StoredUser[] = [];
const gameResultsStore: StoredGameResult[] = [];
const clansStore: StoredClan[] = [];
const preferencesStore: StoredPreferences[] = [];
const academyProgressStore: StoredAcademyProgress[] = [];

let nextUserId = 1;
let nextGameResultId = 1;
let nextClanId = 1;

// User helpers
export function findUserByUsername(username: string): StoredUser | undefined {
  return usersStore.find((u) => u.username === username);
}

export function findUserById(id: number): StoredUser | undefined {
  return usersStore.find((u) => u.id === id);
}

export function createUser(data: { username: string; displayName: string; avatar?: string; email?: string }): StoredUser {
  const user: StoredUser = {
    id: nextUserId++,
    username: data.username,
    displayName: data.displayName,
    avatar: data.avatar || null,
    email: data.email || null,
    elo: 1000,
    gamesPlayed: 0,
    gamesWon: 0,
    totalPnl: 0,
    clanId: null,
    createdAt: new Date().toISOString(),
  };
  usersStore.push(user);
  return user;
}

export function updateUser(id: number, data: Partial<StoredUser>): StoredUser | undefined {
  const user = usersStore.find((u) => u.id === id);
  if (!user) return undefined;
  Object.assign(user, data);
  return user;
}

// Game result helpers
export function saveGameResult(data: Omit<StoredGameResult, "id" | "createdAt">): StoredGameResult {
  const result: StoredGameResult = {
    ...data,
    id: nextGameResultId++,
    createdAt: new Date().toISOString(),
  };
  gameResultsStore.push(result);
  return result;
}

export function getGameHistory(userId: number, limit = 20): StoredGameResult[] {
  return gameResultsStore
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

export function getGameStats(userId: number) {
  const games = gameResultsStore.filter((r) => r.userId === userId);
  const wins = games.filter((g) => g.rank === 1).length;
  const totalPnl = games.reduce((sum, g) => sum + g.pnl, 0);
  const avgPnl = games.length > 0 ? totalPnl / games.length : 0;
  const bestPnl = games.length > 0 ? Math.max(...games.map((g) => g.pnl)) : 0;
  const worstPnl = games.length > 0 ? Math.min(...games.map((g) => g.pnl)) : 0;
  const winRate = games.length > 0 ? (wins / games.length) * 100 : 0;

  return {
    totalGames: games.length,
    wins,
    losses: games.length - wins,
    winRate,
    totalPnl,
    avgPnl,
    bestPnl,
    worstPnl,
  };
}

// Leaderboard
export function getLeaderboard(limit = 50): StoredUser[] {
  return [...usersStore].sort((a, b) => b.elo - a.elo).slice(0, limit);
}

// Clan helpers
export function createClan(data: { name: string; tag: string; description: string; leaderId: number }): StoredClan {
  const clan: StoredClan = {
    id: nextClanId++,
    name: data.name,
    tag: data.tag,
    description: data.description,
    leaderId: data.leaderId,
    memberCount: 1,
    totalElo: findUserById(data.leaderId)?.elo || 1000,
    createdAt: new Date().toISOString(),
  };
  clansStore.push(clan);

  const user = findUserById(data.leaderId);
  if (user) user.clanId = clan.id;

  return clan;
}

export function findClanById(id: number): StoredClan | undefined {
  return clansStore.find((c) => c.id === id);
}

export function findClanByName(name: string): StoredClan | undefined {
  return clansStore.find((c) => c.name.toLowerCase() === name.toLowerCase());
}

export function getAllClans(): StoredClan[] {
  return [...clansStore].sort((a, b) => b.totalElo - a.totalElo);
}

export function joinClan(userId: number, clanId: number): boolean {
  const user = findUserById(userId);
  const clan = findClanById(clanId);
  if (!user || !clan || user.clanId) return false;

  user.clanId = clanId;
  clan.memberCount++;
  clan.totalElo += user.elo;
  return true;
}

export function leaveClan(userId: number): boolean {
  const user = findUserById(userId);
  if (!user || !user.clanId) return false;

  const clan = findClanById(user.clanId);
  if (clan) {
    clan.memberCount--;
    clan.totalElo -= user.elo;
  }
  user.clanId = null;
  return true;
}

export function getClanMembers(clanId: number): StoredUser[] {
  return usersStore.filter((u) => u.clanId === clanId).sort((a, b) => b.elo - a.elo);
}

// Preferences helpers
export function getPreferences(userId: number): StoredPreferences {
  const existing = preferencesStore.find((p) => p.userId === userId);
  if (existing) return existing;

  const defaults: StoredPreferences = {
    userId,
    soundEnabled: true,
    chartType: "tradingview",
    defaultLeverage: 10,
    showOnboarding: true,
    notifications: true,
  };
  preferencesStore.push(defaults);
  return defaults;
}

export function updatePreferences(userId: number, data: Partial<StoredPreferences>): StoredPreferences {
  const prefs = getPreferences(userId);
  Object.assign(prefs, data);
  return prefs;
}

// Academy helpers
export function getAcademyProgress(userId: number): StoredAcademyProgress[] {
  return academyProgressStore.filter((p) => p.userId === userId);
}

export function completeLesson(userId: number, lessonId: number): void {
  const existing = academyProgressStore.find((p) => p.userId === userId && p.lessonId === lessonId);
  if (existing) {
    existing.completed = true;
    existing.completedAt = new Date().toISOString();
  } else {
    academyProgressStore.push({
      userId,
      lessonId,
      completed: true,
      completedAt: new Date().toISOString(),
    });
  }
}

// Rank helper
export function getRank(elo: number): string {
  if (elo >= 2100) return "Legend";
  if (elo >= 1800) return "Diamond";
  if (elo >= 1500) return "Gold";
  if (elo >= 1200) return "Silver";
  return "Bronze";
}
