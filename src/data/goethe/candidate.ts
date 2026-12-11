import type { GoetheExam, ObjectivePart, Question } from "./exam";

export type CandidateQuestion = Omit<Question, "answer" | "evidence">;
export type CandidatePart = Omit<ObjectivePart, "questions"> & {
  questions: CandidateQuestion[];
  trackCount: number;
};
export type CandidatePaper = Omit<GoetheExam, "lesen" | "hoeren" | "schreiben" | "sprechen"> & {
  lesen: CandidatePart[];
  hoeren: CandidatePart[];
  schreiben: GoetheExam["schreiben"];
  sprechen: GoetheExam["sprechen"];
};

export function createCandidate(paper: GoetheExam): CandidatePaper {
  const convert = (parts: readonly ObjectivePart[], audio: boolean) => parts.map((part): CandidatePart => ({
    title: part.title, instruction: part.instruction, example: part.example, labels: part.labels,
    plays: part.plays, audioSchedule: part.audioSchedule,
    trackCount: audio ? part.texts.length : 0, texts: audio ? [] : part.texts,
    questions: part.questions.map((question) => ({
      id: question.id, prompt: question.prompt, options: question.options, optionIds: question.optionIds,
    })),
  }));
  const tasks = (parts: GoetheExam["schreiben"]) => parts.map((task) => ({ ...task, sample: undefined, hints: [] }));
  return { ...paper, lesen: convert(paper.lesen, false), hoeren: convert(paper.hoeren, true), schreiben: tasks(paper.schreiben), sprechen: tasks(paper.sprechen) };
}

export type ObjectiveReview = {
  answers: { answer: number; evidence: string }[][];
  scripts: string[][];
};
