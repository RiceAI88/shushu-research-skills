import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

// 轻量骨架占位缩略图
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
// 核心 3D 球形穹顶照片墙（Dome Gallery）：
// - 默认优雅自转（~4.2°/s）
// - 悬停任意瓦片自动暂停，移开无缝恢复
// - 360° 鼠标/触摸物理阻尼惯性拖拽，支持滚轮驱动旋转
// - 精准区分拖拽与点击，点中瓦片打开光学暗房检视台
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
}) {
  const sceneRef = useRef(null);
  const sphereRef = useRef(null);
  const [hoveredEntry, setHoveredEntry] = useState(null);

  // 球面物理状态全放 ref，通过 rAF 直接写 transform，保持 60-120fps 零重绘
  const phys = useRef({
    rotX: -5,
    rotY: 14,
    velX: 0,
    velY: 0,
    dragging: false,
    hovered: false,
    lastX: 0,
    lastY: 0,
    dragDist: 0,
    resumeAt: 0,
    radius: 560,
  });

  // 按视口宽度自适应球体半径，兼容桌面与手机端
  useEffect(() => {
    const updateRadius = () => {
      const w = sceneRef.current?.clientWidth || window.innerWidth;
      phys.current.radius = w < 640 ? 330 : w < 1024 ? 460 : 575;
    };
    updateRadius();
    window.addEventListener("resize", updateRadius);
    return () => window.removeEventListener("resize", updateRadius);
  }, []);

  // 主物理渲染循环：优雅自转 + 阻尼惯性滑行
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    let rafId = 0;

    const tick = () => {
      const p = phys.current;
      const now = performance.now();
      const canSpin = autoRotate && !pausedByModal && !prefersReduced && !p.dragging && !p.hovered && now >= p.resumeAt;

      if (!p.dragging) {
        if (canSpin) {
          // 柔和趋向恒定自转角速度
          p.velY += (0.075 - p.velY) * 0.04;
          p.velX *= 0.9;
        } else {
          // 松手后的物理阻尼惯性滑行
          p.velY *= 0.94;
          p.velX *= 0.92;
          if (Math.abs(p.velY) < 0.002) p.velY = 0;
          if (Math.abs(p.velX) < 0.002) p.velX = 0;
        }
        p.rotY += p.velY;
        p.rotX = Math.max(-28, Math.min(28, p.rotX + p.velX));
      }

      if (sphereRef.current) {
        const zPull = p.radius < 400 ? -120 : -180;
        sphereRef.current.style.transform = `translateZ(${zPull}px) rotateX(${p.rotX.toFixed(2)}deg) rotateY(${p.rotY.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoRotate, pausedByModal]);

  // 计算每面球面瓦片的经纬度坐标（中间主纬圈 lat=0 优先正对视野 lon=0°，再向南北两圈交错展开）
  const tiles = useMemo(() => {
    const count = entries.length;
    if (count === 0) return [];
    const latBands = count <= 8 ? [0] : count <= 16 ? [0, -19] : [0, -23, 23];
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

  // 将拖拽移动与松手监听挂在 window 上，避免 setPointerCapture 吞掉瓦片按钮的 click 事件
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
        <div ref={sphereRef} className="dome-sphere">
          {tiles.map(({ entry, lon, lat, idx }) => {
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
                    if (phys.current.dragDist >= 6) return;
                    onOpenLightbox(entry);
                  }}
                >
                  <div className="dome-tile-media">
                    <ShowcaseThumb src={entry.imageUrl} alt={entry.title} zh={zh} />
                  </div>
                  <div className="dome-tile-cap">
                    <span className="dome-tile-name">
                      <em>{String(idx + 1).padStart(2, "0")}</em>
                      {repoName}
                    </span>
                    <span className="dome-tile-stars">★ {fmtStars(entry.item.stars)}</span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>

        {/* 四周纯白/深黑柔化雾边 */}
        <div className="dome-vignette" aria-hidden="true" />

        {/* 底部悬浮精密遥测 HUD 胶囊 */}
        <div className="dome-bottom-hud">
          {hoveredEntry ? (
            <>
              <code className="dome-hud-tag">
                {hoveredEntry.trust.id === "verified" ? "VERIFIED" : "OFFICIAL"}
              </code>
              <span className="dome-hud-title">{hoveredEntry.title}</span>
              <span className="dome-hud-hint">{zh ? "点击全屏放大 ↗" : "Click to inspect ↗"}</span>
            </>
          ) : (
            <>
              <code className="dome-hud-tag">3D DOME</code>
              <span className="dome-hud-title">
                {zh
                  ? `按住拖拽 360° 旋转穹顶 · 悬停即停 · 点击任意成果全屏检视`
                  : `Drag 360° to orbit · Hover to pause · Click any tile to inspect`}
              </span>
            </>
          )}
          {pageCount > 1 && (
            <button
              type="button"
              className="dome-batch-btn"
              onClick={(e) => {
                e.stopPropagation();
                onNextBatch();
              }}
            >
              {zh
                ? `换一批 (${pageIndex + 1}/${pageCount} · 共 ${totalFiltered} 款)`
                : `Next batch (${pageIndex + 1}/${pageCount})`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// 光学暗房检视台（白昼/暗房切换 + 100%/150%/210% 缩放 + 胶片快切条 + 一键复制口令）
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
  const [daylight, setDaylight] = useState(false);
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
  const captionText =
    (entry.isOfficial && entry.detail?.official?.caption?.[zh ? 0 : 1]) ||
    entry.detail?.summary?.[zh ? 0 : 1] ||
    (zh ? entry.item.curated_use_zh : entry.item.description) ||
    entry.title;

  return (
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
        className={`cinema-lightbox-shell is-optical${daylight ? " is-daylight" : ""}`}
        data-testid="drawer-visual-preview"
      >
        <div className="cinema-lightbox-stage">
          <div className="optical-lb-topbar">
            <span className="optical-lb-code">
              FIG.{String(activeIndex + 1).padStart(3, "0")} / {entries.length} · {entry.item.repo}
            </span>
            <div className="optical-lb-controls">
              {[1, 1.5, 2.1].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`optical-lb-chip${zoomScale === s ? " is-active" : ""}`}
                  onClick={() => setZoomScale(s)}
                >
                  {Math.round(s * 100)}%
                </button>
              ))}
              <button
                type="button"
                className="optical-lb-chip"
                onClick={() => setDaylight((v) => !v)}
              >
                {daylight ? (zh ? "☾ 暗房" : "☾ Dark") : (zh ? "☀ 白昼" : "☀ Light")}
              </button>
            </div>
          </div>

          <div className="cinema-stage-canvas">
            <button
              type="button"
              className="cinema-arrow is-prev"
              aria-label={zh ? "上一张" : "Previous"}
              onClick={() => onChangeIndex((activeIndex - 1 + entries.length) % entries.length)}
            >
              ‹
            </button>
            <div
              className={`cinema-img-frame${zoomScale > 1 ? " is-zoomed" : ""}`}
              onClick={() => setZoomScale((s) => (s === 1 ? 1.65 : 1))}
              title={zh ? "点击切换放大" : "Click to toggle zoom"}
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
              className="cinema-arrow is-next"
              aria-label={zh ? "下一张" : "Next"}
              onClick={() => onChangeIndex((activeIndex + 1) % entries.length)}
            >
              ›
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
      aria-labelledby="showcase-heading"
    >
      {/* 极薄精密仪器感抬头 */}
      <header className="dome-hud-header">
        <div>
          <div className="dome-telemetry">
            <span className="dome-live-dot" aria-hidden="true" />
            <span>RESEARCH DOME ARCHIVE · {allEntries.length} VERIFIED OUTPUTS · 360° INTERACTIVE</span>
          </div>
          <h2 id="showcase-heading">
            {zh ? `科研成果穹顶 · ${allEntries.length} 款真实产出` : `Research Dome · ${allEntries.length} Real Outputs`}
          </h2>
        </div>

        <div className="dome-mode-controls">
          {viewMode === "dome" && (
            <button
              type="button"
              className={`dome-ctrl-pill${autoRotate ? " is-active" : ""}`}
              aria-pressed={autoRotate}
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
              {zh ? "3D 球形穹顶" : "3D Dome"}
            </button>
            <button
              type="button"
              className={`dome-switch-btn${viewMode === "grid" ? " is-active" : ""}`}
              onClick={() => setViewMode("grid")}
            >
              {zh ? "平铺画廊" : "Grid"}
            </button>
          </div>
          <button
            type="button"
            className="agent-guides-back-btn"
            onClick={() => onOpenCatalog({ casesOnly: true })}
          >
            {zh ? `全部 ${allEntries.length} 款 ↗` : `All ${allEntries.length} ↗`}
          </button>
        </div>
      </header>

      {/* 极净悬浮筛选控制条 */}
      <div className="showcase-toolbar dome-toolbar">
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
                <span className="workflow-pill-label">
                  {zh ? cat.zh : cat.en}
                  <em className="showcase-pill-count">{count}</em>
                </span>
              </button>
            );
          })}
        </div>

        <div className="showcase-subfilters">
          <div className="showcase-trust-pills" role="group" aria-label={zh ? "案例来源" : "Source"}>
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
                  setDomePage(0);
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
                setDomePage(0);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={zh ? "搜图表、论文、PPT 或仓库名…" : "Filter figures, papers, PPT…"}
              aria-label={zh ? "筛选成果墙" : "Filter showcase"}
            />
          </label>
        </div>
      </div>

      {/* 主展示区：默认 3D 球形穹顶 / 可切换平铺画廊 */}
      {filtered.length === 0 ? (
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
                        {entry.title}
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
