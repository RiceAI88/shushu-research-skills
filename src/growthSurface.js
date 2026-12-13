// Both projections use the same samples. Blend their coordinates instead of
// redrawing unrelated charts when the user changes the projection.
const TAU = Math.PI * 2;
const STEPS = 672;
const SHOULDER = 44;
const LAYERS = 124;
const mix = (a, b, t) => a + (b - a) * t;

function smooth(values, index) {
  const i = Math.floor(index),
    t = index - i;
  const b = values[i],
    a = values[i - 1] ?? b;
  const c = values[i + 1] ?? b,
    d = values[i + 2] ?? c;
  return b + t * 0.5 * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

function project(u, v, h, peakTime, weekly) {
  const angle = (u - peakTime) * TAU * 0.936;
  const radius = 483 - v * 11.3;
  const dx = radius * Math.cos(angle);
  const dy = radius * Math.sin(angle) * 0.398 + dx * 0.085;
  return [
    weekly ? 1420 - u * 640 + (v - 12) * 9 : 1194 - u * 1137 + (v - 11) * 22 + peakTime * 760,
    520 + v * 10.4 - u * 40 - (weekly ? 388 : 452) * h,
    1100 + dx * 0.7,
    396 + dy * 0.92 - (weekly ? 160 : 218) * h,
  ];
}

export function createSurface({ rows, dates, weekly = false }) {
  const peak = Math.max(...rows.flatMap((row) => row.values));
  const focus = rows.find((row) => row.values.includes(peak));
  const day = focus.values.indexOf(peak);
  const peakTime = day / (dates.length - 1);
  // Put the largest daily spike on a central ridge, flanked by lower series.
  const order = rows.filter((row) => row !== focus);
  const left = order.filter((_, i) => i % 3 === 0).reverse();
  const layers = [...left, focus, ...order.filter((_, i) => i % 3 !== 0)];
  // Keep the six weekly ridges separated. Short histories may have fewer projects.
  if (weekly) {
    const front = rows.slice(0, 6);
    const rest = rows.slice(front.length);
    const order = [4, 2, 0, 1, 3, 5].filter((index) => index < front.length);
    order.forEach((index, i) => {
      const at = Math.round(((i + 1) * rest.length) / (order.length + 1));
      rest.splice(at, 0, front[index]);
    });
    layers.splice(0, layers.length, ...rest);
  }
  const samples = layers.map((row) => {
    const heights = row.values.map((value) => Math.pow(Math.max(0, value) / peak, 0.465));
    return Array.from({ length: STEPS + 1 }, (_, i) =>
      smooth(heights, (i / STEPS) * (dates.length - 1)),
    );
  });
  const angleOrigin = weekly
    ? rows[0].values.indexOf(Math.max(...rows[0].values)) / (dates.length - 1)
    : peakTime;
  const lines = Array.from({ length: LAYERS + 1 }, () => new Float32Array((SHOULDER + STEPS + 1) * 4));
  for (let i = -SHOULDER; i <= STEPS; i++) {
    const column = samples.map((points) => points[Math.max(0, i)]);
    // Taper the front cut of the terrain to its base. In orbit view these
    // extra vertices collapse onto the first sample, not another data point.
    const t = Math.min(1, 1 + i / SHOULDER);
    for (let j = 0; j <= LAYERS; j++) {
      const v = (j / LAYERS) * (layers.length - 1);
      const h = Math.max(0, Math.min(1, smooth(column, v)));
      const point = project(
        Math.max(0, i) / STEPS,
        (v * 31) / (layers.length - 1),
        h,
        angleOrigin,
        weekly,
      );
      if (i < 0) {
        point[0] += (1 - t) * 82;
        point[1] += (weekly ? 388 : 452) * h * (1 - t * t * (3 - 2 * t));
      }
      lines[j].set(point, (i + SHOULDER) * 4);
    }
  }
  return focusSurface({ lines, layers, weekly }, focus.repo);
}

// Selection changes only the highlighted path and marker, never the geometry.
export function focusSurface(surface, repo) {
  const { layers, lines } = surface;
  const index = layers.findIndex((row) => row.repo === repo);
  if (index < 0 || surface.focus?.repo === repo) return surface;
  const focus = layers[index];
  const peak = Math.max(...focus.values);
  const day = focus.values.indexOf(peak);
  const ridge = Math.round((index * LAYERS) / (layers.length - 1));
  const offset = (SHOULDER + Math.round((day * STEPS) / (focus.values.length - 1))) * 4;
  return { ...surface, focus, peak, day, ridge, point: lines[ridge].slice(offset, offset + 4) };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function guides(ctx, dark, ring) {
  ctx.save();
  ctx.globalAlpha = ring;
  ctx.strokeStyle = dark ? "#8abaff60" : "#8793a561";
  ctx.lineWidth = 0.8;
  for (let r = 570; r > 50; r -= 83) {
    ctx.beginPath();
    ctx.ellipse(1100, 396, r * 0.7, r * 0.365, 0.11, 0, TAU);
    ctx.stroke();
  }
  ctx.beginPath();
  for (let i = 0; i < 96; i++) {
    const angle = (TAU * i) / 96;
    const x = 0.7 * Math.cos(angle),
      y = 0.366 * Math.sin(angle) + x * 0.11;
    const r = i % 8 ? 553 : 534;
    ctx.moveTo(1100 + x * r, 396 + y * r);
    ctx.lineTo(1100 + x * 565, 396 + y * 565);
  }
  ctx.stroke();
  ctx.restore();
}

export function paintSurface(ctx, surface, dark, ring) {
  const { lines, point, ridge } = surface;
  const { width, height } = ctx.canvas;
  ctx.setTransform(width / 1600, 0, 0, height / 760, 0, 0);
  ctx.clearRect(0, 0, 1600, 760);
  const settled = ring === 0 || ring === 1;
  let seed = 10423;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  if (dark) {
    ctx.fillStyle = "#b8daff80";
    for (let i = 0; i < 1450; i++) {
      const size = random() ** 4 * 1.6 + 0.3;
      ctx.fillRect(random() * 1600, random() * 650, size, size);
    }
  } else {
    ctx.fillStyle = "#9da6b461";
    for (let x = 600; x < 1510; x += 12)
      for (let y = 100; y < 630; y += 15) ctx.fillRect(x, y, 0.9, 1.2);
  }
  if (ring) guides(ctx, dark, ring);
  const gradient = ctx.createLinearGradient(0, 120, 0, 720);
  gradient.addColorStop(0, "#efffff");
  gradient.addColorStop(0.35, "#83ccff");
  gradient.addColorStop(0.72, "#4789f1");
  gradient.addColorStop(1, "#243e67");
  const step = settled ? 1 : 4;
  for (let j = 0; j <= LAYERS; j += step) {
    const row = lines[j],
      major = j % 4 === 0;
    const path = new Path2D();
    for (let i = 0; i < row.length; i += step * 4) {
      path.lineTo(mix(row[i], row[i + 2], ring), mix(row[i + 1], row[i + 3], ring));
    }
    ctx.strokeStyle = dark ? gradient : "#17263e";
    ctx.globalAlpha = dark ? (major ? 0.84 : 0.36) : major ? 0.72 : 0.25;
    ctx.lineWidth = major ? 1.1 : 0.65;
    ctx.stroke(path);
    if (ring < 1) {
      path.lineTo(mix(row.at(-4), row.at(-2), ring), 850);
      path.lineTo(mix(row[0], row[2], ring), 850);
      ctx.globalAlpha = (1 - ring) ** 3 * (major ? 0.58 : 0.22);
      ctx.fillStyle = dark ? "#041329" : "#f6f7f9";
      ctx.fill(path);
    }
    if (dark && settled) {
      ctx.globalAlpha = ring ? 0.35 : 0.84;
      ctx.fillStyle = "#a4d9ff";
      for (let i = ring * SHOULDER * 4; i < row.length; i += 4) {
        const size = 0.4 + random() ** 3 * 1.8;
        const spread = random() ** 6 * 23 + 2;
        ctx.fillRect(
          row[i + 2 * ring] + random() * 4 - 2,
          row[i + 1 + 2 * ring] + (random() - 0.5) * spread,
          size,
          size,
        );
      }
    }
  }
  ctx.globalAlpha = 1;
  const accent = dark ? "#ffac70" : "#e94b21";
  if (surface.weekly || !dark || ring > 0) {
    ctx.beginPath();
    const row = lines[ridge];
    for (let i = 0; i < row.length; i += 4)
      ctx.lineTo(mix(row[i], row[i + 2], ring), mix(row[i + 1], row[i + 3], ring));
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.7;
    ctx.globalAlpha = dark && !surface.weekly ? ring : 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  const x = mix(point[0], point[2], ring),
    y = mix(point[1], point[3], ring);
  ctx.strokeStyle = dark ? "#c2d9f0" : "#69798c";
  ctx.lineWidth = 0.9;
  ctx.setLineDash([2, 4]);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 62);
  ctx.lineTo(x - 30, y - 80);
  ctx.stroke();
  ctx.setLineDash([]);
  circle(ctx, x, y, 11, accent + "40");
  circle(ctx, x, y, 5, accent);
  circle(ctx, x, y, 2, "#fff");
}
