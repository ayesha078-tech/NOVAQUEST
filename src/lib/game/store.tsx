import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { emptyState, finalize, submitMission, toggleSession, uid, type Events, type GameState, type Profile, type StudySession } from "./engine";

const KEY = "novaquest:v1";

function load(): { state: GameState; error: string | null } {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { state: emptyState(), error: null };
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return { state: { ...emptyState(), ...parsed, version: 1 }, error: null };
  } catch {
    return { state: emptyState(), error: "Saved progress could not be read, so a fresh profile was started." };
  }
}

function announce(events: Events) {
  if (events.levelUp) toast.success(`Level up! You reached level ${events.levelUp}`, { icon: "🚀" });
  for (const p of events.planets) toast(`New destination unlocked: ${p.name}`, { icon: "🪐", description: `${p.subject} is now open on the galaxy map.` });
  for (const a of events.achievements) toast(`Badge earned: ${a.title}`, { icon: a.icon, description: a.description });
}

interface Ctx {
  ready: boolean;
  state: GameState;
  storageError: string | null;
  saveProfile: (p: Omit<Profile, "createdAt">) => void;
  resetAll: () => void;
  submit: (missionId: string, score: number, total: number) => ReturnType<typeof submitMission>;
  addSession: (s: Omit<StudySession, "id" | "completed" | "xpAwarded">) => void;
  updateSession: (id: string, s: Omit<StudySession, "id" | "completed" | "xpAwarded">) => void;
  deleteSession: (id: string) => void;
  toggleSessionDone: (id: string) => void;
}
const GameCtx = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(emptyState);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const { state: s, error } = load();
    setState(s);
    setStorageError(error);
    setReady(true);
  }, []);

  const commit = useCallback((next: GameState) => {
    stateRef.current = next;
    setState(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      setStorageError("Your browser blocked saving. Progress will be lost when you close this tab.");
    }
  }, []);

  const value = useMemo<Ctx>(() => ({
    ready,
    state,
    storageError,
    saveProfile: (p) => {
      const cur = stateRef.current;
      const isNew = !cur.profile;
      const profile: Profile = { ...p, createdAt: cur.profile?.createdAt ?? new Date().toISOString() };
      const activity = isNew ? [...cur.activity, { id: uid(), kind: "profile" as const, label: `${p.name} joined NOVAQUEST`, xp: 0, at: new Date().toISOString() }] : cur.activity;
      commit({ ...cur, profile, activity });
    },
    resetAll: () => commit(emptyState()),
    submit: (missionId, score, total) => {
      const res = submitMission(stateRef.current, missionId, score, total);
      commit(res.state);
      announce(res.events);
      return res;
    },
    addSession: (s) => {
      const cur = stateRef.current;
      commit({ ...cur, sessions: [...cur.sessions, { ...s, id: uid(), completed: false, xpAwarded: false }] });
    },
    updateSession: (id, s) => {
      const cur = stateRef.current;
      commit({ ...cur, sessions: cur.sessions.map((x) => (x.id === id ? { ...x, ...s } : x)) });
    },
    deleteSession: (id) => {
      const cur = stateRef.current;
      const next = { ...cur, sessions: cur.sessions.filter((x) => x.id !== id) };
      commit(finalize(cur, next, new Date()).state);
    },
    toggleSessionDone: (id) => {
      const res = toggleSession(stateRef.current, id);
      commit(res.state);
      announce(res.events);
    },
  }), [ready, state, storageError, commit]);

  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}

export function useGame() {
  const ctx = useContext(GameCtx);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
}
