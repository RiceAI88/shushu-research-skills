import React, { useState } from "react";
import { PALETTE, RESEARCH, IRIS, INK, HAMSTER } from "../palette";
import { createThemes, themeCss } from "../tokens";
import { copyText } from "../clipboard";
import "./PalettePreview.css";

const presets = { 科研蓝: RESEARCH, 鼠鼠绿: HAMSTER, 鸢尾紫: IRIS, 墨蓝铜: INK };
const preset = new URLSearchParams(location.search).get("preset");
const initial = Object.hasOwn(presets, preset) ? presets[preset] : PALETTE;
const labels = {
  primary: "主色", warm: "强调色", bg: "背景",
  panel: "卡片", text: "正文", muted: "辅助文字",
};

export default function PalettePreview({ themes, onChange }) {
  const [palette, setPalette] = useState(initial);
  React.useLayoutEffect(() => {
    if (initial !== PALETTE) onChange(createThemes(initial));
  }, [onChange]);
  const [message, setMessage] = useState("");
  function apply(next) {
    setMessage("");
    setPalette(next);
    onChange(createThemes(next));
  }
  async function copy() {
    try {
      await copyText("export const PALETTE = " + JSON.stringify(palette, null, 2) + ";");
      setMessage("已复制，替换 src/palette.js 最后一行");
    } catch {
      setMessage("复制失败，请允许剪贴板访问");
    }
  }
  return (
    <aside className="palette-preview" aria-label="本地配色预览">
      <style>{themeCss(themes)}</style>
      <details open>
        <summary>配色预览 <small>仅本地</small></summary>
        <div className="palette-presets">
          {Object.entries(presets).map(([name, preset]) => (
            <button key={name} aria-pressed={Object.keys(preset).every(key => palette[key] === preset[key])} onClick={() => apply(preset)}>
              <i style={{ background: preset.primary }} />{name}
            </button>
          ))}
        </div>
        <div className="palette-fields">
          {Object.entries(labels).map(([key, title]) => (
            <label key={key}>
              <input type="color" aria-label={title} value={palette[key]}
                onChange={e => {
                  const next = { ...palette, [key]: e.target.value.toUpperCase() };
                  if (key === "warm") delete next.darkWarm;
                  apply(next);
                }} />
              <span>{title}<code>{palette[key]}</code></span>
            </label>
          ))}
        </div>
        <div className="palette-actions">
          <button onClick={() => apply(PALETTE)}>还原</button>
          <button onClick={copy}>复制配置</button>
        </div>
        <small role="status">{message || "用站点明暗切换查看效果，试色不会保存"}</small>
      </details>
    </aside>
  );
}
