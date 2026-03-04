import { useCallback, useRef } from "react";

type SoundName = "open" | "close" | "tick" | "win" | "lose" | "liquidation" | "click" | "notification";

// Simple oscillator-based sounds (no audio files needed)
export function useSound() {
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    return ctxRef.current;
  }, []);

  const play = useCallback(
    (name: SoundName) => {
      try {
        const ctx = getCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.08, now);

        switch (name) {
          case "open":
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.linearRampToValueAtTime(900, now + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            osc.stop(now + 0.15);
            break;
          case "close":
            osc.frequency.setValueAtTime(800, now);
            osc.frequency.linearRampToValueAtTime(500, now + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            osc.stop(now + 0.15);
            break;
          case "tick":
            osc.frequency.setValueAtTime(1200, now);
            gain.gain.setValueAtTime(0.03, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
            osc.stop(now + 0.05);
            break;
          case "win":
            osc.frequency.setValueAtTime(523, now);
            osc.frequency.setValueAtTime(659, now + 0.1);
            osc.frequency.setValueAtTime(784, now + 0.2);
            osc.frequency.setValueAtTime(1047, now + 0.3);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
            osc.stop(now + 0.5);
            break;
          case "lose":
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.linearRampToValueAtTime(200, now + 0.3);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
            osc.stop(now + 0.4);
            break;
          case "liquidation":
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(200, now);
            osc.frequency.linearRampToValueAtTime(80, now + 0.5);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
            osc.stop(now + 0.6);
            break;
          case "click":
            osc.frequency.setValueAtTime(800, now);
            gain.gain.setValueAtTime(0.04, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
            osc.stop(now + 0.03);
            break;
          case "notification":
            osc.frequency.setValueAtTime(880, now);
            osc.frequency.setValueAtTime(1100, now + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            osc.stop(now + 0.2);
            break;
        }

        osc.start(now);
      } catch {
        // Audio context not available
      }
    },
    [getCtx]
  );

  return { play };
}
