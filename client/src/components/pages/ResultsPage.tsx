import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Trophy, ArrowRight, RotateCcw } from "lucide-react";
import { useGame } from "@/contexts/GameContext";
import { useSound } from "@/hooks/useSound";
import { Confetti } from "@/components/effects/Confetti";
import { formatPnl, formatPercent } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function ResultsPage() {
  const [, navigate] = useLocation();
  const { result, goToPhase, startGame, settings } = useGame();
  const { play } = useSound();
  const [showSplash, setShowSplash] = useState(true);
  const [showPodium, setShowPodium] = useState(false);

  const isWinner = result?.rank === 1;

  useEffect(() => {
    if (isWinner) play("win");
    else play("lose");

    const splashTimer = setTimeout(() => {
      setShowSplash(false);
      setShowPodium(true);
    }, 2000);

    return () => clearTimeout(splashTimer);
  }, [isWinner, play]);

  const handlePlayAgain = () => {
    startGame();
    navigate("/matchmaking");
  };

  const handleBackToLobby = () => {
    goToPhase("idle");
    navigate("/lobby");
  };

  if (!result) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">No game results available.</p>
        <button onClick={() => navigate("/lobby")} className="ml-4 text-primary hover:underline">
          Go to Lobby
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4">
      <Confetti active={isWinner && showSplash} duration={3000} />

      {/* Splash screen */}
      {showSplash && (
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="text-center"
        >
          <div className="mb-4 text-7xl">{isWinner ? "🏆" : "💀"}</div>
          <h1
            className={cn(
              "font-display text-5xl font-extrabold md:text-7xl",
              isWinner ? "text-gradient" : "text-destructive"
            )}
          >
            {isWinner ? "GG!" : "Game Over"}
          </h1>
        </motion.div>
      )}

      {/* Results */}
      {showPodium && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-lg"
        >
          <div className="mb-8 text-center">
            <div className="mb-2 text-5xl">{isWinner ? "🏆" : "💀"}</div>
            <h1
              className={cn(
                "mb-1 font-display text-3xl font-bold",
                isWinner ? "text-gradient" : "text-destructive"
              )}
            >
              {isWinner ? "Victory!" : "Defeat"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {settings.mode} · {settings.pair} · x{result.multiplier}
            </p>
          </div>

          {/* Podium */}
          <div className="mb-8 flex items-end justify-center gap-3">
            {result.players
              .sort((a, b) => a.rank - b.rank)
              .map((player, i) => {
                const heights = ["h-32", "h-24", "h-20"];
                const colors = [
                  "border-yellow-500/30 bg-yellow-500/5",
                  "border-gray-400/30 bg-gray-400/5",
                  "border-amber-600/30 bg-amber-600/5",
                ];
                const medals = ["🥇", "🥈", "🥉"];

                return (
                  <motion.div
                    key={player.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.15, duration: 0.4 }}
                    className="flex w-28 flex-col items-center"
                  >
                    <div className="mb-2 text-2xl">{medals[i]}</div>
                    <div className="mb-1 text-xs font-medium text-foreground">
                      {player.isUser ? "You" : player.name}
                    </div>
                    <div
                      className={cn(
                        "font-mono text-xs font-semibold",
                        player.pnl >= 0 ? "text-emerald-400" : "text-red-400"
                      )}
                    >
                      {formatPnl(player.pnl)}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {formatPercent(player.pnlPercent)}
                    </div>
                    <div className={cn("mt-2 w-full rounded-t-lg border", heights[i], colors[i])} />
                  </motion.div>
                );
              })}
          </div>

          {/* Your stats */}
          <div className="mb-6 rounded-xl border border-border bg-card/50 p-4">
            <h3 className="mb-3 text-xs font-medium text-muted-foreground">Your Performance</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-[10px] text-muted-foreground">Rank</div>
                <div className="font-mono text-lg font-bold text-foreground">#{result.rank}</div>
              </div>
              <div>
                <div className="text-[10px] text-muted-foreground">P&L</div>
                <div
                  className={cn(
                    "font-mono text-lg font-bold",
                    result.pnl >= 0 ? "text-emerald-400" : "text-red-400"
                  )}
                >
                  {formatPnl(result.pnl)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-muted-foreground">Return</div>
                <div
                  className={cn(
                    "font-mono text-lg font-bold",
                    result.pnlPercent >= 0 ? "text-emerald-400" : "text-red-400"
                  )}
                >
                  {formatPercent(result.pnlPercent)}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleBackToLobby}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card py-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <ArrowRight className="h-4 w-4 rotate-180" />
              Lobby
            </button>
            <button
              onClick={handlePlayAgain}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.01] active:scale-[0.99]"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
