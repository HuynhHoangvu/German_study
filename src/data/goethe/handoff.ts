import type { GoetheExam, ObjectivePart } from "./exam";
import candidate from "./handoff-v1/exam/candidate.json";
import key from "./handoff-v1/exam/answer_key.json";
import listening from "./handoff-v1/exam/listening_scripts.json";
import scoring from "./handoff-v1/exam/scoring.json";
import topics from "./handoff-v1/data/topics.json";
import subtopics from "./handoff-v1/data/subtopics.json";
import mindmapNodes from "./handoff-v1/data/mindmap_nodes.json";
import mindmapEdges from "./handoff-v1/data/mindmap_edges.json";
import lexicon from "./handoff-v1/data/lexicon.json";
import grammar from "./handoff-v1/data/grammar.json";
import exercises from "./handoff-v1/data/exercises.json";
import plans from "./handoff-v1/data/study_plans.json";
import redemittel from "./handoff-v1/data/redemittel.json";
import upgrades from "./handoff-v1/data/upgrade_a2_b2.json";
import upgradeSite from "./handoff-v1/data/upgrade_site.json";
import sources from "./handoff-v1/sources.json";
import inventory from "./handoff-v1/inventory.json";
import type { Topic, VocabNode } from "@/types/topic";

type Option = { id: string; de: string };
type ImportedPart = {
  part: number;
  instruction_de: string;
  example?: { prompt_de: string; option_id?: string; example_sentence_de?: string };
  options?: Option[];
  stimuli?: { id: string; title_de?: string; text_de: string }[];
  items: { id: string; prompt_de: string; options?: Option[] }[];
  segment_ids?: string[];
};

const answerById = new Map(key.items.map((entry) => [entry.item_id, entry]));
const audioById = new Map(listening.segments.map((segment) => [segment.id, segment]));
type GradeModule = "lesen" | "hoeren";
const productiveGuide = key.productive_guidance;
const sampleFor = new Map(productiveGuide.schreiben.map((task) => [task.id, task]));

function convertPart(part: ImportedPart, module: GradeModule): ObjectivePart {
  const segments = (part.segment_ids ?? []).map((id) => {
    const segment = audioById.get(id);
    if (!segment) throw new Error("Unknown listening segment: " + id);
    return segment;
  });
  const texts = segments.length ? segments.map((segment) => segment.text_de) : (part.stimuli ?? []).map(
    (item) => item.title_de ? item.title_de + "\n" + item.text_de : item.text_de
  );
  return {
    title: (module === "lesen" ? "Lesen" : "Hören") + " Teil " + part.part,
    instruction: part.instruction_de,
    example: part.example ? part.example.prompt_de + " · " + (part.example.example_sentence_de ?? part.example.option_id?.toUpperCase()) : undefined,
    texts,
    labels: part.options?.map((option) => option.id + " · " + option.de) ?? [],
    plays: segments[0]?.plays,
    audioSchedule: segments.map((segment) => ({
      previewSeconds: segment.preview_seconds, afterSeconds: segment.after_seconds, betweenPlaysSeconds: segment.between_plays_seconds,
    })),
    questions: part.items.map((item) => {
      const options = item.options ?? part.options ?? [];
      const solution = answerById.get(item.id);
      const answer = options.findIndex((option) => option.id === solution?.correct_option_id);
      if (!solution || answer < 0) throw new Error("Invalid solution: " + item.id);
      return {
        id: item.id, prompt: item.prompt_de, answer, evidence: solution.evidence_de,
        options: item.options?.map((option) => option.de), optionIds: options.map((option) => option.id),
      };
    }),
  };
}

const oral = candidate.modules.sprechen;
export const importedExam: GoetheExam = {
  id: candidate.id.toLowerCase(),
  title: candidate.title_de,
  themes: ["konsum", "umwelt", "arbeit", "bildung", "verkehr", "wohnen", "ehrenamt", "technologie"],
  source: "original",
  lesen: candidate.modules.lesen.parts.map((part) => convertPart(part, "lesen")),
  hoeren: candidate.modules.hoeren.parts.map((part) => convertPart(part, "hoeren")),
  schreiben: candidate.modules.schreiben.tasks.map((task) => ({
    title: "Schreiben Teil " + task.part,
    minutes: task.minutes, words: task.target_words, prompt: task.prompt_de, points: task.points_de,
    hints: sampleFor.get(task.id)?.guide_vi ?? [], sample: sampleFor.get(task.id)?.sample_de,
  })),
  sprechen: [
    {
      title: "Sprechen Teil 1 · Rollenkarten", minutes: oral.presentation_minutes_each,
      prompt: "Wählen Sie auf Ihrer Rollenkarte ein Thema. Halten Sie Ihren Vortrag und sprechen Sie anschließend mit Ihrer Partnerin oder Ihrem Partner darüber.",
      points: ["Wählen Sie pro Person ein Thema und bearbeiten Sie die Leitpunkte auf der entsprechenden Karte."],
      roleCards: oral.role_cards.map((card) => ({
        role: card.role,
        options: card.options.map((option) => ({ id: option.id, title: option.title_de, points: option.points_de })),
      })),
      hints: ["Gliedern, bewerten und auf Rückfragen eingehen."],
      sample: oral.role_cards.flatMap((card) => card.options.map((option) => {
        const guidance = productiveGuide.sprechen[option.id as keyof typeof productiveGuide.sprechen];
        return guidance && "follow_up_de" in guidance ? option.title_de + " · " + guidance.follow_up_de : "";
      })).filter(Boolean).join("\n"),
    },
    {
      title: "Sprechen Teil 2 · Diskussion", minutes: oral.discussion_minutes_pair,
      prompt: oral.discussion.prompt_de, points: oral.discussion.cues_de,
      hints: productiveGuide.sprechen.discussion.guide_vi,
      sample: productiveGuide.sprechen.discussion.sample_turns_de.join("\n"),
    },
  ],
};

export const handoff = {
  version: "1.0.0", topics, subtopics, mindmapNodes, mindmapEdges, lexicon, grammar, exercises,
  plans, redemittel, upgrades, upgradeSite, scoring, sources, inventory,
};

export const handoffTopicIds = (id: string): string[] =>
  id === "gesundheit" ? [id, "krankenpflege", "koerper", "notfall"] : [id];

const childIdsByNode = new Map<string, string[]>();
for (const edge of mindmapEdges) {
  if (edge.relation !== "contains") continue;
  const current = childIdsByNode.get(edge.from_id) ?? [];
  current.push(edge.to_id);
  childIdsByNode.set(edge.from_id, current);
}
const nodeById = new Map(mindmapNodes.map((node) => [node.id, node]));

function buildNode(id: string): VocabNode {
  const node = nodeById.get(id);
  if (!node) throw new Error("Unknown mindmap node: " + id);
  return {
    id, label: node.de, meaning: node.vi ?? undefined,
    definition: node.definition_de ?? undefined, synonyms: node.related_de,
    note: node.note_original ?? undefined,
    examples: (node.examples as { de: string; vi: string | null }[]).map((example) => ({ de: example.de, vi: example.vi ?? "" })),
    children: childIdsByNode.get(id)?.map(buildNode),
  };
}

export function handoffMindmap(id: string): Topic | undefined {
  const topic = topics.find((item) => item.id === id);
  if (!topic) return;
  return {
    slug: topic.id, title: topic.de, titleVi: topic.vi, description: topic.description_de,
    color: "#2563eb", level: "B2", root: buildNode(topic.root_node_id),
  };
}

export function relatedHandoffTopics(id: string) {
  const topic = topics.find((item) => item.id === id);
  return topic ? mindmapEdges.filter((edge) => edge.from_id === topic.root_node_id && edge.relation === "related_topic")
    .flatMap((edge) => topics.filter((other) => other.root_node_id === edge.to_id)) : [];
}
