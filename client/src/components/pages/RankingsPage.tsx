import { motion } from "framer-motion";
import { Trophy, Medal } from "lucide-react";
import { cn } from "@/lib/utils";
import { getRankColor, getRankBgColor } from "@/lib/constants";

// Demo data
const LEADERBOARD = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  username: ["CryptoKing", "DeFi_Whale", "Moon_Trader", "Bear_Hunter", "Diamond_Hands", "Bull_Run_Pro", "Scalp_Master", "Algo_Trader", "Smart_Money", "Whale_Alert", "Degen_Pro", "Risk_Manager", "Chart_Wizard", "VWAP_Bounce", "EMA_Cross", "Volume_Hunter", "Candle_Reader", "Swing_King", "Leverage_Lord", "Satoshi_Jr", "Hodl_Hero", "Futures_King", "Spot_Master", "Perp_Trader", "Margin_Pro"][i],
  elo: 2200 - i * 40 + Math.floor(Math.random() * 20),
  gamesPlayed: 150 - i * 5 + Math.floor(Math.random() * 10),
  winRate: Math.max(40, 75 - i * 1.2 + Math.random() * 5),
})).map((u) => ({
  ...u,
  rank: u.elo >= 2100 ? "Legend" : u.elo >= 1800 ? "Diamond" : u.elo >= 1500 ? "Gold" : u.elo >= 1200 ? "Silver" : "Bronze",
}));

export function RankingsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-6 flex items-center gap-3">
          <Trophy className="h-6 w-6 text-primary" />
          <h1 className="font-display text-2xl font-bold text-foreground">Rankings</h1>
        </div>

        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-card/50 text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Player</th>
                <th className="px-4 py-3 text-right font-medium">ELO</th>
                <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">Games</th>
                <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">Win Rate</th>
                <th className="px-4 py-3 text-right font-medium">Rank</th>
              </tr>
            </thead>
            <tbody>
              {LEADERBOARD.map((user, i) => (
                <tr key={user.id} className="border-b border-border/50 transition-colors hover:bg-card/30">
                  <td className="px-4 py-2.5">
                    <span className="font-mono text-xs font-bold text-muted-foreground">
                      {i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-medium text-foreground">{user.username}</td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-foreground">{user.elo}</td>
                  <td className="hidden px-4 py-2.5 text-right font-mono text-muted-foreground sm:table-cell">{user.gamesPlayed}</td>
                  <td className="hidden px-4 py-2.5 text-right font-mono text-muted-foreground sm:table-cell">{user.winRate.toFixed(1)}%</td>
                  <td className="px-4 py-2.5 text-right">
                    <span className={cn("rounded-md border px-2 py-0.5 text-[10px] font-semibold", getRankColor(user.rank), getRankBgColor(user.rank))}>
                      {user.rank}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
