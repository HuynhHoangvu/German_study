import { expansionEntries, expansionRedemittel } from "./expansion";
import writtenExamples from "./examples.json";
import translations from "./translations.json";
import { topics, getTopic } from "../topics";
import type { VocabNode } from "../../types/topic";
import { wortGruppen } from "../wortUpgrade";
import { themeRows } from "./themes";
import { lexicalRows, upgradeChains, addedRedemittel } from "./lexicon";
import { exam } from "./exam";
import { environment } from "./environment";
import { freizeit } from "./freizeit";
import { konsum } from "./konsum";
import { kultur } from "./kultur";
import { reisen } from "./reisen";
import { wohnen } from "./wohnen";
import { digital } from "./digital";
import { workPaper } from "./work";
import { health } from "./health";
import { mobility } from "./mobility";
import { handoff, handoffTopicIds, importedExam } from "./handoff";

export const official = {
  modules: "https://www.goethe.de/ins/de/de/m/prf/gzb2.cfm",
  materials: "https://www.goethe.de/ins/de/de/prf/gzb2/ue9.html",
  model: "https://www.goethe.de/pro/relaunch/prf/materialien/B2/b2_modellsatz_erwachsene.pdf",
  regulation: "https://www.goethe.de/pro/relaunch/prf/tr/Durchfuehrungsbestimmungen_B2.pdf",
  minutes: { lesen: 65, hoeren: 40, schreiben: 75, sprechen: 15, sprechvorbereitung: 15 },
};

export const categories = {
  noun: "Danh từ",
  nounPhrase: "Cụm danh từ",
  verb: "Động từ",
  verbPhrase: "Cụm động từ",
  verbPreposition: "Động từ + giới từ",
  nounVerb: "Nomen-Verb-Verbindung",
  adjective: "Tính từ",
  adverb: "Trạng từ",
  structure: "Cấu trúc và câu mẫu",
  inherited: "Từ/cụm từ từ mindmap",
};

type Entry = {
  id: string;
  kind: keyof typeof categories;
  de: string;
  vi: string;
  source: string;
  grammar?: string;
  definition?: string;
  related?: string[];
  examples?: { de: string; vi?: string; ai?: boolean }[];
  path?: string[];
  tier?: "core";
  article?: string | null;
  plural?: string | null;
  preposition?: string | null;
  governedCase?: string | null;
  status?: "attested" | "unverified";
};

function bilingual(text: string) {
  const sep = text.indexOf("=");
  if (sep < 1 || sep === text.length - 1) throw new Error("Thiếu nội dung Đức–Việt: " + text);
  return { de: text.slice(0, sep), vi: text.slice(sep + 1) };
}

function unique<T>(rows: T[], keyOf: (row: T) => string): T[] {
  const seen = new Set<string>();
  return rows.filter((row) => {
    const key = keyOf(row).normalize("NFC").toLocaleLowerCase("de").replace(/\s+/g, " ").trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function leaves(node: VocabNode, path: string[] = []): { node: VocabNode; path: string[] }[] {
  return node.children?.length
    ? node.children.flatMap((child) => leaves(child, [...path, node.label]))
    : [{ node, path }];
}

function inherited(slug: string, kind: Entry["kind"] = "inherited"): Entry[] {
  const topic = getTopic(slug);
  if (!topic) return [];
  return leaves(topic.root).filter(({ node }) => node.meaning).map(({ node, path }) => ({
    id: slug + ":" + node.id, de: node.label, vi: node.meaning!, kind, path,
    source: "topics/" + slug, grammar: node.note, definition: node.definition,
    related: node.synonyms, examples: node.examples,
  }));
}

const importedRedemittel = inherited("redemittel").map((entry) => ({
  ...entry, skill: entry.path?.[1] ?? "", function: entry.definition ?? "",
}));

const redemittel = unique([
  ...handoff.redemittel.map((item) => ({
    id: item.id, skill: "Schreiben & Sprechen", function: item.function_vi,
    de: item.form_de, vi: item.meaning_vi, source: "handoff-v1/redemittel",
  })),
  ...expansionRedemittel.map((row) => ({
    id: row.id!, skill: expansionSkill(row.id!), function: row.function_vi ?? "", de: row.form_de!, vi: row.meaning_vi!, source: "expansion/" + row.source_id,
    status: row.verification_status === "attested" ? "attested" as const : "unverified" as const,
  })),
  ...addedRedemittel.map(([skill, purpose, de, vi], index) => ({
    id: "redemittel:new-" + (index + 1), skill, function: purpose, de, vi, source: "goethe/lexicon",
  })),
  ...importedRedemittel,
], (row) => row.de);

const expansionKinds: Record<string, Entry["kind"]> = {
  noun: "noun", noun_phrase: "nounPhrase", verb: "verb", verb_phrase: "verbPhrase", verb_preposition: "verbPreposition",
  noun_verb_connection: "nounVerb", adjective: "adjective", adverb: "adverb", structure: "structure",
};

function expansionFor(topicId: string): Entry[] {
  return expansionEntries.filter((row) => row.topic_id === topicId).map((row): Entry => ({
    id: row.id!, de: row.display_de!, vi: row.vi!, kind: expansionKinds[row.kind!] ?? "inherited",
    source: "expansion/" + row.source_id, article: row.article, plural: row.plural_de,
    preposition: row.preposition_de, governedCase: row.governed_case,
    grammar: [row.plural_de && "Plural: " + row.plural_de, row.preposition_de && row.preposition_de + " + " + row.governed_case].filter(Boolean).join(" · "),
    status: row.verification_status === "attested" ? "attested" : "unverified",
  }));
}

function expansionSkill(id: string) {
  const [, skill, part] = /^exp:(schreiben|sprechen)-(\d)/.exec(id) ?? [];
  return skill ? (skill === "schreiben" ? "Schreiben" : "Sprechen") + " Teil " + part : "Schreiben & Sprechen";
}

const themes = themeRows.split("\n").map((row) => {
  const [id, de, vi, subtopicText, collocation, question, pro, con, solution] = row.split("|");
  const example = lexicalRows.filter(([topic]) => topic === id).map(([, kind, german, vietnamese, sentence, grammar], index): Entry => ({
    id: id + ":core-" + (index + 1), kind, de: german, vi: vietnamese, grammar,
    examples: [{ de: sentence }], source: "goethe/lexicon",
  }));
  const subtopics = subtopicText.split(";").map((text, index) => ({
    id: id + ":sub-" + (index + 1), ...bilingual(text),
  }));
  const ideas = [{ type: "Ưu điểm", ...bilingual(pro) }, { type: "Hạn chế", ...bilingual(con) }, { type: "Giải pháp", ...bilingual(solution) }];
  const rawTopicIds = handoffTopicIds(id);
  const kindMap = {
    noun: "noun", noun_phrase: "nounPhrase", verb_preposition: "verbPreposition",
    verb_phrase: "verbPhrase", noun_verb_connection: "nounVerb",
  } as const;
  const imported = handoff.lexicon.filter((item) => rawTopicIds.includes(item.topic_id)).map((item): Entry => ({
    id: item.id, de: item.display_de, vi: item.vi, kind: kindMap[item.kind as keyof typeof kindMap],
    source: "handoff-v1/lexicon", tier: "core", article: item.article, plural: item.plural_de,
    preposition: item.preposition_de, governedCase: item.governed_case,
    grammar: [item.plural_de && "Plural: " + item.plural_de + (item.plural_status === "rare" ? " (ít dùng)" : ""), item.preposition_de && item.preposition_de + " + " + item.governed_case].filter(Boolean).join(" · "),
  }));
  const entries = unique([
    ...example,
    ...imported,
    ...expansionFor(id),
    { id: id + ":collocation", kind: "verbPhrase" as const, ...bilingual(collocation), source: "goethe/themes" },
    ...inherited(id).filter((entry) => !entry.path?.includes("Aktuelle Trend-Themen")),
  ], (entry) => entry.de).map((entry): Entry => {
    const written = (writtenExamples as unknown as Record<string, [string, string]>)[entry.id];
    const translated = (translations as Record<string, string>)[entry.id];
    if (entry.examples?.length && translated && !entry.examples[0].vi) return { ...entry, examples: [{ ...entry.examples[0], vi: translated }] };
    return entry.examples?.length || !written ? entry : { ...entry, examples: [{ de: written[0], vi: written[1], ai: true }] };
  });
  const sourceTopics = handoff.topics.filter((item) => rawTopicIds.includes(item.id));
  return { id, de, vi, subtopics, question, ideas, entries, existingMindmap: !!getTopic(id), sourceTopics };
});

const legacyUpgrades = wortGruppen.flatMap((group) => group.sections.flatMap((section, offset) =>
  section.rows.map((row, index) => ({
    id: "upgrade:" + group.id + "-" + (offset + 1) + "-" + (index + 1), ...row,
    group: group.id, section: section.title, sectionVi: section.titleVi,
    source: "wortUpgrade/" + group.id,
  }))));

const chains = [
  ...handoff.upgrades.map((item) => ({
    id: item.id, themeId: item.topic_id, a2: item.a2_de, b1: item.b1_de, b2: item.b2_de,
    vi: item.b2_vi, example: item.example_de, exampleVi: item.example_vi, note: item.usage_note_vi,
  })),
  ...upgradeChains.map(([themeId, a2, b1, b2, vi, example]) => ({
    id: "chain:" + themeId, themeId, a2, b1, b2, vi, example, exampleVi: "", note: "",
  })),
];
const grammar = topics.filter((t) => t.slug.startsWith("verben-praep-") || t.slug === "adjektive-praepositionen")
  .flatMap((t) => inherited(t.slug, t.slug === "adjektive-praepositionen" ? "adjective" : "verbPreposition"));
const flashcards = unique([...themes.flatMap((t) => t.entries), ...grammar], (entry) => entry.de);
const collocations = unique(themes.flatMap((theme) => theme.entries).filter((item) =>
  item.kind === "verbPhrase" || item.kind === "nounVerb"), (entry) => entry.de);

const exams = [environment, digital, workPaper, exam, health, mobility, freizeit, wohnen, reisen, konsum, kultur, importedExam];

export const bank = {
  schemaVersion: 1,
  official,
  categories,
  themes,
  grammar,
  grammarLessons: handoff.grammar,
  exercises: handoff.exercises,
  studyPlans: handoff.plans,
  handoff,
  redemittel,
  upgrades: { chains, legacy: legacyUpgrades },
  exams,
  counts: {
    themes: themes.length,
    subtopics: themes.reduce((sum, t) => sum + t.subtopics.length, 0),
    lexicalEntries: flashcards.length,
    importedEntries: flashcards.filter((item) => item.source.startsWith("topics/")).length,
    classifiedCollocations: collocations.length,
    redemittel: redemittel.length,
    chains: chains.length,
    legacyUpgrades: legacyUpgrades.length,
    originalExams: exams.length,
    handoffTopics: handoff.topics.length,
    handoffBranches: handoff.subtopics.length,
    handoffMindmapNodes: handoff.mindmapNodes.length,
    handoffMindmapEdges: handoff.mindmapEdges.length,
    handoffLexicon: handoff.lexicon.length,
    grammarLessons: handoff.grammar.length,
    exercises: handoff.exercises.length,
    planDays: handoff.plans.length,
  },
};

export function flashcardTsv() {
  const field = (value: string) => value.replace(/[\t\r\n]+/g, " ");
  return [
    ["Deutsch", "Tiếng Việt", "Ngữ pháp", "Ví dụ", "ID"],
    ...flashcards.map((entry) => [
      entry.de, entry.vi, entry.grammar ?? "", entry.examples?.[0]?.de ?? "", entry.id,
    ]),
  ].map((row) => row.map(field).join("\t")).join("\r\n") + "\r\n";
}

export type Theme = typeof themes[number];
