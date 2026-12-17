"use client";

import { useMemo, useState } from "react";
import { Volume2 } from "lucide-react";
import { rateCard, trackWordMistake } from "@/lib/goetheProgress";
import { isSpeechSupported, speakGerman } from "@/lib/speech";
import type { CardEntry } from "./GoetheBank";

type Mode = "de-vi" | "vi-de" | "listen";
const modes: [Mode, string][] = [["de-vi", "Đức → Việt"], ["vi-de", "Việt → Đức"], ["listen", "Nghe → Việt"]];
const button = "min-h-11 rounded-xl border border-[var(--border)] px-3 py-2 font-medium hover:bg-[var(--brand-soft)]";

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

  if (entries.length < 4) return <p className="rounded-xl border border-[var(--border)] p-4">Cần ít nhất 4 thẻ để làm trắc nghiệm.</p>;
  const finished = index >= list.length;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" aria-label="Kiểu trắc nghiệm">
        {modes.map(([id, label]) => <button key={id} type="button" className={button} aria-pressed={mode === id} onClick={() => selectMode(id)}>{label}</button>)}
      </div>
      {finished ? <div className="space-y-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
        <p className="text-2xl font-bold">Xong: {score.right}/{score.total} đúng</p>
        {wrong.length > 0 && <button type="button" className={button} onClick={() => restart([...wrong])}>Làm lại {wrong.length} từ sai</button>}
        <button type="button" className={button} onClick={() => restart(null)}>Làm lại từ đầu</button>
      </div> : <>
        <div className="h-2 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" aria-label="Tiến độ trắc nghiệm" aria-valuemin={1} aria-valuemax={list.length} aria-valuenow={index + 1}>
          <div className="h-full bg-[var(--brand)] transition-all" style={{ width: ((index + 1) / list.length) * 100 + "%" }} />
        </div>
        <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
          {mode === "listen" ? <button type="button" className={button + " flex items-center gap-2"} onClick={() => speakGerman(entry.de)}>
            <Volume2 size={20} />Nghe từ</button> : <p lang={mode === "de-vi" ? "de" : "vi"} className="text-3xl font-bold">{mode === "de-vi" ? entry.de : entry.vi}</p>}
          {mode === "de-vi" && isSpeechSupported() && <button type="button" aria-label="Nghe" className="rounded-full border border-[var(--border)] p-2" onClick={() => speakGerman(entry.de)}><Volume2 size={18} /></button>}
          <p className="text-sm opacity-70">{index + 1} / {list.length} · đúng {score.right}/{score.total}</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {options.map((option) => {
            const state = !picked ? "" : option.id === entry.id ? " border-green-600 bg-green-50 text-green-900" : option.id === picked ? " border-red-600 bg-red-50 text-red-900" : " opacity-60";
            return <button key={option.id} type="button" disabled={!!picked} lang={field === "de" ? "de" : "vi"} onClick={() => answer(option)}
              className={button + " min-h-14 text-left" + state}>{option[field]}</button>;
          })}
        </div>
        {picked && <button type="button" className={button + " w-full bg-[var(--brand)] text-white"} onClick={next}>{index + 1 < list.length ? "Câu tiếp" : "Xem kết quả"}</button>}
      </>}
    </div>
  );
}
