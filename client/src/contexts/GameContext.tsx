import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  useMemo,
  type ReactNode,
} from "react";
import type {
  GameMode,
  MarketCategory,
  EntryType,
  GamePhase,
  ChartType,
  Position,
  PositionWithPnl,
  BotPlayer,
  GameResult,
  PositionSide,
} from "@shared/types";
import { GAME } from "@shared/const";
import {
  BINANCE_WS_SYMBOLS,
  FALLBACK_PRICES,
  BOT_NAMES,
  BOT_AVATARS,
  LEVERAGE_PRESETS,
} from "@/lib/constants";

// ═══════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════

interface GameSettings {
  mode: GameMode;
  market: MarketCategory;
  pair: string;
  entryType: EntryType;
  entryFee: number;
}

interface GameState {
  // Phase
  phase: GamePhase;
  settings: GameSettings;

  // Prices
  prices: Record<string, number>;
  priceHistory: Record<string, number[]>;

  // Player state
  balance: number;
  positions: Position[];
  leverage: number;
  sizePercent: number;
  chartType: ChartType;

  // Timer
  timeRemaining: number;
  totalDuration: number;

  // Bots
  bots: BotPlayer[];

  // Result
  multiplier: number;
  result: GameResult | null;

  // Chat
  chatMessages: { id: string; user: string; message: string; timestamp: number }[];
}

interface GameContextType extends GameState {
  // Actions
  setSettings: (settings: Partial<GameSettings>) => void;
  startGame: () => void;
  endGame: () => void;
  openPosition: (side: PositionSide, tp?: number | null, sl?: number | null) => void;
  closePosition: (positionId: string) => void;
  closeAllPositions: () => void;
  setLeverage: (lev: number) => void;
  setSizePercent: (pct: number) => void;
  setChartType: (type: ChartType) => void;
  setMultiplier: (mult: number) => void;
  goToPhase: (phase: GamePhase) => void;
  sendChatMessage: (message: string) => void;

  // Derived
  positionsWithPnl: PositionWithPnl[];
  currentPrice: number;
  totalPnl: number;
  totalPnlPercent: number;
  availableBalance: number;
}

const GameContext = createContext<GameContextType | null>(null);

// ═══════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════

function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function createBot(existingNames: Set<string>): BotPlayer {
  let name = pickRandom(BOT_NAMES);
  while (existingNames.has(name)) name = pickRandom(BOT_NAMES);
  const styles = ["aggressive", "conservative", "scalper", "swing"] as const;
  const elo = 800 + Math.floor(Math.random() * 600);
  const rank = elo >= 2100 ? "Legend" : elo >= 1800 ? "Diamond" : elo >= 1500 ? "Gold" : elo >= 1200 ? "Silver" : "Bronze";
  return {
    id: generateId(),
    name,
    avatar: pickRandom(BOT_AVATARS),
    style: pickRandom(styles),
    elo,
    rank,
    pnl: 0,
    pnlPercent: 0,
  };
}

function clampLeverage(value: number): number {
  return Math.max(GAME.MIN_LEVERAGE, Math.min(GAME.MAX_LEVERAGE, Math.round(value)));
}

// ═══════════════════════════════════════════════════════════════════
// PROVIDER
// ═══════════════════════════════════════════════════════════════════

export function GameProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<GamePhase>("idle");
  const [settings, setSettingsState] = useState<GameSettings>({
    mode: "blitz",
    market: "crypto",
    pair: "BTC",
    entryType: "free",
    entryFee: 0,
  });

  const [prices, setPrices] = useState<Record<string, number>>({ ...FALLBACK_PRICES });
  const [priceHistory, setPriceHistory] = useState<Record<string, number[]>>({});
  const [balance, setBalance] = useState(GAME.STARTING_BALANCE);
  const [positions, setPositions] = useState<Position[]>([]);
  const [leverage, setLeverageState] = useState(10);
  const [sizePercent, setSizePercent] = useState(25);
  const [chartType, setChartTypeState] = useState<ChartType>("tradingview");
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [totalDuration, setTotalDuration] = useState(300);
  const [bots, setBots] = useState<BotPlayer[]>([]);
  const [multiplier, setMultiplierState] = useState(2);
  const [result, setResult] = useState<GameResult | null>(null);
  const [chatMessages, setChatMessages] = useState<GameState["chatMessages"]>([]);

  const endGameCalledRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const botIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ═══════════════════════════════════════════════════════════════
  // BINANCE WEBSOCKET
  // ═══════════════════════════════════════════════════════════════

  useEffect(() => {
    const streams = Object.values(BINANCE_WS_SYMBOLS).map((s) => `${s}@trade`).join("/");
    const wsUrl = `wss://stream.binance.com:9443/stream?streams=${streams}`;

    const symbolToKey: Record<string, string> = {};
    for (const [key, val] of Object.entries(BINANCE_WS_SYMBOLS)) {
      symbolToKey[val.toUpperCase()] = key;
    }

    let ws: WebSocket;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    function connect() {
      ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.data?.s && msg.data?.p) {
            const sym = msg.data.s.replace("USDT", "").toUpperCase();
            const key = Object.keys(BINANCE_WS_SYMBOLS).find(
              (k) => BINANCE_WS_SYMBOLS[k].toUpperCase() === msg.data.s.toUpperCase()
            );
            if (key) {
              const price = parseFloat(msg.data.p);
              setPrices((prev) => ({ ...prev, [key]: price }));
              setPriceHistory((prev) => {
                const history = prev[key] || [];
                const next = [...history, price];
                if (next.length > 300) next.shift();
                return { ...prev, [key]: next };
              });
            }
          }
        } catch {
          // Ignore parse errors
        }
      };

      ws.onclose = () => {
        reconnectTimer = setTimeout(connect, 3000);
      };

      ws.onerror = () => {
        ws.close();
      };
    }

    connect();

    return () => {
      clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, []);

  // ═══════════════════════════════════════════════════════════════
  // TIMER
  // ═══════════════════════════════════════════════════════════════

  useEffect(() => {
    if (phase !== "arena") return;

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          if (!endGameCalledRef.current) {
            endGameCalledRef.current = true;
            // Use setTimeout to avoid state updates during render
            setTimeout(() => endGame(), 0);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase]);

  // ═══════════════════════════════════════════════════════════════
  // BOT P&L SIMULATION
  // ═══════════════════════════════════════════════════════════════

  useEffect(() => {
    if (phase !== "arena") return;

    botIntervalRef.current = setInterval(() => {
      setBots((prev) =>
        prev.map((bot) => {
          const volatility =
            bot.style === "aggressive" ? 0.015
            : bot.style === "scalper" ? 0.008
            : bot.style === "swing" ? 0.01
            : 0.005;

          const change = (Math.random() - 0.48) * volatility * GAME.STARTING_BALANCE;
          const newPnl = Math.max(
            -GAME.STARTING_BALANCE * 0.5,
            Math.min(GAME.STARTING_BALANCE * 0.5, bot.pnl + change)
          );
          return {
            ...bot,
            pnl: newPnl,
            pnlPercent: (newPnl / GAME.STARTING_BALANCE) * 100,
          };
        })
      );
    }, 500);

    return () => {
      if (botIntervalRef.current) clearInterval(botIntervalRef.current);
    };
  }, [phase]);

  // ═══════════════════════════════════════════════════════════════
  // POSITION P&L + AUTO-LIQUIDATION + TP/SL
  // ═══════════════════════════════════════════════════════════════

  const positionsWithPnl = useMemo((): PositionWithPnl[] => {
    return positions.map((pos) => {
      const currentPrice = prices[pos.pair] || pos.entryPrice;
      const direction = pos.side === "long" ? 1 : -1;
      const priceChange = (currentPrice - pos.entryPrice) / pos.entryPrice;
      const pnl = pos.size * priceChange * direction * pos.leverage;
      const pnlPercent = (pnl / pos.size) * 100;
      const isLiquidated = pnlPercent <= -100;

      return { ...pos, currentPrice, pnl, pnlPercent, isLiquidated };
    });
  }, [positions, prices]);

  // Check liquidation and TP/SL
  useEffect(() => {
    if (phase !== "arena") return;

    const toClose: string[] = [];
    for (const pos of positionsWithPnl) {
      if (pos.isLiquidated) {
        toClose.push(pos.id);
        continue;
      }
      const currentPrice = prices[pos.pair] || pos.entryPrice;
      if (pos.side === "long") {
        if (pos.takeProfit && currentPrice >= pos.takeProfit) toClose.push(pos.id);
        if (pos.stopLoss && currentPrice <= pos.stopLoss) toClose.push(pos.id);
      } else {
        if (pos.takeProfit && currentPrice <= pos.takeProfit) toClose.push(pos.id);
        if (pos.stopLoss && currentPrice >= pos.stopLoss) toClose.push(pos.id);
      }
    }

    if (toClose.length > 0) {
      for (const id of toClose) {
        closePosition(id);
      }
    }
  }, [positionsWithPnl, phase]);

  // ═══════════════════════════════════════════════════════════════
  // DERIVED VALUES
  // ═══════════════════════════════════════════════════════════════

  const currentPrice = prices[settings.pair] || FALLBACK_PRICES[settings.pair] || 0;

  const totalPnl = useMemo(
    () => positionsWithPnl.reduce((sum, p) => sum + p.pnl, 0),
    [positionsWithPnl]
  );

  const totalPnlPercent = useMemo(
    () => (totalPnl / GAME.STARTING_BALANCE) * 100,
    [totalPnl]
  );

  const availableBalance = useMemo(() => {
    const used = positions.reduce((sum, p) => sum + p.size, 0);
    return Math.max(0, balance - used + totalPnl);
  }, [balance, positions, totalPnl]);

  // ═══════════════════════════════════════════════════════════════
  // ACTIONS
  // ═══════════════════════════════════════════════════════════════

  const setSettings = useCallback((partial: Partial<GameSettings>) => {
    setSettingsState((prev) => ({ ...prev, ...partial }));
  }, []);

  const goToPhase = useCallback((newPhase: GamePhase) => {
    setPhase(newPhase);
  }, []);

  const startGame = useCallback(() => {
    endGameCalledRef.current = false;

    // Reset game state
    setBalance(GAME.STARTING_BALANCE);
    setPositions([]);
    setResult(null);
    setChatMessages([]);

    // Create bots
    const nameSet = new Set<string>();
    const bot1 = createBot(nameSet);
    nameSet.add(bot1.name);
    const bot2 = createBot(nameSet);
    setBots([bot1, bot2]);

    // Set timer based on mode
    const durations: Record<GameMode, number> = { rapid: 60, blitz: 300, standard: 900 };
    const dur = durations[settings.mode];
    setTimeRemaining(dur);
    setTotalDuration(dur);

    // Go to matchmaking
    setPhase("matchmaking");
  }, [settings.mode]);

  const endGame = useCallback(() => {
    if (endGameCalledRef.current && phase === "arena") return;
    endGameCalledRef.current = true;

    // Close all positions and calculate final P&L
    let finalPnl = 0;
    for (const pos of positionsWithPnl) {
      finalPnl += pos.pnl;
    }
    setPositions([]);

    // Rank players
    const players = [
      { id: "user", name: "You", avatar: null, pnl: finalPnl, pnlPercent: (finalPnl / GAME.STARTING_BALANCE) * 100, rank: 0, isBot: false, isUser: true },
      { id: bots[0]?.id || "bot1", name: bots[0]?.name || "Bot 1", avatar: bots[0]?.avatar || "🤖", pnl: bots[0]?.pnl || 0, pnlPercent: bots[0]?.pnlPercent || 0, rank: 0, isBot: true, isUser: false },
      { id: bots[1]?.id || "bot2", name: bots[1]?.name || "Bot 2", avatar: bots[1]?.avatar || "🤖", pnl: bots[1]?.pnl || 0, pnlPercent: bots[1]?.pnlPercent || 0, rank: 0, isBot: true, isUser: false },
    ].sort((a, b) => b.pnl - a.pnl);

    players.forEach((p, i) => (p.rank = i + 1));

    const userRank = players.find((p) => p.isUser)!.rank;
    const prize = userRank === 1 ? settings.entryFee * multiplier : 0;

    setResult({
      rank: userRank,
      pnl: finalPnl,
      pnlPercent: (finalPnl / GAME.STARTING_BALANCE) * 100,
      multiplier,
      prize,
      players,
    });

    setPhase("results");
  }, [positionsWithPnl, bots, multiplier, settings.entryFee, phase]);

  const openPosition = useCallback(
    (side: PositionSide, tp?: number | null, sl?: number | null) => {
      const price = prices[settings.pair] || FALLBACK_PRICES[settings.pair];
      if (!price) return;

      const available = Math.max(0, availableBalance);
      const posSize = Math.floor(available * (sizePercent / 100));
      if (posSize <= 0) return;

      const newPos: Position = {
        id: generateId(),
        pair: settings.pair,
        side,
        entryPrice: price,
        size: posSize,
        leverage: leverage,
        takeProfit: tp || null,
        stopLoss: sl || null,
        openedAt: Date.now(),
      };

      setPositions((prev) => [...prev, newPos]);
    },
    [prices, settings.pair, availableBalance, sizePercent, leverage]
  );

  const closePosition = useCallback(
    (positionId: string) => {
      const pos = positionsWithPnl.find((p) => p.id === positionId);
      if (!pos) return;

      setBalance((prev) => prev + pos.pnl);
      setPositions((prev) => prev.filter((p) => p.id !== positionId));
    },
    [positionsWithPnl]
  );

  const closeAllPositions = useCallback(() => {
    let totalClosePnl = 0;
    for (const pos of positionsWithPnl) {
      totalClosePnl += pos.pnl;
    }
    setBalance((prev) => prev + totalClosePnl);
    setPositions([]);
  }, [positionsWithPnl]);

  const setLeverage = useCallback((lev: number) => {
    setLeverageState(clampLeverage(lev));
  }, []);

  const setSizePercentCb = useCallback((pct: number) => {
    setSizePercent(Math.max(1, Math.min(100, pct)));
  }, []);

  const setChartType = useCallback((type: ChartType) => {
    setChartTypeState(type);
  }, []);

  const setMultiplier = useCallback((mult: number) => {
    setMultiplierState(mult);
  }, []);

  const sendChatMessage = useCallback((message: string) => {
    setChatMessages((prev) => [
      ...prev,
      { id: generateId(), user: "You", message, timestamp: Date.now() },
    ]);
  }, []);

  // ═══════════════════════════════════════════════════════════════
  // CONTEXT VALUE
  // ═══════════════════════════════════════════════════════════════

  const value: GameContextType = {
    phase,
    settings,
    prices,
    priceHistory,
    balance,
    positions,
    leverage,
    sizePercent,
    chartType,
    timeRemaining,
    totalDuration,
    bots,
    multiplier,
    result,
    chatMessages,

    setSettings,
    startGame,
    endGame,
    openPosition,
    closePosition,
    closeAllPositions,
    setLeverage,
    setSizePercent: setSizePercentCb,
    setChartType,
    setMultiplier,
    goToPhase,
    sendChatMessage,

    positionsWithPnl,
    currentPrice,
    totalPnl,
    totalPnlPercent,
    availableBalance,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextType {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
