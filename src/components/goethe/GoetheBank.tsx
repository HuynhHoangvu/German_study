"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { day, rateCard, trackWordMistake, useGoetheProgress, wordState } from "@/lib/goetheProgress";
import { Bookmark, Check, Eye, EyeOff, RefreshCw, Shuffle, Undo2, Volume2, X } from "lucide-react";
import { landscape } from "./study-ui";
import { toggleSaved, useSavedWords } from "@/lib/savedWords";
import WordQuiz from "./WordQuiz";
import type { bank } from "@/data/goethe";
import { isSpeechSupported, speakGerman } from "@/lib/speech";

type Bank = typeof bank;
type Props = {
  themes: Bank["themes"];
  grammar: Bank["grammar"];
  redemittel: Bank["redemittel"];
  chains: Bank["upgrades"]["chains"];
  initialTopic?: string;
  initialSection?: string;
};
type Entry = Bank["grammar"][number];

const categories: Record<Entry["kind"], string> = {
  noun: "Danh từ", nounPhrase: "Cụm danh từ", verb: "Động từ", verbPhrase: "Cụm động từ",
  verbPreposition: "Động từ + giới từ", nounVerb: "Nomen-Verb-Verbindung",
  adjective: "Tính từ", adverb: "Trạng từ", structure: "Cấu trúc và câu mẫu", inherited: "Từ/cụm từ từ mindmap",
};

const sections = [
  ["vocab", "Từ vựng"], ["ideas", "Sơ đồ lập luận"], ["cards", "Flashcard & bài tập"],
  ["grammar", "Giới từ"], ["upgrade", "A2 · B1 · B2"], ["redemittel", "Redemittel"],
] as const;

const button = "rounded-xl border border-[var(--border)] px-3 py-2 font-medium hover:bg-[var(--brand-soft)]";
const panel = "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5";
const normalize = (value: string) => value.normalize("NFC").toLocaleLowerCase("de").trim().replace(/\s+/g, " ");
const searchKey = (value: string) => normalize(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("đ", "d");

function Status({ status }: { status?: "attested" | "unverified" }) {
  if (!status) return null;
  return status === "attested"
    ? <span className="ml-2 rounded-full bg-[var(--ok-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--ok)]">Có nguồn</span>
    : <span className="ml-2 rounded-full bg-[var(--warn-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--warn)]">Chưa kiểm</span>;
}

function LexicalList({ entries }: { entries: Entry[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {entries.map((entry) => (
        <li key={entry.id} className={panel + " min-w-0 [overflow-wrap:anywhere]"}>
          <p className="text-sm font-medium text-[var(--brand)]">{categories[entry.kind]}</p>
          <p lang="de" className="mt-1 font-bold">{entry.de}<Status status={entry.status} /></p>
          <p>{entry.vi}</p>
          {entry.grammar && <p className="mt-2 text-sm">{entry.grammar}</p>}
          {entry.examples?.map((example, index) => (
            <div key={index} className="mt-2 border-l-2 border-[var(--border)] pl-3">
              <p lang="de">{example.de}</p>
              {example.vi && <p className="text-sm">{example.vi}</p>}
            </div>
          ))}
        </li>
      ))}
    </ul>
  );
}

export type CardEntry = Pick<Entry, "id" | "de" | "vi" | "grammar" | "examples">;

type CardFilter = "all" | "new" | "again" | "known";
const cardFilters: [CardFilter, string][] = [["all", "Tất cả"], ["new", "Chưa học"], ["again", "Cần ôn lại"], ["known", "Đã thuộc"]];

function shuffled<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function Cards({ entries: source, startAt = 0, onPosition, onOpenSaved }: { entries: CardEntry[]; startAt?: number; onPosition?: (index: number) => void; onOpenSaved?: () => void }) {
  const [index, setIndex] = useState(startAt);
  const [flipped, setFlipped] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [filter, setFilter] = useState<CardFilter>("all");
  const [random, setRandom] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const [queue, setQueue] = useState<CardEntry[] | null>(null);
  const { reviews } = useGoetheProgress();
  const saved = useSavedWords();
  const entries = queue ?? source;
  const entry = entries[index];
  const custom = queue !== null;

  function rebuild(nextFilter: CardFilter, nextRandom: boolean) {
    setFilter(nextFilter);
    setRandom(nextRandom);
    const matches = (item: CardEntry) => {
      const state = wordState(reviews[item.id]);
      return nextFilter === "all" || (nextFilter === "new" ? state === "new" : nextFilter === "known" ? state === "known" : state === "learning");
    };
    const list = source.filter(matches);
    setQueue(nextFilter === "all" && !nextRandom ? null : nextRandom ? shuffled(list) : list);
    setIndex(0);
    setFlipped(false);
    setShowTranslation(false);
  }
  function go(next: number) {
    const target = (next + entries.length) % entries.length;
    setIndex(target);
    if (!custom) onPosition?.(target);
    setFlipped(false);
    setShowTranslation(false);
    setAudioError(false);
  }
  function listen() {
    if (isSpeechSupported()) speakGerman(entry.de);
    else setAudioError(true);
  }
  function grade(remembered: boolean) {
    rateCard(entry.id, remembered ? "Good" : "Again");
    trackWordMistake(entry.id, entry, remembered);
    go(index + 1);
  }
  const showGerman = reverse ? flipped : !flipped;
  const example = entry?.examples?.[0];
  const isSaved = !!entry && saved.includes(entry.id);
  useEffect(() => {
    // Phím tắt: Space lật, ← chưa nhớ, → đã nhớ, P nghe, S lưu
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (quiz || !entry || /INPUT|SELECT|TEXTAREA|BUTTON/.test(target.tagName) && event.key === " " || /INPUT|SELECT|TEXTAREA/.test(target.tagName) || event.ctrlKey || event.metaKey) return;
      if (event.key === " ") { event.preventDefault(); setFlipped(!flipped); }
      else if (event.key === "ArrowRight") grade(true);
      else if (event.key === "ArrowLeft") grade(false);
      else if (event.key.toLowerCase() === "p") listen();
      else if (event.key.toLowerCase() === "s") toggleSaved(entry.id);
      else if (event.key.toLowerCase() === "t" && flipped && example?.vi) setShowTranslation(!showTranslation);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const tab = "flex min-h-11 items-center gap-2 rounded-full px-4 font-semibold border border-[var(--border)]";
  const round = "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]";
  const chip = "min-h-9 rounded-full border border-[var(--border)] px-3 text-sm font-medium";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" aria-label="Kiểu học">
        <button type="button" className={tab + (!quiz ? " bg-[var(--brand)] text-[var(--surface)]" : "")} aria-pressed={!quiz} onClick={() => setQuiz(false)}>Flashcard</button>
        <button type="button" className={tab + (quiz ? " bg-[var(--brand)] text-[var(--surface)]" : "")} aria-pressed={quiz} onClick={() => setQuiz(true)}>Trắc nghiệm</button>
        {onOpenSaved && <button type="button" className={tab + " ml-auto"} onClick={onOpenSaved}><Bookmark size={18} />Từ đã lưu <span className="rounded-full bg-[var(--brand-soft)] px-2 text-sm">{saved.length}</span></button>}
      </div>
      {quiz ? <WordQuiz key={entries.length + ":" + filter + random} entries={entries} /> : !entry
        ? <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">Không có thẻ nào ở mục này. Chọn mục khác ở dưới.</p> : <>
      <div className="flex items-center gap-3">
        <div className="h-2.5 grow overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" aria-label="Tiến độ phiên học" aria-valuemin={1} aria-valuemax={entries.length} aria-valuenow={index + 1}>
          <div className="h-full rounded-full bg-[var(--ok)] transition-all" style={{ width: ((index + 1) / entries.length) * 100 + "%" }} />
        </div>
        <span className="text-sm font-semibold">Thẻ <span>{index + 1} / {entries.length}</span></span>
      </div>
      <div role="button" tabIndex={0} aria-label="Bấm để lật thẻ" onClick={() => setFlipped(!flipped)}
        onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); setFlipped(!flipped); } }}
        style={landscape}
        className="relative flex min-h-[22rem] cursor-pointer flex-col items-center justify-start rounded-3xl p-5 text-center shadow-md sm:min-h-[26rem]">
        <div className="flex w-full items-center justify-between">
          <span className="rounded-full bg-white/70 px-3 py-1 text-sm font-semibold">{showGerman ? "Tiếng Đức" : "Tiếng Việt"} · {flipped ? "Đáp án" : "Câu hỏi"}</span>
          <span className="flex gap-2">
            <button type="button" aria-label="Nghe" onClick={(event) => { event.stopPropagation(); listen(); }} className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80"><Volume2 size={20} /></button>
            <button type="button" aria-pressed={isSaved} aria-label={isSaved ? "Bỏ lưu từ" : "Lưu từ"} onClick={(event) => { event.stopPropagation(); toggleSaved(entry.id); }}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80"><Bookmark size={20} fill={isSaved ? "currentColor" : "none"} /></button>
          </span>
        </div>
        <div className="flex w-full grow flex-col items-center justify-center gap-2 py-4">
          <p lang={showGerman ? "de" : "vi"} className="text-4xl font-extrabold sm:text-5xl">{showGerman ? entry.de : entry.vi}</p>
          {flipped && entry.grammar && <p className="font-medium">{entry.grammar}</p>}
          {flipped && example && <div className="mt-3 w-full max-w-lg rounded-2xl bg-white/75 p-3">
            <div className="flex items-start justify-center gap-2">
              <p lang="de">{example.de}</p>
              {example.vi && <button type="button" aria-pressed={showTranslation} aria-label={showTranslation ? "Ẩn bản dịch ví dụ" : "Xem bản dịch ví dụ"}
                onClick={(event) => { event.stopPropagation(); setShowTranslation(!showTranslation); }}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/80">
                {showTranslation ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>}
            </div>
            {showTranslation && example.vi && <p lang="vi" className="mt-2">{example.vi}</p>}
            {example.ai && <p className="mt-2 text-xs">Ví dụ do AI viết, chưa được kiểm chứng.</p>}
          </div>}
        </div>
        {!flipped && <span className="mb-2 flex items-center gap-2 rounded-full bg-white/85 px-5 py-2.5 font-semibold"><RefreshCw size={18} />Lật thẻ</span>}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Thẻ trước" className={round} onClick={() => go(index - 1)}><Undo2 size={20} /></button>
        <button type="button" onClick={() => grade(false)} className="flex min-h-14 grow items-center justify-center gap-2 rounded-2xl border-2 border-[var(--bad)] bg-[var(--bad-soft)] font-bold text-[var(--bad)]"><X size={20} />Chưa nhớ</button>
        <button type="button" onClick={() => grade(true)} className="flex min-h-14 grow items-center justify-center gap-2 rounded-2xl bg-[var(--ok)] font-bold text-white"><Check size={20} />Đã nhớ</button>
        <button type="button" aria-label="Ngẫu nhiên" aria-pressed={random} className={round + (random ? " bg-[var(--brand)] text-[var(--surface)]" : "")} onClick={() => rebuild(filter, !random)}><Shuffle size={20} /></button>
      </div>
      <p className="hidden flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm opacity-80 sm:flex">
        <span><kbd className="rounded border border-[var(--border)] px-1.5">←</kbd> Chưa nhớ</span>
        <span><kbd className="rounded border border-[var(--border)] px-1.5">Space</kbd> Lật thẻ</span>
        <span><kbd className="rounded border border-[var(--border)] px-1.5">→</kbd> Đã nhớ</span>
        <span><kbd className="rounded border border-[var(--border)] px-1.5">P</kbd> Nghe</span>
        <span><kbd className="rounded border border-[var(--border)] px-1.5">S</kbd> Lưu</span>
        <span><kbd className="rounded border border-[var(--border)] px-1.5">T</kbd> Dịch ví dụ</span>
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Tuỳ chọn thẻ">
        <button type="button" className={chip} onClick={() => go(index + 1)}>Thẻ sau</button>
        <button type="button" className={chip} aria-pressed={!reverse} onClick={() => { setReverse(!reverse); setFlipped(false); }}>{reverse ? "Việt → Đức" : "Đức → Việt"}</button>
        {cardFilters.map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => rebuild(id, random)}
          className={chip + (filter === id ? " bg-[var(--brand-soft)] font-bold" : "")}>{label}</button>)}
      </div>
      {reviews[entry.id] && <p role="status" className="text-center text-sm">Lần ôn tiếp theo: {reviews[entry.id].due}</p>}
      {audioError && <p role="status" className="text-center">Trình duyệt này chưa hỗ trợ đọc thành tiếng.</p>}
      </>}
    </div>
  );
}

export default function GoetheBank({ themes, grammar, redemittel, chains, initialTopic, initialSection }: Props) {
  const [topic, setTopic] = useState(themes.some((item) => item.id === initialTopic) ? initialTopic! : themes[0].id);
  const [section, setSection] = useState<typeof sections[number][0]>(sections.some(([id]) => id === initialSection) ? (initialSection as typeof sections[number][0]) : "vocab");
  const [query, setQuery] = useState("");
  const [coreOnly, setCoreOnly] = useState(false);
  const [kind, setKind] = useState<Entry["kind"] | "all">("all");
  const [dueQueue, setDueQueue] = useState<Entry[] | null>(null);
  const { reviews } = useGoetheProgress();
  const theme = themes.find((item) => item.id === topic) ?? themes[0];
  const filtered = theme.entries.filter((item) =>
    (!coreOnly || item.tier === "core") && (kind === "all" || item.kind === kind) && searchKey(item.de + " " + item.vi).includes(searchKey(query))
  );

  return (
    <section id="kho-hoc" className="scroll-mt-16 space-y-5" aria-label="Học theo chủ đề">
      <div className={panel}>
        <label htmlFor="goethe-topic" className="block font-semibold">Chủ đề</label>
        <select id="goethe-topic" className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2" value={topic}
          onChange={(event) => { setTopic(event.target.value); setQuery(""); setKind("all"); }}>
          {themes.map((item) => <option key={item.id} value={item.id}>{item.vi} · {item.de}</option>)}
        </select>
        <nav className="mt-4 flex flex-wrap gap-2" aria-label="Chế độ học">
          {sections.map(([id, label]) => (
            <button key={id} className={button + (id === section ? " bg-[var(--brand-soft)] text-[var(--brand)]" : "")}
              type="button" aria-pressed={section === id} onClick={() => setSection(id)}>{label}</button>
          ))}
        </nav>
      </div>
      <h2 className="text-2xl font-bold">{theme.vi} <span lang="de" className="block text-base font-medium">{theme.de}</span></h2>
      {(section === "vocab" || section === "cards") && <>
        <p>Học chủ động bằng cách tự dùng từ trong câu hoặc gõ tiếng Đức. Học tiếp nhận bằng cách nhận diện nghĩa khi đọc, nghe và lật mặt Đức → Việt.</p>
        <label className="flex gap-2"><input type="checkbox" checked={coreOnly} onChange={(event) => setCoreOnly(event.target.checked)} />Chỉ kho từ chuẩn hóa bàn giao</label>
        <div className="flex flex-wrap gap-3">
          <label className="grow">Tìm trong chủ đề
            <input value={query} onChange={(event) => setQuery(event.target.value)} className={button + " mt-1 block w-full bg-[var(--surface)]"} placeholder="Tiếng Đức hoặc tiếng Việt" />
          </label>
          <label>Loại từ/cụm
            <select value={kind} onChange={(event) => setKind(event.target.value as typeof kind)} className={button + " mt-1 block bg-[var(--surface)]"}>
              <option value="all">Tất cả</option>
              {Object.entries(categories).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        </div>
        {section === "vocab" && <>
          <p role="status">{filtered.length} mục</p>
          {filtered.length ? <LexicalList entries={filtered} /> : <p>Không tìm thấy mục phù hợp.</p>}
        </>}
        {section === "cards" && <>
          <label className="flex gap-2"><input type="checkbox" checked={dueQueue !== null} onChange={(event) =>
            setDueQueue(event.target.checked ? [...themes.flatMap((item) => item.entries), ...grammar].filter((entry) => reviews[entry.id]?.due <= day()) : null)
          } />Ôn các thẻ đến hạn trong kho</label>
          <Cards key={theme.id + ":" + kind + ":" + query + ":" + coreOnly + ":" + (dueQueue !== null)} entries={dueQueue ?? filtered} />
        </>}
      </>}
      {section === "ideas" && <>
        <div className="mx-auto max-w-xl rounded-2xl bg-[var(--brand-soft)] p-5 text-center font-bold" lang="de">{theme.question}</div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {theme.ideas.map((idea) => <li className={panel} key={idea.type}>
            <h3 className="font-bold text-[var(--brand)]">{idea.type}</h3>
            <p className="mt-2 font-medium" lang="de">{idea.de}</p><p className="mt-1">{idea.vi}</p>
          </li>)}
        </ul>
        <ul className="grid gap-2 sm:grid-cols-2">
          {theme.subtopics.map((item) => <li key={item.id} className="rounded-lg bg-[var(--brand-soft)] px-4 py-2"><span lang="de">{item.de}</span> · {item.vi}</li>)}
        </ul>
        {theme.sourceTopics.length ? <ul className="flex flex-wrap gap-3">
          {theme.sourceTopics.map((item) => <li key={item.id}>
            <Link className="underline" href={"/goethe-b2/mindmap/" + item.id}>Mindmap · {item.vi}</Link>
          </li>)}
        </ul> : theme.existingMindmap && <Link className="inline-block underline" href={"/topics/" + theme.id}>Mở mindmap từ vựng chi tiết</Link>}
        {theme.sourceTopics.some((item) => item.id === theme.id) && <Link className="underline" href={"/goethe-b2/bai-tap?topic=" + theme.id}>Bài tập theo chủ đề</Link>}
      </>}
      {section === "grammar" && <LexicalList entries={grammar} />}
      {section === "upgrade" && <>
        <p>Chọn cách diễn đạt theo tình huống. Các mức dưới đây là gợi ý luyện tập theo ngữ cảnh. Từ nền tảng A1–A2 và vốn từ B1 vẫn hữu ích trong bài thi. Ở B2, hãy ưu tiên chọn đúng từ, kết hợp tự nhiên và lập luận rõ.</p>
        {[...chains].sort((a, b) => Number(b.themeId === topic) - Number(a.themeId === topic)).map((chain) => <article key={chain.id} className={panel}>
          <dl className="grid gap-3 sm:grid-cols-3">
            {(["a2", "b1", "b2"] as const).map((level) => <div key={level}>
              <dt className="font-bold uppercase text-[var(--brand)]">{level}</dt><dd lang="de">{chain[level]}</dd>
            </div>)}
          </dl>
          <p className="mt-3">{chain.vi}</p><p lang="de" className="italic">{chain.example}</p>
          {chain.exampleVi && <p>{chain.exampleVi}</p>}{chain.note && <p className="mt-2 text-sm font-medium">{chain.note}</p>}
        </article>)}
        <Link className="inline-block underline" href="/nang-cap-tu#bang-nang-cap">Mở bảng cặp từ A1/A2–B2</Link>
      </>}
      {section === "redemittel" && <ul className="grid gap-3 sm:grid-cols-2">
        {redemittel.map((item) => <li className={panel} key={item.id}>
          <p className="text-sm font-semibold text-[var(--brand)]">{item.skill}</p>
          <p lang="de" className="mt-1 font-bold">{item.de}<Status status={(item as { status?: "attested" | "unverified" }).status} /></p><p>{item.vi}</p>
          {item.function && <p className="mt-2 text-sm">{item.function}</p>}
        </li>)}
      </ul>}
    </section>
  );
}
