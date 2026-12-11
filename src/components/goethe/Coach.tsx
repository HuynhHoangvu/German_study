"use client";

import Link from "next/link";
import { useState } from "react";
import { analyzeSentence } from "@/data/goethe/coach";
import { saveResults } from "@/lib/goetheProgress";

const sample = "Ich interessiere mich über den Umweltschutz, weil er sehr wichtig sein.";
const button = "rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-medium";

export default function Coach() {
  const [sentence, setSentence] = useState("");
  const [checked, setChecked] = useState("");
  const [saved, setSaved] = useState(false);
  const errors = analyzeSentence(checked);
  const corrected = errors.reduceRight((text, item) =>
    text.slice(0, item.index) + item.correction + text.slice(item.index + item.original.length), checked
  );
  return <section className="space-y-4">
    <h1 className="text-3xl font-bold">Sprachcoach · Sửa lỗi tiếng Đức</h1>
    <p>Bộ kiểm tra theo quy tắc chạy trong trình duyệt. Phạm vi gồm một số lỗi giới từ, trật tự từ, chia động từ, cách và chính tả. Bản này chưa kết nối AI.</p>
    <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); setChecked(sentence.trim()); setSaved(false); }}>
      <label className="block font-semibold">Câu tiếng Đức của bạn
        <textarea lang="de" className={button + " mt-2 block w-full"} required maxLength={1500} rows={5} value={sentence}
          onChange={(event) => { setSentence(event.target.value); setChecked(""); setSaved(false); }} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button className={button}>Kiểm tra câu</button>
        <button className={button} type="button" onClick={() => { setSentence(sample); setChecked(""); setSaved(false); }}>Dùng câu ví dụ</button>
      </div>
    </form>
    {checked && <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      {!errors.length ? <p role="status">Chưa phát hiện lỗi trong phạm vi các quy tắc hiện có.</p> : <>
        <h2 className="text-xl font-bold">Câu gốc và câu đã sửa</h2>
        <p lang="de">{errors.map((item, index) => <span key={item.index}>
          {checked.slice(index ? errors[index - 1].index + errors[index - 1].original.length : 0, item.index)}
          <mark className="rounded bg-red-100 px-1 text-red-900 line-through">{item.original}</mark>
        </span>)}{checked.slice(errors.at(-1)!.index + errors.at(-1)!.original.length)}</p>
        <p lang="de" className="font-semibold">{corrected}</p>
        <ul className="space-y-2">{errors.map((item) => <li key={item.index}>
          <b>{item.kind}</b> · {item.explanation} <Link className="underline" href={item.lesson}>Ôn lại</Link>
        </li>)}</ul>
        {checked === sample && <details>
          <summary className="cursor-pointer">Gợi ý diễn đạt B2 cho câu ví dụ</summary>
          <p lang="de">Ich lege großen Wert auf den Umweltschutz, da er für unsere Zukunft von entscheidender Bedeutung ist.</p>
          <p>Tôi rất coi trọng việc bảo vệ môi trường vì điều đó có ý nghĩa quyết định đối với tương lai chúng ta.</p>
        </details>}
        <button className={button} type="button" disabled={saved} onClick={() => {
          saveResults([], errors.map((item) => ({
            id: "coach:" + item.id + ":" + checked, kind: item.kind, prompt: checked,
            solution: corrected, explanation: item.explanation,
          })));
          setSaved(true);
        }}>{saved ? "Đã lưu lỗi" : "Lưu vào Fehlerbuch"}</button>
      </>}
    </div>}
    <Link className="underline" href="/goethe-b2/lo-trinh#so-loi">Xem sổ lỗi sai</Link>
  </section>;
}
