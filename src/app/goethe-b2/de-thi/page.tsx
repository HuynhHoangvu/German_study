import Link from "next/link";
import { bank } from "@/data/goethe";

export const metadata = { title: "Ngân hàng đề · Goethe B2 Master" };

export default function ExamBankPage() {
  return <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
    <header>
      <Link className="underline" href="/goethe-b2/lo-trinh">Lộ trình</Link>
      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Ngân hàng đề mô phỏng Goethe B2</h1>
      <p className="mt-2">Đề tự biên soạn theo dạng Goethe B2 Erwachsene. Mỗi bộ có Đọc, Nghe, Viết và Nói.</p>
    </header>
    <ul className="grid gap-4 sm:grid-cols-2">
      {bank.exams.map((paper) => <li key={paper.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="font-semibold text-[var(--brand)]">{paper.id === "m01" ? "M01 · Bộ đề bàn giao" : "Modelltest " + paper.id.split("-").at(-1)}</p>
        <h2 lang="de" className="mt-1 text-xl font-bold">{paper.title}</h2>
        <p className="mt-2 text-sm">30 câu Lesen · 30 câu Hören · 2 bài Viết · 2 bài Nói</p>
        <Link className="mt-4 inline-block rounded-xl bg-[var(--brand)] px-4 py-2 font-semibold text-white" href={"/goethe-b2/de-thi/" + paper.id}>Mở đề</Link>
      </li>)}
    </ul>
    <a className="underline" href={bank.official.model}>Đề mẫu gốc của Goethe-Institut</a>
  </div>;
}
