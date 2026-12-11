import fs from "node:fs";

const dir = "src/data/goethe/expansion/";
const files = fs.readdirSync(dir).filter((name) => name.endsWith(".json") && name !== "sources.json").sort();
const name = (file, index) => "file" + index;
const imports = files.map((file, index) => `import ${name(file, index)} from "./${file}";`).join("\n");
const pick = (test) => files.flatMap((file, index) => (test(file) ? [name(file, index)] : [])).map((id) => "...(" + id + " as ExpansionRow[])").join(",\n  ");

fs.writeFileSync(dir + "index.ts", `${imports}

export type ExpansionRow = Record<string, string | null | undefined>;

export const expansionEntries: ExpansionRow[] = [
  ${pick((file) => !file.includes("redemittel"))},
];

export const expansionRedemittel: ExpansionRow[] = [
  ${pick((file) => file.includes("redemittel"))},
];
`);
console.log(files.length + " files indexed");
