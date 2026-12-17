"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Cards, type CardEntry } from "@/components/goethe/GoetheBank";
import { day, useGoetheProgress, wordState } from "@/lib/goetheProgress";
import { useSavedWords } from "@/lib/savedWords";
import { setResume, useResume } from "@/lib/resume";

type Deck = { id: string; vi: string; de: string; entries: CardEntry[] };

const LAST = "german-study:flashcard-last:v1";
const noop = () => () => {};
const readLast = () => window.localStorage.getItem(LAST);

type Source = { themes: Record<string, string>; themesDe: Record<string, string>; words: { i: string; d: string; v: string; k?: string; t: string; g?: string; e?: string; ev?: string; ea?: 1 }[] };

export default function FlashcardStudy({ initial }: { initial?: string }) {
  const [source, setSource] = useState<Source | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch("/tu-vung/du-lieu").then((response) => response.json()).then(setSource).catch(() => setFailed(true));
  }, []);
  const decks = useMemo<Deck[]>(() => source ? Object.keys(source.themes).map((id) => ({
    id, vi: source.themes[id], de: source.themesDe[id],
    entries: source.words.filter((word) => word.t === id).map((word) => ({
      id: word.i, de: word.d, vi: word.v, kind: word.k, grammar: word.g, examples: word.e ? [{ de: word.e, vi: word.ev, ai: !!word.ea }] : undefined,
    })),
  })) : [], [source]);
  if (failed) return <p role="alert" className="rounded-xl border border-[var(--border)] p-4">Không tải được thẻ. Tải lại trang để thử lại.</p>;
  if (!source) return <p className="p-4">Đang tải bộ thẻ...</p>;
  return <Study decks={decks} initial={initial} />;
}

function Study({ decks, initial }: { decks: Deck[]; initial?: string }) {
  const { reviews } = useGoetheProgress();
  const last = useSyncExternalStore(noop, readLast, () => null);
  const [picked, setPicked] = useState<string | null | undefined>(
    decks.some((deck) => deck.id === initial) || initial === "due" || initial === "weak" || initial === "saved" ? initial : undefined,
  );
  const choice = picked === undefined ? last : picked;
  const saved = useResume().flashcard;
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const today = day();
  const every = useMemo(() => [...new Map(decks.flatMap((item) => item.entries).map((entry) => [entry.id, entry])).values()], [decks]);
  const isDue = (entry: CardEntry) => reviews[entry.id]?.due <= today;
  const isWeak = (entry: CardEntry) => !!reviews[entry.id] && wordState(reviews[entry.id]) === "learning";
  const savedIds = useSavedWords();
  const dueCount = every.filter(isDue).length;
  const weakCount = every.filter(isWeak).length;
  const deck = decks.find((item) => item.id === choice);
  // shortcut: danh sách đặc biệt chốt lúc mở bộ, không tính lại khi chấm thẻ, để thẻ không nhảy vị trí
  /* eslint-disable react-hooks/exhaustive-deps */
  const frozen = useMemo(() => choice === "due" ? every.filter(isDue) : choice === "weak"
    ? every.filter(isWeak).sort((a, b) => reviews[a.id].ease - reviews[b.id].ease) : choice === "saved" ? every.filter((entry) => savedIds.includes(entry.id)) : null, [choice, every]);
  /* eslint-enable react-hooks/exhaustive-deps */
  const entries = deck ? deck.entries : frozen;

  function pick(id: string | null) {
    setPicked(id);
    if (id) window.localStorage.setItem(LAST, id);
    else window.localStorage.removeItem(LAST);
  }

  if (entries && !ready) return <p className="p-4">Đang tải thẻ...</p>;
  if (entries) {
    const firstNew = Math.max(0, entries.findIndex((entry) => !reviews[entry.id]));
    const start = saved && saved.deck === choice && saved.index < entries.length ? saved.index : firstNew;
    const special = choice === "weak" ? "Thẻ Quên và Khó" : choice === "saved" ? "Từ đã lưu" : "Thẻ đến hạn hôm nay";
    const label = deck ? deck.vi : special;
    const done = entries.filter((entry) => reviews[entry.id]).length;
    return <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => pick(null)} className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-semibold">← Tất cả bộ thẻ</button>
        <p className="font-semibold">{label} <span className="font-normal opacity-70">· đã ôn {done}/{entries.length}</span></p>
      </div>
      {entries.length === 0
        ? <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">{choice === "saved" ? "Chưa lưu từ nào. Bấm biểu tượng dấu trang trên thẻ để lưu." : choice === "weak" ? "Chưa có thẻ nào bạn chấm Quên hoặc Khó. Học một bộ thẻ trước rồi quay lại đây." : "Chưa có thẻ đến hạn. Chọn một bộ thẻ khác để học thẻ mới."}</p>
        : <Cards key={choice} entries={entries} startAt={start} onOpenSaved={() => pick("saved")}
          onPosition={(index) => setResume({ flashcard: { deck: choice!, deckLabel: label, index, total: entries.length } })} />}
    </div>;
  }

  return <div className="space-y-3">
    <button type="button" onClick={() => pick("due")} className="flex min-h-14 w-full items-center justify-between rounded-2xl bg-[var(--brand)] px-4 py-3 text-left font-semibold text-white">
      <span>Thẻ đến hạn ôn hôm nay</span><span>{dueCount} thẻ</span>
    </button>
    <button type="button" onClick={() => pick("weak")} className="flex min-h-14 w-full items-center justify-between rounded-2xl border-2 border-[var(--bad)] bg-[var(--surface)] px-4 py-3 text-left font-semibold">
      <span>Ôn lại thẻ Quên và Khó</span><span>{weakCount} thẻ</span>
    </button>
    <button type="button" onClick={() => pick("saved")} className="flex min-h-14 w-full items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left font-semibold">
      <span>Từ đã lưu</span><span>{savedIds.length} từ</span>
    </button>
    <ul className="grid gap-2 sm:grid-cols-2">
      {decks.map((item) => {
        const done = item.entries.filter((entry) => reviews[entry.id]).length;
        const pct = item.entries.length ? Math.round((done / item.entries.length) * 100) : 0;
        return <li key={item.id}>
          <button type="button" onClick={() => pick(item.id)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 text-left hover:bg-[var(--brand-soft)]">
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold">{item.vi}</span>
              {last === item.id && <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-bold">Học gần nhất</span>}
            </span>
            <span className="block text-sm opacity-70">{item.de} · đã ôn {done}/{item.entries.length}</span>
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[var(--brand-soft)]"><span className="block h-full bg-[var(--ok)]" style={{ width: pct + "%" }} /></span>
          </button>
        </li>;
      })}
    </ul>
  </div>;
}
