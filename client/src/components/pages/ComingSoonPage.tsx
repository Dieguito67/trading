import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export function ComingSoonPage() {
  const [, navigate] = useLocation();

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="mb-4 text-5xl">🚀</div>
        <h1 className="mb-2 font-display text-2xl font-bold text-foreground">Coming Soon</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          This feature is under development. Stay tuned!
        </p>
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back Home
        </button>
      </motion.div>
    </div>
  );
}
