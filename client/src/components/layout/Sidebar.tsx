import { useState, useCallback, useRef, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useMobile } from "@/hooks/useMobile";
import { cn } from "@/lib/utils";
import {
  Home, Swords, Trophy, Users, BarChart3, GraduationCap,
  Settings, ChevronLeft, ChevronRight, Menu, X, User,
} from "lucide-react";

const NAV_ITEMS = [
  { path: "/", label: "Home", icon: Home },
  { path: "/lobby", label: "Play", icon: Swords },
  { path: "/rankings", label: "Rankings", icon: Trophy },
  { path: "/clans", label: "Clans", icon: Users },
  { path: "/stats", label: "Stats", icon: BarChart3 },
  { path: "/academy", label: "Academy", icon: GraduationCap },
  { path: "/profile", label: "Profile", icon: User },
  { path: "/settings", label: "Settings", icon: Settings },
];

const MOBILE_NAV = [
  { path: "/", label: "Home", icon: Home },
  { path: "/lobby", label: "Play", icon: Swords },
  { path: "/rankings", label: "Rank", icon: Trophy },
  { path: "/stats", label: "Stats", icon: BarChart3 },
];

export function Sidebar() {
  const isMobile = useMobile();

  if (isMobile) return <MobileNav />;
  return <DesktopSidebar />;
}

function DesktopSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [location] = useLocation();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-full flex-col border-r border-border bg-card transition-[width] duration-200",
        collapsed ? "w-16" : "w-56"
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center border-b border-border px-4">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <span className="text-xl">🏟️</span>
          {!collapsed && (
            <span className="font-display text-lg font-bold text-gradient">
              Trade Arena
            </span>
          )}
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
          return (
            <Link key={item.path} href={item.path}>
              <div
                className={cn(
                  "mx-2 mb-1 flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span className="font-medium">{item.label}</span>}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex h-10 items-center justify-center border-t border-border text-muted-foreground transition-colors hover:text-foreground"
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>
    </aside>
  );
}

function MobileNav() {
  const [location] = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const touchStartRef = useRef<number>(0);
  const touchCurrentRef = useRef<number>(0);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Swipe to open/close
  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      touchStartRef.current = e.touches[0].clientX;
    };
    const handleTouchMove = (e: TouchEvent) => {
      touchCurrentRef.current = e.touches[0].clientX;
    };
    const handleTouchEnd = () => {
      const diff = touchCurrentRef.current - touchStartRef.current;
      if (!drawerOpen && touchStartRef.current < 30 && diff > 80) {
        setDrawerOpen(true);
      }
      if (drawerOpen && diff < -80) {
        setDrawerOpen(false);
      }
    };

    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchmove", handleTouchMove, { passive: true });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, [drawerOpen]);

  return (
    <>
      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t border-border bg-card safe-bottom">
        {MOBILE_NAV.map((item) => {
          const isActive = location === item.path;
          return (
            <Link key={item.path} href={item.path}>
              <div
                className={cn(
                  "flex flex-col items-center gap-0.5 px-3 py-2 text-[10px]",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </div>
            </Link>
          );
        })}
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center gap-0.5 px-3 py-2 text-[10px] text-muted-foreground"
        >
          <Menu className="h-5 w-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Drawer overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/50"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={cn(
          "fixed left-0 top-0 z-[70] h-full w-64 border-r border-border bg-card transition-transform duration-300 ease-out",
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        )}
        style={{ touchAction: "manipulation" }}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <span className="font-display text-lg font-bold text-gradient">Trade Arena</span>
          <button onClick={() => setDrawerOpen(false)} className="text-muted-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="py-3">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.path;
            return (
              <Link key={item.path} href={item.path}>
                <div
                  onClick={() => setDrawerOpen(false)}
                  className={cn(
                    "mx-2 mb-1 flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
