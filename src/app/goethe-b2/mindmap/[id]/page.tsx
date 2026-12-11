import Link from "next/link";
import { notFound } from "next/navigation";
import MindMap from "@/components/mindmap/MindMap";
import { handoff, handoffMindmap, relatedHandoffTopics } from "@/data/goethe/handoff";

export function generateStaticParams() {
  return handoff.topics.map((topic) => ({ id: topic.id }));
}

export default async function HandoffMapPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const topic = handoffMindmap(id);
  if (!topic) notFound();
  const related = relatedHandoffTopics(id);
  const branches = handoff.subtopics.filter((branch) => branch.topic_id === id);
  return <div className="mx-auto max-w-6xl space-y-5 px-4 py-7">
    <Link href="/goethe-b2" className="underline">Kho kiến thức</Link>
    <h1 className="text-3xl font-bold">{topic.titleVi} · <span lang="de">{topic.title}</span></h1>
    <MindMap key={topic.slug} topic={topic} />
    <details className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <summary className="cursor-pointer font-semibold">Danh sách {branches.length} nhánh</summary>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {branches.map((branch) => <li key={branch.id}><b lang="de">{branch.de}</b>{branch.vi && " · " + branch.vi}</li>)}
      </ul>
    </details>
    {related.length > 0 && <section><h2 className="font-bold">Chủ đề liên quan</h2>
      <ul className="mt-3 flex flex-wrap gap-3">{related.map((item) => <li key={item.id}>
        <Link href={"/goethe-b2/mindmap/" + item.id} className="underline">{item.vi}</Link>
      </li>)}</ul>
    </section>}
  </div>;
}
