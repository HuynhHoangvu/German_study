"use client";

import Link from "next/link";
import { useState } from "react";
import type { handoff } from "@/data/goethe/handoff";
import { saveResults } from "@/lib/goetheProgress";

type Exercise = typeof handoff.exercises[number];
const button = "rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2";
const panel = "rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4";
const normalize = (value: string) => value.normalize("NFC").trim().replace(/\s+/g, " ");
const fields = [
  ["article", "Mạo từ"], ["plural_de", "Số nhiều"],
  ["preposition_de", "Giới từ"], ["governed_case", "Cách"], ["accepted_de", "Đáp án"],
] as const;

function Drill({ exercise }: { exercise: Exercise }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [judge, setJudge] = useState<"yes" | "no" | null>(null);
  const answer = exercise.answer;
  if (!answer) return <article id={exercise.id} className={panel + " scroll-mt-28"}>
    <h3 lang="de" className="font-semibold">{exercise.prompt_de}</h3><p>{exercise.prompt_vi}</p>
    <details className="mt-2">
      <summary className="cursor-pointer">Gợi ý và tiêu chí</summary>
      <p lang="de">{exercise.cues_de?.join(" · ")}</p><p>{exercise.feedback_vi}</p>
    </details>
  </article>;

  const keys = fields.filter(([key]) => key in answer);
  return <article id={exercise.id} className={panel + " scroll-mt-28"}>
    <h3 lang="de" className="font-semibold">{exercise.prompt_de}</h3><p>{exercise.prompt_vi}</p>
    <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(event) => {
      event.preventDefault();
      const solutions = keys.map(([key]) => {
        const solution = answer[key];
        return (Array.isArray(solution) ? solution : [solution]).map(String);
      });
      const passed = keys.every(([key], index) =>
        solutions[index].some((solution) => normalize(solution) === normalize(values[key] ?? ""))
      );
      setJudge(passed ? "yes" : "no");
      if (!passed) saveResults([], [{
        id: exercise.id, kind: exercise.type === "article_and_plural" ? "Artikel" : exercise.type === "preposition_and_case" ? "Präpositionen / Kasus" : "Grammatik",
        prompt: exercise.prompt_de, solution: solutions.map((forms) => forms.join(" / ")).join(" · "),
        explanation: exercise.feedback_vi,
      }]);
    }}>
      {keys.map(([key, label]) => <label className="block" key={key}>{label}
        {key === "governed_case" ? <select className={button + " mt-1 block"} required value={values[key] ?? ""} onChange={(event) => {
          setValues((previous) => ({ ...previous, [key]: event.target.value })); setJudge(null);
        }}><option value="">Chọn</option><option>Akk</option><option>Dat</option><option>Gen</option></select>
          : <input lang="de" className={button + " mt-1 block w-full"} required value={values[key] ?? ""} onChange={(event) => {
            setValues((previous) => ({ ...previous, [key]: event.target.value })); setJudge(null);
          }} />}
      </label>)}
      <button className={button}>Kiểm tra đáp án</button>
    </form>
    {judge && <p className="mt-2" role="status">
      {judge === "yes" ? "Đúng" : "Xem lại chính tả, chữ hoa hoặc cấu trúc"} · <b lang="de">{keys.map(([key]) => {
        const solution = answer[key];
        return Array.isArray(solution) ? solution.join(" / ") : solution;
      }).join(" · ")}</b> · {exercise.feedback_vi}
    </p>}
  </article>;
}

export default function HandoffExercises({ exercises, grammar, topics, initial }: {
  exercises: typeof handoff.exercises; grammar: typeof handoff.grammar; topics: typeof handoff.topics; initial?: string;
}) {
  const [topic, setTopic] = useState(initial ?? "umwelt");
  const related = exercises.filter((exercise) => topic === "grammar" ? exercise.topic_id === null : exercise.topic_id === topic);
  return <section className="space-y-5">
    <label className="block font-semibold">Nội dung
      <select className={button + " mt-2 block w-full"} value={topic} onChange={(event) => setTopic(event.target.value)}>
        <option value="grammar">Ngữ pháp B2 · 12 bài</option>
        {topics.map((item) => <option key={item.id} value={item.id}>{item.vi} · {item.de}</option>)}
      </select>
    </label>
    {related.map((exercise) => {
      const lesson = grammar.find((item) => item.id === exercise.ref_id);
      return <div key={exercise.id} className="space-y-2">
        {lesson && <details id={lesson.id} className={panel + " scroll-mt-28"} open>
          <summary className="cursor-pointer font-semibold">{lesson.vi} · <span lang="de">{lesson.de}</span></summary>
          <p className="mt-2">{lesson.rule_vi}</p><p lang="de">{lesson.example_de}</p><p>{lesson.example_vi}</p>
        </details>}
        <Drill exercise={exercise} />
      </div>;
    })}
    <Link className="underline" href="/goethe-b2/lo-trinh#so-loi">Mở Fehlerbuch</Link>
  </section>;
}
