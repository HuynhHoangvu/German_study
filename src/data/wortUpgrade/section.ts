import type { WortRow, WortSection } from "../wortUpgrade";

/** Turns compact [a2, b2, vi, rel, ex] rows into a section. */
export function section(
  title: string,
  titleVi: string,
  use: WortSection["use"],
  rows: WortRow[]
): WortSection {
  return {
    title,
    titleVi,
    use,
    rows: rows.map(([a2, b2, vi, rel, ex]) => ({ a2, b2, vi, rel, ex })),
  };
}
