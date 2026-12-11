import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/nova/AppShell";
import { PageHeader } from "@/components/nova/bits";
import { ACHIEVEMENTS } from "@/lib/game/engine";
import { useGame } from "@/lib/game/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/achievements")({
  head: () => ({
    meta: [
      { title: "Achievements — NOVAQUEST" },
      { name: "description", content: "Badges you unlock by completing missions, quizzes, streaks and study sessions." },
      { property: "og:title", content: "Achievements — NOVAQUEST" },
      { property: "og:description", content: "Badges you unlock by learning in NOVAQUEST." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <Achievements />
    </AppShell>
  ),
});

function Achievements() {
  const { state } = useGame();
  const count = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length;
  return (
    <>
      <PageHeader title="Achievements" subtitle={`${count} of ${ACHIEVEMENTS.length} badges unlocked. Each one unlocks only when you meet its goal.`} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((a) => {
          const at = state.achievements[a.id];
          return (
            <li key={a.id} className={cn("glass flex items-center gap-4 rounded-3xl p-5 transition", at ? "shadow-glow" : "opacity-60")}>
              <div className={cn("grid size-16 shrink-0 place-items-center rounded-2xl text-4xl", at ? "bg-gradient-primary" : "bg-muted grayscale")} aria-hidden="true">{a.icon}</div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-semibold">{a.title}</h2>
                <p className="text-sm text-muted-foreground">{a.description}</p>
                <p className={cn("mt-1 text-xs font-semibold", at ? "text-success" : "text-muted-foreground")}>
                  {at ? `Unlocked ${new Date(at).toLocaleDateString()}` : "Locked"}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
