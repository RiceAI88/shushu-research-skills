import { readFileSync } from "node:fs";
import vm from "node:vm";

// Validate the UI against raw snapshots, independently of the build pipeline.
const context = { window: {} };
vm.runInNewContext(
  readFileSync(new URL("../../data/history.js", import.meta.url), "utf8"),
  context,
);
const { series } = context.window.ACADEMIC_SKILLS_HISTORY;

export function weeklyDelta(repo, generatedAt) {
  const end = generatedAt.slice(0, 10);
  const start = new Date(Date.parse(end) - 7 * 86400000).toISOString().slice(0, 10);
  const first = series[repo]?.find((point) => point.date === start)?.stars;
  const last = series[repo]?.find((point) => point.date === end)?.stars;
  return Number.isFinite(first) && Number.isFinite(last) ? last - first : null;
}
