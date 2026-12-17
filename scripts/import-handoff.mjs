// Nhập từ từ gói Flashcart/goethe_b2_handoff, bỏ từ đã có. Chạy: node scripts/import-handoff.mjs
import fs from "node:fs";
const dir = "src/data/goethe/expansion/";
const norm = (s) => s.toLowerCase().replace(/^(der|die|das|sich)\s+/, "").replace(/^\(sich\)\s*/, "").replace(/[^\p{L}]+/gu, " ").trim();
const have = new Set();
for (const f of fs.readdirSync(dir).filter((n) => n.endsWith(".json") && n !== "sources.json" && n !== "sources-runde-2.json"))
  for (const r of JSON.parse(fs.readFileSync(dir + f, "utf8"))) if (r.display_de) have.add(norm(r.display_de));
const topicMap = { "Arbeit & Beruf": "arbeit", "Bildung & Lernen": "bildung", "Umwelt & Klima": "umwelt", "Gesundheit & Ernährung": "gesundheit",
  "Digitalisierung & Medien": "medien", "Gesellschaft & Zusammenleben": "beziehungen", "Wirtschaft & Konsum": "wirtschaft", "Mobilität & Wohnen": "verkehr",
  "Reisen & Kultur": "reisen", "Kommunikation & Beziehungen": "sprache", "Politik & Recht": "politik", "Argumentation & Redemittel": "sprache", "3000 từ thông dụng • ảnh nguồn": "sprache" };
const kindMap = { noun: "noun", verb: "verb", phrase: "verb_phrase", connector: "adverb", other: "adverb" };
const src = JSON.parse(fs.readFileSync("Flashcart/goethe_b2_handoff/data/vocabulary.json", "utf8"));
const rows = [], ex = JSON.parse(fs.readFileSync("src/data/goethe/examples.json", "utf8"));
let dup = 0, noTopic = 0, i = 0;
for (const w of src) {
  const topic = topicMap[w.topics[0]];
  if (!topic) { noTopic++; continue; }
  if (!w.meaning_vi?.length || have.has(norm(w.de))) { dup++; continue; }
  have.add(norm(w.de));
  const id = "exp:flashcart-b2:" + String(++i).padStart(3, "0");
  rows.push({ id, topic_id: topic, kind: kindMap[w.pos] ?? "noun", display_de: w.de, lemma_de: w.lemma, vi: w.meaning_vi.join("; ").replace(/đ\uFFFD+ờng/g, "đường"),
    article: w.article || null, plural_de: w.plural || null, plural_status: null, preposition_de: null, governed_case: null,
    source_id: "flashcart-handoff", verification_status: "unverified" });
  if (w.example_de && w.example_vi) ex[id] = [w.example_de, w.example_vi];
}
fs.writeFileSync(dir + "flashcart-handoff.json", JSON.stringify(rows, null, 2));
fs.writeFileSync("src/data/goethe/examples.json", JSON.stringify(ex));
console.log({ added: rows.length, dup, noTopic, examples: Object.keys(ex).length });
