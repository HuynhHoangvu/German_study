import MasterDashboard from "@/components/goethe/MasterDashboard";
import { handoff } from "@/data/goethe/handoff";

export const metadata = { title: "Lộ trình · Goethe B2 Master" };

export default function StudyPlanPage() {
  const resourceLabels = { article_and_plural: "Mạo từ & số nhiều", preposition_and_case: "Giới từ & cách", argument_90s: "Lập luận 90 giây", gap: "Điền ngữ pháp" };
  const resourceEntries = handoff.exercises.map((item) => {
    const name = handoff.topics.find((topic) => topic.id === item.topic_id)?.vi;
    const label = resourceLabels[item.type as keyof typeof resourceLabels];
    return [item.id, { topic: item.topic_id, label: name ? label + " · " + name : label }];
  });
  const grammarEntries = handoff.grammar.map((item) => [item.id, { topic: null, label: item.vi }]);
  return <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
    <MasterDashboard plans={handoff.plans} topics={handoff.topics} placementResources={Object.fromEntries([...resourceEntries, ...grammarEntries])} />
  </div>;
}
