import WordLibrary from "@/components/goethe/WordLibrary";

export const metadata = { title: "Kho từ vựng | German Study" };

export default function VocabularyPage() {
  return <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
    <h1 className="text-3xl font-bold tracking-tight">Kho từ vựng</h1>
    <p className="mt-2 mb-6 text-neutral-500">Tìm mọi từ bằng tiếng Đức hoặc tiếng Việt, lọc theo chủ đề, loại từ và mức nhớ.</p>
    <WordLibrary />
  </div>;
}
