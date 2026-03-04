import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Zap, Clock, Target, ArrowRight } from "lucide-react";
import { useGame } from "@/contexts/GameContext";
import { MODES, MARKETS, getPairsByCategory, formatPrice, FALLBACK_PRICES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { GameMode, MarketCategory } from "@shared/types";

const MODE_ICONS: Record<string, typeof Zap> = { rapid: Zap, blitz: Clock, standard: Target };

export function LobbyPage() {
  const [, navigate] = useLocation();
  const { settings, setSettings, prices, startGame } = useGame();
  const [tab, setTab] = useState<"free" | "paid" | "custom">("free");

  const pairs = getPairsByCategory(settings.market);

  const handlePlay = () => {
    startGame();
    navigate("/matchmaking");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <h1 className="mb-6 font-display text-2xl font-bold text-foreground md:text-3xl">
          Game Lobby
        </h1>

        {/* Tabs */}
        <div className="mb-6 flex gap-2">
          {(["free", "paid", "custom"] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t);
                setSettings({ entryType: t === "paid" ? "paid" : "free" });
              }}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors",
                tab === t
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {t === "custom" ? "Custom Room" : t}
            </button>
          ))}
        </div>

        {tab === "custom" ? (
          <div className="rounded-xl border border-border bg-card/50 p-8 text-center">
            <div className="mb-3 text-4xl">🔜</div>
            <h3 className="mb-2 font-display text-lg font-semibold">Coming Soon</h3>
            <p className="text-sm text-muted-foreground">
              Create custom rooms with friends, set your own rules, and share via link or QR code.
            </p>
          </div>
        ) : (
          <>
            {/* Mode selection */}
            <div className="mb-6">
              <h2 className="mb-3 text-sm font-medium text-muted-foreground">Game Mode</h2>
              <div className="grid grid-cols-3 gap-3">
                {MODES.map((mode) => {
                  const Icon = MODE_ICONS[mode.key] || Target;
                  const isActive = settings.mode === mode.key;
                  return (
                    <button
                      key={mode.key}
                      onClick={() => setSettings({ mode: mode.key as GameMode })}
                      className={cn(
                        "rounded-xl border p-4 text-center transition-all",
                        isActive
                          ? "border-primary bg-primary/10"
                          : "border-border bg-card/50 hover:border-primary/30"
                      )}
                    >
                      <Icon className={cn("mx-auto mb-2 h-6 w-6", isActive ? "text-primary" : "text-muted-foreground")} />
                      <div className="font-display text-sm font-semibold text-foreground">{mode.label}</div>
                      <div className="text-xs text-muted-foreground">{mode.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Market selection */}
            <div className="mb-6">
              <h2 className="mb-3 text-sm font-medium text-muted-foreground">Market</h2>
              <div className="flex flex-wrap gap-2">
                {MARKETS.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => {
                      setSettings({ market: m.key as MarketCategory });
                      const firstPair = getPairsByCategory(m.key as MarketCategory)[0];
                      if (firstPair) setSettings({ pair: firstPair.symbol });
                    }}
                    className={cn(
                      "rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                      settings.market === m.key
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {m.icon} {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Pair selection */}
            <div className="mb-8">
              <h2 className="mb-3 text-sm font-medium text-muted-foreground">Trading Pair</h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {pairs.map((pair) => {
                  const price = prices[pair.symbol] || FALLBACK_PRICES[pair.symbol] || 0;
                  const isActive = settings.pair === pair.symbol;
                  return (
                    <button
                      key={pair.symbol}
                      onClick={() => setSettings({ pair: pair.symbol })}
                      className={cn(
                        "rounded-lg border p-3 text-left transition-all",
                        isActive
                          ? "border-primary bg-primary/10"
                          : "border-border bg-card/50 hover:border-primary/30"
                      )}
                    >
                      <div className="text-sm font-semibold text-foreground">{pair.symbol}</div>
                      <div className="font-mono text-xs text-muted-foreground">
                        ${formatPrice(price, pair.decimals)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Play button */}
            <button
              onClick={handlePlay}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 font-display text-lg font-bold text-primary-foreground transition-transform hover:scale-[1.01] active:scale-[0.99]"
            >
              {tab === "paid" ? "Play (Entry Fee)" : "Play Free"}
              <ArrowRight className="h-5 w-5" />
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
}
