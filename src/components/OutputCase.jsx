import React, { useEffect, useRef, useState } from "react";
import {
  ASSET_REPO,
  ASSET_RELEASE_TAG,
  caseDownloadUrl,
  casePreviewUrl,
  caseTrustInfo,
  previewFallbackUrls,
} from "../outputCases";
import { outputCaseDetail } from "../outputCaseDetails";
import { copyText } from "../clipboard";

// 案例图片懒加载 + 骨架占位 + 4 线路 CDN 自动容灾回退 + 手动重试
function CaseLazyImage({ src, alt, zh }) {
  const imgRef = useRef(null);
  const candidates = previewFallbackUrls(src);
  const [mirrorIdx, setMirrorIdx] = useState(0);
  const [status, setStatus] = useState("loading");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    setMirrorIdx(0);
    setStatus("loading");
  }, [src]);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setStatus("loaded");
    } else {
      setStatus("loading");
    }
  }, [src, mirrorIdx, retry]);

  const activeBase = candidates[mirrorIdx] || src;
  const finalSrc = retry > 0 ? `${activeBase}${activeBase.includes("?") ? "&" : "?"}r=${retry}` : activeBase;

  const triggerRetry = (e) => {
    e?.stopPropagation?.();
    setMirrorIdx(0);
    setRetry((n) => n + 1);
  };

  return (
    <div className={`case-img-stage is-${status}`}>
      {status === "loading" && (
        <div className="case-img-placeholder" aria-hidden="true">
          <svg
            className="case-img-placeholder-icon"
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="16" rx="2.5" />
            <circle cx="8.5" cy="9.5" r="1.4" />
            <path d="M21 15.5l-4.8-4.5a1.4 1.4 0 0 0-2 0L6.5 19" />
          </svg>
          <span className="case-img-placeholder-text">
            {zh ? "正在加载高清案例图…" : "Loading preview image…"}
          </span>
        </div>
      )}
      {status === "error" && (
        <div
          className="case-img-placeholder is-error"
          onClick={triggerRetry}
        >
          <span className="case-img-placeholder-text">
            {zh ? "预览图加载较慢，可点此重试或查看下方 GitHub 原图" : "Preview failed to load. Retry or open GitHub source below."}
          </span>
          <span
            role="button"
            tabIndex={0}
            className="case-img-retry"
            onClick={triggerRetry}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                triggerRetry(e);
              }
            }}
          >
            {zh ? "重新加载" : "Retry"}
          </span>
        </div>
      )}
      <img
        ref={imgRef}
        src={finalSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`case-lazy-img${status === "loaded" ? " is-loaded" : ""}`}
        onLoad={() => setStatus("loaded")}
        onError={() => {
          if (mirrorIdx + 1 < candidates.length) {
            setMirrorIdx((i) => i + 1);
          } else {
            setStatus("error");
          }
        }}
      />
    </div>
  );
}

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
  const trust = caseTrustInfo(merged, zh);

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
  const activeSrc = showingOfficial ? official.image : preview(pages[index]);
  const activeAlt = showingOfficial ? t(official.title) : `${t(merged.title)} · ${index + 1}`;
  const activeImage = (
    <CaseLazyImage key={`${repo}-${showingOfficial ? "official" : index}`} src={activeSrc} alt={activeAlt} zh={zh} />
  );
  const dialogImage = (
    <img key={`dialog-${showingOfficial ? "official" : index}`} src={activeSrc} alt={activeAlt} />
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
            {trust.id === "official"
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
            className={`case-source-tab${!showingOfficial ? " is-active is-official" : ""}`}
            onClick={() => setSourceTab("verified")}
          >
            <i className="case-trust-dot is-blue" aria-hidden="true" />
            {zh ? "复现示例与下载" : "Repro & downloads"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={showingOfficial}
            className={`case-source-tab${showingOfficial ? " is-active is-official" : ""}`}
            onClick={() => setSourceTab("official")}
          >
            <i className="case-trust-dot is-blue" aria-hidden="true" />
            {zh ? "官方案例原图" : "Official image"}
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
                {zh ? "切回复现示例与文件下载 →" : "Switch to repro & downloads →"}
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
        {dialogImage}
        {currentNote && <p className="case-dialog-note">{currentNote}</p>}
        {paging}
      </dialog>
    </section>
  );
}
