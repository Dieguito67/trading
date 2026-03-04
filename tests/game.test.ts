import { describe, it, expect } from "vitest";
import { GAME, ELO } from "../shared/const";
import { MODE_CONFIG } from "../shared/types";
import { ALL_PAIRS, FALLBACK_PRICES, LEVERAGE_PRESETS, TV_SYMBOL_MAP, formatPrice, formatPnl, formatPercent, formatTime, formatBalance, getRankColor } from "../client/src/lib/constants";

describe("Game Constants", () => {
  it("should have correct starting balance", () => {
    expect(GAME.STARTING_BALANCE).toBe(100_000);
  });

  it("should have correct leverage range", () => {
    expect(GAME.MIN_LEVERAGE).toBe(1);
    expect(GAME.MAX_LEVERAGE).toBe(1000);
  });

  it("should have correct ELO values", () => {
    expect(ELO.WIN).toBe(25);
    expect(ELO.LOSS).toBe(-15);
  });

  it("should have 3 players per game", () => {
    expect(GAME.PLAYERS_PER_GAME).toBe(3);
  });
});

describe("Game Modes", () => {
  it("should have rapid, blitz, and standard modes", () => {
    expect(MODE_CONFIG.rapid.duration).toBe(60);
    expect(MODE_CONFIG.blitz.duration).toBe(300);
    expect(MODE_CONFIG.standard.duration).toBe(900);
  });

  it("should have labels for all modes", () => {
    expect(MODE_CONFIG.rapid.label).toBe("Rapid");
    expect(MODE_CONFIG.blitz.label).toBe("Blitz");
    expect(MODE_CONFIG.standard.label).toBe("Standard");
  });
});

describe("Trading Pairs", () => {
  it("should have all required crypto pairs", () => {
    const cryptoPairs = ALL_PAIRS.filter((p) => p.category === "crypto");
    const symbols = cryptoPairs.map((p) => p.symbol);
    expect(symbols).toContain("BTC");
    expect(symbols).toContain("ETH");
    expect(symbols).toContain("SOL");
    expect(symbols).toContain("HYPE");
  });

  it("should have stock pairs", () => {
    const stockPairs = ALL_PAIRS.filter((p) => p.category === "stocks");
    expect(stockPairs.length).toBeGreaterThanOrEqual(7);
  });

  it("should have commodity pairs", () => {
    const commodityPairs = ALL_PAIRS.filter((p) => p.category === "commodities");
    expect(commodityPairs.length).toBeGreaterThanOrEqual(4);
  });

  it("should have forex pairs", () => {
    const forexPairs = ALL_PAIRS.filter((p) => p.category === "forex");
    expect(forexPairs.length).toBeGreaterThanOrEqual(4);
  });

  it("should have TradingView symbols for all pairs", () => {
    for (const pair of ALL_PAIRS) {
      expect(TV_SYMBOL_MAP[pair.symbol]).toBeDefined();
    }
  });

  it("should have fallback prices for all pairs", () => {
    for (const pair of ALL_PAIRS) {
      expect(FALLBACK_PRICES[pair.symbol]).toBeDefined();
      expect(FALLBACK_PRICES[pair.symbol]).toBeGreaterThan(0);
    }
  });
});

describe("Leverage Presets", () => {
  it("should have correct preset values", () => {
    expect(LEVERAGE_PRESETS).toEqual([1, 5, 10, 25, 50, 100, 250, 500, 1000]);
  });

  it("should be sorted in ascending order", () => {
    for (let i = 1; i < LEVERAGE_PRESETS.length; i++) {
      expect(LEVERAGE_PRESETS[i]).toBeGreaterThan(LEVERAGE_PRESETS[i - 1]);
    }
  });
});

describe("Formatters", () => {
  it("should format prices correctly", () => {
    expect(formatPrice(97500)).toBe("97,500.00");
    expect(formatPrice(1.08523, 5)).toBe("1.08523");
  });

  it("should format P&L with sign", () => {
    expect(formatPnl(1500)).toBe("+$1,500.00");
    expect(formatPnl(-800)).toBe("-$800.00");
    expect(formatPnl(0)).toBe("+$0.00");
  });

  it("should format percentages", () => {
    expect(formatPercent(15.5)).toBe("+15.50%");
    expect(formatPercent(-3.2)).toBe("-3.20%");
  });

  it("should format time correctly", () => {
    expect(formatTime(300)).toBe("5:00");
    expect(formatTime(65)).toBe("1:05");
    expect(formatTime(0)).toBe("0:00");
  });

  it("should format balance", () => {
    expect(formatBalance(100000)).toBe("$100,000");
    expect(formatBalance(0)).toBe("$0");
  });
});

describe("Rank Colors", () => {
  it("should return correct colors for ranks", () => {
    expect(getRankColor("Legend")).toContain("yellow");
    expect(getRankColor("Diamond")).toContain("cyan");
    expect(getRankColor("Gold")).toContain("yellow");
    expect(getRankColor("Silver")).toContain("gray");
    expect(getRankColor("Bronze")).toContain("amber");
  });
});
