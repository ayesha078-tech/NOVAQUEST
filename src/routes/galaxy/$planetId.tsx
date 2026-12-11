import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Lock, Play, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/nova/AppShell";
import { DIFF_STYLE, EmptyState, GlowButtonLink } from "@/components/nova/bits";
import { PlanetOrb } from "@/components/nova/PlanetOrb";
import { getPlanet, missionsFor } from "@/lib/game/data";
import { isMissionUnlocked, isPlanetUnlocked, planetProgress } from "@/lib/game/engine";
import { useGame } from "@/lib/game/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/galaxy/$planetId")({
  loader: ({ params }) => {
    const planet = getPlanet(params.planetId);
    if (!planet) throw notFound();
    return { planetId: planet.id };
  },
  head: ({ loaderData }) => {
    const p = loaderData ? getPlanet(loaderData.planetId) : undefined;
    const title = p ? `${p.name} · ${p.subject} — NOVAQUEST` : "Planet — NOVAQUEST";
    return {
      meta: [
        { title },
        { name: "description", content: p ? `Missions on ${p.name}: ${p.tagline}` : "Planet missions" },
        { property: "og:title", content: title },
        { property: "og:description", content: p?.tagline ?? "Planet missions" },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: PlanetPage,
  notFoundComponent: () => (
    <AppShell requireProfile={false}>
      <EmptyState icon="🌑" title="Planet not found" body="That world isn't on our star charts." action={<GlowButtonLink to="/galaxy">Back to galaxy</GlowButtonLink>} />
    </AppShell>
  ),
  errorComponent: () => (
    <AppShell requireProfile={false}>
      <EmptyState icon="⚠️" title="Navigation error" body="This planet could not be loaded." action={<GlowButtonLink to="/galaxy">Back to galaxy</GlowButtonLink>} />
    </AppShell>
  ),
});


function PlanetPage() {
  const { planetId } = Route.useLoaderData();
  return (
    <AppShell>
      <PlanetContent planetId={planetId} />
    </AppShell>
  );
}

function PlanetContent({ planetId }: { planetId: string }) {
  const { state } = useGame();
  const planet = getPlanet(planetId);
  if (!planet) return null;
  const unlocked = isPlanetUnlocked(state, planet);
  const prog = planetProgress(state, planet);
  const missions = missionsFor(planet.id);

  return (
    <div className="space-y-6">
      <Link to="/galaxy" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Galaxy map</Link>
      <div className="glass flex flex-col items-center gap-8 rounded-[2rem] p-8 sm:flex-row">
        <PlanetOrb planet={planet} size={150} locked={!unlocked} className="animate-float shrink-0" />
        <div className="text-center sm:text-left">
          <div className="text-xs uppercase tracking-[0.3em] text-accent">{planet.subject}</div>
          <h1 className="font-display text-4xl font-bold">{planet.name}</h1>
          <p className="mt-2 text-muted-foreground">{planet.tagline}</p>
          <p className="mt-3 text-sm font-semibold">{prog.done} of {prog.total} missions complete</p>
        </div>
      </div>

      {!unlocked ? (
        <EmptyState icon="🔒" title={`${planet.name} is locked`} body={`Earn ${planet.unlockXp} XP to unlock this world. You have ${state.xp} XP — ${planet.unlockXp - state.xp} to go.`}
          action={<GlowButtonLink to="/galaxy">Find missions on open planets</GlowButtonLink>} />
      ) : (
        <ol className="space-y-4">
          {missions.map((m, i) => {
            const open = isMissionUnlocked(state, m, planet);
            const done = state.completions[m.id];
            return (
              <li key={m.id} className={cn("glass flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center", !open && "opacity-60")}>
                <div className={cn("grid size-12 shrink-0 place-items-center rounded-2xl font-display text-lg font-bold", done ? "bg-success/25 text-success" : "bg-secondary")}>
                  {done ? <CheckCircle2 className="size-6" /> : open ? i + 1 : <Lock className="size-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-semibold">{m.title}</h2>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", DIFF_STYLE[m.difficulty])}>{m.difficulty}</span>
                    <span className="rounded-full bg-primary/25 px-2.5 py-0.5 text-xs font-semibold">+{m.xp} XP</span>
                    <span className="text-xs text-muted-foreground">{m.kind === "quiz" ? `${m.questions.length} questions` : `${m.cards.length}-part lesson`}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{m.description}</p>
                  {done && <p className="mt-1 text-xs text-success">Completed{m.kind === "quiz" ? ` · best score ${done.bestScore}/${done.total}` : ""} · {done.xpAwarded} XP earned</p>}
                  {!open && <p className="mt-1 text-xs text-muted-foreground">Complete the previous mission to unlock.</p>}
                </div>
                {open && (
                  <Link to="/mission/$missionId" params={{ missionId: m.id }}
                    className={cn("inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold", done ? "glass" : "bg-gradient-primary text-primary-foreground shadow-glow")}>
                    {done ? <><RotateCcw className="size-4" /> Replay</> : <><Play className="size-4" /> Start mission</>}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
