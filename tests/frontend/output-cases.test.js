import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FEATURED_DISCOVER_SKILLS } from "../../src/discoverData.js";
import { outputCase, caseFile, TRUST_LEVELS, caseTrustInfo } from "../../src/outputCases.js";

test("every tested preview has a pinned source, trust badge, reproducible prompt and local artifacts", () => {
  const samples = FEATURED_DISCOVER_SKILLS.map(({ repo }) => outputCase(repo)).filter(Boolean);
  assert.ok(samples.length >= 3);
  for (const sample of samples) {
    assert.match(sample.commit, /^[a-f0-9]{40}$/);
    assert.ok(TRUST_LEVELS[sample.trustLevel], "valid trustLevel");
    assert.ok(caseTrustInfo(sample, true).short.includes("实测"));
    assert.ok(sample.source && sample.task.every(Boolean) && sample.result.every(Boolean));
    assert.ok(Array.isArray(sample.prompt) && sample.prompt.every((p) => p.length > 20), "reproducible prompt");
    assert.ok(sample.meta?.client && sample.meta?.runtime, "reproducible environment meta");
    for (const file of [sample.input, sample.output, ...sample.pages, sample.script].filter(Boolean)) {
      const bytes = readFileSync("public" + caseFile(sample, file));
      assert.ok(bytes.length, file);
      if (file.endsWith(".png")) assert.equal(bytes.toString("hex", 0, 8), "89504e470d0a1a0a");
      if (file.endsWith(".pdf")) assert.equal(bytes.toString("ascii", 0, 5), "%PDF-");
      if (/\.(zip|pptx)$/.test(file)) assert.equal(bytes.toString("ascii", 0, 2), "PK");
    }
  }
  assert.equal(outputCase("unknown/tool"), undefined);
});
