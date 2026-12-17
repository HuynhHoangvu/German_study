import { bank, categories } from "@/data/goethe";

export const dynamic = "force-static";

export function GET() {
  const norm = (text: string) => text.toLowerCase().replace(/^(der|die|das)\s+/, "").replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
  const seen = new Set<string>();
  const themes = Object.fromEntries(bank.themes.map((theme) => [theme.id, theme.vi]));
  const words = bank.themes.flatMap((theme) => theme.entries.map((entry) => ({ entry, theme }))).filter(({ entry }) => {
    const key = norm(entry.de) + "|" + norm(entry.vi);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(({ entry, theme }) => ({
    i: entry.id, d: entry.de, v: entry.vi, k: entry.kind, t: theme.id,
    ...(entry.status === "unverified" ? { u: 1 } : {}),
    ...(entry.examples?.[0] ? { e: entry.examples[0].de, ev: entry.examples[0].vi, ...(entry.examples[0].ai ? { ea: 1 } : {}) } : {}),
    ...(entry.grammar ? { g: entry.grammar } : {}),
  }));
  const themesDe = Object.fromEntries(bank.themes.map((theme) => [theme.id, theme.de]));
  return Response.json({ themes, themesDe, kinds: categories, words }, { headers: { "Cache-Control": "public, max-age=3600" } });
}
