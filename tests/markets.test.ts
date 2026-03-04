import { describe, it, expect } from "vitest";
import { ALL_PAIRS, FALLBACK_PRICES, BINANCE_WS_SYMBOLS, TV_SYMBOL_MAP, getPairsByCategory } from "../client/src/lib/constants";

describe("Market Data", () => {
  it("should have correct Binance WS symbols for crypto", () => {
    expect(BINANCE_WS_SYMBOLS.BTC).toBe("btcusdt");
    expect(BINANCE_WS_SYMBOLS.ETH).toBe("ethusdt");
    expect(BINANCE_WS_SYMBOLS.SOL).toBe("solusdt");
  });

  it("should have correct TradingView symbols", () => {
    expect(TV_SYMBOL_MAP.BTC).toBe("BINANCE:BTCUSDT");
    expect(TV_SYMBOL_MAP.GOLD).toBe("FOREXCOM:XAUUSD");
    expect(TV_SYMBOL_MAP.SP500).toBe("FOREXCOM:SPXUSD");
  });

  it("should filter pairs by category", () => {
    const crypto = getPairsByCategory("crypto");
    expect(crypto.every((p) => p.category === "crypto")).toBe(true);
    expect(crypto.length).toBe(4);

    const stocks = getPairsByCategory("stocks");
    expect(stocks.every((p) => p.category === "stocks")).toBe(true);
    expect(stocks.length).toBe(7);
  });

  it("should have reasonable fallback prices", () => {
    expect(FALLBACK_PRICES.BTC).toBeGreaterThan(50000);
    expect(FALLBACK_PRICES.ETH).toBeGreaterThan(1000);
    expect(FALLBACK_PRICES.GOLD).toBeGreaterThan(1500);
    expect(FALLBACK_PRICES.EURUSD).toBeGreaterThan(0.9);
    expect(FALLBACK_PRICES.EURUSD).toBeLessThan(1.5);
  });

  it("every pair should have a decimal precision", () => {
    for (const pair of ALL_PAIRS) {
      expect(pair.decimals).toBeGreaterThanOrEqual(0);
      expect(pair.decimals).toBeLessThanOrEqual(5);
    }
  });
});
