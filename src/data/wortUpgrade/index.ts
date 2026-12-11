import { verbenSections } from "./verben";
import { nomenSections } from "./nomen";
import { nomenPraepSections } from "./nomenPraep";
import { adjektiveSections } from "./adjektive";
import { adverbienSections } from "./adverbien";

export type WortUpgrade = {
  a2: string;
  b2: string;
  vi: string;
  rel: string;
  ex: string;
};

export type WortRow = [string, string, string, string, string];

export type WortSection = {
  title: string;
  titleVi: string;
  use: "Giao tiếp" | "Viết" | "Giao tiếp & Viết";
  rows: WortUpgrade[];
};

export type WortGruppe = {
  id: string;
  title: string;
  titleVi: string;
  sections: WortSection[];
};

export const wortGruppen: WortGruppe[] = [
  { id: "verben", title: "Verben", titleVi: "Động từ", sections: verbenSections },
  { id: "nomen", title: "Nomen", titleVi: "Danh từ", sections: nomenSections },
  { id: "nomen-praep", title: "Nomen + Präposition", titleVi: "Cụm danh từ + giới từ", sections: nomenPraepSections },
  { id: "adjektive", title: "Adjektive", titleVi: "Tính từ", sections: adjektiveSections },
  { id: "adverbien", title: "Adverbien", titleVi: "Trạng từ & từ nối", sections: adverbienSections },
];

export function countRows(gruppe: WortGruppe) {
  return gruppe.sections.reduce((sum, s) => sum + s.rows.length, 0);
}
