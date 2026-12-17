"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { rateCard, trackWordMistake } from "@/lib/goetheProgress";
import { speakGerman } from "@/lib/speech";
import { landscape, landscapeFor } from "./study-ui";
import type { CardEntry } from "./GoetheBank";

type Mode = "de-vi" | "vi-de" | "listen" | "cloze" | "article";
type Kind = Mode | "mixed";
const SIZE = 20;
const modes: [Kind, string][] = [["mixed", "Đề tổng hợp"], ["de-vi", "Đức → Việt"], ["vi-de", "Việt → Đức"], ["listen", "Nghe → Việt"], ["cloze", "Điền vào câu"], ["article", "Mạo từ der/die/das"]];
type Option = { label: string; ok: boolean };
type Question = { prompt: string; promptLang: "de" | "vi"; hint?: string; title: string; options: Option[]; optionLang: "de" | "vi"; speak: boolean };

const stripArticle = (text: string) => text.replace(/^(der|die|das)\s+/i, "").replace(/^(\(sich\)|sich)\s+/i, "").trim();
const articleOf = (entry: CardEntry) => /^(der|die|das) \S+$/i.exec(entry.de)?.[0].split(" ")[0].toLowerCase();

// Nhóm từ loại để đáp án nhiễu cùng loại với đáp án đúng.
function classOf(entry: CardEntry) {
  if (/^(der|die|das)\s/i.test(entry.de) && (!entry.kind || ["noun", "nounPhrase", "inherited"].includes(entry.kind))) return "noun";
  if (entry.kind === "adjective" || entry.kind === "adverb" || (entry.kind === "noun" && !/^(der|die|das)\s/i.test(entry.de))) return "adj";
  if (/\s/.test(stripArticle(entry.de)) || entry.kind === "verbPhrase" || entry.kind === "nounVerb" || entry.kind === "structure" || entry.kind === "nounPhrase") return "phrase";
  if (entry.kind === "verb" || entry.kind === "verbPreposition" || /en$/.test(entry.de)) return "verb";
  return "other";
}

// Từ trong câu ví dụ trùng đúng dạng gốc thì mới đục lỗ được (động từ chia thì bỏ qua).
function clozeOf(entry: CardEntry) {
  const sentence = entry.examples?.[0]?.de;
  const lemma = stripArticle(entry.de);
  if (!sentence || /\s/.test(lemma) || lemma.length < 3) return null;
  const match = new RegExp("(^|[^\\p{L}])(" + lemma.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?![\\p{L}])", "iu").exec(sentence);
  if (!match) return null;
  const start = match.index + match[1].length;
  return { text: sentence.slice(0, start) + "_____" + sentence.slice(start + lemma.length), lemma };
}

const eligible = (entry: CardEntry, mode: Mode) =>
  mode === "cloze" ? !!clozeOf(entry) : mode === "article" ? !!articleOf(entry) : true;

function rng(seed: number) {
  let state = seed * 2654435761 + 1;
  return () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
}

function shuffle<T>(list: T[], random: () => number) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
}

const words = (text: string) => text.toLowerCase().split(/[^\p{L}]+/u).filter((word) => word.length > 3);

// Đáp án nhiễu: cùng từ loại, độ dài gần nhau, không chung từ khoá nghĩa (tránh hai đáp án cùng đúng).
function distractors(pool: CardEntry[], answer: CardEntry, field: "de" | "vi", random: () => number) {
  const cls = classOf(answer);
  const answerWords = words(answer.vi);
  const same = stripArticle(answer.de).toLowerCase();
  const base = pool.filter((item) => item.id !== answer.id && item[field] !== answer[field] && stripArticle(item.de).toLowerCase() !== same);
  const safe = base.filter((item) => !words(item.vi).some((word) => answerWords.includes(word)));
  const ranked = (list: CardEntry[]) => list.map((item) => ({ item, score: Math.abs(item[field].length - answer[field].length) + random() * 8 })).sort((a, b) => a.score - b.score).map((x) => x.item);
  const picks: CardEntry[] = [];
  for (const list of [ranked(safe.filter((item) => classOf(item) === cls)), ranked(safe), ranked(base)])
    for (const item of list) if (picks.length < 3 && picks.every((pick) => pick[field] !== item[field])) picks.push(item);
  return picks;
}

function build(entry: CardEntry, mode: Mode, pool: CardEntry[], seed: number): Question {
  const random = rng(seed);
  const finish = (options: Option[], q: Omit<Question, "options">): Question => ({ ...q, options: shuffle(options, random) });
  if (mode === "article") {
    const noun = entry.de.split(" ")[1];
    return finish(["der", "die", "das"].map((label) => ({ label, ok: label === articleOf(entry) })), {
      title: "Mạo từ nào đúng?", prompt: "___ " + noun, promptLang: "de", hint: entry.vi, optionLang: "de", speak: true });
  }
  if (mode === "cloze") {
    const cloze = clozeOf(entry)!;
    const others = distractors(pool.filter((item) => !/\s/.test(stripArticle(item.de))), entry, "de", random).map((item) => stripArticle(item.de));
    return finish([{ label: cloze.lemma, ok: true }, ...others.map((label) => ({ label, ok: false }))], {
      title: "Từ nào điền vào chỗ trống?", prompt: cloze.text, promptLang: "de", hint: entry.examples?.[0]?.vi ?? entry.vi, optionLang: "de", speak: false });
  }
  const field = mode === "vi-de" ? "de" : "vi";
  const options = [{ label: entry[field], ok: true }, ...distractors(pool, entry, field, random).map((item) => ({ label: item[field], ok: false }))];
  return finish(options, {
    title: mode === "vi-de" ? "Từ tiếng Đức nào đúng?" : "Từ này nghĩa là gì?",
    prompt: mode === "listen" ? "Nghe và chọn nghĩa đúng" : mode === "de-vi" ? entry.de : entry.vi,
    promptLang: mode === "de-vi" ? "de" : "vi", optionLang: field, speak: true });
}

type Item = { entry: CardEntry; q: Question };
type Session = { kind: Kind; items: Item[]; answers: (number | null)[]; at: number; done: boolean };

function newSession(kind: Kind, entries: CardEntry[], only?: CardEntry[]): Session {
  const random = rng(Math.floor(Math.random() * 1e9));
  const types: Mode[] = ["de-vi", "vi-de", "cloze", "article"];
  const base = only ?? shuffle(entries.filter((entry) => kind === "mixed" || eligible(entry, kind)), random).slice(0, SIZE);
  const items = base.map((entry, n): Item => {
    const usable = kind === "mixed" ? types.filter((type) => eligible(entry, type)) : [kind];
    const type = kind === "mixed" ? usable[Math.floor(random() * usable.length)] : kind;
    return { entry, q: build(entry, type, entries, n * 97 + Math.floor(random() * 1e6)) };
  });
  return { kind, items, answers: items.map(() => null), at: 0, done: false };
}

export default function WordQuiz({ entries }: { entries: CardEntry[] }) {
  const [session, setSession] = useState<Session | null>(null);
  const [kind, setKind] = useState<Kind>("mixed");
  const [instant, setInstant] = useState(true); // chấm ngay sau mỗi câu, tắt thì làm hết rồi nộp
  // Chỉ tạo đề sau khi vào trang, vì đề được xáo ngẫu nhiên.
  const current = session ?? (entries.length > 3 ? null : undefined);

  function start(nextKind: Kind, only?: CardEntry[]) { setKind(nextKind); setSession(newSession(nextKind, entries, only)); }
  function pick(choice: number) {
    if (instant && session && !session.done && session.answers[session.at] === null) speakGerman(session.items[session.at].entry.de);
    setSession((prev) => prev && !prev.done && prev.items[prev.at].q.options[choice] && !(instant && prev.answers[prev.at] !== null) ? { ...prev, answers: prev.answers.map((value, i) => i === prev.at ? choice : value) } : prev);
  }
  function move(delta: number) { setSession((prev) => prev && { ...prev, at: Math.min(Math.max(prev.at + delta, 0), prev.items.length - 1) }); }
  function advance() { if (session && session.at < session.items.length - 1) move(1); else submit(); }
  function submit() {
    if (!session) return;
    session.items.forEach(({ entry, q }, i) => {
      const ok = session.answers[i] !== null && q.options[session.answers[i]!].ok;
      rateCard(entry.id, ok ? "Good" : "Again");
      trackWordMistake(entry.id, entry, ok);
    });
    setSession({ ...session, done: true });
  }

  useEffect(() => {
    // 1-4 chọn đáp án, ← → đổi câu
    function onKey(event: KeyboardEvent) {
      if (!session || session.done || /INPUT|SELECT|TEXTAREA/.test((event.target as HTMLElement).tagName)) return;
      const choice = "1234".indexOf(event.key);
      if (choice >= 0) pick(choice);
      else if (instant && (event.key === "Enter" || event.key === " ") && session.answers[session.at] !== null) { event.preventDefault(); advance(); }
      else if (!instant && event.key === "ArrowRight") move(1);
      else if (!instant && event.key === "ArrowLeft") move(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (entries.length < 4) return <p className="rounded-xl border border-[var(--border)] p-4">Cần ít nhất 4 thẻ để làm trắc nghiệm.</p>;
  const toggle = <button type="button" aria-pressed={instant} onClick={() => setInstant(!instant)} className={"min-h-9 rounded-full border border-[var(--border)] px-3 text-sm font-medium" + (instant ? " bg-[var(--brand-soft)] font-bold" : "")}>Chấm ngay</button>;
  const tabs = <div className="flex flex-wrap gap-2" aria-label="Kiểu đề">
    {toggle}{modes.map(([id, label]) => <button key={id} type="button" className={"min-h-9 rounded-full border border-[var(--border)] px-3 text-sm font-medium" + (kind === id ? " bg-[var(--brand-soft)] font-bold" : "")} aria-pressed={kind === id} onClick={() => start(id)}>{label}</button>)}
  </div>;
  const big = "min-h-12 rounded-2xl px-6 font-bold";
  if (!current) return <div className="space-y-4">{tabs}
    <div className="space-y-3 rounded-3xl p-8 text-center shadow-md" style={landscape}>
      <p className="text-2xl font-extrabold">Bài kiểm tra {Math.min(SIZE, entries.length)} câu</p>
      <button type="button" className={big + " bg-[var(--brand)] text-[var(--surface)]"} onClick={() => start(kind)}>Bắt đầu làm bài</button>
    </div></div>;
  if (!current.items.length) return <div className="space-y-4">{tabs}<p className="rounded-xl border border-[var(--border)] p-4">Bộ này không có từ hợp kiểu đề đang chọn. Chọn kiểu khác.</p></div>;

  const { items, answers, at, done } = current;
  const right = items.filter(({ q }, i) => answers[i] !== null && q.options[answers[i]!].ok).length;
  const letters = ["A", "B", "C", "D"];
  if (done) {
    const wrong = items.filter(({ q }, i) => !(answers[i] !== null && q.options[answers[i]!].ok)).map((item) => item.entry);
    return <div className="space-y-4">{tabs}
      <div className="space-y-3 rounded-3xl p-8 text-center shadow-md" style={landscape}>
        <p className="text-4xl font-extrabold">{right}/{items.length}</p>
        <p className="font-semibold">{Math.round((right / items.length) * 100)}% câu đúng</p>
        <div className="flex flex-wrap justify-center gap-2">
          {wrong.length > 0 && <button type="button" className={big + " bg-white/85"} onClick={() => start(current.kind, wrong)}>Làm lại {wrong.length} câu sai</button>}
          <button type="button" className={big + " bg-white/85"} onClick={() => start(current.kind)}>Đề mới</button>
        </div>
      </div>
      <ol className="space-y-3">
        {items.map(({ q }, i) => {
          const ok = answers[i] !== null && q.options[answers[i]!].ok;
          return <li key={i} className={"rounded-2xl border-2 p-4 " + (ok ? "border-[var(--ok)] bg-[var(--ok-soft)]" : "border-[var(--bad)] bg-[var(--bad-soft)]")}>
            <p className="text-sm font-semibold">Câu {i + 1} · {ok ? "Đúng" : answers[i] === null ? "Chưa trả lời" : "Sai"}</p>
            <p lang={q.promptLang} className="mt-1 text-lg font-bold">{q.prompt}</p>
            {q.hint && <p lang="vi" className="text-sm">{q.hint}</p>}
            <p className="mt-2">Đáp án: <b lang={q.optionLang}>{q.options.find((option) => option.ok)?.label}</b></p>
            {!ok && answers[i] !== null && <p>Bạn chọn: <span lang={q.optionLang}>{q.options[answers[i]!].label}</span></p>}
          </li>;
        })}
      </ol>
    </div>;
  }

  const { q, entry } = items[at];
  const answered = answers.filter((value) => value !== null).length;
  return (
    <div className="space-y-4">
      {tabs}
      <div className="flex items-center gap-3">
        <div className="h-2.5 grow overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" aria-label="Đã làm" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={answered}>
          <div className="h-full rounded-full bg-[var(--ok)] transition-all" style={{ width: (answered / items.length) * 100 + "%" }} />
        </div>
        <span className="text-sm font-semibold">Câu {at + 1} / {items.length}</span>
      </div>
      <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-3xl p-5 text-center shadow-md" style={landscapeFor(entry.topic)}>
        <div className="flex w-full justify-end">
          <button type="button" aria-label="Nghe" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80" onClick={() => speakGerman(entry.de)}><Volume2 size={20} /></button>
        </div>
        <p lang={q.promptLang} className={(q.prompt.includes("_") && q.prompt.length > 20 ? "text-2xl sm:text-3xl" : "text-4xl sm:text-5xl") + " font-extrabold"}>{q.prompt}</p>
        {q.hint && <p lang="vi" className="rounded-xl bg-white/70 px-3 py-1 font-medium">{q.hint}</p>}
      </div>
      <p className="text-lg font-bold">{q.title}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {q.options.map((option, i) => {
          const shown = instant && answers[at] !== null;
          const style = shown ? (option.ok ? "border-[var(--ok)] bg-[var(--ok-soft)]" : answers[at] === i ? "border-[var(--bad)] bg-[var(--bad-soft)]" : "border-[var(--border)] opacity-60")
            : answers[at] === i ? "border-[var(--brand)] bg-[var(--brand-soft)]" : "border-[var(--border)]";
          return <button key={option.label} type="button" lang={q.optionLang} aria-pressed={answers[at] === i} disabled={shown} onClick={() => pick(i)}
          className={"flex min-h-16 items-center gap-3 rounded-2xl border-2 bg-[var(--surface)] px-3 text-left text-lg font-semibold " + style}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] font-bold">{letters[i]}</span>{option.label}</button>;
        })}
      </div>
      {instant ? <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="font-bold">{answers[at] === null ? "" : q.options[answers[at]!].ok ? "Chính xác!" : "Đáp án đúng là " + q.options.find((option) => option.ok)?.label}</p>
        <button type="button" disabled={answers[at] === null} onClick={advance} className={big + " bg-[var(--brand)] text-[var(--surface)] disabled:opacity-40"}>{at === items.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}</button>
      </div> : <>
      <div className="flex flex-wrap gap-1.5" aria-label="Danh sách câu">
        {items.map((_, i) => <button key={i} type="button" aria-label={"Câu " + (i + 1)} aria-current={i === at} onClick={() => setSession({ ...current, at: i })}
          className={"h-9 w-9 rounded-lg border text-sm font-semibold " + (i === at ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--surface)]" : answers[i] !== null ? "border-[var(--ok)] bg-[var(--ok-soft)]" : "border-[var(--border)]")}>{i + 1}</button>)}
      </div>
      <div className="flex gap-3">
        <button type="button" className={big + " border border-[var(--border)]"} disabled={at === 0} onClick={() => move(-1)}>Câu trước</button>
        <button type="button" className={big + " border border-[var(--border)]"} disabled={at === items.length - 1} onClick={() => move(1)}>Câu sau</button>
        <button type="button" className={big + " ml-auto bg-[var(--brand)] text-[var(--surface)]"} onClick={submit}>Nộp bài và chấm{answered < items.length ? " (" + answered + "/" + items.length + ")" : ""}</button>
      </div></>}
    </div>
  );
}
