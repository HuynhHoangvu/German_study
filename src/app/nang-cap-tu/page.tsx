import { wortGruppen, countRows } from "@/data/wortUpgrade";
import WortUpgradeTable from "@/components/wort-upgrade/WortUpgradeTable";

export const metadata = {
  title: "A1/A2 → B2 | Deutsch Mindmap",
  description:
    "Nâng cấp từ vựng tiếng Đức từ trình độ A1/A2 lên B2: từ thay thế, đồng/trái nghĩa và câu ví dụ — cho thi Goethe, giao tiếp và viết.",
};

export default function NangCapTuPage() {
  const total = wortGruppen.reduce((sum, g) => sum + countRows(g), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8 sm:py-12">
      <section className="mb-6">
        <span className="inline-block text-xs font-semibold tracking-wide uppercase text-[var(--brand)] bg-[var(--brand-soft)] px-3 py-1 rounded-full mb-4">
          Nâng cấp từ vựng · {total} cặp từ
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          A1/A2 <span className="text-neutral-500">→ B2</span>
        </h1>
        <p className="mt-3 text-neutral-500">Bấm vào ô để nghe và xem nghĩa.</p>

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

      </section>

      <div id="bang-nang-cap" className="scroll-mt-24">
        <WortUpgradeTable gruppen={wortGruppen} />
      </div>
    </div>
  );
}
