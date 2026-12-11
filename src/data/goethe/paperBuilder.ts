import type { GoetheExam, ObjectivePart, ProductiveTask, Question } from "./exam";

type CompactMatch = readonly [prompt: string, answer: number, evidence: string];
type CompactChoice = readonly [prompt: string, correct: string, distractor1: string, distractor2: string, evidence: string];
type Block = { texts: string[]; questions: CompactMatch[]; labels: string[] };
type ChoiceBlock = { text: string; questions: CompactChoice[] };
type Opening = readonly [text: string, statement: string, correct: boolean, evidence: string, choice: CompactChoice];

type PaperInput = Pick<GoetheExam, "id" | "title" | "themes"> & {
  accounts: Block;
  gaps: { text: string; sentences: string[]; explanations: string[] };
  article: ChoiceBlock;
  comments: Block;
  notices: Block;
  conversations: Opening[];
  interview: ChoiceBlock;
  discussion: Block;
  talk: ChoiceBlock;
  writing: [ProductiveTask, ProductiveTask];
  speaking: [ProductiveTask, ProductiveTask];
};

const codes = ["A", "B", "C", "D", "E", "F", "G", "H"];

function matched(title: string, instruction: string, block: Block, plays?: number): ObjectivePart {
  return {
    title, instruction, texts: block.texts, labels: block.labels, plays,
    questions: block.questions.map(([prompt, answer, evidence]) => ({ prompt, answer, evidence })),
  };
}

function choice([prompt, correct, one, two, evidence]: CompactChoice, index: number): Question {
  const answer = (index * 2 + 1) % 3;
  const options = [one, two];
  options.splice(answer, 0, correct);
  return { prompt, answer, options, evidence };
}

function choices(title: string, block: ChoiceBlock, plays?: number): ObjectivePart {
  return {
    title, instruction: plays ? "Hören Sie den Beitrag. Wählen Sie die passende Antwort." : "Lesen Sie den Artikel. Wählen Sie die passende Antwort.",
    texts: [block.text], labels: [], questions: block.questions.map(choice), plays,
  };
}

export function makePaper(input: PaperInput): GoetheExam {
  const shuffle = [3, 6, 1, 0, 7, 4, 2, 5];
  const gaps = {
    texts: [input.gaps.text],
    labels: shuffle.map((index) => input.gaps.sentences[index]),
    questions: input.gaps.explanations.map((evidence, index) => ["Lücke " + (index + 1), shuffle.indexOf(index), evidence] as const),
  };
  return {
    id: input.id, title: input.title, themes: input.themes, source: "original",
    lesen: [
      matched("Lesen Teil 1 · Erfahrungen", "Welche Person passt jeweils zur Aussage? Personen können mehrfach gewählt werden.", input.accounts),
      matched("Lesen Teil 2 · Lückentext", "Ergänzen Sie den Text. Zwei Sätze bleiben übrig.", gaps),
      choices("Lesen Teil 3 · Artikel", input.article),
      matched("Lesen Teil 4 · Kommentare", "Ordnen Sie jeder Überschrift einen Kommentar zu. Zwei Texte bleiben übrig.", { ...input.comments, labels: codes }),
      matched("Lesen Teil 5 · Hinweise", "In welchem Abschnitt steht die Information?", input.notices),
    ],
    hoeren: [
      {
        title: "Hören Teil 1 · Fünf Situationen", instruction: "Jeden Abschnitt hören Sie einmal. Lösen Sie dazu jeweils zwei Aufgaben.",
        plays: 1, texts: input.conversations.map(([text]) => text), labels: ["Richtig", "Falsch"],
        questions: input.conversations.flatMap(([, prompt, correct, evidence, follow], index) => [
          { prompt, answer: correct ? 0 : 1, evidence },
          choice(follow, index),
        ]),
      },
      choices("Hören Teil 2 · Interview", input.interview, 2),
      matched("Hören Teil 3 · Gespräch", "Sie hören das Gespräch einmal. Wer sagt was?", input.discussion, 1),
      choices("Hören Teil 4 · Vortrag", input.talk, 2),
    ],
    schreiben: input.writing, sprechen: input.speaking,
  };
}
