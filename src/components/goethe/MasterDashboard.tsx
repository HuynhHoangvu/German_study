"use client";

import Link from "next/link";
import { useState } from "react";
import type { handoff } from "@/data/goethe/handoff";
import { placement } from "@/data/goethe/diagnostic";
import { speakGerman, isSpeechSupported } from "@/lib/speech";
import { day, daysUntil, reviewError, savePlan, saveResults, toggleTask, useGoetheProgress } from "@/lib/goetheProgress";

const panel = "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5";
const control = "rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2";
const primary = "rounded-lg bg-[var(--brand)] px-4 py-2 font-semibold text-white disabled:opacity-50";
const sections = {
  lesen: "Lesen · Đọc", hoeren: "Hören · Nghe", schreiben: "Schreiben · Viết", sprechen: "Sprechen · Nói",
} as const;

function Placement() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const [audioMessage, setAudioMessage] = useState("");
  function grade() {
    const wrong = placement.flatMap((item, index) => answers[index] === item.answer ? [] : [{
      id: "placement:" + index, kind: item.kind, prompt: item.prompt, solution: item.choices[item.answer], explanation: item.reason,
    }]);
    const count = (from: number, to: number) => placement.slice(from, to).filter((item, offset) => answers[from + offset] === item.answer).length;
    saveResults([
      { source: "diagnostic", skill: "lesen", points: count(6, 9), total: 3 },
      { source: "diagnostic", skill: "hoeren", points: count(9, 12), total: 3 },
    ], wrong);
    setChecked(true);
  }
  return <section id="kiem-tra" className={panel + " scroll-mt-32"}>
    <h2 className="text-xl font-bold">Kiểm tra đầu vào</h2>
    <p className="mt-2">12 câu về ngữ pháp, từ vựng, đọc và nghe. Kết quả giúp chọn nội dung ôn trước.</p>
    <details className="mt-3">
      <summary className="cursor-pointer font-semibold">Mở bài kiểm tra</summary>
      <div className="mt-4 space-y-5">
        {placement.map((item, index) => <fieldset className="border-t border-[var(--border)] pt-3" key={item.prompt}>
          <legend lang="de" className="pr-2 font-semibold">{index + 1}. {item.prompt}</legend>
          {item.audio && <button type="button" className={control + " mb-2"} onClick={() => {
            if (isSpeechSupported()) speakGerman(item.audio);
            else setAudioMessage("Thiết bị chưa hỗ trợ giọng đọc. Hãy để câu này trống hoặc thử trên thiết bị khác.");
          }}>Nghe đoạn {index - 8}</button>}
          {item.choices.map((choice, offset) => <label key={choice} lang="de" className="flex gap-2 py-1">
            <input type="radio" name={"placement:" + index} checked={answers[index] === offset} disabled={checked}
              onChange={() => setAnswers((before) => ({ ...before, [index]: offset }))} />{choice}
          </label>)}
          {checked && <p className="mt-1"><b lang="de">{item.choices[item.answer]}</b> · {item.reason}</p>}
        </fieldset>)}
        {audioMessage && <p role="status">{audioMessage}</p>}
        {checked ? <div className="flex flex-wrap gap-3">
          <b role="status">{placement.filter((item, index) => answers[index] === item.answer).length}/{placement.length} câu đúng</b>
          <button type="button" className={control} onClick={() => { setAnswers({}); setChecked(false); }}>Làm lại kiểm tra</button>
        </div> : <button type="button" className={primary} onClick={grade} disabled={!Object.keys(answers).length}>Chấm kiểm tra đầu vào</button>}
      </div>
    </details>
  </section>;
}

function ErrorBook() {
  const { errors } = useGoetheProgress();
  const [onlyDue, setOnlyDue] = useState(true);
  const items = Object.values(errors).filter((item) => !onlyDue || item.due <= day())
    .sort((a, b) => Number(a.fixed) - Number(b.fixed) || b.count - a.count);
  return <section id="so-loi" className={panel + " scroll-mt-32"}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-bold">Fehlerbuch · Sổ lỗi sai</h2>
      <label className="flex gap-2"><input type="checkbox" checked={onlyDue} onChange={(event) => setOnlyDue(event.target.checked)} />Chỉ lỗi đến hạn</label>
    </div>
    {items.length === 0 && <p className="mt-3">Chưa có lỗi cần ôn. Lỗi từ bài kiểm tra và đề luyện sẽ xuất hiện tại đây.</p>}
    <ul className="mt-4 space-y-3">
      {items.map((item) => <li key={item.id} className="rounded-xl border border-[var(--border)] p-3">
        <p className="text-sm text-[var(--brand)]">{item.kind} · {item.count} lần · ôn {item.due}</p>
        <p className="my-1 font-semibold" lang="de">{item.prompt}</p>
        <details>
          <summary className="cursor-pointer">Đối chiếu đáp án</summary>
          <p className="mt-2 font-semibold" lang="de">{item.solution}</p><p>{item.explanation}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={control} onClick={() => reviewError(item.id, true)}>Đã sửa · ôn sau 7 ngày</button>
            <button type="button" className={control} onClick={() => reviewError(item.id, false)}>Cần ôn lại ngày mai</button>
          </div>
        </details>
      </li>)}
    </ul>
  </section>;
}

export default function MasterDashboard({ plans, topics, placementResources }: {
  plans: typeof handoff.plans; topics: typeof handoff.topics; placementResources: Record<string, { topic: string | null; label: string }>;
}) {
  const { plan, reviews, errors, results, tasks, activity } = useGoetheProgress();
  const [days, setDays] = useState(14);
  const [minutes, setMinutes] = useState(60);
  const [custom, setCustom] = useState("");
  const today = day();
  const dueCards = Object.values(reviews).filter((review) => review.due <= today).length;
  const dueErrors = Object.values(errors).filter((error) => error.due <= today).length;
  const latest = (skill: keyof typeof sections) => results.findLast((item) => item.skill === skill && item.source !== "diagnostic");
  const weak = (["lesen", "hoeren"] as const).map((skill) => ({
    skill, result: latest(skill) ?? results.findLast((item) => item.skill === skill && item.source === "diagnostic"),
  })).filter((item) => item.result).sort((a, b) => (a.result!.points / a.result!.total) - (b.result!.points / b.result!.total))[0];
  const dailyMinutes = plan?.minutes ?? minutes;
  const vocabMinutes = Math.round(dailyMinutes * 0.25);
  const grammarMinutes = Math.round(dailyMinutes * 0.15);
  const receptiveMinutes = Math.round(dailyMinutes * 0.25);
  const daysInPlan = plan ? Math.round((Date.parse(plan.target) - Date.parse(plan.started)) / 86_400_000) : 0;
  const dayNumber = plan ? Math.max(1, Math.round((Date.parse(today) - Date.parse(plan.started)) / 86_400_000) + 1) : 0;
  const importedDay = plans.find((item) => item.plan_days === daysInPlan && item.day === dayNumber);
  const daily = [
    { id: "vocab", time: vocabMinutes, title: dueCards ? "Ôn " + dueCards + " thẻ đến hạn" : "Học từ mới theo chủ đề", href: "/goethe-b2" },
    { id: "grammar", time: grammarMinutes, title: dueErrors ? "Ôn " + dueErrors + " lỗi đến hạn" : "Ôn giới từ và Redemittel", href: dueErrors ? "#so-loi" : "/goethe-b2" },
    { id: "input", time: receptiveMinutes, title: weak ? "Luyện " + sections[weak.skill] : "Làm kiểm tra đầu vào", href: weak ? "/goethe-b2/de-thi" : "#kiem-tra" },
    { id: "output", time: dailyMinutes - vocabMinutes - grammarMinutes - receptiveMinutes, title: "Viết hoặc nói theo đề", href: "/goethe-b2/de-thi" },
  ];
  const tracked = tasks[today] ?? [];
  const xp = Object.values(activity).reduce((sum, value) => sum + value, 0);
  let streak = 0;
  const first = activity[today] > 0 ? 0 : -1;
  while (activity[day(first - streak)] > 0) streak++;

  return <div className="space-y-6">
    <header className="rounded-3xl bg-[#17365d] p-6 text-white sm:p-9">
      <p className="font-medium text-blue-200">Deutsch Lernsystem</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-5xl">GOETHE B2 MASTER</h1>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link className="rounded-lg bg-white px-4 py-2 font-semibold text-[#17365d]" href="/goethe-b2">Kho kiến thức</Link>
        <Link className="rounded-lg border border-blue-200 px-4 py-2" href="/goethe-b2/de-thi">Đề luyện B2</Link>
        <Link className="rounded-lg border border-blue-200 px-4 py-2" href="/goethe-b2/sprachcoach">Sprachcoach</Link>
      </div>
    </header>
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {[
        ["Còn lại đến ngày thi", plan ? daysUntil(plan.target) + " ngày" : "Chưa đặt"],
        ["Thẻ đã ôn", Object.keys(reviews).length], ["Ngày học liên tiếp", streak], ["Điểm hoạt động", xp + " XP"],
      ].map(([label, value]) => <div className={panel} key={label}><dt>{label}</dt><dd className="text-xl font-bold">{value}</dd></div>)}
    </dl>
    <section className={panel}>
      <h2 className="text-xl font-bold">Lộ trình ôn</h2>
      {plan && <p className="mt-2">Ngày thi {plan.target} · {plan.minutes} phút/ngày · khoảng {Math.round(daysUntil(plan.target) * plan.minutes / 6) / 10} giờ còn lại.</p>}
      <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); savePlan(custom || day(days), minutes); }}>
        <label>Thời gian ôn<select className={control + " mt-1 block"} value={days} onChange={(event) => setDays(Number(event.target.value))}>
          {[7, 14, 21, 30, 60].map((number) => <option key={number} value={number}>{number} ngày</option>)}
        </select></label>
        <label>Phút mỗi ngày<select className={control + " mt-1 block"} value={minutes} onChange={(event) => setMinutes(Number(event.target.value))}>
          {[30, 60, 90, 120, 180].map((number) => <option key={number} value={number}>{number} phút</option>)}
        </select></label>
        <label>Hoặc chọn ngày thi<input className={control + " mt-1 block max-w-full"} type="date" min={today} value={custom} onChange={(event) => setCustom(event.target.value)} /></label>
        <button className={primary}>Lưu lộ trình</button>
      </form>
      {plan && <>
        <p className="mt-4 font-semibold">Hôm nay · {tracked.length}/{daily.length} nhiệm vụ</p>
        <progress className="mt-2 w-full" max={daily.length} value={tracked.length} aria-label="Tiến độ hôm nay" />
        <ul className="mt-2 divide-y divide-[var(--border)]">
          {daily.map((item) => <li key={item.id} className="flex flex-wrap items-center gap-2 py-2">
            <input type="checkbox" aria-label={"Hoàn thành " + item.title} checked={tracked.includes(item.id)} onChange={() => toggleTask(item.id)} />
            <Link className="underline" href={item.href}>{item.title}</Link><span className="ml-auto">{item.time} phút</span>
          </li>)}
        </ul>
      </>}
    </section>
    {importedDay && <section className={panel}>
      <h2 className="text-xl font-bold">Nội dung ngày {importedDay.day} · Lộ trình {importedDay.plan_days} ngày</h2>
      <p className="mt-2">{importedDay.topic_ids.map((id) => topics.find((topic) => topic.id === id)?.vi ?? id).join(" · ")}</p>
      <ol className="mt-4 list-decimal space-y-3 pl-5">
        {importedDay.activities.map((activity) => <li key={activity.task_vi}>
          <p>{activity.task_vi} <span className="text-sm">({activity.minutes} phút theo bài gốc)</span></p>
          <ul className="mt-1 flex flex-wrap gap-3">
            {activity.resource_ids.map((id) => {
              if (id.startsWith("M01:")) return <li key={id}><Link className="underline" href="/goethe-b2/de-thi/m01">Đề M01 · {id.slice(4)}</Link></li>;
              if (id === "source:goethe_practice") return <li key={id}><a className="underline" href="https://www.goethe.de/ins/de/de/prf/gzb2/ue9.html">Luyện đề Goethe</a></li>;
              const resource = placementResources[id];
              if (!resource) return null;
              return <li key={id}><Link className="underline" href={"/goethe-b2/bai-tap?topic=" + (resource.topic ?? "grammar") + "#" + id}>{resource.label}</Link></li>;
            })}
          </ul>
        </li>)}
      </ol>
    </section>}
    <section className={panel}>
      <h2 className="text-xl font-bold">Năng lực qua bài luyện</h2>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        {Object.entries(sections).map(([id, label]) => {
          const item = latest(id as keyof typeof sections);
          return <div className="rounded-lg bg-[var(--brand-soft)] p-3" key={id}>
            <dt>{label}</dt><dd className="font-bold">{item ? item.points + "/" + item.total + (item.source === "manual" ? " · thủ công" : " · bài mô phỏng") : "Chưa có kết quả"}</dd>
          </div>;
        })}
      </dl>
      {weak && <p className="mt-3">Ưu tiên {sections[weak.skill]} dựa trên bài luyện hoặc bài kiểm tra đầu vào gần nhất.</p>}
      {results.length > 0 && <details className="mt-3">
        <summary className="cursor-pointer">Lịch sử kết quả</summary>
        <ul className="mt-2 space-y-2">{results.slice(-15).reverse().map((result, index) =>
          <li key={result.date + result.skill + index}>{sections[result.skill]} · {result.points}/{result.total} · {new Date(result.date).toLocaleDateString("vi-VN")}{result.source === "diagnostic" ? " · đầu vào" : ""}</li>
        )}</ul>
      </details>}
    </section>
    <Placement />
    <ErrorBook />
  </div>;
}
