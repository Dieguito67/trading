import { useEffect, useRef, useCallback } from "react";
import { useGame } from "@/contexts/GameContext";

interface Props {
  className?: string;
}

export function LineChart({ className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number>(0);
  const { settings, priceHistory, currentPrice } = useGame();

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high DPI
    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    // Clear
    ctx.fillStyle = "rgba(17, 17, 30, 1)";
    ctx.fillRect(0, 0, w, h);

    const data = priceHistory[settings.pair] || [];
    if (data.length < 2) {
      ctx.fillStyle = "rgba(140, 140, 180, 0.5)";
      ctx.font = "14px Sora, system-ui";
      ctx.textAlign = "center";
      ctx.fillText("Waiting for price data...", w / 2, h / 2);
      return;
    }

    const padding = { top: 20, right: 60, bottom: 30, left: 10 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    const minPrice = Math.min(...data) * 0.9999;
    const maxPrice = Math.max(...data) * 1.0001;
    const priceRange = maxPrice - minPrice || 1;

    const toX = (i: number) => padding.left + (i / (data.length - 1)) * chartW;
    const toY = (p: number) => padding.top + (1 - (p - minPrice) / priceRange) * chartH;

    // Grid lines
    ctx.strokeStyle = "rgba(50, 50, 80, 0.3)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (i / 4) * chartH;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();

      // Price labels
      const price = maxPrice - (i / 4) * priceRange;
      ctx.fillStyle = "rgba(140, 140, 180, 0.6)";
      ctx.font = "11px JetBrains Mono, monospace";
      ctx.textAlign = "right";
      ctx.fillText(price.toFixed(2), w - 8, y + 4);
    }

    // Gradient fill
    const gradient = ctx.createLinearGradient(0, padding.top, 0, h - padding.bottom);
    const lastPrice = data[data.length - 1];
    const firstPrice = data[0];
    const isUp = lastPrice >= firstPrice;

    if (isUp) {
      gradient.addColorStop(0, "rgba(52, 211, 153, 0.15)");
      gradient.addColorStop(1, "rgba(52, 211, 153, 0)");
    } else {
      gradient.addColorStop(0, "rgba(248, 113, 113, 0.15)");
      gradient.addColorStop(1, "rgba(248, 113, 113, 0)");
    }

    ctx.beginPath();
    ctx.moveTo(toX(0), toY(data[0]));
    for (let i = 1; i < data.length; i++) {
      ctx.lineTo(toX(i), toY(data[i]));
    }
    ctx.lineTo(toX(data.length - 1), h - padding.bottom);
    ctx.lineTo(toX(0), h - padding.bottom);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(data[0]));
    for (let i = 1; i < data.length; i++) {
      ctx.lineTo(toX(i), toY(data[i]));
    }
    ctx.strokeStyle = isUp ? "rgba(52, 211, 153, 0.9)" : "rgba(248, 113, 113, 0.9)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Current price dot
    const lastX = toX(data.length - 1);
    const lastY = toY(lastPrice);

    ctx.beginPath();
    ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
    ctx.fillStyle = isUp ? "#34d399" : "#f87171";
    ctx.fill();

    // Glow around dot
    ctx.beginPath();
    ctx.arc(lastX, lastY, 8, 0, Math.PI * 2);
    ctx.fillStyle = isUp ? "rgba(52, 211, 153, 0.2)" : "rgba(248, 113, 113, 0.2)";
    ctx.fill();

    // Current price label
    ctx.fillStyle = isUp ? "#34d399" : "#f87171";
    ctx.font = "bold 12px JetBrains Mono, monospace";
    ctx.textAlign = "left";
    ctx.fillText(lastPrice.toFixed(2), lastX + 12, lastY + 4);
  }, [settings.pair, priceHistory, currentPrice]);

  useEffect(() => {
    const loop = () => {
      draw();
      animFrameRef.current = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [draw]);

  // Resize observer
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => draw());
    observer.observe(container);
    return () => observer.disconnect();
  }, [draw]);

  return (
    <div ref={containerRef} className={className} style={{ width: "100%", height: "100%" }}>
      <canvas ref={canvasRef} style={{ display: "block" }} />
    </div>
  );
}
