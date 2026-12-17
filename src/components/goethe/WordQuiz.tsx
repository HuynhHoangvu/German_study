"use client";

import { useEffect, useState } from "react";
import { Bookmark, Check, MessageCircle, Volume2, X } from "lucide-react";
import { rateCard, trackWordMistake } from "@/lib/goetheProgress";
import { speakGerman } from "@/lib/speech";
import { toggleSaved, useSavedWords } from "@/lib/savedWords";
import { landscape, landscapeFor } from "./study-ui";
import type { CardEntry } from "./GoetheBank";

type Mode = "de-vi" | "vi-de" | "listen" | "cloze" | "article";
type Kind = Mode | "mixed";
const SIZE = 20;
const modes: [Kind, string][] = [["de-vi", "Đức → Việt"], ["vi-de", "Việt → Đức"], ["listen", "Nghe → Việt"], ["cloze", "Điền vào câu"], ["article", "Mạo từ der/die/das"]];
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
      title: "Mạo từ nào đúng?", prompt: "___ " + noun, promptLang: "de", hint: entry.vi, optionLang: "de", speak: false });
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
    promptLang: mode === "de-vi" ? "de" : "vi", optionLang: field, speak: mode !== "vi-de" });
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

const flags = {
  de: { label: "Tiếng Đức", style: { background: "linear-gradient(#000 33%, #d00 33% 66%, #fc0 66%)" }, mark: "" },
  vi: { label: "Tiếng Việt", style: { background: "#da251d", color: "#ff0" }, mark: "★" },
};

// Trắc nghiệm: luyện, chọn là chấm ngay. exam: đề trộn nhiều dạng, làm hết rồi nộp mới chấm.
export default function WordQuiz({ entries, exam = false }: { entries: CardEntry[]; exam?: boolean }) {
  const first: Kind = exam ? "mixed" : "de-vi";
  const instant = !exam;
  // Component chỉ được gắn sau khi bấm tab Trắc nghiệm (phía client), nên tạo đề ngẫu nhiên ngay được.
  const [session, setSession] = useState<Session | null>(() => entries.length > 3 ? newSession(first, entries) : null);
  const [kind, setKind] = useState<Kind>(first);
  const saved = useSavedWords();

  function start(nextKind: Kind, only?: CardEntry[]) { setKind(nextKind); setSession(newSession(nextKind, entries, only)); }
  function record(entry: CardEntry, ok: boolean) { rateCard(entry.id, ok ? "Good" : "Again"); trackWordMistake(entry.id, entry, ok); }
  function pick(choice: number) {
    if (!session || session.done) return;
    const { entry, q } = session.items[session.at];
    if (!q.options[choice] || (instant && session.answers[session.at] !== null)) return;
    if (instant) { record(entry, q.options[choice].ok); speakGerman(entry.de); } // ghi ngay, thoát giữa chừng không mất
    setSession({ ...session, answers: session.answers.map((value, i) => i === session.at ? choice : value) });
  }
  function move(delta: number) { setSession((prev) => prev && { ...prev, at: Math.min(Math.max(prev.at + delta, 0), prev.items.length - 1) }); }
  function submit() {
    if (!session) return;
    if (!instant) session.items.forEach(({ entry, q }, i) => record(entry, session.answers[i] !== null && q.options[session.answers[i]!].ok));
    setSession({ ...session, done: true });
  }
  function advance() { if (session && session.at < session.items.length - 1) move(1); else submit(); }

  useEffect(() => {
    // 1-4 chọn đáp án, Enter sang câu, ← → đổi câu khi làm kiểu nộp bài
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (!session || session.done || /INPUT|SELECT|TEXTAREA/.test(target.tagName) || event.ctrlKey || event.metaKey) return;
      const confirm = event.key === "Enter" || event.key === " ";
      if (confirm && target.closest("summary, button:not(:disabled)")) return;
      const choice = "1234".indexOf(event.key);
      if (choice >= 0) pick(choice);
      else if (instant && confirm && session.answers[session.at] !== null) { event.preventDefault(); advance(); }
      else if (!instant && event.key === "ArrowRight") move(1);
      else if (!instant && event.key === "ArrowLeft") move(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!session) return <p className="rounded-xl border border-[var(--border)] p-4">Cần ít nhất 4 thẻ để làm trắc nghiệm.</p>;
  const chip = (on: boolean) => "min-h-9 rounded-full border border-[var(--border)] px-3 text-sm font-medium" + (on ? " bg-[var(--brand-soft)] font-bold" : "");
  const settings = !exam && <details className="rounded-2xl border border-[var(--border)] px-4 py-2">
    <summary className="cursor-pointer py-1 text-sm font-semibold">Kiểu câu hỏi · {modes.find(([id]) => id === kind)?.[1]}</summary>
    <div className="flex flex-wrap gap-2 py-2" aria-label="Kiểu câu hỏi">
      {modes.map(([id, label]) => <button key={id} type="button" className={chip(kind === id)} aria-pressed={kind === id} onClick={() => start(id)}>{label}</button>)}
    </div>
  </details>;
  const big = "min-h-12 rounded-2xl px-6 font-bold";
  if (!session.items.length) return <div className="space-y-4"><p className="rounded-xl border border-[var(--border)] p-4">Bộ này không có từ hợp kiểu đề đang chọn. Chọn kiểu khác.</p>{settings}</div>;

  const { items, answers, at, done } = session;
  const isRight = (i: number) => answers[i] !== null && items[i].q.options[answers[i]!].ok;
  const right = items.filter((_, i) => isRight(i)).length;
  const letters = ["A", "B", "C", "D"];
  if (done) {
    const wrong = items.filter((_, i) => !isRight(i)).map((item) => item.entry);
    return <div className="space-y-4">
      <div className={"space-y-3 rounded-3xl p-8 text-center " + (exam ? "border-2 border-[var(--border)] bg-[var(--surface)]" : "shadow-md")} style={exam ? undefined : landscape}>
        <p className="text-4xl font-extrabold">{right}/{items.length}</p>
        <p className="font-semibold">{Math.round((right / items.length) * 100)}% câu đúng</p>
        <div className="flex flex-wrap justify-center gap-2">
          {wrong.length > 0 && <button type="button" className={big + (exam ? " border border-[var(--border)]" : " bg-white/85")} onClick={() => start(session.kind, wrong)}>Làm lại {wrong.length} câu sai</button>}
          <button type="button" className={big + (exam ? " border border-[var(--border)]" : " bg-white/85")} onClick={() => start(session.kind)}>{exam ? "Đề mới" : "Lượt mới"}</button>
        </div>
      </div>
      <ol className="space-y-3">
        {items.map(({ q }, i) => <li key={i} className={"rounded-2xl border-2 p-4 " + (isRight(i) ? "border-[var(--ok)] bg-[var(--ok-soft)]" : "border-[var(--bad)] bg-[var(--bad-soft)]")}>
          <p className="text-sm font-semibold">Câu {i + 1} · {isRight(i) ? "Đúng" : answers[i] === null ? "Chưa trả lời" : "Sai"}</p>
          <p lang={q.promptLang} className="mt-1 text-lg font-bold">{q.prompt}</p>
          {q.hint && <p lang="vi" className="text-sm">{q.hint}</p>}
          <p className="mt-2">Đáp án: <b lang={q.optionLang}>{q.options.find((option) => option.ok)?.label}</b></p>
          {!isRight(i) && answers[i] !== null && <p>Bạn chọn: <span lang={q.optionLang}>{q.options[answers[i]!].label}</span></p>}
        </li>)}
      </ol>
      {settings}
    </div>;
  }

  const { q, entry } = items[at];
  const answered = answers.filter((value) => value !== null).length;
  const shown = instant && answers[at] !== null;
  const flag = flags[q.promptLang];
  const isSaved = saved.includes(entry.id);
  const example = entry.examples?.[0];
  const round = "flex h-11 w-11 items-center justify-center rounded-full bg-white/85";
  const key = "rounded-md border border-[var(--border)] px-2 py-0.5 text-xs font-semibold";
  const last = at === items.length - 1;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-2.5 grow overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" aria-label="Tiến độ bài" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={instant ? at + 1 : answered}>
          <div className="h-full rounded-full bg-[var(--ok)] transition-all" style={{ width: ((instant ? at + 1 : answered) / items.length) * 100 + "%" }} />
        </div>
        <span className="text-sm font-semibold">Câu {at + 1} / {items.length}</span>
      </div>
      {exam ? <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="text-sm font-semibold opacity-70">Câu {at + 1}. {q.title}</p>
        <p lang={q.promptLang} className="mt-3 text-2xl font-bold sm:text-3xl">{q.prompt}</p>
        {q.hint && <p lang="vi" className="mt-2 opacity-80">{q.hint}</p>}
      </div> : <><div className="flex min-h-64 flex-col items-center rounded-3xl p-5 text-center shadow-md" style={landscapeFor(entry.topic)}>
        <div className="flex w-full items-center justify-between">
          <span className="flex items-center gap-2 rounded-full bg-white/75 px-3 py-1 text-sm font-bold">
            <span aria-hidden className="flex h-4 w-6 items-center justify-center rounded-sm text-[10px]" style={flag.style}>{flag.mark}</span>{flag.label}
          </span>
          <span className="flex gap-2">
            {(q.speak || shown) && <button type="button" aria-label="Nghe" className={round} onClick={() => speakGerman(entry.de)}><Volume2 size={20} /></button>}
            <button type="button" aria-label={isSaved ? "Bỏ lưu từ" : "Lưu từ"} aria-pressed={isSaved} className={round} onClick={() => toggleSaved(entry.id)}><Bookmark size={20} fill={isSaved ? "currentColor" : "none"} /></button>
          </span>
        </div>
        <div className="flex grow flex-col items-center justify-center gap-3">
          <p lang={q.promptLang} className={(q.prompt.length > 20 ? "text-2xl sm:text-3xl" : "text-4xl sm:text-5xl") + " font-extrabold" + (q.promptLang === "de" ? " font-serif" : "")}>{q.prompt}</p>
          {q.hint && <p lang="vi" className="rounded-xl bg-white/70 px-3 py-1 font-medium">{q.hint}</p>}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-lg font-bold">{q.title}</p>
        {instant && <p className="flex shrink-0 items-center gap-1 font-semibold text-[var(--ok)]"><Check size={18} />{right} đúng</p>}
      </div></>}
      <div className={"grid gap-3" + (exam ? "" : " sm:grid-cols-2")}>
        {q.options.map((option, i) => {
          const good = shown && option.ok;
          const bad = shown && !option.ok && answers[at] === i;
          const picked = !shown && answers[at] === i;
          return <button key={option.label} type="button" lang={q.optionLang} aria-pressed={picked} disabled={shown} onClick={() => pick(i)}
            className={"flex min-h-16 items-center gap-3 rounded-2xl border-2 px-3 text-left text-lg font-semibold " + (good ? "border-[var(--ok)] bg-[var(--ok-soft)]" : bad ? "border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]" : picked ? "border-[var(--brand)] bg-[var(--brand-soft)]" : "border-[var(--border)] bg-[var(--surface)]")}>
            <span className={"flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-bold " + (good ? "bg-[var(--ok)] text-[var(--surface)]" : bad ? "bg-[var(--bad)] text-[var(--surface)]" : "bg-[var(--brand-soft)]")}>{letters[i]}</span>
            <span className="grow">{option.label}</span>
            {good && <Check size={20} className="shrink-0" />}{bad && <X size={20} className="shrink-0" />}
          </button>;
        })}
      </div>
      {shown ? <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className={"flex items-center gap-2 font-bold " + (isRight(at) ? "text-[var(--ok)]" : "text-[var(--bad)]")}>
            <span className={"flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--surface)] " + (isRight(at) ? "bg-[var(--ok)]" : "bg-[var(--bad)]")}>{isRight(at) ? <Check size={16} /> : <X size={16} />}</span>
            {isRight(at) ? "Chính xác!" : "Đáp án đúng là " + q.options.find((option) => option.ok)?.label}
          </p>
          <button type="button" onClick={advance} className={big + " ml-auto bg-[var(--ok)] text-[var(--surface)]"}>{last ? "Xem kết quả" : "Câu tiếp theo"}</button>
        </div>
        {example && <details key={at}>
          <summary className="flex w-fit cursor-pointer items-center gap-2 py-1 font-semibold text-[var(--ok)]"><MessageCircle size={18} />Xem ví dụ</summary>
          <div className="mt-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p lang="de">{example.de}</p>
            {example.vi && <p lang="vi" className="mt-1 opacity-80">{example.vi}</p>}
            {example.ai && <p className="mt-2 text-xs opacity-70">Ví dụ do AI viết, chưa được kiểm chứng.</p>}
          </div>
        </details>}
        <p className="hidden items-center justify-center gap-2 text-sm opacity-70 sm:flex"><kbd className={key}>Enter</kbd> Tiếp tục</p>
      </> : instant && <p className="hidden items-center justify-center gap-2 text-sm opacity-70 sm:flex"><kbd className={key}>1 – 4</kbd> Chọn đáp án</p>}
      {!instant && <>
        <div className="flex flex-wrap gap-1.5" aria-label="Danh sách câu">
          {items.map((_, i) => <button key={i} type="button" aria-label={"Câu " + (i + 1)} aria-current={i === at} onClick={() => setSession({ ...session, at: i })}
            className={"h-9 w-9 rounded-lg border text-sm font-semibold " + (i === at ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--surface)]" : answers[i] !== null ? "border-[var(--ok)] bg-[var(--ok-soft)]" : "border-[var(--border)]")}>{i + 1}</button>)}
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className={big + " border border-[var(--border)]"} disabled={at === 0} onClick={() => move(-1)}>Câu trước</button>
          <button type="button" className={big + " border border-[var(--border)]"} disabled={last} onClick={() => move(1)}>Câu sau</button>
          <button type="button" className={big + " ml-auto bg-[var(--brand)] text-[var(--surface)]"} onClick={submit}>Nộp bài và chấm{answered < items.length ? " (" + answered + "/" + items.length + ")" : ""}</button>
        </div>
      </>}
      {settings}
    </div>
  );
}
