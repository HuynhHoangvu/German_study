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
    <p>Ôn 12 điểm ngữ pháp và làm 90 bài tập theo chủ đề. Câu điền có đáp án đối chiếu; câu luyện lập luận có tiêu chí tự rà soát.</p>
    <HandoffExercises exercises={handoff.exercises} grammar={handoff.grammar} topics={handoff.topics} initial={initial} />
  </div>;
}
