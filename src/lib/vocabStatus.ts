import { useSyncExternalStore } from "react";

export type VocabState = "new" | "learning" | "known";
type Store = Record<string, Record<string, VocabState>>;

const KEY = "german-study:vocab-status:v1";
const listeners = new Set<() => void>();
let cache: Store | null = null;

function read(): Store {
  if (cache) return cache;
  try {
    cache = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Store;
  } catch {
    cache = {};
  }
  return cache;
}

export function setVocabState(slug: string, id: string, state: VocabState) {
  const next = { ...read(), [slug]: { ...read()[slug], [id]: state } };
  cache = next;
  window.localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((fn) => fn());
}

export function useVocabStates(slug: string): Record<string, VocabState> {
  const store = useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    read,
    () => EMPTY,
  );
  return store[slug] ?? EMPTY_TOPIC;
}

const EMPTY: Store = {};
const EMPTY_TOPIC: Record<string, VocabState> = {};
