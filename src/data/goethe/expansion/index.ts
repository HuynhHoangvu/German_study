import file0 from "./arbeit-collocations.json";
import file1 from "./arbeit-lexicon.json";
import file2 from "./bildung-collocations.json";
import file3 from "./bildung-lexicon.json";
import file4 from "./ernaehrung-collocations.json";
import file5 from "./ernaehrung-lexicon.json";
import file6 from "./familie-collocations.json";
import file7 from "./familie-lexicon.json";
import file8 from "./gesundheit-collocations.json";
import file9 from "./gesundheit-lexicon.json";
import file10 from "./konsum-collocations.json";
import file11 from "./konsum-lexicon.json";
import file12 from "./kultur-collocations.json";
import file13 from "./kultur-lexicon.json";
import file14 from "./medien-collocations.json";
import file15 from "./medien-lexicon.json";
import file16 from "./reisen-collocations.json";
import file17 from "./reisen-lexicon.json";
import file18 from "./schreiben-1-redemittel.json";
import file19 from "./schreiben-1-verknuepfung-redemittel.json";
import file20 from "./schreiben-2-redemittel.json";
import file21 from "./sprache-collocations.json";
import file22 from "./sprache-interaktion-collocations.json";
import file23 from "./sprache-lexicon.json";
import file24 from "./sprechen-1-redemittel.json";
import file25 from "./sprechen-2-interaktion-redemittel.json";
import file26 from "./sprechen-2-redemittel.json";
import file27 from "./technologie-collocations.json";
import file28 from "./technologie-lexicon.json";
import file29 from "./umwelt-collocations.json";
import file30 from "./umwelt-lexicon.json";
import file31 from "./verkehr-collocations.json";
import file32 from "./verkehr-lexicon.json";
import file33 from "./wissenschaft-collocations.json";
import file34 from "./wissenschaft-lexicon.json";
import file35 from "./wohnen-collocations.json";
import file36 from "./wohnen-lexicon.json";

export type ExpansionRow = Record<string, string | null | undefined>;

export const expansionEntries: ExpansionRow[] = [
  ...(file0 as ExpansionRow[]),
  ...(file1 as ExpansionRow[]),
  ...(file2 as ExpansionRow[]),
  ...(file3 as ExpansionRow[]),
  ...(file4 as ExpansionRow[]),
  ...(file5 as ExpansionRow[]),
  ...(file6 as ExpansionRow[]),
  ...(file7 as ExpansionRow[]),
  ...(file8 as ExpansionRow[]),
  ...(file9 as ExpansionRow[]),
  ...(file10 as ExpansionRow[]),
  ...(file11 as ExpansionRow[]),
  ...(file12 as ExpansionRow[]),
  ...(file13 as ExpansionRow[]),
  ...(file14 as ExpansionRow[]),
  ...(file15 as ExpansionRow[]),
  ...(file16 as ExpansionRow[]),
  ...(file17 as ExpansionRow[]),
  ...(file21 as ExpansionRow[]),
  ...(file22 as ExpansionRow[]),
  ...(file23 as ExpansionRow[]),
  ...(file27 as ExpansionRow[]),
  ...(file28 as ExpansionRow[]),
  ...(file29 as ExpansionRow[]),
  ...(file30 as ExpansionRow[]),
  ...(file31 as ExpansionRow[]),
  ...(file32 as ExpansionRow[]),
  ...(file33 as ExpansionRow[]),
  ...(file34 as ExpansionRow[]),
  ...(file35 as ExpansionRow[]),
  ...(file36 as ExpansionRow[]),
];

export const expansionRedemittel: ExpansionRow[] = [
  ...(file18 as ExpansionRow[]),
  ...(file19 as ExpansionRow[]),
  ...(file20 as ExpansionRow[]),
  ...(file24 as ExpansionRow[]),
  ...(file25 as ExpansionRow[]),
  ...(file26 as ExpansionRow[]),
];
