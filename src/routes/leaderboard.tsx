import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/nova/AppShell";
import { AvatarBubble, EmptyState, PageHeader, XpBar } from "@/components/nova/bits";
import { ACHIEVEMENTS, levelInfo } from "@/lib/game/engine";
import { useGame } from "@/lib/game/store";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard — NOVAQUEST" },
      { name: "description", content: "See where you stand among NOVAQUEST explorers." },
      { property: "og:title", content: "Leaderboard — NOVAQUEST" },
      { property: "og:description", content: "See where you stand among NOVAQUEST explorers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <Leaderboard />
    </AppShell>
  ),
});

function Leaderboard() {
  const { state } = useGame();
  const p = state.profile;
  if (!p) return null;
  const info = levelInfo(state.xp);
  return (
    <>
      <PageHeader title="Leaderboard" subtitle="Rankings use real explorers only. Progress is stored on this device, so only you appear here." />
      <div className="glass overflow-hidden rounded-3xl">
        <div className="grid grid-cols-[48px_minmax(0,1fr)_auto] gap-4 border-b border-border px-5 py-3 text-xs uppercase tracking-wider text-muted-foreground">
          <span>Rank</span><span>Explorer</span><span>XP</span>
        </div>
        <div className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-4 bg-primary/15 px-5 py-4">
          <span className="font-display text-2xl font-bold">#1</span>
          <div className="flex min-w-0 items-center gap-3">
            <AvatarBubble avatar={p.avatar} size="sm" />
            <div className="min-w-0">
              <div className="truncate font-semibold">{p.name} <span className="text-xs text-accent">(you)</span></div>
              <div className="text-xs text-muted-foreground">Level {info.level} · {Object.keys(state.achievements).length}/{ACHIEVEMENTS.length} badges</div>
            </div>
          </div>
          <span className="font-display text-xl font-bold">{state.xp}</span>
        </div>
        <div className="px-5 py-4"><XpBar xp={state.xp} /></div>
      </div>
      <div className="mt-6">
        <EmptyState icon="🌌" title="No other explorers yet" body="Classmates who play on this device would appear here. Shared online rankings aren't part of this version, so no made-up players are shown." />
      </div>
    </>
  );
}
