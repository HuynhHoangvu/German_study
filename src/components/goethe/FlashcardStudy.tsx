"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Cards, type CardEntry } from "@/components/goethe/GoetheBank";
import { day, useGoetheProgress } from "@/lib/goetheProgress";
import { setResume, useResume } from "@/lib/resume";

type Deck = { id: string; vi: string; de: string; entries: CardEntry[] };

const LAST = "german-study:flashcard-last:v1";
const noop = () => () => {};
const readLast = () => window.localStorage.getItem(LAST);

type Source = { themes: Record<string, string>; themesDe: Record<string, string>; words: { i: string; d: string; v: string; t: string; g?: string; e?: string; ev?: string }[] };

export default function FlashcardStudy({ initial }: { initial?: string }) {
  const [source, setSource] = useState<Source | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch("/tu-vung/du-lieu").then((response) => response.json()).then(setSource).catch(() => setFailed(true));
  }, []);
  const decks = useMemo<Deck[]>(() => source ? Object.keys(source.themes).map((id) => ({
    id, vi: source.themes[id], de: source.themesDe[id],
    entries: source.words.filter((word) => word.t === id).map((word) => ({
      id: word.i, de: word.d, vi: word.v, grammar: word.g, examples: word.e ? [{ de: word.e, vi: word.ev }] : undefined,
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
    decks.some((deck) => deck.id === initial) || initial === "due" ? initial : undefined,
  );
  const choice = picked === undefined ? last : picked;
  const saved = useResume().flashcard;
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const today = day();
  const due = decks.flatMap((deck) => deck.entries).filter((entry) => reviews[entry.id]?.due <= today);
  const deck = decks.find((item) => item.id === choice);
  const entries = deck ? deck.entries : choice === "due" ? due : null;

  function pick(id: string | null) {
    setPicked(id);
    if (id) window.localStorage.setItem(LAST, id);
    else window.localStorage.removeItem(LAST);
  }

  if (entries && !ready) return <p className="p-4">Đang tải thẻ...</p>;
  if (entries) {
    const firstNew = Math.max(0, entries.findIndex((entry) => !reviews[entry.id]));
    const start = saved && saved.deck === choice && saved.index < entries.length ? saved.index : firstNew;
    const label = deck ? deck.vi : "Thẻ đến hạn hôm nay";
    const done = entries.filter((entry) => reviews[entry.id]).length;
    return <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => pick(null)} className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-semibold">← Tất cả bộ thẻ</button>
        <p className="font-semibold">{deck ? deck.vi : "Thẻ đến hạn hôm nay"} <span className="font-normal opacity-70">· đã ôn {done}/{entries.length}</span></p>
      </div>
      {entries.length === 0
        ? <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">Chưa có thẻ đến hạn. Chọn một bộ thẻ khác để học thẻ mới.</p>
        : <Cards key={choice} entries={entries} startAt={start}
          onPosition={(index) => setResume({ flashcard: { deck: choice!, deckLabel: label, index, total: entries.length } })} />}
    </div>;
  }

  return <div className="space-y-3">
    <button type="button" onClick={() => pick("due")} className="flex min-h-14 w-full items-center justify-between rounded-2xl bg-[var(--brand)] px-4 py-3 text-left font-semibold text-white">
      <span>Thẻ đến hạn ôn hôm nay</span><span>{due.length} thẻ</span>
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
