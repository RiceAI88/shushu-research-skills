import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./ShowcasePage.css";
import { motion } from "motion/react";
import { tabKeys } from "./tabKeys";
import { trackEvent } from "../analytics";
import {
  outputCase,
  casePreviewUrl,
  caseTrustInfo,
} from "../outputCases";
import { outputCaseDetail } from "../outputCaseDetails";
import { copyText } from "../clipboard";

function buildClientInstallPrompt(item, zh) {
  const url = item?.url || `https://github.com/${item?.repo}`;
  return zh
    ? `请先阅读 GitHub 仓库 ${item.repo} 的官方文档（${url}），告诉我本地需要准备哪些依赖环境，然后按官方步骤帮我安装配置好这个科研 Skill。装好后请确认它已生效，并带我完成第一个任务。`
    : `Please read the official documentation for ${item.repo} (${url}), tell me what local dependencies are required, and install/configure this research Skill following the official steps. Once installed, verify it is active and show me a quick test.`;
}

// 按「学生想做出什么成果」划分 5 大视觉画廊分类
const SHOWCASE_CATEGORIES = [
  { id: "all", zh: "全部成果", en: "All" },
  { id: "figure", zh: "科研配图与架构", en: "Figures & Diagrams" },
  { id: "writing", zh: "论文写作与排版", en: "Writing & Layout" },
  { id: "literature", zh: "精读与文献矩阵", en: "Reading & Review" },
  { id: "data", zh: "数据分析与实验", en: "Data & Experiments" },
  { id: "slides", zh: "PPT 与学术海报", en: "Slides & Posters" },
];

// 顶部 3D 弧形主舞台优先精选的高视觉张力代表作
const HERO_SPOTLIGHT_REPOS = [
  "mikubaka88/ccfa-skills",
  "hang-jin/editaplot",
  "wubing2023/paperspine",
  "aiming-lab/autoresearchclaw",
  "yjz211/vivid-illustration-skill",
  "zsyggg/paper-craft-skills",
  "paper2poster/paper2poster",
  "hkustdial/supervisor-skills",
  "k-dense-ai/scientific-agent-skills",
  "cynicalight/neoread",
  "jihe520/mathmodelagent",
  "trae1oung/paper-plot-skills",
];

// 杂志风不对称 Bento 循环节奏（每 6 张为一组）
const BENTO_PATTERN = [
  "is-bento-7x2",
  "is-bento-5x1",
  "is-bento-5x1",
  "is-bento-4x2",
  "is-bento-8x1",
  "is-bento-8x1",
];

// Cosmos 无界画布的错落坐标布局（最多呈现 18 张）
const SPATIAL_SLOTS = [
  { x: 920, y: 520, w: 380 },
  { x: 500, y: 310, w: 340 },
  { x: 1370, y: 330, w: 345 },
  { x: 580, y: 740, w: 295 },
  { x: 1360, y: 760, w: 385 },
  { x: 940, y: 170, w: 350 },
  { x: 180, y: 520, w: 350 },
  { x: 1730, y: 530, w: 330 },
  { x: 960, y: 940, w: 355 },
  { x: 210, y: 890, w: 330 },
  { x: 1710, y: 900, w: 340 },
  { x: 200, y: 180, w: 330 },
  { x: 1690, y: 170, w: 335 },
  { x: 580, y: 1120, w: 330 },
  { x: 1350, y: 1130, w: 340 },
  { x: 600, y: 40, w: 310 },
  { x: 1330, y: 40, w: 315 },
  { x: 950, y: 1240, w: 345 },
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

// 画廊缩略图：微光骨架占位 + 可选 2.5× 光学微距放大镜
function ShowcaseThumb({ src, alt, zh, loupeEnabled = false }) {
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const lensRef = useRef(null);
  const [status, setStatus] = useState("loading");
  const [peeking, setPeeking] = useState(false);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setStatus("loaded");
    } else {
      setStatus("loading");
    }
  }, [src]);

  const handleMouseMove = (e) => {
    if (!loupeEnabled || status !== "loaded" || !stageRef.current || !lensRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const zoom = 2.4;
    const lens = lensRef.current;
    lens.style.left = `${x}px`;
    lens.style.top = `${y}px`;
    lens.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
    lens.style.backgroundPosition = `${-(x * zoom - 80)}px ${-(y * zoom - 80)}px`;
  };

  return (
    <div
      ref={stageRef}
      className={`showcase-thumb-stage is-${status}${loupeEnabled && status === "loaded" ? " has-loupe" : ""}${peeking ? " is-peeking" : ""}`}
      onMouseEnter={() => {
        if (loupeEnabled && status === "loaded") setPeeking(true);
      }}
      onMouseLeave={() => setPeeking(false)}
      onMouseMove={handleMouseMove}
    >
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
      {loupeEnabled && status === "loaded" && (
        <div
          ref={lensRef}
          className="showcase-optical-lens"
          style={{ backgroundImage: `url("${src}")` }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

// 顶部 3D 弧形策展主舞台（CoverFlow Stage）
function HeroCoverFlow({ entries, zh, onOpenLightbox, onCopyInstall, copiedRepo }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const stageRef = useRef(null);
  const wheelLock = useRef(false);
  const count = entries.length;

  const step = useCallback(
    (delta) => {
      if (!count) return;
      setActiveIdx((i) => (i + delta + count) % count);
    },
    [count],
  );

  // 优雅自动呼吸轮播（悬停时暂停，尊重 prefers-reduced-motion）
  useEffect(() => {
    if (paused || count <= 1) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => step(1), 5200);
    return () => window.clearInterval(timer);
  }, [paused, count, step]);

  const handleWheel = (e) => {
    if (Math.abs(e.deltaX) > 14) {
      e.preventDefault();
      if (wheelLock.current) return;
      wheelLock.current = true;
      step(e.deltaX > 0 ? 1 : -1);
      window.setTimeout(() => {
        wheelLock.current = false;
      }, 280);
    }
  };

  if (!count) return null;
  const current = entries[activeIdx % count];
  const isCopied = copiedRepo === current.item.repo;

  return (
    <div
      className="showcase-hero-stage-wrap"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        ref={stageRef}
        className="showcase-coverflow-stage"
        onWheel={handleWheel}
        aria-label={zh ? "精选科研成果 3D 策展舞台" : "Featured research outputs 3D showcase"}
      >
        {entries.map((entry, idx) => {
          let diff = idx - activeIdx;
          if (diff > count / 2) diff -= count;
          if (diff < -count / 2) diff += count;
          const abs = Math.abs(diff);
          const visible = abs <= 3;
          const style = visible
            ? {
                opacity: diff === 0 ? 1 : Math.max(0.28, 0.88 - abs * 0.22),
                zIndex: 20 - abs,
                filter: diff === 0 ? "none" : `blur(${abs * 0.45}px)`,
                transform: `translateX(${diff * 250}px) translateZ(${-abs * 145}px) rotateY(${diff * -26}deg) scale(${diff === 0 ? 1 : Math.max(0.72, 1 - abs * 0.11)})`,
                pointerEvents: "auto",
              }
            : {
                opacity: 0,
                zIndex: 1,
                transform: `translateX(${diff > 0 ? 680 : -680}px) translateZ(-420px) scale(0.6)`,
                pointerEvents: "none",
              };

          return (
            <button
              key={entry.item.repo}
              type="button"
              className={`showcase-cf-card${diff === 0 ? " is-center" : ""}`}
              style={style}
              tabIndex={diff === 0 ? 0 : -1}
              aria-label={entry.title}
              onClick={() => {
                if (diff === 0) onOpenLightbox(entry);
                else setActiveIdx(idx);
              }}
            >
              <img
                src={entry.imageUrl}
                alt={entry.title}
                loading={abs <= 1 ? "eager" : "lazy"}
                decoding="async"
              />
            </button>
          );
        })}
      </div>

      <div className="showcase-cf-dock">
        <div className="showcase-cf-dock-info">
          <div className="showcase-cf-dock-title">
            <span className={`case-trust-badge is-${current.trust.id} is-compact`}>
              <i className="case-trust-dot" aria-hidden="true" />
              {current.trust.short}
            </span>
            <strong>{current.title}</strong>
          </div>
          <span className="showcase-cf-dock-sub">
            {current.item.repo} · ★ {fmtStars(current.item.stars)}
          </span>
        </div>
        <div className="showcase-cf-dock-actions">
          <button
            type="button"
            className="showcase-circle-btn"
            aria-label={zh ? "上一张成果" : "Previous output"}
            onClick={() => step(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="showcase-circle-btn"
            aria-label={zh ? "下一张成果" : "Next output"}
            onClick={() => step(1)}
          >
            ›
          </button>
          <button
            type="button"
            className={`showcase-orange-cta${isCopied ? " is-copied" : ""}`}
            onClick={() => onCopyInstall(current.item)}
          >
            {isCopied
              ? zh ? "已复制口令 ✓" : "Copied ✓"
              : zh ? "复制同款安装口令" : "Copy install prompt"}
          </button>
          <button
            type="button"
            className="showcase-ghost-cta"
            onClick={() => onOpenLightbox(current)}
          >
            {zh ? "沉浸大图" : "Inspect"}
          </button>
        </div>
      </div>
    </div>
  );
}

// Cosmos 无界微点阵空间自由画布
function SpatialCanvas({ entries, zh, onOpenLightbox }) {
  const viewportRef = useRef(null);
  const planeRef = useRef(null);
  const dragRef = useRef({ dragging: false, moved: false, startX: 0, startY: 0, tx: 0, ty: 0, mx: 0, my: 0, px: 0, py: 0 });
  const nodes = entries.slice(0, SPATIAL_SLOTS.length);

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const d = dragRef.current;
      d.px += (d.tx + d.mx - d.px) * 0.1;
      d.py += (d.ty + d.my - d.py) * 0.1;
      if (planeRef.current) {
        planeRef.current.style.transform = `translate3d(${d.px.toFixed(1)}px, ${d.py.toFixed(1)}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleMouseDown = (e) => {
    const d = dragRef.current;
    d.dragging = true;
    d.moved = false;
    d.startX = e.clientX - d.tx;
    d.startY = e.clientY - d.ty;
  };
  const handleMouseUp = () => {
    dragRef.current.dragging = false;
  };
  const handleMouseMove = (e) => {
    const d = dragRef.current;
    if (d.dragging) {
      const nx = e.clientX - d.startX;
      const ny = e.clientY - d.startY;
      if (Math.hypot(nx - d.tx, ny - d.ty) > 5) d.moved = true;
      d.tx = Math.max(-580, Math.min(580, nx));
      d.ty = Math.max(-420, Math.min(420, ny));
    } else if (viewportRef.current) {
      const r = viewportRef.current.getBoundingClientRect();
      d.mx = ((e.clientX - r.left) / r.width - 0.5) * -85;
      d.my = ((e.clientY - r.top) / r.height - 0.5) * -65;
    }
  };

  return (
    <div
      ref={viewportRef}
      className="showcase-spatial-viewport"
      data-testid="showcase-spatial-canvas"
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onMouseMove={handleMouseMove}
    >
      <div ref={planeRef} className="showcase-spatial-plane">
        {nodes.map((entry, idx) => {
          const slot = SPATIAL_SLOTS[idx];
          return (
            <button
              key={entry.item.repo}
              type="button"
              className="showcase-spatial-node"
              style={{ left: `${slot.x}px`, top: `${slot.y}px`, width: `${slot.w}px` }}
              onClick={() => {
                if (!dragRef.current.moved) onOpenLightbox(entry);
              }}
            >
              <img src={entry.imageUrl} alt={entry.title} loading="lazy" decoding="async" />
              <div className="showcase-spatial-caption">
                <strong>{entry.title}</strong>
                <span className={`case-trust-badge is-${entry.trust.id} is-compact`}>
                  <i className="case-trust-dot" aria-hidden="true" />
                  {entry.trust.short}
                </span>
              </div>
            </button>
          );
        })}
      </div>
      <div className="showcase-spatial-hud">
        {zh
          ? `✦ 按住拖拽自由漫游（当前展示前 ${nodes.length} 款代表成果）· 悬停磁吸放大 · 点击开灯箱`
          : `✦ Drag to pan (${nodes.length} featured outputs) · Hover to focus · Click to inspect`}
      </div>
    </div>
  );
}

// 电影级胶片灯箱（Cinema Lightbox）：左 74% 超清画布+底部胶片轨，右 26% 拿同款面板
function CinemaLightbox({
  entries,
  activeIndex,
  onChangeIndex,
  onClose,
  onOpenDrawer,
  onCopyInstall,
  copiedRepo,
  zh,
}) {
  const [zoomed, setZoomed] = useState(false);
  const railRef = useRef(null);
  const entry = entries[activeIndex];

  useEffect(() => {
    setZoomed(false);
  }, [activeIndex]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onChangeIndex((activeIndex - 1 + entries.length) % entries.length);
      else if (e.key === "ArrowRight") onChangeIndex((activeIndex + 1) % entries.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, entries.length, onChangeIndex, onClose]);

  useEffect(() => {
    const activeThumb = railRef.current?.querySelector(".is-active");
    activeThumb?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [activeIndex]);

  if (!entry) return null;
  const isCopied = copiedRepo === entry.item.repo;
  const captionText = entry.isOfficial && entry.detail.official?.caption
    ? entry.detail.official.caption[zh ? 0 : 1]
    : entry.detail.result?.[zh ? 0 : 1] || entry.item.curated_use_zh || entry.item.description || "";
  const sourceUrl = entry.detail.official?.sourceUrl || entry.item.url || `https://github.com/${entry.item.repo}`;
  const repoShort = entry.item.repo.split("/")[1] || entry.item.repo;

  return (
    <div
      className="cinema-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={entry.title}
      data-testid="cinema-lightbox"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cinema-lightbox-shell">
        <div className="cinema-lightbox-stage">
          <div className="cinema-stage-canvas" data-testid="drawer-visual-preview">
            <button
              type="button"
              className="cinema-arrow is-prev"
              aria-label={zh ? "上一张" : "Previous"}
              onClick={() => onChangeIndex((activeIndex - 1 + entries.length) % entries.length)}
            >
              ‹
            </button>
            <div
              className={`cinema-img-scroll${zoomed ? " is-zoomed" : ""}`}
              onClick={() => setZoomed((v) => !v)}
              title={zh ? "点击切换 2× 放大" : "Click to toggle 2x zoom"}
            >
              <img src={entry.imageUrl} alt={entry.title} decoding="async" />
            </div>
            <button
              type="button"
              className="cinema-arrow is-next"
              aria-label={zh ? "下一张" : "Next"}
              onClick={() => onChangeIndex((activeIndex + 1) % entries.length)}
            >
              ›
            </button>
            <button
              type="button"
              className="cinema-zoom-pill"
              onClick={() => setZoomed((v) => !v)}
            >
              {zoomed
                ? zh ? "200% · 点击还原" : "200% · Reset"
                : zh ? "100% · 点击 2× 放大" : "100% · Click for 2x"}
            </button>
          </div>

          <div className="cinema-filmstrip" ref={railRef} aria-label={zh ? "成果胶片缩略轨" : "Output filmstrip"}>
            {entries.slice(0, 36).map((itemEntry, idx) => (
              <button
                key={itemEntry.item.repo}
                type="button"
                className={`cinema-film-thumb${idx === activeIndex ? " is-active" : ""}`}
                onClick={() => onChangeIndex(idx)}
                title={itemEntry.title}
              >
                <img src={itemEntry.imageUrl} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        <aside className="cinema-lightbox-inspector">
          <div className="cinema-inspector-top">
            <span className={`drawer-step-kicker is-${entry.trust.id}`} data-testid="case-trust-badge">
              {entry.trust.id === "official"
                ? `OFFICIAL SHOWCASE · ${entry.trust.short}`
                : `VERIFIED CASE · ${entry.trust.short}`}
            </span>
            <button
              type="button"
              className="cinema-close-btn"
              aria-label={zh ? "关闭灯箱" : "Close lightbox"}
              onClick={onClose}
            >
              ×
            </button>
          </div>

          <h3 className="cinema-inspector-title">{entry.title}</h3>
          <div className="cinema-inspector-repo">
            <code>{entry.item.repo}</code>
            <span>★ {fmtStars(entry.item.stars)}</span>
          </div>
          <p className="cinema-inspector-desc">{captionText}</p>

          <div className="cinema-inspector-cta-card">
            <span className="cinema-cta-label">
              {zh ? `一键安装同款 · ${repoShort}` : `Install ${repoShort}`}
            </span>
            <button
              type="button"
              className={`showcase-orange-cta is-full${isCopied ? " is-copied" : ""}`}
              onClick={() => onCopyInstall(entry.item)}
            >
              {isCopied
                ? zh ? "已复制客户端安装口令 ✓" : "Install prompt copied ✓"
                : zh ? "复制客户端安装口令" : "Copy client install prompt"}
            </button>
            <button
              type="button"
              className="showcase-ghost-cta is-full"
              data-testid="cinema-open-full-guide"
              onClick={() => {
                onClose();
                onOpenDrawer(entry.item.repo);
              }}
            >
              {zh ? "打开完整安装与提示词指南 →" : "Open full guide & prompts →"}
            </button>
          </div>

          <div className="cinema-inspector-foot">
            <a href={sourceUrl} target="_blank" rel="noreferrer">
              {zh ? "查看 GitHub 官方原图出处 ↗" : "View original source on GitHub ↗"}
            </a>
            <span className="cinema-counter">
              {activeIndex + 1} / {entries.length}
            </span>
          </div>
        </aside>
      </div>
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
  const [trustFilter, setTrustFilter] = useState("all");
  const [viewMode, setViewMode] = useState("bento"); // bento | spatial
  const [loupeEnabled, setLoupeEnabled] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [copiedRepo, setCopiedRepo] = useState("");

  // 汇总全站所有带真实产出案例的 Skills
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

  const heroEntries = useMemo(() => {
    const map = new Map(allEntries.map((e) => [e.item.repo.toLowerCase(), e]));
    const picked = HERO_SPOTLIGHT_REPOS.map((r) => map.get(r)).filter(Boolean);
    return picked.length >= 6 ? picked : allEntries.slice(0, 12);
  }, [allEntries]);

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

  const handleCopyInstall = useCallback(
    async (item) => {
      try {
        await copyText(buildClientInstallPrompt(item, zh));
        setCopiedRepo(item.repo);
        trackEvent("copy_showcase_install", { repo: item.repo });
        window.setTimeout(() => {
          setCopiedRepo((cur) => (cur === item.repo ? "" : cur));
        }, 1800);
      } catch {
        setCopiedRepo("");
      }
    },
    [lang],
  );

  const openLightboxFor = useCallback(
    (entry) => {
      const idx = filtered.findIndex((e) => e.item.repo === entry.item.repo);
      if (idx >= 0) {
        setLightboxIdx(idx);
      } else {
        // 如果点击的是主舞台卡片但当前筛选过滤掉了它，自动切回全部成果并打开灯箱
        setActiveCat("all");
        setTrustFilter("all");
        setKeyword("");
        const allIdx = allEntries.findIndex((e) => e.item.repo === entry.item.repo);
        setLightboxIdx(Math.max(0, allIdx));
      }
      trackEvent("open_showcase_case", { repo: entry.item.repo, category: entry.catId });
    },
    [filtered, allEntries],
  );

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
      <header className="workflow-page-header showcase-header">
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
              ? "滚轮拨动 3D 策展舞台，或在画册上悬停开启 2.5× 光学微距镜细看论文与图表；点开即进胶片灯箱拿同款。"
              : "Spin the 3D exhibition stage, hover any figure with the 2.5x optical loupe, or click to inspect in the cinema lightbox."}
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

      {/* 上半屏：3D 弧形聚光主舞台 */}
      <HeroCoverFlow
        entries={heroEntries}
        zh={zh}
        onOpenLightbox={openLightboxFor}
        onCopyInstall={handleCopyInstall}
        copiedRepo={copiedRepo}
      />

      {/* 筛选与视图模式控制条 */}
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
          <div className="showcase-trust-pills" role="group" aria-label={zh ? "案例来源与模式" : "Source and view mode"}>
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

            <span className="showcase-filter-divider" aria-hidden="true" />

            <button
              type="button"
              className={`showcase-trust-chip is-mode-btn${viewMode === "bento" ? " is-active" : ""}`}
              onClick={() => setViewMode("bento")}
            >
              {zh ? "杂志画册" : "Bento"}
            </button>
            <button
              type="button"
              className={`showcase-trust-chip is-mode-btn${viewMode === "spatial" ? " is-active" : ""}`}
              data-testid="showcase-mode-spatial"
              onClick={() => setViewMode("spatial")}
            >
              {zh ? "✦ 无界画布" : "✦ Spatial"}
            </button>

            {viewMode === "bento" && (
              <button
                type="button"
                className={`showcase-trust-chip is-loupe-toggle${loupeEnabled ? " is-active" : ""}`}
                aria-pressed={loupeEnabled}
                onClick={() => setLoupeEnabled((v) => !v)}
              >
                {zh ? "2.5× 微距镜" : "2.5x Loupe"}
              </button>
            )}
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

      {/* 下半屏：杂志 Bento 画册 或 Cosmos 无界空间画布 */}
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
      ) : viewMode === "spatial" ? (
        <SpatialCanvas
          entries={filtered}
          zh={zh}
          onOpenLightbox={openLightboxFor}
        />
      ) : (
        <>
          <div className="showcase-bento-grid" data-testid="showcase-grid">
            {visibleEntries.map((entry, idx) => {
              const repoName = entry.item.repo.split("/")[1] || entry.item.repo;
              const ownerName = entry.item.repo.split("/")[0] || "";
              const spanClass = BENTO_PATTERN[idx % BENTO_PATTERN.length];
              const isCopied = copiedRepo === entry.item.repo;
              return (
                <article
                  key={entry.item.repo}
                  className={`showcase-card showcase-bento-card ${spanClass}`}
                  data-testid="showcase-card"
                >
                  <div className="showcase-bento-head">
                    <span className="showcase-fig-code">
                      FIG. {String(idx + 1).padStart(2, "0")} · {entry.label}
                    </span>
                    <span className={`case-trust-badge is-${entry.trust.id} is-compact`}>
                      <i className="case-trust-dot" aria-hidden="true" />
                      {entry.trust.short}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="showcase-card-btn showcase-bento-media-btn"
                    onClick={() => openLightboxFor(entry)}
                    aria-label={entry.title}
                  >
                    <ShowcaseThumb
                      src={entry.imageUrl}
                      alt={entry.title}
                      zh={zh}
                      loupeEnabled={loupeEnabled}
                    />
                  </button>

                  <div className="showcase-card-body">
                    <h3
                      className="showcase-card-title"
                      onClick={() => openLightboxFor(entry)}
                    >
                      {entry.title}
                    </h3>
                    <div className="showcase-card-meta">
                      <span className="showcase-repo-tag">
                        <strong>{repoName}</strong>
                        <em>{ownerName}</em>
                        <span className="showcase-stars">★ {fmtStars(entry.item.stars)}</span>
                      </span>
                      <div className="showcase-card-actions">
                        <button
                          type="button"
                          className={`showcase-mini-copy${isCopied ? " is-copied" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyInstall(entry.item);
                          }}
                        >
                          {isCopied
                            ? zh ? "已复制 ✓" : "Copied ✓"
                            : zh ? "同款口令" : "Copy"}
                        </button>
                        <button
                          type="button"
                          className="showcase-cta-btn"
                          onClick={() => openLightboxFor(entry)}
                        >
                          {zh ? "大图 →" : "View →"}
                        </button>
                      </div>
                    </div>
                  </div>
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

      {/* 电影级胶片灯箱 */}
      {lightboxIdx >= 0 && (
        <CinemaLightbox
          entries={filtered}
          activeIndex={lightboxIdx}
          onChangeIndex={setLightboxIdx}
          onClose={() => setLightboxIdx(-1)}
          onOpenDrawer={(repo) => onOpenRepo(repo, contextRepos)}
          onCopyInstall={handleCopyInstall}
          copiedRepo={copiedRepo}
          zh={zh}
        />
      )}
    </section>
  );
}
