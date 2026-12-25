import React, { useRef, useState } from "react";
import {
  ASSET_REPO,
  ASSET_RELEASE_TAG,
  caseDownloadUrl,
  casePreviewUrl,
  caseTrustInfo,
} from "../outputCases";
import { outputCaseDetail } from "../outputCaseDetails";
import { copyText } from "../clipboard";

export default function OutputCase({ sample, repo, zh }) {
  const detail = outputCaseDetail(repo) || {};
  const merged = { ...sample, ...detail };
  const [sourceTab, setSourceTab] = useState("verified");
  const [index, setIndex] = useState(0);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const dialog = useRef(null);

  const t = (pair) => (Array.isArray(pair) ? pair[zh ? 0 : 1] : pair);
  const preview = (name) => casePreviewUrl(merged, name);
  const download = (name) => caseDownloadUrl(merged, name);
  const isOfficialOnly = merged.trustLevel === "official";
  const hasOfficial = Boolean(merged.official);
  const showingOfficial = isOfficialOnly || (hasOfficial && sourceTab === "official");
  const trust = showingOfficial
    ? { id: "official", short: zh ? "官方案例" : "Official" }
    : caseTrustInfo(merged, zh);

  const {
    pages,
    output,
    input,
    script,
    commit,
    source,
    meta,
    table,
    diff,
    bilingual,
    notes,
    prompt,
    official,
  } = merged;
  const move = (delta) => {
    if (!pages?.length) return;
    setIndex((i) => (i + delta + pages.length) % pages.length);
  };
  const activeImage = showingOfficial ? (
    <img key="official" src={official.image} alt={t(official.title)} />
  ) : (
    <img key={`verified-${index}`} src={preview(pages[index])} alt={t(merged.title) + " · " + (index + 1)} />
  );
  const currentNote = !showingOfficial && notes ? t(notes)?.[index] : "";
  const promptText = prompt ? t(prompt) : "";
  const isLiveSurface =
    !showingOfficial &&
    ((merged.displayMode === "table" && table) ||
      (merged.displayMode === "diff" && diff) ||
      (merged.displayMode === "bilingual" && bilingual));
  const isImageNetLocal = merged.storage === "local";
  const scriptLabel =
    script?.endsWith(".bib")
      ? zh ? "BibTeX 题录" : "BibTeX"
      : script?.endsWith(".md")
        ? zh ? "统计报告" : "Report"
        : script?.endsWith(".txt") && !script.endsWith(".py.txt")
          ? zh ? "运行日志" : "Run log"
          : zh ? "绘图脚本" : "Plot script";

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

  const paging = !showingOfficial && (pages?.length || 0) > 1 && (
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
        <div className="case-head-stack">
          <span className={`drawer-step-kicker is-${trust.id}`} data-testid="case-trust-badge">
            {showingOfficial
              ? `OFFICIAL SHOWCASE · ${trust.short}`
              : trust.id === "verified"
                ? `VERIFIED CASE · ${trust.short}`
                : trust.short}
          </span>
          <strong>{showingOfficial ? t(official.title) : t(merged.title)}</strong>
        </div>
        <span className="usage-scenario-tag">{t(merged.label)}</span>
      </div>

      {hasOfficial && !isOfficialOnly && (
        <div
          className="case-source-switch"
          role="tablist"
          aria-label={zh ? "切换实测案例与官方案例" : "Switch between verified and official cases"}
          data-testid="case-source-switch"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!showingOfficial}
            className={`case-source-tab${!showingOfficial ? " is-active is-verified" : ""}`}
            onClick={() => setSourceTab("verified")}
          >
            <i className="case-trust-dot is-green" aria-hidden="true" />
            {zh ? "鼠鼠实测" : "Verified"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={showingOfficial}
            className={`case-source-tab${showingOfficial ? " is-active is-official" : ""}`}
            onClick={() => setSourceTab("official")}
          >
            <i className="case-trust-dot is-blue" aria-hidden="true" />
            {zh ? "官方案例" : "Official"}
          </button>
        </div>
      )}

      <button
        type="button"
        className={`case-zoom${isLiveSurface ? " is-live-table" : ""}`}
        onClick={(e) => {
          e.currentTarget.blur();
          dialog.current.showModal();
        }}
        aria-label={zh ? "放大预览" : "Enlarge preview"}
      >
        {showingOfficial ? (
          activeImage
        ) : merged.displayMode === "table" && table ? (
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
        ) : merged.displayMode === "diff" && diff ? (
          <div className="case-live-diff">
            <div className="case-diff-pane is-before">
              <span className="case-diff-tag">{t(diff.beforeLabel)}</span>
              <p>{t(diff.before)}</p>
            </div>
            <div className="case-diff-pane is-after">
              <span className="case-diff-tag">{t(diff.afterLabel)}</span>
              <p>{t(diff.after)}</p>
            </div>
          </div>
        ) : merged.displayMode === "bilingual" && bilingual ? (
          <div className="case-live-bilingual">
            <div className="case-bi-pane">
              <span className="case-diff-tag">ORIGINAL ENGLISH</span>
              <p>{bilingual.en}</p>
            </div>
            <div className="case-bi-pane is-zh">
              <span className="case-diff-tag">{zh ? "中文精译与批注" : "Bilingual Notes"}</span>
              <p>{bilingual.zh}</p>
            </div>
          </div>
        ) : (
          activeImage
        )}
        <span className="case-zoom-hint" aria-hidden="true">
          ⛶ {zh ? "放大" : "Zoom"}
        </span>
      </button>

      {paging}

      {showingOfficial ? (
        <>
          <p className="case-result-summary">{t(official.caption)}</p>
          <div className="case-links">
            <a href={official.sourceUrl} target="_blank" rel="noreferrer">
              {zh ? "查看 GitHub 官方原图出处 ↗" : "View official image on GitHub ↗"}
            </a>
            {!isOfficialOnly && (
              <button
                type="button"
                className="case-switch-back-link"
                onClick={() => setSourceTab("verified")}
              >
                {zh ? "切回鼠鼠实测（下载复现文件）→" : "Switch to verified run & downloads →"}
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          {currentNote && (
            <div className="case-slide-note" data-testid="case-slide-note">
              <span className="case-slide-note-label">
                {zh ? `第 ${index + 1} 页配套讲稿` : `Slide ${index + 1} speaker note`}
              </span>
              <p>{currentNote}</p>
            </div>
          )}

          <p className="case-result-summary">{t(merged.result)}</p>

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
            <a download={output} href={download(output)}>
              {zh ? "下载" : "Download"} {output.split(".").pop().toUpperCase()}
            </a>
            <a download={input} href={download(input)}>
              {zh ? "原始输入" : "Input"} · {input.split(".").pop().toUpperCase()}
            </a>
            {script && (
              <a download={script.replace(/\.txt$/, "")} href={download(script)}>
                {scriptLabel}
              </a>
            )}
          </div>

          <details>
            <summary>{zh ? "论文来源与制作方法" : "Papers, procedure and version"}</summary>
            <p>{t(merged.task)}</p>
            <div className="case-links">
              {isImageNetLocal ? (
                <>
                  <a href="https://arxiv.org/pdf/1608.06993v5#page=6" target="_blank" rel="noreferrer">
                    DenseNet · {zh ? "表 3" : "Table 3"}
                  </a>
                  {merged.id !== "figure" && (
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
                </>
              ) : (
                <a
                  href={`https://github.com/${ASSET_REPO}/releases/tag/${ASSET_RELEASE_TAG}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {zh ? "实测资产仓与完整下载包" : "Case assets release"} ↗
                </a>
              )}
            </div>
            <a
              href={`https://github.com/${repo}/blob/${commit}/${source}`}
              target="_blank"
              rel="noreferrer"
            >
              {source.split("/").pop()} · {commit.slice(0, 7)} ↗
            </a>{" "}
            · {merged.testedAt || "2026-12-25"} UTC
          </details>
        </>
      )}

      <dialog
        ref={dialog}
        aria-label={showingOfficial ? t(official.title) : t(merged.title)}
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
          <span>{showingOfficial ? t(official.title) : t(merged.title)}</span>
          <button type="button" onClick={() => dialog.current.close()}>
            {zh ? "关闭预览" : "Close preview"} ×
          </button>
        </div>
        {activeImage}
        {currentNote && <p className="case-dialog-note">{currentNote}</p>}
        {paging}
      </dialog>
    </section>
  );
}
