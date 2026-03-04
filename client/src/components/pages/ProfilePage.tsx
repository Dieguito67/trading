import { motion } from "framer-motion";
import { User, Trophy, Swords, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { getRankColor, getRankBgColor } from "@/lib/constants";

export function ProfilePage() {
  const profile = {
    username: "Player_001",
    displayName: "Player",
    elo: 1350,
    rank: "Silver",
    gamesPlayed: 47,
    gamesWon: 22,
    totalPnl: 12450,
    winRate: 46.8,
    memberSince: "Dec 2024",
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        {/* Profile header */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full border border-border bg-card text-3xl">
            👤
          </div>
          <h1 className="mb-1 font-display text-2xl font-bold text-foreground">{profile.displayName}</h1>
          <p className="mb-2 text-sm text-muted-foreground">@{profile.username}</p>
          <div className={cn("inline-block rounded-lg border px-3 py-1 text-sm font-semibold", getRankColor(profile.rank), getRankBgColor(profile.rank))}>
            {profile.rank} · {profile.elo} ELO
          </div>
        </div>

        {/* Stats grid */}
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: "Games", value: profile.gamesPlayed, icon: Swords },
            { label: "Wins", value: profile.gamesWon, icon: Trophy },
            { label: "Win Rate", value: `${profile.winRate}%`, icon: TrendingUp },
            { label: "Member Since", value: profile.memberSince, icon: User },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-border bg-card/50 p-4 text-center">
              <stat.icon className="mx-auto mb-2 h-4 w-4 text-primary" />
              <div className="font-mono text-lg font-bold text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Rank progression */}
        <div className="rounded-xl border border-border bg-card/50 p-4">
          <h3 className="mb-3 text-xs font-medium text-muted-foreground">Rank Progression</h3>
          <div className="flex items-center gap-2">
            {["Bronze", "Silver", "Gold", "Diamond", "Legend"].map((r) => {
              const isActive = r === profile.rank;
              const isPast = ["Bronze"].includes(r) && profile.rank !== "Bronze";
              return (
                <div key={r} className="flex-1 text-center">
                  <div
                    className={cn(
                      "mx-auto mb-1 h-2 rounded-full",
                      isActive ? "bg-primary" : isPast ? "bg-primary/40" : "bg-muted"
                    )}
                  />
                  <span className={cn("text-[10px]", isActive ? getRankColor(r) + " font-semibold" : "text-muted-foreground")}>
                    {r}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
