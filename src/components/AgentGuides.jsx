import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { CheckOutlined, CloseOutlined, CopyOutlined, SearchOutlined } from "@ant-design/icons";
import { tabKeys } from "./tabKeys";
import { copyText } from "../clipboard";
import { useFeedback } from "./FeedbackProvider";
import { trackEvent } from "../analytics";
import { emitRechargeIntent } from "../usageGuide";
import { ShopInlineShelf } from "./ShopPage";
import "./AgentGuides.css";

// 自动扫描 content/guides/*.md：后续新增或修改教程仅需往该目录放入 Markdown 文件即可自动上线
const rawGuideModules = import.meta.glob("../../content/guides/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

// 自动映射 assets/guides/*.svg|png|webp 教学示意图，兼容根路径与 /guides/<slug>/ 子路由
const guideAssetModules = import.meta.glob("../../assets/guides/*.{svg,png,webp,jpg}", {
  import: "default",
  eager: true,
});
const GUIDE_ASSET_MAP = Object.fromEntries(
  Object.entries(guideAssetModules).map(([path, url]) => [
    path.split("/").pop(),
    url,
  ]),
);
function resolveGuideImage(src = "") {
  const clean = String(src || "").trim();
  const fileName = clean.split("/").pop();
  return GUIDE_ASSET_MAP[fileName] || clean;
}

function parseFrontmatter(raw) {
  const text = String(raw || "").replace(/\r\n/g, "\n");
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: text.trim() };
  const meta = {};
  for (const line of match[1].split("\n")) {
    const idx = line.indexOf(":");
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    meta[key] = key === "order" ? (Number.isFinite(Number(val)) ? Number(val) : 99) : val;
  }
  return { meta, body: match[2].trim() };
}

function slugifyHeading(text, idx) {
  const clean = String(text || "")
    .replace(/[`*_~]/g, "")
    .trim();
  return `sec-${idx}-${clean.slice(0, 18).replace(/\s+/g, "-")}`;
}

// 解析行内 **加粗**、`代码` 与 [链接](url)（支持加粗链接、#community 弹出交流群二维码与代充跳转埋点）
function renderInline(text, handlers = {}) {
  const parts = String(text || "").split(
    /(\*\*[^*]+\*\*|``[^`]+``|`[^`]+`|\[[^\]]+\]\([^)]+\)|\*(?!\s)[^*]+\*)/g,
  );
  return parts.map((tok, i) => {
    if (!tok) return null;
    if (tok.startsWith("**") && tok.endsWith("**")) {
      const inner = tok.slice(2, -2);
      return (
        <strong key={i}>
          {inner.includes("](") || inner.includes("`")
            ? renderInline(inner, handlers)
            : inner}
        </strong>
      );
    }
    if (tok.startsWith("``") && tok.endsWith("``")) {
      return <code key={i}>{tok.slice(2, -2).trim()}</code>;
    }
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return <code key={i}>{tok.slice(1, -1)}</code>;
    }
    if (tok.startsWith("*") && tok.endsWith("*") && tok.length > 2) {
      return <em key={i}>{tok.slice(1, -1)}</em>;
    }
    const linkMatch = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1];
      const href = linkMatch[2];
      if (href === "#community" && handlers.onOpenCommunity) {
        return (
          <a
            key={i}
            href="#community"
            className="guide-inline-action"
            onClick={(e) => {
              e.preventDefault();
              handlers.onOpenCommunity("agent_guide_inline");
            }}
          >
            {label}
          </a>
        );
      }
      if (href.startsWith("#guide/") && handlers.onSelectSlug) {
        const targetSlug = href.slice("#guide/".length);
        return (
          <a
            key={i}
            href={`/guides/${targetSlug}/`}
            className="guide-inline-action"
            onClick={(e) => {
              e.preventDefault();
              handlers.onSelectSlug(targetSlug);
            }}
          >
            {label}
          </a>
        );
      }
      const isRecharge = href.includes("catfk.com");
      return (
        <a
          key={i}
          href={href}
          target="_blank"
          rel={isRecharge ? "sponsored noopener noreferrer" : "noopener noreferrer"}
          onClick={
            isRecharge
              ? () =>
                  trackEvent("click_recharge", {
                    slot: "agent_guide_inline",
                    guide: handlers.slug,
                  })
              : undefined
          }
        >
          {label}
        </a>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

// 轻量结构化解析 Markdown 正文（支持标题目录锚点、一键复制代码块、表格、提示框与列表）
function parseMarkdownBlocks(body) {
  const lines = String(body || "").split("\n");
  const blocks = [];
  const toc = [];
  let i = 0;
  let headingIdx = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // 代码块 ```lang
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim() || "bash";
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push({ type: "code", lang, code: codeLines.join("\n") });
      continue;
    }

    // 二级 / 三级标题
    const hMatch = line.match(/^(#{2,3})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      const id = slugifyHeading(text, ++headingIdx);
      if (level === 2) toc.push({ id, text: text.replace(/[`*]/g, "") });
      blocks.push({ type: "heading", level, id, text });
      i += 1;
      continue;
    }

    // 表格
    if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
      const parseRow = (r) =>
        r
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    // 引用提示框 > [!TIP]
    if (line.trim().startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        const cleaned = lines[i].replace(/^\s*>\s?/, "");
        if (!/^\[!(?:TIP|NOTE|IMPORTANT|WARNING)\]/i.test(cleaned.trim())) {
          quoteLines.push(cleaned);
        }
        i += 1;
      }
      blocks.push({ type: "callout", text: quoteLines.join(" ") });
      continue;
    }

    // 独立图片块 ![alt](src)
    const imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      blocks.push({
        type: "image",
        alt: imgMatch[1].trim(),
        src: resolveGuideImage(imgMatch[2].trim()),
      });
      i += 1;
      continue;
    }

    // 水平分割线 ---
    if (/^-{3,}$/.test(line.trim())) {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

    // 无序或有序列表
    if (/^\s*(?:[-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items = [];
      while (i < lines.length && /^\s*(?:[-*]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*(?:[-*]|\d+\.)\s+/, "").trim());
        i += 1;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    // 普通段落
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !/^#{2,3}\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith(">") &&
      !/^!\[[^\]]*\]\([^)]+\)$/.test(lines[i].trim()) &&
      !/^-{3,}$/.test(lines[i].trim()) &&
      !/^\s*(?:[-*]|\d+\.)\s+/.test(lines[i])
    ) {
      para.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: "p", text: para.join(" ") });
  }

  return { blocks, toc };
}

const ALL_GUIDES = Object.entries(rawGuideModules)
  .filter(([path]) => !/README\.md$/i.test(path))
  .map(([, content]) => {
    const { meta, body } = parseFrontmatter(content);
    const { blocks, toc } = parseMarkdownBlocks(body);
    const firstImg = blocks.find((b) => b.type === "image");
    const cover = meta.cover
      ? resolveGuideImage(meta.cover)
      : firstImg?.src || "";
    return { ...meta, body, blocks, toc, cover };
  })
  .filter((g) => g.slug && g.title)
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

export default function AgentGuides({
  lang = "zh",
  activeSlug = "",
  onSelectSlug,
  onBackToRanking,
  onOpenCommunity,
  onOpenShop,
}) {
  const zh = lang === "zh";
  const reducedMotion = useReducedMotion();
  const message = useFeedback();
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [activeGroup, setActiveGroup] = useState("all");
  const [guideQuery, setGuideQuery] = useState("");
  const [lightboxImg, setLightboxImg] = useState(null);
  const [isFiltering, setIsFiltering] = useState(false);
  const [isArticleLoading, setIsArticleLoading] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [activeTocId, setActiveTocId] = useState("");
  const filterTimerRef = useRef(null);
  const articleTimerRef = useRef(null);
  const mobileTocRef = useRef(null);
  const lightboxTriggerRef = useRef(null);
  const prevSlugRef = useRef(activeSlug);

  const closeLightbox = () => {
    setLightboxImg(null);
    const trigger = lightboxTriggerRef.current;
    if (trigger && typeof trigger.focus === "function") {
      window.requestAnimationFrame(() => trigger.focus());
    }
  };

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  const handleSelectGroup = (nextGroup) => {
    if (nextGroup === activeGroup) return;
    setActiveGroup(nextGroup);
    if (prefersReducedMotion()) return;
    if (filterTimerRef.current) clearTimeout(filterTimerRef.current);
    setIsFiltering(true);
    filterTimerRef.current = setTimeout(() => {
      setIsFiltering(false);
    }, 190);
  };

  useEffect(() => {
    const prev = prevSlugRef.current;
    prevSlugRef.current = activeSlug;
    // 仅在页面内交互切换文章时展示轻量骨架屏，直达静态页首屏直出无延迟
    if (activeSlug && prev !== activeSlug && !prefersReducedMotion()) {
      if (articleTimerRef.current) clearTimeout(articleTimerRef.current);
      setIsArticleLoading(true);
      articleTimerRef.current = setTimeout(() => {
        setIsArticleLoading(false);
      }, 200);
    } else if (!activeSlug) {
      setIsArticleLoading(false);
    }
  }, [activeSlug]);

  useEffect(
    () => () => {
      if (filterTimerRef.current) clearTimeout(filterTimerRef.current);
      if (articleTimerRef.current) clearTimeout(articleTimerRef.current);
    },
    [],
  );

  const current = useMemo(
    () => (activeSlug ? ALL_GUIDES.find((g) => g.slug === activeSlug) || null : null),
    [activeSlug],
  );

  const groups = useMemo(() => {
    const seen = new Map();
    for (const g of ALL_GUIDES) {
      const grp = g.group || "实用教程";
      seen.set(grp, (seen.get(grp) || 0) + 1);
    }
    return [...seen.entries()];
  }, []);

  const filteredGuides = useMemo(() => {
    const byGroup =
      activeGroup === "all"
        ? ALL_GUIDES
        : ALL_GUIDES.filter((g) => (g.group || "实用教程") === activeGroup);
    const q = guideQuery.trim().toLowerCase();
    if (!q) return byGroup;
    const words = q.replace(/^(?:怎么|如何|请问|帮我)/, "").match(/[a-z0-9.+-]+|[\u4e00-\u9fff]+/g) || [q];
    const score = g => words.filter(w => g.title.toLowerCase().includes(w)).length;
    return byGroup.filter((g) => {
      const hay = `${g.title || ""} ${g.summary || ""} ${g.badge || ""} ${g.group || ""} ${g.body || ""}`.toLowerCase();
      return words.every(word => hay.includes(word));
    }).sort((a,b) => score(b) - score(a));
  }, [activeGroup, guideQuery]);

  const currentIndex = current
    ? ALL_GUIDES.findIndex((g) => g.slug === current.slug)
    : -1;
  const prevGuide = currentIndex > 0 ? ALL_GUIDES[currentIndex - 1] : null;
  const nextGuide =
    currentIndex >= 0 && currentIndex < ALL_GUIDES.length - 1
      ? ALL_GUIDES[currentIndex + 1]
      : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setLightboxImg(null);
    if (mobileTocRef.current) mobileTocRef.current.open = false;
  }, [current?.slug]);

  // 教程正文阅读过半（>= 55%）时派发高意图信号，温和触达有账号/订阅需求的读者
  useEffect(() => {
    if (!current?.slug) return undefined;
    let fired = false;
    const slug = String(current.slug).toLowerCase();
    const platform = slug.includes("claude")
      ? "claude-code"
      : slug.includes("codex")
        ? "codex"
        : slug.includes("antigravity") || slug.includes("google")
          ? "gemini"
          : "general";
    const onScroll = () => {
      if (fired) return;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable < 360) return;
      if (window.scrollY / scrollable >= 0.55) {
        fired = true;
        emitRechargeIntent({ reason: "guide_read", platform, slug: current.slug });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current?.slug]);

  useEffect(() => {
    if (!lightboxImg) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeLightbox();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxImg]);

  // 实时跟踪阅读进度条与右侧 TOC 当前活跃章节
  useEffect(() => {
    if (!current || isArticleLoading) {
      setReadProgress(0);
      setActiveTocId("");
      return undefined;
    }
    const tocIds = (current.toc || []).map((t) => t.id);
    if (tocIds.length > 0) setActiveTocId(tocIds[0]);
    const syncReadingState = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      setReadProgress(pct);
      if (tocIds.length === 0) return;
      let currentId = tocIds[0];
      for (const id of tocIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 130) {
          currentId = id;
        }
      }
      setActiveTocId(currentId);
    };
    syncReadingState();
    window.addEventListener("scroll", syncReadingState, { passive: true });
    return () => window.removeEventListener("scroll", syncReadingState);
  }, [current, isArticleLoading]);

  const handleCopyCode = async (idx, code) => {
    try {
      await copyText(code);
      setCopiedIdx(idx);
      trackEvent("copy_guide_command", { slug: current?.slug });
      message.success(zh ? "已复制命令" : "Command copied");
      setTimeout(() => setCopiedIdx((c) => (c === idx ? null : c)), 1800);
    } catch {
      message.error(zh ? "复制失败，请手动复制" : "Copy failed");
    }
  };

  // 视图 1：博客专栏列表页（/guides/ 或 activeSlug 为空）
  if (!current) {
    const hasQuery = guideQuery.trim().length > 0;
    const featured = activeGroup === "all" && !hasQuery ? filteredGuides[0] : null;
    const gridPosts = featured ? filteredGuides.slice(1) : filteredGuides;
    return (
      <section
        className="agent-guides-module is-blog-index"
        data-testid="agent-guides-module"
        aria-labelledby="agent-guides-heading"
      >
        <header className="guides-blog-header">
          <div className="guides-blog-header-top">
            <div>
              <h2 id="agent-guides-heading">
                {zh
                  ? "教程攻略"
                  : "Guides & Playbooks"}
              </h2>
              <p>
                {zh
                  ? "涵盖客户端装机、外网与验证排障、工具选型对比与会员回本实操攻略。"
                  : "Setup walkthroughs, verification fixes, tool comparisons, and research AI playbooks."}
              </p>
            </div>
            <button
              type="button"
              className="agent-guides-back-btn"
              data-testid="guides-back-to-ranking"
              onClick={onBackToRanking}
            >
              {zh ? "← 返回榜单" : "← Back to Skills"}
            </button>
          </div>

          <div className="guides-blog-toolbar">
            <div
              className="guides-blog-filters"
              role="tablist"
              onKeyDown={tabKeys}
              aria-label={zh ? "文章分类筛选" : "Filter articles by topic"}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeGroup === "all"}
                tabIndex={activeGroup === "all" ? 0 : -1}
                className={`guides-filter-pill${activeGroup === "all" ? " is-active" : ""}`}
                onClick={() => handleSelectGroup("all")}
              >
                {activeGroup === "all" && (
                  <motion.span
                    layoutId="guides-filter-pill-bg"
                    className="guides-filter-pill-bg"
                    transition={reducedMotion ? { duration: 0 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  />
                )}
                <span className="guides-filter-pill-label">{zh ? "全部文章" : "All posts"}</span>
                <em className="guides-filter-pill-count">{ALL_GUIDES.length}</em>
              </button>
              {groups.map(([grp, count]) => (
                <button
                  key={grp}
                  type="button"
                  role="tab"
                  aria-selected={activeGroup === grp}
                  tabIndex={activeGroup === grp ? 0 : -1}
                  className={`guides-filter-pill${activeGroup === grp ? " is-active" : ""}`}
                  onClick={() => handleSelectGroup(grp)}
                >
                  {activeGroup === grp && (
                    <motion.span
                      layoutId="guides-filter-pill-bg"
                      className="guides-filter-pill-bg"
                      transition={reducedMotion ? { duration: 0 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                  <span className="guides-filter-pill-label">{grp}</span>
                  <em className="guides-filter-pill-count">{count}</em>
                </button>
              ))}
            </div>
            <div className="guides-search-box">
              <SearchOutlined className="guides-search-icon" aria-hidden="true" />
              <input
                type="search"
                value={guideQuery}
                onChange={(e) => setGuideQuery(e.target.value)}
                placeholder={zh ? "搜关键词：Verify / OTP / TUN / 400..." : "Search guides: Verify, OTP, TUN..."}
                aria-label={zh ? "搜索教程攻略文章" : "Search guides and playbooks"}
                data-testid="guides-search-input"
              />
              {hasQuery && (
                <button
                  type="button"
                  className="guides-search-clear"
                  onClick={() => setGuideQuery("")}
                  aria-label={zh ? "清空搜索" : "Clear search"}
                >
                  <CloseOutlined aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </header>

        {isFiltering ? (
          <div className="guides-skeleton-wrap" aria-busy="true" aria-label={zh ? "正在切换文章分类" : "Loading articles"}>
            {activeGroup === "all" && (
              <div className="guides-skeleton-featured">
                <div className="guides-skel guides-skel-featured-cover" />
                <div className="guides-skel-featured-body">
                  <div className="guides-skel guides-skel-tag" />
                  <div className="guides-skel guides-skel-title" />
                  <div className="guides-skel guides-skel-line" />
                  <div className="guides-skel guides-skel-line is-short" />
                </div>
              </div>
            )}
            <div className="guides-blog-grid">
              {Array.from({ length: Math.min(Math.max(gridPosts.length, 2), 3) }).map((_, i) => (
                <div className="guides-skeleton-card" key={i}>
                  <div className="guides-skel guides-skel-cover" />
                  <div className="guides-skel-card-body">
                    <div className="guides-skel guides-skel-tag" />
                    <div className="guides-skel guides-skel-title" />
                    <div className="guides-skel guides-skel-line" />
                    <div className="guides-skel guides-skel-line is-short" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="guides-blog-fade" key={activeGroup}>
        {featured && (
          <article
            className="guides-featured-post"
            data-guide-card={featured.slug}
            onClick={() => onSelectSlug(featured.slug)}
          >
            {featured.cover && (
              <div className="guides-featured-cover">
                <img
                  src={featured.cover}
                  alt={featured.title}
                  loading="eager"
                  decoding="async"
                />
              </div>
            )}
            <div className="guides-featured-body">
              <div className="guides-post-tags">
                <span className="guides-tag-primary">
                  {featured.badge || (zh ? "置顶必看" : "Featured")}
                </span>
                {featured.group && (
                  <span className="guides-tag-muted">{featured.group}</span>
                )}
              </div>
              <h3>
                <a
                  href={`/guides/${featured.slug}/`}
                  className="guides-post-title-btn"
                  style={{ textDecoration: "none", color: "inherit" }}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                      e.preventDefault();
                      e.stopPropagation();
                      onSelectSlug(featured.slug);
                    } else {
                      e.stopPropagation();
                    }
                  }}
                >
                  {featured.title}
                </a>
              </h3>
              <p className="guides-post-summary">{featured.summary}</p>
              <div className="guides-post-foot">
                <div className="guides-post-meta">
                  {featured.updated && <span>{featured.updated}</span>}
                  {featured.reading_time && <span>· {featured.reading_time}</span>}
                </div>
                <span className="guides-read-more">
                  {zh ? "阅读全文 →" : "Read article →"}
                </span>
              </div>
            </div>
          </article>
        )}

        {filteredGuides.length === 0 ? (
          <div className="guides-search-empty" data-testid="guides-search-empty">
            <p>
              {zh
                ? `没有找到包含「${guideQuery.trim()}」的教程文章`
                : `No guide articles matched "${guideQuery.trim()}"`}
            </p>
            <button
              type="button"
              className="agent-guides-back-btn"
              onClick={() => {
                setGuideQuery("");
                setActiveGroup("all");
              }}
            >
              {zh ? "查看全部教程" : "Show all guides"}
            </button>
          </div>
        ) : (
        <div className="guides-blog-grid" data-testid="guides-blog-grid">
          {gridPosts.map((post) => (
            <article
              key={post.slug}
              className="guides-blog-card"
              data-guide-card={post.slug}
              onClick={() => onSelectSlug(post.slug)}
            >
              {post.cover && (
                <div className="guides-card-cover">
                  <img
                    src={post.cover}
                    alt={post.title}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              )}
              <div className="guides-card-body">
                <div className="guides-post-tags">
                  {post.group && (
                    <span className="guides-tag-muted">{post.group}</span>
                  )}
                  {post.badge && (
                    <span className="guides-tag-accent">{post.badge}</span>
                  )}
                </div>
                <h3>
                  <a
                    href={`/guides/${post.slug}/`}
                    className="guides-post-title-btn"
                    style={{ textDecoration: "none", color: "inherit" }}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                        e.preventDefault();
                        e.stopPropagation();
                        onSelectSlug(post.slug);
                      } else {
                        e.stopPropagation();
                      }
                    }}
                  >
                    {post.title}
                  </a>
                </h3>
                <p className="guides-post-summary">{post.summary}</p>
                <div className="guides-post-foot">
                  <div className="guides-post-meta">
                    {post.updated && <span>{post.updated}</span>}
                    {post.reading_time && <span>· {post.reading_time}</span>}
                  </div>
                  <span className="guides-read-more">
                    {zh ? "阅读 →" : "Read →"}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
        )}
          </div>
        )}

        <div className="guides-index-cta-strip" data-testid="guides-index-cta">
          <div className="agent-recharge-card is-index">
            <div className="agent-recharge-main">
              <div className="agent-recharge-head">
                <span className="agent-recharge-pill">
                  <span className="agent-recharge-dot" aria-hidden="true" />
                  鼠鼠推荐
                </span>
                <strong>GPT / Claude / Gemini 正规代充</strong>
              </div>
              <div className="agent-recharge-perks">
                <span>稳定安全</span>
                <span>拒绝黑充</span>
                <span className="is-highlight">质保 30 天订阅</span>
                <span className="is-highlight">支持开发票</span>
              </div>
            </div>
            <a
              href="https://catfk.com/shop/1991"
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="agent-recharge-cta"
              onClick={() =>
                trackEvent("click_recharge", {
                  slot: "agent_guide_index",
                })
              }
            >
              <span>前往选购</span>
              <span className="agent-recharge-arrow" aria-hidden="true">→</span>
            </a>
          </div>
          {onOpenCommunity && (
            <div className="guides-index-community-card">
              <div>
                <strong>装机或验证卡住了？</strong>
                <p>扫码加入科研鼠鼠交流群，同专业师兄师姐在线协助看报错截图。</p>
              </div>
              <button
                type="button"
                className="guides-index-community-btn"
                onClick={() => onOpenCommunity("agent_guide_index")}
              >
                扫码加入交流群
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  const inlineHandlers = {
    onOpenCommunity,
    onSelectSlug,
    slug: current.slug,
  };

  // 视图 2：沉浸式博客文章详情页（/guides/<slug>/）
  return (
    <section
      className="agent-guides-module is-blog-article"
      data-testid="agent-guides-module"
      aria-labelledby="agent-article-title"
    >
      <div className="guides-read-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${readProgress / 100})` }} />
      </div>

      <nav className="guides-article-breadcrumb" aria-label={zh ? "文章路径导航" : "Breadcrumb"}>
        <button
          type="button"
          className="guides-crumb-back"
          data-testid="guides-back-to-index"
          onClick={() => onSelectSlug("")}
        >
          {zh ? "← 全部教程攻略" : "← All guides"}
        </button>
        <span className="guides-crumb-sep" aria-hidden="true">/</span>
        {current.group && (
          <span className="guides-crumb-group">{current.group}</span>
        )}
        <button
          type="button"
          className="agent-guides-back-btn guides-crumb-ranking"
          data-testid="guides-back-to-ranking"
          onClick={onBackToRanking}
        >
          {zh ? "返回 Skills 榜单" : "Back to Skills"}
        </button>
      </nav>

      <div className="agent-guides-layout">
        {isArticleLoading ? (
          <div className="agent-guides-article guides-article-skeleton" aria-busy="true" aria-label={zh ? "正在加载文章内容" : "Loading article"}>
            <div className="guides-skel guides-skel-tag" />
            <div className="guides-skel guides-skel-h1" />
            <div className="guides-skel guides-skel-line" />
            <div className="guides-skel guides-skel-line is-short" />
            <div className="guides-skel guides-skel-article-media" />
            <div className="guides-skel guides-skel-line" />
            <div className="guides-skel guides-skel-line" />
            <div className="guides-skel guides-skel-line is-short" />
          </div>
        ) : (
        <article className="agent-guides-article guides-blog-fade" key={current.slug}>
          <header className="agent-article-header">
            <div className="agent-article-meta">
              {current.badge && (
                <span className="guides-tag-primary">{current.badge}</span>
              )}
              {current.updated && <span>更新于 {current.updated}</span>}
              {current.reading_time && <span>· 预计阅读 {current.reading_time}</span>}
            </div>
            <h1 id="agent-article-title">{current.title}</h1>
            {current.summary && <p className="agent-article-lead">{current.summary}</p>}
          </header>

          {current.toc.length > 0 && (
            <details
              ref={mobileTocRef}
              className="agent-mobile-toc"
              data-testid="agent-mobile-toc"
            >
              <summary>
                <span>{zh ? `本篇目录（共 ${current.toc.length} 节）` : `On this page (${current.toc.length})`}</span>
                <span className="agent-mobile-toc-caret" aria-hidden="true">▾</span>
              </summary>
              <nav className="agent-mobile-toc-links" aria-label={zh ? "文章章节快速跳转" : "Article sections"}>
                {current.toc.map((tItem) => (
                  <a
                    key={tItem.id}
                    href={`#${tItem.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      if (mobileTocRef.current) mobileTocRef.current.open = false;
                      document.getElementById(tItem.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    {tItem.text}
                  </a>
                ))}
              </nav>
            </details>
          )}

          <div className="agent-article-body">
            <ShopInlineShelf
              platform={
                /claude/i.test(current.slug)
                  ? "claude-code"
                  : /google|antigravity|gemini/i.test(current.slug)
                    ? "gemini"
                    : /codex|chatgpt|gpt/i.test(current.slug)
                      ? "codex"
                      : "general"
              }
              lang={lang}
              onOpenShop={onOpenShop}
            />
            {current.blocks.map((b, idx) => {
              if (b.type === "heading") {
                return b.level === 2 ? (
                  <h2 key={idx} id={b.id}>
                    {renderInline(b.text, inlineHandlers)}
                  </h2>
                ) : (
                  <h3 key={idx} id={b.id}>
                    {renderInline(b.text, inlineHandlers)}
                  </h3>
                );
              }
              if (b.type === "code") {
                const isCommand = b.lang === "bash" || b.lang === "sh" || b.lang === "text";
                return (
                  <div key={idx} className="agent-code-block">
                    <pre>
                      <code>{b.code}</code>
                    </pre>
                    {isCommand && (
                      <button
                        type="button"
                        className="agent-code-copy"
                        onClick={() => handleCopyCode(idx, b.code)}
                      >
                        {copiedIdx === idx ? (
                          <>
                            <CheckOutlined aria-hidden="true" /> 已复制
                          </>
                        ) : (
                          <>
                            <CopyOutlined aria-hidden="true" /> 复制
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              }
              if (b.type === "table") {
                return (
                  <div key={idx} className="agent-table-wrap">
                    <table className="agent-md-table">
                      <thead>
                        <tr>
                          {b.headers.map((h, hi) => (
                            <th key={hi}>{renderInline(h, inlineHandlers)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {b.rows.map((r, ri) => (
                          <tr key={ri}>
                            {r.map((cell, ci) => (
                              <td
                                key={ci}
                                dangerouslySetInnerHTML={
                                  cell.includes("<br/>")
                                    ? {
                                        __html: cell
                                          .replace(
                                            /\*\*([^*]+)\*\*/g,
                                            "<strong>$1</strong>",
                                          )
                                          .replace(/`([^`]+)`/g, "<code>$1</code>"),
                                      }
                                    : undefined
                                }
                              >
                                {cell.includes("<br/>") ? null : renderInline(cell, inlineHandlers)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }
              if (b.type === "image") {
                return (
                  <figure key={idx} className="agent-guide-figure">
                    <button
                      type="button"
                      className="agent-figure-zoom-btn"
                      onClick={(e) => {
                        lightboxTriggerRef.current = e.currentTarget;
                        setLightboxImg({ src: b.src, alt: b.alt });
                      }}
                      aria-label={zh ? `放大查看图片：${b.alt || "实录截图"}` : `Zoom image: ${b.alt || "screenshot"}`}
                      title={zh ? "点击放大查看原图" : "Click to zoom"}
                    >
                      <img
                        src={b.src}
                        alt={b.alt}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="agent-figure-zoom-hint" aria-hidden="true">
                        {zh ? "点击放大" : "Zoom"}
                      </span>
                    </button>
                    {b.alt && <figcaption>{b.alt}</figcaption>}
                  </figure>
                );
              }
              if (b.type === "hr") {
                return <hr key={idx} className="agent-md-hr" />;
              }
              if (b.type === "callout") {
                return (
                  <div key={idx} className="agent-callout">
                    {renderInline(b.text, inlineHandlers)}
                  </div>
                );
              }
              if (b.type === "list") {
                const ListTag = b.ordered ? "ol" : "ul";
                return (
                  <ListTag key={idx} className="agent-md-list">
                    {b.items.map((it, li) => (
                      <li key={li}>{renderInline(it, inlineHandlers)}</li>
                    ))}
                  </ListTag>
                );
              }
              return <p key={idx}>{renderInline(b.text, inlineHandlers)}</p>;
            })}
          </div>

          <div className="agent-recharge-card" data-testid="guide-recharge-card">
            <div className="agent-recharge-main">
              <div className="agent-recharge-head">
                <span className="agent-recharge-pill">
                  <span className="agent-recharge-dot" aria-hidden="true" />
                  鼠鼠推荐
                </span>
                <strong>GPT / Claude / Gemini 正规代充</strong>
              </div>
              <div className="agent-recharge-perks">
                <span>稳定安全</span>
                <span>拒绝黑充</span>
                <span className="is-highlight">质保 30 天订阅</span>
                <span className="is-highlight">支持开发票</span>
              </div>
            </div>
            <a
              href="https://catfk.com/shop/1991"
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="agent-recharge-cta"
              onClick={() =>
                trackEvent("click_recharge", {
                  slot: "agent_guide",
                  guide: current.slug,
                })
              }
            >
              <span>立即选购</span>
              <span className="agent-recharge-arrow" aria-hidden="true">→</span>
            </a>
          </div>

          {(prevGuide || nextGuide) && (
            <nav className="guides-prev-next" aria-label={zh ? "继续阅读" : "Continue reading"}>
              {prevGuide ? (
                <a
                  href={`/guides/${prevGuide.slug}/`}
                  className="guides-pn-card"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                      e.preventDefault();
                      onSelectSlug(prevGuide.slug);
                    }
                  }}
                >
                  <span>{zh ? "← 上一篇" : "← Previous"}</span>
                  <strong>{prevGuide.title}</strong>
                </a>
              ) : (
                <div />
              )}
              {nextGuide ? (
                <a
                  href={`/guides/${nextGuide.slug}/`}
                  className="guides-pn-card is-next"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                      e.preventDefault();
                      onSelectSlug(nextGuide.slug);
                    }
                  }}
                >
                  <span>{zh ? "下一篇 →" : "Next →"}</span>
                  <strong>{nextGuide.title}</strong>
                </a>
              ) : (
                <div />
              )}
            </nav>
          )}

          <div className="agent-finish-card">
            <div>
              <strong>客户端装好了？立即去挑你的第一款科研 Skill</strong>
              <p>按学科门类（理学 / 工学 / 医学 / 经管等）或论文环节挑选，复制一句话发给客户端即可自动配置。</p>
            </div>
            <button
              type="button"
              className="agent-finish-btn"
              onClick={onBackToRanking}
            >
              浏览 700+ 科研 Skills →
            </button>
          </div>
        </article>
        )}

        <aside className="agent-guides-toc" aria-label={zh ? "本篇目录与协助" : "On this page"}>
          {current.toc.length > 0 && (
            <div className="agent-side-box">
              <div className="agent-guides-group-title">{zh ? "本篇目录" : "On this page"}</div>
              <nav className="agent-toc-links">
                {current.toc.map((tItem) => (
                  <a
                    key={tItem.id}
                    href={`#${tItem.id}`}
                    className={activeTocId === tItem.id ? "is-active" : undefined}
                    aria-current={activeTocId === tItem.id ? "location" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveTocId(tItem.id);
                      document.getElementById(tItem.id)?.scrollIntoView({
                        behavior: reducedMotion ? "auto" : "smooth",
                        block: "start",
                      });
                    }}
                  >
                    {tItem.text}
                  </a>
                ))}
              </nav>
            </div>
          )}

          <div className="agent-side-box is-recharge">
            <span className="agent-recharge-pill">
              <span className="agent-recharge-dot" aria-hidden="true" />
              鼠鼠推荐
            </span>
            <strong>GPT / Claude / Gemini 代充</strong>
            <p>
              正规直充，稳定安全、拒绝黑充，<b>质保 30 天订阅</b>，<b>支持开发票</b>。
            </p>
            <a
              href="https://catfk.com/shop/1991"
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="agent-side-recharge-cta"
              onClick={() =>
                trackEvent("click_recharge", {
                  slot: "agent_guide_sidebar",
                  guide: current.slug,
                })
              }
            >
              前往选购 ↗
            </a>
          </div>

          {onOpenCommunity && (
            <div className="agent-side-box is-mint">
              <strong>安装遇到问题？</strong>
              <p>扫码加入科研鼠鼠交流群，同专业师兄师姐在线帮你看界面截图。</p>
              <button type="button" onClick={() => onOpenCommunity("agent_guide")}>
                扫码加入交流群
              </button>
            </div>
          )}

          <div className="agent-side-box is-paper">
            <strong>急交开题或初稿？</strong>
            <p>不便配置本地环境？可使用在线工具 <b>智一刻 AI</b> 生成开题报告与论文初稿。</p>
            <a
              href="https://zhi1ke.com?pic=6PEB"
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="agent-side-paper-cta"
              onClick={() => trackEvent("click_zhi1ke", { slot: "agent_guide" })}
            >
              打开在线工作台 ↗
            </a>
          </div>
        </aside>
      </div>

      {lightboxImg &&
        createPortal(
          <div
            className="guides-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxImg.alt || (zh ? "放大查看图片" : "Image preview")}
            data-testid="guide-lightbox"
            onClick={closeLightbox}
          >
            <button
              type="button"
              className="guides-lightbox-close"
              onClick={closeLightbox}
              aria-label={zh ? "关闭大图预览" : "Close image preview"}
            >
              <CloseOutlined aria-hidden="true" />
            </button>
            <div className="guides-lightbox-inner" onClick={(e) => e.stopPropagation()}>
              <img src={lightboxImg.src} alt={lightboxImg.alt || ""} />
              {lightboxImg.alt && <p className="guides-lightbox-caption">{lightboxImg.alt}</p>}
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
