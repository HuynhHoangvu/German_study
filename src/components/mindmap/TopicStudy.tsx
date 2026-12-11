"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ChevronDown, ChevronRight, Eye, EyeOff, Volume2, X } from "lucide-react";
import type { Topic, VocabNode } from "@/types/topic";
import MindMap from "@/components/mindmap/MindMap";
import NodeDetailPanel from "@/components/mindmap/NodeDetailPanel";
import { Cards, type CardEntry } from "@/components/goethe/GoetheBank";
import { migrateOldWordStatus, setWordState, useGoetheProgress, wordState, type WordState as VocabState } from "@/lib/goetheProgress";
import { markNodeStudied } from "@/lib/progress";
import { speakGerman } from "@/lib/speech";
import { setResume, useResume } from "@/lib/resume";

type Mode = "mindmap" | "list" | "cards";
type Filter = "all" | VocabState;

const modes: [Mode, string][] = [["mindmap", "Mindmap"], ["list", "Danh sách"], ["cards", "Flashcard"]];
const states: [VocabState, string][] = [["new", "Chưa thuộc"], ["learning", "Đang nhớ"], ["known", "Đã thuộc"]];
const stateDot: Record<VocabState, string> = { new: "bg-[var(--border)]", learning: "bg-[var(--warn)]", known: "bg-[var(--ok)]" };
const article = (label: string) => label.startsWith("der ") ? "text-blue-600 dark:text-blue-400" : label.startsWith("die ") ? "text-rose-600 dark:text-rose-400" : label.startsWith("das ") ? "text-emerald-600 dark:text-emerald-400" : "";

function leaves(node: VocabNode): VocabNode[] {
  return node.children?.length ? node.children.flatMap(leaves) : [node];
}

const query = "(max-width: 768px)";
function useIsMobile() {
  return useSyncExternalStore(
    (fn) => { const q = window.matchMedia(query); q.addEventListener("change", fn); return () => q.removeEventListener("change", fn); },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export default function TopicStudy({ topic }: { topic: Topic }) {
  const mobile = useIsMobile();
  const [picked, setPicked] = useState<Mode | null>(null);
  const mode = picked ?? (mobile ? "list" : "mindmap");
  const { reviews } = useGoetheProgress();
  const wid = (node: VocabNode) => topic.slug + ":" + node.id;
  const status = useMemo(() => Object.fromEntries(Object.entries(reviews).filter(([id]) => id.startsWith(topic.slug + ":")).map(([id, review]) => [id.slice(topic.slug.length + 1), wordState(review)])) as Record<string, VocabState>, [reviews, topic.slug]);
  useEffect(() => { migrateOldWordStatus(); }, []);
  const [filter, setFilter] = useState<Filter>("all");
  const [hideMeaning, setHideMeaning] = useState(false);
  const resume = useResume().vocab;
  const resumed = resume?.slug === topic.slug ? resume : undefined;
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set(topic.root.children?.[0] ? [topic.root.children[0].id] : []));
  const [restored, setRestored] = useState(false);
  if (resumed && !restored) {
    setRestored(true);
    setOpenIds((prev) => new Set(prev).add(resumed.group));
  }
  const [selected, setSelected] = useState<VocabNode | null>(null);
  const [focus, setFocus] = useState<VocabNode | null>(null);

  const all = useMemo(() => leaves(topic.root).filter((node) => node.id !== topic.root.id), [topic]);
  const known = all.filter((node) => status[node.id] === "known").length;
  const entries: CardEntry[] = useMemo(() => all.map((node) => ({
    id: topic.slug + ":" + node.id,
    de: node.label,
    vi: node.meaning ?? node.definition ?? "",
    examples: node.examples,
  })), [all, topic.slug]);
  const visible = (node: VocabNode) => filter === "all" || (status[node.id] ?? "new") === filter;

  function toggle(id: string) {
    setOpenIds((prev) => { const next = new Set(prev); if (!next.delete(id)) next.add(id); return next; });
  }
  function open(node: VocabNode, group: VocabNode) {
    setSelected(node);
    const nextKnown = all.filter((item) => status[item.id] === "known").length;
    setResume({ vocab: { slug: topic.slug, title: topic.title, group: group.id, groupLabel: group.label, node: node.id, label: node.label, known: nextKnown, total: all.length } });
    markNodeStudied(topic.slug, node.id);
    if (!status[node.id]) setWordState(wid(node), "learning");
    speakGerman(node.label);
  }

  function renderNode(node: VocabNode, depth: number, group: VocabNode = node) {
    if (node.children?.length) {
      const items = leaves(node);
      const shown = items.filter(visible);
      if (!shown.length) return null;
      const isOpen = openIds.has(node.id);
      const done = items.filter((item) => status[item.id] === "known").length;
      return (
        <div key={node.id} className={depth ? "ml-3 border-l border-[var(--border)] pl-3" : "rounded-2xl border border-[var(--border)] bg-[var(--surface)]"}>
          <button type="button" aria-expanded={isOpen} onClick={() => toggle(node.id)}
            className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left">
            {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            <span className="flex-1 text-base font-semibold" style={{ color: depth ? undefined : topic.color }}>
              {node.label}{node.meaning && <span className="ml-2 text-sm font-normal opacity-70">{node.meaning}</span>}
            </span>
            <span className="text-sm opacity-70">{done}/{items.length}</span>
          </button>
          {isOpen && <div className="space-y-1 pb-2">
            {depth === 0 && <button type="button" onClick={() => setFocus(node)} className="ml-3 min-h-11 rounded-xl border border-[var(--border)] px-4 text-sm font-semibold">Học riêng nhóm này ({items.filter((item) => item.meaning).length} từ)</button>}{node.children.map((child) => renderNode(child, depth + 1, group))}</div>}
        </div>
      );
    }
    if (!visible(node)) return null;
    const state = status[node.id] ?? "new";
    return (
      <button key={node.id} type="button" onClick={() => open(node, group)}
        className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-[var(--brand-soft)]">
        <span className={"h-3 w-3 shrink-0 rounded-full " + (resumed?.node === node.id ? "ring-2 ring-[var(--accent)] ring-offset-2 " : "") + stateDot[state]} aria-label={states.find(([id]) => id === state)![1]} />
        <span className="flex-1">
          <span className={"text-base font-semibold " + article(node.label)} lang="de">{node.label}</span>
          {node.meaning && !hideMeaning && <span className="block text-sm opacity-70">{node.meaning}</span>}
        </span>
      </button>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {modes.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={mode === id} onClick={() => setPicked(id)}
            className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-semibold">{label}</button>
        ))}
        <span className="ml-auto text-sm font-semibold">{known}/{all.length} từ đã thuộc</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[var(--brand-soft)]" role="progressbar" aria-valuenow={known} aria-valuemax={all.length}>
        <div className="h-full bg-[var(--ok)]" style={{ width: (all.length ? (known / all.length) * 100 : 0) + "%" }} />
      </div>

      {mode === "mindmap" && <MindMap key={topic.slug} topic={topic} />}
      {mode === "cards" && <Cards key={topic.slug} entries={entries.filter((e) => e.vi)} />}
      {mode === "list" && focus && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setFocus(null)} className="min-h-11 rounded-xl border border-[var(--border)] px-4 font-semibold">← Tất cả nhóm</button>
            <p className="font-semibold" style={{ color: topic.color }}>{focus.label}</p>
          </div>
          <Cards key={focus.id} entries={entries.filter((entry) => entry.vi && leaves(focus).some((node) => wid(node) === entry.id))}
            onPosition={() => setResume({ vocab: { slug: topic.slug, title: topic.title, group: focus.id, groupLabel: focus.label, node: "", label: focus.label, known, total: all.length } })} />
        </div>
      )}
      {mode === "list" && !focus && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {([["all", "Tất cả"], ...states] as [Filter, string][]).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
                className="min-h-11 rounded-full border border-[var(--border)] px-4 text-sm font-semibold">{label}</button>
            ))}
            <button type="button" onClick={() => setHideMeaning(!hideMeaning)}
              className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] px-4 text-sm font-semibold">
              {hideMeaning ? <Eye size={16} /> : <EyeOff size={16} />}{hideMeaning ? "Hiện nghĩa" : "Ẩn nghĩa"}
            </button>
          </div>
          <div className="space-y-2">{(topic.root.children ?? []).map((child) => renderNode(child, 0))}</div>
        </>
      )}

      {selected && mode !== "mindmap" && (
        <div className="fixed inset-x-0 bottom-0 z-40 max-h-[75vh] overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xl md:inset-x-auto md:bottom-4 md:right-4 md:w-96 md:rounded-3xl">
          <div className="mb-3 flex items-center gap-2">
            <button type="button" onClick={() => speakGerman(selected.label)} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] px-3 font-semibold"><Volume2 size={16} />Nghe</button>
            <button type="button" onClick={() => setSelected(null)} aria-label="Đóng" className="ml-auto flex h-11 w-11 items-center justify-center rounded-full"><X size={20} /></button>
          </div>
          <NodeDetailPanel vocab={selected} color={topic.color} />
          <div className="mt-3 grid grid-cols-3 gap-2" aria-label="Trạng thái học">
            {states.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={(status[selected.id] ?? "new") === id}
                onClick={() => setWordState(wid(selected), id)}
                className="min-h-11 rounded-xl border border-[var(--border)] text-sm font-semibold">{label}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
