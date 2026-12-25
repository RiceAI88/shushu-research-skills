import React, { useRef, useState } from "react";
import { caseFile, caseTrustInfo } from "../outputCases";
import { copyText } from "../clipboard";

export default function OutputCase({ sample, repo, zh }) {
  const [index, setIndex] = useState(0);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const dialog = useRef(null);
  const t = (pair) => (Array.isArray(pair) ? pair[zh ? 0 : 1] : pair);
  const file = (name) => caseFile(sample, name);
  const trust = caseTrustInfo(sample, zh);
  const { pages, output, input, script, commit, source, meta, table, notes, prompt } = sample;
  const move = (delta) => setIndex((i) => (i + delta + pages.length) % pages.length);
  const image = (
    <img src={file(pages[index])} alt={t(sample.title) + " · " + (index + 1)} />
  );
  const currentNote = notes ? t(notes)?.[index] : "";
  const promptText = prompt ? t(prompt) : "";

  const handleCopyPrompt = async () => {
    if (!promptText) return;
    try {
      await copyText(promptText);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      setCopiedPrompt(false);
    }
  };

  const paging = pages.length > 1 && (
    <div className="case-pages">
      <button type="button" onClick={() => move(-1)}>
        {zh ? "上一页" : "Previous"}
      </button>
      <span aria-live="polite">
        {index + 1} / {pages.length}
      </span>
      <button type="button" onClick={() => move(1)}>
        {zh ? "下一页" : "Next"}
      </button>
    </div>
  );

  return (
    <section className="drawer-module-card output-case" data-testid="drawer-visual-preview">
      <div className="drawer-visual-head">
        <div className="case-head-title">
          <strong>{t(sample.title)}</strong>
          <span className={`case-trust-badge is-${trust.id}`} data-testid="case-trust-badge">
            <i className="case-trust-dot" aria-hidden="true" />
            {trust.short}
          </span>
        </div>
        <span className="usage-scenario-tag">{t(sample.label)}</span>
      </div>

      <button
        type="button"
        className={`case-zoom${sample.displayMode === "table" ? " is-live-table" : ""}`}
        onClick={() => dialog.current.showModal()}
        aria-label={zh ? "放大预览" : "Enlarge preview"}
      >
        {sample.displayMode === "table" && table ? (
          <div className="case-live-table-wrap">
            <table className="case-live-table">
              <thead>
                <tr>
                  {t(table.headers).map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t(table.rows).map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className={cIdx === 0 ? "is-src" : undefined}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          image
        )}
        <span className="case-zoom-hint" aria-hidden="true">
          ⛶ {zh ? "放大" : "Zoom"}
        </span>
      </button>

      {paging}

      {currentNote && (
        <div className="case-slide-note" data-testid="case-slide-note">
          <span className="case-slide-note-label">
            {zh ? `第 ${index + 1} 页配套讲稿` : `Slide ${index + 1} speaker note`}
          </span>
          <p>{currentNote}</p>
        </div>
      )}

      <p className="case-result-summary">{t(sample.result)}</p>

      {meta && (
        <div className="case-meta-strip" data-testid="case-meta-strip">
          <div className="case-meta-pills">
            {meta.client && <span>{meta.client}</span>}
            {meta.runtime && <span>{meta.runtime}</span>}
            {meta.duration && <span>{t(meta.duration)}</span>}
            {meta.cost && <span>{t(meta.cost)}</span>}
          </div>
          {meta.caveat && (
            <div className="case-meta-caveat">
              {zh ? "注意：" : "Note: "}
              {t(meta.caveat)}
            </div>
          )}
        </div>
      )}

      {promptText && (
        <div className="case-prompt-box" data-testid="case-prompt-box">
          <div className="case-prompt-head">
            <span>{zh ? "本次实测完整指令（可直接复用）" : "Reproducible prompt"}</span>
            <button
              type="button"
              className={`case-prompt-copy${copiedPrompt ? " is-copied" : ""}`}
              data-testid="copy-case-prompt"
              onClick={handleCopyPrompt}
            >
              {copiedPrompt
                ? zh ? "已复制 ✓" : "Copied ✓"
                : zh ? "复制同款指令" : "Copy prompt"}
            </button>
          </div>
          <p className="case-prompt-text">{promptText}</p>
        </div>
      )}

      <div className="case-links">
        <a download href={file(output)}>
          {zh ? "下载" : "Download"} {output.split(".").pop().toUpperCase()}
        </a>
        <a download href={file(input)}>
          {zh ? "原始输入" : "Input"} · {input.split(".").pop().toUpperCase()}
        </a>
        {script && (
          <a download={script.replace(/\.txt$/, "")} href={file(script)}>
            {zh ? "绘图脚本" : "Plot script"}
          </a>
        )}
      </div>

      <details>
        <summary>{zh ? "论文来源与制作方法" : "Papers, procedure and version"}</summary>
        <p>{t(sample.task)}</p>
        <div className="case-links">
          <a href="https://arxiv.org/pdf/1608.06993v5#page=6" target="_blank" rel="noreferrer">
            DenseNet · {zh ? "表 3" : "Table 3"}
          </a>
          {sample.id !== "figure" && (
            <>
              <a href="https://arxiv.org/pdf/1512.03385v1#page=6" target="_blank" rel="noreferrer">
                ResNet · {zh ? "表 3" : "Table 3"}
              </a>
              <a href="https://arxiv.org/pdf/1801.04381v4#page=7" target="_blank" rel="noreferrer">
                MobileNetV2 · {zh ? "表 4" : "Table 4"}
              </a>
            </>
          )}
          <a download href="/cases/imagenet.zip">
            {zh ? "复现包与日志" : "Scripts and logs"} ↓
          </a>
        </div>
        <a
          href={`https://github.com/${repo}/blob/${commit}/${source}`}
          target="_blank"
          rel="noreferrer"
        >
          {source.split("/").pop()} · {commit.slice(0, 7)} ↗
        </a>{" "}
        · {sample.testedAt || "2026-12-25"} UTC
      </details>

      <dialog
        ref={dialog}
        aria-label={t(sample.title)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <div className="case-dialog-bar">
          <span>{t(sample.title)}</span>
          <button type="button" onClick={() => dialog.current.close()}>
            {zh ? "关闭预览" : "Close preview"} ×
          </button>
        </div>
        {image}
        {currentNote && <p className="case-dialog-note">{currentNote}</p>}
        {paging}
      </dialog>
    </section>
  );
}
