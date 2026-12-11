import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock, RotateCcw, X } from "lucide-react";
import { AppShell } from "@/components/nova/AppShell";
import { DIFF_STYLE, EmptyState, GlowButtonLink } from "@/components/nova/bits";
import { getMission, getPlanet, type LessonMission, type QuizMission } from "@/lib/game/data";
import { PASS_RATIO, isMissionUnlocked, type submitMission } from "@/lib/game/engine";
import { useGame } from "@/lib/game/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/mission/$missionId")({
  loader: ({ params }) => {
    const m = getMission(params.missionId);
    if (!m) throw notFound();
    return { missionId: m.id };
  },
  head: ({ loaderData }) => {
    const m = loaderData ? getMission(loaderData.missionId) : undefined;
    const title = m ? `${m.title} — NOVAQUEST` : "Mission — NOVAQUEST";
    return {
      meta: [
        { title },
        { name: "description", content: m?.description ?? "A NOVAQUEST learning mission." },
        { property: "og:title", content: title },
        { property: "og:description", content: m?.description ?? "A NOVAQUEST learning mission." },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: MissionPage,
  notFoundComponent: () => (
    <AppShell requireProfile={false}>
      <EmptyState icon="🛸" title="Mission not found" body="This mission doesn't exist in our logs." action={<GlowButtonLink to="/galaxy">Back to galaxy</GlowButtonLink>} />
    </AppShell>
  ),
  errorComponent: () => (
    <AppShell requireProfile={false}>
      <EmptyState icon="⚠️" title="Mission failed to load" body="Something went wrong loading this mission." action={<GlowButtonLink to="/galaxy">Back to galaxy</GlowButtonLink>} />
    </AppShell>
  ),
});

type Result = ReturnType<typeof submitMission>;

function MissionPage() {
  const { missionId } = Route.useLoaderData();
  return (
    <AppShell>
      <MissionGate missionId={missionId} />
    </AppShell>
  );
}

function MissionGate({ missionId }: { missionId: string }) {
  const { state } = useGame();
  const mission = getMission(missionId);
  const planet = mission ? getPlanet(mission.planet) : undefined;
  const [run, setRun] = useState(0);
  if (!mission || !planet) return null;
  if (!isMissionUnlocked(state, mission, planet)) {
    return <EmptyState icon="🔒" title="Mission locked" body="Unlock the planet and finish the earlier missions first." action={<GlowButtonLink to="/galaxy">Open galaxy map</GlowButtonLink>} />;
  }
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/galaxy/$planetId" params={{ planetId: planet.id }} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> {planet.name}
        </Link>
        <div className="flex items-center gap-2 text-xs">
          <span className={cn("rounded-full px-2.5 py-1 font-semibold", DIFF_STYLE[mission.difficulty])}>{mission.difficulty}</span>
          <span className="rounded-full bg-primary/25 px-2.5 py-1 font-semibold">+{mission.xp} XP</span>
        </div>
      </div>
      <h1 className="font-display text-3xl font-bold">{mission.title}</h1>
      {mission.kind === "quiz"
        ? <QuizRunner key={run} mission={mission} onRetry={() => setRun((r) => r + 1)} />
        : <LessonRunner key={run} mission={mission} onRetry={() => setRun((r) => r + 1)} />}
    </div>
  );
}

function useTimer(running: boolean) {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [running]);
  return `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
}

function QuizRunner({ mission, onRetry }: { mission: QuizMission; onRetry: () => void }) {
  const { submit, state } = useGame();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const submitted = useRef(false);
  const time = useTimer(!result);
  const total = mission.questions.length;
  const question = mission.questions[index];

  if (result) return <Results mission={mission} score={score} total={total} result={result} onRetry={onRetry} />;
  if (!question) return null;
  const correct = picked === question.answer;

  const check = () => {
    if (picked === null || checked) return;
    setChecked(true);
    if (picked === question.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (index + 1 < total) {
      setIndex(index + 1); setPicked(null); setChecked(false);
      return;
    }
    if (submitted.current) return;
    submitted.current = true;
    setResult(submit(mission.id, score, total));
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
      <div className="glass rounded-3xl p-5 sm:p-7">
        <div className="flex items-center gap-4">
          <span className="shrink-0 text-sm font-semibold">Question {index + 1} of {total}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={index + (checked ? 1 : 0)} aria-valuemax={total} aria-label="Quiz progress">
            <div className="h-full bg-gradient-primary transition-all" style={{ width: `${((index + (checked ? 1 : 0)) / total) * 100}%` }} />
          </div>
          <span className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground"><Clock className="size-4" />{time}</span>
        </div>
        <h2 className="mt-6 font-display text-2xl font-semibold">{question.q}</h2>
        <div className="mt-5 grid gap-3" role="radiogroup" aria-label="Answers">
          {question.options.map((opt, i) => {
            const isPicked = picked === i;
            const isAnswer = checked && i === question.answer;
            const isWrong = checked && isPicked && !correct;
            return (
              <button key={opt} role="radio" aria-checked={isPicked} disabled={checked} onClick={() => setPicked(i)}
                className={cn("flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition",
                  isAnswer ? "border-success bg-success/20" : isWrong ? "border-destructive bg-destructive/20" : isPicked ? "border-accent bg-accent/15 shadow-glow-accent" : "border-border bg-secondary/40 hover:bg-secondary")}>
                <span className="grid size-7 shrink-0 place-items-center rounded-full border border-current text-xs font-bold">{String.fromCharCode(65 + i)}</span>
                <span className="flex-1">{opt}</span>
                {isAnswer && <Check className="size-5 text-success" />}
                {isWrong && <X className="size-5 text-destructive" />}
              </button>
            );
          })}
        </div>
        {checked && (
          <div role="status" className={cn("mt-5 rounded-2xl p-4 text-sm", correct ? "bg-success/15" : "bg-destructive/15")}>
            <strong>{correct ? "Correct! 🎉" : "Not quite."}</strong> {question.explain}
          </div>
        )}
        <div className="mt-6 flex justify-end">
          {!checked ? (
            <button onClick={check} disabled={picked === null} className="rounded-full bg-gradient-primary px-6 py-3 font-semibold text-primary-foreground shadow-glow disabled:opacity-40 disabled:shadow-none">Check answer</button>
          ) : (
            <button onClick={next} className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-6 py-3 font-semibold text-primary-foreground shadow-glow">
              {index + 1 < total ? "Next question" : "See results"} <ArrowRight className="size-4" />
            </button>
          )}
        </div>
      </div>
      <aside className="glass hidden flex-col items-center rounded-3xl p-5 text-center lg:flex">
        <img src="/astro2.png" alt="" aria-hidden="true" className="animate-float w-48 [mask-image:radial-gradient(circle,black_55%,transparent_71%)]" />
        <div className="font-display text-4xl font-bold">{score}<span className="text-lg text-muted-foreground">/{total}</span></div>
        <div className="text-sm text-muted-foreground">correct so far</div>
        <p className="mt-4 text-xs text-muted-foreground">Score {Math.ceil(total * PASS_RATIO)}+ to complete the mission{state.completions[mission.id] ? " (XP already earned — this is a replay)" : ` and earn ${mission.xp} XP`}.</p>
      </aside>
    </div>
  );
}

function LessonRunner({ mission, onRetry }: { mission: LessonMission; onRetry: () => void }) {
  const { submit } = useGame();
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const submitted = useRef(false);
  const card = mission.cards[index];
  if (result) return <Results mission={mission} score={0} total={0} result={result} onRetry={onRetry} />;
  if (!card) return null;
  const last = index === mission.cards.length - 1;
  return (
    <div className="glass mx-auto max-w-2xl rounded-3xl p-6 sm:p-8">
      <div className="flex gap-2" aria-label={`Part ${index + 1} of ${mission.cards.length}`}>
        {mission.cards.map((c, i) => <div key={c.title} className={cn("h-1.5 flex-1 rounded-full", i <= index ? "bg-gradient-primary" : "bg-muted")} />)}
      </div>
      <div className="mt-2 text-xs text-muted-foreground">Part {index + 1} of {mission.cards.length}</div>
      <h2 className="mt-6 font-display text-2xl font-semibold">{card.title}</h2>
      <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{card.body}</p>
      <div className="mt-8 flex justify-between">
        <button onClick={() => setIndex(index - 1)} disabled={index === 0} className="glass rounded-full px-5 py-2.5 disabled:opacity-30">Previous</button>
        <button onClick={() => {
          if (!last) return setIndex(index + 1);
          if (submitted.current) return;
          submitted.current = true;
          setResult(submit(mission.id, 0, 0));
        }} className="rounded-full bg-gradient-primary px-6 py-2.5 font-semibold text-primary-foreground shadow-glow">
          {last ? "Complete lesson" : "Next"}
        </button>
      </div>
    </div>
  );
}

function Results({ mission, score, total, result, onRetry }: { mission: QuizMission | LessonMission; score: number; total: number; result: Result; onRetry: () => void }) {
  const pct = total ? Math.round((score / total) * 100) : 100;
  const xp = result.events.xpGained;
  return (
    <div className="glass animate-pop mx-auto max-w-xl rounded-3xl p-8 text-center">
      <div className="text-6xl" aria-hidden="true">{result.passed ? (pct === 100 ? "🌟" : "🚀") : "🛰️"}</div>
      <h2 className="mt-3 font-display text-3xl font-bold">{result.passed ? "Mission complete!" : "Mission not passed"}</h2>
      {total > 0 && <p className="mt-2 text-lg">You scored <strong>{score}/{total}</strong> ({pct}%)</p>}
      <div className="mt-5 inline-flex rounded-full bg-primary/25 px-5 py-2 font-semibold">
        {xp > 0 ? `+${xp} XP earned` : result.passed ? "XP already collected for this mission" : `Score ${Math.ceil(total * PASS_RATIO)}+ to earn ${mission.xp} XP`}
      </div>
      {result.events.levelUp && <p className="mt-3 font-semibold text-accent">Level up! You're now level {result.events.levelUp}.</p>}
      {result.events.planets.map((p) => <p key={p.id} className="mt-2 text-success">New planet unlocked: {p.name} 🪐</p>)}
      {result.events.achievements.map((a) => <p key={a.id} className="mt-2">{a.icon} Badge earned: <strong>{a.title}</strong></p>)}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={onRetry} className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5"><RotateCcw className="size-4" /> {result.passed ? "Play again" : "Try again"}</button>
        <Link to="/galaxy/$planetId" params={{ planetId: mission.planet }} className="rounded-full bg-gradient-primary px-6 py-2.5 font-semibold text-primary-foreground shadow-glow">Back to planet</Link>
      </div>
    </div>
  );
}
