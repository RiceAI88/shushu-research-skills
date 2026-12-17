import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CaretRightFilled, PauseOutlined } from "@ant-design/icons";
import { createSurface, focusSurface, paintSurface } from "../growthSurface";
import { useThemeTokens } from "../ThemeContext";
import { useSiteReducedMotion } from "./SiteMotion";

export function GrowthAtlas({ data, theme, lang, focusRepo }) {
  const dark = theme === "dark",
    zh = lang === "zh";
  const reduced = useSiteReducedMotion();
  const colors = useThemeTokens().surface;
  const geometry = useMemo(() => createSurface(data), [data]);
  const surface = useMemo(() => focusSurface(geometry, focusRepo), [geometry, focusRepo]);
  const [mode, setMode] = useState(dark ? 0 : 1);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const canvas = useRef(null);
  const marker = useRef(null);
  const position = useRef(mode);
  const lastData = useRef(data);
  const running = !reduced && !paused && visible;

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (!document.hidden) setMode((previous) => 1 - previous);
    }, 12000);
    return () => clearInterval(timer);
  }, [running]);

  // Fade in a new date range, but keep the chart steady when moving across rows.
  useLayoutEffect(() => {
    const changed = lastData.current !== data;
    lastData.current = data;
    if (!changed || reduced || !visible) return;
    const entry = canvas.current.parentElement.animate?.(
      { opacity: [0.45, 1], scale: [0.985, 1] },
      { duration: 320, easing: "cubic-bezier(.22,.8,.25,1)" },
    );
    return () => entry?.cancel();
  }, [data, reduced, visible]);

  useLayoutEffect(() => {
    const node = canvas.current;
    const ctx = node.getContext("2d");
    if (!ctx || !visible) return;
    const [x, y, rx, ry] = surface.point;
    const label = marker.current.firstElementChild;
    let leftLimit, topLimit, plane;
    function draw(t) {
      position.current = t;
      paintSurface(ctx, surface, dark, t, colors);
      if (plane) {
        const px = plane.x + (plane.width * (x + (rx - x) * t)) / 1600;
        const py = plane.y + (plane.height * (y + (ry - y) * t)) / 760;
        label.style.right = Math.min(innerWidth < 901 ? 13 : 21, px - leftLimit) + "px";
        label.style.bottom = Math.min(innerWidth < 901 ? 15 : 32, py - topLimit) + "px";
      }
      marker.current.style.left = (x + (rx - x) * t) / 16 + "%";
      marker.current.style.top = (y + (ry - y) * t) / 7.6 + "%";
    }
    const resize = (entries) => {
      const scale = Math.min(2, window.devicePixelRatio);
      const width = Math.round(node.clientWidth * scale);
      const height = Math.round(node.clientHeight * scale);
      if (entries && node.width === width && node.height === height) return;
      if (node.width !== width) node.width = width;
      if (node.height !== height) node.height = height;
      if (focusRepo || innerWidth < 901) {
        plane = node.getBoundingClientRect();
        leftLimit =
          (innerWidth < 901
            ? 0
            : node.closest(".site-header").querySelector(".week-panel")?.getBoundingClientRect().right ||
              0) +
          label.offsetWidth +
          12;
        topLimit =
          node.closest(".atlas-art").getBoundingClientRect().top +
          label.offsetHeight +
          (innerWidth < 901 ? 5 : 88);
      } else {
        plane = null;
        label.style.removeProperty("right");
        label.style.removeProperty("bottom");
      }
      draw(position.current);
    };

    const from = position.current;
    let frame;
    if (reduced) position.current = mode;
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    if (!reduced && from !== mode) {
      const start = performance.now();
      function morph(time) {
        const t = Math.min(1, Math.max(0, (time - start) / 1050));
        draw(from + (mode - from) * (t * t * (3 - 2 * t)));
        if (t < 1) frame = requestAnimationFrame(morph);
      }
      frame = requestAnimationFrame(morph);
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [dark, mode, reduced, visible, surface, focusRepo, colors]);

  const date = (value) => value.slice(5).replace("-", ".");
  const format = (value) => value.toLocaleString("en-US");
  const labels = zh ? ["增长地形", "环形轨迹"] : ["Terrain", "Orbit"];
  const { rows, dates, total } = data;
  const { focus, day, peak } = surface;
  const start = data.starts?.[day];
  const span = data.weekly ? 7 : dates.length;
  const peakLabel = start && Date.parse(dates[day]) - Date.parse(start) > 86400000
    ? date(start) + "–" + date(dates[day]) : date(dates[day]);
  const period = (data.starts?.[0] || new Date(Date.parse(dates[0]) - 86400000).toISOString().slice(0, 10))
    + " – " + dates.at(-1);

  const playback = paused ? (zh ? "自动切换图谱" : "Play views") : zh ? "暂停切换图谱" : "Pause views";
  return (
    <>
      <div className="atlas-art" data-week={Boolean(focusRepo)} aria-hidden="true">
        <div className="atlas-plane" data-running={running}>
          <canvas ref={canvas} data-testid="growth-surface" />
          <div className="atlas-marker" ref={marker}>
            <div>
              {focus.repo.split("/").at(-1)}
              <strong>
                {peakLabel}　+{format(peak)}
              </strong>
            </div>
          </div>
        </div>
      </div>
      <div className="atlas-controls container" data-mode={mode}>
        <span className="atlas-figure" aria-hidden="true">FIG. 0{mode + 1}</span>
        {labels.map((label, index) => (
          <button
            type="button"
            className="atlas-mode"
            key={index}
            aria-pressed={mode === index}
            onClick={() => {
              setPaused(true);
              setMode(index);
            }}
          >
            {label}
          </button>
        ))}
        {!reduced && (
          <button
            type="button"
            className="atlas-play"
            aria-label={playback}
            title={playback}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? <CaretRightFilled /> : <PauseOutlined />}
          </button>
        )}
        <span
          className="atlas-summary"
          title={period + (zh
            ? " · 曲面展示相邻实测快照之间的增长，跨日变化标注起止日期"
            : " · Changes between observed snapshots; multi-day peaks show both dates.")}
        >
          {zh
            ? `${rows.length} 个项目 / ${span} 天净增 `
            : `${rows.length} projects / ${span} days `}
          <strong>+{format(total)}</strong> Stars
        </span>

        <span className="sr-only">
          {focus.repo} · {start && start + " – "}{dates[day]} +{format(peak)} Stars
        </span>
      </div>
    </>
  );
}
