import { outputCase, caseFile, caseTrustInfo } from "../outputCases";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { StarFilled, StarOutlined } from "@ant-design/icons";
import {
  DISCOVER_TASKS,
  FEATURED_DISCOVER_SKILLS,
  RESEARCH_WORKFLOWS,
} from "../discoverData";
import { SkillPreviewVisual } from "./SkillPreviewVisual";
import { AGENT_PLATFORMS, detectAgents, catalogState, filterItems } from "../domain";
import { trackEvent } from "../analytics";

// Nano Banana 3 生成的 8 大科研任务极简工业风图标（哑光白瓷 + 拉丝炭黑 + 信号橙）
import iconFind from "../../assets/tasks/find.jpg";
import iconRead from "../../assets/tasks/read.jpg";
import iconWrite from "../../assets/tasks/write.jpg";
import iconFigures from "../../assets/tasks/figures.jpg";
import iconAnalyze from "../../assets/tasks/analyze.jpg";
import iconReproduce from "../../assets/tasks/reproduce.jpg";
import iconReview from "../../assets/tasks/review.jpg";
import iconSlides from "../../assets/tasks/slides.jpg";

// 真实博客封面图（用于底部装机与验证排错专栏卡片）
import coverNetwork from "../../assets/guides/cover-network-safety.jpg";
import coverAntigravityQr from "../../assets/guides/cover-antigravity-qr.jpg";
import coverCodexOtp from "../../assets/guides/cover-codex-otp.jpg";

const TASK_ICON_IMAGES = {
  find: iconFind,
  read: iconRead,
  write: iconWrite,
  figures: iconFigures,
  analyze: iconAnalyze,
  reproduce: iconReproduce,
  review: iconReview,
  slides: iconSlides,
};

const CARD_GLYPHS = {
  table: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 21.5v-16Zm16 0A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 1.5v-16Z" />
    </svg>
  ),
  chart: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 19h16M7 15l3.5-4 3 2.5L18 8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ppt: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M12 16v4m-4 0h8" strokeLinecap="round" />
    </svg>
  ),
  diff: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" strokeLinecap="round" />
      <path d="m18.5 3.5-8 8v3h3l8-8-3-3Z" strokeLinejoin="round" />
    </svg>
  ),
  threeline: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M5 19V12m7 7V7m7 12V4" strokeLinecap="round" />
    </svg>
  ),
  bilingual: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5a12 12 0 0 1 0 17M12 3.5a12 12 0 0 0 0 17" />
    </svg>
  ),
  arch: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="8.5" width="5.5" height="7" rx="1.5" />
      <rect x="15.5" y="8.5" width="5.5" height="7" rx="1.5" />
      <path d="M8.5 12h7" strokeLinecap="round" />
    </svg>
  ),
  repro: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M9.5 3.5v5.5L5 17.2A2 2 0 0 0 6.8 20h10.4A2 2 0 0 0 19 17.2L14.5 9V3.5M8 3.5h8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  rebuttal: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 3h8l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
      <path d="m9 14 2 2 4.5-4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  cnki: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.2 4.2" strokeLinecap="round" />
    </svg>
  ),
  docx: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 3h8l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
      <path d="M8 12h8M8 16h5" strokeLinecap="round" />
    </svg>
  ),
  bio: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M9 4.5v15m6-15v15M4 9.5h16M4 14.5h16" strokeLinecap="round" />
    </svg>
  ),
};

const SearchSuggestions = React.lazy(() => import("./SearchSuggestions"));

const QUICK_HINTS = {
  zh: ["文献综述矩阵", "去 AI 味润色", "Stata 三线表", "Nature 科研绘图", "知网核心题录"],
  en: ["Literature review", "Humanizer", "Stata", "Figures"],
};

const WORKFLOW_CHAINS = {
  "cn-thesis": "cnki → matrix → polish → docx",
  "sci-paper": "pdf-read → nature-fig → tex → rebuttal",
  "econ-empirical": "lit → stata-did → 3line-table → write",
  "bio-med": "pubmed → scanpy → prism-stats → meta",
};

const STARTER_GUIDES_HOOK = [
  {
    slug: "network-and-account-safety",
    cover: coverNetwork,
    tag_zh: "入门准备",
    tag_en: "Setup",
    meta_zh: "5 分钟阅读",
    meta_en: "5 min read",
    title_zh: "外网怎么用不封号？以 Clash Verge 为例讲透 TUN 与防封设置",
    title_en: "Network & Anti-Ban Setup Guide (Clash Verge)",
    desc_zh: "配实录截图讲清虚拟网卡开关、固定节点原则与终端连不上排查。",
    desc_en: "Step-by-step TUN mode and stable-node setup with real screenshots.",
  },
  {
    slug: "antigravity-qr-verification",
    cover: coverAntigravityQr,
    tag_zh: "账号验证",
    tag_en: "Verification",
    meta_zh: "iOS / Android",
    meta_en: "iOS / Android",
    title_zh: "被 Antigravity 弹 Verify 扫码/扫脸卡住？苹果与安卓通关步骤",
    title_en: "Fix Antigravity Verify QR & Live Selfie Checks",
    desc_zh: "覆盖 iOS 免登录跳转、安卓 Play 认证与扫脸报 400 错误处理。",
    desc_en: "Verified iOS and Android steps plus 400 error troubleshooting.",
  },
  {
    slug: "codex-phone-verification-and-otp",
    cover: coverCodexOtp,
    tag_zh: "Codex 认证",
    tag_en: "Codex OTP",
    meta_zh: "附 OTP 教程",
    meta_en: "With 2FA",
    title_zh: "Codex 登录提示「电话号码是必填项」与开启 OTP 防止二次验证",
    title_en: "Bypass Codex Phone Loop & Enable OTP 2FA",
    desc_zh: "绕开反复接码循环，配置身份验证器彻底稳住客户端登录态。",
    desc_en: "Resolve forced phone checks and lock in authenticator 2FA.",
  },
];

function formatCompactCount(n) {
  if (!Number.isFinite(n) || n <= 0) return "";
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export default function DiscoverHome({
  setup,
  inputRef, discoveryDraft, openInContext,
  prepareSearch, indexError,
  t,
  items,
  totalSkillsCount,
  recentCount = 0,
  newWeekCount = 0,
  taskCounts = {},
  state,
  update,
  onOpenGuide,
  onOpenCatalog,
  onOpenWorkflow,
}) {
  const zh = state.lang === "zh";

  const [draftQuery, setDraftQuery] = useState(discoveryDraft.current);
  const [focused, setFocused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [composing, setComposing] = useState(false);
  const keyHandler = useRef(null);
  const guideGrid = useRef(null);
  const [loadCovers, setLoadCovers] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (loadCovers || !guideGrid.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setLoadCovers(true);
    }, { rootMargin: "350px" });
    observer.observe(guideGrid.current);
    return () => observer.disconnect();
  }, [loadCovers]);

  const repoMap = useMemo(
    () => new Map(items.map((it) => [it.repo.toLowerCase(), it])),
    [items],
  );

  const slidesCount = useMemo(() =>
    filterItems(items, catalogState(state, {stage: "slides"})).length, [items, state]);
  const [preferClient, setPreferClient] = useState(false);
  const [clientId, setClientId] = useState("");
  useEffect(() => {
    if (state.repo) return;
    try { setClientId(localStorage.getItem("prs-install-client") || ""); } catch { /* local preferences unavailable */ }
  }, [state.repo]);
  const client = AGENT_PLATFORMS.find(a => a.id === clientId);
  const featuredCards = useMemo(
    () =>
      FEATURED_DISCOVER_SKILLS.map((card) => {
        const live = repoMap.get(card.repo.toLowerCase());
        return {
          ...card,
          compatible: Boolean(live && client && detectAgents(live).includes(client.id)),
          stars: live?.stars || 0,
          installs: Number(live?.install_count || live?.skills_sh_installs || 0),
          delta7: Number(live?.star_delta_7d || 0),
        };
      }).sort((a,b) => preferClient ? Number(b.compatible) - Number(a.compatible) : 0),
    [repoMap, preferClient, client],
  );

  const flowId = /meta\s*分析|生信|医学文献/i.test(draftQuery) ? "biomed"
    : /实证论文|经管论文/.test(draftQuery) ? "econ"
    : /返修|大修|sci投稿/i.test(draftQuery) ? "sci"
    : /毕业论文|学位论文/.test(draftQuery) ? "thesis" : "";
  const flow = RESEARCH_WORKFLOWS.find(w => w.id === flowId);
  const handleSubmitSearch = (e) => {
    e?.preventDefault?.();
    if (composing) return;
    const q = draftQuery.trim();
    trackEvent("discover_search_submit", { hasQuery: Boolean(q) });
    onOpenCatalog({ query: q });
  };

  const handleClickTask = (task) => {
    trackEvent("discover_click_task", { task: task.id });
    if (task.mode === "stage") {
      onOpenCatalog({ stage: task.id, task: "all" });
    } else {
      onOpenCatalog({ task: task.id, stage: "" });
    }
  };

  const handleToggleFavorite = (e, repo) => {
    e.stopPropagation();
    const exists = state.favorites.includes(repo);
    update((s) => ({
      ...s,
      favorites: exists
        ? s.favorites.filter((r) => r !== repo)
        : [...s.favorites, repo],
    }));
  };

  return (
    <div className="discover-home" data-testid="discover-home">
      {/* 1. 纯正原站 Studio 居中极简首屏 */}
      <section className="discover-hero-studio discover-stagger" style={{ "--stagger": 0 }}>
        <span className="studio-kicker">RESEARCH SKILLS DIRECTORY</span>
        <h1 className="discover-hero-title">
          {zh ? (
            <>
              你想解决什么<em>科研问题</em>？
            </>
          ) : (
            <>
              What <em>research task</em> are you solving?
            </>
          )}
        </h1>
        <div className="discover-live-row">
          <span>
            <i className="discover-live-dot" aria-hidden="true" />
            {zh ? "已收录 " : "Indexed "}
            <b>{totalSkillsCount}</b>
            {zh ? " 款科研 Skills" : " research Skills"}
          </span>
          {recentCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {zh ? "近 30 天更新 " : "Active "}
                <b>{recentCount}</b>
              </span>
            </>
          )}
          {newWeekCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {zh ? "本周新增 " : "New this week "}
                <strong>+{newWeekCount}</strong>
              </span>
            </>
          )}
        </div>

        <form className="discover-search-form" onSubmit={handleSubmitSearch}>
          <div className="discover-search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.8-3.8" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              ref={inputRef}
              autoComplete="off"
              role="combobox"
              aria-expanded="false"
              value={draftQuery}
              onFocus={() => {
                prepareSearch?.();
                setFocused(true);
                setExpanded(true);
              }}
              onBlur={() => setFocused(false)}
              onClick={() => setExpanded(true)}
              onChange={e => {
                discoveryDraft.current = e.target.value;
                setDraftQuery(e.target.value);
                setExpanded(true);
              }}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={() => setComposing(false)}
              onKeyDown={e => {
                if (!composing) keyHandler.current?.(e);
              }}
              placeholder={
                zh
                  ? "搜索任务，如文献综述"
                  : 'Search tasks, e.g. literature review'
              }
              aria-label={zh ? "搜索科研 Skills" : "Search research Skills"}
              data-testid="discover-search-input"
            />
            <button type="submit" className="discover-search-submit" data-testid="discover-search-submit">
              {zh ? "搜索" : "Search"}
            </button>
            {focused && !composing && (
              <React.Suspense fallback={null}>
                <SearchSuggestions
                  discovery openInContext={openInContext} flow={flow} onOpenWorkflow={onOpenWorkflow}
                  indexPending={Boolean(prepareSearch) && !indexError}
                  state={{ ...state, query: draftQuery }}
                  {...{ items, update, t, focused, expanded, keyHandler, inputRef }}
                  expand={() => setExpanded(true)}
                  dismiss={() => setExpanded(false)}
                />
              </React.Suspense>
            )}
          </div>
          {indexError && <button className="discover-quick-chip" type="button" onClick={prepareSearch}>
            {zh ? "暂时仅搜索主目录 · 重试加载子技能" : "Catalog only · Retry sub-skills"}
          </button>}
          <div className="discover-quick-hints">
            <span>{zh ? "常搜：" : "Popular:"}</span>
            {QUICK_HINTS[zh ? "zh" : "en"].map((chip) => (
              <button
                key={chip}
                type="button"
                className="discover-quick-chip"
                onClick={() => onOpenCatalog({ query: chip })}
              >
                {chip}
              </button>
            ))}
          </div>
        </form>
      </section>

      {/* 2. 8 大科研任务极简矩阵（Nano Banana 3 工业质感 3D 图标 + 实时收录数） */}
      <section className="discover-tasks-bar" aria-label={zh ? "按科研任务查找" : "Browse by research task"}>
        {DISCOVER_TASKS.map((task, idx) => {
          const iconSrc = TASK_ICON_IMAGES[task.id] || iconFind;
          const count =
            task.mode === "stage"
              ? slidesCount
              : Number(taskCounts?.[task.id] || 0);
          return (
            <button
              key={task.id}
              type="button"
              className="discover-task-tile discover-stagger"
              style={{ "--stagger": idx + 1 }}
              data-testid={`discover-task-${task.id}`}
              onClick={() => handleClickTask(task)}
            >
              <div className="discover-task-top">
                <span className="discover-task-icon" aria-hidden="true">
                  <img src={iconSrc} alt="" loading="eager" decoding="async" />
                </span>
                {count > 0 && <span className="discover-task-count">{count}</span>}
              </div>
              <span className="discover-task-label">{zh ? task.zh : task.en}</span>
            </button>
          );
        })}
      </section>

      {/* 3. 精选 Skills（100% 继承原站 .repository-card 质感 + 瑞士微缩规格预览槽） */}
      <section className="discover-featured-section" aria-labelledby="discover-featured-heading">
        <div className="discover-section-head">
          <div className="discover-section-title">
            <h2 id="discover-featured-heading">{zh ? "精选科研 Skills" : "Featured Research Skills"}</h2>
            <span>
              {zh
                ? `按高频任务严选 ${featuredCards.length} 款 · 预览产出示例`
                : `${featuredCards.length} curated picks with sample outputs`}
            </span>
          </div>
          <div className="discover-section-controls">
            {client && <button type="button" className="guides-crumb-back" aria-pressed={preferClient}
              onClick={() => setPreferClient(v => !v)}>
              {preferClient ? "✓ " : ""}{client.label}{zh ? " 优先" : " first"}
            </button>}
            {state.favorites.length > 0 && (
              <button
                type="button"
                className="guides-crumb-back"
                onClick={() => onOpenCatalog({ favOnly: true })}
              >
                ★ {zh ? `我的收藏 (${state.favorites.length})` : `Saved (${state.favorites.length})`}
              </button>
            )}
            <button
              type="button"
              className="discover-view-all"
              data-testid="discover-view-all"
              onClick={() => onOpenCatalog({})}
            >
              <span>{zh ? `浏览全量 ${totalSkillsCount} 款` : `Browse all ${totalSkillsCount}`}</span>
              <span className="discover-arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <div className="discover-skills-grid">
          {featuredCards.map((card, idx) => {
            const saved = state.favorites.includes(card.repo);
            const sample = outputCase(card.repo);
            const glyph = CARD_GLYPHS[card.previewType] || CARD_GLYPHS.table;
            return (
              <article
                key={card.repo}
                className="discover-skill-card discover-stagger"
                style={{ "--stagger": Math.min(idx, 6) + 2 }}
                data-testid="discover-skill-card"
                onClick={() => {
                  trackEvent("discover_open_skill", { repo: card.repo });
                  openInContext(card.repo, featuredCards.map(f => repoMap.get(f.repo.toLowerCase())).filter(Boolean));
                }}
              >
                <div className="discover-card-header">
                  <span className="discover-project-glyph" aria-hidden="true">
                    {glyph}
                  </span>
                  <div className="discover-card-heading">
                    <h3>
                      <button type="button" className="discover-title-action">
                        {zh ? card.title_zh : card.title_en}
                      </button>
                    </h3>
                    <div className="discover-card-repo">{card.repo}</div>
                  </div>
                  <button
                    type="button"
                    className={`discover-save-btn${saved ? " is-saved" : ""}`}
                    aria-label={zh ? "收藏" : "Save"}
                    aria-pressed={saved}
                    onClick={(e) => handleToggleFavorite(e, card.repo)}
                  >
                    {saved ? <StarFilled /> : <StarOutlined />}
                  </button>
                </div>

                <div className="discover-spec-wrap">
                  {sample ? (() => {
                    const trust = caseTrustInfo(sample, zh);
                    const isLiveTable = sample.displayMode === "table" && sample.table;
                    const isLiveDiff = sample.displayMode === "diff" && sample.diff;
                    const isLiveBi = sample.displayMode === "bilingual" && sample.bilingual;
                    return (
                      <div className={`case-thumb${isLiveTable || isLiveDiff || isLiveBi ? " is-live-table" : ""}`}>
                        <div className="case-thumb-bar">
                          <span className="case-thumb-kind">{sample.label[zh ? 0 : 1]}</span>
                          <div className="case-thumb-badges">
                            {sample.hasOfficial && (
                              <span className="case-trust-badge is-official">
                                <i className="case-trust-dot" aria-hidden="true" />
                                {zh ? "官方案例" : "Official"}
                              </span>
                            )}
                            <span className={`case-trust-badge is-${trust.id}`}>
                              <i className="case-trust-dot" aria-hidden="true" />
                              {trust.short}
                            </span>
                          </div>
                        </div>
                        {isLiveTable ? (
                          <table className="case-thumb-table" aria-label={sample.title[zh ? 0 : 1]}>
                            <thead>
                              <tr>
                                {sample.table.headers[zh ? 0 : 1].map((col) => (
                                  <th key={col}>{col}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {sample.table.rows[zh ? 0 : 1].slice(0, 3).map((row, rIdx) => (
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
                        ) : isLiveDiff ? (
                          <div className="case-thumb-diff">
                            <div className="case-thumb-del">− {sample.diff.before[zh ? 0 : 1]}</div>
                            <div className="case-thumb-add">+ {sample.diff.after[zh ? 0 : 1]}</div>
                          </div>
                        ) : isLiveBi ? (
                          <div className="case-thumb-bi">
                            <div className="case-thumb-bi-en">{sample.bilingual.en}</div>
                            <div className="case-thumb-bi-zh">{sample.bilingual.zh}</div>
                          </div>
                        ) : sample.displayMode === "slides" && sample.pages.length >= 3 ? (
                          <div className="case-thumb-deck">
                            <img
                              className="deck-slide is-back"
                              loading="lazy"
                              src={caseFile(sample, sample.pages[0])}
                              alt=""
                              aria-hidden="true"
                            />
                            <img
                              className="deck-slide is-mid"
                              loading="lazy"
                              src={caseFile(sample, sample.pages[1])}
                              alt=""
                              aria-hidden="true"
                            />
                            <img
                              className="deck-slide is-front"
                              loading="lazy"
                              src={caseFile(sample, sample.pages[2])}
                              alt={sample.title[zh ? 0 : 1]}
                            />
                            <span className="case-thumb-count" aria-hidden="true">
                              {sample.pages.length} {zh ? "页" : "slides"}
                            </span>
                          </div>
                        ) : (
                          <div className="case-thumb-media is-wide-figure">
                            <img
                              loading="lazy"
                              src={caseFile(sample, sample.pages[0])}
                              alt={sample.title[zh ? 0 : 1]}
                            />
                            {sample.pages.length > 1 && (
                              <span className="case-thumb-count" aria-hidden="true">
                                01 / 0{sample.pages.length}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })() : <SkillPreviewVisual type={card.previewType} lang={state.lang} />}
                </div>

                <p className="discover-card-desc">
                  {zh ? card.desc_zh : card.desc_en}
                </p>

                <div className="discover-card-tags">
                  <span className="discover-mini-tag">
                    {card.cnFriendly
                      ? zh
                        ? "中文论文友好"
                        : "CN Friendly"
                      : zh
                        ? "英文 SCI"
                        : "English SCI"}
                  </span>
                  <span className="discover-mini-tag">{preferClient && card.compatible ? client.label : card.platform}</span>
                  {setup?.[card.repo]?.[state.lang]?.map(label => (
                    <span key={label} className="discover-mini-tag">{label}</span>
                  ))}
                </div>

                <div className="discover-card-foot">
                  <div className="discover-card-metrics">
                    {card.stars > 0 && <span>☆ {card.stars.toLocaleString()}</span>}
                    {card.installs > 0 && <span>↓ {formatCompactCount(card.installs)}</span>}
                  </div>
                  {card.delta7 > 0 && (
                    <span className="discover-growth-delta">
                      {zh ? "近 7 日 " : "7d "}
                      <strong>+{card.delta7}</strong>
                    </span>
                  )}
                  <span className="discover-card-cta">
                    {sample
                      ? zh ? "查看案例" : "View case"
                      : zh ? "查看详情" : "Details"}{" "}
                    <span aria-hidden="true">→</span>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. 中段：按论文工序成套配置（瑞士冷静灰 01-04 编号卡） */}
      <section className="discover-strip-section" aria-labelledby="discover-wf-heading">
        <div className="discover-section-head">
          <div className="discover-section-title">
            <h2 id="discover-wf-heading">{zh ? "按论文工序成套配置" : "End-to-End Paper Workflows"}</h2>
            <span>{zh ? "四条标准化科研流水线 · 支持一键复制整套客户端挂载口令" : "Step-by-step Skill recipes for your paper"}</span>
          </div>
          <button
            type="button"
            className="discover-view-all"
            onClick={() => onOpenWorkflow()}
          >
            <span>{zh ? "查看完整工序" : "All workflows"}</span>
            <span className="discover-arrow" aria-hidden="true">→</span>
          </button>
        </div>
        <div className="discover-wf-grid">
          {RESEARCH_WORKFLOWS.map((wf, idx) => (
            <button
              key={wf.id}
              type="button"
              className="discover-wf-card"
              onClick={() => onOpenWorkflow(wf.id)}
            >
              <div className="discover-wf-top">
                <span className="discover-swiss-num">{String(idx + 1).padStart(2, "0")}</span>
                <span className="discover-wf-count">
                  {zh ? `${wf.steps.length} 款 Skills` : `${wf.steps.length} Skills`}
                </span>
              </div>
              <strong>{zh ? wf.name_zh : wf.name_en}</strong>
              <p>{zh ? wf.tagline_zh : wf.tagline_en}</p>
              <div className="discover-wf-mono">
                {WORKFLOW_CHAINS[wf.id] || wf.steps.map((s) => s.stage_en).join(" → ")}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. 底部：装机与账号验证指南（真实彩色封面图极简编辑专栏） */}
      <section className="discover-strip-section" aria-labelledby="discover-guides-heading">
        <div className="discover-section-head">
          <div className="discover-section-title">
            <h2 id="discover-guides-heading">{zh ? "装机与账号验证指南" : "Setup & Verification Guides"}</h2>
            <span>{zh ? "全部配真实界面实录截图 · 解决外网配置与客户端验证卡点" : "Real screenshot tutorials for proxy, setup, and login checks"}</span>
          </div>
          <button
            type="button"
            className="discover-view-all"
            onClick={() => onOpenGuide("")}
          >
            <span>{zh ? "全部 10 篇教程" : "All 10 guides"}</span>
            <span className="discover-arrow" aria-hidden="true">→</span>
          </button>
        </div>
        <div ref={guideGrid} className="discover-guides-grid">
          {STARTER_GUIDES_HOOK.map((g) => (
            <button
              key={g.slug}
              type="button"
              className="discover-guide-card"
              onClick={() => onOpenGuide(g.slug)}
            >
              <div className="discover-guide-thumb">
                {loadCovers && <img src={g.cover} alt="" decoding="async" />}
              </div>
              <div className="discover-guide-content">
                <div className="discover-guide-meta">
                  <span className="discover-guide-tag">{zh ? g.tag_zh : g.tag_en}</span>
                  <span>{zh ? g.meta_zh : g.meta_en}</span>
                </div>
                <strong>{zh ? g.title_zh : g.title_en}</strong>
                <p>{zh ? g.desc_zh : g.desc_en}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
