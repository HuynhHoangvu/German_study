"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CircleHelp, BookOpen, ChartColumn, GraduationCap, SpellCheck } from "lucide-react";
import { openTourEvent } from "@/components/layout/Tour";
import { topics, countNodes } from "@/data/topics";
import { getOverallStats } from "@/lib/progress";
import { day, daysUntil, useGoetheProgress } from "@/lib/goetheProgress";

const sections = [
  { title: "Từ vựng", text: "Mindmap chủ đề, 566 cặp A2 → B2.", href: "/chu-de", icon: BookOpen },
  { title: "Ngữ pháp", text: "Điểm ngữ pháp B2 và bài tập.", href: "/goethe-b2/bai-tap", icon: SpellCheck },
  { title: "Luyện thi", text: "Đề 4 kỹ năng, Sprachcoach.", href: "/goethe-b2/de-thi", icon: GraduationCap },
  { title: "Tiến độ", text: "Lộ trình, thẻ đến hạn, sổ lỗi.", href: "/goethe-b2/lo-trinh", icon: ChartColumn },
];

const tile = "rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4";

export default function Home() {
  const { plan, reviews, errors, tasks, results } = useGoetheProgress();
  const today = day();
  const dueCards = Object.values(reviews).filter((review) => review.due <= today).length;
  const dueErrors = Object.values(errors).filter((error) => error.due <= today).length;
  const doneToday = (tasks[today] ?? []).length;
  const [topicStats, setTopicStats] = useState<ReturnType<typeof getOverallStats> | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setTopicStats(getOverallStats(topics, countNodes)));
    return () => cancelAnimationFrame(frame);
  }, []);
  const lastResult = results.at(-1);
  const stats = [
    { label: "Từ đã học", value: topicStats ? topicStats.overallPercent + "%" : "-" },
    { label: "Thẻ đến hạn", value: String(dueCards) },
    { label: "Lỗi cần ôn", value: String(dueErrors) },
    { label: "Làm hôm nay", value: String(doneToday) + " việc" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="text-sm text-neutral-500">Goethe-Zertifikat B2</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight">Hôm nay học gì?</h1>

      <section className={tile + " mt-6 flex flex-wrap items-center justify-between gap-4"}>
        {plan ? (
          <div>
            <p className="font-semibold">Còn {daysUntil(plan.target)} ngày đến kỳ thi</p>
            <p className="text-sm text-neutral-500">{plan.minutes} phút mỗi ngày</p>
          </div>
        ) : (
          <div>
            <p className="font-semibold">Chưa có lộ trình</p>
            <p className="text-sm text-neutral-500">Chọn ngày thi để có nhiệm vụ mỗi ngày.</p>
          </div>
        )}
        <Link href="/goethe-b2/lo-trinh" className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white">
          {plan ? "Tiếp tục học" : "Tạo lộ trình"}
          <ArrowRight size={16} aria-hidden />
        </Link>
      </section>

      <section aria-label="Số liệu" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((item) => (
          <div key={item.label} className={tile}>
            <p className="text-2xl font-bold tabular-nums">{item.value}</p>
            <p className="text-xs text-neutral-500">{item.label}</p>
          </div>
        ))}
      </section>

      {lastResult && (
        <p className="mt-4 text-sm text-neutral-500">
          Kết quả gần nhất: {lastResult.skill} {lastResult.points}/{lastResult.total}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-4 text-sm">
        <button type="button" onClick={() => window.dispatchEvent(new Event(openTourEvent))} className="inline-flex items-center gap-1.5 underline">
          <CircleHelp size={16} aria-hidden />
          Xem hướng dẫn sử dụng
        </button>
        <Link href="/huong-dan" className="underline">Thuật ngữ</Link>
      </div>

      <section aria-label="Các mục" className="mt-8 grid gap-3 sm:grid-cols-2">
        {sections.map((section) => (
          <Link key={section.href} href={section.href} className={tile + " flex items-start gap-3 transition-colors hover:bg-[var(--brand-soft)]"}>
            <section.icon size={22} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden />
            <span>
              <span className="block font-semibold">{section.title}</span>
              <span className="text-sm text-neutral-500">{section.text}</span>
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
