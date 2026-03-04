import { useState } from "react";
import { motion } from "framer-motion";
import { Settings, Volume2, VolumeX, Monitor, Bell, BellOff } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChartType } from "@shared/types";

export function SettingsPage() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [chartType, setChartType] = useState<ChartType>("tradingview");
  const [defaultLeverage, setDefaultLeverage] = useState(10);
  const [notifications, setNotifications] = useState(true);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-6 flex items-center gap-3">
          <Settings className="h-6 w-6 text-primary" />
          <h1 className="font-display text-2xl font-bold text-foreground">Settings</h1>
        </div>

        <div className="space-y-4">
          {/* Sound */}
          <div className="flex items-center justify-between rounded-xl border border-border bg-card/50 p-4">
            <div className="flex items-center gap-3">
              {soundEnabled ? <Volume2 className="h-5 w-5 text-primary" /> : <VolumeX className="h-5 w-5 text-muted-foreground" />}
              <div>
                <div className="text-sm font-medium text-foreground">Sound Effects</div>
                <div className="text-xs text-muted-foreground">Trade sounds, notifications, and alerts</div>
              </div>
            </div>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={cn(
                "relative h-6 w-11 rounded-full transition-colors",
                soundEnabled ? "bg-primary" : "bg-muted"
              )}
            >
              <div className={cn(
                "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform",
                soundEnabled ? "translate-x-5.5" : "translate-x-0.5"
              )} />
            </button>
          </div>

          {/* Chart type */}
          <div className="rounded-xl border border-border bg-card/50 p-4">
            <div className="mb-3 flex items-center gap-3">
              <Monitor className="h-5 w-5 text-primary" />
              <div>
                <div className="text-sm font-medium text-foreground">Default Chart</div>
                <div className="text-xs text-muted-foreground">Choose your preferred chart type</div>
              </div>
            </div>
            <div className="flex gap-2">
              {[
                { key: "tradingview" as const, label: "TradingView" },
                { key: "linechart" as const, label: "Line Chart" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => setChartType(opt.key)}
                  className={cn(
                    "flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                    chartType === opt.key
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:text-foreground"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Default leverage */}
          <div className="rounded-xl border border-border bg-card/50 p-4">
            <div className="mb-3">
              <div className="text-sm font-medium text-foreground">Default Leverage</div>
              <div className="text-xs text-muted-foreground">Applied when entering the arena</div>
            </div>
            <div className="flex items-center gap-3">
              <div className="slider-container flex-1">
                <input
                  type="range"
                  min={1}
                  max={100}
                  value={defaultLeverage}
                  onChange={(e) => setDefaultLeverage(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <span className="w-12 text-right font-mono text-sm font-semibold text-primary">{defaultLeverage}x</span>
            </div>
          </div>

          {/* Notifications */}
          <div className="flex items-center justify-between rounded-xl border border-border bg-card/50 p-4">
            <div className="flex items-center gap-3">
              {notifications ? <Bell className="h-5 w-5 text-primary" /> : <BellOff className="h-5 w-5 text-muted-foreground" />}
              <div>
                <div className="text-sm font-medium text-foreground">Notifications</div>
                <div className="text-xs text-muted-foreground">Game invites and rank changes</div>
              </div>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={cn(
                "relative h-6 w-11 rounded-full transition-colors",
                notifications ? "bg-primary" : "bg-muted"
              )}
            >
              <div className={cn(
                "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform",
                notifications ? "translate-x-5.5" : "translate-x-0.5"
              )} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
