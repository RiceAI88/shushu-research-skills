import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./ShowcasePage.css";
import { tabKeys } from "./tabKeys";
import { trackEvent } from "../analytics";
import {
  outputCase,
  casePreviewUrl,
  caseTrustInfo,
  thumbnailUrls,
} from "../outputCases";
import { outputCaseDetail } from "../outputCaseDetails";
import { useFeedback } from "./FeedbackProvider";
import { copyText } from "../clipboard";

function buildClientInstallPrompt(item, zh) {
  const url = item?.url || `https://github.com/${item?.repo}`;
  return zh
    ? `请先阅读 GitHub 仓库 ${item.repo} 的官方文档（${url}），告诉我本地需要准备哪些依赖环境，然后按官方步骤帮我安装配置好这个科研 Skill。装好后请确认它已生效，并带我完成第一个任务。`
    : `Please read the official documentation for ${item.repo} (${url}), tell me what local dependencies are required, and install/configure this research Skill following the official steps. Once installed, verify it is active and show me a quick test.`;
}

const SHOWCASE_CATEGORIES = [
  { id: "all", zh: "全部", en: "All" },
  { id: "figure", zh: "科研配图", en: "Figures" },
  { id: "writing", zh: "论文写作", en: "Writing" },
  { id: "literature", zh: "文献精读", en: "Reading" },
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

// 轻量物理滑块测量 Hook：自动跟踪当前激活项位置与宽高，实现 0 抖动丝滑滑动过渡
function useSlidingPill(activeKey, depsKey = "") {
  const containerRef = useRef(null);
  const itemRefs = useRef(new Map());
  const [pill, setPill] = useState({ x: 0, y: 0, w: 0, h: 0, ready: false });

  const register = useCallback(
    (key) => (el) => {
      if (el) itemRefs.current.set(key, el);
      else itemRefs.current.delete(key);
    },
    [],
  );

  const measure = useCallback(() => {
    const el = itemRefs.current.get(activeKey);
    const box = containerRef.current;
    if (!el || !box) return;
    setPill((prev) => {
      const next = {
        x: el.offsetLeft,
        y: el.offsetTop,
        w: el.offsetWidth,
        h: el.offsetHeight,
        ready: true,
      };
      if (prev.ready && prev.x === next.x && prev.y === next.y && prev.w === next.w && prev.h === next.h) {
        return prev;
      }
      return next;
    });
  }, [activeKey]);

  useLayoutEffect(() => {
    measure();
  }, [measure, depsKey]);

  useEffect(() => {
    const box = containerRef.current;
    if (!box) return;
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(onResize);
      ro.observe(box);
    }
    return () => {
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
    };
  }, [measure]);

  const thumbStyle = pill.ready
    ? {
        width: `${pill.w}px`,
        height: `${pill.h}px`,
        transform: `translate3d(${pill.x}px, ${pill.y}px, 0)`,
        opacity: 1,
      }
    : { opacity: 0 };

  return { containerRef, register, thumbStyle };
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
  const candidates = thumbnailUrls(src);
  const [mirrorIdx, setMirrorIdx] = useState(0);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    setMirrorIdx(0);
  }, [src]);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) setStatus("loaded");
    else setStatus("loading");
  }, [src, mirrorIdx]);

  const activeSrc = candidates[mirrorIdx] || src;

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
        src={activeSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`showcase-thumb-img${status === "loaded" ? " is-loaded" : ""}`}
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

// 视觉策展排序权重：优先把高辨识度的科研图表/架构图/三线表/PPT/鼠鼠实测排在首屏第一批，
// 将黑底 CLI 终端截图或纯命令行工具自然沉到后几批，提升第一眼科研美学质感
function visualCuratedScore(entry) {
  const repo = String(entry.item.repo || "").toLowerCase();
  const blob = entry.searchBlob || "";
  const stars = Number(entry.item.stars || 0);
  let score = Math.log10(Math.max(10, stars)) * 18;

  // 鼠鼠实测多为高清科研表格、论文图表、PPT 幻灯片与润色对比，优先前置
  if (!entry.isOfficial) score += 46;

  // 强视觉科研产物加权（图表/架构/论文/PPT/三线表/医学/生信可视化）
  if (entry.catId === "figure") score += 24;
  else if (entry.catId === "slides") score += 20;
  else if (entry.catId === "data") score += 16;
  else if (entry.catId === "literature") score += 14;
  else if (entry.catId === "writing") score += 12;

  // 纯终端 / CLI / 通用编程壳 / 代理框架等黑底窗口截图降权沉底
  if (
    /(claude-code|codex-cli|agent-brain|gbrain|openclaw|harness|terminal|cli-tool|mcp-server|paper-search-mcp|zotero-mcp|awesome-)/.test(
      repo,
    ) ||
    /(终端|命令行|cli 界面|terminal screenshot|command line)/.test(blob)
  ) {
    score -= 58;
  }

  // 知名高颜值科研视觉标杆定向置顶
  if (
    /(figures4papers|paperbanana|nature-skills|academic-research-skills|codex-ppt-skill|paper2poster|vivid-illustration|docx-skill-4-cn-paper|auto-empirical|academic-humanizer|easyread|mathmodelagent)/.test(
      repo,
    )
  ) {
    score += 36;
  }
  return score;
}

// ============================================================================
// 升级版 3D 球形穹顶（30卡高密度球面 + 实时连续景深衰减 + 正中焦点呼吸联动）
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
  const tileElsRef = useRef([]);
  const lastCenterIdxRef = useRef(0);
  const [hoveredEntry, setHoveredEntry] = useState(null);
  const [centerIdx, setCenterIdx] = useState(0);

  const phys = useRef({
    rotX: -2,
    rotY: 0,
    velX: 0,
    velY: 0,
    dragging: false,
    hovered: false,
    lastX: 0,
    lastY: 0,
    dragDist: 0,
    resumeAt: 0,
    radius: 565,
  });

  // 紧凑交错 3 纬圈排布（倾角收敛至 ±18.5°，确保 3 圈完整悬浮、绝不上下腰斩或撞底舱）
  const tiles = useMemo(() => {
    const count = entries.length;
    if (count === 0) return [];
    const latBands = count <= 10 ? [0] : count <= 20 ? [0, -17] : [0, -18.5, 18.5];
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

  const [ready, setReady] = useState(new Set());
  const requested = useRef(new Set());
  const tilesRef = useRef(tiles);
  tilesRef.current = tiles;

  useEffect(() => {
    lastCenterIdxRef.current = 0;
    setCenterIdx(0);
    setHoveredEntry(null);
  }, [entries]);

  useEffect(() => {
    const updateRadius = () => {
      const w = sceneRef.current?.clientWidth || window.innerWidth;
      phys.current.radius = w < 640 ? 310 : w < 1024 ? 455 : 565;
    };
    updateRadius();
    window.addEventListener("resize", updateRadius);
    return () => window.removeEventListener("resize", updateRadius);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const DEG = Math.PI / 180;

    const tick = () => {
      const p = phys.current;
      const now = performance.now();
      const canSpin =
        autoRotate &&
        !p.dragging &&
        !p.hovered &&
        now >= p.resumeAt;

      if (!p.dragging) {
        if (canSpin) {
          p.velY += (0.058 - p.velY) * 0.04;
          p.velX *= 0.9;
        } else {
          p.velY *= 0.94;
          p.velX *= 0.92;
          if (Math.abs(p.velY) < 0.002) p.velY = 0;
          if (Math.abs(p.velX) < 0.002) p.velX = 0;
        }
        p.rotY += p.velY;
        p.rotX = Math.max(-22, Math.min(22, p.rotX + p.velX));
      }

      if (sphereRef.current) {
        const zPull = p.radius < 400 ? -125 : p.radius < 500 ? -160 : -190;
        const yLift = p.radius < 400 ? -12 : -22;
        sphereRef.current.style.transform = `translate3d(0, ${yLift}px, ${zPull}px) rotateX(${p.rotX.toFixed(2)}deg) rotateY(${p.rotY.toFixed(2)}deg)`;
      }

      // 实时计算每张卡片朝向观察者的球面法线夹角，驱动连续 3D 景深衰减 + 识别正中央 C 位焦点卡
      const list = tilesRef.current;
      const els = tileElsRef.current;
      const rx = p.rotX * DEG;
      const ry = p.rotY * DEG;
      const cosRx = Math.cos(rx);
      const sinRx = Math.sin(rx);
      let bestIdx = 0;
      let bestDot = -2;
      let added = false;

      for (let i = 0; i < list.length; i++) {
        const t = list[i];
        const el = els[i];
        if (!el) continue;
        const lonRad = t.lon * DEG + ry;
        const latRad = t.lat * DEG;
        const cosLat = Math.cos(latRad);
        const sinLat = Math.sin(latRad);
        // 卡片法线经 rotateY(lon+rotY) 再经 rotateX(rotX) 后的 Z 分量（1=正对用户，0=侧切，-1=背面）
        const zAfterY = cosLat * Math.cos(lonRad);
        const yAfterY = -sinLat;
        const zView = zAfterY * cosRx - yAfterY * sinRx;

        // Start loading just before a tile rotates into view.
        if (zView > -0.16 && !requested.current.has(t.entry.imageUrl)) {
          requested.current.add(t.entry.imageUrl);
          added = true;
        }
        if (zView > bestDot) {
          bestDot = zView;
          bestIdx = i;
        }

        // 正面 1.0，两侧平滑衰减至 0.14，背面彻底隐藏防穿透干扰
        let depthOpacity = 0;
        if (zView > 0.04) {
          const tNorm = Math.min(1, Math.max(0, (zView - 0.04) / 0.92));
          depthOpacity = 0.14 + Math.pow(tNorm, 1.35) * 0.86;
        }
        el.style.opacity = depthOpacity.toFixed(3);
        el.style.pointerEvents = zView > 0.22 ? "auto" : "none";
      }

      if (added) setReady(new Set(requested.current));
      if (bestIdx !== lastCenterIdxRef.current) {
        lastCenterIdxRef.current = bestIdx;
        setCenterIdx(bestIdx);
      }

      rafId = requestAnimationFrame(tick);
    };

    if (!pausedByModal) rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoRotate, pausedByModal]);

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
          {tiles.map(({ entry, lon, lat, idx }) => {
            const repoName = entry.item.repo.split("/")[1] || entry.item.repo;
            const isCenterFocus = !hoveredEntry && idx === centerIdx;
            return (
              <article
                key={entry.item.repo}
                ref={(el) => {
                  tileElsRef.current[idx] = el;
                }}
                className={`dome-tile${isCenterFocus ? " is-center-focus" : ""}`}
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
                    {ready.has(entry.imageUrl) && <ShowcaseThumb src={entry.imageUrl} alt={entry.title} zh={zh} />}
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

        {/* 底部纯白磨砂悬浮胶囊：自动联动正中央 C 位焦点卡（鼠标悬停时优先显示悬停卡） */}
        <div className="dome-bottom-hud is-light-glass" onPointerDown={(e) => e.stopPropagation()}>
          <div className="dome-hud-left">
            <span className="dome-hud-dot" aria-hidden="true" />
            {(() => {
              const activeHudEntry = hoveredEntry || tiles[centerIdx]?.entry || null;
              if (activeHudEntry) {
                return (
                  <span className="dome-hud-title">
                    <strong>{activeHudEntry.item.repo.split("/")[1]}</strong>
                    <em>{activeHudEntry.displayTitle}</em>
                  </span>
                );
              }
              return (
                <span className="dome-hud-title">
                  {zh ? "拖动可旋转视图 · 点击卡片查看大图" : "Drag 360° to orbit · Click any output to inspect"}
                </span>
              );
            })()}
          </div>

          <div className="dome-hud-right">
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
  const [darkroom, setDarkroom] = useState(
    () => typeof document !== "undefined" && document.documentElement.dataset.theme === "dark",
  );
  const [phase, setPhase] = useState("entering"); // entering | open | closing
  const closeTimerRef = useRef(null);
  const railRef = useRef(null);
  const dialogRef = useRef(null);
  const viewportRef = useRef(null);
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const zoomSlider = useSlidingPill(String(zoomScale), `${activeIndex}`);
  const entry = entries[activeIndex];

  useEffect(() => {
    const raf = requestAnimationFrame(() => setPhase("open"));
    return () => {
      cancelAnimationFrame(raf);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const requestClose = useCallback(() => {
    if (phase === "closing") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onClose();
    setPhase("closing");
    closeTimerRef.current = setTimeout(() => {
      onClose();
    }, 200);
  }, [phase, onClose]);

  useEffect(() => {
    setZoomScale(1);
    dialogRef.current.querySelector(".gm-info-col").scrollTop = 0;
  }, [activeIndex]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") onChangeIndex((activeIndex + 1) % entries.length);
      else if (e.key === "ArrowLeft") onChangeIndex((activeIndex - 1 + entries.length) % entries.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, entries.length, onChangeIndex]);

  useEffect(() => {
    const el = railRef.current?.children?.[activeIndex];
    el?.scrollIntoView?.({ behavior: "instant", inline: "center", block: "nearest" });
  }, [activeIndex]);

  useLayoutEffect(() => {
    const view = viewportRef.current;
    view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
    view.scrollTop = (view.scrollHeight - view.clientHeight) / 2;
  }, [zoomScale]);

  if (!entry) return null;
  const isCopied = copiedRepo === entry.item.repo;
  const sourceUrl =
    entry.detail?.official?.sourceUrl || entry.item.url || `https://github.com/${entry.item.repo}`;
  const conciseDesc =
    (zh ? entry.item.curated_use_zh : entry.item.description) ||
    entry.detail?.summary?.[zh ? 0 : 1] ||
    entry.title;

  const modalNode = (
    <dialog
      ref={dialogRef}
      data-ss={darkroom ? "dark" : "light"}
      onCancel={(event) => { event.preventDefault(); requestClose(); }}
      className={`cinema-lightbox-backdrop is-${phase}`}
      data-testid="cinema-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={entry.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        className={`gallery-modal-shell is-${phase}${darkroom ? " is-darkroom" : ""}`}
        data-testid="drawer-visual-preview"
      >
        {/* 左侧 70%：极净超大高清展台 */}
        <div className="gm-stage-col">
          <div className="gm-topbar">
            <span className="gm-counter" aria-live="polite">
              {String(activeIndex + 1).padStart(2, "0")} / {String(entries.length).padStart(2, "0")}
            </span>
            <div className="gm-tools">
              <div ref={zoomSlider.containerRef} className="gm-zoom-group has-sliding-pill">
                <span className="sliding-pill-thumb is-white-thumb" style={zoomSlider.thumbStyle} aria-hidden="true" />
                {[1, 1.5, 2.2].map((s) => (
                  <button
                    key={s}
                    ref={zoomSlider.register(String(s))}
                    type="button"
                    className={`gm-tool-btn${zoomScale === s ? " is-active" : ""}`}
                    aria-pressed={zoomScale === s}
                    onClick={() => setZoomScale(s)}
                  >
                    {Math.round(s * 100)}%
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="gm-tool-btn"
                aria-pressed={darkroom}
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
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 3 5 8l5 5" />
              </svg>
            </button>
            <div
              ref={viewportRef}
              className={`gm-img-wrap${zoomScale > 1 ? " is-zoomed" : ""}`}
              onClick={() => setZoomScale((s) => (s === 1 ? 1.5 : 1))}
            >
              <img
                src={entry.imageUrl}
                alt={entry.title}
                decoding="async"
                key={entry.imageUrl}
                onError={e => {
                  const thumb = thumbnailUrls(entry.imageUrl)[0];
                  if (e.currentTarget.getAttribute("src") !== thumb) e.currentTarget.src = thumb;
                }}
                style={{ width: `${zoomScale * 100}%`, height: `${zoomScale * 100}%` }}
              />
            </div>
            <button
              type="button"
              className="gm-nav-arrow is-next"
              aria-label={zh ? "下一张" : "Next"}
              onClick={() => onChangeIndex((activeIndex + 1) % entries.length)}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 3l5 5-5 5" />
              </svg>
            </button>
          </div>

          <div className="gm-filmstrip" ref={railRef} aria-label={zh ? "同系列成果切换" : "Output filmstrip"}>
            {entries.map((itemEntry, idx) => (
              <button
                key={itemEntry.item.repo}
                type="button"
                className={`gm-film-item${idx === activeIndex ? " is-active" : ""}`}
                onClick={() => onChangeIndex(idx)}
                aria-current={idx === activeIndex ? "true" : undefined}
                tabIndex={idx === activeIndex ? 0 : -1}
                aria-label={itemEntry.displayTitle}
                title={itemEntry.displayTitle}
              >
                <img src={thumbnailUrls(itemEntry.imageUrl)[0]} alt="" loading="lazy" />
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
              onClick={requestClose}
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
                <span>{zh ? "GitHub Stars" : "GitHub Stars"}</span>
                <strong>★ {fmtStars(entry.item.stars)}</strong>
              </div>
              <div className="gm-meta-row">
                <span>{zh ? "案例分类" : "Category"}</span>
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
                ? (zh ? "已复制 ✓" : "Copied ✓")
                : (zh ? "复制安装指令" : "Copy install prompt")}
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
              {zh ? "查看使用指南 ↗" : "Open guide ↗"}
            </button>
            <a className="gm-source-link" href={sourceUrl} target="_blank" rel="noreferrer">
              {entry.isOfficial && entry.detail?.official?.sourceUrl
                ? (zh ? "查看官方原图出处 ↗" : "View image source ↗")
                : (zh ? "查看项目仓库 ↗" : "View repository ↗")}
            </a>
          </div>
        </aside>
      </div>
    </dialog>
  );

  return typeof document !== "undefined" ? createPortal(modalNode, document.body) : modalNode;
}

const PAGE_SIZE = 30;

export default function ShowcasePage({
  items,
  lang = "zh",
  onOpenRepo,
  onOpenCatalog,
}) {
  const zh = lang === "zh";
  const message = useFeedback();
  const [activeCat, setActiveCat] = useState("all");
  const [trustFilter, setTrustFilter] = useState("all");
  const [viewMode, setViewMode] = useState(() => window.matchMedia("(max-width: 760px)").matches ? "grid" : "dome");
  const [autoRotate, setAutoRotate] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [domePage, setDomePage] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [copiedRepo, setCopiedRepo] = useState("");
  const catSlider = useSlidingPill(activeCat, `${lang}-${items.length}-${trustFilter}-${keyword}`);
  const trustSlider = useSlidingPill(trustFilter, zh ? "zh" : "en");
  const modeSlider = useSlidingPill(viewMode, zh ? "zh" : "en");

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

      const catId = classifyShowcase(item, sample, detail);
      const category = SHOWCASE_CATEGORIES.find(cat => cat.id === catId);
      const labelPair = isOfficial && category ? [category.zh, category.en] : detail.label || sample.label;
      const titlePair = isOfficial && detail.official?.title
        ? detail.official.title
        : sample.title || [item.curated_use_zh || item.repo, item.description || item.repo];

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
        searchBlob: `${item.repo} ${item.curated_use_zh || ""} ${item.description || ""} ${titlePair[0]} ${titlePair[1]} ${labelPair.join(" ")}`.toLowerCase(),
      });
    }
    return list.sort((a, b) => visualCuratedScore(b) - visualCuratedScore(a));
  }, [items, zh]);

  const matching = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return allEntries.filter(entry =>
      (trustFilter === "all" || entry.trust.id === trustFilter) &&
      (!q || entry.searchBlob.includes(q))
    );
  }, [allEntries, trustFilter, keyword]);

  const categoryCounts = useMemo(() => {
    const counts = { all: matching.length };
    for (const entry of matching) counts[entry.catId] = (counts[entry.catId] || 0) + 1;
    return counts;
  }, [matching]);

  const filtered = useMemo(() => activeCat === "all" ? matching :
    matching.filter(entry => entry.catId === activeCat), [matching, activeCat]);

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
      const payload = {repo:item.repo, method:"showcase"};
      trackEvent("install_copy_attempt", payload);
      try {
        await copyText(prompt);
        setCopiedRepo(item.repo);
        trackEvent("copy_showcase_install", { repo: item.repo });
        setTimeout(() => {
          setCopiedRepo((prev) => (prev === item.repo ? "" : prev));
        }, 2200);
      } catch {
        setCopiedRepo("");
        trackEvent("install_copy_failed", payload);
        message.error(zh ? "复制失败，请检查剪贴板权限" : "Could not copy. Check clipboard permissions.");
      }
    },
    [zh, message],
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
    if (id !== "all") setViewMode("grid");
    setDomePage(0);
    setVisibleCount(PAGE_SIZE);
    trackEvent("filter_showcase_category", { category: id });
  };

  return (
    <section
      lang={lang}
      className="showcase-page showcase-dome-page"
      data-testid="showcase-page"
      aria-label={zh ? "科研成果墙" : "Research Showcase"}
    >
      {/* 极简一行展厅导语：一眼看懂本页定位，不挤压下方 3D 穹顶主舞台 */}
      <header className="dome-page-intro">
        <h1 className="dome-page-title">{zh ? "科研案例" : "Research Cases"}</h1>
        <p className="dome-page-sub">
          {zh
            ? `共 ${allEntries.length} 项 · 论文配图、数据分析与学术汇报`
            : `${allEntries.length} outputs · Figures, analyses and slides`}
        </p>
        <div
          ref={trustSlider.containerRef}
          className="dome-hud-source has-sliding-pill"
          role="group"
          aria-label={zh ? "案例来源" : "Source"}
        >
          <span className="sliding-pill-thumb is-white-thumb" style={trustSlider.thumbStyle} aria-hidden="true" />
          {[
            { id: "all", zh: "全部来源", en: "All sources" },
            { id: "official", zh: "官方", en: "Official" },
            { id: "verified", zh: "实测", en: "Verified" },
          ].map((opt) => (
            <button
              key={opt.id}
              ref={trustSlider.register(opt.id)}
              type="button"
              className={`dome-hud-seg${trustFilter === opt.id ? " is-active" : ""}`}
              aria-pressed={trustFilter === opt.id}
              onClick={() => {
                setTrustFilter(opt.id);
                setDomePage(0);
                setVisibleCount(PAGE_SIZE);
              }}
            >
              {zh ? opt.zh : opt.en}
            </button>
          ))}
        </div>
      </header>

      {/* 极净单行悬浮控制栏：全部采用丝滑物理滑块切换 */}
      <div className="dome-minimal-bar">
        <div
          ref={catSlider.containerRef}
          className="dome-cat-tabs has-sliding-pill"
          role="tablist"
          onKeyDown={tabKeys}
          aria-label={zh ? "成果类型筛选" : "Filter by output type"}
        >
          <span className="sliding-pill-thumb is-ink-thumb" style={catSlider.thumbStyle} aria-hidden="true" />
          {SHOWCASE_CATEGORIES.map((cat) => {
            const isActive = activeCat === cat.id;
            const count = categoryCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                ref={catSlider.register(cat.id)}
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
                if (e.target.value.trim()) setViewMode("grid");
                setDomePage(0);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={zh ? "搜索案例或仓库名…" : "Filter…"}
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
              {autoRotate ? (
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                  <line x1="5.5" y1="3.5" x2="5.5" y2="12.5" />
                  <line x1="10.5" y1="3.5" x2="10.5" y2="12.5" />
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="5,3.5 12.5,8 5,12.5" />
                </svg>
              )}
              <span>{autoRotate ? (zh ? "暂停自转" : "Pause") : (zh ? "开启自转" : "Orbit")}</span>
            </button>
          )}

          <div
            ref={modeSlider.containerRef}
            className="dome-mode-switch has-sliding-pill"
            role="group"
            aria-label={zh ? "切换展示形态" : "Switch layout"}
          >
            <span className="sliding-pill-thumb is-white-thumb" style={modeSlider.thumbStyle} aria-hidden="true" />
            <button
              aria-pressed={viewMode === "dome"}
              ref={modeSlider.register("dome")}
              type="button"
              className={`dome-switch-btn${viewMode === "dome" ? " is-active" : ""}`}
              onClick={() => setViewMode("dome")}
            >
              {zh ? "球面" : "Dome"}
            </button>
            <button
              aria-pressed={viewMode === "grid"}
              ref={modeSlider.register("grid")}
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
                      <h3 className="showcase-card-title" title={entry.displayTitle} onClick={() => openLightboxFor(entry)}>
                        {entry.displayTitle}
                      </h3>
                      <span className={`case-trust-inline is-${entry.trust.id}`}>
                        <i className="case-trust-dot" aria-hidden="true" />
                        {entry.trust.label}
                      </span>
                    </div>
                    <div className="showcase-card-meta">
                      <span className="showcase-repo-tag" title={entry.item.repo}>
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
                        {isCopied ? (zh ? "已复制 ✓" : "Copied ✓") : (zh ? "复制安装命令" : "Copy")}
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

      {filtered[lightboxIdx] && (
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
