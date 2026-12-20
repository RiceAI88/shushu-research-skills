// Compile a small homepage snapshot. The full history remains lazy on the client.
const DAY = 86400000;

export function growthData(series, items, generatedAt) {
  const lastDay = Math.floor(Date.parse(generatedAt) / DAY);
  const samples = new Map();
  const dates = new Set();
  for (const { repo, repository_kind } of items) {
    const points = new Map();
    for (const { date, stars } of series[repo] || []) {
      const day = Date.parse(date) / DAY;
      if (!Number.isInteger(day) || day > lastDay || !Number.isFinite(stars) || stars < 0) continue;
      points.set(day, stars);
      if (repository_kind === "skill") dates.add(day);
    }
    samples.set(repo, points);
  }

  // Longest continuous window, at most 48 daily changes. Prefer the most recent tie.
  // Never treat a change across a missing snapshot as a single day's gain.
  let end,
    days = 0,
    run = 0;
  for (const day of [...dates].sort((a, b) => a - b)) {
    run = dates.has(day - 1) ? Math.min(48, run + 1) : 0;
    if (run >= days) {
      days = run;
      end = day;
    }
  }

  function changes(points, through, length) {
    const values = [];
    for (let day = through - length + 1; day <= through; day++) {
      if (!points.has(day) || !points.has(day - 1)) return null;
      values.push(points.get(day) - points.get(day - 1));
    }
    return values;
  }

  const trends = {};
  // A missing intermediate day does not invalidate the two endpoints.
  // Keep the hole and report the next change as a multi-day interval.
  const intervals = {};
  const projects = [];
  for (const { repo, repository_kind } of items) {
    const points = samples.get(repo);
    const week = changes(points, lastDay, 7);
    if (week) {
      trends[repo] = week;
    } else if (points.has(lastDay)) {
      // 当精确 7 天前快照漏采时，向前回退最多 2 天匹配最近真实基线，避免全站 7 日增长归零
      const baselineDay = [lastDay - 7, lastDay - 8, lastDay - 9].find((day) => points.has(day));
      if (baselineDay !== undefined) {
        let previous = points.get(baselineDay);
        intervals[repo] = Array.from({ length: 7 }, (_, i) => {
          const current = points.get(lastDay - 6 + i);
          if (current === undefined) return null;
          const delta = current - previous;
          previous = current;
          return delta;
        });
      }
    }
    if (repository_kind !== "skill" || days < 7) continue;
    const values = changes(points, end, days);
    if (!values) continue;
    const sum = values.reduce((a, b) => a + b, 0);
    if (sum > 0) projects.push({ repo, values, sum });
  }
  const rows = projects.sort((a, b) => b.sum - a.sum).slice(0, 32);
  const date = (day) => new Date(day * DAY).toISOString().slice(0, 10);
  const atlas =
    rows.length < 2
      ? null
      : {
          rows,
          dates: Array.from({ length: days }, (_, i) => date(end - days + 1 + i)),
          total: rows.reduce((sum, row) => sum + row.sum, 0),
        };
  return { atlas, trends, intervals, generatedAt };
}
