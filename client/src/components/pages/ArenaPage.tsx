import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp, TrendingDown, X, BarChart3, MessageSquare,
  ChevronUp, ChevronDown, LineChart as LineChartIcon, CandlestickChart,
} from "lucide-react";
import { useGame } from "@/contexts/GameContext";
import { useMobile } from "@/hooks/useMobile";
import { useSound } from "@/hooks/useSound";
import { TradingViewWidget } from "@/components/TradingViewWidget";
import { LineChart } from "@/components/LineChart";
import {
  formatPrice, formatPnl, formatPercent, formatBalance,
  formatTime, LEVERAGE_PRESETS, ALL_PAIRS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

export function ArenaPage() {
  const isMobile = useMobile();
  const { play } = useSound();
  const {
    settings, chartType, setChartType, currentPrice, prices,
    timeRemaining, totalDuration, balance, leverage, setLeverage,
    sizePercent, setSizePercent, positionsWithPnl, totalPnl, totalPnlPercent,
    availableBalance, openPosition, closePosition, closeAllPositions,
    endGame, bots, chatMessages, sendChatMessage, multiplier,
  } = useGame();

  const [mobileTab, setMobileTab] = useState<"chart" | "trade" | "social">("chart");
  const [tpInput, setTpInput] = useState("");
  const [slInput, setSlInput] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [showTpSl, setShowTpSl] = useState(false);

  const pair = ALL_PAIRS.find((p) => p.symbol === settings.pair);
  const timerPercent = totalDuration > 0 ? (timeRemaining / totalDuration) * 100 : 0;
  const timerUrgent = timeRemaining <= 10;

  const handleLong = useCallback(() => {
    const tp = tpInput ? parseFloat(tpInput) : null;
    const sl = slInput ? parseFloat(slInput) : null;
    openPosition("long", tp, sl);
    play("open");
  }, [openPosition, play, tpInput, slInput]);

  const handleShort = useCallback(() => {
    const tp = tpInput ? parseFloat(tpInput) : null;
    const sl = slInput ? parseFloat(slInput) : null;
    openPosition("short", tp, sl);
    play("open");
  }, [openPosition, play, tpInput, slInput]);

  const handleClose = useCallback(
    (id: string) => {
      closePosition(id);
      play("close");
    },
    [closePosition, play]
  );

  const handleSendChat = useCallback(() => {
    if (!chatInput.trim()) return;
    sendChatMessage(chatInput.trim());
    setChatInput("");
  }, [chatInput, sendChatMessage]);

  // ═══════════════════════════════════════════════════════════════
  // SHARED COMPONENTS
  // ═══════════════════════════════════════════════════════════════

  const TimerBar = (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card/50 px-3 py-2">
      <div className="flex-1">
        <div className="mb-1 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-1000",
              timerUrgent ? "bg-destructive" : "bg-primary"
            )}
            style={{ width: `${timerPercent}%` }}
          />
        </div>
      </div>
      <span
        className={cn(
          "font-mono text-lg font-bold tabular-nums",
          timerUrgent ? "text-destructive" : "text-foreground"
        )}
      >
        {formatTime(timeRemaining)}
      </span>
    </div>
  );

  const BalanceBar = (
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <div>
        <span className="text-muted-foreground">Balance </span>
        <span className="font-mono font-semibold text-foreground">{formatBalance(balance)}</span>
      </div>
      <div>
        <span className="text-muted-foreground">P&L </span>
        <span className={cn("font-mono font-semibold", totalPnl >= 0 ? "text-emerald-400" : "text-red-400")}>
          {formatPnl(totalPnl)} ({formatPercent(totalPnlPercent)})
        </span>
      </div>
      <div>
        <span className="text-muted-foreground">x{multiplier} </span>
      </div>
    </div>
  );

  const ChartToggle = (
    <div className="flex items-center gap-1 rounded-lg border border-border bg-card/50 p-0.5">
      <button
        onClick={() => setChartType("tradingview")}
        className={cn(
          "flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
          chartType === "tradingview" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
        )}
      >
        <CandlestickChart className="h-3.5 w-3.5" />
        TV
      </button>
      <button
        onClick={() => setChartType("linechart")}
        className={cn(
          "flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
          chartType === "linechart" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
        )}
      >
        <LineChartIcon className="h-3.5 w-3.5" />
        Line
      </button>
    </div>
  );

  const TradingPanel = (
    <div className="space-y-4">
      {/* Current price */}
      <div className="text-center">
        <div className="text-xs text-muted-foreground">{settings.pair}</div>
        <div className="font-mono text-2xl font-bold text-foreground">
          ${formatPrice(currentPrice, pair?.decimals)}
        </div>
      </div>

      {/* Long / Short buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={handleLong}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/10 py-3 text-sm font-bold text-emerald-400 transition-colors hover:bg-emerald-500/20 active:scale-[0.98]"
        >
          <TrendingUp className="h-4 w-4" />
          Long
        </button>
        <button
          onClick={handleShort}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-red-500/10 py-3 text-sm font-bold text-red-400 transition-colors hover:bg-red-500/20 active:scale-[0.98]"
        >
          <TrendingDown className="h-4 w-4" />
          Short
        </button>
      </div>

      {/* Leverage slider */}
      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Leverage</span>
          <span className="font-mono font-semibold text-primary">{leverage}x</span>
        </div>
        <div className="slider-container">
          <input
            type="range"
            min={1}
            max={1000}
            value={leverage}
            onChange={(e) => setLeverage(Number(e.target.value))}
            className="w-full"
          />
        </div>
        <div className="mt-1 flex flex-wrap gap-1">
          {LEVERAGE_PRESETS.map((lev) => (
            <button
              key={lev}
              onClick={() => setLeverage(lev)}
              className={cn(
                "rounded px-2 py-0.5 text-[10px] font-medium transition-colors",
                leverage === lev
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {lev}x
            </button>
          ))}
        </div>
      </div>

      {/* Size slider */}
      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Size</span>
          <span className="font-mono font-semibold text-foreground">
            {sizePercent}% · {formatBalance(Math.floor(availableBalance * (sizePercent / 100)))}
          </span>
        </div>
        <div className="slider-container">
          <input
            type="range"
            min={1}
            max={100}
            value={sizePercent}
            onChange={(e) => setSizePercent(Number(e.target.value))}
            className="w-full"
          />
        </div>
        <div className="mt-1 flex gap-1">
          {[10, 25, 50, 75, 100].map((pct) => (
            <button
              key={pct}
              onClick={() => setSizePercent(pct)}
              className={cn(
                "flex-1 rounded py-0.5 text-[10px] font-medium transition-colors",
                sizePercent === pct
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {pct}%
            </button>
          ))}
        </div>
      </div>

      {/* TP/SL toggle */}
      <button
        onClick={() => setShowTpSl(!showTpSl)}
        className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        TP / SL Orders
        {showTpSl ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>

      <AnimatePresence>
        {showTpSl && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[10px] text-emerald-400">Take Profit</label>
                <input
                  type="number"
                  value={tpInput}
                  onChange={(e) => setTpInput(e.target.value)}
                  placeholder="Price"
                  className="w-full rounded-lg border border-border bg-muted px-2.5 py-1.5 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] text-red-400">Stop Loss</label>
                <input
                  type="number"
                  value={slInput}
                  onChange={(e) => setSlInput(e.target.value)}
                  placeholder="Price"
                  className="w-full rounded-lg border border-border bg-muted px-2.5 py-1.5 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const PositionsList = (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium text-muted-foreground">
          Positions ({positionsWithPnl.length})
        </h3>
        {positionsWithPnl.length > 0 && (
          <button
            onClick={() => {
              closeAllPositions();
              play("close");
            }}
            className="text-[10px] text-destructive hover:underline"
          >
            Close All
          </button>
        )}
      </div>

      {positionsWithPnl.length === 0 ? (
        <div className="rounded-lg border border-border bg-card/30 py-6 text-center text-xs text-muted-foreground">
          No open positions
        </div>
      ) : (
        positionsWithPnl.map((pos) => (
          <div
            key={pos.id}
            className={cn(
              "rounded-lg border p-3",
              pos.pnl >= 0
                ? "border-emerald-500/20 bg-emerald-500/5"
                : "border-red-500/20 bg-red-500/5"
            )}
          >
            <div className="mb-1 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 text-[10px] font-bold",
                    pos.side === "long"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-red-500/10 text-red-400"
                  )}
                >
                  {pos.side.toUpperCase()}
                </span>
                <span className="text-xs font-medium text-foreground">{pos.pair}</span>
                <span className="text-[10px] text-muted-foreground">{pos.leverage}x</span>
              </div>
              <button
                onClick={() => handleClose(pos.id)}
                className="rounded-md bg-destructive/10 p-1.5 text-destructive transition-colors hover:bg-destructive/20"
                title="Close position"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex items-center justify-between text-xs">
              <div>
                <span className="text-muted-foreground">Entry </span>
                <span className="font-mono text-foreground">${formatPrice(pos.entryPrice, pair?.decimals)}</span>
              </div>
              <div className={cn("font-mono font-semibold", pos.pnl >= 0 ? "text-emerald-400" : "text-red-400")}>
                {formatPnl(pos.pnl)} ({formatPercent(pos.pnlPercent)})
              </div>
            </div>
            {(pos.takeProfit || pos.stopLoss) && (
              <div className="mt-1 flex gap-3 text-[10px] text-muted-foreground">
                {pos.takeProfit && <span>TP: ${formatPrice(pos.takeProfit)}</span>}
                {pos.stopLoss && <span>SL: ${formatPrice(pos.stopLoss)}</span>}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );

  const Leaderboard = (
    <div className="space-y-2">
      <h3 className="text-xs font-medium text-muted-foreground">Live Rankings</h3>
      {[
        { name: "You", pnl: totalPnl, isUser: true },
        ...bots.map((b) => ({ name: b.name, pnl: b.pnl, isUser: false })),
      ]
        .sort((a, b) => b.pnl - a.pnl)
        .map((player, i) => (
          <div
            key={player.name}
            className={cn(
              "flex items-center gap-3 rounded-lg border px-3 py-2",
              player.isUser ? "border-primary/30 bg-primary/5" : "border-border bg-card/30"
            )}
          >
            <span className="font-mono text-sm font-bold text-muted-foreground">#{i + 1}</span>
            <span className={cn("flex-1 text-sm", player.isUser ? "font-semibold text-primary" : "text-foreground")}>
              {player.name}
            </span>
            <span className={cn("font-mono text-sm font-semibold", player.pnl >= 0 ? "text-emerald-400" : "text-red-400")}>
              {formatPnl(player.pnl)}
            </span>
          </div>
        ))}
    </div>
  );

  const ChatPanel = (
    <div className="flex h-full flex-col">
      <h3 className="mb-2 text-xs font-medium text-muted-foreground">Chat</h3>
      <div className="flex-1 space-y-1 overflow-y-auto scrollbar-hide">
        {chatMessages.length === 0 ? (
          <div className="py-4 text-center text-xs text-muted-foreground">No messages yet</div>
        ) : (
          chatMessages.map((msg) => (
            <div key={msg.id} className="text-xs">
              <span className="font-medium text-primary">{msg.user}: </span>
              <span className="text-foreground">{msg.message}</span>
            </div>
          ))
        )}
      </div>
      <div className="mt-2 flex gap-1">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
          placeholder="Type a message..."
          className="flex-1 rounded-lg border border-border bg-muted px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />
        <button
          onClick={handleSendChat}
          className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
        >
          Send
        </button>
      </div>
    </div>
  );

  // ═══════════════════════════════════════════════════════════════
  // MOBILE LAYOUT
  // ═══════════════════════════════════════════════════════════════

  if (isMobile) {
    return (
      <div className="flex h-[100dvh] flex-col overflow-hidden pb-14">
        {/* Timer + Balance */}
        <div className="shrink-0 space-y-2 border-b border-border p-3">
          {TimerBar}
          {BalanceBar}
        </div>

        {/* Mobile tab bar */}
        <div className="flex shrink-0 border-b border-border">
          {(["chart", "trade", "social"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setMobileTab(tab)}
              className={cn(
                "flex-1 py-2.5 text-xs font-medium capitalize transition-colors",
                mobileTab === tab
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground"
              )}
            >
              {tab === "chart" && <span>📊 </span>}
              {tab === "trade" && <span>💹 </span>}
              {tab === "social" && <span>💬 </span>}
              {tab}
            </button>
          ))}
        </div>

        {/* Mobile content */}
        <div className="flex-1 overflow-y-auto">
          {mobileTab === "chart" && (
            <div className="relative h-full min-h-[300px]">
              <div className="absolute right-2 top-2 z-10">
                {ChartToggle}
              </div>
              {chartType === "tradingview" ? (
                <TradingViewWidget pair={settings.pair} className="h-full" />
              ) : (
                <LineChart className="h-full" />
              )}
            </div>
          )}

          {mobileTab === "trade" && (
            <div className="space-y-4 p-3">
              {TradingPanel}
              <hr className="border-border" />
              {PositionsList}
            </div>
          )}

          {mobileTab === "social" && (
            <div className="space-y-4 p-3">
              {Leaderboard}
              <hr className="border-border" />
              <div className="h-48">{ChatPanel}</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // DESKTOP LAYOUT
  // ═══════════════════════════════════════════════════════════════

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden">
      {/* Top bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-2">
        <div className="flex items-center gap-4">
          <h1 className="font-display text-lg font-bold text-foreground">
            {settings.pair}
          </h1>
          <span className="font-mono text-lg font-semibold text-foreground">
            ${formatPrice(currentPrice, pair?.decimals)}
          </span>
          {ChartToggle}
        </div>
        <div className="flex items-center gap-4">
          {BalanceBar}
          <div className="w-48">{TimerBar}</div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Chart */}
        <div className="flex-1">
          {chartType === "tradingview" ? (
            <TradingViewWidget pair={settings.pair} className="h-full" />
          ) : (
            <LineChart className="h-full" />
          )}
        </div>

        {/* Right panel */}
        <div className="flex w-80 shrink-0 flex-col border-l border-border">
          {/* Trading */}
          <div className="overflow-y-auto border-b border-border p-3">
            {TradingPanel}
          </div>

          {/* Positions */}
          <div className="flex-1 overflow-y-auto border-b border-border p-3">
            {PositionsList}
          </div>

          {/* Leaderboard */}
          <div className="overflow-y-auto p-3">
            {Leaderboard}
          </div>
        </div>
      </div>
    </div>
  );
}
