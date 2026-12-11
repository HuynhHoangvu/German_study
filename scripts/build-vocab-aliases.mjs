import fs from "node:fs";

const bank = JSON.parse(fs.readFileSync(process.argv[2] ?? "research/bank.json", "utf8"));
const norm = (text) => text.toLowerCase().replace(/^(der|die|das)\s+/, "").replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
const groups = new Map();
for (const theme of bank.themes) {
  for (const entry of theme.entries) {
    const key = norm(entry.de) + "|" + norm(entry.vi);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry.id);
  }
}
const aliases = {};
let merged = 0;
for (const ids of groups.values()) {
  if (ids.length < 2) continue;
  merged += ids.length - 1;
  for (const id of ids) aliases[id] = ids;
}
fs.writeFileSync("src/data/vocabAliases.json", JSON.stringify(aliases));
console.log("groups", Object.keys(aliases).length ? new Set(Object.values(aliases).map((ids) => ids[0])).size : 0, "extra ids", merged);
