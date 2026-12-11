"use client";

import Link from "next/link";
import { useMemo } from "react";
import { themaTopics } from "@/data/topics";
import type { VocabNode } from "@/types/topic";
import { day, useGoetheProgress, wordState, type Skill } from "@/lib/goetheProgress";

const skills: [Skill, string][] = [["lesen", "Lesen"], ["hoeren", "Hören"], ["schreiben", "Schreiben"], ["sprechen", "Sprechen"]];
const leafIds = (node: VocabNode): string[] => node.children?.length ? node.children.flatMap(leafIds) : node.meaning ? [node.id] : [];

export default function ProgressOverview() {
  const { reviews, errors, results, attempts, activity } = useGoetheProgress();
  const today = day();
  const rows = useMemo(() => themaTopics.map((topic) => ({ topic, total: leafIds(topic.root).length })), []);
  const state = (id: string) => wordState(reviews[id]);
  const learning = Object.values(reviews).filter((review) => wordState(review) === "learning").length;
  const known = Object.values(reviews).filter((review) => wordState(review) === "known").length;
  const due = Object.values(reviews).filter((review) => review.due <= today).length;
  const openErrors = Object.values(errors).filter((error) => !error.fixed).length;
  const exams = Object.values(attempts ?? {}).filter((attempt) => attempt.submitted).length;
  const recent = Array.from({ length: 7 }, (_, offset) => day(-offset)).map((date) => [date, activity[date] ?? 0] as const);

  return <section className="mb-12 space-y-8" aria-label="Tổng quan tiến độ">
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Tiến độ</h1>
      <p className="mt-2 text-neutral-500">Tất cả số liệu lấy từ dữ liệu học của trình duyệt này. Đổi máy hoặc xoá dữ liệu trình duyệt sẽ mất, nên hãy sao lưu ở <Link className="underline" href="/hanh-trinh">Hành trình</Link>.</p>
    </div>
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {[["Đang nhớ", learning], ["Đã thuộc", known], ["Đến hạn ôn", due], ["Lỗi chưa sửa", openErrors], ["Đề đã nộp", exams]].map(([label, value]) =>
        <li key={label} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3"><span className="block text-2xl font-bold">{value}</span><span className="text-sm text-neutral-500">{label}</span></li>)}
    </ul>

    <div>
      <h2 className="mb-3 text-xl font-bold">Theo chủ đề</h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {rows.map(({ topic, total }) => {
          const ids = leafIds(topic.root);
          const done = ids.filter((id) => state(topic.slug + ":" + id) === "known").length;
          const doing = ids.filter((id) => state(topic.slug + ":" + id) === "learning").length;
          const pct = total ? Math.round((done / total) * 100) : 0;
          return <li key={topic.slug}>
            <Link href={"/topics/" + topic.slug} className="block rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 hover:bg-[var(--brand-soft)]">
              <span className="flex justify-between gap-2"><span className="font-semibold">{topic.titleVi}</span><span className="text-sm text-neutral-500">{done}/{total}</span></span>
              <span className="block text-sm text-neutral-500">{topic.title} · đang nhớ {doing}</span>
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[var(--brand-soft)]"><span className="block h-full bg-[var(--ok)]" style={{ width: pct + "%" }} /></span>
            </Link>
          </li>;
        })}
      </ul>
    </div>

    <div>
      <h2 className="mb-3 text-xl font-bold">Theo kỹ năng</h2>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {skills.map(([id, label]) => {
          const list = results.filter((result) => result.skill === id);
          const last = list[list.length - 1];
          return <li key={id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <span className="block font-semibold">{label}</span>
            <span className="text-sm text-neutral-500">{last ? last.points + "/" + last.total + " (lần gần nhất, " + list.length + " lần)" : "Chưa có kết quả"}</span>
          </li>;
        })}
      </ul>
      <p className="mt-2 text-sm text-neutral-500">Chỉ hiện điểm khi bạn đã làm bài. Schreiben và Sprechen là tự đánh giá, không phải điểm chấm chính thức.</p>
    </div>

    <div>
      <h2 className="mb-3 text-xl font-bold">7 ngày gần nhất</h2>
      <ul className="flex gap-1.5" aria-label="Hoạt động theo ngày">
        {recent.map(([date, xp]) => <li key={date} className="flex-1 text-center">
          <span className={"block h-10 rounded-lg " + (xp ? "bg-[var(--ok)]" : "bg-[var(--brand-soft)]")} title={xp + " điểm"} />
          <span className="text-xs text-neutral-500">{date.slice(8)}/{date.slice(5, 7)}</span>
        </li>)}
      </ul>
    </div>

    <div className="flex flex-wrap gap-3">
      <Link href="/goethe-b2/lo-trinh" className="min-h-11 rounded-xl border border-[var(--border)] px-4 py-2.5 font-semibold">Lộ trình và sổ lỗi</Link>
      <Link href="/hanh-trinh" className="min-h-11 rounded-xl border border-[var(--border)] px-4 py-2.5 font-semibold">Sao lưu và khôi phục</Link>
    </div>
  </section>;
}
