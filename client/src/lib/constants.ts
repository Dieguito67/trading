import type { TradingPair, MarketCategory, AcademyLesson } from "@shared/types";

// ═══════════════════════════════════════════════════════════════════
// TRADING PAIRS
// ═══════════════════════════════════════════════════════════════════

export const ALL_PAIRS: TradingPair[] = [
  // Crypto
  { symbol: "BTC", label: "Bitcoin", category: "crypto", decimals: 2 },
  { symbol: "ETH", label: "Ethereum", category: "crypto", decimals: 2 },
  { symbol: "SOL", label: "Solana", category: "crypto", decimals: 3 },
  { symbol: "HYPE", label: "Hyperliquid", category: "crypto", decimals: 4 },
  // Stocks
  { symbol: "SP500", label: "S&P 500", category: "stocks", decimals: 2 },
  { symbol: "NASDAQ", label: "Nasdaq", category: "stocks", decimals: 2 },
  { symbol: "NIKKEI", label: "Nikkei 225", category: "stocks", decimals: 2 },
  { symbol: "NVDA", label: "Nvidia", category: "stocks", decimals: 2 },
  { symbol: "TSLA", label: "Tesla", category: "stocks", decimals: 2 },
  { symbol: "AAPL", label: "Apple", category: "stocks", decimals: 2 },
  { symbol: "AMZN", label: "Amazon", category: "stocks", decimals: 2 },
  // Commodities
  { symbol: "GOLD", label: "Gold", category: "commodities", decimals: 2 },
  { symbol: "SILVER", label: "Silver", category: "commodities", decimals: 3 },
  { symbol: "COPPER", label: "Copper", category: "commodities", decimals: 4 },
  { symbol: "OIL", label: "Crude Oil", category: "commodities", decimals: 2 },
  // Forex
  { symbol: "EURUSD", label: "EUR/USD", category: "forex", decimals: 5 },
  { symbol: "GBPUSD", label: "GBP/USD", category: "forex", decimals: 5 },
  { symbol: "USDJPY", label: "USD/JPY", category: "forex", decimals: 3 },
  { symbol: "AUDUSD", label: "AUD/USD", category: "forex", decimals: 5 },
];

export const MARKETS: { key: MarketCategory; label: string; icon: string }[] = [
  { key: "crypto", label: "Crypto", icon: "₿" },
  { key: "stocks", label: "Stocks", icon: "📈" },
  { key: "commodities", label: "Commodities", icon: "🏆" },
  { key: "forex", label: "Forex", icon: "💱" },
];

export function getPairsByCategory(category: MarketCategory): TradingPair[] {
  return ALL_PAIRS.filter((p) => p.category === category);
}

// ═══════════════════════════════════════════════════════════════════
// TRADINGVIEW SYMBOL MAP
// ═══════════════════════════════════════════════════════════════════

export const TV_SYMBOL_MAP: Record<string, string> = {
  BTC: "BINANCE:BTCUSDT",
  ETH: "BINANCE:ETHUSDT",
  SOL: "BINANCE:SOLUSDT",
  HYPE: "BYBIT:HYPEUSDT",
  SP500: "FOREXCOM:SPXUSD",
  NASDAQ: "FOREXCOM:NSXUSD",
  NIKKEI: "INDEX:NKY",
  NVDA: "NASDAQ:NVDA",
  TSLA: "NASDAQ:TSLA",
  AAPL: "NASDAQ:AAPL",
  AMZN: "NASDAQ:AMZN",
  GOLD: "FOREXCOM:XAUUSD",
  SILVER: "FOREXCOM:XAGUSD",
  COPPER: "FOREXCOM:XCUUSD",
  OIL: "TVC:USOIL",
  EURUSD: "FOREXCOM:EURUSD",
  GBPUSD: "FOREXCOM:GBPUSD",
  USDJPY: "FOREXCOM:USDJPY",
  AUDUSD: "FOREXCOM:AUDUSD",
};

// ═══════════════════════════════════════════════════════════════════
// BINANCE WS SYMBOLS
// ═══════════════════════════════════════════════════════════════════

export const BINANCE_WS_SYMBOLS: Record<string, string> = {
  BTC: "btcusdt",
  ETH: "ethusdt",
  SOL: "solusdt",
};

// ═══════════════════════════════════════════════════════════════════
// FALLBACK PRICES
// ═══════════════════════════════════════════════════════════════════

export const FALLBACK_PRICES: Record<string, number> = {
  BTC: 97500,
  ETH: 3450,
  SOL: 195,
  HYPE: 28.5,
  SP500: 5950,
  NASDAQ: 19200,
  NIKKEI: 38500,
  NVDA: 140,
  TSLA: 250,
  AAPL: 230,
  AMZN: 205,
  GOLD: 2650,
  SILVER: 31.5,
  COPPER: 4.25,
  OIL: 72,
  EURUSD: 1.085,
  GBPUSD: 1.272,
  USDJPY: 149.5,
  AUDUSD: 0.655,
};

// ═══════════════════════════════════════════════════════════════════
// LEVERAGE PRESETS
// ═══════════════════════════════════════════════════════════════════

export const LEVERAGE_PRESETS = [1, 5, 10, 25, 50, 100, 250, 500, 1000] as const;

// ═══════════════════════════════════════════════════════════════════
// MODES
// ═══════════════════════════════════════════════════════════════════

export const MODES = [
  { key: "rapid" as const, label: "Rapid", duration: 60, icon: "⚡", description: "1 min" },
  { key: "blitz" as const, label: "Blitz", duration: 300, icon: "🔥", description: "5 min" },
  { key: "standard" as const, label: "Standard", duration: 900, icon: "🎯", description: "15 min" },
];

// ═══════════════════════════════════════════════════════════════════
// FORMATTERS
// ═══════════════════════════════════════════════════════════════════

export function formatPrice(price: number, decimals = 2): string {
  return price.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPnl(pnl: number): string {
  const prefix = pnl >= 0 ? "+" : "-";
  return `${prefix}$${Math.abs(pnl).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatPercent(pct: number): string {
  const prefix = pct >= 0 ? "+" : "";
  return `${prefix}${pct.toFixed(2)}%`;
}

export function formatBalance(balance: number): string {
  return `$${balance.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function getRankColor(rank: string): string {
  switch (rank) {
    case "Legend": return "text-yellow-400";
    case "Diamond": return "text-cyan-300";
    case "Gold": return "text-yellow-500";
    case "Silver": return "text-gray-300";
    default: return "text-amber-600";
  }
}

export function getRankBgColor(rank: string): string {
  switch (rank) {
    case "Legend": return "bg-yellow-500/10 border-yellow-500/30";
    case "Diamond": return "bg-cyan-500/10 border-cyan-500/30";
    case "Gold": return "bg-yellow-500/10 border-yellow-500/30";
    case "Silver": return "bg-gray-500/10 border-gray-500/30";
    default: return "bg-amber-500/10 border-amber-500/30";
  }
}

// ═══════════════════════════════════════════════════════════════════
// ACADEMY LESSONS
// ═══════════════════════════════════════════════════════════════════

export const ACADEMY_LESSONS: AcademyLesson[] = [
  {
    id: 1, title: "What is Trading?", difficulty: "beginner", duration: "5 min",
    description: "Learn the basics of financial markets and how trading works.",
    content: "Trading is the buying and selling of financial instruments like stocks, currencies, and cryptocurrencies. Traders aim to profit from price movements by buying low and selling high (going long) or selling high and buying low (going short).\n\nKey concepts:\n- **Markets** operate during specific hours (crypto is 24/7)\n- **Price** is determined by supply and demand\n- **Volatility** measures how much prices move\n- **Liquidity** refers to how easily assets can be traded",
  },
  {
    id: 2, title: "Long vs Short", difficulty: "beginner", duration: "5 min",
    description: "Understand the two sides of every trade.",
    content: "**Going Long** means you're betting the price will go UP. You buy first and sell later at a higher price.\n\n**Going Short** means you're betting the price will go DOWN. You sell first (borrow and sell) then buy back at a lower price.\n\nIn Trade Arena, you can go long or short on any pair with one click. Your P&L is calculated in real-time based on the current market price.",
  },
  {
    id: 3, title: "Understanding Leverage", difficulty: "beginner", duration: "7 min",
    description: "How leverage amplifies both gains and losses.",
    content: "Leverage allows you to control a larger position with less capital. With 10x leverage, a $1,000 position controls $10,000 worth of assets.\n\n**The math:**\n- 10x leverage + price moves 1% up = you gain 10%\n- 10x leverage + price moves 1% down = you lose 10%\n\n**Liquidation:** If your losses reach 100% of your margin (the initial capital you put up), your position is automatically closed. With 100x leverage, a 1% move against you means liquidation.\n\nIn Trade Arena, you can use leverage from 1x to 1000x. Higher leverage = higher risk = higher reward.",
  },
  {
    id: 4, title: "Take Profit & Stop Loss", difficulty: "beginner", duration: "5 min",
    description: "Protect your capital with risk management orders.",
    content: "**Take Profit (TP):** Automatically closes your position when the price reaches your target profit level.\n\n**Stop Loss (SL):** Automatically closes your position when the price reaches your maximum acceptable loss.\n\nThese are essential risk management tools. Professional traders always set a stop loss before entering a trade.\n\nIn Trade Arena, you can set TP/SL when opening a position or add them later.",
  },
  {
    id: 5, title: "Reading Charts", difficulty: "intermediate", duration: "10 min",
    description: "Learn to read candlestick charts and identify patterns.",
    content: "Candlestick charts show four prices for each time period:\n- **Open:** Starting price\n- **Close:** Ending price\n- **High:** Highest price reached\n- **Low:** Lowest price reached\n\nGreen candles = price went up (close > open)\nRed candles = price went down (close < open)\n\nCommon patterns to look for:\n- **Doji:** Open and close are nearly equal — indicates indecision\n- **Hammer:** Small body, long lower wick — potential reversal up\n- **Engulfing:** Large candle completely covers previous candle",
  },
  {
    id: 6, title: "Technical Indicators", difficulty: "intermediate", duration: "10 min",
    description: "Use indicators to find trading opportunities.",
    content: "Trade Arena includes 7 indicators:\n\n1. **EMA (Exponential Moving Average):** Weighted average that reacts faster to recent prices\n2. **MA (Moving Average):** Simple average of closing prices\n3. **Bollinger Bands:** Shows volatility — price tends to bounce between bands\n4. **VWAP:** Volume-Weighted Average Price — institutional benchmark\n5. **Volume:** Shows trading activity — high volume confirms moves\n6. **RSI:** 0-100 scale. Above 70 = overbought, below 30 = oversold\n7. **StochRSI:** More sensitive version of RSI",
  },
  {
    id: 7, title: "Position Sizing", difficulty: "intermediate", duration: "7 min",
    description: "How much to risk on each trade.",
    content: "The #1 rule in trading: never risk more than you can afford to lose.\n\n**The 1-2% Rule:** Professional traders risk only 1-2% of their total capital on any single trade.\n\nWith $100,000 balance:\n- 1% risk = $1,000 max loss per trade\n- If using 10x leverage on a position with a 2% stop loss, your position size should be $5,000\n\nIn Trade Arena, manage your position size carefully. Going all-in on one trade is exciting but risky!",
  },
  {
    id: 8, title: "Market Psychology", difficulty: "advanced", duration: "10 min",
    description: "Master your emotions to make better trades.",
    content: "The biggest enemy in trading is yourself. Common psychological traps:\n\n- **FOMO (Fear of Missing Out):** Entering trades too late because you saw others profit\n- **Revenge Trading:** Making emotional trades after a loss to try to \"win it back\"\n- **Overconfidence:** Increasing position size after a winning streak\n- **Loss Aversion:** Holding losing positions too long, hoping they'll recover\n\nIn Trade Arena PvP, staying calm under pressure is your competitive advantage.",
  },
  {
    id: 9, title: "PvP Strategy", difficulty: "advanced", duration: "10 min",
    description: "Win more games with these competitive strategies.",
    content: "Trade Arena is a zero-sum PvP game. Here are strategies to win:\n\n1. **Time Management:** In Rapid (1min), you need to be aggressive. In Standard (15min), patience pays.\n2. **Leverage Management:** Don't max leverage — one liquidation and you're out\n3. **Pair Selection:** Choose pairs you understand. BTC and ETH are most liquid.\n4. **Counter-Trading:** If the market is ranging, scalp both sides\n5. **Risk Management:** Even in competition, protect your capital. You can't win if you're liquidated.\n6. **ELO Farming:** Consistent small wins build ELO faster than occasional big wins with losses.",
  },
  {
    id: 10, title: "Advanced Order Types", difficulty: "advanced", duration: "10 min",
    description: "Master advanced trading techniques.",
    content: "Beyond basic long/short, advanced traders use:\n\n1. **Scaling In:** Open multiple smaller positions at different prices\n2. **Hedging:** Open opposite positions to reduce risk\n3. **Trailing Stop:** A stop loss that moves with the price\n4. **DCA (Dollar Cost Averaging):** Add to positions at regular intervals\n\nIn Trade Arena, you can have multiple positions open simultaneously. Use this to your advantage!",
  },
];

// ═══════════════════════════════════════════════════════════════════
// BOT NAMES & AVATARS
// ═══════════════════════════════════════════════════════════════════

export const BOT_NAMES = [
  "CryptoKing", "DeFi_Whale", "Satoshi_Jr", "Moon_Trader", "Diamond_Hands",
  "Bear_Hunter", "Bull_Run_Pro", "Leverage_Lord", "Scalp_Master", "Swing_King",
  "Algo_Trader", "Smart_Money", "Whale_Alert", "Degen_Pro", "Risk_Manager",
  "Chart_Wizard", "Candle_Reader", "Volume_Hunter", "EMA_Cross", "VWAP_Bounce",
];

export const BOT_AVATARS = [
  "🤖", "🦊", "🐋", "🦁", "🐺", "🦅", "🐉", "🦈", "🐻", "🐂",
  "👾", "🎮", "💎", "🚀", "⚡", "🔥", "🌙", "⭐", "🎯", "🏆",
];
