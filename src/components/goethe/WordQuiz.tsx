"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Volume2 } from "lucide-react";
import { landscape } from "./study-ui";
import { rateCard, trackWordMistake } from "@/lib/goetheProgress";
import { speakGerman } from "@/lib/speech";
import type { CardEntry } from "./GoetheBank";

type Mode = "de-vi" | "vi-de" | "listen";
const modes: [Mode, string][] = [["de-vi", "Đức → Việt"], ["vi-de", "Việt → Đức"], ["listen", "Nghe → Việt"]];

// Lấy 3 đáp án nhiễu khác chữ với đáp án đúng, xáo vị trí.
function makeOptions(entries: CardEntry[], answer: CardEntry, field: "de" | "vi", seed: number) {
  const pool = entries.filter((item) => item.id !== answer.id && item[field] !== answer[field]);
  const picks: CardEntry[] = [];
  for (let step = 0; picks.length < 3 && step < pool.length; step++) {
    const item = pool[(seed * 7919 + step * 104729) % pool.length];
    if (!picks.includes(item) && picks.every((p) => p[field] !== item[field])) picks.push(item);
  }
  const all = [...picks, answer];
  return all.map((item, i) => ({ item, key: (item.id.length * 31 + i * 17 + seed * 13) % 97 })).sort((a, b) => a.key - b.key).map((x) => x.item);
}

export default function WordQuiz({ entries }: { entries: CardEntry[] }) {
  const [mode, setMode] = useState<Mode>("de-vi");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [retry, setRetry] = useState<CardEntry[] | null>(null);
  const list = retry ?? entries;
  const entry = list[index];
  const field = mode === "vi-de" ? "de" : "vi";
  const options = useMemo(() => entry && entries.length > 3 ? makeOptions(entries, entry, field, index + score.total) : [], [entries, entry, field, index, score.total]);
  const [wrong, setWrong] = useState<CardEntry[]>([]);

  function answer(option: CardEntry) {
    if (picked) return;
    const ok = option.id === entry.id;
    setPicked(option.id);
    setScore((s) => ({ right: s.right + Number(ok), total: s.total + 1 }));
    rateCard(entry.id, ok ? "Good" : "Again");
    trackWordMistake(entry.id, entry, ok);
    if (!ok) setWrong((w) => [...w, entry]);
    if (mode === "listen" || ok) speakGerman(entry.de);
  }
  function next() {
    setPicked(null);
    if (index + 1 < list.length) { setIndex(index + 1); return; }
    setIndex(list.length);
  }
  function restart(from: CardEntry[] | null) {
    setRetry(from); setWrong([]); setIndex(0); setPicked(null); setScore({ right: 0, total: 0 });
  }
  function selectMode(next: Mode) { setMode(next); restart(retry); }

  useEffect(() => {
    // 1-4 chọn đáp án, Enter hoặc Space sang câu tiếp
    function onKey(event: KeyboardEvent) {
      if (!entry || /INPUT|SELECT|TEXTAREA/.test((event.target as HTMLElement).tagName)) return;
      const choice = "1234".indexOf(event.key);
      if (choice >= 0 && options[choice]) answer(options[choice]);
      else if (picked && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); next(); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (entries.length < 4) return <p className="rounded-xl border border-[var(--border)] p-4">Cần ít nhất 4 thẻ để làm trắc nghiệm.</p>;
  const finished = index >= list.length;
  const letters = ["A", "B", "C", "D"];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" aria-label="Kiểu trắc nghiệm">
        {modes.map(([id, label]) => <button key={id} type="button" className={"min-h-9 rounded-full border border-[var(--border)] px-3 text-sm font-medium" + (mode === id ? " bg-[var(--brand-soft)] font-bold" : "")} aria-pressed={mode === id} onClick={() => selectMode(id)}>{label}</button>)}
      </div>
      {finished ? <div className="space-y-3 rounded-3xl p-8 text-center shadow-md" style={landscape}>
        <p className="text-3xl font-extrabold">Xong: {score.right}/{score.total} đúng</p>
        <div className="flex flex-wrap justify-center gap-2">
          {wrong.length > 0 && <button type="button" className="min-h-12 rounded-2xl bg-white/85 px-5 font-bold" onClick={() => restart([...wrong])}>Làm lại {wrong.length} từ sai</button>}
          <button type="button" className="min-h-12 rounded-2xl bg-white/85 px-5 font-bold" onClick={() => restart(null)}>Làm lại từ đầu</button>
        </div>
      </div> : <>
        <div className="flex items-center gap-3">
          <div className="h-2.5 grow overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" aria-label="Tiến độ trắc nghiệm" aria-valuemin={1} aria-valuemax={list.length} aria-valuenow={index + 1}>
            <div className="h-full rounded-full bg-[var(--ok)] transition-all" style={{ width: ((index + 1) / list.length) * 100 + "%" }} />
          </div>
          <span className="text-sm font-semibold">Câu {index + 1} / {list.length}</span>
        </div>
        <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-3xl p-5 text-center shadow-md" style={landscape}>
          <div className="flex w-full justify-end">
            <button type="button" aria-label="Nghe" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80" onClick={() => speakGerman(entry.de)}><Volume2 size={20} /></button>
          </div>
          {mode === "listen" ? <p className="text-2xl font-extrabold">Nghe và chọn nghĩa đúng</p>
            : <p lang={mode === "de-vi" ? "de" : "vi"} className="text-4xl font-extrabold sm:text-5xl">{mode === "de-vi" ? entry.de : entry.vi}</p>}
        </div>
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold">{mode === "vi-de" ? "Từ tiếng Đức nào đúng?" : "Từ này nghĩa là gì?"}</p>
          <p className="flex items-center gap-1 font-semibold text-[var(--ok)]"><Check size={18} />{score.right} đúng</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {options.map((option, i) => {
            const state = !picked ? "" : option.id === entry.id ? " border-[var(--ok)] bg-[var(--ok-soft)]" : option.id === picked ? " border-[var(--bad)] bg-[var(--bad-soft)]" : " opacity-60";
            return <button key={option.id} type="button" disabled={!!picked} lang={field === "de" ? "de" : "vi"} onClick={() => answer(option)}
              className={"flex min-h-16 items-center gap-3 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 text-left text-lg font-semibold" + state}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] font-bold">{letters[i]}</span>{option[field]}</button>;
          })}
        </div>
        {picked ? <button type="button" className="min-h-14 w-full rounded-2xl bg-[var(--brand)] font-bold text-[var(--surface)]" onClick={next}>{index + 1 < list.length ? "Câu tiếp" : "Xem kết quả"}</button>
          : <p className="text-center text-sm opacity-80"><kbd className="rounded border border-[var(--border)] px-1.5">1 – 4</kbd> Chọn đáp án</p>}
      </>}
    </div>
  );
}
