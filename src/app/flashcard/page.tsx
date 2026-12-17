import FlashcardStudy from "@/components/goethe/FlashcardStudy";

export const metadata = { title: "Flashcard | German Study" };

export default async function FlashcardPage({ searchParams }: { searchParams: Promise<{ "chu-de"?: string }> }) {
  const { "chu-de": topic } = await searchParams;
  return <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
    <h1 className="mb-6 text-3xl font-bold tracking-tight">Flashcard</h1>
    <FlashcardStudy initial={topic} />
  </div>;
}
