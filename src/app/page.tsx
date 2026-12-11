"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { openTourEvent } from "@/components/layout/Tour";
import { completeStep, useJourney } from "@/lib/journey";
import { day, useGoetheProgress } from "@/lib/goetheProgress";

export default function Home() {
  const { unit, index, step } = useJourney();
  const { reviews, errors } = useGoetheProgress();
  const today = day();
  const dueCards = Object.values(reviews).filter((review) => review.due <= today).length;
  const dueErrors = Object.values(errors).filter((error) => error.due <= today && !error.fixed).length;
  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-16">
      <p className="text-sm text-neutral-500">Goethe B2</p>
      {unit && step ? (
        <section className="mt-1">
          <h1 className="text-3xl font-bold tracking-tight">{unit.title}</h1>
          <p className="text-neutral-500">{unit.vi}</p>

          <ol className="mt-8 flex gap-2" aria-label="Các bước">
            {unit.steps.map((item, number) => (
              <li key={item.label} className="flex-1">
                <div className={"h-1.5 rounded-full " + (number <= index ? "bg-[var(--foreground)]" : "bg-[var(--border)]")} />
                <p className={"mt-2 text-xs " + (number === index ? "font-semibold" : "text-neutral-500")}>{item.label}</p>
              </li>
            ))}
          </ol>

          <Link href={step.href} className="mt-8 flex items-center justify-between rounded-2xl bg-[var(--brand)] px-6 py-5 text-white">
            <span>
              <span className="block text-xs opacity-70">Bước {index + 1}/{unit.steps.length}</span>
              <span className="block text-xl font-bold">{step.label}</span>
            </span>
            <ArrowRight aria-hidden />
          </Link>
          <button type="button" onClick={() => completeStep(unit, index)} className="mt-3 inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:underline">
            <Check size={16} aria-hidden />
            Đã làm xong bước này
          </button>
        </section>
      ) : (
        <section className="mt-1">
          <h1 className="text-3xl font-bold tracking-tight">Hoàn thành</h1>
          <p className="mt-2 text-neutral-500">Bạn đã đi hết lộ trình. Vào Chủ đề để học lại.</p>
        </section>
      )}

      {(dueCards > 0 || dueErrors > 0) && <p className="mt-8 text-sm text-neutral-500">
        Cần ôn hôm nay:{" "}
        {dueCards > 0 && <Link href="/goethe-b2?muc=cards" className="underline">{dueCards} thẻ</Link>}
        {dueCards > 0 && dueErrors > 0 && " · "}
        {dueErrors > 0 && <Link href="/goethe-b2/lo-trinh#so-loi" className="underline">{dueErrors} lỗi sai</Link>}
      </p>}

      <div className="mt-12 flex flex-wrap gap-5 text-sm">
        <Link href="/hanh-trinh" className="underline">Đổi chủ đề</Link>
        <button type="button" onClick={() => window.dispatchEvent(new Event(openTourEvent))} className="underline">Hướng dẫn</button>
        <Link href="/huong-dan" className="underline">Thuật ngữ</Link>
      </div>
    </div>
  );
}
