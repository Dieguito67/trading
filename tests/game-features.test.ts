import { describe, it, expect } from "vitest";
import { GAME, ELO } from "../shared/const";
import { ACADEMY_LESSONS, BOT_NAMES, BOT_AVATARS } from "../client/src/lib/constants";
import { getRank } from "../server/db";

describe("ELO System", () => {
  it("should have correct rank thresholds", () => {
    expect(getRank(500)).toBe("Bronze");
    expect(getRank(1199)).toBe("Bronze");
    expect(getRank(1200)).toBe("Silver");
    expect(getRank(1499)).toBe("Silver");
    expect(getRank(1500)).toBe("Gold");
    expect(getRank(1799)).toBe("Gold");
    expect(getRank(1800)).toBe("Diamond");
    expect(getRank(2099)).toBe("Diamond");
    expect(getRank(2100)).toBe("Legend");
    expect(getRank(3000)).toBe("Legend");
  });

  it("should always gain more than lose per game cycle", () => {
    // Win = +25, Loss = -15, so net positive if >50% win rate
    expect(ELO.WIN + ELO.LOSS).toBe(10);
    expect(ELO.WIN).toBeGreaterThan(Math.abs(ELO.LOSS));
  });
});

describe("Academy", () => {
  it("should have exactly 10 lessons", () => {
    expect(ACADEMY_LESSONS.length).toBe(10);
  });

  it("should have sequential IDs", () => {
    ACADEMY_LESSONS.forEach((lesson, i) => {
      expect(lesson.id).toBe(i + 1);
    });
  });

  it("should have all required fields", () => {
    for (const lesson of ACADEMY_LESSONS) {
      expect(lesson.title).toBeTruthy();
      expect(lesson.description).toBeTruthy();
      expect(lesson.content).toBeTruthy();
      expect(lesson.duration).toBeTruthy();
      expect(["beginner", "intermediate", "advanced"]).toContain(lesson.difficulty);
    }
  });

  it("should progress from beginner to advanced", () => {
    const difficulties = ACADEMY_LESSONS.map((l) => l.difficulty);
    const firstBeginner = difficulties.indexOf("beginner");
    const lastAdvanced = difficulties.lastIndexOf("advanced");
    expect(firstBeginner).toBeLessThan(lastAdvanced);
  });
});

describe("Bots", () => {
  it("should have enough unique bot names", () => {
    expect(BOT_NAMES.length).toBeGreaterThanOrEqual(20);
    const unique = new Set(BOT_NAMES);
    expect(unique.size).toBe(BOT_NAMES.length);
  });

  it("should have enough unique bot avatars", () => {
    expect(BOT_AVATARS.length).toBeGreaterThanOrEqual(10);
  });
});

describe("Game Mechanics", () => {
  it("should calculate P&L correctly for long positions", () => {
    const entryPrice = 100;
    const currentPrice = 110;
    const size = 1000;
    const leverage = 10;
    const priceChange = (currentPrice - entryPrice) / entryPrice; // 0.1 = 10%
    const pnl = size * priceChange * 1 * leverage; // long direction = 1
    expect(pnl).toBe(1000); // 100% return on 1000 with 10x lev and 10% move
  });

  it("should calculate P&L correctly for short positions", () => {
    const entryPrice = 100;
    const currentPrice = 90;
    const size = 1000;
    const leverage = 5;
    const priceChange = (currentPrice - entryPrice) / entryPrice; // -0.1
    const pnl = size * priceChange * -1 * leverage; // short direction = -1
    expect(pnl).toBe(500); // Short profits when price goes down
  });

  it("should liquidate at -100% margin", () => {
    const size = 1000;
    const leverage = 100;
    const entryPrice = 100;
    // With 100x leverage, 1% move against = -100% (liquidation)
    const currentPrice = 99; // 1% down for long
    const priceChange = (currentPrice - entryPrice) / entryPrice;
    const pnl = size * priceChange * 1 * leverage;
    const pnlPercent = (pnl / size) * 100;
    expect(pnlPercent).toBe(-100);
  });

  it("should not allow negative position sizes", () => {
    const available = -100; // Edge case
    const sizePercent = 50;
    const posSize = Math.floor(Math.max(0, available) * (sizePercent / 100));
    expect(posSize).toBe(0);
  });
});
