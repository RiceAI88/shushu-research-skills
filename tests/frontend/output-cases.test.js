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
    assert.ok(caseTrustInfo(sample, true).short.includes("实测"));
    assert.ok(detail.source && detail.task.every(Boolean) && detail.result.every(Boolean));
    assert.ok(Array.isArray(detail.prompt) && detail.prompt.every((p) => p.length > 20), "reproducible prompt");
    assert.ok(detail.meta?.client && detail.meta?.runtime, "reproducible environment meta");
    if (detail.official) {
      officialCount++;
      assert.match(detail.official.image, /^https:\/\/cdn\.jsdelivr\.net\/gh\/RiceAI88\/shushu-cases-assets@main\/previews\/.*\/official\.webp$/);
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
      assert.match(casePreviewUrl(sample, sample.pages[0]), /^https:\/\/cdn\.jsdelivr\.net\/gh\/RiceAI88\/shushu-cases-assets@main\/previews\//);
      assert.match(caseDownloadUrl(sample, detail.output), /^https:\/\/github\.com\/RiceAI88\/shushu-cases-assets\/releases\/download\//);
    }
  }
  assert.equal(officialCount, 4, "4 featured skills carry official README cases");
  assert.equal(outputCase("unknown/tool"), undefined);
});
