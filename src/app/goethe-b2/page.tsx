import Link from "next/link";
import GoetheBank from "@/components/goethe/GoetheBank";
import { bank } from "@/data/goethe";

export const metadata = {
  title: "Goethe B2 · Kho học Đức–Việt | Deutsch Mindmap",
  description: "Tra cứu từ vựng, luyện flashcard và lập luận theo 26 nhóm chủ đề Goethe B2.",
};

export default async function GoethePage({ searchParams }: { searchParams: Promise<{ "chu-de"?: string; muc?: string }> }) {
  const { "chu-de": initialTopic, muc: initialSection } = await searchParams;
  const { counts } = bank;
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      <header className="rounded-3xl bg-[var(--brand)] p-6 text-white sm:p-10">
        <p className="font-medium text-white/70">Deutsch Mindmap</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Kho học Goethe B2</h1>
        <p className="mt-3 max-w-xl text-white/70">Chọn một chủ đề, ôn từ theo ngữ cảnh rồi dùng sơ đồ lập luận để chuẩn bị bài Nói và Viết.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/goethe-b2/lo-trinh" className="rounded-xl border border-white/30 px-4 py-2">Lộ trình và sổ lỗi</Link>
          <Link href="/goethe-b2/de-thi" className="rounded-xl bg-white px-4 py-2 font-semibold text-[var(--foreground)]">Luyện đề 4 kỹ năng</Link>
          <Link href="/goethe-b2/bai-tap" className="rounded-xl border border-white/30 px-4 py-2">Ngữ pháp và bài tập</Link>
          <a href="/goethe-b2/du-lieu/goethe-b2.json" className="rounded-xl border border-white/30 px-4 py-2">Tải dữ liệu JSON</a>
          <a href="/goethe-b2/du-lieu/flashcards.tsv" className="rounded-xl border border-white/30 px-4 py-2">Tải thẻ Anki (TSV)</a>
        </div>
      </header>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[[counts.themes, "Nhóm chủ đề"], [counts.handoffBranches, "Nhánh mindmap bàn giao"], [counts.lexicalEntries, "Mục từ/cụm"], [counts.redemittel, "Redemittel"]].map(([number, label]) => (
          <div key={label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <dt>{label}</dt><dd className="text-2xl font-bold text-[var(--brand)]">{number}</dd>
          </div>
        ))}
      </dl>
      <GoetheBank themes={bank.themes} grammar={bank.grammar} redemittel={bank.redemittel} chains={bank.upgrades.chains} initialTopic={initialTopic} initialSection={initialSection} />
      <footer className="border-t border-[var(--border)] pt-4 text-sm">
        26 nhóm là khung ôn tập của Deutsch Mindmap. Tham khảo{" "}
        <a className="underline" href={bank.official.materials}>tài liệu Goethe-Institut</a> và{" "}
        <a className="underline" href={bank.official.model}>đề mẫu người lớn</a>.
      </footer>
    </div>
  );
}
