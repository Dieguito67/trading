import { Wallet } from "lucide-react";

export function WalletButton() {
  return (
    <button className="flex items-center gap-2 rounded-lg border border-border bg-card/50 px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
      <Wallet className="h-4 w-4" />
      Connect Wallet
    </button>
  );
}
