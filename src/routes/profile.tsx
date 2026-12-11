import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/nova/AppShell";
import { AvatarBubble, PageHeader, StatCard, XpBar } from "@/components/nova/bits";
import { AVATARS } from "@/lib/game/data";
import { ACHIEVEMENTS, currentStreak, levelInfo } from "@/lib/game/engine";
import { useGame } from "@/lib/game/store";
import { cn } from "@/lib/utils";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Explorer Profile — NOVAQUEST" },
      { name: "description", content: "Create your NOVAQUEST explorer: choose an avatar and display name." },
      { property: "og:title", content: "Explorer Profile — NOVAQUEST" },
      { property: "og:description", content: "Create your NOVAQUEST explorer profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <AppShell requireProfile={false}>
      <ProfileContent />
    </AppShell>
  );
}

function ProfileContent() {
  const { state, saveProfile, resetAll } = useGame();
  const navigate = useNavigate();
  const profile = state.profile;
  const [name, setName] = useState(profile?.name ?? "");
  const [avatar, setAvatar] = useState(profile?.avatar ?? "astro");
  const [motto, setMotto] = useState(profile?.motto ?? "");
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(!profile);

  useEffect(() => {
    if (profile) { setName(profile.name); setAvatar(profile.avatar); setMotto(profile.motto); }
    setEditing(!profile);
  }, [profile]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) return setError("Your display name needs at least 2 characters.");
    if (trimmed.length > 24) return setError("Keep your display name to 24 characters or fewer.");
    setError(null);
    const isNew = !profile;
    saveProfile({ name: trimmed, avatar, motto: motto.trim().slice(0, 80) });
    if (isNew) {
      toast.success(`Welcome aboard, ${trimmed}!`, { icon: "🚀" });
      void navigate({ to: "/dashboard" });
    } else {
      toast.success("Profile updated");
      setEditing(false);
    }
  };

  if (editing) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader title={profile ? "Edit your explorer" : "Create your explorer"} subtitle="Saved on this device only — no account or password needed." />
        <form onSubmit={onSubmit} className="glass space-y-6 rounded-3xl p-6 sm:p-8">
          <fieldset>
            <legend className="mb-3 text-sm font-semibold">Choose your avatar</legend>
            <div className="grid grid-cols-4 gap-3">
              {AVATARS.map((a) => (
                <button key={a.id} type="button" onClick={() => setAvatar(a.id)} aria-pressed={avatar === a.id} aria-label={a.label}
                  className={cn("flex flex-col items-center gap-1 rounded-2xl border p-3 transition", avatar === a.id ? "border-primary bg-primary/25 shadow-glow" : "border-border bg-secondary/40 hover:bg-secondary")}>
                  <span className="text-4xl" aria-hidden="true">{a.emoji}</span>
                  <span className="text-[11px] text-muted-foreground">{a.label}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-semibold">Display name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="e.g. Ayesha"
              className="w-full rounded-xl border border-input bg-background/60 px-4 py-3 outline-hidden focus:ring-2 focus:ring-ring" />
            {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
          </div>
          <div>
            <label htmlFor="motto" className="mb-2 block text-sm font-semibold">Explorer motto <span className="font-normal text-muted-foreground">(optional)</span></label>
            <input id="motto" value={motto} onChange={(e) => setMotto(e.target.value)} maxLength={80} placeholder="Dream big, learn more!"
              className="w-full rounded-xl border border-input bg-background/60 px-4 py-3 outline-hidden focus:ring-2 focus:ring-ring" />
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="rounded-full bg-gradient-primary px-7 py-3 font-semibold text-primary-foreground shadow-glow">
              {profile ? "Save changes" : "Launch my journey"}
            </button>
            {profile && <button type="button" onClick={() => setEditing(false)} className="glass rounded-full px-6 py-3">Cancel</button>}
          </div>
        </form>
      </div>
    );
  }

  if (!profile) return null;
  const info = levelInfo(state.xp);
  const unlocked = ACHIEVEMENTS.filter((a) => state.achievements[a.id]);
  const quizzes = state.attempts;
  const accuracy = quizzes.length ? Math.round((quizzes.reduce((n, a) => n + a.score, 0) / quizzes.reduce((n, a) => n + a.total, 0)) * 100) : null;

  return (
    <div className="space-y-6">
      <div className="glass flex flex-col items-center gap-6 rounded-3xl p-6 sm:flex-row sm:p-8">
        <AvatarBubble avatar={profile.avatar} size="lg" />
        <div className="w-full min-w-0 flex-1 text-center sm:text-left">
          <h1 className="font-display text-3xl font-bold">{profile.name} 👑</h1>
          <p className="text-muted-foreground">Level {info.level} · {info.title} · {state.xp} XP</p>
          {profile.motto && <p className="mt-1 italic text-muted-foreground">“{profile.motto}”</p>}
          <div className="mt-4 max-w-md"><XpBar xp={state.xp} /></div>
          <p className="mt-3 text-xs text-muted-foreground">Explorer since {new Date(profile.createdAt).toLocaleDateString()}</p>
        </div>
        <button onClick={() => setEditing(true)} className="glass shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold">Edit profile</button>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon="🔥" value={`${currentStreak(state)} days`} label="Study streak" />
        <StatCard icon="🎯" value={accuracy === null ? "—" : `${accuracy}%`} label="Quiz accuracy" />
        <StatCard icon="🛰️" value={Object.keys(state.completions).length} label="Missions complete" />
        <StatCard icon="🏆" value={`${unlocked.length}/${ACHIEVEMENTS.length}`} label="Badges" />
      </div>
      <div className="glass rounded-3xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Badges earned</h2>
          <Link to="/achievements" className="text-sm text-accent">View all →</Link>
        </div>
        {unlocked.length === 0 ? <p className="text-sm text-muted-foreground">No badges yet — complete your first mission to earn “First Steps”.</p> : (
          <div className="flex flex-wrap gap-3">
            {unlocked.map((a) => <span key={a.id} className="rounded-full bg-secondary px-4 py-2 text-sm">{a.icon} {a.title}</span>)}
          </div>
        )}
      </div>
      <div className="glass rounded-3xl border-destructive/40 p-6">
        <h2 className="font-display text-lg font-semibold">Danger zone</h2>
        <p className="mt-1 text-sm text-muted-foreground">Erase this profile and all progress stored in this browser.</p>
        <AlertDialog>
          <AlertDialogTrigger className="mt-4 rounded-full border border-destructive/60 px-5 py-2 text-sm text-destructive hover:bg-destructive/15">Reset all progress</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset everything?</AlertDialogTitle>
              <AlertDialogDescription>Your profile, XP, missions, badges and study plan will be permanently deleted from this device.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep my progress</AlertDialogCancel>
              <AlertDialogAction onClick={() => { resetAll(); toast("Progress reset"); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Reset</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
