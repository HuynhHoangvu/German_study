import FlashcardStudy from "@/components/goethe/FlashcardStudy";
import { bank } from "@/data/goethe";

export const metadata = { title: "Flashcard | German Study" };

export default async function FlashcardPage({ searchParams }: { searchParams: Promise<{ "chu-de"?: string }> }) {
  const { "chu-de": topic } = await searchParams;
  const decks = bank.themes.map((theme) => ({
    id: theme.id, vi: theme.vi, de: theme.de,
    entries: theme.entries.map((entry) => ({
      id: entry.id, de: entry.de, vi: entry.vi, grammar: entry.grammar, examples: entry.examples?.slice(0, 1),
    })),
  }));
  return <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
    <h1 className="text-3xl font-bold tracking-tight">Flashcard</h1>
    <p className="mt-2 mb-6 text-neutral-500">Lật thẻ, nghe, gõ tiếng Đức, rồi chấm Quên, Khó, Nhớ hoặc Dễ. App tự hẹn ngày ôn lại.</p>
    <FlashcardStudy decks={decks} initial={topic} />
  </div>;
}
