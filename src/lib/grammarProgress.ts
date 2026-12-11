import { useSyncExternalStore } from "react";

export type Judge = "yes" | "no";
type Store = { judged: Record<string, Judge>; pos: Record<string, number>; last?: string };

const KEY = "german-study:grammar:v1";
const EMPTY: Store = { judged: {}, pos: {} };
const listeners = new Set<() => void>();
let cache: Store | null = null;

function read(): Store {
  if (cache) return cache;
  try {
    cache = { ...EMPTY, ...JSON.parse(window.localStorage.getItem(KEY) ?? "{}") };
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function write(next: Store) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((fn) => fn());
}

export const useGrammarProgress = () =>
  useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, read, () => EMPTY);

export const judgeExercise = (id: string, result: Judge) => write({ ...read(), judged: { ...read().judged, [id]: result } });

export function clearJudged(ids: string[]) {
  const judged = { ...read().judged };
  for (const id of ids) delete judged[id];
  write({ ...read(), judged });
}

export const savePosition = (topic: string, index: number) => write({ ...read(), pos: { ...read().pos, [topic]: index }, last: topic });
