"use client";

import { useEffect, useMemo, useState } from "react";
import { Volume2 } from "lucide-react";
import { rateCard, setWordState, useGoetheProgress, wordState, day, type WordState } from "@/lib/goetheProgress";
import { speakGerman } from "@/lib/speech";

type Word = { i: string; d: string; v: string; k: string; t: string; u?: 1; e?: string };
type Data = { themes: Record<string, string>; kinds: Record<string, string>; words: Word[] };

const PAGE = 50;
const states: [WordState, string][] = [["new", "Chưa học"], ["learning", "Đang nhớ"], ["known", "Đã thuộc"]];
const dot: Record<WordState, string> = { new: "bg-[var(--border)]", learning: "bg-[var(--warn)]", known: "bg-[var(--ok)]" };
const fold = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();
const articleColor = (text: string) => text.startsWith("der ") ? "text-blue-600 dark:text-blue-400" : text.startsWith("die ") ? "text-rose-600 dark:text-rose-400" : text.startsWith("das ") ? "text-emerald-600 dark:text-emerald-400" : "";
const field = "min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3";

export default function WordLibrary() {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [kind, setKind] = useState("");
  const [state, setState] = useState<"" | WordState | "due">("");
  const [verified, setVerified] = useState(false);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const { reviews } = useGoetheProgress();

  useEffect(() => {
    fetch("/tu-vung/du-lieu").then((response) => response.json()).then(setData).catch(() => setFailed(true));
  }, []);

  const today = day();
  const filtered = useMemo(() => {
    if (!data) return [];
    const needle = fold(query.trim());
    return data.words.filter((word) =>
      (!topic || word.t === topic) && (!kind || word.k === kind) && (!verified || !word.u) &&
      (!state || (state === "due" ? reviews[word.i]?.due <= today : wordState(reviews[word.i]) === state)) &&
      (!needle || fold(word.d).includes(needle) || fold(word.v).includes(needle)));
  }, [data, query, topic, kind, state, verified, reviews, today]);

  if (failed) return <p role="alert" className="rounded-xl border border-[var(--border)] p-4">Không tải được kho từ. Tải lại trang để thử lại.</p>;
  if (!data) return <p className="p-4">Đang tải kho từ...</p>;

  const counts = { known: 0, learning: 0, due: 0 };
  for (const word of data.words) {
    const review = reviews[word.i];
    const current = wordState(review);
    if (current === "known") counts.known++;
    if (current === "learning") counts.learning++;
    if (review && review.due <= today) counts.due++;
  }
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages - 1);
  const shown = filtered.slice(current * PAGE, (current + 1) * PAGE);
  const change = (apply: () => void) => { apply(); setPage(0); };

  return <div className="space-y-4">
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Tổng quan">
      {[["Tổng số từ", data.words.length], ["Đang nhớ", counts.learning], ["Đã thuộc", counts.known], ["Đến hạn ôn", counts.due]].map(([label, value]) =>
        <li key={label} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3"><span className="block text-2xl font-bold">{value}</span><span className="text-sm text-neutral-500">{label}</span></li>)}
    </ul>
    <label className="block"><span className="sr-only">Tìm từ</span>
      <input type="search" value={query} onChange={(event) => change(() => setQuery(event.target.value))} placeholder="Tìm tiếng Đức hoặc tiếng Việt" className={field + " w-full"} />
    </label>
    <div className="grid gap-2 sm:grid-cols-3">
      <label className="text-sm font-semibold">Chủ đề
        <select value={topic} onChange={(event) => change(() => setTopic(event.target.value))} className={field + " mt-1 w-full font-normal"}>
          <option value="">Tất cả chủ đề</option>
          {Object.entries(data.themes).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold">Loại từ
        <select value={kind} onChange={(event) => change(() => setKind(event.target.value))} className={field + " mt-1 w-full font-normal"}>
          <option value="">Tất cả loại từ</option>
          {Object.entries(data.kinds).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <label className="flex min-h-11 items-end gap-2 pb-2 text-sm font-semibold">
        <input type="checkbox" checked={verified} onChange={(event) => change(() => setVerified(event.target.checked))} className="h-5 w-5" />Chỉ từ đã có nguồn
      </label>
    </div>
    <div className="flex flex-wrap gap-2" aria-label="Lọc theo mức nhớ">
      {([["", "Tất cả"], ...states, ["due", "Đến hạn ôn"]] as [string, string][]).map(([id, label]) =>
        <button key={id} type="button" aria-pressed={state === id} onClick={() => change(() => setState(id as typeof state))} className="min-h-11 rounded-full border border-[var(--border)] px-4 text-sm font-semibold">{label}</button>)}
    </div>
    <p className="text-sm text-neutral-500" role="status">{filtered.length} từ · trang {current + 1}/{pages}</p>
    {filtered.length === 0
      ? <p className="rounded-xl border border-[var(--border)] p-4">Không có từ phù hợp. Thử bỏ bớt bộ lọc.</p>
      : <ul className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        {shown.map((word) => {
          const mine = wordState(reviews[word.i]);
          return <li key={word.i} className="p-3">
            <div className="flex items-start gap-3">
              <span className={"mt-2 h-3 w-3 shrink-0 rounded-full " + dot[mine]} aria-label={states.find(([id]) => id === mine)![1]} />
              <button type="button" onClick={() => setOpen(open === word.i ? null : word.i)} aria-expanded={open === word.i} className="min-h-11 flex-1 text-left">
                <span lang="de" className={"block text-base font-semibold " + articleColor(word.d)}>{word.d}</span>
                <span className="block text-sm text-neutral-500">{word.v}</span>
              </button>
              <button type="button" aria-label={"Nghe " + word.d} onClick={() => speakGerman(word.d)} className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)]"><Volume2 size={18} /></button>
            </div>
            {open === word.i && <div className="mt-2 space-y-2 pl-6 text-sm">
              <p className="text-neutral-500">{data.kinds[word.k]} · {data.themes[word.t]}{word.u ? " · chưa kiểm chứng" : " · có nguồn"}</p>
              {word.e && <p lang="de">{word.e}</p>}
              <div className="flex flex-wrap gap-2" aria-label="Mức nhớ">
                {states.map(([id, label]) => <button key={id} type="button" aria-pressed={mine === id} onClick={() => setWordState(word.i, id)} className="min-h-11 rounded-xl border border-[var(--border)] px-3 font-semibold">{label}</button>)}
                <button type="button" onClick={() => rateCard(word.i, "Good")} className="min-h-11 rounded-xl border border-[var(--border)] px-3 font-semibold">Vừa ôn xong</button>
              </div>
            </div>}
          </li>;
        })}
      </ul>}
    <div className="flex items-center justify-center gap-3">
      <button type="button" disabled={current === 0} onClick={() => setPage(current - 1)} className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-semibold disabled:opacity-40">‹ Trước</button>
      <span className="font-semibold">{current + 1} / {pages}</span>
      <button type="button" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-semibold disabled:opacity-40">Sau ›</button>
    </div>
  </div>;
}
