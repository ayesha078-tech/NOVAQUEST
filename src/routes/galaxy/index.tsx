import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/nova/AppShell";
import { PageHeader } from "@/components/nova/bits";
import { PlanetOrb } from "@/components/nova/PlanetOrb";
import { PLANETS, MISSIONS } from "@/lib/game/data";
import { isPlanetUnlocked, planetProgress } from "@/lib/game/engine";
import { useGame } from "@/lib/game/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/galaxy/")({
  head: () => ({
    meta: [
      { title: "Galaxy Map — NOVAQUEST" },
      { name: "description", content: "Explore subject planets and choose your next learning mission." },
      { property: "og:title", content: "Galaxy Map — NOVAQUEST" },
      { property: "og:description", content: "Explore subject planets and choose your next learning mission." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <GalaxyMap />
    </AppShell>
  ),
});

// Positions (percent) along the glowing path on wide screens
const POS = [
  { x: 12, y: 62 }, { x: 31, y: 30 }, { x: 50, y: 64 }, { x: 69, y: 30 }, { x: 87, y: 60 },
];

function GalaxyMap() {
  const { state } = useGame();
  const done = Object.keys(state.completions).length;
  const pct = Math.round((done / MISSIONS.length) * 100);
  return (
    <>
      <PageHeader title="Galaxy Map" subtitle="Choose a planet, explore its missions and earn XP to unlock new worlds."
        action={
          <div className="glass w-full rounded-2xl p-4 sm:w-64">
            <div className="flex justify-between text-sm"><span>Galaxy progress</span><span className="font-semibold">{pct}%</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-gradient-primary" style={{ width: `${pct}%` }} /></div>
            <div className="mt-1 text-xs text-muted-foreground">{done} of {MISSIONS.length} missions · {state.xp} XP</div>
          </div>
        } />
      <div className="glass relative overflow-hidden rounded-[2rem] p-6 lg:h-[560px] lg:p-0">
        <svg className="absolute inset-0 hidden size-full lg:block" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points={POS.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="var(--primary-glow)" strokeWidth="3" strokeOpacity=".55"
            strokeDasharray="6 6" className="animate-dash" vectorEffect="non-scaling-stroke" />
        </svg>
        <ul className="relative grid gap-6 sm:grid-cols-2 lg:block">
          {PLANETS.map((p, i) => {
            const unlocked = isPlanetUnlocked(state, p);
            const prog = planetProgress(state, p);
            const pos = POS[i] ?? { x: 50, y: 50 };
            const inner = (
              <>
                <PlanetOrb planet={p} size={110} locked={!unlocked} className={cn(unlocked && "animate-float")} />
                <div className={cn("glass mt-6 rounded-2xl px-4 py-2 text-center", prog.done === prog.total && "border-success")}>
                  <div className="font-display font-semibold">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.subject}</div>
                  <div className="mt-1 text-xs font-semibold text-accent">
                    {unlocked ? `${prog.done}/${prog.total} missions` : `🔒 ${p.unlockXp - state.xp} XP to unlock`}
                  </div>
                </div>
              </>
            );
            return (
              <li key={p.id} className="lg:absolute lg:-translate-x-1/2 lg:-translate-y-1/2" style={{ left: `${pos.x}%`, top: `${pos.y}%` }}>
                <Link to="/galaxy/$planetId" params={{ planetId: p.id }} aria-label={`${p.name} — ${p.subject}${unlocked ? "" : " (locked)"}`}
                  className="flex flex-col items-center rounded-3xl p-2 transition hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring">
                  {inner}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
