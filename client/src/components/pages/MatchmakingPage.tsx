import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "@/contexts/GameContext";
import { cn } from "@/lib/utils";

const MULTIPLIERS = [2, 2, 2, 2, 3, 3, 2, 5, 2, 2, 3, 2, 10, 2, 2, 3, 2, 2];

export function MatchmakingPage() {
  const [, navigate] = useLocation();
  const { bots, setMultiplier, goToPhase, settings } = useGame();
  const [stage, setStage] = useState<"matching" | "roulette" | "ready">("matching");
  const [rouletteIndex, setRouletteIndex] = useState(0);
  const [finalMultiplier, setFinalMultiplier] = useState(2);
  const rouletteTimerRef = useRef<ReturnType<typeof setInterval>>();

  // Matchmaking → Roulette → Ready → Arena
  useEffect(() => {
    const matchTimer = setTimeout(() => setStage("roulette"), 2500);
    return () => clearTimeout(matchTimer);
  }, []);

  // Roulette spin
  useEffect(() => {
    if (stage !== "roulette") return;

    let speed = 50;
    let spins = 0;
    const maxSpins = 25 + Math.floor(Math.random() * 10);

    const spin = () => {
      setRouletteIndex((prev) => (prev + 1) % MULTIPLIERS.length);
      spins++;

      if (spins >= maxSpins) {
        const final = MULTIPLIERS[rouletteIndex % MULTIPLIERS.length];
        setFinalMultiplier(final);
        setMultiplier(final);
        setTimeout(() => setStage("ready"), 800);
        return;
      }

      // Slow down gradually
      speed = Math.min(300, speed + (spins > maxSpins - 8 ? 30 : 5));
      rouletteTimerRef.current = setTimeout(spin, speed);
    };

    rouletteTimerRef.current = setTimeout(spin, speed);

    return () => {
      if (rouletteTimerRef.current) clearTimeout(rouletteTimerRef.current);
    };
  }, [stage]);

  // Go to arena when ready
  useEffect(() => {
    if (stage !== "ready") return;
    const timer = setTimeout(() => {
      goToPhase("arena");
      navigate("/arena");
    }, 1500);
    return () => clearTimeout(timer);
  }, [stage, navigate, goToPhase]);

  const currentMultiplier = MULTIPLIERS[rouletteIndex % MULTIPLIERS.length];

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <AnimatePresence mode="wait">
          {stage === "matching" && (
            <motion.div
              key="matching"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-6 text-4xl">⚔️</div>
              <h2 className="mb-6 font-display text-2xl font-bold text-foreground">
                Finding Opponents...
              </h2>

              {/* Player cards */}
              <div className="mb-6 flex items-center justify-center gap-4">
                {/* You */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="w-24 rounded-xl border border-primary/30 bg-primary/10 p-3"
                >
                  <div className="mb-1 text-2xl">👤</div>
                  <div className="truncate text-xs font-medium text-foreground">You</div>
                </motion.div>

                <div className="text-lg font-bold text-muted-foreground">VS</div>

                {/* Bots */}
                {bots.map((bot, i) => (
                  <motion.div
                    key={bot.id}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.4 }}
                    className="w-24 rounded-xl border border-border bg-card/50 p-3"
                  >
                    <div className="mb-1 text-2xl">{bot.avatar}</div>
                    <div className="truncate text-xs font-medium text-foreground">{bot.name}</div>
                  </motion.div>
                ))}
              </div>

              {/* Loading */}
              <div className="mx-auto h-1 w-48 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-primary"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 2.5, ease: "easeInOut" }}
                />
              </div>
            </motion.div>
          )}

          {stage === "roulette" && (
            <motion.div
              key="roulette"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="mb-4 font-display text-xl font-bold text-foreground">
                Prize Multiplier
              </h2>

              {/* Roulette display */}
              <div className="mb-6 flex items-center justify-center">
                <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-card px-12 py-8">
                  <motion.div
                    key={rouletteIndex}
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.05 }}
                    className={cn(
                      "font-mono text-5xl font-bold",
                      currentMultiplier >= 10
                        ? "text-yellow-400"
                        : currentMultiplier >= 5
                          ? "text-purple-400"
                          : currentMultiplier >= 3
                            ? "text-blue-400"
                            : "text-emerald-400"
                    )}
                  >
                    x{currentMultiplier}
                  </motion.div>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                Spinning the prize wheel...
              </p>
            </motion.div>
          )}

          {stage === "ready" && (
            <motion.div
              key="ready"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", duration: 0.5 }}
            >
              <div
                className={cn(
                  "mb-4 font-mono text-6xl font-bold",
                  finalMultiplier >= 10
                    ? "text-yellow-400"
                    : finalMultiplier >= 5
                      ? "text-purple-400"
                      : finalMultiplier >= 3
                        ? "text-blue-400"
                        : "text-emerald-400"
                )}
              >
                x{finalMultiplier}
              </div>
              <h2 className="mb-2 font-display text-2xl font-bold text-foreground">
                {finalMultiplier >= 5 ? "JACKPOT!" : "Ready!"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {settings.mode} · {settings.pair} · Entering arena...
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
