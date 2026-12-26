import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { tabKeys } from "./tabKeys";
import { trackEvent } from "../analytics";
import {
  outputCase,
  casePreviewUrl,
  caseTrustInfo,
} from "../outputCases";
import { outputCaseDetail } from "../outputCaseDetails";

// 按「学生想做出什么成果」划分 5 大视觉画廊分类
const SHOWCASE_CATEGORIES = [
  { id: "all", zh: "全部成果", en: "All" },
  { id: "figure", zh: "科研配图与架构", en: "Figures & Diagrams" },
  { id: "writing", zh: "论文写作与排版", en: "Writing & Layout" },
  { id: "literature", zh: "精读与文献矩阵", en: "Reading & Review" },
  { id: "data", zh: "数据分析与实验", en: "Data & Experiments" },
  { id: "slides", zh: "PPT 与学术海报", en: "Slides & Posters" },
];

function classifyShowcase(item, sample, detail) {
  const text = [
    item.repo,
    item.curated_use_zh,
    item.description,
    sample?.label?.[0],
    sample?.label?.[1],
    detail?.label?.[0],
    detail?.official?.title?.[0],
    sample?.title?.[0],
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (/(ppt|pptx|slide|poster|海报|汇报|答辩|beamer)/.test(text)) return "slides";
  if (/(figure|plot|chart|diagram|illustrat|visio|architecture|shap|矢量|配图|绘图|架构图|插图|可视化|气旋)/.test(text)) {
    return "figure";
  }
  if (/(stata|三线表|roc|mann-whitney|omics|bio|drug|mol|chem|genom|统计|回归|实证|实验|监控|建模|analysis|model|repro)/.test(text)) {
    return "data";
  }
  if (/(read|note|bilingual|zotero|arxiv|cnki|search|literature|matrix|精读|文献|双语|检索|综述|知网|题录)/.test(text)) {
    return "literature";
  }
  if (/(write|writing|paper|latex|word|docx|polish|humaniz|rebuttal|review|排版|润色|论文|写作|审稿|草稿)/.test(text)) {
    return "writing";
  }
  return "figure";
}

function fmtStars(n) {
  const v = Number(n || 0);
  if (v >= 1000) return `${(v / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(v);
}

// 画廊卡片图片懒加载 + 微光骨架占位，保证 16:10 卡片永不塌陷
function ShowcaseThumb({ src, alt, zh }) {
  const imgRef = useRef(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setStatus("loaded");
    } else {
      setStatus("loading");
    }
  }, [src]);

  return (
    <div className={`showcase-thumb-stage is-${status}`}>
      {status === "loading" && (
        <div className="case-img-placeholder" aria-hidden="true">
          <svg
            className="case-img-placeholder-icon"
            width="24"
            height="24"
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
        </div>
      )}
      {status === "error" && (
        <div className="case-img-placeholder is-error" aria-hidden="true">
          <span className="case-img-placeholder-text">
            {zh ? "点击卡片查看原图出处" : "Open card to view source"}
          </span>
        </div>
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`showcase-thumb-img${status === "loaded" ? " is-loaded" : ""}`}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
      />
    </div>
  );
}

const PAGE_SIZE = 24;

export default function ShowcasePage({
  items,
  lang = "zh",
  onOpenRepo,
  onOpenCatalog,
}) {
  const zh = lang === "zh";
  const [activeCat, setActiveCat] = useState("all");
  const [trustFilter, setTrustFilter] = useState("all"); // all | official | verified
  const [keyword, setKeyword] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // 汇总全站所有带真实产出案例的 Skills，按 Stars 排序（首页 12 款与高星项目自然靠前）
  const allEntries = useMemo(() => {
    const list = [];
    for (const item of items) {
      const sample = outputCase(item.repo);
      if (!sample) continue;
      const detail = outputCaseDetail(item.repo) || {};
      const trust = caseTrustInfo(sample, zh);
      const isOfficial = trust.id === "official";
      const imageUrl = isOfficial && detail.official?.image
        ? detail.official.image
        : sample.pages?.[0]
          ? casePreviewUrl(sample, sample.pages[0])
          : detail.official?.image || "";
      if (!imageUrl) continue;

      const labelPair = detail.label || sample.label || ["官方案例", "Official Case"];
      const titlePair = isOfficial && detail.official?.title
        ? detail.official.title
        : sample.title || [item.curated_use_zh || item.repo, item.description || item.repo];

      const catId = classifyShowcase(item, sample, detail);
      list.push({
        item,
        sample,
        detail,
        trust,
        isOfficial,
        imageUrl,
        label: labelPair[zh ? 0 : 1],
        title: titlePair[zh ? 0 : 1],
        catId,
        searchBlob: `${item.repo} ${item.curated_use_zh || ""} ${item.description || ""} ${titlePair[0]} ${titlePair[1]} ${labelPair[0]}`.toLowerCase(),
      });
    }
    return list.sort((a, b) => (b.item.stars || 0) - (a.item.stars || 0));
  }, [items, zh]);

  const categoryCounts = useMemo(() => {
    const counts = { all: allEntries.length };
    for (const e of allEntries) {
      counts[e.catId] = (counts[e.catId] || 0) + 1;
    }
    return counts;
  }, [allEntries]);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return allEntries.filter((e) => {
      if (activeCat !== "all" && e.catId !== activeCat) return false;
      if (trustFilter === "official" && !e.isOfficial) return false;
      if (trustFilter === "verified" && e.isOfficial) return false;
      if (q && !e.searchBlob.includes(q)) return false;
      return true;
    });
  }, [allEntries, activeCat, trustFilter, keyword]);

  const contextRepos = useMemo(() => filtered.map((e) => e.item), [filtered]);
  const visibleEntries = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - visibleEntries.length);

  const handleSelectCat = (id) => {
    setActiveCat(id);
    setVisibleCount(PAGE_SIZE);
    trackEvent("filter_showcase_category", { category: id });
  };

  return (
    <section
      className="showcase-page"
      data-testid="showcase-page"
      aria-labelledby="showcase-heading"
    >
      <header className="workflow-page-header">
        <div>
          <span className="guides-blog-kicker">
            {zh ? "RESEARCH SHOWCASE · 先看成果再选工具" : "RESEARCH SHOWCASE · OUTPUTS FIRST"}
          </span>
          <h2 id="showcase-heading">
            {zh
              ? `科研成果墙 · ${allEntries.length} 款真实产出实拍`
              : `Research Showcase · ${allEntries.length} Real Outputs`}
          </h2>
          <p>
            {zh
              ? "直接按科研图表、双栏论文、三线表、文献矩阵与学术 PPT 逛真实效果；看中哪张点开即可拿同款 Skill 与指令。"
              : "Browse real scientific figures, formatted papers, tables, and slides first. Click any card to get the exact Skill and prompt."}
          </p>
        </div>
        <button
          type="button"
          className="agent-guides-back-btn"
          onClick={() => onOpenCatalog({ casesOnly: true })}
        >
          {zh ? `去列表筛选全部 ${allEntries.length} 款 →` : `View all ${allEntries.length} in catalog →`}
        </button>
      </header>

      <div className="showcase-toolbar">
        <div
          className="workflow-tab-strip showcase-cat-strip"
          role="tablist"
          onKeyDown={tabKeys}
          aria-label={zh ? "成果类型筛选" : "Filter by output type"}
        >
          {SHOWCASE_CATEGORIES.map((cat) => {
            const isActive = activeCat === cat.id;
            const count = categoryCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                className={`workflow-pill${isActive ? " is-active" : ""}`}
                onClick={() => handleSelectCat(cat.id)}
              >
                {isActive && (
                  <motion.span
                    layoutId="showcase-cat-pill-bg"
                    className="workflow-pill-bg"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="workflow-pill-label">
                  {zh ? cat.zh : cat.en}
                  <em className="showcase-pill-count">{count}</em>
                </span>
              </button>
            );
          })}
        </div>

        <div className="showcase-subfilters">
          <div className="showcase-trust-pills" role="group" aria-label={zh ? "案例来源" : "Case source"}>
            {[
              { id: "all", zh: "全部来源", en: "All" },
              { id: "official", zh: "官方案例", en: "Official" },
              { id: "verified", zh: "鼠鼠实测", en: "Verified" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`showcase-trust-chip${trustFilter === opt.id ? " is-active" : ""}`}
                onClick={() => {
                  setTrustFilter(opt.id);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {opt.id === "official" && <i className="case-trust-dot is-blue" aria-hidden="true" />}
                {opt.id === "verified" && <i className="case-trust-dot is-green" aria-hidden="true" />}
                {zh ? opt.zh : opt.en}
              </button>
            ))}
          </div>

          <label className="showcase-search-box">
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="9" cy="9" r="6" />
              <path d="M13.8 13.8L17.5 17.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={zh ? "搜图表、论文、PPT 或仓库名…" : "Filter figures, papers, PPT…"}
              aria-label={zh ? "筛选成果墙" : "Filter showcase"}
            />
          </label>
        </div>
      </div>

      {visibleEntries.length === 0 ? (
        <div className="showcase-empty">
          <p>{zh ? "没有匹配的科研成果图，试试换个关键词或切回「全部成果」。" : "No matching showcase outputs found."}</p>
          <button
            type="button"
            className="showcase-load-more-btn"
            onClick={() => {
              setActiveCat("all");
              setTrustFilter("all");
              setKeyword("");
            }}
          >
            {zh ? "重置筛选" : "Reset filters"}
          </button>
        </div>
      ) : (
        <>
          <div className="showcase-grid" data-testid="showcase-grid">
            {visibleEntries.map((entry) => {
              const repoName = entry.item.repo.split("/")[1] || entry.item.repo;
              const ownerName = entry.item.repo.split("/")[0] || "";
              return (
                <article
                  key={entry.item.repo}
                  className="showcase-card"
                  data-testid="showcase-card"
                >
                  <button
                    type="button"
                    className="showcase-card-btn"
                    onClick={() => {
                      trackEvent("open_showcase_case", {
                        repo: entry.item.repo,
                        category: entry.catId,
                      });
                      onOpenRepo(entry.item.repo, contextRepos);
                    }}
                  >
                    <div className="showcase-media-frame">
                      <ShowcaseThumb
                        src={entry.imageUrl}
                        alt={entry.title}
                        zh={zh}
                      />
                      <div className="showcase-media-badges">
                        <span className="showcase-kind-pill">{entry.label}</span>
                        <span className={`case-trust-badge is-${entry.trust.id} is-compact`}>
                          <i className="case-trust-dot" aria-hidden="true" />
                          {entry.trust.short}
                        </span>
                      </div>
                    </div>
                    <div className="showcase-card-body">
                      <h3 className="showcase-card-title">{entry.title}</h3>
                      <div className="showcase-card-meta">
                        <span className="showcase-repo-tag">
                          <strong>{repoName}</strong>
                          <em>{ownerName}</em>
                        </span>
                        <span className="showcase-card-right">
                          <span className="showcase-stars">★ {fmtStars(entry.item.stars)}</span>
                          <span className="showcase-cta">
                            {zh ? "同款 →" : "Use →"}
                          </span>
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>

          {remaining > 0 && (
            <div className="showcase-load-more-wrap">
              <button
                type="button"
                className="showcase-load-more-btn"
                data-testid="showcase-load-more"
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
              >
                {zh
                  ? `加载更多科研成果（还有 ${remaining} 款）`
                  : `Load more outputs (${remaining} remaining)`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
