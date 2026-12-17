"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { day, rateCard, trackWordMistake, useGoetheProgress, wordState, type Rating } from "@/lib/goetheProgress";
import { Bookmark, Eye, EyeOff } from "lucide-react";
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

export function Cards({ entries: source, startAt = 0, onPosition }: { entries: CardEntry[]; startAt?: number; onPosition?: (index: number) => void }) {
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
  const showGerman = reverse ? flipped : !flipped;
  const example = entry?.examples?.[0];
  useEffect(() => {
    // Phím tắt: ← → đổi thẻ, P nghe, 1-4 chấm (sau khi lật)
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (!entry || /INPUT|SELECT|TEXTAREA/.test(target.tagName) || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowRight") go(index + 1);
      else if (event.key === "ArrowLeft") go(index - 1);
      else if (event.key.toLowerCase() === "p") listen();
      else if (event.key.toLowerCase() === "s") toggleSaved(entry.id);
      else if (flipped && "1234".includes(event.key)) {
        const rating = (["Again", "Hard", "Good", "Easy"] as Rating[])["1234".indexOf(event.key)];
        rateCard(entry.id, rating);
        trackWordMistake(entry.id, entry, rating === "Good" || rating === "Easy");
        go(index + 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  return (
    <div className="space-y-4">
      <div className="flex gap-2" aria-label="Kiểu học">
        <button type="button" className={button} aria-pressed={!quiz} onClick={() => setQuiz(false)}>Thẻ</button>
        <button type="button" className={button} aria-pressed={quiz} onClick={() => setQuiz(true)}>Trắc nghiệm</button>
      </div>
      {quiz ? <WordQuiz key={entries.length + ":" + filter + random} entries={entries} /> : <>
      {entry && <div className="h-2 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" aria-label="Tiến độ phiên học" aria-valuemin={1} aria-valuemax={entries.length} aria-valuenow={index + 1}>
        <div className="h-full rounded-full bg-[var(--brand)] transition-all" style={{ width: ((index + 1) / entries.length) * 100 + "%" }} />
      </div>}
      <div className="flex flex-wrap items-center gap-2">
        <button className={button} type="button" aria-pressed={!reverse} onClick={() => { setReverse(false); setFlipped(false); }}>Đức → Việt</button>
        <button className={button} type="button" aria-pressed={reverse} onClick={() => { setReverse(true); setFlipped(false); }}>Việt → Đức</button>
        <button className={button} type="button" aria-pressed={random} onClick={() => rebuild(filter, !random)}>Ngẫu nhiên</button>
      </div>
      <div className="flex flex-wrap items-center gap-2" aria-label="Lọc thẻ để ôn">
        {cardFilters.map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => rebuild(id, random)}
          className="min-h-11 rounded-full border border-[var(--border)] px-4 text-sm font-semibold">{label}</button>)}
      </div>
      {!entry ? <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">Không có thẻ nào ở mục này. Chọn mục khác ở trên.</p> : <>
      <div role="button" tabIndex={0} aria-label="Bấm để lật thẻ" onClick={() => setFlipped(!flipped)}
        onKeyDown={(event) => { if (event.key === " " || event.key === "Enter") { event.preventDefault(); setFlipped(!flipped); } }}
        className="relative flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-sm">
        <button type="button" aria-pressed={saved.includes(entry.id)} aria-label={saved.includes(entry.id) ? "Bỏ lưu từ" : "Lưu từ"}
          onClick={(event) => { event.stopPropagation(); toggleSaved(entry.id); }}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)]">
          <Bookmark size={20} fill={saved.includes(entry.id) ? "currentColor" : "none"} />
        </button>
        <span className="mb-4 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-bold uppercase tracking-wide">{flipped ? "Đáp án" : "Câu hỏi"}</span>
        <p lang={showGerman ? "de" : "vi"} className="text-3xl font-bold">{showGerman ? entry.de : entry.vi}</p>
        {flipped && entry.grammar && <p className="mt-3">{entry.grammar}</p>}
        {flipped && example && <div className="mt-4 w-full border-t border-[var(--border)] pt-3">
          <div className="flex items-start justify-center gap-2">
            <p lang="de">{example.de}</p>
            {example.vi && <button type="button" aria-pressed={showTranslation} aria-label={showTranslation ? "Ẩn bản dịch ví dụ" : "Xem bản dịch ví dụ"}
              onClick={(event) => { event.stopPropagation(); setShowTranslation(!showTranslation); }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)]">
              {showTranslation ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>}
          </div>
          {showTranslation && example.vi && <p lang="vi" className="mt-2 text-neutral-500">{example.vi}</p>}
          {example.ai && <p className="mt-2 text-xs text-neutral-500">Ví dụ do AI viết, chưa được kiểm chứng.</p>}
        </div>}
        <span className="mt-6 text-sm opacity-70">Bấm vào thẻ để lật · ← → đổi thẻ · P nghe · S lưu{flipped ? " · 1-4 chấm" : ""}</span>
      </div>
      <div className="flex items-center justify-center gap-3">
        <button className={button} type="button" aria-label="Thẻ trước" onClick={() => go(index - 1)}>‹</button>
        <span className="min-w-20 text-center font-semibold">{index + 1} / {entries.length}</span>
        <button className={button} type="button" aria-label="Thẻ sau" onClick={() => go(index + 1)}>›</button>
        <button className={button} type="button" onClick={listen}>Nghe</button>
      </div>
      {flipped && <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Lập lịch ôn">
        {([["Again", "Quên"], ["Hard", "Khó"], ["Good", "Nhớ"], ["Easy", "Dễ"]] as [Rating, string][]).map(([rating, label]) =>
          <button key={rating} type="button" className={button} onClick={() => {
            rateCard(entry.id, rating);
            trackWordMistake(entry.id, entry, rating === "Good" || rating === "Easy");
            go(index + 1);
          }}>{label}</button>
        )}
      </div>}
      {reviews[entry.id] && <p role="status" className="text-center text-sm">Lần ôn tiếp theo: {reviews[entry.id].due}</p>}
      {audioError && <p role="status" className="text-center">Trình duyệt này chưa hỗ trợ đọc thành tiếng.</p>}
      </>}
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
