"use client";

import { useEffect, useMemo, useState } from "react";
import { WortGruppe, WortSection, WortUpgrade } from "@/data/wortUpgrade";
import { speakGerman } from "@/lib/speech";

function speakable(text: string) {
  return text.replace(/^[≈↔]\s*/, "").replace(/\s*\([^)]*\)/g, "").replace(/\s*\/\s*/g, ", ");
}

type Column = "a2" | "b2" | "rel" | "ex";
type Selection = { row: WortUpgrade; column: Column };
type UseFilter = "alle" | "Giao tiếp" | "Viết";

const COLUMN_LABEL: Record<Column, string> = {
  a2: "Từ A1/A2",
  b2: "Từ B2",
  rel: "Đồng nghĩa / trái nghĩa",
  ex: "Câu ví dụ B2",
};

const USE_BADGE: Record<WortSection["use"], string> = {
  "Giao tiếp": "🗣 Giao tiếp",
  "Viết": "✍️ Viết",
  "Giao tiếp & Viết": "🗣 Giao tiếp · ✍️ Viết",
};

const HIGHLIGHT_KEY = "wort-upgrade-highlights";
const rowKey = (row: WortUpgrade) => row.a2 + "→" + row.b2;

function matches(row: WortUpgrade, query: string) {
  if (!query) return true;
  const q = query.toLowerCase();
  return [row.a2, row.b2, row.vi, row.rel, row.ex].some((field) => field.toLowerCase().includes(q));
}

export default function WortUpgradeTable({ gruppen }: { gruppen: WortGruppe[] }) {
  const [selected, setSelected] = useState<Selection | null>(null);
  const [query, setQuery] = useState("");
  const [useFilter, setUseFilter] = useState<UseFilter>("alle");
  const [highlights, setHighlights] = useState<Set<string>>(new Set());
  const [onlyMarked, setOnlyMarked] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(HIGHLIGHT_KEY);
        if (saved) setHighlights(new Set(JSON.parse(saved)));
      } catch {}
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function saveHighlights(next: Set<string>) {
    setHighlights(next);
    try {
      localStorage.setItem(HIGHLIGHT_KEY, JSON.stringify([...next]));
    } catch {}
  }

  function toggleHighlight(row: WortUpgrade) {
    const next = new Set(highlights);
    if (next.has(rowKey(row))) next.delete(rowKey(row));
    else next.add(rowKey(row));
    saveHighlights(next);
  }

  const filtered = useMemo(
    () =>
      gruppen
        .map((g) => ({
          ...g,
          sections: g.sections
            .filter((s) => useFilter === "alle" || s.use.includes(useFilter))
            .map((s) => ({ ...s, rows: s.rows.filter((r) => matches(r, query.trim()) && (!onlyMarked || highlights.has(rowKey(r)))) }))
            .filter((s) => s.rows.length > 0),
        }))
        .filter((g) => g.sections.length > 0),
    [gruppen, query, useFilter, onlyMarked, highlights]
  );

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setSelected(null);
    const onPointer = (event: PointerEvent) => {
      if (!(event.target as Element).closest("[data-wort-popup], td button")) setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [selected]);

  const shown = filtered.reduce((sum, g) => sum + g.sections.reduce((n, s) => n + s.rows.length, 0), 0);

  function pick(row: WortUpgrade, column: Column) {
    if (selected?.row === row && selected.column === column) {
      setSelected(null);
      return;
    }
    setSelected({ row, column });
    speakGerman(speakable(row[column]));
  }

  const cell = (row: WortUpgrade, column: Column, className: string) => {
    const active = selected?.row === row && selected.column === column;
    const marked = highlights.has(rowKey(row));
    return (
      <td className="border border-neutral-700 p-0">
        <button
          onClick={() => pick(row, column)}
          className={`w-full h-full px-3 py-2 cursor-pointer transition-colors hover:bg-[var(--brand-soft)] ${
            active ? "bg-[var(--brand-soft)] ring-2 ring-inset ring-[var(--foreground)]" : ""
          } ${marked && !active ? "bg-yellow-200/80 dark:bg-yellow-400/25" : ""} ${className}`}
        >
          {row[column]}
        </button>
      </td>
    );
  };

  return (
    <>
      <div className="sticky top-16 z-30 -mx-4 sm:mx-0 mb-6 bg-[var(--background)]/95 backdrop-blur px-4 sm:px-0 py-3 flex flex-col sm:flex-row gap-2 sm:items-center">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm từ tiếng Đức hoặc nghĩa tiếng Việt…"
          className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-[var(--foreground)]"
        />
        <div className="flex gap-1.5">
          {(["alle", "Giao tiếp", "Viết"] as UseFilter[]).map((option) => (
            <button
              key={option}
              onClick={() => setUseFilter(option)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium border ${
                useFilter === option
                  ? "bg-[var(--foreground)] border-[var(--foreground)] text-white"
                  : "border-[var(--border)] hover:bg-[var(--brand-soft)]"
              }`}
            >
              {option === "alle" ? "Tất cả" : USE_BADGE[option]}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5 items-center">
          <button
            onClick={() => setOnlyMarked(!onlyMarked)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium border ${
              onlyMarked
                ? "bg-yellow-300 border-yellow-400 text-neutral-900"
                : "border-[var(--border)] hover:bg-yellow-100 dark:hover:bg-yellow-400/20"
            }`}
          >
            🖍 Đã đánh dấu ({highlights.size})
          </button>
          {highlights.size > 0 && (
            <button
              onClick={() => {
                if (confirm(`Xóa tất cả ${highlights.size} đánh dấu?`)) {
                  saveHighlights(new Set());
                  setOnlyMarked(false);
                }
              }}
              className="rounded-full px-2.5 py-1.5 text-xs border border-[var(--border)] text-neutral-500 hover:text-[var(--foreground)]"
            >
              Xóa hết
            </button>
          )}
        </div>
        <span className="text-xs text-neutral-400 sm:ml-2">{shown} cặp từ</span>
      </div>

      {filtered.length === 0 && (
        <p className="text-neutral-400">
          {onlyMarked ? "Chưa có từ nào được đánh dấu." : "Không tìm thấy từ nào phù hợp."}
        </p>
      )}

      {filtered.map((g) => (
        <section key={g.id} id={g.id} className="mb-12 scroll-mt-32">
          <h2 className="text-2xl font-bold mb-3">
            {g.title} <span className="text-neutral-400 font-medium">· {g.titleVi}</span>
          </h2>
          <div className="overflow-x-auto rounded-xl border-2 border-neutral-800 bg-white dark:bg-neutral-950">
            <table className="w-full min-w-[720px] border-collapse text-[15px]">
              <thead>
                <tr className="bg-neutral-100 dark:bg-neutral-900">
                  <th className="border border-neutral-700 px-3 py-2 w-[17%] font-bold">A1/A2</th>
                  <th className="border border-neutral-700 px-3 py-2 w-[20%] font-bold text-[var(--foreground)]">B2</th>
                  <th className="border border-neutral-700 px-3 py-2 w-[19%] font-bold">Đồng / trái nghĩa</th>
                  <th className="border border-neutral-700 px-3 py-2 font-bold">Beispielsatz (B2)</th>
                </tr>
              </thead>
              <tbody>
                {g.sections.map((s, index) => (
                  <SectionRows key={s.title} section={s} number={index + 1} cell={cell} />
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {selected && (
        <div data-wort-popup className="fixed inset-x-2 bottom-2 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[400px] z-50 rounded-2xl border-2 border-[var(--foreground)] bg-[var(--surface)] px-5 py-4 shadow-2xl">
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
            <h3 className="text-lg font-bold text-[var(--foreground)]">{selected.row[selected.column]}</h3>
            <button
              onClick={() => speakGerman(speakable(selected.row[selected.column]))}
              aria-label="Nghe phát âm"
              className="h-7 w-7 shrink-0 rounded-full bg-[var(--foreground)] text-sm text-white"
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
            {selected.row.a2} → <b className="text-[var(--foreground)]">{selected.row.b2}</b>
          </p>
          <p className="mt-1 text-sm text-neutral-500">
            <span className="font-semibold text-neutral-400">
              {selected.row.rel.startsWith("↔") ? "Trái nghĩa: " : "Đồng nghĩa: "}
            </span>
            {speakable(selected.row.rel)}
          </p>
          <button
            onClick={() => toggleHighlight(selected.row)}
            className={`mt-3 w-full rounded-lg border px-3 py-2 text-sm font-semibold ${
              highlights.has(rowKey(selected.row))
                ? "border-yellow-400 bg-yellow-300 text-neutral-900"
                : "border-[var(--border)] hover:bg-yellow-100 dark:hover:bg-yellow-400/20"
            }`}
          >
            {highlights.has(rowKey(selected.row)) ? "🖍 Đã đánh dấu · bấm để xóa" : "🖍 Tô dạ quang từ này"}
          </button>
          <button
            onClick={() => speakGerman(selected.row.ex)}
            className="mt-3 w-full rounded-lg border border-[var(--border)] bg-[var(--brand-soft)] px-3 py-2 text-left text-sm"
          >
            <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--foreground)]">Beispiel 🔊</span>
            <span className="mt-0.5 block font-medium">{selected.row.ex}</span>
          </button>
        </div>
      )}
    </>
  );
}

function SectionRows({
  section,
  number,
  cell,
}: {
  section: WortSection;
  number: number;
  cell: (row: WortUpgrade, column: Column, className: string) => React.ReactNode;
}) {
  return (
    <>
      <tr>
        <td colSpan={4} className="border border-neutral-700 bg-[var(--foreground)]/10 px-3 py-2">
          <span className="font-bold">
            {number}. {section.title}
          </span>
          <span className="text-neutral-500"> · {section.titleVi}</span>
          <span className="ml-2 text-xs text-neutral-500">
            {USE_BADGE[section.use]} · {section.rows.length} cặp
          </span>
        </td>
      </tr>
      {section.rows.map((row) => (
        <tr key={row.a2 + row.b2}>
          {cell(row, "a2", "text-center font-semibold")}
          {cell(row, "b2", "text-center font-bold text-[var(--foreground)]")}
          {cell(row, "rel", "text-center text-neutral-600 dark:text-neutral-300")}
          {cell(row, "ex", "text-left")}
        </tr>
      ))}
    </>
  );
}
