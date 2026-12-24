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
  // The UI uses the most recent available baseline 7–9 days before the snapshot.
  const first = [7, 8, 9].map(days => {
    const start = new Date(Date.parse(end) - days * 86400000).toISOString().slice(0, 10);
    return series[repo]?.find(point => point.date === start)?.stars;
  }).find(Number.isFinite);
  const last = series[repo]?.find((point) => point.date === end)?.stars;
  return Number.isFinite(first) && Number.isFinite(last) ? last - first : null;
}
