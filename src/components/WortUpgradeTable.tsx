"use client";

import { useMemo, useState } from "react";
import { Eye, EyeOff, Volume2, X } from "lucide-react";
import { WortGruppe, WortSection, WortUpgrade } from "@/data/wortUpgrade";
import { speakGerman } from "@/lib/speech";

/** Drops the ≈ / ↔ markers and "(…)" hints so only the German word is read aloud. */
function speakable(text: string) {
  return text.replace(/^[≈↔]\s*/, "").replace(/\s*\([^)]*\)/g, "").replace(/\s*\/\s*/g, ", ");
}

type Column = "a2" | "b2" | "rel" | "ex";
type Selection = { row: WortUpgrade; column: Column };
type UseFilter = "alle" | "Giao tiếp" | "Viết";

const COLUMN_CONFIG: { id: Column; label: string; width: string; align: "center" | "left" }[] = [
  { id: "a2", label: "A1/A2", width: "w-[18%]", align: "center" },
  { id: "b2", label: "B2", width: "w-[20%]", align: "center" },
  { id: "rel", label: "Đồng / trái nghĩa", width: "w-[20%]", align: "center" },
  { id: "ex", label: "Beispielsatz (B2)", width: "w-[42%]", align: "left" },
];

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

function matches(row: WortUpgrade, query: string) {
  if (!query) return true;
  const q = query.toLowerCase();
  return [row.a2, row.b2, row.vi, row.rel, row.ex].some((field) => field.toLowerCase().includes(q));
}

export default function WortUpgradeTable({ gruppen }: { gruppen: WortGruppe[] }) {
  const [selected, setSelected] = useState<Selection | null>(null);
  const [query, setQuery] = useState("");
  const [useFilter, setUseFilter] = useState<UseFilter>("alle");

  // State ẩn nội dung chữ theo từng cột (nhấn con mắt ở header hoặc nút học)
  const [hiddenCols, setHiddenCols] = useState<Record<Column, boolean>>({
    a2: false,
    b2: false,
    rel: false,
    ex: false,
  });

  // Lưu các ô cụ thể người dùng click để mở hé (reveal) khi cả cột đang bị ẩn
  const [revealedCells, setRevealedCells] = useState<Record<string, boolean>>({});

  const toggleCol = (col: Column) => {
    setHiddenCols((prev) => ({ ...prev, [col]: !prev[col] }));
  };

  const filtered = useMemo(
    () =>
      gruppen
        .map((g) => ({
          ...g,
          sections: g.sections
            .filter((s) => useFilter === "alle" || s.use.includes(useFilter))
            .map((s) => ({ ...s, rows: s.rows.filter((r) => matches(r, query.trim())) }))
            .filter((s) => s.rows.length > 0),
        }))
        .filter((g) => g.sections.length > 0),
    [gruppen, query, useFilter]
  );

  const shown = filtered.reduce((sum, g) => sum + g.sections.reduce((n, s) => n + s.rows.length, 0), 0);

  function pick(row: WortUpgrade, column: Column, rowKey: string) {
    const cellKey = `${rowKey}_${column}`;
    if (hiddenCols[column] && !revealedCells[cellKey]) {
      setRevealedCells((prev) => ({ ...prev, [cellKey]: true }));
    }
    setSelected({ row, column });
    speakGerman(speakable(row[column]));
  }

  const renderCellContent = (row: WortUpgrade, column: Column, rowKey: string) => {
    const isColHidden = hiddenCols[column];
    const isCellRevealed = revealedCells[`${rowKey}_${column}`];
    const isHidden = isColHidden && !isCellRevealed;

    if (isHidden) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-neutral-200/70 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 select-none">
          <Eye className="w-3.5 h-3.5 opacity-60" />
          <span>Bấm để xem</span>
        </span>
      );
    }

    return (
      <span className={column === "b2" ? "text-[#be123c] font-bold" : ""}>
        {row[column]}
      </span>
    );
  };

  const cell = (row: WortUpgrade, column: Column, className: string, rowKey: string) => {
    const active = selected?.row === row && selected.column === column;

    return (
      <td className="border border-neutral-700/80 dark:border-neutral-700 p-0 align-middle">
        <button
          type="button"
          onClick={() => pick(row, column, rowKey)}
          className={`w-full min-h-[44px] px-3 py-2.5 cursor-pointer text-[14px] sm:text-[15px] leading-snug transition-colors hover:bg-[var(--brand-soft)] flex items-center justify-center ${
            column === "ex" ? "justify-start text-left" : "justify-center text-center"
          } ${active ? "bg-[var(--brand-soft)] ring-2 ring-inset ring-[#be123c]" : ""} ${className}`}
        >
          {renderCellContent(row, column, rowKey)}
        </button>
      </td>
    );
  };

  const anyHidden = Object.values(hiddenCols).some(Boolean);

  return (
    <>
      {/* Thanh điều khiển trên cùng: Tìm kiếm & bộ lọc */}
      <div className="sticky top-14 sm:top-16 z-30 -mx-4 sm:mx-0 mb-6 bg-[var(--background)]/95 backdrop-blur px-4 sm:px-0 py-3 flex flex-col gap-2.5">
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm từ tiếng Đức hoặc nghĩa tiếng Việt…"
            className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[#be123c] shadow-xs"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            {(["alle", "Giao tiếp", "Viết"] as UseFilter[]).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setUseFilter(option)}
                className={`rounded-full px-3 py-1.5 text-xs sm:text-sm font-medium border transition-colors ${
                  useFilter === option
                    ? "bg-[#be123c] border-[#be123c] text-white"
                    : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--brand-soft)] text-neutral-700 dark:text-neutral-300"
                }`}
              >
                {option === "alle" ? "Tất cả" : USE_BADGE[option]}
              </button>
            ))}
            <span className="text-xs text-neutral-400 ml-auto sm:ml-2 font-medium">{shown} cặp từ</span>
          </div>
        </div>

        {/* Thanh phím tắt học tập / ẩn hiện nhanh các cột */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 text-xs">
          <span className="text-neutral-500 font-medium whitespace-nowrap flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" /> Chế độ tự ôn tập:
          </span>
          <button
            type="button"
            onClick={() => toggleCol("b2")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium whitespace-nowrap transition-colors ${
              hiddenCols.b2
                ? "bg-[#be123c] text-white border-[#be123c]"
                : "border-[var(--border)] bg-[var(--surface)] text-neutral-700 dark:text-neutral-300 hover:bg-[var(--brand-soft)]"
            }`}
          >
            {hiddenCols.b2 ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{hiddenCols.b2 ? "Hiện từ B2" : "Ẩn từ B2 để tự đoán"}</span>
          </button>
          <button
            type="button"
            onClick={() => toggleCol("a2")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium whitespace-nowrap transition-colors ${
              hiddenCols.a2
                ? "bg-[#be123c] text-white border-[#be123c]"
                : "border-[var(--border)] bg-[var(--surface)] text-neutral-700 dark:text-neutral-300 hover:bg-[var(--brand-soft)]"
            }`}
          >
            {hiddenCols.a2 ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{hiddenCols.a2 ? "Hiện từ A1/A2" : "Ẩn từ A1/A2"}</span>
          </button>
          <button
            type="button"
            onClick={() => toggleCol("ex")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium whitespace-nowrap transition-colors ${
              hiddenCols.ex
                ? "bg-[#be123c] text-white border-[#be123c]"
                : "border-[var(--border)] bg-[var(--surface)] text-neutral-700 dark:text-neutral-300 hover:bg-[var(--brand-soft)]"
            }`}
          >
            {hiddenCols.ex ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{hiddenCols.ex ? "Hiện ví dụ" : "Ẩn ví dụ"}</span>
          </button>
          {anyHidden && (
            <button
              type="button"
              onClick={() => {
                setHiddenCols({ a2: false, b2: false, rel: false, ex: false });
                setRevealedCells({});
              }}
              className="text-[#be123c] hover:underline font-medium whitespace-nowrap ml-1"
            >
              Hiện lại tất cả
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 && <p className="text-neutral-400 py-8 text-center">Không tìm thấy từ nào phù hợp.</p>}

      {filtered.map((g) => (
        <section key={g.id} id={g.id} className="mb-10 sm:mb-12 scroll-mt-28 sm:scroll-mt-32">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-xl sm:text-2xl font-bold">
              {g.title} <span className="text-neutral-400 font-medium">· {g.titleVi}</span>
            </h2>
          </div>

          {/* VIEW TRÊN MOBILE (Card List tối ưu trải nghiệm đọc, không cần cuộn ngang màn hình) */}
          <div className="block md:hidden space-y-4">
            {g.sections.map((s, index) => (
              <MobileSectionView
                key={s.title}
                section={s}
                number={index + 1}
                hiddenCols={hiddenCols}
                revealedCells={revealedCells}
                onSelect={(row, col, rowKey) => pick(row, col, rowKey)}
              />
            ))}
          </div>

          {/* VIEW TRÊN DESKTOP & TABLET (Table truyền thống có nút con mắt ở từng Header cột) */}
          <div className="hidden md:block overflow-x-auto rounded-xl border-2 border-neutral-700/80 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-sm">
            <table className="w-full min-w-[700px] border-collapse text-[15px]">
              <thead>
                <tr className="bg-neutral-100 dark:bg-neutral-900 border-b border-neutral-700/80 dark:border-neutral-700">
                  {COLUMN_CONFIG.map((col) => {
                    const isHidden = hiddenCols[col.id];
                    return (
                      <th
                        key={col.id}
                        className={`border border-neutral-700/80 dark:border-neutral-700 px-3 py-2.5 font-bold ${col.width} ${
                          col.id === "b2" ? "text-[#be123c]" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="truncate">{col.label}</span>
                          <button
                            type="button"
                            onClick={() => toggleCol(col.id)}
                            title={isHidden ? `Hiện chữ cột ${col.label}` : `Ẩn chữ cột ${col.label}`}
                            className={`p-1 rounded-md transition-colors cursor-pointer ${
                              isHidden
                                ? "bg-[#be123c] text-white hover:bg-[#a10f33]"
                                : "text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-800"
                            }`}
                          >
                            {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </th>
                    );
                  })}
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

      {/* MODAL / BOTTOM SHEET KHI CLICK CHỌN 1 Ô ĐỂ XEM CHI TIẾT & PHÁT ÂM */}
      {selected && (
        <div className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[420px] z-50 rounded-2xl border-2 border-[#be123c] bg-[var(--surface)] p-4 sm:p-5 shadow-2xl backdrop-blur-md">
          <button
            onClick={() => setSelected(null)}
            aria-label="Đóng"
            className="absolute top-2.5 right-3 h-8 w-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            {COLUMN_LABEL[selected.column]}
          </p>
          <div className="mt-1 flex items-center gap-2 pr-8">
            <h3 className="text-xl font-bold text-[#be123c] leading-tight">{selected.row[selected.column]}</h3>
            <button
              onClick={() => speakGerman(speakable(selected.row[selected.column]))}
              aria-label="Nghe phát âm"
              className="h-8 w-8 shrink-0 rounded-full bg-[#be123c] hover:bg-[#a10f33] transition-colors flex items-center justify-center text-white shadow-sm cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-3 space-y-1.5 text-sm">
            <p className="text-neutral-600 dark:text-neutral-300">
              <span className="font-semibold text-neutral-400">Nghĩa: </span>
              {selected.row.vi}
            </p>
            <p className="text-neutral-600 dark:text-neutral-300">
              <span className="font-semibold text-neutral-400">A1/A2 → B2: </span>
              <span className="line-through text-neutral-400 mr-1">{selected.row.a2}</span>
              <span className="text-neutral-400">→</span> <b className="text-[#be123c] ml-1">{selected.row.b2}</b>
            </p>
            {selected.row.rel && (
              <p className="text-neutral-600 dark:text-neutral-300">
                <span className="font-semibold text-neutral-400">
                  {selected.row.rel.startsWith("↔") ? "Trái nghĩa: " : "Đồng nghĩa: "}
                </span>
                {selected.row.rel}
              </p>
            )}
          </div>
          <button
            onClick={() => speakGerman(selected.row.ex)}
            className="mt-3 w-full rounded-xl border border-[var(--border)] bg-[var(--brand-soft)] p-3 text-left hover:border-[#be123c]/50 transition-colors group cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#be123c]">Beispielsatz</span>
              <Volume2 className="w-3.5 h-3.5 text-[#be123c] group-hover:scale-110 transition-transform" />
            </div>
            <span className="mt-1 block text-sm font-medium text-neutral-800 dark:text-neutral-200">
              {selected.row.ex}
            </span>
          </button>
        </div>
      )}
    </>
  );
}

/** Render Table rows cho Desktop */
function SectionRows({
  section,
  number,
  cell,
}: {
  section: WortSection;
  number: number;
  cell: (row: WortUpgrade, column: Column, className: string, rowKey: string) => React.ReactNode;
}) {
  return (
    <>
      <tr>
        <td colSpan={4} className="border border-neutral-700/80 dark:border-neutral-700 bg-[#be123c]/10 px-3.5 py-2.5">
          <span className="font-bold text-neutral-900 dark:text-neutral-100">
            {number}. {section.title}
          </span>
          <span className="text-neutral-600 dark:text-neutral-400"> · {section.titleVi}</span>
          <span className="ml-2 text-xs text-neutral-500 font-medium">
            {USE_BADGE[section.use]} · {section.rows.length} cặp
          </span>
        </td>
      </tr>
      {section.rows.map((row, rIdx) => {
        const rowKey = `${section.title}_${rIdx}_${row.a2}`;
        return (
          <tr key={rowKey} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/50">
            {cell(row, "a2", "font-semibold text-neutral-800 dark:text-neutral-200", rowKey)}
            {cell(row, "b2", "font-bold text-[#be123c]", rowKey)}
            {cell(row, "rel", "text-neutral-600 dark:text-neutral-400 font-medium", rowKey)}
            {cell(row, "ex", "text-left text-neutral-700 dark:text-neutral-300", rowKey)}
          </tr>
        );
      })}
    </>
  );
}

/** Component chuyên dụng hiển thị Card mượt mà trên điện thoại di động */
function MobileSectionView({
  section,
  number,
  hiddenCols,
  revealedCells,
  onSelect,
}: {
  section: WortSection;
  number: number;
  hiddenCols: Record<Column, boolean>;
  revealedCells: Record<string, boolean>;
  onSelect: (row: WortUpgrade, column: Column, rowKey: string) => void;
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] overflow-hidden bg-[var(--surface)]">
      {/* Tiêu đề nhóm */}
      <div className="bg-[#be123c]/10 px-3.5 py-2.5 border-b border-[var(--border)]">
        <p className="font-bold text-sm text-neutral-900 dark:text-neutral-100">
          {number}. {section.title} <span className="font-normal text-neutral-500">· {section.titleVi}</span>
        </p>
        <span className="text-[11px] text-neutral-500">
          {USE_BADGE[section.use]} · {section.rows.length} cặp từ
        </span>
      </div>

      {/* Danh sách từng cặp từ dạng thẻ */}
      <div className="divide-y divide-[var(--border)]">
        {section.rows.map((row, rIdx) => {
          const rowKey = `m_${section.title}_${rIdx}_${row.a2}`;
          const isA2Hidden = hiddenCols.a2 && !revealedCells[`${rowKey}_a2`];
          const isB2Hidden = hiddenCols.b2 && !revealedCells[`${rowKey}_b2`];
          const isRelHidden = hiddenCols.rel && !revealedCells[`${rowKey}_rel`];
          const isExHidden = hiddenCols.ex && !revealedCells[`${rowKey}_ex`];

          return (
            <div key={rowKey} className="p-3.5 space-y-2">
              {/* Cặp từ A1/A2 -> B2 */}
              <div className="grid grid-cols-2 gap-2">
                {/* A1/A2 Button */}
                <button
                  type="button"
                  onClick={() => onSelect(row, "a2", rowKey)}
                  className="p-2.5 rounded-lg border border-[var(--border)] bg-neutral-50 dark:bg-neutral-900/60 text-left transition-colors active:scale-[0.98]"
                >
                  <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-0.5">
                    A1 / A2
                  </span>
                  {isA2Hidden ? (
                    <span className="inline-flex items-center gap-1 text-xs text-neutral-400">
                      <Eye className="w-3 h-3" /> Xem từ
                    </span>
                  ) : (
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200 text-sm block">
                      {row.a2}
                    </span>
                  )}
                </button>

                {/* B2 Button */}
                <button
                  type="button"
                  onClick={() => onSelect(row, "b2", rowKey)}
                  className="p-2.5 rounded-lg border border-[#be123c]/30 bg-[#be123c]/5 text-left transition-colors active:scale-[0.98]"
                >
                  <span className="block text-[10px] font-bold text-[#be123c] uppercase tracking-wider mb-0.5">
                    Nâng cấp B2
                  </span>
                  {isB2Hidden ? (
                    <span className="inline-flex items-center gap-1 text-xs text-[#be123c]">
                      <Eye className="w-3 h-3" /> Đoán từ B2
                    </span>
                  ) : (
                    <span className="font-bold text-[#be123c] text-sm block">{row.b2}</span>
                  )}
                </button>
              </div>

              {/* Nghĩa tiếng Việt & Đồng/trái nghĩa */}
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs px-1">
                <span className="text-neutral-500 font-medium">{row.vi}</span>
                {row.rel && (
                  <button
                    type="button"
                    onClick={() => onSelect(row, "rel", rowKey)}
                    className="text-neutral-600 dark:text-neutral-400 font-medium hover:underline text-[11px]"
                  >
                    {isRelHidden ? "👁 [Đồng/trái nghĩa]" : row.rel}
                  </button>
                )}
              </div>

              {/* Câu ví dụ Beispielsatz */}
              <button
                type="button"
                onClick={() => onSelect(row, "ex", rowKey)}
                className="w-full text-left p-2.5 rounded-lg border border-[var(--border)] bg-[var(--brand-soft)]/50 active:bg-[var(--brand-soft)] transition-colors"
              >
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#be123c] mb-0.5">
                  <span>Ví dụ B2</span>
                  <Volume2 className="w-3.5 h-3.5" />
                </div>
                {isExHidden ? (
                  <span className="inline-flex items-center gap-1 text-xs text-neutral-400">
                    <Eye className="w-3 h-3" /> Bấm để xem câu ví dụ
                  </span>
                ) : (
                  <p className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed font-medium">
                    {row.ex}
                  </p>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

