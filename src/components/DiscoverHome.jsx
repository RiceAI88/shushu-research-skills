import React, { useMemo, useState } from "react";
import { StarFilled, StarOutlined } from "@ant-design/icons";
import {
  DISCOVER_TASKS,
  FEATURED_DISCOVER_SKILLS,
  RESEARCH_WORKFLOWS,
} from "../discoverData";
import { SkillPreviewVisual } from "./SkillPreviewVisual";
import { trackEvent } from "../analytics";

// 双色调精绘 8 大科研任务图标：柔和低饱和色块层 + 1.65px 精雕描边层，适配浅色瓷白与深色曜石
const TASK_VISUALS = {
  find: {
    accent: "#ea580c",
    svg: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <circle cx="10.5" cy="10.5" r="6.5" fill="currentColor" fillOpacity="0.14" />
        <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.75" />
        <path d="M8.5 8.5a3 3 0 0 1 3.8-.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        <path d="m15.5 15.5 4.2 4.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    ),
  },
  read: {
    accent: "#2563eb",
    svg: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H12v17H5.5A2.5 2.5 0 0 0 3 21.5V5.5Z" fill="currentColor" fillOpacity="0.14" />
        <path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H12v17h6.5a2.5 2.5 0 0 1 2.5 1.5V5.5Z" fill="currentColor" fillOpacity="0.06" />
        <path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H12v17H5.5A2.5 2.5 0 0 0 3 21.5V5.5ZM21 5.5A2.5 2.5 0 0 0 18.5 3H12v17h6.5a2.5 2.5 0 0 1 2.5 1.5V5.5Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
        <path d="M6.2 7.5h3.2M6.2 11h3.2M14.6 7.5h3.2M14.6 11h2.4" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" opacity="0.7" />
      </svg>
    ),
  },
  write: {
    accent: "#d97706",
    svg: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <rect x="4" y="3" width="13" height="18" rx="2.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.65" />
        <path d="M7.5 8h6M7.5 11.5h4.5M7.5 15h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        <path d="m14.2 18.8 5.6-5.6a1.6 1.6 0 0 0-2.3-2.3l-5.6 5.6-.7 3 3-.7Z" fill="var(--prs-panel)" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
      </svg>
    ),
  },
  figures: {
    accent: "#7c3aed",
    svg: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="4" width="18" height="16" rx="3" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.65" />
        <circle cx="8.5" cy="9.2" r="1.6" fill="currentColor" />
        <path d="m4.2 17.6 5.1-5.1a1 1 0 0 1 1.4 0l2.1 2.1a1 1 0 0 0 1.4 0l2.4-2.4a1 1 0 0 1 1.4 0l2.8 2.8" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  analyze: {
    accent: "#059669",
    svg: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <rect x="4.5" y="12.5" width="3.6" height="7" rx="1.2" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.55" />
        <rect x="10.2" y="8" width="3.6" height="11.5" rx="1.2" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.55" />
        <rect x="15.9" y="4.5" width="3.6" height="15" rx="1.2" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.55" />
        <path d="M3 19.5h18" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
      </svg>
    ),
  },
  reproduce: {
    accent: "#0891b2",
    svg: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M9.5 3.5v5.6L5.1 17a2.2 2.2 0 0 0 1.9 3.3h10a2.2 2.2 0 0 0 1.9-3.3l-4.4-7.9V3.5" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
        <path d="M7.2 14.5h9.6l1.7 3a1.4 1.4 0 0 1-1.2 2.1H6.7a1.4 1.4 0 0 1-1.2-2.1l1.7-3Z" fill="currentColor" fillOpacity="0.22" />
        <path d="M8.2 3.5h7.6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="10.5" cy="17.2" r="1" fill="currentColor" />
        <circle cx="13.8" cy="16.2" r="0.85" fill="currentColor" />
      </svg>
    ),
  },
  review: {
    accent: "#e11d48",
    svg: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M6 3.5h8.2L19 8.3v11.2a1.8 1.8 0 0 1-1.8 1.8H6a1.8 1.8 0 0 1-1.8-1.8V5.3A1.8 1.8 0 0 1 6 3.5Z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
        <path d="M14 3.5V8.5h5" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" />
        <path d="m8.6 14.4 2.1 2.1 4.6-4.6" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  slides: {
    accent: "#4f46e5",
    svg: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="4" width="18" height="12.5" rx="2.5" fill="currentColor" fillOpacity="0.13" stroke="currentColor" strokeWidth="1.65" />
        <path d="M12 16.5v4M8 20.5h8" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
        <path d="M7.5 12.2 10.5 9.2l2.2 2.2 3.8-3.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14.2 7.6h2.3v2.3" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
};

const QUICK_HINTS = {
  zh: [
    { label: "文献综述矩阵", query: "文献综述" },
    { label: "去AI味润色", query: "去AI味" },
    { label: "Stata 三线表", query: "三线表" },
    { label: "论文级绘图", query: "科研绘图" },
    { label: "知网检索", query: "知网" },
  ],
  en: [
    { label: "Literature matrix", query: "literature review" },
    { label: "De-AI polish", query: "humanizer" },
    { label: "Stata tables", query: "Stata" },
    { label: "Publication figures", query: "figures" },
  ],
};

const STARTER_GUIDES_HOOK = [
  {
    slug: "network-and-account-safety",
    tag_zh: "入门准备 · 必看",
    tag_en: "Setup · Essential",
    title_zh: "外网怎么用不封号？以 Clash Verge 为例讲透代理与防封设置",
    title_en: "Network & Anti-Ban Setup Guide (Clash Verge)",
    desc_zh: "配实录截图讲透 TUN 虚拟网卡、固定节点与桌面客户端连不上排查。",
    desc_en: "Step-by-step TUN mode and stable-node setup with real screenshots.",
  },
  {
    slug: "antigravity-qr-verification",
    tag_zh: "账号验证 · 实测有效",
    tag_en: "Verification · Tested",
    title_zh: "被 Antigravity 弹 Verify 扫码/扫脸卡疯了？苹果/安卓亲测通关法",
    title_en: "Fix Antigravity Verify QR & Live Selfie Checks",
    desc_zh: "iPhone / 安卓实拍步骤与扫脸报 400 解决办法，零废话直通工作区。",
    desc_en: "Verified iOS and Android steps plus 400 error troubleshooting.",
  },
  {
    slug: "codex-phone-verification-and-otp",
    tag_zh: "账号验证 · 附 OTP 教程",
    tag_en: "Codex · OTP Guide",
    title_zh: "Codex 登录卡在「电话号码是必填项」？顺手开启 OTP 防二次验证",
    title_en: "Bypass Codex Phone Loop & Enable OTP 2FA",
    desc_zh: "解决强制绑手机提示，并配实录图开启身份验证器彻底稳住账号。",
    desc_en: "Resolve forced phone checks and lock in authenticator 2FA.",
  },
];

function formatCompactStars(n) {
  if (!Number.isFinite(n)) return "";
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export function DiscoverHome({
  items,
  totalSkillsCount,
  state,
  update,
  onOpenRepo,
  onOpenGuide,
  onOpenCatalog,
  onOpenWorkflow,
}) {
  const zh = state.lang === "zh";
  const [draftQuery, setDraftQuery] = useState("");

  const repoMap = useMemo(
    () => new Map(items.map((it) => [it.repo.toLowerCase(), it])),
    [items],
  );

  const featuredCards = useMemo(
    () =>
      FEATURED_DISCOVER_SKILLS.map((card) => {
        const live = repoMap.get(card.repo.toLowerCase());
        return {
          ...card,
          stars: live?.stars || 0,
        };
      }),
    [repoMap],
  );

  const handleSubmitSearch = (e) => {
    e?.preventDefault?.();
    const q = draftQuery.trim();
    trackEvent("discover_search_submit", { query: q || "(all)" });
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
      {/* 1. Hero 首屏：左文右插画，沿用原站极净瓷白/深色曜石色系 */}
      <section className="discover-hero">
        <div className="discover-hero-copy discover-stagger" style={{ "--stagger": 0 }}>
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
          <p className="discover-hero-sub">
            {zh
              ? "按任务找 AI Skills，先看真实效果，再一键装进客户端上手。"
              : "Pick AI Skills by research task, preview real outputs, and install in one click."}
          </p>

          <form className="discover-search-form" onSubmit={handleSubmitSearch}>
            <div className="discover-search-box">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <circle cx="11" cy="11" r="7.5" />
                <path d="m20 20-4-4" />
              </svg>
              <input
                type="search"
                value={draftQuery}
                onChange={(e) => setDraftQuery(e.target.value)}
                placeholder={
                  zh
                    ? "试试「把多篇论文整理成文献对比表」或搜 去AI味 / 三线表 / 知网"
                    : 'Try "literature review matrix", "Stata", "figures", or "humanizer"'
                }
                aria-label={zh ? "搜索科研 Skills" : "Search research Skills"}
                data-testid="discover-search-input"
              />
              <button type="submit" className="discover-search-submit" data-testid="discover-search-submit">
                {zh ? "搜索" : "Search"}
              </button>
            </div>
            <div className="discover-quick-hints">
              <span>{zh ? "大家常搜：" : "Popular:"}</span>
              {(QUICK_HINTS[zh ? "zh" : "en"]).map((chip) => (
                <button
                  key={chip.query}
                  type="button"
                  className="discover-quick-chip"
                  onClick={() => onOpenCatalog({ query: chip.query })}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </form>
        </div>

        {/* 右侧极简学术鼠鼠动态矢量插画（100% 复用原站 CSS 色系，深浅主题自适应） */}
        <div className="discover-hero-art discover-stagger" style={{ "--stagger": 1 }} aria-hidden="true">
          <svg viewBox="0 0 420 256" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* 背景轨道线与漂浮星点 */}
            <path className="hero-art-orbit" d="M22 174C82 118 202 60 394 92" stroke="var(--prs-brand, var(--prs-primary))" strokeOpacity="0.34" strokeWidth="1.4" />
            <path className="hero-art-orbit-dash" d="M44 216C128 190 262 184 384 150" stroke="var(--prs-text)" strokeOpacity="0.18" strokeWidth="1.2" strokeDasharray="5 5" />
            <circle className="hero-art-spark is-1" cx="52" cy="152" r="4" fill="var(--prs-brand, var(--prs-primary))" />
            <circle className="hero-art-spark is-2" cx="368" cy="89" r="3.5" fill="var(--prs-brand, var(--prs-primary))" fillOpacity="0.78" />
            <circle className="hero-art-spark is-3" cx="132" cy="52" r="2.8" fill="var(--prs-text)" fillOpacity="0.28" />

            {/* 底部两本学术书 */}
            <g className="hero-art-books" transform="translate(216, 164)">
              <rect x="6" y="34" width="154" height="28" rx="6" fill="var(--prs-brand, var(--prs-primary))" stroke="var(--prs-text)" strokeWidth="1.6" />
              <text x="83" y="52" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">
                {zh ? "科研工具与实践" : "Research Skills"}
              </text>
              <rect x="0" y="6" width="150" height="28" rx="6" fill="#475569" stroke="var(--prs-text)" strokeWidth="1.6" />
              <text x="75" y="24" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">
                {zh ? "学术研究方法" : "Methodology"}
              </text>
            </g>

            {/* 左侧论文图表卡：错相悬浮 + 折线动态描边 + 峰值脉冲 */}
            <g transform="translate(74, 96) rotate(-5)">
              <g className="hero-art-chart">
                <rect width="124" height="104" rx="10" fill="var(--prs-panel)" stroke="var(--prs-text)" strokeWidth="1.7" />
                <line x1="16" y1="20" x2="72" y2="20" stroke="var(--prs-muted)" strokeWidth="2" strokeLinecap="round" />
                <line x1="16" y1="30" x2="104" y2="30" stroke="var(--prs-border)" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="16" y1="86" x2="108" y2="86" stroke="var(--prs-text)" strokeOpacity="0.35" strokeWidth="1.4" />
                <line x1="16" y1="42" x2="16" y2="86" stroke="var(--prs-text)" strokeOpacity="0.35" strokeWidth="1.4" />
                <polyline
                  className="hero-art-line"
                  points="20,76 42,64 64,69 86,50 104,43"
                  stroke="var(--prs-brand, var(--prs-primary))"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle className="hero-art-dot is-a" cx="42" cy="64" r="3" fill="var(--prs-brand, var(--prs-primary))" />
                <circle className="hero-art-dot is-b" cx="86" cy="50" r="3" fill="var(--prs-brand, var(--prs-primary))" />
                <circle className="hero-art-dot-pulse" cx="104" cy="43" r="6" fill="var(--prs-brand, var(--prs-primary))" fillOpacity="0.24" />
                <circle className="hero-art-dot is-c" cx="104" cy="43" r="3.5" fill="var(--prs-brand, var(--prs-primary))" />
              </g>
            </g>

            {/* 科研鼠鼠本体：轻柔呼吸浮动 + 抖耳 + 自然眨眼/看图表 + 放大镜巡检 */}
            <g transform="translate(216, 40)">
              <g className="hero-art-hamster">
                <g className="hero-art-ear hero-art-ear-l">
                  <circle cx="24" cy="24" r="18" fill="var(--prs-panel)" stroke="var(--prs-text)" strokeWidth="1.9" />
                  <circle cx="24" cy="24" r="10" fill="var(--prs-brand, var(--prs-primary))" fillOpacity="0.18" />
                </g>
                <g className="hero-art-ear hero-art-ear-r">
                  <circle cx="88" cy="22" r="18" fill="var(--prs-panel)" stroke="var(--prs-text)" strokeWidth="1.9" />
                  <circle cx="88" cy="22" r="10" fill="var(--prs-brand, var(--prs-primary))" fillOpacity="0.18" />
                </g>
                <path d="M16 74C16 40 34 22 60 22C86 22 104 42 104 78C104 108 92 128 60 128C28 128 16 108 16 74Z" fill="var(--prs-panel)" stroke="var(--prs-text)" strokeWidth="1.9" />
                <circle cx="44" cy="62" r="12" fill="var(--prs-panel)" stroke="var(--prs-text)" strokeWidth="1.9" />
                <circle cx="74" cy="62" r="12" fill="var(--prs-panel)" stroke="var(--prs-text)" strokeWidth="1.9" />
                <line x1="56" y1="62" x2="62" y2="62" stroke="var(--prs-text)" strokeWidth="1.9" />
                <g className="hero-art-eyes">
                  <circle className="hero-art-pupil" cx="45" cy="62" r="2.8" fill="var(--prs-text)" />
                  <circle className="hero-art-pupil" cx="73" cy="62" r="2.8" fill="var(--prs-text)" />
                </g>
                <ellipse cx="59" cy="74" rx="4" ry="2.8" fill="var(--prs-brand, var(--prs-primary))" />
                <path d="M53 81C56 85 62 85 65 81" stroke="var(--prs-text)" strokeWidth="1.8" strokeLinecap="round" />
                <g transform="translate(-38, 56)">
                  <g className="hero-art-magnifier">
                    <circle cx="24" cy="24" r="19" fill="color-mix(in srgb, var(--prs-brand, var(--prs-primary)) 13%, transparent)" stroke="var(--prs-text)" strokeWidth="2.1" />
                    <path className="hero-art-lens-glint" d="M15 17C18 12.5 23 11 28 12.5" stroke="#ffffff" strokeOpacity="0.78" strokeWidth="2.2" strokeLinecap="round" />
                    <line x1="38" y1="38" x2="54" y2="54" stroke="var(--prs-text)" strokeWidth="4" strokeLinecap="round" />
                  </g>
                </g>
              </g>
            </g>
          </svg>
        </div>
      </section>

      {/* 2. 8 大科研任务双色调微立体图标金刚区 */}
      <section className="discover-tasks-bar" aria-label={zh ? "按科研任务查找" : "Browse by research task"}>
        {DISCOVER_TASKS.map((task, idx) => {
          const vis = TASK_VISUALS[task.id] || TASK_VISUALS.find;
          return (
            <button
              key={task.id}
              type="button"
              className="discover-task-tile discover-stagger"
              style={{ "--task-accent": vis.accent, "--stagger": idx + 1 }}
              data-testid={`discover-task-${task.id}`}
              onClick={() => handleClickTask(task)}
            >
              <span className="discover-task-icon" aria-hidden="true">
                {vis.svg}
              </span>
              <span className="discover-task-label">{zh ? task.zh : task.en}</span>
            </button>
          );
        })}
      </section>

      {/* 3. 精选 Skills（去掉多余下拉，只留精致查看全部） */}
      <section className="discover-featured-section" aria-labelledby="discover-featured-heading">
        <div className="discover-section-head">
          <div className="discover-section-title">
            <h2 id="discover-featured-heading">{zh ? "精选 Skills" : "Featured Skills"}</h2>
            <span>
              {zh
                ? `实测精选 ${featuredCards.length} 款 · 先看效果再装`
                : `${featuredCards.length} curated picks with visual output previews`}
            </span>
          </div>
          <div className="discover-section-controls">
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
              <span>{zh ? `查看全部 ${totalSkillsCount} 款` : `View all ${totalSkillsCount}`}</span>
              <span className="discover-arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <div className="discover-skills-grid">
          {featuredCards.map((card, idx) => {
            const saved = state.favorites.includes(card.repo);
            return (
              <article
                key={card.repo}
                className="discover-skill-card discover-stagger"
                style={{ "--stagger": Math.min(idx, 6) + 2 }}
                data-testid="discover-skill-card"
                onClick={() => {
                  trackEvent("discover_open_skill", { repo: card.repo });
                  onOpenRepo(card.repo);
                }}
              >
                <div className="discover-card-preview">
                  <div className="discover-preview-canvas">
                    <SkillPreviewVisual type={card.previewType} lang={state.lang} />
                  </div>
                </div>
                <div className="discover-card-body">
                  <div className="discover-card-head">
                    <h3>{zh ? card.title_zh : card.title_en}</h3>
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
                  <p className="discover-card-desc">
                    {zh ? card.desc_zh : card.desc_en}
                  </p>
                  <div className="discover-card-tags">
                    {card.cnFriendly ? (
                      <span className="discover-mini-tag is-cn">
                        {zh ? "中文论文友好" : "CN Friendly"}
                      </span>
                    ) : (
                      <span className="discover-mini-tag">
                        {zh ? "英文 SCI" : "English SCI"}
                      </span>
                    )}
                    <span className="discover-mini-tag">
                      {zh ? card.threshold_zh : card.threshold_en}
                    </span>
                  </div>
                  <div className="discover-card-foot">
                    <div className="discover-card-meta">
                      <span className="discover-platform-pill">{card.platform}</span>
                      {card.stars > 0 && (
                        <span className="discover-stars-mini">★ {formatCompactStars(card.stars)}</span>
                      )}
                    </div>
                    <span className="discover-card-cta">
                      <span>{zh ? "查看教程" : "View guide"}</span>
                      <span className="discover-arrow" aria-hidden="true">→</span>
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. 中段承接钩子：热门论文工作流预览 */}
      <section className="discover-strip-section" aria-labelledby="discover-wf-heading">
        <div className="discover-section-head">
          <div className="discover-section-title">
            <h2 id="discover-wf-heading">{zh ? "按写论文工序配齐一套" : "End-to-End Paper Workflows"}</h2>
            <span>{zh ? "不知道每一步配哪款？按科研阶段跟着走" : "Step-by-step Skill recipes for your paper"}</span>
          </div>
          <button
            type="button"
            className="discover-view-all"
            onClick={() => onOpenWorkflow()}
          >
            <span>{zh ? "查看全部工作流" : "All workflows"}</span>
            <span className="discover-arrow" aria-hidden="true">→</span>
          </button>
        </div>
        <div className="discover-wf-grid">
          {RESEARCH_WORKFLOWS.map((wf) => (
            <button
              key={wf.id}
              type="button"
              className="discover-wf-card"
              onClick={() => onOpenWorkflow(wf.id)}
            >
              <strong>{zh ? wf.name_zh : wf.name_en}</strong>
              <p>{zh ? wf.tagline_zh : wf.tagline_en}</p>
              <span className="discover-wf-steps-count">
                {zh ? `${wf.steps.length} 步配齐 · 进入工作流 →` : `${wf.steps.length} steps →`}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 5. 底部新手兜底：装机与验证排错必看 */}
      <section className="discover-strip-section" aria-labelledby="discover-guides-heading">
        <div className="discover-section-head">
          <div className="discover-section-title">
            <h2 id="discover-guides-heading">{zh ? "第一次用？先看装机与验证排错" : "New Here? Setup & Verification Guides"}</h2>
            <span>{zh ? "真实界面实录截图，解决外网、装客户端与扫码验证卡点" : "Real screenshot tutorials for proxy, setup, and login checks"}</span>
          </div>
          <button
            type="button"
            className="discover-view-all"
            onClick={() => onOpenGuide("")}
          >
            <span>{zh ? "查看全部 10 篇指南" : "All 10 guides"}</span>
            <span className="discover-arrow" aria-hidden="true">→</span>
          </button>
        </div>
        <div className="discover-guides-grid">
          {STARTER_GUIDES_HOOK.map((g) => (
            <button
              key={g.slug}
              type="button"
              className="discover-guide-card"
              onClick={() => onOpenGuide(g.slug)}
            >
              <span className="discover-guide-tag">{zh ? g.tag_zh : g.tag_en}</span>
              <strong>{zh ? g.title_zh : g.title_en}</strong>
              <p>{zh ? g.desc_zh : g.desc_en}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
