import { useSyncExternalStore } from "react";

export type Resume = {
  vocab?: { slug: string; title: string; group: string; groupLabel: string; node: string; label: string; known: number; total: number; at?: number };
  flashcard?: { deck: string; deckLabel: string; index: number; total: number; at?: number };
};

const KEY = "german-study:resume:v1";
const listeners = new Set<() => void>();
let cache: Resume | null = null;
const EMPTY: Resume = {};

function read(): Resume {
  if (cache) return cache;
  try {
    cache = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Resume;
  } catch {
    cache = {};
  }
  return cache;
}

export function setResume(patch: Resume) {
  const at = Date.now();
  cache = { ...read(), ...(patch.vocab && { vocab: { ...patch.vocab, at } }), ...(patch.flashcard && { flashcard: { ...patch.flashcard, at } }) };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {}
  listeners.forEach((fn) => fn());
}

export function useResume(): Resume {
  return useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, read, () => EMPTY);
}
