import test from "node:test";
import assert from "node:assert/strict";
import { growthData } from "../../scripts/growth-data.mjs";
import { createSurface } from "../../src/growthSurface.js";

const items = ["one", "two", "gap", "other"].map((repo) => ({
  repo,
  repository_kind: repo === "other" ? "related" : "skill",
}));
const points = (stars, start = 1) =>
  stars.map((value, i) => ({
    date: "2026-11-" + String(start + i).padStart(2, "0"),
    stars: value,
  }));

test("the atlas uses consecutive days and signed growth, excluding incomplete series", () => {
  const first = points([10, 12, 15, 14, 17, 18, 20, 22]);
  const series = {
    one: [...first, ...points([222], 10)],
    two: points([2, 10, 10, 11, 11, 11, 11, 11]),
    gap: first.filter((_, i) => i !== 3),
    other: points([1, 2, 3, 40, 50, 60, 70, 80]),
  };
  const { atlas, trends } = growthData(series, items, "2026-11-08T16:00:00Z");
  assert.deepEqual(
    atlas.rows.map((row) => row.repo),
    ["one", "two"],
  );
  assert.equal(atlas.total, 21);
  assert.deepEqual(trends.one, [2, 3, -1, 3, 1, 2, 2]);
  assert.equal(trends.gap, undefined);
  const surface = createSurface(atlas);
  assert.equal(surface.focus.repo, "two");
  assert.equal(atlas.dates[surface.day], "2026-11-02");
  assert.equal(surface.peak, 8);
  assert.ok(surface.lines.every((row) => row.every(Number.isFinite)));
  const later = growthData(series, items, "2026-11-10");
  assert.equal(later.atlas.dates.at(-1), "2026-11-08");
  assert.equal(later.trends.one, undefined);
});

test("no invented surface when history is empty or too short", () => {
  assert.equal(growthData({}, items, "2026-11-10").atlas, null);
  assert.equal(growthData({ one: points([1, 2, 3]) }, items, "2026-11-10").atlas, null);
});
