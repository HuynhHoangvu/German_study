// Ghi danh sách chủ đề đã có ảnh nền (public/bg/*.jpg). Chạy lại sau khi thêm ảnh: node scripts/list-bg.mjs
import fs from "node:fs";
const ids = fs.readdirSync("public/bg").filter((name) => name.endsWith(".jpg")).map((name) => name.slice(0, -4)).sort();
fs.writeFileSync("src/components/goethe/bg-topics.json", JSON.stringify(ids));
console.log(ids.length, "chủ đề có ảnh");
