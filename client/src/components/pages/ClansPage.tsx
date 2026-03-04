import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Plus, Shield, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

const DEMO_CLANS = [
  { id: 1, name: "Alpha Wolves", tag: "WOLF", memberCount: 12, totalElo: 18500, description: "Top-tier traders only" },
  { id: 2, name: "Diamond Hands", tag: "DIAM", memberCount: 8, totalElo: 14200, description: "We hold, we win" },
  { id: 3, name: "Degen Squad", tag: "DGEN", memberCount: 15, totalElo: 16800, description: "High leverage, high risk, high reward" },
  { id: 4, name: "Smart Money", tag: "SMRT", memberCount: 6, totalElo: 10200, description: "Data-driven trading" },
  { id: 5, name: "Bull Run", tag: "BULL", memberCount: 10, totalElo: 13500, description: "Always bullish" },
];

export function ClansPage() {
  const [tab, setTab] = useState<"browse" | "create">("browse");

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-6 flex items-center gap-3">
          <Users className="h-6 w-6 text-primary" />
          <h1 className="font-display text-2xl font-bold text-foreground">Clans</h1>
        </div>

        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setTab("browse")}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              tab === "browse" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            )}
          >
            Browse Clans
          </button>
          <button
            onClick={() => setTab("create")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              tab === "create" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            )}
          >
            <Plus className="h-3.5 w-3.5" /> Create
          </button>
        </div>

        {tab === "browse" ? (
          <div className="space-y-3">
            {DEMO_CLANS.map((clan) => (
              <div key={clan.id} className="rounded-xl border border-border bg-card/50 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    <span className="font-display font-semibold text-foreground">{clan.name}</span>
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono font-semibold text-muted-foreground">
                      [{clan.tag}]
                    </span>
                  </div>
                  <button className="rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20">
                    Join
                  </button>
                </div>
                <p className="mb-2 text-xs text-muted-foreground">{clan.description}</p>
                <div className="flex gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" /> {clan.memberCount} members
                  </span>
                  <span className="flex items-center gap-1">
                    <Trophy className="h-3 w-3" /> {clan.totalElo} ELO
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card/50 p-6">
            <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Create a Clan</h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Clan Name</label>
                <input className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" placeholder="Enter clan name" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Tag (2-6 characters)</label>
                <input className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" placeholder="e.g. WOLF" maxLength={6} />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Description</label>
                <textarea className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" placeholder="Describe your clan..." rows={3} />
              </div>
              <button className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                Create Clan
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
