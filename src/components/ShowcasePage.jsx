import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./ShowcasePage.css";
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

const SHOWCASE_CATEGORIES = [
  { id: "all", zh: "全部", en: "All" },
  { id: "figure", zh: "科研配图与架构", en: "Figures" },
  { id: "writing", zh: "论文写作", en: "Writing" },
  { id: "literature", zh: "精读矩阵", en: "Reading" },
  { id: "data", zh: "数据分析", en: "Data" },
  { id: "slides", zh: "PPT 海报", en: "Slides" },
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

// 清理冗长「官方案例 · xxx（...）」标题，让灯箱标题更干练高级
function cleanDisplayTitle(rawTitle, item, zh) {
  const clean = String(rawTitle || "")
    .replace(/^(官方案例|Official Showcase)\s*[·•:\-]\s*/i, "")
    .trim();
  if (clean && clean.length <= 42) return clean;
  const repoShort = item.repo.split("/")[1] || item.repo;
  return zh && item.curated_use_zh ? `${repoShort} · ${item.curated_use_zh}` : repoShort;
}

function ShowcaseThumb({ src, alt, zh }) {
  const imgRef = useRef(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) setStatus("loaded");
    else setStatus("loading");
  }, [src]);

  return (
    <div className={`showcase-thumb-stage is-${status}`}>
      {status === "loading" && <div className="case-img-placeholder" aria-hidden="true" />}
      {status === "error" && (
        <div className="case-img-placeholder is-error" aria-hidden="true">
          <span className="case-img-placeholder-text">{zh ? "点击查看原图" : "Open source"}</span>
        </div>
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`showcase-thumb-img${status === "loaded" ? " is-loaded" : ""}`}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
      />
    </div>
  );
}

// ============================================================================
// 升级版 3D 球形穹顶（高密度无白边玻璃质感 + 同心经纬星轨背景 + 纯白磨砂底舱）
// ============================================================================
function DomeGallery({
  entries,
  zh,
  autoRotate,
  pausedByModal,
  onOpenLightbox,
  totalFiltered,
  pageIndex,
  pageCount,
  onNextBatch,
  trustFilter,
  onChangeTrust,
}) {
  const sceneRef = useRef(null);
  const sphereRef = useRef(null);
  const [hoveredEntry, setHoveredEntry] = useState(null);

  const phys = useRef({
    rotX: -4,
    rotY: 10,
    velX: 0,
    velY: 0,
    dragging: false,
    hovered: false,
    lastX: 0,
    lastY: 0,
    dragDist: 0,
    resumeAt: 0,
    radius: 540,
  });

  useEffect(() => {
    const updateRadius = () => {
      const w = sceneRef.current?.clientWidth || window.innerWidth;
      phys.current.radius = w < 640 ? 310 : w < 1024 ? 440 : 535;
    };
    updateRadius();
    window.addEventListener("resize", updateRadius);
    return () => window.removeEventListener("resize", updateRadius);
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    let rafId = 0;

    const tick = () => {
      const p = phys.current;
      const now = performance.now();
      const canSpin =
        autoRotate &&
        !pausedByModal &&
        !prefersReduced &&
        !p.dragging &&
        !p.hovered &&
        now >= p.resumeAt;

      if (!p.dragging) {
        if (canSpin) {
          p.velY += (0.068 - p.velY) * 0.04;
          p.velX *= 0.9;
        } else {
          p.velY *= 0.94;
          p.velX *= 0.92;
          if (Math.abs(p.velY) < 0.002) p.velY = 0;
          if (Math.abs(p.velX) < 0.002) p.velX = 0;
        }
        p.rotY += p.velY;
        p.rotX = Math.max(-28, Math.min(28, p.rotX + p.velX));
      }

      if (sphereRef.current) {
        const zPull = p.radius < 400 ? -80 : -110;
        sphereRef.current.style.transform = `translateZ(${zPull}px) rotateX(${p.rotX.toFixed(2)}deg) rotateY(${p.rotY.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoRotate, pausedByModal]);

  // 紧凑交错经纬排布：主纬圈 lon=0° 正对视野，保证饱满的高密度球面层次感
  const tiles = useMemo(() => {
    const count = entries.length;
    if (count === 0) return [];
    const latBands = count <= 8 ? [0] : count <= 16 ? [0, -21] : [0, -24, 24];
    const perBand = Math.ceil(count / latBands.length);
    return entries.map((entry, idx) => {
      const bandIdx = Math.min(latBands.length - 1, Math.floor(idx / perBand));
      const inBand = idx - bandIdx * perBand;
      const bandSize =
        bandIdx === latBands.length - 1
          ? Math.max(1, count - bandIdx * perBand)
          : perBand;
      const phaseOffset = bandIdx === 0 ? 0 : bandIdx % 2 === 1 ? 180 / bandSize : -180 / bandSize;
      const lon = (inBand / bandSize) * 360 + phaseOffset;
      const lat = latBands[bandIdx];
      return { entry, lon, lat, idx };
    });
  }, [entries]);

  useEffect(() => {
    const onMove = (e) => {
      const p = phys.current;
      if (!p.dragging) return;
      const dx = e.clientX - p.lastX;
      const dy = e.clientY - p.lastY;
      p.dragDist += Math.hypot(dx, dy);
      p.rotY += dx * 0.24;
      p.rotX = Math.max(-28, Math.min(28, p.rotX - dy * 0.18));
      p.velY = dx * 0.16;
      p.velX = -dy * 0.12;
      p.lastX = e.clientX;
      p.lastY = e.clientY;
    };
    const onUp = () => {
      const p = phys.current;
      if (!p.dragging) return;
      p.dragging = false;
      p.resumeAt = performance.now() + 1600;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const p = phys.current;
    p.dragging = true;
    p.lastX = e.clientX;
    p.lastY = e.clientY;
    p.dragDist = 0;
    p.velX = 0;
    p.velY = 0;
  };

  const handleWheel = (e) => {
    if (Math.abs(e.deltaX) + Math.abs(e.deltaY) < 2) return;
    const p = phys.current;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    p.velY += delta * 0.012;
    p.resumeAt = performance.now() + 1400;
  };

  const radius = phys.current.radius;

  return (
    <div className="dome-stage-wrap" data-testid="showcase-grid">
      <div
        ref={sceneRef}
        className="dome-scene"
        onPointerDown={handlePointerDown}
        onWheel={handleWheel}
        role="region"
        aria-label={zh ? "3D 科研成果球形穹顶，可按住拖拽 360° 旋转" : "3D Research Output Dome Gallery"}
      >
        {/* 极细天文仪器同心星轨装饰线 */}
        <div className="dome-orbital-rings" aria-hidden="true">
          <span className="dome-ring is-outer" />
          <span className="dome-ring is-mid" />
          <span className="dome-ring is-inner" />
        </div>

        <div ref={sphereRef} className="dome-sphere">
          {tiles.map(({ entry, lon, lat }) => {
            const repoName = entry.item.repo.split("/")[1] || entry.item.repo;
            return (
              <article
                key={entry.item.repo}
                className="dome-tile"
                data-testid="showcase-card"
                style={{
                  transform: `rotateY(${lon}deg) rotateX(${lat}deg) translateZ(${radius}px)`,
                }}
                onPointerEnter={() => {
                  phys.current.hovered = true;
                  setHoveredEntry(entry);
                }}
                onPointerLeave={() => {
                  phys.current.hovered = false;
                  phys.current.resumeAt = performance.now() + 700;
                  setHoveredEntry((cur) => (cur?.item.repo === entry.item.repo ? null : cur));
                }}
              >
                <button
                  type="button"
                  className="showcase-card-btn dome-tile-btn"
                  aria-label={entry.title}
                  onClick={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    if (phys.current.dragDist >= 6) return;
                    onOpenLightbox(entry);
                  }}
                >
                  <div className="dome-tile-media">
                    <ShowcaseThumb src={entry.imageUrl} alt={entry.title} zh={zh} />
                  </div>
                  <div className="dome-tile-float-cap">
                    <span className="dome-tile-name">{repoName}</span>
                    <span className="dome-tile-stars">★ {fmtStars(entry.item.stars)}</span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>

        {/* 四周纯白柔化雾边 */}
        <div className="dome-vignette" aria-hidden="true" />

        {/* 底部纯白磨砂悬浮胶囊（与顶栏设计语言完全一致，摒弃厚重黑条） */}
        <div className="dome-bottom-hud is-light-glass" onPointerDown={(e) => e.stopPropagation()}>
          <div className="dome-hud-left">
            <span className="dome-hud-dot" aria-hidden="true" />
            {hoveredEntry ? (
              <span className="dome-hud-title">
                <strong>{hoveredEntry.item.repo.split("/")[1]}</strong>
                <em>{hoveredEntry.displayTitle}</em>
              </span>
            ) : (
              <span className="dome-hud-title">
                {zh ? "拖拽 360° 探索科研穹顶 · 点击任意成果全屏检视" : "Drag 360° to orbit · Click any output to inspect"}
              </span>
            )}
          </div>

          <div className="dome-hud-right">
            <div className="dome-hud-source" role="group" aria-label={zh ? "案例来源" : "Source"}>
              {[
                { id: "all", zh: "全部", en: "All" },
                { id: "official", zh: "官方", en: "Official" },
                { id: "verified", zh: "实测", en: "Verified" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`dome-hud-seg${trustFilter === opt.id ? " is-active" : ""}`}
                  onClick={() => onChangeTrust(opt.id)}
                >
                  {zh ? opt.zh : opt.en}
                </button>
              ))}
            </div>
            {pageCount > 1 && (
              <button
                type="button"
                className="dome-batch-btn"
                onClick={onNextBatch}
              >
                {zh
                  ? `换一批 ${pageIndex + 1}/${pageCount}`
                  : `Batch ${pageIndex + 1}/${pageCount}`}
              </button>
            )}
            <span className="dome-hud-total">{totalFiltered}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 全新纯白无界画廊灯箱（默认清透纯白 #FFFFFF + 瑞士编辑部排版 + 可一键切暗房）
// ============================================================================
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
  const [zoomScale, setZoomScale] = useState(1);
  const [darkroom, setDarkroom] = useState(false);
  const railRef = useRef(null);
  const entry = entries[activeIndex];

  useEffect(() => {
    setZoomScale(1);
  }, [activeIndex]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onChangeIndex((activeIndex + 1) % entries.length);
      else if (e.key === "ArrowLeft") onChangeIndex((activeIndex - 1 + entries.length) % entries.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, entries.length, onChangeIndex, onClose]);

  useEffect(() => {
    const el = railRef.current?.children?.[activeIndex];
    el?.scrollIntoView?.({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [activeIndex]);

  if (!entry) return null;
  const repoShort = entry.item.repo.split("/")[1] || entry.item.repo;
  const isCopied = copiedRepo === entry.item.repo;
  const sourceUrl =
    entry.detail?.official?.sourceUrl || entry.item.url || `https://github.com/${entry.item.repo}`;
  const conciseDesc =
    (zh ? entry.item.curated_use_zh : entry.item.description) ||
    entry.detail?.summary?.[zh ? 0 : 1] ||
    entry.title;

  const modalNode = (
    <div
      className="cinema-lightbox-backdrop"
      data-testid="cinema-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={entry.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`gallery-modal-shell${darkroom ? " is-darkroom" : ""}`}
        data-testid="drawer-visual-preview"
      >
        {/* 左侧 70%：极净超大高清展台 */}
        <div className="gm-stage-col">
          <div className="gm-topbar">
            <span className="gm-counter">
              {String(activeIndex + 1).padStart(2, "0")} / {String(entries.length).padStart(2, "0")}
            </span>
            <div className="gm-tools">
              <div className="gm-zoom-group">
                {[1, 1.5, 2.2].map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`gm-tool-btn${zoomScale === s ? " is-active" : ""}`}
                    onClick={() => setZoomScale(s)}
                  >
                    {Math.round(s * 100)}%
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="gm-tool-btn"
                onClick={() => setDarkroom((v) => !v)}
              >
                {darkroom ? (zh ? "纯白底" : "Light") : (zh ? "暗房模式" : "Darkroom")}
              </button>
            </div>
          </div>

          <div className="gm-canvas">
            <button
              type="button"
              className="gm-nav-arrow is-prev"
              aria-label={zh ? "上一张" : "Previous"}
              onClick={() => onChangeIndex((activeIndex - 1 + entries.length) % entries.length)}
            >
              ‹
            </button>
            <div
              className={`gm-img-wrap${zoomScale > 1 ? " is-zoomed" : ""}`}
              onClick={() => setZoomScale((s) => (s === 1 ? 1.65 : 1))}
            >
              <img
                src={entry.imageUrl}
                alt={entry.title}
                decoding="async"
                style={{ transform: `scale(${zoomScale})` }}
              />
            </div>
            <button
              type="button"
              className="gm-nav-arrow is-next"
              aria-label={zh ? "下一张" : "Next"}
              onClick={() => onChangeIndex((activeIndex + 1) % entries.length)}
            >
              ›
            </button>
          </div>

          <div className="gm-filmstrip" ref={railRef} aria-label={zh ? "同系列成果切换" : "Output filmstrip"}>
            {entries.slice(0, 36).map((itemEntry, idx) => (
              <button
                key={itemEntry.item.repo}
                type="button"
                className={`gm-film-item${idx === activeIndex ? " is-active" : ""}`}
                onClick={() => onChangeIndex(idx)}
                title={itemEntry.displayTitle}
              >
                <img src={itemEntry.imageUrl} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        {/* 右侧 30%：瑞士编辑部极简信息舱 */}
        <aside className="gm-info-col">
          <div className="gm-info-head">
            <span className={`case-trust-inline is-${entry.trust.id}`} data-testid="case-trust-badge">
              <i className="case-trust-dot" aria-hidden="true" />
              {entry.trust.label}
            </span>
            <button
              type="button"
              className="gm-close-btn"
              aria-label={zh ? "关闭灯箱" : "Close lightbox"}
              onClick={onClose}
            >
              ×
            </button>
          </div>

          <div className="gm-info-main">
            <h3 className="gm-title">{entry.displayTitle}</h3>
            <p className="gm-desc">{conciseDesc}</p>

            <div className="gm-meta-card">
              <div className="gm-meta-row">
                <span>{zh ? "开源仓库" : "Repository"}</span>
                <strong>{entry.item.repo}</strong>
              </div>
              <div className="gm-meta-row">
                <span>{zh ? "社区星标" : "GitHub Stars"}</span>
                <strong>★ {fmtStars(entry.item.stars)}</strong>
              </div>
              <div className="gm-meta-row">
                <span>{zh ? "成果分类" : "Category"}</span>
                <strong>{entry.label}</strong>
              </div>
            </div>
          </div>

          <div className="gm-actions">
            <button
              type="button"
              className={`gm-btn-primary${isCopied ? " is-copied" : ""}`}
              onClick={() => onCopyInstall(entry.item)}
            >
              {isCopied
                ? zh ? "已复制客户端安装口令 ✓" : "Install prompt copied ✓"
                : zh ? `一键复制 ${repoShort} 安装口令` : `Copy ${repoShort} install prompt`}
            </button>
            <button
              type="button"
              className="gm-btn-secondary"
              data-testid="cinema-open-full-guide"
              onClick={() => {
                onClose();
                onOpenDrawer(entry.item.repo);
              }}
            >
              {zh ? "打开完整安装与提示词指南 ↗" : "Open full guide & prompts ↗"}
            </button>
            <a className="gm-source-link" href={sourceUrl} target="_blank" rel="noreferrer">
              {zh ? "查看 GitHub 官方原图出处 ↗" : "View original source on GitHub ↗"}
            </a>
          </div>
        </aside>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalNode, document.body) : modalNode;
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
  const [viewMode, setViewMode] = useState("dome"); // dome | grid
  const [autoRotate, setAutoRotate] = useState(true);
  const [domePage, setDomePage] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [copiedRepo, setCopiedRepo] = useState("");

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
      const rawTitle = titlePair[zh ? 0 : 1];
      list.push({
        item,
        sample,
        detail,
        trust,
        isOfficial,
        imageUrl,
        label: labelPair[zh ? 0 : 1],
        title: rawTitle,
        displayTitle: cleanDisplayTitle(rawTitle, item, zh),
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

  const domePageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safeDomePage = domePage % domePageCount;
  const domeEntries = useMemo(
    () => filtered.slice(safeDomePage * PAGE_SIZE, (safeDomePage + 1) * PAGE_SIZE),
    [filtered, safeDomePage],
  );
  const gridEntries = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - gridEntries.length);
  const contextRepos = useMemo(() => filtered.map((e) => e.item), [filtered]);

  const handleCopyInstall = useCallback(
    async (item) => {
      const prompt = buildClientInstallPrompt(item, zh);
      const ok = await copyText(prompt);
      if (ok) {
        setCopiedRepo(item.repo);
        trackEvent("copy_showcase_install", { repo: item.repo });
        setTimeout(() => {
          setCopiedRepo((prev) => (prev === item.repo ? "" : prev));
        }, 2200);
      }
    },
    [zh],
  );

  const openLightboxFor = useCallback(
    (entry) => {
      const idx = filtered.findIndex((e) => e.item.repo === entry.item.repo);
      setLightboxIdx(Math.max(0, idx));
      trackEvent("open_showcase_case", { repo: entry.item.repo, category: entry.catId });
    },
    [filtered],
  );

  const handleSelectCat = (id) => {
    setActiveCat(id);
    setDomePage(0);
    setVisibleCount(PAGE_SIZE);
    trackEvent("filter_showcase_category", { category: id });
  };

  return (
    <section
      className="showcase-page showcase-dome-page"
      data-testid="showcase-page"
      aria-label={zh ? "科研成果墙" : "Research Showcase"}
    >
      {/* 极净单行悬浮控制栏：彻底告别 4 层按钮堆砌，把 85% 整屏还给 3D 科研穹顶 */}
      <div className="dome-minimal-bar">
        <div
          className="dome-cat-tabs"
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
                className={`dome-cat-tab${isActive ? " is-active" : ""}`}
                onClick={() => handleSelectCat(cat.id)}
              >
                <span>{zh ? cat.zh : cat.en}</span>
                <em>{count}</em>
              </button>
            );
          })}
        </div>

        <div className="dome-bar-right">
          <label className="dome-mini-search">
            <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="9" cy="9" r="6" />
              <path d="M13.8 13.8L17.5 17.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setDomePage(0);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={zh ? "筛选成果…" : "Filter…"}
              aria-label={zh ? "筛选成果墙" : "Filter showcase"}
            />
          </label>

          {viewMode === "dome" && (
            <button
              type="button"
              className={`dome-icon-pill${autoRotate ? " is-spinning" : ""}`}
              aria-pressed={autoRotate}
              aria-label={autoRotate ? (zh ? "暂停自转" : "Pause orbit") : (zh ? "开启自转" : "Start orbit")}
              onClick={() => setAutoRotate((v) => !v)}
            >
              {autoRotate ? (zh ? "❚❚ 暂停自转" : "❚❚ Pause") : (zh ? "▶ 开启自转" : "▶ Orbit")}
            </button>
          )}

          <div className="dome-mode-switch" role="group" aria-label={zh ? "切换展示形态" : "Switch layout"}>
            <button
              type="button"
              className={`dome-switch-btn${viewMode === "dome" ? " is-active" : ""}`}
              onClick={() => setViewMode("dome")}
            >
              {zh ? "穹顶" : "Dome"}
            </button>
            <button
              type="button"
              className={`dome-switch-btn${viewMode === "grid" ? " is-active" : ""}`}
              onClick={() => setViewMode("grid")}
            >
              {zh ? "平铺" : "Grid"}
            </button>
          </div>
        </div>
      </div>

      {/* 主展示区 */}
      {filtered.length === 0 ? (
        <div className="showcase-empty">
          <p>{zh ? "没有匹配的科研成果图，试试换个关键词或切回「全部」。" : "No matching outputs found."}</p>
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
      ) : viewMode === "dome" ? (
        <DomeGallery
          entries={domeEntries}
          zh={zh}
          autoRotate={autoRotate}
          pausedByModal={lightboxIdx >= 0}
          onOpenLightbox={openLightboxFor}
          totalFiltered={filtered.length}
          pageIndex={safeDomePage}
          pageCount={domePageCount}
          onNextBatch={() => setDomePage((p) => (p + 1) % domePageCount)}
          trustFilter={trustFilter}
          onChangeTrust={(next) => {
            setTrustFilter(next);
            setDomePage(0);
            setVisibleCount(PAGE_SIZE);
          }}
        />
      ) : (
        <>
          <div className="showcase-v1-grid" data-testid="showcase-grid">
            {gridEntries.map((entry) => {
              const repoName = entry.item.repo.split("/")[1] || entry.item.repo;
              const ownerName = entry.item.repo.split("/")[0] || "";
              const isCopied = copiedRepo === entry.item.repo;
              return (
                <article key={entry.item.repo} className="showcase-card showcase-v1-card" data-testid="showcase-card">
                  <button
                    type="button"
                    className="showcase-card-btn showcase-bento-media-btn"
                    onClick={() => openLightboxFor(entry)}
                    aria-label={entry.title}
                  >
                    <ShowcaseThumb src={entry.imageUrl} alt={entry.title} zh={zh} />
                  </button>
                  <div className="showcase-card-body">
                    <div className="showcase-v1-title-row">
                      <h3 className="showcase-card-title" onClick={() => openLightboxFor(entry)}>
                        {entry.displayTitle}
                      </h3>
                      <span className={`case-trust-inline is-${entry.trust.id}`}>
                        <i className="case-trust-dot" aria-hidden="true" />
                        {entry.trust.label}
                      </span>
                    </div>
                    <div className="showcase-card-meta">
                      <span className="showcase-repo-tag">
                        <strong>{repoName}</strong>
                        <em>{ownerName}</em>
                        <span className="showcase-stars">☆ {fmtStars(entry.item.stars)}</span>
                      </span>
                      <button
                        type="button"
                        className={`showcase-mini-copy${isCopied ? " is-copied" : ""}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyInstall(entry.item);
                        }}
                      >
                        {isCopied ? (zh ? "已复制 ✓" : "Copied ✓") : (zh ? "同款口令" : "Copy")}
                      </button>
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
                {zh ? `加载更多科研成果（还有 ${remaining} 款）` : `Load more (${remaining} remaining)`}
              </button>
            </div>
          )}
        </>
      )}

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
