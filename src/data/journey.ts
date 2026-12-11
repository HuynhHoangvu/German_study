export type Step = { label: string; href: string };
export type Unit = { id: string; title: string; vi: string; steps: Step[]; words?: string[] };

const lessonSteps = (topic: string, exam: string): Step[] => [
  { label: "Học từ", href: `/topics/${topic}` },
  { label: "Nâng cấp từ", href: `/nang-cap-tu?chu-de=${topic}` },
  { label: "Ôn thẻ", href: `/goethe-b2?chu-de=${topic}&muc=cards` },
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
  {
    id: "m01", title: "Thi thử tổng hợp", vi: "Đề M01",
    steps: [{ label: "Làm đề", href: "/goethe-b2/de-thi/m01" }, { label: "Ôn lỗi", href: "/goethe-b2/lo-trinh#so-loi" }],
  },
];
