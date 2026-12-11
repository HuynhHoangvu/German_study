"use client";

import { useState } from "react";
import { Cards, type CardEntry } from "@/components/goethe/GoetheBank";
import { day, useGoetheProgress } from "@/lib/goetheProgress";

type Deck = { id: string; vi: string; de: string; entries: CardEntry[] };

export default function FlashcardStudy({ decks, initial }: { decks: Deck[]; initial?: string }) {
  const { reviews } = useGoetheProgress();
  const due = decks.flatMap((deck) => deck.entries).filter((entry) => reviews[entry.id]?.due <= day());
  const [choice, setChoice] = useState(decks.some((deck) => deck.id === initial) ? initial! : "due");
  const deck = decks.find((item) => item.id === choice);
  const entries = deck ? deck.entries : due;

  return <div className="space-y-4">
    <label className="block font-semibold">Bộ thẻ
      <select className="mt-2 block w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3" value={choice} onChange={(event) => setChoice(event.target.value)}>
        <option value="due">Thẻ đến hạn ôn hôm nay ({due.length})</option>
        {decks.map((item) => <option key={item.id} value={item.id}>{item.vi} · {item.de} ({item.entries.length})</option>)}
      </select>
    </label>
    {entries.length === 0 && choice === "due"
      ? <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">Chưa có thẻ đến hạn. Chọn một chủ đề ở trên để học thẻ mới.</p>
      : <Cards key={choice + ":" + entries.length} entries={entries} />}
  </div>;
}
