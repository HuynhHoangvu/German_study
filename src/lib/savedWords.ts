import { useSyncExternalStore } from "react";

const KEY = "german-study:saved:v1";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function read(): string[] {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    cache = [];
  }
  return cache!;
}

export const useSavedWords = () =>
  useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, read, () => EMPTY);

export function toggleSaved(id: string) {
  const list = read();
  cache = list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
  try { window.localStorage.setItem(KEY, JSON.stringify(cache)); } catch {} // chặn storage: vẫn giữ trong RAM
  listeners.forEach((fn) => fn());
}
