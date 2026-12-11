import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/nova/AppShell";
import { PageHeader } from "@/components/nova/bits";
import { SUBJECTS } from "@/lib/game/data";
import { SESSION_XP, dayKey, type StudySession } from "@/lib/game/engine";
import { useGame } from "@/lib/game/store";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "Study Planner — NOVAQUEST" },
      { name: "description", content: "Plan your weekly study sessions and earn XP for finishing them." },
      { property: "og:title", content: "Study Planner — NOVAQUEST" },
      { property: "og:description", content: "Plan your weekly study sessions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <Planner />
    </AppShell>
  ),
});

type Draft = Omit<StudySession, "id" | "completed" | "xpAwarded">;

function weekStart(offset: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + offset * 7);
  return d;
}

function Planner() {
  const { state, addSession, updateSession, deleteSession, toggleSessionDone } = useGame();
  const [offset, setOffset] = useState(0);
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const start = weekStart(offset);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return d; });
  const today = dayKey(new Date());

  const open = (date: string, s?: StudySession) => {
    setError(null);
    setEditing({ id: s?.id ?? null, draft: s ? { subject: s.subject, title: s.title, date: s.date, time: s.time, duration: s.duration } : { subject: SUBJECTS[0] ?? "Mathematics", title: "", date, time: "17:00", duration: 45 } });
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const d = { ...editing.draft, title: editing.draft.title.trim() };
    if (!d.title) return setError("Give the session a short title.");
    if (!d.date) return setError("Choose a date.");
    if (!(d.duration >= 5 && d.duration <= 480)) return setError("Duration must be between 5 and 480 minutes.");
    if (editing.id) updateSession(editing.id, d); else addSession(d);
    setEditing(null);
  };
  const set = (patch: Partial<Draft>) => editing && setEditing({ ...editing, draft: { ...editing.draft, ...patch } });

  return (
    <>
      <PageHeader title="Study Planner" subtitle={`Plan your week. Finishing a session earns ${SESSION_XP} XP (once per session).`}
        action={<button onClick={() => open(today)} className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-5 py-2.5 font-semibold text-primary-foreground shadow-glow"><Plus className="size-4" /> Add session</button>} />
      <div className="mb-4 flex items-center justify-between">
        <button onClick={() => setOffset(offset - 1)} aria-label="Previous week" className="glass rounded-full p-2"><ChevronLeft className="size-5" /></button>
        <div className="font-semibold">{days[0]?.toLocaleDateString(undefined, { day: "numeric", month: "short" })} – {days[6]?.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</div>
        <button onClick={() => setOffset(offset + 1)} aria-label="Next week" className="glass rounded-full p-2"><ChevronRight className="size-5" /></button>
      </div>
      <div className="grid gap-3 md:grid-cols-7">
        {days.map((d) => {
          const key = dayKey(d);
          const list = state.sessions.filter((s) => s.date === key).sort((a, b) => a.time.localeCompare(b.time));
          return (
            <div key={key} className={cn("glass flex min-h-40 flex-col rounded-2xl p-3", key === today && "border-primary shadow-glow")}>
              <div className="mb-2 flex items-center justify-between">
                <div><div className="text-sm font-semibold">{d.toLocaleDateString(undefined, { weekday: "short" })}</div><div className="text-xs text-muted-foreground">{d.getDate()}</div></div>
                <button onClick={() => open(key)} aria-label={`Add session on ${key}`} className="rounded-full p-1 hover:bg-secondary"><Plus className="size-4" /></button>
              </div>
              {list.length === 0 && <p className="text-xs text-muted-foreground">Free day</p>}
              <ul className="space-y-2">
                {list.map((s) => (
                  <li key={s.id} className={cn("rounded-xl bg-secondary/60 p-2 text-xs", s.completed && "opacity-60")}>
                    <label className="flex items-start gap-2">
                      <input type="checkbox" checked={s.completed} onChange={() => toggleSessionDone(s.id)} className="mt-0.5 accent-primary" aria-label={`Mark ${s.title} complete`} />
                      <span className="min-w-0"><span className={cn("block font-semibold", s.completed && "line-through")}>{s.title}</span>{s.subject} · {s.time} · {s.duration}m</span>
                    </label>
                    <div className="mt-1 flex justify-end gap-1">
                      <button onClick={() => open(key, s)} aria-label={`Edit ${s.title}`} className="rounded p-1 hover:bg-muted"><Pencil className="size-3.5" /></button>
                      <button onClick={() => { if (window.confirm(`Delete "${s.title}"?`)) deleteSession(s.id); }} aria-label={`Delete ${s.title}`} className="rounded p-1 text-destructive hover:bg-muted"><Trash2 className="size-3.5" /></button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing?.id ? "Edit session" : "New study session"}</DialogTitle></DialogHeader>
          {editing && (
            <form onSubmit={save} className="space-y-4">
              <Field label="Title"><input value={editing.draft.title} onChange={(e) => set({ title: e.target.value })} maxLength={40} className={inputCls} placeholder="e.g. Fractions practice" /></Field>
              <Field label="Subject"><select value={editing.draft.subject} onChange={(e) => set({ subject: e.target.value })} className={inputCls}>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select></Field>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Date"><input type="date" value={editing.draft.date} onChange={(e) => set({ date: e.target.value })} className={inputCls} /></Field>
                <Field label="Time"><input type="time" value={editing.draft.time} onChange={(e) => set({ time: e.target.value })} className={inputCls} /></Field>
                <Field label="Minutes"><input type="number" min={5} max={480} value={editing.draft.duration} onChange={(e) => set({ duration: Number(e.target.value) })} className={inputCls} /></Field>
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <button type="submit" className="w-full rounded-full bg-gradient-primary py-3 font-semibold text-primary-foreground">Save session</button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

const inputCls = "w-full rounded-xl border border-input bg-background/60 px-3 py-2 text-sm";
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm font-semibold"><span className="mb-1 block">{label}</span>{children}</label>;
}
