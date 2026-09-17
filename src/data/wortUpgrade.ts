/**
 * "A1/A2 → B2" word upgrades: a simple everyday word, a more precise B2
 * equivalent, a synonym (≈) or antonym (↔) of the B2 word, and an example
 * sentence using the B2 word.
 */
import { verbenSections } from "./wortUpgrade/verben";
import { nomenSections } from "./wortUpgrade/nomen";
import { nomenPraepSections } from "./wortUpgrade/nomenPraep";
import { adjektiveSections } from "./wortUpgrade/adjektive";
import { adverbienSections } from "./wortUpgrade/adverbien";

export type WortUpgrade = {
  /** Column 1 — A1/A2 word */
  a2: string;
  /** Column 2 — B2 word */
  b2: string;
  /** Vietnamese meaning of the word pair */
  vi: string;
  /** Column 3 — synonym (≈) or antonym (↔) of the B2 word */
  rel: string;
  /** Column 4 — example sentence with the B2 word */
  ex: string;
};

/** Compact authoring form: [a2, b2, vi, rel, ex]. */
export type WortRow = [string, string, string, string, string];

export type WortSection = {
  title: string;
  titleVi: string;
  /** Where the words are most useful: everyday speech, writing, or both. */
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
