import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Swords, Zap, Clock, Target, Trophy, TrendingUp } from "lucide-react";
import { useGame } from "@/contexts/GameContext";
import { AnimatedBackground } from "@/components/effects/AnimatedBackground";

const QUICK_PLAY = [
  { mode: "rapid" as const, label: "Rapid", icon: Zap, desc: "1 min", color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20" },
  { mode: "blitz" as const, label: "Blitz", icon: Clock, desc: "5 min", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  { mode: "standard" as const, label: "Standard", icon: Target, desc: "15 min", color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
];

export function HomePage() {
  const [, navigate] = useLocation();
  const { setSettings } = useGame();

  const handleQuickPlay = (mode: "rapid" | "blitz" | "standard") => {
    setSettings({ mode, market: "crypto", pair: "BTC", entryType: "free" });
    navigate("/lobby");
  };

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-8 md:py-16">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <h1 className="mb-4 font-display text-4xl font-bold md:text-6xl">
            <span className="text-gradient">Trade Arena</span>
          </h1>
          <p className="mx-auto max-w-lg text-lg text-muted-foreground md:text-xl">
            PvP trading battles. 3 players. Real prices. Best P&L wins.
          </p>
        </motion.div>

        {/* Quick play */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mb-12"
        >
          <h2 className="mb-4 text-center font-display text-lg font-semibold text-foreground">
            Quick Play
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {QUICK_PLAY.map((item) => (
              <button
                key={item.mode}
                onClick={() => handleQuickPlay(item.mode)}
                className={`group flex items-center gap-4 rounded-xl border p-4 transition-all hover:scale-[1.02] ${item.bg}`}
              >
                <div className={`rounded-lg bg-background/50 p-2.5 ${item.color}`}>
                  <item.icon className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <div className="font-display text-base font-semibold text-foreground">{item.label}</div>
                  <div className="text-sm text-muted-foreground">{item.desc} · Free</div>
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Stats cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="grid grid-cols-2 gap-3 md:grid-cols-4"
        >
          {[
            { label: "Active Players", value: "1,247", icon: Swords },
            { label: "Games Today", value: "3,891", icon: Trophy },
            { label: "Total Volume", value: "$12.4B", icon: TrendingUp },
            { label: "Prize Pool", value: "$847K", icon: Target },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-card/50 p-4"
            >
              <stat.icon className="mb-2 h-5 w-5 text-primary" />
              <div className="font-mono text-xl font-bold text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          className="mt-12 text-center"
        >
          <button
            onClick={() => navigate("/lobby")}
            className="animate-pulse-glow rounded-xl bg-primary px-8 py-3.5 font-display text-lg font-semibold text-primary-foreground transition-transform hover:scale-105"
          >
            Enter the Arena
          </button>
        </motion.div>
      </div>
    </div>
  );
}
