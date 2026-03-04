import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GraduationCap, BookOpen, ChevronRight, Check, X } from "lucide-react";
import { ACADEMY_LESSONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function AcademyPage() {
  const [selectedLesson, setSelectedLesson] = useState<number | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<number>>(new Set());

  const lesson = selectedLesson ? ACADEMY_LESSONS.find((l) => l.id === selectedLesson) : null;

  const handleComplete = (id: number) => {
    setCompletedLessons((prev) => new Set([...prev, id]));
    setSelectedLesson(null);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-6 flex items-center gap-3">
          <GraduationCap className="h-6 w-6 text-primary" />
          <h1 className="font-display text-2xl font-bold text-foreground">Academy</h1>
        </div>

        <p className="mb-6 text-sm text-muted-foreground">
          Master trading fundamentals and competitive strategies. Complete all 10 lessons to become a Trade Arena expert.
        </p>

        {/* Progress */}
        <div className="mb-6 rounded-xl border border-border bg-card/50 p-4">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-mono font-semibold text-foreground">{completedLessons.size}/10</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${(completedLessons.size / 10) * 100}%` }}
            />
          </div>
        </div>

        {/* Lesson list */}
        <AnimatePresence mode="wait">
          {!lesson ? (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2">
              {ACADEMY_LESSONS.map((l) => {
                const isCompleted = completedLessons.has(l.id);
                return (
                  <button
                    key={l.id}
                    onClick={() => setSelectedLesson(l.id)}
                    className="flex w-full items-center gap-3 rounded-xl border border-border bg-card/50 p-4 text-left transition-colors hover:bg-card"
                  >
                    <div className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
                      isCompleted ? "bg-emerald-500/10 text-emerald-400" : "bg-primary/10 text-primary"
                    )}>
                      {isCompleted ? <Check className="h-4 w-4" /> : l.id}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-foreground">{l.title}</div>
                      <div className="truncate text-xs text-muted-foreground">{l.description}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={cn(
                        "rounded px-1.5 py-0.5 text-[10px] font-medium capitalize",
                        l.difficulty === "beginner" ? "bg-emerald-500/10 text-emerald-400" :
                        l.difficulty === "intermediate" ? "bg-blue-500/10 text-blue-400" :
                        "bg-purple-500/10 text-purple-400"
                      )}>
                        {l.difficulty}
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </button>
                );
              })}
            </motion.div>
          ) : (
            <motion.div key="detail" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <button
                onClick={() => setSelectedLesson(null)}
                className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                <ChevronRight className="h-4 w-4 rotate-180" /> Back to lessons
              </button>

              <div className="rounded-xl border border-border bg-card/50 p-6">
                <div className="mb-4 flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-foreground">{lesson.title}</h2>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="capitalize">{lesson.difficulty}</span>
                      <span>·</span>
                      <span>{lesson.duration}</span>
                    </div>
                  </div>
                </div>

                <div className="prose prose-invert prose-sm max-w-none mb-6">
                  {lesson.content.split("\n\n").map((paragraph, i) => (
                    <p key={i} className="mb-3 text-sm leading-relaxed text-foreground/80 whitespace-pre-line">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <button
                  onClick={() => handleComplete(lesson.id)}
                  className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  {completedLessons.has(lesson.id) ? "✓ Completed" : "Mark as Complete"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
