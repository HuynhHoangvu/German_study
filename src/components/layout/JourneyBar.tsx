"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import { completeStep, useJourney } from "@/lib/journey";

export default function JourneyBar() {
  const pathname = usePathname();
  const { unit, index, step } = useJourney();
  if (!unit || !step || pathname === "/" || pathname === "/hanh-trinh") return null;
  return (
    <div className="z-20 flex items-center gap-3 md:sticky md:top-0 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 py-2 text-sm backdrop-blur">
      <Link href="/hanh-trinh" className="min-w-0 truncate font-semibold">
        {unit.title} · {index + 1}/{unit.steps.length}
      </Link>
      <Link href={step.href} className="min-w-0 flex-1 truncate text-neutral-500 hover:underline">{step.label}</Link>
      <button
        type="button"
        onClick={() => completeStep(unit, index)}
        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--brand)] px-3 py-1 font-semibold text-white"
      >
        <Check size={14} aria-hidden />
        Xong
      </button>
    </div>
  );
}
