import { MISSIONS, PLANETS, missionsFor, getMission, type Planet, type Mission } from "./data";

export interface Profile {
  name: string;
  avatar: string;
  motto: string;
  createdAt: string;
}
export interface Completion {
  bestScore: number;
  total: number;
  xpAwarded: number;
  completedAt: string;
}
export interface Attempt {
  missionId: string;
  score: number;
  total: number;
  at: string;
}
export interface ActivityItem {
  id: string;
  kind: "mission" | "quiz" | "session" | "achievement" | "level" | "planet" | "profile";
  label: string;
  xp: number;
  at: string;
}
export interface StudySession {
  id: string;
  subject: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  duration: number; // minutes
  completed: boolean;
  xpAwarded: boolean;
}
export interface GameState {
  version: 1;
  profile: Profile | null;
  xp: number;
  completions: Record<string, Completion>;
  attempts: Attempt[];
  activity: ActivityItem[];
  sessions: StudySession[];
  achievements: Record<string, string>;
}

export const PASS_RATIO = 0.6;
export const SESSION_XP = 15;

export const emptyState = (): GameState => ({
  version: 1,
  profile: null,
  xp: 0,
  completions: {},
  attempts: [],
  activity: [],
  sessions: [],
  achievements: {},
});

/* ---------- Levels ---------- */
/** XP needed to go from `level` to `level + 1`. */
export const xpForNextLevel = (level: number) => 100 + (level - 1) * 50;

export function levelInfo(xp: number) {
  let level = 1;
  let remaining = Math.max(0, xp);
  while (remaining >= xpForNextLevel(level)) {
    remaining -= xpForNextLevel(level);
    level += 1;
  }
  const needed = xpForNextLevel(level);
  return { level, current: remaining, needed, progress: remaining / needed, title: rankTitle(level) };
}
export function rankTitle(level: number) {
  if (level >= 10) return "Galactic Legend";
  if (level >= 7) return "Star Commander";
  if (level >= 5) return "Cosmic Learner";
  if (level >= 3) return "Space Explorer";
  return "Cadet";
}

/* ---------- Dates & streaks ---------- */
export function dayKey(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function addDays(key: string, n: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  date.setDate(date.getDate() + n);
  return dayKey(date);
}
const LEARNING_KINDS: ActivityItem["kind"][] = ["mission", "quiz", "session"];

export function activeDays(state: GameState): Set<string> {
  return new Set(state.activity.filter((a) => LEARNING_KINDS.includes(a.kind)).map((a) => dayKey(a.at)));
}
/** Consecutive learning days ending today (or yesterday, if today has no activity yet). */
export function currentStreak(state: GameState, now = new Date()): number {
  const days = activeDays(state);
  let cursor = dayKey(now);
  if (!days.has(cursor)) cursor = addDays(cursor, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
export function longestStreak(state: GameState): number {
  const days = [...activeDays(state)].sort();
  let best = 0;
  let run = 0;
  let prev = "";
  for (const d of days) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

/* ---------- Unlocks ---------- */
export const isPlanetUnlocked = (state: GameState, planet: Planet) => state.xp >= planet.unlockXp;

export function isMissionUnlocked(state: GameState, mission: Mission, planet: Planet): boolean {
  if (!isPlanetUnlocked(state, planet)) return false;
  const list = missionsFor(planet.id);
  const idx = list.findIndex((m) => m.id === mission.id);
  if (idx <= 0) return true;
  const prev = list[idx - 1];
  return prev ? Boolean(state.completions[prev.id]) : true;
}
export function planetProgress(state: GameState, planet: Planet) {
  const list = missionsFor(planet.id);
  const done = list.filter((m) => state.completions[m.id]).length;
  return { done, total: list.length };
}

/* ---------- Achievements ---------- */
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  check: (s: GameState) => boolean;
}
const completedCount = (s: GameState) => Object.keys(s.completions).length;
const completedSessions = (s: GameState) => s.sessions.filter((x) => x.completed).length;

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-steps", title: "First Steps", description: "Complete your first mission.", icon: "🚀", check: (s) => completedCount(s) >= 1 },
  { id: "mission-five", title: "Mission Specialist", description: "Complete 5 missions.", icon: "🛰️", check: (s) => completedCount(s) >= 5 },
  { id: "mission-all", title: "Galaxy Conqueror", description: "Complete every mission in NOVAQUEST.", icon: "🌌", check: (s) => completedCount(s) >= MISSIONS.length },
  { id: "perfect", title: "Quiz Master", description: "Score 100% on any quiz.", icon: "⭐", check: (s) => s.attempts.some((a) => a.total > 0 && a.score === a.total) },
  { id: "hard-mode", title: "Fearless", description: "Complete a Hard mission.", icon: "🔥", check: (s) => Object.keys(s.completions).some((id) => getMission(id)?.difficulty === "Hard") },
  { id: "level-3", title: "Space Explorer", description: "Reach level 3.", icon: "🪐", check: (s) => levelInfo(s.xp).level >= 3 },
  { id: "level-5", title: "Cosmic Learner", description: "Reach level 5.", icon: "💎", check: (s) => levelInfo(s.xp).level >= 5 },
  { id: "planet-clear", title: "World Builder", description: "Complete every mission on one planet.", icon: "🏰", check: (s) => PLANETS.some((p) => { const pr = planetProgress(s, p); return pr.done === pr.total; }) },
  { id: "all-planets", title: "Navigator", description: "Unlock every planet.", icon: "🧭", check: (s) => PLANETS.every((p) => isPlanetUnlocked(s, p)) },
  { id: "explorer", title: "Explorer", description: "Complete a mission on all 5 planets.", icon: "🌠", check: (s) => PLANETS.every((p) => planetProgress(s, p).done > 0) },
  { id: "streak-3", title: "On Fire", description: "Learn 3 days in a row.", icon: "⚡", check: (s) => longestStreak(s) >= 3 },
  { id: "streak-7", title: "Unstoppable", description: "Learn 7 days in a row.", icon: "🌟", check: (s) => longestStreak(s) >= 7 },
  { id: "planner-1", title: "Mission Planner", description: "Complete a study session from your planner.", icon: "📅", check: (s) => completedSessions(s) >= 1 },
  { id: "planner-5", title: "Disciplined Pilot", description: "Complete 5 planned study sessions.", icon: "⏳", check: (s) => completedSessions(s) >= 5 },
];

/* ---------- Mutations (pure) ---------- */
let counter = 0;
export const uid = () => `${Date.now().toString(36)}-${(counter++).toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export interface Events {
  xpGained: number;
  levelUp: number | null;
  achievements: Achievement[];
  planets: Planet[];
}

/** Run post-change bookkeeping: level-ups, planet unlocks and achievements, logging each once. */
export function finalize(prev: GameState, next: GameState, now: Date): { state: GameState; events: Events } {
  const at = now.toISOString();
  const activity = [...next.activity];
  const before = levelInfo(prev.xp).level;
  const after = levelInfo(next.xp).level;
  if (after > before) activity.push({ id: uid(), kind: "level", label: `Reached level ${after}`, xp: 0, at });
  const planets = PLANETS.filter((p) => !isPlanetUnlocked(prev, p) && isPlanetUnlocked(next, p));
  for (const p of planets) activity.push({ id: uid(), kind: "planet", label: `Unlocked planet ${p.name}`, xp: 0, at });
  const achievements: Achievement[] = [];
  const unlocked = { ...next.achievements };
  let state: GameState = { ...next, activity };
  for (const a of ACHIEVEMENTS) {
    if (!unlocked[a.id] && a.check(state)) {
      unlocked[a.id] = at;
      achievements.push(a);
      activity.push({ id: uid(), kind: "achievement", label: `Badge earned: ${a.title}`, xp: 0, at });
    }
  }
  state = { ...state, achievements: unlocked, activity: activity.slice(-200) };
  return { state, events: { xpGained: next.xp - prev.xp, levelUp: after > before ? after : null, achievements, planets } };
}

/** Records a quiz attempt or lesson completion. XP is only awarded the first time a mission passes. */
export function submitMission(state: GameState, missionId: string, score: number, total: number, now = new Date()) {
  const mission = getMission(missionId);
  if (!mission) return { state, events: { xpGained: 0, levelUp: null, achievements: [], planets: [] } as Events, passed: false, firstTime: false };
  const at = now.toISOString();
  const passed = total === 0 || score / total >= PASS_RATIO;
  const existing = state.completions[missionId];
  const firstTime = passed && !existing;
  const xp = firstTime ? mission.xp : 0;
  const attempts = mission.kind === "quiz" ? [...state.attempts, { missionId, score, total, at }].slice(-300) : state.attempts;
  const completions = { ...state.completions };
  if (passed) {
    completions[missionId] = existing
      ? { ...existing, bestScore: Math.max(existing.bestScore, score) }
      : { bestScore: score, total, xpAwarded: xp, completedAt: at };
  }
  const label = mission.kind === "quiz"
    ? `${passed ? (firstTime ? "Completed" : "Replayed") : "Attempted"} “${mission.title}” — ${score}/${total}`
    : `Completed lesson “${mission.title}”`;
  const next: GameState = {
    ...state,
    xp: state.xp + xp,
    completions,
    attempts,
    activity: [...state.activity, { id: uid(), kind: mission.kind === "quiz" ? "quiz" : "mission", label, xp, at }],
  };
  return { ...finalize(state, next, now), passed, firstTime };
}

export function toggleSession(state: GameState, id: string, now = new Date()) {
  const session = state.sessions.find((s) => s.id === id);
  if (!session) return finalize(state, state, now);
  const completing = !session.completed;
  const award = completing && !session.xpAwarded;
  const sessions = state.sessions.map((s) => (s.id === id ? { ...s, completed: completing, xpAwarded: s.xpAwarded || award } : s));
  const activity = completing
    ? [...state.activity, { id: uid(), kind: "session" as const, label: `Finished study session: ${session.title}`, xp: award ? SESSION_XP : 0, at: now.toISOString() }]
    : state.activity;
  return finalize(state, { ...state, sessions, activity, xp: state.xp + (award ? SESSION_XP : 0) }, now);
}

/** XP earned on a given day, from the activity log. */
export function xpOnDay(state: GameState, key: string) {
  return state.activity.filter((a) => dayKey(a.at) === key).reduce((n, a) => n + a.xp, 0);
}
