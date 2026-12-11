import { useSyncExternalStore } from "react";

import { units, type Unit } from "@/data/journey";

type State = { done: string[]; unit?: string };

const key = "german-study:journey:v1";
const eventType = key + ":change";
const empty: State = { done: [] };
let previousRaw: string | null = null;
let cached = empty;

function snapshot() {
  if (typeof window === "undefined") return cached;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw !== previousRaw) {
      cached = raw ? { ...empty, ...JSON.parse(raw) } : empty;
      previousRaw = raw;
    }
  } catch {
    return cached;
  }
  return cached;
}

function subscribe(listener: () => void) {
  window.addEventListener(eventType, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(eventType, listener);
    window.removeEventListener("storage", listener);
  };
}

function save(next: State) {
  cached = next;
  try {
    previousRaw = JSON.stringify(next);
    window.localStorage.setItem(key, previousRaw);
  } catch {}
  window.dispatchEvent(new Event(eventType));
}

export { units };
export type { Unit };

export const stepId = (unit: Unit, index: number) => unit.id + ":" + unit.steps[index].label;

export function useJourney() {
  const state = useSyncExternalStore(subscribe, snapshot, () => empty);
  const doneCount = (unit: Unit) => unit.steps.filter((_, index) => state.done.includes(stepId(unit, index))).length;
  const firstOpen = (unit: Unit) => unit.steps.findIndex((_, index) => !state.done.includes(stepId(unit, index)));
  const focused = units.find((unit) => unit.id === state.unit && firstOpen(unit) >= 0);
  const unit = focused ?? units.find((item) => firstOpen(item) >= 0);
  const index = unit ? firstOpen(unit) : -1;
  return { state, units, unit, index, step: unit && index >= 0 ? unit.steps[index] : undefined, doneCount };
}

export function completeStep(unit: Unit, index: number) {
  const current = snapshot();
  const id = stepId(unit, index);
  if (!current.done.includes(id)) save({ ...current, done: [...current.done, id] });
}

export function focusUnit(id: string) {
  save({ ...snapshot(), unit: id });
}

export function resetJourney() {
  save(empty);
}
