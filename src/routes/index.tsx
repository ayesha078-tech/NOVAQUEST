import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, PlayCircle, Sparkles, Target, Brain, Trophy, CalendarDays, Rocket, Map, Award } from "lucide-react";
import { Logo } from "@/components/nova/Logo";
import { Starfield } from "@/components/nova/Starfield";
import { PlanetOrb } from "@/components/nova/PlanetOrb";
import { MISSIONS, PLANETS } from "@/lib/game/data";
import { ACHIEVEMENTS } from "@/lib/game/engine";
import { useGame } from "@/lib/game/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NOVAQUEST — Your Next Adventure Starts With Learning" },
      { name: "description", content: "Explore subject planets, complete learning missions, earn XP and unlock achievements in NOVAQUEST." },
      { property: "og:title", content: "NOVAQUEST — Learn • Explore • Achieve" },
      { property: "og:description", content: "A gamified educational adventure across a galaxy of subjects." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const QUESTION_COUNT = MISSIONS.reduce((n, m) => n + (m.kind === "quiz" ? m.questions.length : 0), 0);

const FEATURES = [
  { icon: Map, title: "Galaxy Exploration", body: "Five subject planets, each with its own chain of missions to unlock." },
  { icon: Brain, title: "Quiz Engine", body: "Instant feedback, explanations, progress tracking and score reports." },
  { icon: Sparkles, title: "XP & Levels", body: "Every first-time mission win awards XP that powers your level." },
  { icon: Trophy, title: "Real Achievements", body: "Badges unlock only when you actually meet their goals." },
  { icon: CalendarDays, title: "Study Planner", body: "Plan a weekly schedule and earn XP for every session you finish." },
  { icon: Target, title: "Mission Control", body: "Your dashboard of streaks, stats, daily missions and activity." },
];

function StartLink({ className, children }: { className: string; children: React.ReactNode }) {
  const { ready, state } = useGame();
  return (
    <Link to={ready && state.profile ? "/dashboard" : "/profile"} className={className}>
      {children}
    </Link>
  );
}

function Landing() {
  const { state } = useGame();
  return (
    <div className="relative overflow-x-hidden">
      <Starfield />
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex" aria-label="Main">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#how" className="hover:text-foreground">How it works</a>
          <a href="#galaxy" className="hover:text-foreground">Galaxy</a>
          <a href="#achievements" className="hover:text-foreground">Achievements</a>
        </nav>
        <StartLink className="rounded-full border border-primary/60 bg-primary/20 px-5 py-2 text-sm font-semibold shadow-glow transition hover:bg-primary/40">
          {state.profile ? "Mission Control" : "Get started"}
        </StartLink>
      </header>

      {/* Hero */}
      <section className="relative">
        <img src="/nebula.png" alt="" aria-hidden="true" className="absolute inset-0 -z-10 size-full object-cover opacity-50" fetchPriority="high" />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-transparent via-transparent to-background" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-6 lg:grid-cols-2 lg:pb-28">
          <div className="animate-pop">
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium tracking-widest text-accent">
              LEARN • EXPLORE • ACHIEVE
            </span>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[1.02] sm:text-6xl xl:text-7xl">
              Your Next Adventure Starts With <span className="text-gradient">Learning.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">
              Explore glowing subject planets, complete missions, ace quizzes and level up — in a universe built for curious minds.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <StartLink className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-7 py-3.5 font-semibold text-primary-foreground shadow-glow transition hover:scale-[1.03]">
                Start Your Journey <ArrowRight className="size-4" />
              </StartLink>
              <a href="#features" className="glass inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold transition hover:scale-[1.03]">
                <PlayCircle className="size-5" /> Explore Features
              </a>
            </div>
            <dl className="glass mt-10 grid max-w-lg grid-cols-4 gap-2 rounded-2xl p-4 text-center">
              {[
                [PLANETS.length, "Planets"],
                [MISSIONS.length, "Missions"],
                [QUESTION_COUNT, "Questions"],
                [ACHIEVEMENTS.length, "Badges"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-display text-2xl font-bold">{v}</dd>
                  <dd className="text-xs text-muted-foreground">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-6 rounded-full bg-primary/30 blur-3xl" />
            <img src="/hero.png" alt="An astronaut sitting on a floating island in front of a glowing planet" width={1024} height={1024} fetchPriority="high"
              className="animate-float relative aspect-square w-full rounded-[2.5rem] object-cover shadow-glow [mask-image:radial-gradient(circle,black_58%,transparent_72%)]" />
            <PlanetOrb planet={PLANETS[4]!} size={70} className="animate-float absolute -left-2 top-10 [animation-delay:1s]" ring={false} />
            <PlanetOrb planet={PLANETS[2]!} size={54} className="animate-float absolute bottom-12 right-0 [animation-delay:2s]" ring={false} />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-10 px-5 py-20">
        <SectionTitle kicker="Features" title="Everything you need for an epic learning quest" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="glass group rounded-3xl p-6 transition hover:-translate-y-1 hover:shadow-glow">
              <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-gradient-primary shadow-glow"><Icon className="size-6" /></div>
              <h3 className="font-display text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl scroll-mt-10 px-5 py-20">
        <SectionTitle kicker="How it works" title="Four steps to the stars" />
        <ol className="relative grid gap-6 md:grid-cols-4">
          {[
            { icon: Rocket, t: "Create your explorer", b: "Pick an avatar and a display name — saved on this device." },
            { icon: Map, t: "Choose a planet", b: "Start on Numeria or Lexora. More worlds unlock with XP." },
            { icon: Brain, t: "Complete missions", b: "Read lessons and pass quizzes with 60% or more." },
            { icon: Award, t: "Level up & collect", b: "Earn XP, grow your streak and unlock badges." },
          ].map(({ icon: Icon, t, b }, i) => (
            <li key={t} className="glass relative rounded-3xl p-6">
              <span className="font-display text-5xl font-bold text-gradient">0{i + 1}</span>
              <Icon className="absolute right-6 top-6 size-6 text-accent" />
              <h3 className="mt-3 font-display text-lg font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{b}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Galaxy preview */}
      <section id="galaxy" className="mx-auto max-w-7xl scroll-mt-10 px-5 py-20">
        <SectionTitle kicker="Galaxy map" title="Five worlds waiting to be explored" />
        <div className="glass relative overflow-hidden rounded-[2rem] px-4 py-12">
          <svg className="absolute inset-0 size-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
            <path d="M5 60 C 20 20, 35 80, 50 45 S 80 20, 95 55" fill="none" stroke="var(--accent)" strokeOpacity=".5" strokeWidth=".4" strokeDasharray="2 2" className="animate-dash" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="relative flex flex-wrap items-center justify-around gap-8">
            {PLANETS.map((p, i) => (
              <div key={p.id} className="flex flex-col items-center text-center" style={{ marginTop: i % 2 ? 60 : 0 }}>
                <PlanetOrb planet={p} size={i === 4 ? 110 : 90} className="animate-float" />
                <div className="mt-6 font-display font-semibold">{p.name}</div>
                <div className="text-xs text-muted-foreground">{p.subject}</div>
                <div className="mt-1 text-[11px] text-accent">{p.unlockXp === 0 ? "Open from the start" : `Unlocks at ${p.unlockXp} XP`}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section id="achievements" className="mx-auto max-w-7xl scroll-mt-10 px-5 py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.3fr]">
          <img src="/astro2.png" alt="An astronaut holding a glowing star" loading="lazy" width={1024} height={1024}
            className="animate-float mx-auto w-full max-w-sm [mask-image:radial-gradient(circle,black_55%,transparent_71%)]" />
          <div>
            <SectionTitle kicker="Achievements" title="Badges you earn for real" left />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ACHIEVEMENTS.slice(0, 9).map((a) => (
                <div key={a.id} className="glass rounded-2xl p-4 text-center">
                  <div className="text-3xl" aria-hidden="true">{a.icon}</div>
                  <div className="mt-2 text-sm font-semibold">{a.title}</div>
                  <div className="text-[11px] text-muted-foreground">{a.description}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-5 py-20 text-center">
        <h2 className="font-display text-4xl font-bold sm:text-5xl">Ready for launch?</h2>
        <p className="mt-3 text-muted-foreground">Your first mission takes less than three minutes.</p>
        <StartLink className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-primary px-8 py-4 font-semibold text-primary-foreground shadow-glow transition hover:scale-[1.03]">
          Start Your Journey <ArrowRight className="size-4" />
        </StartLink>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row">
          <Logo />
          <p>Learn • Explore • Achieve. Progress is saved in this browser only.</p>
          <nav className="flex gap-4" aria-label="Footer">
            <Link to="/galaxy" className="hover:text-foreground">Galaxy</Link>
            <Link to="/planner" className="hover:text-foreground">Planner</Link>
            <Link to="/leaderboard" className="hover:text-foreground">Leaderboard</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function SectionTitle({ kicker, title, left }: { kicker: string; title: string; left?: boolean }) {
  return (
    <div className={left ? "mb-8" : "mx-auto mb-12 max-w-2xl text-center"}>
      <div className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">{kicker}</div>
      <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{title}</h2>
    </div>
  );
}
