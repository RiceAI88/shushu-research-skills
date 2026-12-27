import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FEATURED_DISCOVER_SKILLS } from "../../src/discoverData.js";
import {
  outputCase,
  casePreviewUrl,
  caseDownloadUrl,
  TRUST_LEVELS,
  caseTrustInfo,
} from "../../src/outputCases.js";
import { outputCaseDetail } from "../../src/outputCaseDetails.js";
import { OFFICIAL_ONLY_REPOS } from "../../src/officialCasesBatch2.js";

test("all 12 featured Skills have verified cases with pinned commits, prompts, official tabs, and valid local/CDN artifacts", () => {
  const entries = FEATURED_DISCOVER_SKILLS.map(({ repo }) => ({
    repo,
    sample: outputCase(repo),
    detail: outputCaseDetail(repo),
  }));
  assert.equal(entries.filter((e) => e.sample && e.detail).length, FEATURED_DISCOVER_SKILLS.length);
  let officialCount = 0;
  for (const { sample, detail } of entries) {
    assert.match(detail.commit, /^[a-f0-9]{40}$/);
    assert.ok(TRUST_LEVELS[sample.trustLevel], "valid trustLevel");
    if (sample.hasOfficial) {
      assert.equal(caseTrustInfo(sample, true).short, "官方案例");
    } else {
      assert.ok(caseTrustInfo(sample, true).short.includes("实测"));
    }
    assert.ok(detail.source && detail.task.every(Boolean) && detail.result.every(Boolean));
    assert.ok(Array.isArray(detail.prompt) && detail.prompt.every((p) => p.length > 20), "reproducible prompt");
    assert.ok(detail.meta?.client && detail.meta?.runtime, "reproducible environment meta");
    if (detail.official) {
      officialCount++;
      assert.match(detail.official.image, /^https:\/\/cdn\.jsdelivr\.net\/gh\/RiceAI88\/shushu-cases-assets@[0-9a-f]{40}\/previews\/.*\/official\.webp$/);
      assert.match(detail.official.sourceUrl, /^https:\/\/github\.com\//);
    }
    if (sample.storage === "local") {
      for (const file of [detail.input, detail.output, ...sample.pages, detail.script].filter(Boolean)) {
        const url = /^(?:preview|page-\d+)\.(?:webp|png)$/i.test(file)
          ? casePreviewUrl(sample, file)
          : caseDownloadUrl(sample, file);
        const bytes = readFileSync("public" + url);
        assert.ok(bytes.length, file);
        if (file.endsWith(".png")) assert.equal(bytes.toString("hex", 0, 8), "89504e470d0a1a0a");
        if (file.endsWith(".pdf")) assert.equal(bytes.toString("ascii", 0, 5), "%PDF-");
        if (/\.(zip|pptx)$/.test(file)) assert.equal(bytes.toString("ascii", 0, 2), "PK");
      }
    } else {
      assert.match(casePreviewUrl(sample, sample.pages[0]), /^https:\/\/cdn\.jsdelivr\.net\/gh\/RiceAI88\/shushu-cases-assets@[0-9a-f]{40}\/previews\//);
      assert.match(caseDownloadUrl(sample, detail.output), /^https:\/\/github\.com\/RiceAI88\/shushu-cases-assets\/releases\/download\//);
    }
  }
  assert.equal(officialCount, 4, "4 featured skills carry official README cases");
  assert.equal(outputCase("unknown/tool"), undefined);
});

test("Top 100 official-only cases map to real ranked repos with valid CDN WebP previews and GitHub sources", () => {
  const rankings = JSON.parse(readFileSync("data/rankings.json", "utf8"));
  const known = new Set(rankings.items.map((i) => i.repo.toLowerCase()));
  const officialRepos = [
    "HKUSTDial/Supervisor-Skills",
    "aiming-lab/AutoResearchClaw",
    "larashero3-dotcom/lieflat-charts",
    "WUBING2023/PaperSpine",
    "jihe520/MathModelAgent",
    "mikubaka88/CCFA-Skills",
    "icip-cas/PPTAgent",
    "EvoScientist/EvoScientist",
    "synthetic-sciences/openscience",
    "Paper2Poster/Paper2Poster",
    "poco-ai/Agentero",
    "openags/paper-search-mcp",
    "LigphiDonk/academic-figure-generator",
    "EvoMap/AutoResearch",
    "zsyggg/paper-craft-skills",
    "PKU-DAIR/AutoSci",
    "917Dhj/DeepPaperNote",
    "hang-jin/editaplot",
    "yjz211/vivid-illustration-skill",
    "Spark-To-Paper-Skills/spark-to-paper-skills",
    "cynicalight/NeoRead",
    "Trae1ounG/paper-plot-skills",
    "CRui5in/paper-ppt-agent",
  ];
  for (const repo of officialRepos) {
    assert.ok(known.has(repo.toLowerCase()), `repo exists in rankings: ${repo}`);
    const sample = outputCase(repo);
    const detail = outputCaseDetail(repo);
    assert.ok(sample && detail?.official, `case + official detail present: ${repo}`);
    assert.equal(sample.trustLevel, "official");
    assert.match(detail.official.image, /^https:\/\/cdn\.jsdelivr\.net\/gh\/RiceAI88\/shushu-cases-assets@[0-9a-f]{40}\/previews\/.*\/official\.webp$/);
    assert.match(detail.official.sourceUrl, /^https:\/\/github\.com\//);
  }
  assert.ok(OFFICIAL_ONLY_REPOS.length >= 100, "100+ official-only cases indexed");
  let matchedInRankings = 0;
  for (const repoKey of OFFICIAL_ONLY_REPOS) {
    if (known.has(repoKey)) matchedInRankings += 1;
    const sample = outputCase(repoKey);
    const detail = outputCaseDetail(repoKey);
    assert.ok(sample && detail?.official, `official case + detail present: ${repoKey}`);
    assert.equal(sample.trustLevel, "official");
    assert.equal(caseTrustInfo(sample, true).short, "官方案例");
    assert.match(
      detail.official.image,
      /^https:\/\/cdn\.jsdelivr\.net\/gh\/RiceAI88\/shushu-cases-assets@[0-9a-f]{40}\/previews\/.*\/official\.webp$/,
    );
    assert.match(detail.official.sourceUrl, /^https:\/\/github\.com\//);
  }
  assert.ok(
    matchedInRankings >= Math.floor(OFFICIAL_ONLY_REPOS.length * 0.92),
    `at least 92% of official cases exist in current rankings (${matchedInRankings}/${OFFICIAL_ONLY_REPOS.length})`,
  );
  assert.ok(12 + OFFICIAL_ONLY_REPOS.length >= 115, "Total real cases >= 115");
});
