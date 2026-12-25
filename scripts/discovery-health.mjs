// Consume the daily updater's metadata; no second round of GitHub API calls.
import { readFileSync } from "node:fs";
import { FEATURED_DISCOVER_SKILLS, RESEARCH_WORKFLOWS } from "../src/discoverData.js";
const {metadata, items} = JSON.parse(readFileSync("data/rankings.json"));
const {installations} = JSON.parse(readFileSync("config/editorial.json"));
const index = new Map(items.map(item => [item.repo.toLowerCase(), item]));
const targets = [...FEATURED_DISCOVER_SKILLS, ...RESEARCH_WORKFLOWS.flatMap(w => w.steps)];
const summaries = new Map();
const missingSummary = [];
for (const item of items) {
  if (item.repository_kind !== "skill") continue;
  const text = (item.curated_use_zh || item.description || "").trim();
  if (!/\p{Script=Han}/u.test(text)) missingSummary.push(item.repo);
  else {
    if (!summaries.has(text)) summaries.set(text, []);
    summaries.get(text).push(item.repo);
  }
}
const repeated = [...summaries.values()].filter(group => group.length > 1).flat();
const missing = targets.filter(t => index.get(t.repo.toLowerCase())?.repository_kind !== "skill");
const renamed = items.filter(item => item.previous_names?.length);
const pending = items.filter(item => item.refresh_status === "pending");
const outdated = Object.keys(installations).filter(repo => {
  const row = index.get(repo.toLowerCase());
  const review = Date.parse(installations[repo].reviewed_at);
  return !row || !Number.isFinite(review) ||
    (Date.parse(row.last_push_date) > review && Date.parse(metadata.generated_at) - review > 90 * 86400000);
});
console.log("## Directory review · " + metadata.generated_at.slice(0,10));
console.log("Manual review only; pending metadata or an older review does not imply failure.");
for (const [label, names] of [
  ["Missing Chinese summary", missingSummary],
  ["Repeated Chinese summary", repeated],
  ["Broken discovery references", missing.map(r => r.repo)],
  ["Previous repository names", renamed.map(r => r.repo)],
  ["Pending metadata checks", pending.map(r => r.repo)],
  ["Recheck installation instructions", outdated],
]) {
  console.log("- " + label + ": " + names.length + " " + names.map(name => "`"+name+"`").join(", "));
}
if (missing.length) process.exitCode = 1;
