import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, Swords, TrendingUp, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    icon: Swords,
    title: "Welcome to Trade Arena",
    desc: "Compete in real-time PvP trading battles. 3 players trade simultaneously on real market prices. Best P&L wins!",
  },
  {
    icon: TrendingUp,
    title: "How to Trade",
    desc: "Go long (bet price goes up) or short (bet price goes down). Use leverage to amplify your gains — but be careful, it amplifies losses too!",
  },
  {
    icon: Trophy,
    title: "Win & Rank Up",
    desc: "Win games to earn ELO points and climb the rankings from Bronze to Legend. Join a clan and compete as a team!",
  },
];

interface Props {
  onComplete: () => void;
}

export function Onboarding({ onComplete }: Props) {
  const [step, setStep] = useState(0);

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-sm rounded-2xl border border-border bg-card p-6"
      >
        <button
          onClick={onComplete}
          className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="text-center"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              {(() => {
                const Icon = STEPS[step].icon;
                return <Icon className="h-7 w-7 text-primary" />;
              })()}
            </div>
            <h2 className="mb-2 font-display text-lg font-bold text-foreground">{STEPS[step].title}</h2>
            <p className="mb-6 text-sm leading-relaxed text-muted-foreground">{STEPS[step].desc}</p>
          </motion.div>
        </AnimatePresence>

        {/* Dots */}
        <div className="mb-4 flex justify-center gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === step ? "w-6 bg-primary" : "w-1.5 bg-muted"
              )}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground"
        >
          {step < STEPS.length - 1 ? "Next" : "Get Started"}
          <ChevronRight className="h-4 w-4" />
        </button>
      </motion.div>
    </div>
  );
}
