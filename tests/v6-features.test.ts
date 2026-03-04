import { describe, it, expect } from "vitest";
import * as db from "../server/db";

describe("Database Operations", () => {
  it("should create and find users", () => {
    const user = db.createUser({ username: "test_user", displayName: "Test User" });
    expect(user.id).toBeDefined();
    expect(user.elo).toBe(1000);
    expect(user.gamesPlayed).toBe(0);

    const found = db.findUserByUsername("test_user");
    expect(found?.id).toBe(user.id);
  });

  it("should update user stats", () => {
    const user = db.createUser({ username: "stat_user", displayName: "Stat User" });
    db.updateUser(user.id, { elo: 1500, gamesPlayed: 10, gamesWon: 6 });

    const updated = db.findUserById(user.id);
    expect(updated?.elo).toBe(1500);
    expect(updated?.gamesPlayed).toBe(10);
    expect(updated?.gamesWon).toBe(6);
  });

  it("should save and retrieve game results", () => {
    const user = db.createUser({ username: "game_user", displayName: "Game User" });
    const result = db.saveGameResult({
      userId: user.id,
      mode: "blitz",
      market: "crypto",
      pair: "BTC",
      entryType: "free",
      rank: 1,
      pnl: 5000,
      pnlPercent: 5,
      multiplier: 2,
      prize: 10000,
      duration: 300,
      positionsCount: 5,
      eloChange: 25,
      opponentData: null,
    });

    expect(result.id).toBeDefined();
    const history = db.getGameHistory(user.id);
    expect(history.length).toBe(1);
    expect(history[0].pnl).toBe(5000);
  });

  it("should calculate game stats correctly", () => {
    const user = db.createUser({ username: "stats_user", displayName: "Stats User" });

    db.saveGameResult({ userId: user.id, mode: "blitz", market: "crypto", pair: "BTC", entryType: "free", rank: 1, pnl: 1000, pnlPercent: 1, multiplier: 2, prize: 2000, duration: 300, positionsCount: 3, eloChange: 25, opponentData: null });
    db.saveGameResult({ userId: user.id, mode: "blitz", market: "crypto", pair: "ETH", entryType: "free", rank: 3, pnl: -500, pnlPercent: -0.5, multiplier: 2, prize: 0, duration: 300, positionsCount: 2, eloChange: -15, opponentData: null });

    const stats = db.getGameStats(user.id);
    expect(stats.totalGames).toBe(2);
    expect(stats.wins).toBe(1);
    expect(stats.losses).toBe(1);
    expect(stats.totalPnl).toBe(500);
    expect(stats.bestPnl).toBe(1000);
    expect(stats.worstPnl).toBe(-500);
  });
});

describe("Clan System", () => {
  it("should create a clan", () => {
    const user = db.createUser({ username: "clan_leader", displayName: "Clan Leader" });
    const clan = db.createClan({ name: "Test Clan", tag: "TEST", description: "A test clan", leaderId: user.id });

    expect(clan.id).toBeDefined();
    expect(clan.memberCount).toBe(1);
    // createClan mutates the user object directly
    const updatedUser = db.findUserById(user.id);
    expect(updatedUser?.clanId).toBe(clan.id);
  });

  it("should allow joining and leaving clans", () => {
    const leader = db.createUser({ username: "join_leader", displayName: "Leader" });
    const member = db.createUser({ username: "join_member", displayName: "Member" });
    const clan = db.createClan({ name: "Join Clan", tag: "JOIN", description: "", leaderId: leader.id });

    const joined = db.joinClan(member.id, clan.id);
    expect(joined).toBe(true);

    const updatedClan = db.findClanById(clan.id);
    expect(updatedClan?.memberCount).toBe(2);

    const left = db.leaveClan(member.id);
    expect(left).toBe(true);

    const afterLeave = db.findClanById(clan.id);
    expect(afterLeave?.memberCount).toBe(1);
  });

  it("should prevent joining when already in a clan", () => {
    const user = db.createUser({ username: "double_join", displayName: "Double Join" });
    const clan1 = db.createClan({ name: "Clan A", tag: "CLNA", description: "", leaderId: user.id });

    const clan2Id = db.createClan({ name: "Clan B", tag: "CLNB", description: "", leaderId: db.createUser({ username: "other_leader", displayName: "Other" }).id }).id;
    const joined = db.joinClan(user.id, clan2Id);
    expect(joined).toBe(false);
  });
});

describe("Preferences", () => {
  it("should return default preferences", () => {
    const user = db.createUser({ username: "pref_user", displayName: "Pref User" });
    const prefs = db.getPreferences(user.id);

    expect(prefs.soundEnabled).toBe(true);
    expect(prefs.chartType).toBe("tradingview");
    expect(prefs.defaultLeverage).toBe(10);
    expect(prefs.showOnboarding).toBe(true);
    expect(prefs.notifications).toBe(true);
  });

  it("should update preferences", () => {
    const user = db.createUser({ username: "pref_update", displayName: "Pref Update" });
    db.updatePreferences(user.id, { soundEnabled: false, defaultLeverage: 50 });

    const prefs = db.getPreferences(user.id);
    expect(prefs.soundEnabled).toBe(false);
    expect(prefs.defaultLeverage).toBe(50);
  });
});

describe("Academy Progress", () => {
  it("should track lesson completion", () => {
    const user = db.createUser({ username: "academy_user", displayName: "Academy User" });
    db.completeLesson(user.id, 1);
    db.completeLesson(user.id, 3);

    const progress = db.getAcademyProgress(user.id);
    expect(progress.length).toBe(2);
    expect(progress.every((p) => p.completed)).toBe(true);
  });

  it("should not duplicate completions", () => {
    const user = db.createUser({ username: "dup_academy", displayName: "Dup Academy" });
    db.completeLesson(user.id, 5);
    db.completeLesson(user.id, 5);

    const progress = db.getAcademyProgress(user.id);
    expect(progress.filter((p) => p.lessonId === 5).length).toBe(1);
  });
});
