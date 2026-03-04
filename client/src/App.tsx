import { Route, Switch } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { GameProvider } from "@/contexts/GameContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { TickerBar } from "@/components/layout/TickerBar";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useMobile } from "@/hooks/useMobile";

// Pages
import { HomePage } from "@/components/pages/HomePage";
import { LobbyPage } from "@/components/pages/LobbyPage";
import { MatchmakingPage } from "@/components/pages/MatchmakingPage";
import { ArenaPage } from "@/components/pages/ArenaPage";
import { ResultsPage } from "@/components/pages/ResultsPage";
import { RankingsPage } from "@/components/pages/RankingsPage";
import { ClansPage } from "@/components/pages/ClansPage";
import { StatsPage } from "@/components/pages/StatsPage";
import { ProfilePage } from "@/components/pages/ProfilePage";
import { AcademyPage } from "@/components/pages/AcademyPage";
import { SettingsPage } from "@/components/pages/SettingsPage";
import { HowItWorksPage } from "@/components/pages/HowItWorksPage";
import { ComingSoonPage } from "@/components/pages/ComingSoonPage";

// Pages that hide the sidebar/ticker (fullscreen game pages)
const FULLSCREEN_ROUTES = ["/arena", "/matchmaking", "/results"];

function AppLayout() {
  const isMobile = useMobile();
  const path = window.location.pathname;
  const isFullscreen = FULLSCREEN_ROUTES.some((r) => path.startsWith(r));

  return (
    <div className="min-h-screen bg-background">
      {!isFullscreen && <Sidebar />}
      {!isFullscreen && <TickerBar />}

      <main
        className={
          isFullscreen
            ? ""
            : isMobile
              ? "pb-16"
              : "ml-56"
        }
      >
        <ErrorBoundary>
          <Switch>
            <Route path="/" component={HomePage} />
            <Route path="/lobby" component={LobbyPage} />
            <Route path="/matchmaking" component={MatchmakingPage} />
            <Route path="/arena" component={ArenaPage} />
            <Route path="/results" component={ResultsPage} />
            <Route path="/rankings" component={RankingsPage} />
            <Route path="/clans" component={ClansPage} />
            <Route path="/stats" component={StatsPage} />
            <Route path="/profile" component={ProfilePage} />
            <Route path="/academy" component={AcademyPage} />
            <Route path="/settings" component={SettingsPage} />
            <Route path="/how-it-works" component={HowItWorksPage} />
            <Route component={ComingSoonPage} />
          </Switch>
        </ErrorBoundary>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <GameProvider>
        <AppLayout />
      </GameProvider>
    </ThemeProvider>
  );
}
