"use client";

import { useSyncExternalStore } from "react";
import aliasData from "@/data/vocabAliases.json";

const aliases = aliasData as Record<string, string[]>;

export type Skill = "lesen" | "hoeren" | "schreiben" | "sprechen";
export type Rating = "Again" | "Hard" | "Good" | "Easy";
export type Review = { due: string; interval: number; ease: number; count: number };
export type LearningError = { id: string; kind: string; prompt: string; solution: string; explanation: string; count: number; due: string; fixed: boolean };
export type Result = { source: "diagnostic" | "exam" | "manual"; skill: Skill; points: number; total: number; date: string; examId?: string };

export type Attempt = {
  answers: Record<string, number | string>;
  submitted: boolean;
  deadline?: number;
  notes?: string[];
  flags?: string[];
  plays?: Record<string, number>;
};

type Progress = {
  attempts?: Record<string, Attempt>;
  plan?: { target: string; minutes: number; started: string };
  reviews: Record<string, Review>;
  errors: Record<string, LearningError>;
  results: Result[];
  tasks: Record<string, string[]>;
  activity: Record<string, number>;
};

const key = "deutsch-mindmap:goethe-b2:v1";
const eventType = key + ":change";
const empty: Progress = { reviews: {}, errors: {}, results: [], tasks: {}, activity: {} };
let previousRaw: string | null = null;
let cached = empty;
let volatile = false;

function snapshot() {
  if (typeof window === "undefined" || volatile) return cached;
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

export function useGoetheProgress() {
  return useSyncExternalStore(subscribe, snapshot, () => empty);
}

function update(change: (progress: Progress) => Progress) {
  const next = change(snapshot());
  cached = next;
  const raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(key, raw);
    previousRaw = raw;
  } catch {
    volatile = true;
  }
  window.dispatchEvent(new Event(eventType));
}

export function day(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const pad = (number: number) => String(number).padStart(2, "0");
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
}

export function daysUntil(target: string) {
  return Math.max(0, Math.round((Date.parse(target) - Date.parse(day())) / 86_400_000));
}

function addActivity(progress: Progress, xp: number) {
  return { ...progress.activity, [day()]: (progress.activity[day()] ?? 0) + xp };
}

export function savePlan(target: string, minutes: number) {
  update((progress) => ({ ...progress, plan: { target, minutes, started: progress.plan?.target === target ? progress.plan.started : day() } }));
}

export function toggleTask(id: string) {
  update((progress) => {
    const tasks = progress.tasks[day()] ?? [];
    const done = tasks.includes(id);
    return {
      ...progress, tasks: { ...progress.tasks, [day()]: done ? tasks.filter((task) => task !== id) : [...tasks, id] },
      activity: { ...progress.activity, [day()]: Math.max(0, (progress.activity[day()] ?? 0) + (done ? -5 : 5)) },
    };
  });
}

export function rateCard(id: string, rating: Rating) {
  update((progress) => {
    const previous = progress.reviews[id];
    const ease = previous?.ease ?? 2.5;
    const oldInterval = previous?.interval ?? 1;
    const intervals: Record<Rating, number> = {
      Again: 0, Hard: Math.max(1, Math.floor(oldInterval * 1.2)),
      Good: previous ? Math.max(1, Math.round(oldInterval * ease)) : 1,
      Easy: previous ? Math.max(4, Math.round(oldInterval * ease * 1.3)) : 4,
    };
    const interval = intervals[rating];
    const review = {
      due: day(interval), interval, count: (previous?.count ?? 0) + 1,
      ease: Math.max(1.3, Math.min(3, ease + { Again: -0.2, Hard: -0.15, Good: 0, Easy: 0.15 }[rating])),
    };
    const written = { ...progress.reviews };
    for (const same of aliases[id] ?? [id]) written[same] = review;
    return {
      ...progress, reviews: written,
      activity: previous?.due && previous.due > day() ? progress.activity : addActivity(progress, 2),
    };
  });
}

export type WordState = "new" | "learning" | "known";

export function wordState(review?: Review): WordState {
  return !review ? "new" : review.interval >= 3 ? "known" : "learning";
}

export function setWordState(id: string, state: WordState) {
  if (state === "new") {
    update((progress) => {
      const reviews = { ...progress.reviews };
      for (const same of aliases[id] ?? [id]) delete reviews[same];
      return { ...progress, reviews };
    });
  } else {
    rateCard(id, state === "known" ? "Easy" : "Hard");
  }
}

export function migrateOldWordStatus() {
  const flag = "german-study:vocab-migrated:v1";
  try {
    if (window.localStorage.getItem(flag)) return;
    const old = JSON.parse(window.localStorage.getItem("german-study:vocab-status:v1") ?? "{}") as Record<string, Record<string, string>>;
    const reviews = snapshot().reviews;
    for (const [slug, words] of Object.entries(old)) {
      for (const [node, state] of Object.entries(words)) {
        const id = slug + ":" + node;
        if (!reviews[id] && (state === "known" || state === "learning")) setWordState(id, state);
      }
    }
    window.localStorage.setItem(flag, "1");
  } catch {}
}

export function saveResults(results: Omit<Result, "date">[], mistakes: Omit<LearningError, "count" | "due" | "fixed">[]) {
  update((progress) => {
    const errors = { ...progress.errors };
    for (const mistake of mistakes) {
      errors[mistake.id] = { ...mistake, count: (errors[mistake.id]?.count ?? 0) + 1, due: day(), fixed: false };
    }
    const date = new Date().toISOString();
    return { ...progress, errors, results: [...progress.results, ...results.map((result) => ({ ...result, date }))], activity: addActivity(progress, 10) };
  });
}

export function reviewError(id: string, fixed: boolean) {
  update((progress) => {
    const error = progress.errors[id];
    if (!error) return progress;
    return { ...progress, errors: { ...progress.errors, [id]: { ...error, fixed, due: day(fixed ? 7 : 1) } } };
  });
}

export function trackWordMistake(id: string, word: { de: string; vi: string }, remembered: boolean) {
  const errorId = "vocab:" + id;
  if (remembered) {
    if (snapshot().errors[errorId]) reviewError(errorId, true);
    return;
  }
  update((progress) => ({
    ...progress, errors: {
      ...progress.errors,
      [errorId]: {
        id: errorId, kind: "Từ vựng", prompt: word.vi, solution: word.de, explanation: "Thẻ Flashcard bạn chấm Quên hoặc Khó.",
        count: (progress.errors[errorId]?.count ?? 0) + 1, due: day(), fixed: false,
      },
    },
  }));
}

export function saveAttempt(id: string, change: (previous: Attempt) => Attempt) {
  update((progress) => ({
    ...progress, attempts: {
      ...progress.attempts,
      [id]: change(progress.attempts?.[id] ?? { answers: {}, submitted: false }),
    },
  }));
}

export function objectivePoints(correct: number) {
  return Math.round(correct * 3.33);
}
