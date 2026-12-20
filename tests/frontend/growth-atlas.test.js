import test from "node:test";
import assert from "node:assert/strict";
import { growthData } from "../../scripts/growth-data.mjs";
import { createSurface, focusSurface } from "../../src/growthSurface.js";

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
  const { atlas, trends, intervals } = growthData(series, items, "2026-11-08T16:00:00Z");
  assert.deepEqual(
    atlas.rows.map((row) => row.repo),
    ["one", "two"],
  );
  assert.equal(atlas.total, 21);
  assert.deepEqual(trends.one, [2, 3, -1, 3, 1, 2, 2]);
  assert.equal(trends.gap, undefined);
  assert.deepEqual(intervals.gap, [2, 3, null, 2, 1, 2, 2]);
  assert.equal(intervals.one, undefined);
  const surface = createSurface(atlas);
  assert.equal(surface.focus.repo, "two");
  assert.equal(atlas.dates[surface.day], "2026-11-02");
  assert.equal(surface.peak, 8);
  assert.ok(surface.lines.every((row) => row.every(Number.isFinite)));
  const later = growthData(series, items, "2026-11-10");
  assert.equal(later.atlas.dates.at(-1), "2026-11-08");
  assert.equal(later.trends.one, undefined);
  assert.deepEqual(later.intervals.one, [-1, 3, 1, 2, 2, null, 200]);
  assert.equal(later.intervals.two, undefined);
});

test("weekly intervals fall back up to two days when the exact 7-day baseline snapshot is missing", () => {
  // 缺少 11-03（精确 7 天前）与 11-06，但 11-02（8 天前）和 11-10（最新）存在真实观测
  const missingExactBase = {
    one: [
      { date: "2026-11-02", stars: 100 },
      { date: "2026-11-04", stars: 112 },
      { date: "2026-11-05", stars: 120 },
      { date: "2026-11-07", stars: 135 },
      { date: "2026-11-08", stars: 140 },
      { date: "2026-11-09", stars: 150 },
      { date: "2026-11-10", stars: 165 },
    ],
    // 仅近 4 天才收录的新项目，不应被误判为有 7 日基线
    two: [
      { date: "2026-11-07", stars: 10 },
      { date: "2026-11-10", stars: 50 },
    ],
  };
  const { trends, intervals } = growthData(missingExactBase, items, "2026-11-10T08:00:00Z");
  assert.equal(trends.one, undefined);
  assert.deepEqual(intervals.one, [12, 8, null, 15, 5, 10, 15]);
  assert.equal(intervals.two, undefined);
});

test("no invented surface when history is empty or too short", () => {
  assert.equal(growthData({}, items, "2026-11-10").atlas, null);
  assert.equal(growthData({ one: points([1, 2, 3]) }, items, "2026-11-10").atlas, null);
});

test("weekly focus uses the selected project's own peak without recomputing the surface", () => {
  const rows = [
    { repo: "a", values: [1, 8, 3, 0, 1, 2, 5] },
    { repo: "b", values: [1, 2, 3, 4, 7, 0, 1] },
  ];
  const atlas = createSurface({
    rows,
    dates: points(rows[0].values).map((p) => p.date),
    weekly: true,
  });
  const next = focusSurface(atlas, "b");
  assert.equal(next.lines, atlas.lines);
  assert.equal(next.focus.repo, "b");
  assert.equal(next.day, 4);
  assert.equal(next.peak, 7);
  assert.notEqual(next.ridge, atlas.ridge);
  assert.ok(next.point.every(Number.isFinite));
  assert.equal(focusSurface(next, "absent"), next);
});
