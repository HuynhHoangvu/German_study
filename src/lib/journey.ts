import { useSyncExternalStore } from "react";

export type Step = { label: string; href: string };
export type Unit = { id: string; title: string; vi: string; steps: Step[] };

const lessonSteps = (topic: string, exam: string): Step[] => [
  { label: "Học từ", href: `/topics/${topic}` },
  { label: "Nâng cấp từ", href: "/nang-cap-tu" },
  { label: "Ngữ pháp", href: `/goethe-b2/bai-tap?topic=${topic}` },
  { label: "Làm đề", href: `/goethe-b2/de-thi/${exam}` },
  { label: "Ôn lỗi", href: "/goethe-b2/lo-trinh#so-loi" },
];

export const units: Unit[] = [
  { id: "umwelt", title: "Umwelt", vi: "Môi trường", steps: lessonSteps("umwelt", "umwelt-01") },
  { id: "technologie", title: "Digitalisierung", vi: "Công nghệ", steps: lessonSteps("technologie", "digital-02") },
  { id: "arbeit", title: "Arbeit", vi: "Công việc", steps: lessonSteps("arbeit", "arbeit-03") },
  { id: "bildung", title: "Bildung", vi: "Giáo dục", steps: lessonSteps("bildung", "bildung-04") },
  { id: "gesundheit", title: "Gesundheit", vi: "Sức khỏe", steps: lessonSteps("gesundheit", "gesundheit-05") },
  { id: "politik", title: "Gesellschaft", vi: "Xã hội", steps: lessonSteps("politik", "gesellschaft-06") },
  {
    id: "m01", title: "Thi thử tổng hợp", vi: "Đề M01",
    steps: [{ label: "Làm đề", href: "/goethe-b2/de-thi/m01" }, { label: "Ôn lỗi", href: "/goethe-b2/lo-trinh#so-loi" }],
  },
];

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

export const stepId = (unit: Unit, index: number) => unit.id + ":" + index;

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
