import { useGame } from "@/contexts/GameContext";
import { ALL_PAIRS, formatPrice } from "@/lib/constants";

export function TickerBar() {
  const { prices } = useGame();

  const items = ALL_PAIRS.filter((p) => prices[p.symbol]).map((pair) => {
    const price = prices[pair.symbol];
    return { symbol: pair.symbol, label: pair.label, price, decimals: pair.decimals };
  });

  if (items.length === 0) return null;

  return (
    <div className="relative h-8 overflow-hidden border-b border-border bg-card/50">
      <div className="animate-ticker flex h-full items-center gap-8 whitespace-nowrap px-4">
        {[...items, ...items].map((item, i) => (
          <div key={`${item.symbol}-${i}`} className="flex items-center gap-2 text-xs">
            <span className="font-medium text-muted-foreground">{item.symbol}</span>
            <span className="font-mono text-foreground">{formatPrice(item.price, item.decimals)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
