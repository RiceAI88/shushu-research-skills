import React, { useLayoutEffect, useRef } from "react";

// 保留原生按钮的键盘语义，按实际文案宽度定位滑块。
export function SwitchThumb({ value, tabs = false }) {
  const thumb = useRef(null);
  useLayoutEffect(() => {
    const node = thumb.current;
    const buttons = node.parentElement.querySelectorAll("button");
    const active = buttons[value];
    if (!active) return;
    function measure() {
      node.style.width =
        Math.max(0, active.offsetWidth - (tabs ? 0 : 4)) + "px";
      node.style.transform = "translateX(" + active.offsetLeft + "px)";
    }
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    buttons.forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, [value, tabs]);
  return <i ref={thumb} aria-hidden="true" />;
}

export function Switch({ items, value, change, tabs = false }) {
  return (
    <div className={tabs ? "tabs" : "segment"}>
      <SwitchThumb value={value} tabs={tabs} />
      {items.map((item, i) => (
        <button
          type="button"
          key={i}
          aria-pressed={i === value}
          onClick={() => change(i)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
