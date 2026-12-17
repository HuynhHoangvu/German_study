import fs from "node:fs";

const dir = "research/ex60/";
const map = JSON.parse(fs.readFileSync("src/data/goethe/examples.json", "utf8")); // giữ ví dụ đã có (gói Flashcart)
let noWord = 0;
let empty = 0;
let rejected = 0;
for (const file of fs.readdirSync(dir).filter((name) => /^out-\d+\.json$/.test(name)).sort()) {
  const input = JSON.parse(fs.readFileSync(dir + file.replace("out", "in"), "utf8"));
  const byId = Object.fromEntries(input.map((row) => [row.id, row]));
  for (const row of JSON.parse(fs.readFileSync(dir + file, "utf8"))) {
    const source = byId[row.id];
    const de = String(row.example_de ?? "").trim();
    const vi = String(row.example_vi ?? "").trim();
    if (!source) { rejected++; continue; }
    if (!de || !vi) { empty++; continue; }
    if (de.split(/\s+/).length > 24 || !/[.!?]$/.test(de)) { rejected++; continue; }
    const stem = source.de.replace(/^(der|die|das|sich)\s+/i, "").split(/[\s,(]/)[0].toLowerCase().slice(0, 4);
    if (stem.length >= 4 && !de.toLowerCase().includes(stem)) noWord++; // chỉ đếm để báo, không loại
    if (!map[row.id]) map[row.id] = [de, vi];
  }
}
fs.writeFileSync("src/data/goethe/examples.json", JSON.stringify(map));
console.log("merged", Object.keys(map).length, "empty", empty, "rejected", rejected, "khong-thay-tu", noWord);
