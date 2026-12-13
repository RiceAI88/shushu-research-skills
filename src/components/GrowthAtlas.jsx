import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpOutlined, CaretRightFilled, PauseOutlined } from "@ant-design/icons";
import { createSurface, paintSurface } from "../growthSurface";
import { useSiteReducedMotion } from "./SiteMotion";

export function GrowthAtlas({ data, theme, lang, update }) {
  const dark = theme === "dark",
    zh = lang === "zh";
  const reduced = useSiteReducedMotion();
  const surface = useMemo(() => createSurface(data), [data]);
  const [mode, setMode] = useState(dark ? 0 : 1);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const canvas = useRef(null);
  const marker = useRef(null);
  const position = useRef(mode);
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

  useEffect(() => {
    const node = canvas.current;
    const ctx = node.getContext("2d");
    if (!ctx || !visible) return;
    const [x, y, rx, ry] = surface.point;
    function draw(t) {
      position.current = t;
      paintSurface(ctx, surface, dark, t);
      marker.current.style.left = (x + (rx - x) * t) / 16 + "%";
      marker.current.style.top = (y + (ry - y) * t) / 7.6 + "%";
    }
    const resize = () => {
      const scale = Math.min(2, window.devicePixelRatio);
      node.width = Math.round(node.clientWidth * scale);
      node.height = Math.round(node.clientHeight * scale);
      draw(position.current);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    const from = position.current;
    let frame;
    if (reduced || from === mode) position.current = mode;
    else {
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
  }, [dark, mode, reduced, visible, surface]);

  const date = (value) => value.slice(5).replace("-", ".");
  const format = (value) => value.toLocaleString("en-US");
  const labels = zh ? ["增长地形", "环形轨迹"] : ["Terrain", "Orbit"];
  const { rows, dates, total } = data;
  const { focus, day, peak } = surface;
  const range = dates[0].replaceAll("-", ".") + " — " + dates.at(-1).replaceAll("-", ".");
  const playback = paused
    ? zh
      ? "自动切换图谱"
      : "Play views"
    : zh
      ? "暂停切换图谱"
      : "Pause views";
  return (
    <>
      <div className="atlas-art" aria-hidden="true">
        <div className="atlas-plane" data-running={running}>
          <canvas ref={canvas} data-testid="ambient-particles" />
          <div className="atlas-marker" ref={marker}>
            <div>
              {focus.repo.split("/").at(-1)}
              <strong>
                {date(dates[day])}　+{format(peak)}
              </strong>
            </div>
          </div>
        </div>
      </div>
      <div className="atlas-controls container">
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
            <i>0{index + 1}</i>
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
          title={
            zh
              ? "连续快照中净增最多的科研 Skills，曲面高度按每日正增量非线性缩放"
              : "Top Skills by net growth across consecutive snapshots. Height scales positive daily gains nonlinearly."
          }
        >
          {zh
            ? `${rows.length} 个项目　·　${dates.length} 天净增 `
            : `${rows.length} projects · ${dates.length} days `}
          <strong>+{format(total)}</strong> Stars
        </span>
        <span className="atlas-range">{range}</span>
        <span className="sr-only">
          {focus.repo} · {dates[day]} +{format(peak)} Stars
        </span>
        <button
          type="button"
          className="atlas-link"
          onClick={() => update((s) => ({ ...s, section: "insights" }))}
        >
          {zh ? "查看数据洞察" : "View insights"} <ArrowUpOutlined rotate={45} />
        </button>
      </div>
    </>
  );
}
