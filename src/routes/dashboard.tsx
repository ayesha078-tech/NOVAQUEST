import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Rocket } from "lucide-react";
import { AppShell } from "@/components/nova/AppShell";
import { AvatarBubble, DIFF_STYLE, StatCard, XpBar } from "@/components/nova/bits";
import { PlanetOrb } from "@/components/nova/PlanetOrb";
import { MISSIONS, getPlanet } from "@/lib/game/data";
import { ACHIEVEMENTS, currentStreak, dayKey, levelInfo, xpOnDay } from "@/lib/game/engine";
import { dailyMissions, lastSevenDays, nextMission, quizAccuracy } from "@/lib/game/selectors";
import { useGame } from "@/lib/game/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Mission Control — NOVAQUEST" },
      { name: "description", content: "Your XP, level, streak, daily missions and achievements." },
      { property: "og:title", content: "Mission Control — NOVAQUEST" },
      { property: "og:description", content: "Your XP, level, streak, daily missions and achievements." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <Dashboard />
    </AppShell>
  ),
});

function Dashboard() {
  const { state } = useGame();
  const profile = state.profile;
  if (!profile) return null;
  const info = levelInfo(state.xp);
  const today = dayKey(new Date());
  const done = Object.keys(state.completions).length;
  const streak = currentStreak(state);
  const badges = ACHIEVEMENTS.filter((a) => state.achievements[a.id]);
  const daily = dailyMissions(state);
  const next = nextMission(state);
  const nextPlanet = next ? getPlanet(next.planet) : undefined;
  const week = lastSevenDays(state);
  const maxXp = Math.max(50, ...week.map((d) => d.xp));
  const accuracy = quizAccuracy(state);
  const todayActs = state.activity.filter((a) => dayKey(a.at) === today);
  const goals = [
    { label: "Complete a mission or quiz", done: todayActs.some((a) => a.kind === "mission" || a.kind === "quiz"), value: "" },
    { label: "Earn 50 XP today", done: xpOnDay(state, today) >= 50, value: `${Math.min(50, xpOnDay(state, today))}/50` },
    { label: "Finish a planned study session", done: todayActs.some((a) => a.kind === "session"), value: "" },
  ];
  const upcoming = state.sessions.filter((s) => !s.completed && s.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 3);
  const recent = [...state.activity].reverse().slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="glass flex items-center gap-5 rounded-3xl p-6">
          <AvatarBubble avatar={profile.avatar} size="lg" />
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-bold">Welcome back, {profile.name}! ✨</h1>
            <p className="mt-1 text-muted-foreground">{done === 0 ? "Your first mission is waiting on the galaxy map." : "Ready to continue your learning journey?"}</p>
          </div>
        </div>
        <div className="glass rounded-3xl p-6 shadow-glow">
          <div className="flex items-center gap-3">
            <div className="grid size-14 place-items-center rounded-2xl bg-gradient-primary font-display text-2xl font-bold">{info.level}</div>
            <div>
              <div className="font-display text-xl font-bold">Level {info.level}</div>
              <div className="text-sm text-muted-foreground">{info.title}</div>
            </div>
          </div>
          <div className="mt-4"><XpBar xp={state.xp} /></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon="🌀" value={`${Math.round((done / MISSIONS.length) * 100)}%`} label="Galaxy progress" />
        <StatCard icon="🔥" value={`${streak} ${streak === 1 ? "day" : "days"}`} label="Study streak" />
        <StatCard icon="🏆" value={badges.length} label="Achievements" />
        <StatCard icon="🎯" value={accuracy === null ? "—" : `${accuracy}%`} label="Quiz accuracy" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="glass rounded-3xl p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Daily missions</h2>
            <span className="text-xs text-muted-foreground">Refreshes every day</span>
          </div>
          {daily.length === 0 ? (
            <p className="text-sm text-muted-foreground">You've completed every open mission. Earn more XP to unlock new planets — or replay for a higher score!</p>
          ) : (
            <ul className="space-y-3">
              {daily.map((m) => {
                const p = getPlanet(m.planet);
                return (
                  <li key={m.id}>
                    <Link to="/mission/$missionId" params={{ missionId: m.id }} className="flex items-center gap-4 rounded-2xl bg-secondary/50 p-3 transition hover:bg-secondary">
                      {p && <PlanetOrb planet={p} size={44} ring={false} />}
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold">{m.title}</div>
                        <div className="text-xs text-muted-foreground">{p?.subject} · <span className={cn("rounded px-1", DIFF_STYLE[m.difficulty])}>{m.difficulty}</span></div>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-accent">+{m.xp} XP</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <h3 className="mb-3 mt-6 font-display font-semibold">Today's goals</h3>
          <ul className="grid gap-2 sm:grid-cols-3">
            {goals.map((g) => (
              <li key={g.label} className={cn("rounded-2xl border p-3 text-sm", g.done ? "border-success/60 bg-success/10" : "border-border")}>
                <div>{g.done ? "✅" : "⬜"} {g.label}</div>
                {g.value && <div className="mt-1 text-xs text-muted-foreground">{g.value}</div>}
              </li>
            ))}
          </ul>
        </section>

        <section className="glass flex flex-col rounded-3xl p-6">
          <h2 className="font-display text-xl font-semibold">Continue exploring</h2>
          {next && nextPlanet ? (
            <div className="mt-4 flex flex-1 flex-col items-center text-center">
              <PlanetOrb planet={nextPlanet} size={100} className="animate-float" />
              <div className="mt-6 text-xs uppercase tracking-widest text-accent">{nextPlanet.subject}</div>
              <div className="font-semibold">{next.title}</div>
              <Link to="/mission/$missionId" params={{ missionId: next.id }} className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow">
                Continue <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">No open missions right now.</p>
          )}
          <Link to="/galaxy" className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm"><Rocket className="size-4" /> Open galaxy map</Link>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="glass rounded-3xl p-6 lg:col-span-2">
          <h2 className="font-display text-xl font-semibold">XP this week</h2>
          <div className="mt-6 flex h-40 items-end gap-3" role="img" aria-label={`XP earned in the last 7 days: ${week.map((d) => `${d.label} ${d.xp}`).join(", ")}`}>
            {week.map((d) => (
              <div key={d.key} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[11px] text-muted-foreground">{d.xp || ""}</span>
                <div className="w-full rounded-t-lg bg-gradient-primary transition-all" style={{ height: `${Math.max(4, (d.xp / maxXp) * 110)}px`, opacity: d.xp ? 1 : 0.25 }} />
                <span className="text-xs text-muted-foreground">{d.label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="glass rounded-3xl p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Upcoming sessions</h2>
            <Link to="/planner" className="text-sm text-accent">Planner →</Link>
          </div>
          {upcoming.length === 0 ? (
            <div className="text-sm text-muted-foreground">
              <p>No sessions planned.</p>
              <Link to="/planner" className="mt-3 inline-flex items-center gap-2 text-accent"><CalendarDays className="size-4" /> Plan a study session</Link>
            </div>
          ) : (
            <ul className="space-y-2">
              {upcoming.map((s) => (
                <li key={s.id} className="rounded-2xl bg-secondary/50 p-3">
                  <div className="font-semibold">{s.title}</div>
                  <div className="text-xs text-muted-foreground">{s.subject} · {s.date === today ? "Today" : new Date(`${s.date}T00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })} · {s.time} · {s.duration} min</div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass rounded-3xl p-6">
          <h2 className="mb-3 font-display text-xl font-semibold">Recent activity</h2>
          {recent.length === 0 ? <p className="text-sm text-muted-foreground">Nothing yet — your adventures will be logged here.</p> : (
            <ul className="space-y-2">
              {recent.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 border-b border-border/50 pb-2 text-sm last:border-0">
                  <span className="min-w-0">{a.label}<span className="block text-xs text-muted-foreground">{new Date(a.at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</span></span>
                  {a.xp > 0 && <span className="shrink-0 font-semibold text-accent">+{a.xp} XP</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="glass rounded-3xl p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Achievement badges</h2>
            <Link to="/achievements" className="text-sm text-accent">View all →</Link>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {ACHIEVEMENTS.slice(0, 8).map((a) => {
              const on = Boolean(state.achievements[a.id]);
              return (
                <div key={a.id} title={`${a.title}: ${a.description}`} className={cn("flex flex-col items-center rounded-2xl p-2 text-center", on ? "bg-primary/20" : "opacity-35 grayscale")}>
                  <span className="text-3xl" aria-hidden="true">{a.icon}</span>
                  <span className="mt-1 text-[10px] leading-tight">{a.title}{on ? "" : " (locked)"}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
