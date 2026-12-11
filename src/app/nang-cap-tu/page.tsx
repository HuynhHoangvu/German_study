import { wortGruppen, countRows } from "@/data/wortUpgrade";
import WortUpgradeTable from "@/components/wort-upgrade/WortUpgradeTable";
import Link from "next/link";

export const metadata = {
  title: "A1/A2 → B2 | Deutsch Mindmap",
  description:
    "Nâng cấp từ vựng tiếng Đức từ trình độ A1/A2 lên B2: từ thay thế, đồng/trái nghĩa và câu ví dụ — cho thi Goethe, giao tiếp và viết.",
};

const LEARNING_STEPS = [
  { step: "1", title: "Tuần 1–2: Động từ", text: "Giao tiếp → Suy nghĩ & quan điểm → Cảm xúc. Đây là nhóm dùng nhiều nhất khi nói." },
  { step: "2", title: "Tuần 3: Tính từ", text: "Đánh giá tốt/xấu và mức độ khó — giúp câu trả lời Sprechen bớt lặp 'gut / schlecht'." },
  { step: "3", title: "Tuần 4: Trạng từ & từ nối", text: "Học kỹ nhóm Satzverbindungen: đây là thứ giám khảo chấm điểm mạch văn trong Schreiben." },
  { step: "4", title: "Tuần 5–6: Danh từ", text: "Vấn đề & giải pháp, Xã hội & môi trường — vốn từ cho bài luận và Sprechen Teil 1." },
];

export default function NangCapTuPage() {
  const total = wortGruppen.reduce((sum, g) => sum + countRows(g), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8 sm:py-12">
      <section className="mb-6">
        <span className="inline-block text-xs font-semibold tracking-wide uppercase text-[var(--brand)] bg-[var(--brand-soft)] px-3 py-1 rounded-full mb-4">
          Nâng cấp từ vựng · {total} cặp từ
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          A1/A2 <span className="text-[#be123c]">→ B2</span>
        </h1>
        <p className="mt-3 text-neutral-500 max-w-2xl">
          Thay từ đơn giản bằng từ chính xác hơn — cho thi Goethe B2, giao tiếp hằng ngày và viết. Cột 3:{" "}
          <b>≈</b> đồng nghĩa, <b>↔</b> trái nghĩa với từ B2. <b>Bấm vào bất kỳ ô nào</b> để nghe phát âm và
          xem nghĩa.
        </p>

        <Link href="/goethe-b2/lo-trinh" className="mt-4 mr-2 inline-flex rounded-xl bg-[var(--brand)] px-4 py-2 font-semibold text-white">
          Vào Goethe B2 Master
        </Link>
        <Link href="/goethe-b2" className="mt-4 inline-flex rounded-xl border border-[var(--border)] bg-[var(--brand-soft)] px-4 py-2 font-semibold text-[var(--brand)]">
          Mở kho học Goethe B2 theo chủ đề
        </Link>

        <nav className="mt-4 flex flex-wrap gap-2">
          {wortGruppen.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              className="rounded-full border border-[var(--border)] px-3.5 py-1.5 text-sm font-medium hover:bg-[var(--brand-soft)]"
            >
              {g.title} · {g.titleVi} ({countRows(g)})
            </a>
          ))}
        </nav>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LEARNING_STEPS.map((s) => (
            <div key={s.step} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-xs font-bold text-[#be123c]">BƯỚC {s.step}</p>
              <p className="mt-1 font-semibold">{s.title}</p>
              <p className="mt-1 text-sm text-neutral-500">{s.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-neutral-400">
          Mẹo: mỗi ngày học 10–15 cặp, đọc to câu ví dụ, rồi tự đặt 1 câu mới với từ B2 về cuộc sống của bạn.
        </p>
      </section>

      <div id="bang-nang-cap" className="scroll-mt-24">
        <WortUpgradeTable gruppen={wortGruppen} />
      </div>
    </div>
  );
}
