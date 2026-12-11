"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { handoff } from "@/data/goethe/handoff";
import { saveResults } from "@/lib/goetheProgress";
import { clearJudged, judgeExercise, savePosition, useGrammarProgress } from "@/lib/grammarProgress";

type Exercise = typeof handoff.exercises[number];
const button = "rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2";
const panel = "rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4";
const normalize = (value: string) => value.normalize("NFC").trim().replace(/\s+/g, " ");
const fields = [
  ["article", "Mạo từ"], ["plural_de", "Số nhiều"],
  ["preposition_de", "Giới từ"], ["governed_case", "Cách"], ["accepted_de", "Đáp án"],
] as const;

type Judge = "yes" | "no";

function Drill({ exercise, judged, onJudge }: { exercise: Exercise; judged?: Judge; onJudge: (result: Judge) => void }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [edited, setEdited] = useState<Judge | null | undefined>(undefined);
  const judge = edited === undefined ? judged ?? null : edited;
  const setJudge = (result: Judge | null) => { setEdited(result); if (result) onJudge(result); };
  const answer = exercise.answer;
  if (!answer) return <article id={exercise.id} className={panel + " scroll-mt-28"}>
    <h3 lang="de" className="font-semibold">{exercise.prompt_de}</h3><p>{exercise.prompt_vi}</p>
    <details className="mt-2" onToggle={(event) => event.currentTarget.open && !judged && onJudge("yes")}>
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
    {judge && <p className={"mt-3 rounded-lg p-3 " + (judge === "yes" ? "res-ok" : "res-bad")} role="status">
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
  const stored = useGrammarProgress();
  const [chosen, setChosen] = useState<string | undefined>(initial);
  const [moved, setMoved] = useState<number | undefined>();
  const topic = chosen ?? stored.last ?? "umwelt";
  const judged = stored.judged;
  const index = moved ?? stored.pos[topic] ?? 0;
  const inTopic = (item: Exercise, id: string) => id === "grammar" ? item.topic_id === null : item.topic_id === id;
  const next = useRef<HTMLButtonElement>(null);
  const related = exercises.filter((exercise) => topic === "grammar" ? exercise.topic_id === null : exercise.topic_id === topic);
  const finished = index >= related.length;
  const exercise = related[index];
  const lesson = exercise && grammar.find((item) => item.id === exercise.ref_id);
  const right = related.filter((item) => judged[item.id] === "yes").length;
  const wrong = related.filter((item) => judged[item.id] === "no");
  const go = (to: number) => {
    const target = Math.max(0, Math.min(to, related.length));
    setMoved(target);
    savePosition(topic, target);
    window.scrollTo({ top: 0 });
  };
  const answered = exercise && judged[exercise.id];

  useEffect(() => { if (answered) next.current?.focus(); }, [answered]);

  return <section className="space-y-4">
    <label className="block font-semibold">Nội dung
      <select className={button + " mt-2 block w-full"} value={topic} onChange={(event) => { setChosen(event.target.value); setMoved(undefined); }}>
        {[{ id: "grammar", vi: "Ngữ pháp B2", de: "12 bài" }, ...topics].map((item) => {
          const list = exercises.filter((entry) => inTopic(entry, item.id));
          const done = list.filter((entry) => judged[entry.id]).length;
          const ok = list.filter((entry) => judged[entry.id] === "yes").length;
          return <option key={item.id} value={item.id}>{item.vi} · {item.de} · làm {done}/{list.length}, đúng {ok}</option>;
        })}
      </select>
    </label>

    <nav aria-label="Danh sách câu" className="flex gap-2 overflow-x-auto pb-1">
      {related.map((item, number) => {
        const state = judged[item.id];
        const tone = state === "yes" ? "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]" : state === "no" ? "border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]" : "border-[var(--border)]";
        return <button key={item.id} type="button" onClick={() => go(number)} aria-current={number === index ? "step" : undefined}
          className={"h-10 w-10 shrink-0 rounded-lg border text-sm font-semibold " + tone + (number === index ? " ring-2 ring-[var(--accent)]" : "")}>{number + 1}</button>;
      })}
    </nav>

    {finished ? <div className={panel + " space-y-3"}>
      <h2 className="text-xl font-bold">Xong {related.length} câu</h2>
      <p>Đúng {right} · Sai {wrong.length} · Chưa làm {related.length - right - wrong.length}</p>
      <div className="flex flex-wrap gap-2">
        {wrong.length > 0 && <button type="button" className={button} onClick={() => go(related.indexOf(wrong[0]))}>Làm lại câu sai đầu tiên</button>}
        <button type="button" className={button} onClick={() => { clearJudged(related.map((item) => item.id)); go(0); }}>Làm lại từ đầu</button>
        <Link className={button} href="/goethe-b2/lo-trinh#so-loi">Mở Fehlerbuch</Link>
      </div>
    </div> : <>
      <p className="text-sm text-neutral-500">Câu {index + 1}/{related.length}</p>
      <div key={exercise.id} className="space-y-2">
        {lesson && <details id={lesson.id} className={panel + " scroll-mt-28"} open>
          <summary className="cursor-pointer font-semibold">{lesson.vi} · <span lang="de">{lesson.de}</span></summary>
          <p className="mt-2">{lesson.rule_vi}</p><p lang="de">{lesson.example_de}</p><p>{lesson.example_vi}</p>
        </details>}
        <Drill exercise={exercise} judged={judged[exercise.id]} onJudge={(result) => judgeExercise(exercise.id, result)} />
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className={button} disabled={index === 0} onClick={() => go(index - 1)}>Câu trước</button>
        <button ref={next} type="button" onClick={() => go(index + 1)}
          className={"ml-auto rounded-lg px-4 py-2 font-semibold " + (answered ? "bg-[var(--brand)] text-white" : "border border-[var(--border)] bg-[var(--surface)]")}>
          {index + 1 === related.length ? "Xem kết quả" : "Câu tiếp theo"}
        </button>
      </div>
    </>}
  </section>;
}
