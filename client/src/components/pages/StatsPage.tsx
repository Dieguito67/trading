import { motion } from "framer-motion";
import { BarChart3, TrendingUp, TrendingDown, Target, Trophy, Swords } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPnl, formatPercent } from "@/lib/constants";

// Demo stats
const STATS = {
  totalGames: 47,
  wins: 22,
  losses: 25,
  winRate: 46.8,
  totalPnl: 12450,
  avgPnl: 264.89,
  bestPnl: 8750,
  worstPnl: -4200,
  currentStreak: 3,
  bestStreak: 7,
};

const RECENT_GAMES = [
  { id: 1, pair: "BTC", mode: "blitz", pnl: 1250, rank: 1, date: "2h ago" },
  { id: 2, pair: "ETH", mode: "rapid", pnl: -380, rank: 3, date: "4h ago" },
  { id: 3, pair: "SOL", mode: "standard", pnl: 2100, rank: 1, date: "6h ago" },
  { id: 4, pair: "BTC", mode: "blitz", pnl: -1200, rank: 2, date: "1d ago" },
  { id: 5, pair: "GOLD", mode: "blitz", pnl: 450, rank: 1, date: "1d ago" },
];

export function StatsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-6 flex items-center gap-3">
          <BarChart3 className="h-6 w-6 text-primary" />
          <h1 className="font-display text-2xl font-bold text-foreground">Statistics</h1>
        </div>

        {/* Overview cards */}
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: "Games", value: STATS.totalGames, icon: Swords },
            { label: "Win Rate", value: `${STATS.winRate}%`, icon: Target },
            { label: "Total P&L", value: formatPnl(STATS.totalPnl), icon: TrendingUp, color: STATS.totalPnl >= 0 },
            { label: "Best Streak", value: STATS.bestStreak, icon: Trophy },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-border bg-card/50 p-4">
              <stat.icon className="mb-2 h-4 w-4 text-primary" />
              <div className={cn("font-mono text-xl font-bold", stat.color === false ? "text-red-400" : stat.color === true ? "text-emerald-400" : "text-foreground")}>
                {stat.value}
              </div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Detailed stats */}
        <div className="mb-6 rounded-xl border border-border bg-card/50 p-4">
          <h3 className="mb-3 text-xs font-medium text-muted-foreground">Performance Details</h3>
          <div className="grid grid-cols-2 gap-y-3 text-sm md:grid-cols-3">
            <div><span className="text-muted-foreground">Wins:</span> <span className="font-mono font-semibold text-emerald-400">{STATS.wins}</span></div>
            <div><span className="text-muted-foreground">Losses:</span> <span className="font-mono font-semibold text-red-400">{STATS.losses}</span></div>
            <div><span className="text-muted-foreground">Avg P&L:</span> <span className="font-mono font-semibold text-foreground">{formatPnl(STATS.avgPnl)}</span></div>
            <div><span className="text-muted-foreground">Best Game:</span> <span className="font-mono font-semibold text-emerald-400">{formatPnl(STATS.bestPnl)}</span></div>
            <div><span className="text-muted-foreground">Worst Game:</span> <span className="font-mono font-semibold text-red-400">{formatPnl(STATS.worstPnl)}</span></div>
            <div><span className="text-muted-foreground">Streak:</span> <span className="font-mono font-semibold text-foreground">{STATS.currentStreak} 🔥</span></div>
          </div>
        </div>

        {/* Recent games */}
        <div className="rounded-xl border border-border bg-card/50 p-4">
          <h3 className="mb-3 text-xs font-medium text-muted-foreground">Recent Games</h3>
          <div className="space-y-2">
            {RECENT_GAMES.map((game) => (
              <div key={game.id} className="flex items-center justify-between rounded-lg border border-border/50 px-3 py-2">
                <div className="flex items-center gap-3">
                  <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-bold", game.rank === 1 ? "bg-yellow-500/10 text-yellow-400" : "bg-muted text-muted-foreground")}>
                    #{game.rank}
                  </span>
                  <span className="text-sm font-medium text-foreground">{game.pair}</span>
                  <span className="text-xs capitalize text-muted-foreground">{game.mode}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={cn("font-mono text-sm font-semibold", game.pnl >= 0 ? "text-emerald-400" : "text-red-400")}>
                    {formatPnl(game.pnl)}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{game.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
