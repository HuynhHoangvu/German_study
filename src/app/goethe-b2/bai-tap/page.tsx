import Link from "next/link";
import HandoffExercises from "@/components/goethe/HandoffExercises";
import { handoff } from "@/data/goethe/handoff";

export const metadata = { title: "Ngữ pháp và bài tập · Goethe B2 Master" };

export default async function ExercisesPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  const initial = topic === "grammar" || handoff.topics.some((item) => item.id === topic) ? topic : undefined;
  return <div className="mx-auto max-w-4xl space-y-4 px-4 py-8">
    <Link className="underline" href="/goethe-b2">Kho kiến thức</Link>
    <h1 className="text-3xl font-bold">Ngữ pháp và bài tập</h1>
    <p className="text-neutral-500">Chọn chủ đề rồi làm lần lượt từng câu.</p>
    <HandoffExercises exercises={handoff.exercises} grammar={handoff.grammar} topics={handoff.topics} initial={initial} />
  </div>;
}
