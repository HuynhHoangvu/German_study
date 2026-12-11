import Link from "next/link";
import { notFound } from "next/navigation";
import ExamPractice from "@/components/goethe/ExamPractice";
import { createCandidate } from "@/data/goethe/candidate";
import { bank } from "@/data/goethe";

export function generateStaticParams() {
  return bank.exams.map((paper) => ({ id: paper.id }));
}

export default async function GoetheExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const paper = bank.exams.find((item) => item.id === id);
  if (!paper) notFound();
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <Link href="/goethe-b2/de-thi" className="underline">Ngân hàng đề</Link>
        <p className="mt-5 font-semibold text-[var(--brand)]">{id === "m01" ? "M01 · Bộ đề bàn giao" : "Modelltest " + id.split("-").at(-1)} · Đề tự biên soạn</p>
        <h1 lang="de" className="mt-1 text-3xl font-bold sm:text-4xl">{paper.title}</h1>
        <p className="mt-3">Đọc và Nghe quy đổi theo bảng Goethe. Viết và Nói có tiêu chí rà soát và lưu điểm chấm tay.</p>
      </header>
      <ExamPractice paper={createCandidate(paper)} />
    </div>
  );
}
