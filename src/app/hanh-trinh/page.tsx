"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { focusUnit, resetJourney, useJourney } from "@/lib/journey";

export default function JourneyPage() {
  const { units, unit: current, doneCount } = useJourney();
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight">Chủ đề</h1>
      <p className="mt-2 text-neutral-500">Học lần lượt từ trên xuống. Muốn đổi chủ đề, bấm Học.</p>
      <ol className="mt-6 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        {units.map((unit, number) => {
          const done = doneCount(unit);
          const finished = done === unit.steps.length;
          return (
            <li key={unit.id} className="flex items-center gap-3 px-4 py-3">
              <span className="w-6 text-center text-sm text-neutral-400">{finished ? <Check size={18} aria-label="Đã xong" /> : number + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{unit.title}</p>
                <p className="text-sm text-neutral-500">{unit.vi} · {done}/{unit.steps.length}</p>
              </div>
              {current?.id === unit.id && <span className="text-xs text-neutral-500">Đang học</span>}
              <Link href="/" onClick={() => focusUnit(unit.id)} className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm font-semibold hover:bg-[var(--brand-soft)]">
                {finished ? "Học lại" : "Học"}
              </Link>
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={resetJourney} className="mt-6 text-sm text-neutral-500 underline">Bắt đầu lại từ đầu</button>
    </div>
  );
}
