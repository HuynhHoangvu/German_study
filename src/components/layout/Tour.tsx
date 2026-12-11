"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

const storageKey = "german-study:tour:v1";
export const openTourEvent = "german-study:open-tour";

type Step = { target?: string; title: string; text: string; cta?: { label: string; href: string } };

const steps: Step[] = [
  { title: "Chào mừng đến German Study", text: "Web giúp bạn ôn thi Goethe-Zertifikat B2. Hướng dẫn này mất khoảng 1 phút và có thể mở lại bất cứ lúc nào." },
  { target: "nav-home", title: "Hôm nay", text: "Mỗi lúc chỉ có một việc: bấm nút lớn để làm, xong thì sang bước tiếp. Mỗi chủ đề có 6 bước, học lần lượt." },
  { target: "nav-vocab", title: "Từ vựng", text: "Hai phần: mindmap theo chủ đề (bấm vào từng nhánh để xem nghĩa, ví dụ và nghe phát âm) và bảng nâng cấp từ A2 → B2." },
  { target: "nav-grammar", title: "Ngữ pháp", text: "Các điểm ngữ pháp B2 và bài tập. Làm sai sẽ được ghi vào sổ lỗi để ôn lại." },
  { target: "nav-exam", title: "Luyện thi", text: "Đề thi đủ 4 kỹ năng: Lesen (Đọc), Hören (Nghe), Schreiben (Viết), Sprechen (Nói). Có bấm giờ, audio và chấm điểm." },
  { target: "nav-progress", title: "Tiến độ", text: "Lộ trình theo ngày thi, thẻ ôn ngắt quãng, sổ lỗi. Mọi tiến độ lưu ngay trên trình duyệt của bạn, đổi máy sẽ mất." },
  { title: "Dùng bảng A2 → B2", text: "Bấm vào một ô để nghe phát âm và xem nghĩa. Bấm lại ô đó, bấm ra ngoài hoặc nhấn Esc để ẩn khung. Trong khung có nút tô dạ quang để đánh dấu từ cần nhớ." },
  { title: "Sẵn sàng", text: "Bắt đầu bằng việc tạo lộ trình: chọn ngày thi và số phút học mỗi ngày. Gặp thuật ngữ lạ thì xem trang Hướng dẫn và thuật ngữ.", cta: { label: "Tạo lộ trình", href: "/goethe-b2/lo-trinh" } },
];

function findVisible(selector: string) {
  return Array.from(document.querySelectorAll(`[data-tour="${selector}"]`)).find((el) => el.getClientRects().length > 0);
}

export default function Tour() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const next = useRef<HTMLButtonElement>(null);
  const step = steps[index];

  const close = useCallback(() => {
    try { window.localStorage.setItem(storageKey, "done"); } catch {}
    setOpen(false);
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try { if (!window.localStorage.getItem(storageKey)) setOpen(true); } catch {}
    });
    const reopen = () => { setIndex(0); setOpen(true); };
    window.addEventListener(openTourEvent, reopen);
    return () => { cancelAnimationFrame(frame); window.removeEventListener(openTourEvent, reopen); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const measure = () => setRect(step.target ? findVisible(step.target)?.getBoundingClientRect() ?? null : null);
    const frame = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", measure); window.removeEventListener("keydown", onKey); };
  }, [open, step, close]);

  useEffect(() => { if (open) next.current?.focus(); }, [open, index]);

  if (!open) return null;
  const last = index === steps.length - 1;
  const wide = typeof window !== "undefined" && window.innerWidth >= 768;
  const cardStyle = rect && wide
    ? { left: rect.right + 20, top: Math.max(16, Math.min(rect.top - 8, window.innerHeight - 260)) }
    : undefined;
  const cardClass = cardStyle
    ? "fixed w-80"
    : rect
      ? "fixed inset-x-4 bottom-24"
      : "fixed left-1/2 top-1/2 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2";

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Hướng dẫn sử dụng">
      {rect ? (
        <div
          aria-hidden
          className="pointer-events-none fixed rounded-xl shadow-[0_0_0_9999px_rgba(0,0,0,0.55)] ring-2 ring-white transition-all duration-300 motion-reduce:transition-none"
          style={{ left: rect.left - 6, top: rect.top - 6, width: rect.width + 12, height: rect.height + 12 }}
        />
      ) : (
        <div aria-hidden className="fixed inset-0 bg-black/55" />
      )}
      <div className={cardClass + " rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl"} style={cardStyle}>
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Bước {index + 1} / {steps.length}</p>
        <h2 className="mt-1 text-lg font-bold">{step.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{step.text}</p>
        <div className="mt-3 flex gap-1" aria-hidden>
          {steps.map((_, dot) => <span key={dot} className={"h-1.5 flex-1 rounded-full " + (dot <= index ? "bg-[var(--foreground)]" : "bg-[var(--border)]")} />)}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" onClick={close} className="mr-auto text-sm text-neutral-500 hover:underline">Bỏ qua</button>
          {index > 0 && <button type="button" onClick={() => setIndex(index - 1)} className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm">Quay lại</button>}
          {last && step.cta && <Link href={step.cta.href} onClick={close} className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm">{step.cta.label}</Link>}
          <button ref={next} type="button" onClick={() => (last ? close() : setIndex(index + 1))} className="rounded-lg bg-[var(--brand)] px-4 py-1.5 text-sm font-semibold text-white">
            {last ? "Xong" : "Tiếp"}
          </button>
        </div>
        {last && <Link href="/huong-dan" onClick={close} className="mt-3 block text-sm underline">Hướng dẫn và thuật ngữ</Link>}
      </div>
    </div>
  );
}
