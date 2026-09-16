"use client";

import { useState } from "react";
import { WortGruppe, WortUpgrade } from "@/data/wortUpgrade";
import { speakGerman } from "@/lib/speech";

/** Drops the ≈ / ↔ markers and "(…)" hints so only the German word is read aloud. */
function speakable(text: string) {
  return text.replace(/^[≈↔]\s*/, "").replace(/\s*\([^)]*\)/g, "").replace(/\s*\/\s*/g, ", ");
}

type Selection = { row: WortUpgrade; column: "a2" | "b2" | "rel" | "ex" };

const COLUMN_LABEL: Record<Selection["column"], string> = {
  a2: "Từ A1/A2",
  b2: "Từ B2",
  rel: "Đồng nghĩa / trái nghĩa",
  ex: "Câu ví dụ B2",
};

export default function WortUpgradeTable({ gruppe }: { gruppe: WortGruppe }) {
  const [selected, setSelected] = useState<Selection | null>(null);

  function pick(row: WortUpgrade, column: Selection["column"]) {
    setSelected({ row, column });
    speakGerman(speakable(row[column]));
  }

  const cell = (row: WortUpgrade, column: Selection["column"], className: string) => {
    const active = selected?.row === row && selected.column === column;
    return (
      <td className="border border-neutral-700 p-0">
        <button
          onClick={() => pick(row, column)}
          className={`w-full h-full px-3 py-2 cursor-pointer transition-colors hover:bg-[var(--brand-soft)] ${
            active ? "bg-[var(--brand-soft)] ring-2 ring-inset ring-[#be123c]" : ""
          } ${className}`}
        >
          {row[column]}
        </button>
      </td>
    );
  };

  return (
    <>
      <div className="overflow-x-auto rounded-xl border-2 border-neutral-800 bg-white dark:bg-neutral-950">
        <table className="w-full min-w-[720px] border-collapse text-[15px]">
          <thead>
            <tr className="bg-neutral-100 dark:bg-neutral-900">
              <th className="border border-neutral-700 px-3 py-2 w-[16%] font-bold">A1/A2</th>
              <th className="border border-neutral-700 px-3 py-2 w-[20%] font-bold text-[#be123c]">B2</th>
              <th className="border border-neutral-700 px-3 py-2 w-[20%] font-bold">Đồng / trái nghĩa</th>
              <th className="border border-neutral-700 px-3 py-2 font-bold">Beispielsatz (B2)</th>
            </tr>
          </thead>
          <tbody>
            {gruppe.rows.map((row) => (
              <tr key={row.a2 + row.b2}>
                {cell(row, "a2", "text-center font-semibold")}
                {cell(row, "b2", "text-center font-bold text-[#be123c]")}
                {cell(row, "rel", "text-center text-neutral-600 dark:text-neutral-300")}
                {cell(row, "ex", "text-left")}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-x-2 bottom-2 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[400px] z-50 rounded-2xl border-2 border-[#be123c] bg-[var(--surface)] px-5 py-4 shadow-2xl">
          <button
            onClick={() => setSelected(null)}
            aria-label="Đóng"
            className="absolute top-2 right-3 h-7 w-7 rounded-full text-neutral-400 hover:text-neutral-700"
          >
            ✕
          </button>
          <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">
            {COLUMN_LABEL[selected.column]}
          </p>
          <div className="mt-1 flex items-center gap-2 pr-6">
            <h3 className="text-lg font-bold text-[#be123c]">{selected.row[selected.column]}</h3>
            <button
              onClick={() => speakGerman(speakable(selected.row[selected.column]))}
              aria-label="Nghe phát âm"
              className="h-7 w-7 shrink-0 rounded-full bg-[#be123c] text-sm text-white"
            >
              🔊
            </button>
          </div>
          <p className="mt-2 text-sm text-neutral-500">
            <span className="font-semibold text-neutral-400">Nghĩa: </span>
            {selected.row.vi}
          </p>
          <p className="mt-1 text-sm text-neutral-500">
            <span className="font-semibold text-neutral-400">A1/A2 → B2: </span>
            {selected.row.a2} → <b className="text-[#be123c]">{selected.row.b2}</b>
          </p>
          <p className="mt-1 text-sm text-neutral-500">
            <span className="font-semibold text-neutral-400">
              {selected.row.rel.startsWith("↔") ? "Trái nghĩa: " : "Đồng nghĩa: "}
            </span>
            {speakable(selected.row.rel)}
          </p>
          <button
            onClick={() => speakGerman(selected.row.ex)}
            className="mt-3 w-full rounded-lg border border-[var(--border)] bg-[var(--brand-soft)] px-3 py-2 text-left text-sm"
          >
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#be123c]">Beispiel 🔊</span>
            <span className="mt-0.5 block font-medium">{selected.row.ex}</span>
          </button>
        </div>
      )}
    </>
  );
}
