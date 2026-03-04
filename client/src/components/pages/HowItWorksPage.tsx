import { motion } from "framer-motion";
import { HelpCircle, Swords, Trophy, TrendingUp, Clock, Target, Zap } from "lucide-react";

const STEPS = [
  { icon: Swords, title: "Join a Game", desc: "Choose your mode (Rapid/Blitz/Standard), market, and trading pair from the lobby." },
  { icon: Clock, title: "Matchmaking", desc: "Get matched with 2 opponents. A prize roulette determines the payout multiplier." },
  { icon: TrendingUp, title: "Trade", desc: "Go long or short on real market prices. Use leverage (1-1000x) to amplify your P&L." },
  { icon: Target, title: "Manage Risk", desc: "Set take profit and stop loss orders. Close positions at the right time." },
  { icon: Trophy, title: "Win", desc: "When the timer runs out, the player with the best P&L wins the pot!" },
  { icon: Zap, title: "Rank Up", desc: "Win games to earn ELO and climb the ranks: Bronze → Silver → Gold → Diamond → Legend." },
];

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-6 flex items-center gap-3">
          <HelpCircle className="h-6 w-6 text-primary" />
          <h1 className="font-display text-2xl font-bold text-foreground">How It Works</h1>
        </div>

        <div className="space-y-4">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex gap-4 rounded-xl border border-border bg-card/50 p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <step.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="mb-1 font-display text-sm font-semibold text-foreground">
                  {i + 1}. {step.title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
