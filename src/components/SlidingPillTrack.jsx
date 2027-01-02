import React, { useLayoutEffect, useRef, useState } from "react";

// 通用轻量物理滑块轨道：自动跟踪内部激活按钮（.is-active / aria-pressed="true" / aria-selected="true"），支持多行换行与响应式缩放
export function SlidingPillTrack({
  activeKey,
  className = "",
  thumbClassName = "sliding-pill-thumb is-ink-thumb",
  children,
  ...rest
}) {
  const containerRef = useRef(null);
  const [pill, setPill] = useState({ x: 0, y: 0, w: 0, h: 0, ready: false });

  useLayoutEffect(() => {
    const box = containerRef.current;
    if (!box) return undefined;

    const measure = () => {
      const active = box.querySelector(
        ':scope > button.is-active, :scope > button[aria-pressed="true"], :scope > button[aria-selected="true"]',
      );
      if (!active) {
        setPill((prev) => (prev.ready ? { ...prev, ready: false } : prev));
        return;
      }
      setPill((prev) => {
        const next = {
          x: active.offsetLeft,
          y: active.offsetTop,
          w: active.offsetWidth,
          h: active.offsetHeight,
          ready: true,
        };
        if (
          prev.ready &&
          prev.x === next.x &&
          prev.y === next.y &&
          prev.w === next.w &&
          prev.h === next.h
        ) {
          return prev;
        }
        return next;
      });
    };

    measure();
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    ro?.observe(box);
    box.querySelectorAll(":scope > button").forEach((btn) => ro?.observe(btn));
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeKey]);

  const thumbStyle = pill.ready
    ? {
        width: `${pill.w}px`,
        height: `${pill.h}px`,
        transform: `translate3d(${pill.x}px, ${pill.y}px, 0)`,
        opacity: 1,
      }
    : { opacity: 0 };

  return (
    <div ref={containerRef} className={`has-sliding-pill ${className}`.trim()} {...rest}>
      <span className={thumbClassName} style={thumbStyle} aria-hidden="true" />
      {children}
    </div>
  );
}
