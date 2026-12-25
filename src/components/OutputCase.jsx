import React, { useRef, useState } from "react";
import { caseFile } from "../outputCases";

export default function OutputCase({ sample, repo, zh }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef(null);
  const t = pair => pair[zh ? 0 : 1];
  const file = name => caseFile(sample, name);
  const { pages, output, input, script, commit, source } = sample;
  const move = delta => setIndex(i => (i + delta + pages.length) % pages.length);
  const image = <img src={file(pages[index])} alt={t(sample.title) + " · " + (index + 1)} />;
  const paging = pages.length > 1 && <div className="case-pages">
    <button type="button" onClick={() => move(-1)}>{zh ? "上一页" : "Previous"}</button>
    <span aria-live="polite">{index + 1} / {pages.length}</span>
    <button type="button" onClick={() => move(1)}>{zh ? "下一页" : "Next"}</button>
  </div>;

  return (
    <section className="drawer-module-card output-case" data-testid="drawer-visual-preview">
      <div className="drawer-visual-head">
        <strong>{t(sample.title)}</strong>
        <span className="usage-scenario-tag">{t(sample.label)}</span>
      </div>
      <button type="button" className="case-zoom" onClick={() => dialog.current.showModal()}
        aria-label={zh ? "放大预览" : "Enlarge preview"}>{image}</button>
      {paging}
      <p>{t(sample.result)}</p>
      <div className="case-links">
        <a download href={file(output)}>{zh ? "下载" : "Download"} {output.split(".").pop().toUpperCase()}</a>
        <a download href={file(input)}>{zh ? "原始输入" : "Input"} · {input.split(".").pop().toUpperCase()}</a>
        {script && <a download href={file(script)}>{zh ? "绘图脚本" : "Plot script"}</a>}
      </div>
      <details>
        <summary>{zh ? "论文来源与制作方法" : "Papers, procedure and version"}</summary>
        <p>{t(sample.task)}</p>
        <div className="case-links">
          <a href="https://arxiv.org/pdf/1608.06993v5#page=6" target="_blank" rel="noreferrer">DenseNet · {zh ? "表 3" : "Table 3"}</a>
          {sample.id !== "figure" && <>
            <a href="https://arxiv.org/pdf/1512.03385v1#page=6" target="_blank" rel="noreferrer">ResNet · {zh ? "表 3" : "Table 3"}</a>
            <a href="https://arxiv.org/pdf/1801.04381v4#page=7" target="_blank" rel="noreferrer">MobileNetV2 · {zh ? "表 4" : "Table 4"}</a>
          </>}
          <a download href="/cases/imagenet.zip">{zh ? "复现包与日志" : "Scripts and logs"} ↓</a>
        </div>
        <a href={`https://github.com/${repo}/blob/${commit}/${source}`} target="_blank" rel="noreferrer">
          {source.split("/").pop()} · {commit.slice(0, 7)} ↗
        </a> · 2026-12-25 UTC
      </details>
      <dialog ref={dialog} aria-label={t(sample.title)} onKeyDown={e => {
        e.stopPropagation();
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}>
        <button type="button" onClick={() => dialog.current.close()}>{zh ? "关闭预览" : "Close preview"} ×</button>
        {image}
        {paging}
      </dialog>
    </section>
  );
}
