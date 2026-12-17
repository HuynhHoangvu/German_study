"use client";

import Link from "next/link";
import { Check, Download, Upload } from "lucide-react";
import { focusUnit, resetJourney, useJourney } from "@/lib/journey";

const backupKeys = ["german-study:journey:v1", "deutsch-mindmap:goethe-b2:v1", "german-mindmap-progress", "german-mock-exam-results", "wort-upgrade-highlights", "german-study:vocab-status:v1", "german-study:resume:v1", "german-study:flashcard-last:v1", "german-study:grammar:v1", "german-study:mindmap-open:v1", "german-study:saved:v1"];

function exportProgress() {
  const data = Object.fromEntries(backupKeys.flatMap((key) => { const value = localStorage.getItem(key); return value === null ? [] : [[key, value]]; }));
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
  link.download = "german-study-backup.json";
  link.click();
  URL.revokeObjectURL(link.href);
}

async function importProgress(file: File) {
  try {
    const data = JSON.parse(await file.text()) as Record<string, string>;
    for (const key of backupKeys) if (typeof data[key] === "string") localStorage.setItem(key, data[key]);
    location.reload();
  } catch {
    alert("File sao lưu không hợp lệ.");
  }
}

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
      <div className="mt-6 flex flex-wrap items-center gap-5 text-sm">
        <button type="button" onClick={exportProgress} className="inline-flex items-center gap-1.5 underline"><Download size={15} aria-hidden />Sao lưu tiến độ</button>
        <label className="inline-flex cursor-pointer items-center gap-1.5 underline"><Upload size={15} aria-hidden />Khôi phục<input type="file" accept="application/json" className="sr-only" onChange={(event) => event.target.files?.[0] && importProgress(event.target.files[0])} /></label>
        <button type="button" onClick={resetJourney} className="text-neutral-500 underline">Bắt đầu lại từ đầu</button>
      </div>
    </div>
  );
}
