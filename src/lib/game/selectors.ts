import { MISSIONS, PLANETS, getPlanet, type Mission } from "./data";
import { dayKey, isMissionUnlocked, type GameState } from "./engine";

export function availableMissions(state: GameState): Mission[] {
  return MISSIONS.filter((m) => {
    const p = getPlanet(m.planet);
    return p && !state.completions[m.id] && isMissionUnlocked(state, m, p);
  });
}

/** Up to 3 suggested missions for the day; stable for the whole day. */
export function dailyMissions(state: GameState, now = new Date()): Mission[] {
  const list = availableMissions(state);
  const key = dayKey(now);
  let seed = [...key].reduce((n, c) => n * 31 + c.charCodeAt(0), 7);
  const pool = [...list];
  const out: Mission[] = [];
  while (pool.length && out.length < 3) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    out.push(pool.splice(seed % pool.length, 1)[0]!);
  }
  return out;
}

export function nextMission(state: GameState): Mission | undefined {
  return availableMissions(state)[0];
}

export function lastSevenDays(state: GameState, now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const key = dayKey(d);
    const xp = state.activity.filter((a) => dayKey(a.at) === key).reduce((n, a) => n + a.xp, 0);
    return { key, label: d.toLocaleDateString(undefined, { weekday: "short" }), xp };
  });
}

export function quizAccuracy(state: GameState): number | null {
  const total = state.attempts.reduce((n, a) => n + a.total, 0);
  return total ? Math.round((state.attempts.reduce((n, a) => n + a.score, 0) / total) * 100) : null;
}

export { PLANETS };
