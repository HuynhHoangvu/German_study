export type Example = {
  de: string;
  vi: string;
};

export type VocabNode = {
  id: string;
  label: string;
  meaning?: string;
  definition?: string;
  synonyms?: string[];
  note?: string;
  examples?: Example[];
  children?: VocabNode[];
};

export type TopicCategory = "thema" | "grammatik" | "praeposition";

export type Topic = {
  slug: string;
  title: string;
  titleVi: string;
  description: string;
  color: string;
  level: "B1" | "B2" | "B1-B2";
  category?: TopicCategory;
  layout?: "tree" | "radial";
  root: VocabNode;
};
