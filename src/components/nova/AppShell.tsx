import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { LayoutDashboard, Orbit, CalendarDays, Trophy, Medal, UserRound } from "lucide-react";
import { useGame } from "@/lib/game/store";
import { levelInfo } from "@/lib/game/engine";
import { Logo } from "./Logo";
import { AvatarBubble, EmptyState, GlowButtonLink } from "./bits";
import { Starfield } from "./Starfield";
import { Skeleton } from "@/components/ui/skeleton";

const NAV = [
  { to: "/dashboard", label: "Mission Control", icon: LayoutDashboard },
  { to: "/galaxy", label: "Galaxy Map", icon: Orbit },
  { to: "/planner", label: "Study Planner", icon: CalendarDays },
  { to: "/achievements", label: "Achievements", icon: Trophy },
  { to: "/leaderboard", label: "Leaderboard", icon: Medal },
  { to: "/profile", label: "Profile", icon: UserRound },
] as const;

export function AppShell({ children, requireProfile = true }: { children: ReactNode; requireProfile?: boolean }) {
  const { ready, state, storageError } = useGame();
  const info = levelInfo(state.xp);

  let body: ReactNode = children;
  if (!ready) {
    body = (
      <div className="space-y-4" aria-busy="true" aria-label="Loading your progress">
        <Skeleton className="h-10 w-64 bg-muted" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28 bg-muted" /><Skeleton className="h-28 bg-muted" /><Skeleton className="h-28 bg-muted" />
        </div>
        <Skeleton className="h-64 bg-muted" />
      </div>
    );
  } else if (requireProfile && !state.profile) {
    body = (
      <EmptyState icon="🧑‍🚀" title="Create your explorer profile first" body="Your profile stores your XP, missions and badges on this device so you can pick up right where you left off."
        action={<GlowButtonLink to="/profile">Create profile</GlowButtonLink>} />
    );
  }

  return (
    <div className="min-h-screen">
      <Starfield />
      <aside className="glass fixed inset-y-3 left-3 z-30 hidden w-60 flex-col rounded-3xl p-5 lg:flex">
        <Logo />
        <nav className="mt-8 flex flex-col gap-1" aria-label="App">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-gradient-primary !text-primary-foreground shadow-glow" }}>
              <Icon className="size-4" /> {label}
            </Link>
          ))}
        </nav>
        {state.profile && (
          <div className="mt-auto rounded-2xl bg-secondary/60 p-3">
            <div className="flex items-center gap-3">
              <AvatarBubble avatar={state.profile.avatar} size="sm" />
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{state.profile.name}</div>
                <div className="text-xs text-muted-foreground">Level {info.level} · {state.xp} XP</div>
              </div>
            </div>
          </div>
        )}
      </aside>

      <header className="glass sticky top-0 z-30 flex items-center justify-between px-4 py-3 lg:hidden">
        <Logo />
        {state.profile && (
          <Link to="/profile" aria-label="Your profile" className="flex items-center gap-2 text-xs text-muted-foreground">
            Lv {info.level}
            <AvatarBubble avatar={state.profile.avatar} size="sm" />
          </Link>
        )}
      </header>

      <main className="px-4 pb-28 pt-6 sm:px-6 lg:ml-64 lg:px-8 lg:pb-10 lg:pt-8">
        {storageError && <div role="alert" className="mb-4 rounded-xl border border-destructive/50 bg-destructive/15 px-4 py-3 text-sm">{storageError}</div>}
        {body}
      </main>

      <nav aria-label="App mobile" className="glass fixed inset-x-2 bottom-2 z-30 grid grid-cols-6 rounded-2xl p-1 lg:hidden">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="flex flex-col items-center gap-0.5 rounded-xl py-2 text-[10px] text-muted-foreground"
            activeProps={{ className: "bg-gradient-primary !text-primary-foreground" }}>
            <Icon className="size-5" />
            <span className="truncate">{label.split(" ")[0]}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
