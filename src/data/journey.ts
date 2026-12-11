export type Step = { label: string; href: string };
export type Unit = { id: string; title: string; vi: string; steps: Step[]; words?: string[] };

const lessonSteps = (topic: string, exam: string): Step[] => [
  { label: "Học từ", href: `/topics/${topic}` },
  { label: "Nâng cấp từ", href: `/nang-cap-tu?chu-de=${topic}` },
  { label: "Ôn thẻ", href: `/flashcard?chu-de=${topic}` },
  { label: "Ngữ pháp", href: `/goethe-b2/bai-tap?topic=${topic}` },
  { label: "Làm đề", href: `/goethe-b2/de-thi/${exam}` },
  { label: "Ôn lỗi", href: "/goethe-b2/lo-trinh#so-loi" },
];

export const units: Unit[] = [
  { id: "umwelt", title: "Umwelt", vi: "Môi trường", steps: lessonSteps("umwelt", "umwelt-01"), words: ["Gesellschaft & Umwelt","Veränderung & Entwicklung"] },
  { id: "technologie", title: "Digitalisierung", vi: "Công nghệ", steps: lessonSteps("technologie", "digital-02"), words: ["Lernen & Informationen","Denken & Kommunikation"] },
  { id: "arbeit", title: "Arbeit", vi: "Công việc", steps: lessonSteps("arbeit", "arbeit-03"), words: ["Arbeit, Geld & Behörden","Arbeit & Geld"] },
  { id: "bildung", title: "Bildung", vi: "Giáo dục", steps: lessonSteps("bildung", "bildung-04"), words: ["Denken & Meinung","Schwierigkeit & Notwendigkeit"] },
  { id: "gesundheit", title: "Gesundheit", vi: "Sức khỏe", steps: lessonSteps("gesundheit", "gesundheit-05"), words: ["Alltag, Wohnen & Gesundheit","Gefühle & Beziehungen"] },
  { id: "politik", title: "Gesellschaft", vi: "Xã hội", steps: lessonSteps("politik", "gesellschaft-06"), words: ["Probleme & Lösungen","Meinung & Sicherheit"] },
  { id: "freizeit", title: "Freizeit", vi: "Giải trí", steps: lessonSteps("freizeit", "freizeit-07"), words: ["Alltag & Handeln", "Bewegung & Wohnen"] },
  { id: "wohnen", title: "Wohnen", vi: "Nhà ở", steps: lessonSteps("wohnen", "wohnen-08"), words: ["Alltag, Wohnen & Gesundheit", "Geld & Eigenschaften"] },
  { id: "reisen", title: "Reisen", vi: "Du lịch", steps: lessonSteps("reisen", "reisen-09"), words: ["Zeit & Häufigkeit", "Größe, Menge & Tempo"] },
  { id: "konsum", title: "Konsum", vi: "Tiêu dùng", steps: lessonSteps("konsum", "konsum-10"), words: ["Geld & Eigenschaften", "Bewertung"] },
  { id: "kultur", title: "Kultur", vi: "Văn hóa", steps: lessonSteps("kultur", "kultur-11"), words: ["Gefühle & Charakter", "Grad & Intensität"] },
  {
    id: "m01", title: "Thi thử tổng hợp", vi: "Đề M01",
    steps: [{ label: "Làm đề", href: "/goethe-b2/de-thi/m01" }, { label: "Ôn lỗi", href: "/goethe-b2/lo-trinh#so-loi" }],
  },
];
