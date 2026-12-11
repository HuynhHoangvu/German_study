"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { CandidatePaper, CandidatePart, ObjectiveReview } from "@/data/goethe/candidate";
import type { ProductiveTask } from "@/data/goethe/exam";
import rubric from "@/data/goethe/handoff-v1/exam/scoring.json";
import { isSpeechSupported, speakGerman } from "@/lib/speech";
import { objectivePoints, saveAttempt, saveResults, useGoetheProgress, type Attempt } from "@/lib/goetheProgress";

const skills = {
  lesen: { label: "Lesen", minutes: 65 },
  hoeren: { label: "Hören", minutes: 40 },
  schreiben: { label: "Schreiben", minutes: 75 },
  sprechen: { label: "Sprechen", minutes: 15 },
} as const;

const box = "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6";
const button = "rounded-lg border border-[var(--border)] px-3 py-2 font-medium hover:bg-[var(--brand-soft)] disabled:opacity-50";
const blank: Attempt = { answers: {}, submitted: false };
const scale = (points: number) => points >= 90 ? "Sehr gut" : points >= 80 ? "Gut" : points >= 70 ? "Befriedigend" : points >= 60 ? "Ausreichend" : "Nicht bestanden";

function useTimer(deadline?: number) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!deadline) return;
    const clock = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(clock);
  }, [deadline]);
  return deadline && now ? Math.max(0, Math.ceil((deadline - now) / 1000)) : undefined;
}

function AudioTrack({ countTracks, scripts, attempt, id, examId, partIndex, expected, strict, locked }: {
  countTracks: number; scripts: string[]; attempt: Attempt; id: string; examId: string; partIndex: number; expected: number; strict: boolean; locked: boolean;
}) {
  const [error, setError] = useState("");
  const [rate, setRate] = useState(1);
  const [playing, setPlaying] = useState<number | null>(null);
  const playback = useRef<HTMLAudioElement>(null);
  useEffect(() => () => {
    playback.current?.pause();
    if (isSpeechSupported()) window.speechSynthesis.cancel();
  }, []);
  function halt() {
    playback.current?.pause();
    if (isSpeechSupported()) window.speechSynthesis.cancel();
    setPlaying(null);
  }
  return <>
    <p className="mb-2 text-sm">Audio tiếng Đức tổng hợp từ kịch bản gốc · {expected} lượt nghe {strict ? "tối đa" : "gợi ý"} mỗi đoạn.</p>
    {!strict && <label className="mb-2 block">Tốc độ <select className={button} value={rate} onChange={(event) => setRate(Number(event.target.value))}>
      <option value={0.75}>Chậm</option><option value={1}>Vừa</option><option value={1.15}>Nhanh</option>
    </select></label>}
    <div className="mb-4 flex flex-wrap gap-2">
      {Array.from({ length: countTracks }, (_, index) => {
        const track = scripts[index];
        const trackId = partIndex + ":" + index;
        const used = attempt.plays?.[trackId] ?? 0;
        return <button key={index} type="button" className={button} disabled={strict && (locked || used >= expected || playing !== null)} onClick={() => {
          halt();
          setError("");
          const player = new Audio("/goethe-audio/" + examId + "/" + (partIndex + 1) + "-" + (index + 1) + ".mp3");
          playback.current = player;
          player.playbackRate = rate;
          player.onended = () => { if (playback.current === player) setPlaying(null); };
          setPlaying(index);
          function count() {
            saveAttempt(id, (previous) => ({ ...previous, plays: { ...previous.plays, [trackId]: (previous.plays?.[trackId] ?? 0) + 1 } }));
          }
          void player.play().then(count, () => {
            if (playback.current !== player) return;
            setPlaying(null);
            if (strict || !track || !isSpeechSupported()) {
              setError("Không phát được tệp âm thanh. Có thể chuyển sang chế độ luyện để dùng bản chép lời.");
              return;
            }
            speakGerman(track, rate * 0.9, () => setError("Trình duyệt không phát được giọng Đức. Hãy dùng bản chép lời."));
            count();
          });
        }}>{playing === index ? "Đang phát đoạn " : "Phát đoạn "}{index + 1}{used ? " · " + used + " lượt" : ""}</button>;
      })}
      {!strict && <button type="button" className={button} onClick={halt}>Dừng</button>}
    </div>
    {error && <p role="status">{error}</p>}
  </>;
}

function answerKeyId(question: CandidatePart["questions"][number], part: number, offset: number) {
  return question.id ?? part + ":" + offset;
}

function optionValue(question: CandidatePart["questions"][number], index: number) {
  return question.optionIds?.[index] ?? index;
}

function ObjectiveModule({ parts, skill, examId, strict, active }: {
  parts: readonly CandidatePart[]; skill: "lesen" | "hoeren"; examId: string; strict: boolean; active: boolean;
}) {
  const id = examId + ":" + (strict ? "simulation:" : "practice:") + skill;
  const group = useId();
  const attempt = useGoetheProgress().attempts?.[id] ?? blank;
  const { answers, submitted, deadline } = attempt;
  const [partIndex, setPartIndex] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [review, setReview] = useState<ObjectiveReview>();
  const [error, setError] = useState("");
  const grading = useRef(false);
  const seconds = useTimer(active ? deadline : undefined);
  const expired = strict && seconds === 0 && !submitted;
  const locked = submitted || (strict && (!deadline || expired));
  const part = parts[partIndex];
  const reading = skill === "lesen";
  const [sheet, setSheet] = useState(false);
  const total = parts.reduce((sum, item) => sum + item.questions.length, 0);
  const perPart = parts.map((item, index) => item.questions.filter((question, offset) => {
    const key = review?.answers[index]?.[offset];
    return key && answers[answerKeyId(question, index, offset)] === optionValue(question, key.answer);
  }).length);
  const score = perPart.reduce((sum, count) => sum + count, 0);
  const ordered = perPart.slice(0, partIndex).reduce((sum, _, index) => sum + parts[index].questions.length, 0);
  const points = objectivePoints(score);

  async function getReview() {
    if (review) return review;
    try {
      const response = await fetch("/goethe-b2/de-thi/" + examId + "/review?skill=" + skill);
      if (!response.ok) throw new Error("review");
      const result: ObjectiveReview = await response.json();
      setReview(result);
      setError("");
      return result;
    } catch {
      setError("Chưa tải được nội dung chữa bài. Bài làm vẫn được lưu, có thể thử lại.");
    }
  }

  async function grade() {
    if (grading.current || submitted) return;
    grading.current = true;
    const result = await getReview();
    grading.current = false;
    if (!result) return;
    if (isSpeechSupported()) window.speechSynthesis.cancel();
    const currentErrors = parts.flatMap((item, index) => item.questions.flatMap((question, offset) => {
      const answerKey = result.answers[index][offset];
      return answers[answerKeyId(question, index, offset)] === optionValue(question, answerKey.answer) ? [] : [{
        id: question.id ?? examId + ":" + skill + ":" + index + ":" + offset,
        kind: skill === "hoeren" ? "Hörverstehen" : "Leseverstehen",
        prompt: question.prompt, solution: (question.options ?? item.labels)[answerKey.answer],
        explanation: answerKey.evidence,
      }];
    }));
    saveAttempt(id, (previous) => ({ ...previous, submitted: true }));
    saveResults([{ skill, source: "exam", examId, points: objectivePoints(total - currentErrors.length), total: 100 }], currentErrors);
    setConfirm(false);
  }

  useEffect(() => {
    if (error || grading.current || (!expired && !(active && submitted && !review))) return;
    const timeout = window.setTimeout(() => {
      if (expired) {
        void grade();
      } else {
        grading.current = true;
        void getReview().finally(() => { grading.current = false; });
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  });

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-3">
      <b>{skills[skill].minutes} phút{seconds !== undefined && !submitted ? " · " + Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0") : ""}</b>
      {!deadline && !submitted && <button className={button} type="button" onClick={() =>
        saveAttempt(id, (previous) => ({ ...previous, deadline: Date.now() + skills[skill].minutes * 60_000 }))
      }>{strict ? "Bắt đầu thi" : "Bật đồng hồ gợi ý"}</button>}
    </div>
    <nav aria-label="Các phần trong kỹ năng" className="flex flex-wrap gap-2">
      {parts.map((item, index) => <button className={button} aria-pressed={partIndex === index}
        key={item.title} type="button" onClick={() => setPartIndex(index)}>Teil {index + 1}{submitted ? " · " + perPart[index] + "/" + item.questions.length : ""}</button>)}
    </nav>
    {strict && !deadline && !submitted ? <p className={box}>Bấm bắt đầu để mở câu hỏi và tính giờ.</p> : <article className={box}>
      <h2 lang="de" className="text-xl font-bold">{part.title}</h2>
      <p lang="de" className="my-3">{part.instruction}</p>
      {part.example && <p lang="de" className="my-3 rounded-lg border border-[var(--border)] p-2">Beispiel · {part.example}</p>}
      {skill === "hoeren" && active && (!strict || !submitted) && <AudioTrack key={partIndex}
        countTracks={part.trackCount} scripts={review?.scripts[partIndex] ?? []} attempt={attempt}
        id={id} examId={examId} partIndex={partIndex} expected={part.plays ?? 1} strict={strict} locked={locked} />}
      {skill === "hoeren" && (!strict || submitted) && <details className="my-4" onToggle={(event) => {
        if (event.currentTarget.open && !review) void getReview();
      }}>
        <summary className="cursor-pointer font-semibold">Bản chép lời</summary>
        <div lang="de" className="mt-2 space-y-3">{review?.scripts[partIndex]?.map((passage) => <p key={passage} className="whitespace-pre-line">{passage}</p>)}</div>
      </details>}
      <div className={reading ? "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-6" : ""}>
      {reading && <aside lang="de" aria-label="Bài đọc" className="hidden space-y-3 rounded-xl bg-[var(--brand-soft)] p-4 lg:sticky lg:top-14 lg:block lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto">
        {part.texts.map((passage) => <p key={passage} className="whitespace-pre-line">{passage}</p>)}
      </aside>}
      <div className="min-w-0">
      <nav aria-label="Bảng số câu" className="sticky top-0 z-10 -mx-1 mb-3 flex flex-wrap gap-1.5 bg-[var(--surface)] px-1 py-2 md:top-11">
        {part.questions.map((question, index) => {
          const questionId = answerKeyId(question, partIndex, index);
          const tone = attempt.flags?.includes(questionId) ? "border-[var(--warn)] bg-[var(--warn-soft)] text-[var(--warn)]" : answers[questionId] !== undefined ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]" : "border-[var(--border)]";
          return <a key={questionId} href={"#q-" + questionId} className={"flex h-9 min-w-9 items-center justify-center rounded-lg border px-1 text-sm font-semibold " + tone}>{ordered + index + 1}</a>;
        })}
      </nav>
      <div lang="de" className="space-y-4">
        {part.questions.map((question, index) => {
          const questionId = answerKeyId(question, partIndex, index);
          const options = question.options ?? part.labels;
          const answerKey = review?.answers[partIndex]?.[index];
          const flagged = attempt.flags?.includes(questionId) ?? false;
          const chosen = answers[questionId];
          return <fieldset id={"q-" + questionId} key={questionId} className={"scroll-mt-24 q " + (flagged ? "flagged" : chosen !== undefined ? "done" : "")}>
            <legend className="pr-2 font-semibold">{ordered + index + 1}. {question.prompt}</legend>
            {options.map((option, offset) => <label key={option} className={"opt " + (answerKey && submitted ? (offset === answerKey.answer ? "ok" : chosen === optionValue(question, offset) ? "bad" : "") : "")}>
              <input className="mt-1" type="radio" name={group + questionId} checked={answers[questionId] === optionValue(question, offset)} disabled={locked}
                onChange={() => saveAttempt(id, (previous) => ({ ...previous, answers: { ...previous.answers, [questionId]: optionValue(question, offset) } }))} />
              <span>{option}</span>
            </label>)}
            {!locked && <button className={button + " flag"} type="button" aria-pressed={flagged} lang="vi" onClick={() => saveAttempt(id, (previous) => ({
              ...previous, flags: flagged ? previous.flags?.filter((flag) => flag !== questionId) : [...previous.flags ?? [], questionId],
            }))}>{flagged ? "Bỏ đánh dấu" : "Đánh dấu xem lại"}</button>}
            {submitted && answerKey && <p className={"mt-2 rounded-lg p-2 " + (answers[questionId] === optionValue(question, answerKey.answer) ? "res-ok" : "res-bad")}>{answers[questionId] === optionValue(question, answerKey.answer) ? "Richtig" : "Lösung"} · {options[answerKey.answer]}. {answerKey.evidence}</p>}
            {!strict && !submitted && <details className="mt-2" onToggle={(event) => {
              if (event.currentTarget.open && !review) void getReview();
            }}><summary lang="vi" className="cursor-pointer">Giải thích</summary>
              {answerKey && <p>{options[answerKey.answer]}. {answerKey.evidence}</p>}
            </details>}
          </fieldset>;
        })}
      </div>
      </div>
      </div>
    </article>}
    {reading && <>
      <button type="button" onClick={() => setSheet(!sheet)} aria-expanded={sheet}
        className={"fixed right-4 z-40 rounded-full " + (sheet ? "bottom-[calc(55vh+4.5rem)]" : "bottom-20") + " bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white shadow-lg lg:hidden"}>{sheet ? "Đóng bài đọc" : "Xem bài đọc"}</button>
      {sheet && <aside lang="de" aria-label="Bài đọc" className="fixed inset-x-0 bottom-16 z-30 h-[55vh] space-y-3 overflow-y-auto rounded-t-2xl border-t border-[var(--border)] bg-[var(--surface)] p-4 pb-16 shadow-2xl lg:hidden">
        {part.texts.map((passage) => <p key={passage} className="whitespace-pre-line">{passage}</p>)}
      </aside>}
    </>}
    <div className="flex flex-wrap items-center gap-3">
      {partIndex + 1 < parts.length && (!strict || deadline) && <button type="button" className={button} onClick={() => setPartIndex(partIndex + 1)}>Phần tiếp theo</button>}
      {error && <p role="status">{error} <button type="button" className={button} onClick={() => submitted ? void getReview() : expired ? void grade() : setError("")}>Thử lại</button></p>}
      {submitted ? <>
        {review && <strong role="status">{score}/{total} câu đúng · {points}/100 · {scale(points)}</strong>}
        <p className="basis-full">Điểm đề mô phỏng quy đổi theo bảng Goethe. Ngưỡng tương ứng: 60/100.</p>
        <Link href="/goethe-b2/lo-trinh#so-loi" className="underline">Ôn lỗi trong Fehlerbuch</Link>
        <button type="button" className={button} onClick={() => { saveAttempt(id, () => blank); setPartIndex(0); }}>Làm lại</button>
      </> : <>
        <span role="status">Đã trả lời {Object.keys(answers).length}/{total} · {attempt.flags?.length ?? 0} đánh dấu</span>
        <button type="button" className={button} disabled={locked} onClick={() => strict ? setConfirm(true) : grade()}>{strict ? "Nộp kỹ năng" : "Chấm kỹ năng"}</button>
        {confirm && <div role="group" aria-label="Xác nhận nộp bài" className="flex flex-wrap gap-2">
          <button type="button" className={button} onClick={grade}>Xác nhận nộp</button>
          <button type="button" className={button} onClick={() => setConfirm(false)}>Tiếp tục làm</button>
        </div>}
      </>}
    </div>
  </div>;
}

function Recorder() {
  const stream = useRef<MediaStream>(null);
  const current = useRef<MediaRecorder>(null);
  const mounted = useRef(false);
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(false);
  const [audio, setAudio] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; stream.current?.getTracks().forEach((track) => track.stop()); };
  }, []);
  useEffect(() => () => { if (audio) URL.revokeObjectURL(audio); }, [audio]);
  async function record() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setStatus("Ghi âm cần trình duyệt hỗ trợ trên HTTPS hoặc localhost.");
      return;
    }
    setBusy(true);
    let input: MediaStream | undefined;
    try {
      input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) { input.getTracks().forEach((track) => track.stop()); return; }
      const recorder = new MediaRecorder(input);
      const chunks: Blob[] = [];
      stream.current = input;
      current.current = recorder;
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = () => {
        input?.getTracks().forEach((track) => track.stop());
        if (!mounted.current) return;
        setActive(false);
        setAudio(URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType })));
      };
      recorder.start();
      setActive(true);
      setStatus("");
    } catch {
      input?.getTracks().forEach((track) => track.stop());
      setStatus("Không mở được microphone. Kiểm tra quyền truy cập của trình duyệt.");
    } finally {
      if (mounted.current) setBusy(false);
    }
  }
  return <div className="mt-4 space-y-2">
    <button className={button} type="button" disabled={busy} onClick={() => active ? current.current?.stop() : void record()}>{active ? "Dừng ghi âm" : "Ghi âm bài nói"}</button>
    {audio && <><audio controls src={audio} className="block max-w-full" /><a download="bai-noi" className="underline" href={audio}>Tải bản ghi</a></>}
    {status && <p role="status">{status}</p>}
  </div>;
}

function ProductiveModule({ paper, skill, strict, active }: {
  paper: CandidatePaper; skill: "schreiben" | "sprechen"; strict: boolean; active: boolean;
}) {
  const writing = skill === "schreiben";
  const id = paper.id + ":" + (strict ? "simulation:" : "practice:") + skill;
  const attempt = useGoetheProgress().attempts?.[id] ?? blank;
  const tasks = paper[skill];
  const remaining = useTimer(active ? attempt.deadline : undefined);
  const [grade, setGrade] = useState("");
  const [saved, setSaved] = useState(false);
  const [guidance, setGuidance] = useState<Pick<ProductiveTask, "sample" | "hints">[]>();
  const [guidanceError, setGuidanceError] = useState("");
  async function loadGuidance() {
    if (guidance) return;
    try {
      const response = await fetch("/goethe-b2/de-thi/" + paper.id + "/review?skill=" + skill);
      if (!response.ok) throw new Error("review");
      setGuidance(await response.json());
      setGuidanceError("");
    } catch {
      setGuidanceError("Chưa tải được bài mẫu. Đóng và mở lại phần tự rà soát để thử lại.");
    }
  }
  const [confirm, setConfirm] = useState(false);
  const notes = attempt.notes ?? ["", ""];
  const expired = strict && writing && remaining === 0;
  const locked = attempt.submitted || expired;
  useEffect(() => {
    if (expired && !attempt.submitted) saveAttempt(id, (previous) => ({ ...previous, submitted: true }));
  }, [expired, attempt.submitted, id]);
  return <div className="space-y-4">
    {!writing && <p>Chuẩn bị 15 phút. Phần thi theo cặp gồm trình bày, trả lời câu hỏi và thảo luận.</p>}
    <div className="flex flex-wrap items-center gap-2">
      {remaining !== undefined && <strong>{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}</strong>}
      {!attempt.deadline && !attempt.submitted && <button className={button} type="button" onClick={() =>
        saveAttempt(id, (previous) => ({ ...previous, deadline: Date.now() + skills[skill].minutes * 60_000 }))
      }>{writing && strict ? "Bắt đầu viết" : writing ? "Bật đồng hồ viết" : "Bắt đầu 15 phút chuẩn bị"}</button>}
    </div>
    {(!strict || !writing || attempt.deadline) && tasks.map((task, index) => <article className={box} key={task.title}>
      <h2 className="text-xl font-bold" lang="de">{task.title}</h2>
      <p className="mt-1 text-sm">{task.minutes} phút{task.words ? " · tối thiểu " + task.words + " từ" : index === 0 ? " mỗi người" : " cho cặp"}</p>
      <p lang="de" className="mt-3">{task.prompt}</p>
      {task.options?.length ? <ul lang="de" className="ml-5 mt-2 list-disc">{task.options.map((option) => <li key={option}>{option}</li>)}</ul> : null}
      <ul lang="de" className="ml-5 mt-2 list-disc">{task.points.map((point) => <li key={point}>{point}</li>)}</ul>
      {task.roleCards?.map((card) => <details key={card.role} className="mt-3 rounded-lg border border-[var(--border)] p-3">
        <summary className="cursor-pointer font-semibold">Thẻ {card.role} · chọn 1 trong 2 chủ đề</summary>
        {card.options.map((option) => <div key={option.id} lang="de" className="mt-2">
          <strong>{option.title}</strong><ul className="ml-5 list-disc">{option.points.map((point) => <li key={point}>{point}</li>)}</ul>
        </div>)}
      </details>)}
      <label className="mt-4 block">
        {writing ? "Bài viết của bạn" : "Ghi chú chuẩn bị"}
        <textarea lang="de" value={notes[index]} readOnly={locked} rows={writing ? 8 : 4} className="mt-1 block w-full rounded-lg border border-[var(--border)] p-3"
          onChange={(event) => {
            const note = event.target.value;
            saveAttempt(id, (previous) => ({ ...previous, notes: notes.map((draft, offset) => offset === index ? note : draft) }));
          }} />
      </label>
      {writing && <p className="mt-1 text-sm" role="status">{notes[index].trim().split(/\s+/).filter(Boolean).length} từ</p>}
      {(!strict || locked) && <details className="mt-4" onToggle={(event) => {
        if (event.currentTarget.open) void loadGuidance();
      }}>
        <summary className="cursor-pointer font-semibold">Tự rà soát theo tiêu chí</summary>
        {(writing ? ["Hoàn thành nhiệm vụ và đúng văn phong", "Mạch lạc", "Vốn từ", "Cấu trúc"] : ["Hoàn thành nhiệm vụ", "Mạch lạc và lưu loát", "Tương tác", "Vốn từ và cấu trúc", "Phát âm"]).map((label) =>
          <label className="mt-1 flex gap-2" key={label}><input type="checkbox" />{label}</label>)}
        {guidanceError && <p role="status">{guidanceError}</p>}
        <ul className="ml-5 mt-2 list-disc">{guidance?.[index]?.hints.map((hint) => <li key={hint}>{hint}</li>)}</ul>
        {guidance?.[index]?.sample && <p className="mt-3 whitespace-pre-line" lang="de">{guidance[index].sample}</p>}
        <details className="mt-3">
          <summary className="cursor-pointer">Rubric tham khảo A–E</summary>
          <dl className="mt-2 space-y-2">
            {rubric.productive[skill].parts[index].criteria.map((criterion) => <div key={criterion.id}>
              <dt className="font-semibold">{criterion.look_for_vi}</dt>
              <dd>{Object.entries(criterion.points).map(([level, points]) => level + " · " + points).join(" | ")}</dd>
            </div>)}
          </dl>
        </details>
      </details>}
      {!writing && active && <Recorder />}
    </article>)}
    {!locked && (!strict || !writing || attempt.deadline) && <div className="flex gap-2">
      <button type="button" className={button} onClick={() => setConfirm(true)}>Nộp bài</button>
      {confirm && <><button type="button" className={button} onClick={() => {
        saveAttempt(id, (previous) => ({ ...previous, submitted: true })); setConfirm(false);
      }}>Xác nhận nộp</button><button type="button" className={button} onClick={() => setConfirm(false)}>Tiếp tục làm</button></>}
    </div>}
    {locked && <p role="status">Bài đã lưu. Có thể rà soát theo tiêu chí và ghi kết quả chấm tay.</p>}
    {(!strict || locked) && <form className={box + " flex flex-wrap items-end gap-3"} onSubmit={(event) => {
      event.preventDefault();
      saveResults([{ skill, source: "manual", examId: paper.id, points: Number(grade), total: 100 }], []);
      setSaved(true);
    }}>
      <label>Điểm chấm tay (0–100)<input type="number" min={0} max={100} required className={button + " mt-1 block"} value={grade}
        onChange={(event) => { setGrade(event.target.value); setSaved(false); }} /></label>
      <button className={button}>Lưu đánh giá thủ công</button>
      {saved && <span role="status">Đã lưu vào lịch sử.</span>}
    </form>}
    {locked && <button type="button" className={button} onClick={() => saveAttempt(id, () => blank)}>Làm lại kỹ năng</button>}
  </div>;
}

export default function ExamPractice({ paper }: { paper: CandidatePaper }) {
  const [skill, setSkill] = useState<keyof typeof skills>("lesen");
  const [strict, setStrict] = useState(false);
  return <section className="space-y-4" aria-label="Làm đề">
    <nav className="flex flex-wrap gap-2" aria-label="Chế độ">
      <button type="button" className={button} aria-pressed={!strict} onClick={() => setStrict(false)}>Lernmodus · Luyện</button>
      <button type="button" className={button} aria-pressed={strict} onClick={() => setStrict(true)}>Prüfungsmodus · Mô phỏng</button>
    </nav>
    <nav className="flex flex-wrap gap-2" aria-label="Kỹ năng">
      {Object.entries(skills).map(([id, item]) => <button type="button" key={id}
        className={button + (skill === id ? " bg-[var(--brand-soft)] text-[var(--brand)]" : "")}
        aria-pressed={skill === id} onClick={() => setSkill(id as keyof typeof skills)}>{item.label}</button>)}
    </nav>
    <p className="text-sm">Tiến độ được lưu trên trình duyệt này, riêng cho từng chế độ.</p>
    {(Object.keys(skills) as (keyof typeof skills)[]).map((id) => <div key={id + strict} hidden={skill !== id} className="space-y-4">
      {id === "lesen" || id === "hoeren"
        ? <ObjectiveModule parts={paper[id]} skill={id} examId={paper.id} strict={strict} active={skill === id} />
        : <ProductiveModule paper={paper} skill={id} strict={strict} active={skill === id} />}
    </div>)}
  </section>;
}
