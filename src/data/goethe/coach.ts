type Rule = { id: string; kind: string; pattern: RegExp; correction: string; explanation: string; lesson: string };

export const rules: Rule[] = [
  { id: "interesse", kind: "Präpositionen", pattern: /\b(interessiere mich|interessierst dich|interessiert sich|interessieren uns|interessiert euch|interessieren sich) über\b/giu,
    correction: "$1 für", explanation: "Với sich interessieren, đối tượng quan tâm dùng für + Akkusativ.", lesson: "/topics/praep-fuer" },
  { id: "weil-er-sein", kind: "Konjugation", pattern: /\b(weil (?:er|es) sehr wichtig) sein\b/giu,
    correction: "$1 ist", explanation: "Er/es đi với ist. Trong mệnh đề weil, động từ chia đứng cuối.", lesson: "/topics/grammatik-strukturen" },
  { id: "trotzdem", kind: "Satzbau", pattern: /\b(Trotzdem) ich (gehe|arbeite|lerne|lese|bleibe)\b/gu,
    correction: "$1 $2 ich", explanation: "Trotzdem đứng đầu một mệnh đề chính. Động từ đã chia đứng ngay sau đó.", lesson: "/topics/konnektoren" },
  { id: "es-gibt", kind: "Kasus", pattern: /\b(Es gibt|es gibt) ein Problem mit den (Termine|Geräte)\b/gu,
    correction: "$1 ein Problem mit den $2n", explanation: "Mit đi với Dativ. Nhiều danh từ số nhiều thêm -n ở Dativ: den Terminen, den Geräten.", lesson: "/topics/praep-mit" },
  { id: "teilnehmen", kind: "Präpositionen", pattern: /\bnehme an den (Kurs|Workshop) teil\b/gu,
    correction: "nehme an dem $1 teil", explanation: "Teilnehmen an + Dativ. Có thể rút gọn an dem thành am.", lesson: "/topics/praep-an" },
  { id: "decision", kind: "Wortschatz", pattern: /\beine Entscheidung (machen|tun)\b/giu,
    correction: "eine Entscheidung treffen", explanation: "Cụm tự nhiên trong tiếng Đức là eine Entscheidung treffen.", lesson: "/goethe-b2" },
  { id: "sehrgut", kind: "Rechtschreibung", pattern: /\bsehrgut\b/giu,
    correction: "sehr gut", explanation: "Trạng từ sehr viết tách khỏi tính từ gut.", lesson: "/goethe-b2" },
];

export function analyzeSentence(sentence: string) {
  return rules.flatMap((rule) =>
    Array.from(sentence.matchAll(rule.pattern), (match) => ({
      id: rule.id, index: match.index, original: match[0], correction: match[0].replace(rule.pattern, rule.correction),
      kind: rule.kind, explanation: rule.explanation, lesson: rule.lesson,
    }))
  ).sort((a, b) => a.index - b.index);
}
