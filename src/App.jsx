import "./components/CatalogToolbar.css";
import "./components/SiteNav.css";
import "./components/FeedbackAndModals.css";
import { useToolbox } from "./useToolbox";
import { OverlaySkeleton } from "./components/OverlaySkeleton";
import { growthState } from "./projectFacts";
import { ScopeControl } from "./components/ScopeControl";
import { ActionPopover } from "./components/ActionPopover";
import { ScopeSwitch } from "./components/ScopeSwitch";
import { SortDropdown } from "./components/SortDropdown";
import { AgentDropdown } from "./components/AgentDropdown";
import { SlidingTaskList } from "./components/SlidingTaskList";
import { SlidingPillTrack } from "./components/SlidingPillTrack";
import { Reveal, useSectionMotion, useSiteReducedMotion } from "./components/SiteMotion";
import { DiscoveryHero } from "./components/FeaturedSpotlight";
import { SponsorSection } from "./components/SponsorCard";
import { studioPreview } from "./palette";
import { AmbientParticles } from "./components/AmbientParticles";
import { loadSubskillsCatalog } from "./subskillsLoader";
import { BackToTop } from "./components/BackToTop";
import { trackEvent } from "./analytics";
import { SearchBox } from "./components/SearchBox";
import { Panel } from "./components/Panel";
import React, {
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Button,
  ConfigProvider,
  Space,
  Tag,
  Tooltip,
  theme,
} from "antd";
import { zhCN, enUS } from "./antd-locales";
import {
  AppstoreOutlined,
  BarsOutlined,
  BulbOutlined,
  CloseOutlined,
  GithubOutlined,
  StarFilled,
  StarOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import {
  AGENT_PLATFORMS,
  CURATED_PACKS,
  detectAgents,
  filterItems,
  catalogState,
  taskCountsFor,
  recentlyUpdatedCount,
  isNewThisWeek,
  isNewToday,
  beijingDay,
  FONT_FAMILY,
  persistState,
  REPOSITORY_URL,
  RESEARCH_TASKS,
  restoreState,
  serializeState,
} from "./domain";
import { copyText } from "./clipboard";
import { translations } from "./i18n";
import { THEME_TOKENS } from "./tokens";
import { ThemeContext } from "./ThemeContext";
import { enrichItem, editorialPicks } from "./practical";
import { ViewportEditorialPicks } from "./components/ViewportEditorialPicks";
import { UpdateStatus } from "./components/UpdateStatus";
import { DataTransparency } from "./components/DataTransparency";
import { ActiveFilters } from "./components/ActiveFilters";
import { RepositoryViews } from "./components/RepositoryViews";
import { FeedbackProvider, useFeedback } from "./components/FeedbackProvider";
import { DeferredFeature } from "./components/DeferredFeature";
import {
  RepositoryDrawerDialog,
  preloadRepositoryDrawer,
} from "./components/RepositoryDrawerDialog";
import { TASK_SUBFILTERS } from "./discoverData";
const loadDisciplines = () => import("./components/DisciplineSelector");
const DisciplineSelector = lazy(() => loadDisciplines().then(m => ({ default: m.DisciplineSelector })));
const DisciplineContextNotice = lazy(() => loadDisciplines().then(m => ({ default: m.DisciplineContextNotice })));
const DailyArrivals = lazy(() => import("./components/DailyArrivals").then(m => ({ default: m.DailyArrivals })));
const loadDiscover = () => import("./components/DiscoverHome");
const loadWorkflow = () => import("./components/WorkflowPage");
const loadLeaderboard = () => import("./components/LeaderboardPage");
const loadGuides = () => import("./components/AgentGuides");
const loadShop = () => import("./components/ShopPage");
const DiscoverHome = lazy(loadDiscover);
const ShowcasePage = lazy(() => import("./components/ShowcasePage"));
const WorkflowPage = lazy(loadWorkflow);
const LeaderboardPage = lazy(loadLeaderboard);
const ShopPage = lazy(loadShop);
const CommunityDialog = lazy(() => import("./components/CommunityCard"));
const preloadSection = (s) => ({ discover: loadDiscover, workflow: loadWorkflow, leaderboard: loadLeaderboard, guides: loadGuides, shop: loadShop }[s]?.());

const discoverFallback = (
  <div className="discover-v1-skeleton" role="status" aria-busy="true">
    <div className="dsk-hero"><div className="dsk-bar dsk-title" /><div className="dsk-bar dsk-sub" /><div className="dsk-bar dsk-search" /></div>
    <div className="dsk-grid"><div className="dsk-bar dsk-thumb" /><div className="dsk-bar dsk-thumb" /><div className="dsk-bar dsk-thumb" /></div>
  </div>
);
const preloadCommunityQr = () => {
  import("./components/CommunityCard").then((m) => m.preloadCommunityQr?.());
};
const triggerCommunityDialog = () => {
  window.dispatchEvent(new CustomEvent("ars-open-community"));
};

// 轻量分段单选器：保留与 Ant Design Segmented 一致的 ARIA / 类名契约，附带丝滑物理滑块
function Segmented({ "aria-label": ariaLabel, value, options, onChange }) {
  const groupRef = useRef(null);
  const [thumb, setThumb] = useState({ x: 0, w: 0, ready: false });

  useLayoutEffect(() => {
    if (!studioPreview) return undefined;
    const box = groupRef.current;
    if (!box) return undefined;
    const measure = () => {
      const active = box.querySelector(".ant-segmented-item-selected");
      if (!active) return;
      setThumb({ x: active.offsetLeft, w: active.offsetWidth, ready: true });
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(box);
    return () => ro?.disconnect();
  }, [value, options.length]);

  return (
    <div
      className="ant-segmented lite-segmented"
      role="radiogroup"
      aria-label={ariaLabel}
    >
      <div ref={groupRef} className="ant-segmented-group">
        {studioPreview && thumb.ready && (
          <span
            className="lite-segmented-thumb"
            style={{
              width: `${thumb.w}px`,
              transform: `translate3d(${thumb.x}px, 0, 0)`,
            }}
            aria-hidden="true"
          />
        )}
        {options.map((opt) => {
          const checked = value === opt.value;
          return (
            <label
              key={opt.value}
              className={`ant-segmented-item${checked ? " ant-segmented-item-selected" : ""}`}
            >
              <input
                className="ant-segmented-item-input"
                type="radio"
                name={ariaLabel}
                checked={checked}
                onChange={() => onChange(opt.value)}
              />
              <div className="ant-segmented-item-label">
                {opt.icon}
                {opt.label}
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}
const FilterControls = lazy(() => import("./components/FilterControls"));
const ComparisonDialog = lazy(() => import("./components/ComparisonDialog"));
const RecommendSkillModal = lazy(() => import("./components/RecommendSkillModal"));
const ShushuAssistant = lazy(() => import("./components/ShushuAssistant"));
const RoamingMascot = lazy(() => import("./components/RoamingMascot"));
const RechargeNotice = lazy(() =>
  import("./components/RechargeNotice").then((m) => ({
    default: m.RechargeNotice,
  })),
);
const ViewportInsights = lazy(() =>
  import("./components/ViewportInsights").then((m) => ({
    default: m.ViewportInsights,
  })),
);
const AgentGuides = lazy(loadGuides);

const dataset = window.ACADEMIC_SKILLS_RANKINGS || {};
const growth = JSON.parse(document.getElementById("growth-data")?.textContent || "{}");
const currentGrowth = growth.generatedAt === dataset.metadata?.generated_at &&
  Array.isArray(growth.weeks) && growth.weeks.length === dataset.items?.length;
const sourceItems = Array.isArray(dataset.items)
  ? dataset.items.map((raw, index) => {
      const item = enrichItem(raw, undefined, dataset.dict, index);
      return {
        ...item,
        new_this_week: isNewThisWeek(item, dataset.metadata?.generated_at),
        inactive90:
          Number.isFinite(Date.parse(item.last_push_date)) &&
          Date.parse(dataset.metadata?.generated_at) -
            Date.parse(item.last_push_date + "T00:00:00Z") >=
            90 * 86400000,
      };
    })
  : [];
let storage;
try {
  storage = window.localStorage;
  storage.removeItem("ars-recent-queries");
} catch {
  storage = null;
}
const defaults = {
  lang: window.ARS_DEFAULT_LANG || "zh",
  theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  view: "card",
  section: studioPreview ? "discover" : "ranking",
};
const base = import.meta.env.BASE_URL;
const taskLabels = {
  analyze: "taskAnalyze",
  compute: "taskCompute",
  find: "taskFind",
  read: "taskRead",
  write: "taskWrite",
  figures: "taskFigures",
  reproduce: "taskReproduce",
  review: "taskReview",
};
const localFile = (name) => base + name;
const enEntryPath = base + "en/";
const CANONICAL_ROOT = "https://riceai985.cc/";
const landingHash = window.__ARS_INITIAL_HASH || "";
const PalettePreview = import.meta.env.DEV && new URLSearchParams(location.search).get("palette") === "1"
  ? lazy(() => import("./components/PalettePreview"))
  : null;

export default function App() {
  const reducedMotion=useSiteReducedMotion();
  const items = sourceItems;
  const landingActiveRef = useRef(Boolean(landingHash));
  const langSwitchedRef = useRef(false);
  const landingSeed = useMemo(
    () => (landingHash ? restoreState(null, landingHash, defaults, items) : null),
    [items],
  );
  const [state, update] = useState(() =>
    restoreState(storage, location.hash || landingHash, defaults, items),
  );
  const previousSection = useRef(state.section);
  const switchLang = useCallback((nextLang) => {
    langSwitchedRef.current = true;
    update((s) => ({ ...s, lang: nextLang }));
  }, []);
  useEffect(() => {
    persistState(storage, state);
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    const matchesLanding = Boolean(
      landingActiveRef.current &&
        landingSeed &&
        state.lang === "zh" &&
        state.section === landingSeed.section &&
        (state.guide || "") === (landingSeed.guide || "") &&
        state.discipline === landingSeed.discipline &&
        state.task === landingSeed.task &&
        state.repo === landingSeed.repo,
    );
    if (landingActiveRef.current && !matchesLanding) {
      landingActiveRef.current = false;
    }
    document.title =
      matchesLanding && window.__ARS_CUSTOM_TITLE
        ? window.__ARS_CUSTOM_TITLE
        : state.lang === "zh"
          ? "科研鼠鼠 · Skills 导航站｜大学生与研究生科研工具"
          : "Research Hamster · Skills Directory";
    // 中文教程攻略文章页保持干净的独立 SEO URL（/guides/<slug>/），便于用户复制分享与积累外链权重
    const cleanGuideSlug =
      state.lang === "zh" && state.section === "guides" && state.guide
        ? String(state.guide).trim()
        : "";
    let nextPathname = location.pathname;
    if (cleanGuideSlug) {
      nextPathname = `${base}guides/${encodeURIComponent(cleanGuideSlug)}/`;
    } else if (landingSeed && !matchesLanding) {
      nextPathname =
        state.lang === "en" && langSwitchedRef.current ? enEntryPath : base;
    } else if (langSwitchedRef.current) {
      nextPathname = state.lang === "en" ? enEntryPath : base;
    } else if (location.pathname === enEntryPath && state.lang === "zh") {
      nextPathname = base;
    } else if (location.pathname.startsWith(`${base}guides/`)) {
      nextPathname = base;
    }
    if (nextPathname === base && window.ARS_DEFAULT_LANG === "en" && state.lang === "zh") {
      delete window.ARS_DEFAULT_LANG;
    }
    if (nextPathname !== location.pathname) {
      const targetCanonical = cleanGuideSlug
        ? `${CANONICAL_ROOT}guides/${encodeURIComponent(cleanGuideSlug)}/`
        : nextPathname === enEntryPath
          ? `${CANONICAL_ROOT}en/`
          : CANONICAL_ROOT;
      document
        .querySelector('link[rel="canonical"]')
        ?.setAttribute("href", targetCanonical);
      document
        .querySelector('meta[property="og:url"]')
        ?.setAttribute("content", targetCanonical);
    }
    const defaultSec = studioPreview ? "discover" : "ranking";
    const hash = serializeState(state, defaultSec);
    const seedSerialized = matchesLanding
      ? serializeState(restoreState(storage, landingHash, defaults, items), defaultSec)
      : "";
    const nextHash = cleanGuideSlug
      ? ""
      : matchesLanding && !location.hash && hash === seedSerialized
        ? ""
        : hash;
    // 一级页面及文章切换可后退；输入、筛选及抽屉操作只更新当前历史记录。
    const changedSection =
      previousSection.current !== state.section ||
      (cleanGuideSlug && location.pathname !== nextPathname);
    previousSection.current = state.section;
    if (location.pathname !== nextPathname || location.hash !== nextHash)
      window.history[changedSection ? "pushState" : "replaceState"](
        null,
        "",
        nextPathname + location.search + nextHash,
      );
  }, [state, landingSeed]);
  useEffect(() => {
    if (!state.repo) return;
    update((s) => {
      const prev = Array.isArray(s.recent) ? s.recent : [];
      if (prev[0] === state.repo) return s;
      return {
        ...s,
        recent: [state.repo, ...prev.filter((r) => r !== state.repo)].slice(0, 12),
      };
    });
  }, [state.repo]);
  useEffect(() => {
    const change = () => {
      const guideMatch = location.pathname.match(/\/guides\/([A-Za-z0-9_-]+)\/?$/);
      const pathHash = guideMatch
        ? `#section=guides&guide=${encodeURIComponent(guideMatch[1])}`
        : "";
      const fallbackHash = pathHash || (landingActiveRef.current ? landingHash : "");
      const restored = restoreState(storage, location.hash || fallbackHash, defaults, items);
      previousSection.current = restored.section;
      update((previous) => ({
        ...restored,
        favorites: previous.favorites,
        recent: previous.recent,
        compare: previous.compare,
      }));
    };
    addEventListener("hashchange", change);
    addEventListener("popstate", change);
    return () => {
      removeEventListener("hashchange", change);
      removeEventListener("popstate", change);
    };
  }, []);
  const [themes, setThemes] = useState(THEME_TOKENS);
  const tokens = themes[state.theme] || themes.light;
  React.useLayoutEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", tokens.primary);
  }, [state.theme, tokens]);
  return (
    <ConfigProvider
      locale={state.lang === "zh" ? zhCN : enUS}
      theme={{
        algorithm:
          state.theme === "dark" ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          motion: !reducedMotion,
          colorPrimary: tokens.primary,
          colorLink: tokens.link,
          colorLinkHover: tokens.linkHover,
          colorLinkActive: tokens.linkActive,
          fontFamily: FONT_FAMILY,
          colorBgContainer: tokens.bgContainer,
          borderRadius: 12,
          colorText: tokens.text,
          colorTextSecondary: tokens.textSecondary,
          colorBorder: tokens.border,
          colorBgLayout: tokens.bgLayout,
        },
        components: {
          Table: { headerBg: tokens.tableHeaderBg },
        },
      }}
    >
      <ThemeContext.Provider value={tokens}>
        <FeedbackProvider>
          <Dashboard {...{ state, update, switchLang }} />
        </FeedbackProvider>
        {PalettePreview && (
          <React.Suspense fallback={null}>
            <PalettePreview themes={themes} onChange={setThemes} />
          </React.Suspense>
        )}
      </ThemeContext.Provider>
    </ConfigProvider>
  );
}
function Dashboard({ state, update, switchLang }) {
  const [historyData, setHistoryData] = useState(
    () => window.ACADEMIC_SKILLS_HISTORY || null,
  );
  const [compareOpen, setCompareOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const needsHistory =
    state.section === "insights" ||
    state.view === "table" ||
    compareOpen ||
    overviewOpen;
  useEffect(() => {
    const syncHistory = () => {
      if (window.ACADEMIC_SKILLS_HISTORY) {
        setHistoryData(window.ACADEMIC_SKILLS_HISTORY);
      }
    };
    syncHistory();
    window.addEventListener("ars-history-loaded", syncHistory);
    return () => window.removeEventListener("ars-history-loaded", syncHistory);
  }, []);
  useEffect(() => {
    if (!needsHistory || window.ACADEMIC_SKILLS_HISTORY || window.__ARS_HISTORY_LOADING) {
      return;
    }
    const src =
      document.querySelector('meta[name="ars-history-src"]')?.getAttribute("content") ||
      "/data/history.js";
    window.__ARS_HISTORY_LOADING = true;
    const s = document.createElement("script");
    s.async = true;
    s.src = src;
    s.onload = () => {
      window.__ARS_HISTORY_LOADING = false;
      window.dispatchEvent(new Event("ars-history-loaded"));
    };
    s.onerror = () => {
      window.__ARS_HISTORY_LOADING = false;
      window.ACADEMIC_SKILLS_HISTORY = { series: {} };
      window.dispatchEvent(new Event("ars-history-loaded"));
    };
    document.head.appendChild(s);
  }, [needsHistory]);
  const [today, setToday] = useState(() => beijingDay());
  useEffect(() => {
    const sync = () => setToday(beijingDay());
    const timer = setInterval(sync, 60000);
    addEventListener("focus", sync);
    return () => {
      clearInterval(timer);
      removeEventListener("focus", sync);
    };
  }, []);
  const [indexError, setIndexError] = useState(false);
  const [subskillsMap, setSubskillsMap] = useState(null);
  const prepareSearch = useCallback(() => {
    if (!subskillsMap) {
      setIndexError(false);
      loadSubskillsCatalog().then(cat => {
        if (cat.failed) setIndexError(true);
        else setSubskillsMap(cat.repos || {});
      });
    }
  }, [subskillsMap]);
  useEffect(() => {
    if (state.query?.trim()) prepareSearch();
  }, [state.query, prepareSearch]);
  const items = useMemo(
    () =>
      sourceItems.map((item, index) => {
        const week = currentGrowth && growth.weeks[index];
        // Feed deltas can be capped at zero or fall back to one day. Use signed
        // snapshot changes for every seven-day view, even before history loads.
        const net = week && week.reduce((sum, value) => sum + (value ?? 0), 0);
        const subEntry = subskillsMap?.[String(item.repo || "").toLowerCase()];
        const subList = subEntry?.items || null;
        return {
          ...item,
          ...(currentGrowth && { has_7d_baseline: Boolean(week) }),
          ...(week && { weekTrend: week, star_delta_7d: net }),
          new_today: isNewToday(item, today),
          subskills_list: subList,
          subskills_blob: subList
            ? subList.map((s) => `${s.n} ${s.g || ""}`).join(" ")
            : "",
        };
      }),
    [today, subskillsMap],
  );
  const message = useFeedback();
  const [recommendRequested, setRecommendRequested] = useState(false);
  const [recommendOpen, setRecommendOpen] = useState(false);
  const [shopCategory, setShopCategory] = useState("all");
  const openShop = useCallback((platform = "all") => {
    const cat =
      platform === "claude-code" || platform === "claude"
        ? "claude"
        : platform === "gemini" || platform === "antigravity"
          ? "gemini"
          : platform === "codex" || platform === "chatgpt"
            ? "chatgpt"
            : "all";
    setShopCategory(cat);
    setMobileMenuOpen(false);
    update((s) => ({ ...s, repo: null, section: "shop" }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  function toggleFavorite(repo) {
    update(s => ({
      ...s,
      favorites: s.favorites.includes(repo)
        ? s.favorites.filter(r => r !== repo)
        : [...s.favorites, repo],
    }));
  }
  const toolbox = useToolbox(items, state.favorites, state.repo);
  useEffect(() => {
    if (state.repo) trackEvent("skill_detail_open", {repo: state.repo, source: state.section});
  }, [state.repo, state.section]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const discoveryDraft = useRef("");
  const lastOpened = useRef(null);
  useEffect(() => {
    if (state.section === "ranking" && state.repo && state.query && state.repo !== lastOpened.current) trackEvent("search_result_detail", {source:"catalog"});
    lastOpened.current = state.repo;
  }, [state.repo, state.query, state.section]);
  const [contextRows, setContextRows] = useState(null);
  const openInContext = (repo, rows) => {
    setContextRows(rows);
    update(s => ({ ...s, repo }));
  };
  useEffect(() => {
    if (!state.repo) setContextRows(null);
  }, [state.repo]);
  const navRef = useRef(null);
  const langMenuRef = useRef(null);

  useEffect(() => {
    if (!langMenuOpen) return undefined;
    const onOutside = (e) => {
      if (!langMenuRef.current?.contains(e.target)) setLangMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setLangMenuOpen(false);
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [langMenuOpen]);

  // 返回纯净的「发现 Skills」主页，彻底清空二级分类页残留筛选条件
  const backToDiscover = useCallback(() => {
    discoveryDraft.current = "";
    setMobileMenuOpen(false);
    update((s) => ({
      ...catalogState(s),
      section: "discover",
      repo: null,
      guide: "",
    }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [update]);

  // 统一收口跳转至分类搜索页，承接首页搜索、8 大任务、学科直达与排行榜查看全部
  const openCatalog = useCallback(
    (overrides = {}) => {
      setMobileMenuOpen(false);
      update((s) => catalogState(s, overrides));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [update],
  );
  const [botOpen, setBotOpen] = useState(false);
  const [botRequested, setBotRequested] = useState(false);
  const [botInitialQuery, setBotInitialQuery] = useState("");
  const [communityRequested, setCommunityRequested] = useState(false);
  const [sideGiftDismissed, setSideGiftDismissed] = useState(false);
  // 顶栏 5 大主导航「水银滑珠」弹性滑动测量（零额外依赖，严守首屏 JS 体积预算）
  const navTabsRef = useRef(null);
  const [navDot, setNavDot] = useState({ x: 0, ready: false, moving: false });
  const activeNavKey = studioPreview && state.section === "ranking" ? "discover" : state.section;

  useLayoutEffect(() => {
    if (!studioPreview) return undefined;
    const box = navTabsRef.current;
    if (!box) return undefined;
    const measure = (animateStretch = false) => {
      const activeBtn = box.querySelector('[aria-selected="true"]');
      if (!activeBtn) {
        setNavDot((prev) => (prev.ready ? { ...prev, ready: false } : prev));
        return;
      }
      const nextX = activeBtn.offsetLeft + activeBtn.offsetWidth / 2;
      setNavDot((prev) => ({
        x: nextX,
        ready: true,
        moving: animateStretch && prev.ready && Math.abs(prev.x - nextX) > 4,
      }));
    };
    measure(true);
    const stretchTimer = window.setTimeout(() => {
      setNavDot((prev) => (prev.moving ? { ...prev, moving: false } : prev));
    }, 220);
    const onResize = () => measure(false);
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(stretchTimer);
      window.removeEventListener("resize", onResize);
    };
  }, [activeNavKey, state.lang]);
  // 统一打开科研交流群二维码弹窗（顶部公告条与超宽屏侧栏共用）
  const openCommunity = (slot = "top_notice") => {
    preloadCommunityQr();
    trackEvent("open_community_qr", { slot });
    if (communityRequested) {
      triggerCommunityDialog();
    } else {
      setCommunityRequested(true);
    }
  };
  const [petRoam, setPetRoam] = useState(() => {
    try {
      if (window.__ARS_FORCE_ROAM) return true;
      if (storage?.getItem("ars-pet-roam") === "1") return true;
      if (storage?.getItem("ars-pet-roam") === "0") return false;
      // Studio 视觉模式下默认安静停靠右下角，避免漫游遮挡文章封面与商品卡片（用户点「放风」可随时开启）
      if (studioPreview) return false;
      return (
        !navigator.webdriver &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches &&
        window.innerWidth >= 640
      );
    } catch {
      return false;
    }
  });
  const [roamLoaded, setRoamLoaded] = useState(() => Boolean(window.__ARS_FORCE_ROAM));
  useEffect(() => {
    if (!petRoam || roamLoaded) return undefined;
    const timer = setTimeout(() => setRoamLoaded(true), 850);
    return () => clearTimeout(timer);
  }, [petRoam, roamLoaded]);
  const togglePetRoam = () => {
    setRoamLoaded(true);
    setPetRoam((prev) => {
      const next = !prev;
      try {
        storage?.setItem("ars-pet-roam", next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };
  const [drawerRequested, setDrawerRequested] = useState(Boolean(state.repo));
  const [comparisonRequested, setComparisonRequested] = useState(false);
  useEffect(() => {
    if (state.repo) setDrawerRequested(true);
  }, [state.repo]);
  useEffect(() => {
    if (compareOpen) setComparisonRequested(true);
  }, [compareOpen]);
  const pageRef = useRef(null);
  useSectionMotion(pageRef, state.section);
  const filterRef = useRef(null);
  const [filterHeight, setFilterHeight] = useState(0);
  useEffect(() => {
    const element = filterRef.current;
    if (!element) {
      setFilterHeight(0);
      return undefined;
    }
    const measure = () =>
      setFilterHeight(Math.ceil(element.getBoundingClientRect().height));
    measure();
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [state.section]);
  const visible = useMemo(() => filterItems(items, state), [items, state]);
  useEffect(() => {
    if (state.section !== "ranking" || !state.query || !subskillsMap) return;
    const id = setTimeout(() => trackEvent("search_result_count", {
      bucket: !visible.length ? "zero" : visible.length <= 5 ? "1-5" : visible.length <= 30 ? "6-30" : "31+",
    }), 600);
    return () => clearTimeout(id);
  }, [state.section, state.query, visible.length, subskillsMap]);
  const disciplineItems = useMemo(() => filterItems(items, {...state, discipline:'all', major:'all', task:'all'}), [items,state]);
  const scopeItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.repository_kind === "skill" ||
          (state.includeRelated && item.repository_kind === "related"),
      ),
    [items, state.includeRelated],
  );
  const relatedCount = items.filter(
    (item) => item.repository_kind === "related",
  ).length;
  const search = useRef(null);
  const discoverSearch = useRef(null);
  const stickySearch = useRef(null);
  const [stickySearchVisible, setStickySearchVisible] = useState(false);
  const syncStickySearch = useCallback(() => {
    const input = search.current;
    const toolbar = filterRef.current;
    if (
      !input ||
      !toolbar ||
      document.activeElement?.id === "stickySearchInput"
    )
      return;
    const top = input.getBoundingClientRect().top;
    // Enter when the toolbar is pinned; return only after the original input is fully visible.
    setStickySearchVisible((showing) =>
      showing ? top < 8 : toolbar.getBoundingClientRect().top <= 0,
    );
  }, []);
  useEffect(() => {
    syncStickySearch();
    addEventListener("scroll", syncStickySearch, { passive: true });
    addEventListener("resize", syncStickySearch);
    return () => {
      removeEventListener("scroll", syncStickySearch);
      removeEventListener("resize", syncStickySearch);
    };
  }, [syncStickySearch]);

  const t = (key) => translations[state.lang][key] || key;
  const taskOptions = RESEARCH_TASKS.map((task) => ({
    id: task.id,
    label: studioPreview && state.lang === "zh" ? ({find:"文献检索",read:"论文精读",write:"学术写作"}[task.id] || t(taskLabels[task.id])) : t(taskLabels[task.id]),
  }));
  const fmt = (value) =>
    new Intl.NumberFormat(state.lang === "zh" ? "zh-CN" : "en-US").format(
      value || 0,
    );
  const taskCounts = useMemo(
    () => taskCountsFor(items, state),
    [
      items,
      state.query,
      state.agent,
      state.favOnly,
      state.activeOnly, state.casesOnly, state.recentOnly, state.recent,
      state.webReady,
      state.favorites,
      state.newOnly,
      state.todayOnly,
      state.includeRelated,
      state.discipline,
      state.major,
      state.includeCommon,
      state.stage,
      state.pack,
    ],
  );
  const selected =
    contextRows?.find(item => item.repo === state.repo) ||
    visible.find((item) => item.repo === state.repo) ||
    items.find((item) => item.repo === state.repo);
  const platformIds = new Set(items.flatMap(detectAgents));
  const net7 = scopeItems.filter(i=>["value","zero"].includes(growthState(i,historyData,dataset.metadata?.generated_at))).reduce((sum, i) => sum + (i.star_delta_7d || 0), 0);
  const toggleCompare = (repo) => {
    if (!state.compare.includes(repo) && state.compare.length >= 3) {
      message.info(t("compareFull"));
      return;
    }
    update((s) => ({
      ...s,
      compare: s.compare.includes(repo)
        ? s.compare.filter((r) => r !== repo)
        : [...s.compare, repo],
    }));
  };
  useEffect(() => {
    if (!state.compare.length) setCompareOpen(false);
  }, [state.compare]);
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") {
        document
          .querySelectorAll("details.curated-packs-menu[open], details.export-menu[open]")
          .forEach((d) => {
            d.open = false;
          });
      }
      if (e.key === "Escape" && compareOpen) {
        setCompareOpen(false);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        if (!compareOpen && state.section !== "guides" && !state.repo) {
          e.preventDefault();
          (discoverSearch.current || (stickySearchVisible ? stickySearch.current : search.current))?.focus();
        }
        return;
      }
      if (
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        compareOpen ||
        state.section === "guides" ||
        state.repo
      )
        return;
      const target = e.target;
      if (
        target.isContentEditable ||
        target.closest('input,select,textarea,[role="combobox"],.ant-select')
      )
        return;
      if (e.key === "/") {
        e.preventDefault();
        (discoverSearch.current || (stickySearchVisible ? stickySearch.current : search.current))?.focus();
      }
      if (e.key === "t")
        update((s) => ({
          ...s,
          theme: s.theme === "light" ? "dark" : "light",
        }));
      if (e.key === "l")
        switchLang(state.lang === "zh" ? "en" : "zh");
      if (e.key === "v")
        update((s) => ({ ...s, view: s.view === "table" ? "card" : "table" }));
      if (e.key === "f") update((s) => ({ ...s, favOnly: !s.favOnly }));
    };
    const closeAllOpenMenus = () => {
      document
        .querySelectorAll("details.curated-packs-menu[open], details.export-menu[open]")
        .forEach((d) => {
          d.open = false;
        });
    };
    const closeOpenMenusOnOutside = (e) => {
      document
        .querySelectorAll("details.curated-packs-menu[open], details.export-menu[open]")
        .forEach((d) => {
          if (!d.contains(e.target)) d.open = false;
        });
    };
    document.addEventListener("keydown", handler);
    document.addEventListener("pointerdown", closeOpenMenusOnOutside);
    window.addEventListener("hashchange", closeAllOpenMenus);
    return () => {
      document.removeEventListener("keydown", handler);
      document.removeEventListener("pointerdown", closeOpenMenusOnOutside);
      window.removeEventListener("hashchange", closeAllOpenMenus);
    };
  }, [compareOpen, state.section, state.repo, state.lang, switchLang, update, stickySearchVisible]);
  function exportFavorites() {
    const favorites = items
      .filter((i) => state.favorites.includes(i.repo))
      .map((i) => ({
        repo: i.repo,
        stars: i.stars,
        url: i.url,
        category: i.category.en,
      }));
    const url = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            { exported_at: new Date().toISOString(), favorites },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "ars-favorites.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function shareFavoritesPack(onlyUrl = false) {
    const byRepo = new Map(items.map((i) => [i.repo, i]));
    const favItems = state.favorites
      .map((r) => byRepo.get(r))
      .filter(Boolean);
    if (!favItems.length) return;
    trackEvent("share_favorites_pack", {
      count: favItems.length,
      mode: onlyUrl ? "url" : "card",
    });
    try {
      const { buildPackUrl, formatPackShareText } = await import("./shareText");
      const text = onlyUrl
        ? buildPackUrl(
            favItems.map((i) => i.repo),
            { lang: state.lang },
          )
        : formatPackShareText(favItems, { lang: state.lang });
      await copyText(text);
      message.success(
        onlyUrl
          ? state.lang === "zh"
            ? "已复制专属收藏清单链接"
            : "Toolkit share link copied"
          : state.lang === "zh"
            ? "已复制收藏清单安利文案与专属链接，可直接发给同门！"
            : "Toolkit share card & link copied!",
      );
    } catch {
      message.error(t("copyFailed"));
    }
  }
  // 本周看点仅在默认总榜展示；双推广横幅在浏览工具包或宽泛搜索（结果 >= 4）时同样保留
  const showSpotlight =
    state.section === "ranking" &&
    !state.query &&
    !state.pack?.length &&
    !state.todayOnly;
  const showPartners =
    state.section === "ranking" &&
    !state.todayOnly &&
    (!state.query || visible.length >= 4);
  const recentCount = recentlyUpdatedCount(
    scopeItems,
    dataset.metadata?.generated_at,
  );
  const newcomers = scopeItems.filter((item) => item.new_this_week).length;
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onPointerDown = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [state.section, state.repo]);
  const [showGraph, setShowGraph] = useState(false);
  const showAtlas = state.section === "ranking" && currentGrowth && Boolean(growth.atlas);
  return (
    <div
      ref={pageRef}
      data-active-section={state.section}
      className={`prs-page${studioPreview ? " studio" : ""}${showAtlas ? " atlas-page" : ""}${stickySearchVisible ? " sticky-search-active" : ""}`}
    >
      {!studioPreview && <AmbientParticles theme={state.theme} />}
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("main");
          main?.scrollIntoView();
          main?.focus({ preventScroll: true });
        }}
      >
        {t("skipToContent")}
      </a>
      <header className="site-header">
        <Reveal
          as="nav"
          ref={navRef}
          kind="quiet"
          className={`site-nav container${mobileMenuOpen ? " is-mobile-open" : ""}`}
          aria-label="Primary"
        >
          <a
            className="brand"
            href={base}
            onClick={(e) => {
              if (studioPreview && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                e.preventDefault();
                backToDiscover();
              }
            }}
          >
            <span className="brand-mark">
              <img
                src={localFile("assets/hamster-logo.png")}
                alt=""
                width="36"
                height="36"
              />
            </span>
            <span>{state.lang === "zh" ? "科研鼠鼠" : "Research Hamster"}<i> · </i><small>{state.lang === "zh" ? "Skills 导航站" : "Skills Directory"}</small></span>
          </a>
          <button
            type="button"
            className="nav-menu-toggle"
            data-testid="mobile-nav-toggle"
            aria-expanded={mobileMenuOpen}
            aria-controls="site-nav-menu"
            aria-label={
              mobileMenuOpen
                ? state.lang === "zh"
                  ? "收起导航菜单"
                  : "Close navigation menu"
                : state.lang === "zh"
                  ? "展开导航菜单"
                  : "Open navigation menu"
            }
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? (
              <CloseOutlined aria-hidden="true" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M2.5 4.5h13M2.5 9h13M2.5 13.5h13" />
              </svg>
            )}
          </button>
          <div id="site-nav-menu" className="nav-actions">
            <div className="nav-primary-group">
              <div
                ref={navTabsRef}
                className={`page-tabs nav-page-tabs${studioPreview ? " is-four-tabs has-mercury-dot" : ""}`}
                data-section={state.section}
                role="tablist"
                aria-label={t("pageViews")}
              >
                {studioPreview && navDot.ready && (
                  <span
                    className={`nav-mercury-dot${navDot.moving ? " is-stretching" : ""}`}
                    style={{ transform: `translate3d(${navDot.x}px, 0, 0)` }}
                    aria-hidden="true"
                  />
                )}
                {(studioPreview
                  ? ["discover", "showcase", "workflow", "leaderboard", "guides"]
                  : ["ranking", "insights", "guides"]
                ).map((section) => {
                  const isGuides = section === "guides";
                  const order = studioPreview
                    ? ["discover", "showcase", "workflow", "leaderboard", "guides"]
                    : ["ranking", "insights", "guides"];
                  const isCatalogSubpage =
                    studioPreview && section === "discover" && state.section === "ranking";
                  const isSelected = state.section === section || isCatalogSubpage;
                  return (
                    <Button
                      key={section}
                      role="tab"
                      id={`tab-${section}`}
                      data-testid={isGuides ? "nav-agent-guides" : `tab-${section}`}
                      data-subpage={isCatalogSubpage ? "catalog" : undefined}
                      href={isGuides ? localFile("guides/") : undefined}
                      aria-selected={isSelected}
                      aria-controls={`panel-${section}`}
                      tabIndex={isSelected ? 0 : -1}
                      onKeyDown={(event) => {
                        if (
                          ["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                            event.key,
                          )
                        ) {
                          event.preventDefault();
                          const idx = order.indexOf(section);
                          const next =
                            event.key === "Home"
                              ? order[0]
                              : event.key === "End"
                                ? order[order.length - 1]
                                : event.key === "ArrowRight"
                                  ? order[(idx + 1) % order.length]
                                  : order[(idx - 1 + order.length) % order.length];
                          update((s) => ({ ...s, section: next }));
                          document.getElementById(`tab-${next}`)?.focus();
                        }
                      }}
                      onPointerEnter={() => preloadSection(section)}
                      onFocus={() => preloadSection(section)}
                      onClick={(e) => {
                        if (isGuides) {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) {
                            return;
                          }
                          e.preventDefault();
                          trackEvent("open_agent_guides", {
                            from: state.section,
                          });
                        }
                        if (section === "discover") {
                          backToDiscover();
                          return;
                        }
                        setMobileMenuOpen(false);
                        update((s) => ({ ...s, section }));
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      {section === "discover"
                        ? state.lang === "zh"
                          ? "发现 Skills"
                          : "Discover"
                        : section === "showcase"
                          ? state.lang === "zh"
                            ? "科研案例"
                            : "Cases"
                          : section === "workflow"
                            ? state.lang === "zh"
                              ? "科研工作流"
                              : "Workflows"
                            : section === "leaderboard"
                              ? state.lang === "zh"
                                ? "排行榜"
                                : "Leaderboard"
                              : section === "ranking"
                                ? t("tableTitle")
                                : section === "insights"
                                  ? t("insightsTitle")
                                  : state.lang === "zh"
                                    ? studioPreview ? "教程攻略" : "新手指南"
                                    : studioPreview ? "Setup & Fixes" : "Starter Guide"}
                    </Button>
                  );
                })}
              </div>
              <span className="nav-sep-line" aria-hidden="true" />
              <Button
                className="nav-community-entry"
                aria-label={state.lang === "zh" ? "加入各专业科研交流群" : "Join research community"}
                onPointerEnter={preloadCommunityQr}
                onFocus={preloadCommunityQr}
                onTouchStart={preloadCommunityQr}
                onClick={() => {
                  setMobileMenuOpen(false);
                  openCommunity("nav");
                }}
              >
                {state.lang === "zh" ? (
                  <>
                    <span>交流群</span>
                    {studioPreview && <span className="nav-gift-tag">领Prompt</span>}
                  </>
                ) : (
                  "Community"
                )}
              </Button>
              {studioPreview ? (
                <>
                  <Button
                    className="nav-suggest-secondary"
                    href={`${REPOSITORY_URL}/issues/new?template=recommend-repo.yml`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                        e.preventDefault();
                        setMobileMenuOpen(false);
                        setRecommendRequested(true);
                        setRecommendOpen(true);
                      }
                    }}
                  >
                    {state.lang === "zh" ? "推荐 Skill" : "Suggest a Skill"}
                  </Button>
                  <Button
                    className={`nav-shop-primary${state.section === "shop" ? " is-active" : ""}`}
                    data-testid="nav-ai-shop"
                    onPointerEnter={() => preloadSection("shop")}
                    onFocus={() => preloadSection("shop")}
                    onClick={() => {
                      trackEvent("click_recharge", { slot: "nav_shop" });
                      openShop("all");
                    }}
                  >
                    <span className="nav-shop-dot" aria-hidden="true" />
                    <span>{state.lang === "zh" ? "AI商城" : "AI Shop"}</span>
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    className="nav-recharge-entry"
                    href="https://catfk.com/shop/1991"
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      trackEvent("click_recharge", { slot: "nav" });
                    }}
                  >
                    <span>{state.lang === "zh" ? "AI代充" : "AI Top-up"}</span>
                    <span className="nav-recharge-badge" aria-hidden="true">
                      {state.lang === "zh" ? "推荐" : "Pick"}
                    </span>
                  </Button>
                  <Button
                    className="nav-suggest-primary"
                    href={`${REPOSITORY_URL}/issues/new?template=recommend-repo.yml`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                        e.preventDefault();
                        setMobileMenuOpen(false);
                        setRecommendRequested(true);
                        setRecommendOpen(true);
                      }
                    }}
                  >
                    {state.lang === "zh" ? "推荐 Skill" : "Suggest a Skill"}
                  </Button>
                </>
              )}
            </div>
            <span className="nav-sep-line" aria-hidden="true" />
            <div className="nav-utility-group">
              {studioPreview ? (
                <div className="nav-lang-dropdown" ref={langMenuRef}>
                  <button
                    type="button"
                    className={`nav-lang-trigger${langMenuOpen ? " is-open" : ""}`}
                    aria-label="Language"
                    aria-haspopup="menu"
                    aria-expanded={langMenuOpen}
                    onClick={() => setLangMenuOpen((v) => !v)}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M2.5 12h19M12 2.5a14 14 0 0 1 0 19M12 2.5a14 14 0 0 0 0 19" />
                    </svg>
                    <span>{state.lang === "zh" ? "中文" : "EN"}</span>
                    <svg className="nav-lang-caret" width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2.5 4.5L6 8l3.5-3.5" />
                    </svg>
                  </button>
                  {langMenuOpen && (
                    <div className="nav-lang-menu" role="menu" aria-label="Language options">
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={state.lang === "zh"}
                        className={`nav-lang-option${state.lang === "zh" ? " is-active" : ""}`}
                        onClick={() => {
                          setLangMenuOpen(false);
                          switchLang("zh");
                        }}
                      >
                        <span>简体中文</span>
                        {state.lang === "zh" && <span className="nav-lang-check" aria-hidden="true">✓</span>}
                      </button>
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={state.lang === "en"}
                        className={`nav-lang-option${state.lang === "en" ? " is-active" : ""}`}
                        onClick={() => {
                          setLangMenuOpen(false);
                          switchLang("en");
                        }}
                      >
                        <span>English</span>
                        {state.lang === "en" && <span className="nav-lang-check" aria-hidden="true">✓</span>}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Segmented
                  aria-label="Language"
                  value={state.lang}
                  options={[
                    { label: "中文", value: "zh" },
                    { label: "EN", value: "en" },
                  ]}
                  onChange={(lang) => switchLang(lang)}
                />
              )}
              <Tooltip title={state.lang === "zh" ? "切换主题" : "Toggle theme"}>
                <Button
                  aria-label="Toggle theme"
                  data-testid="theme-toggle"
                  icon={<BulbOutlined aria-hidden="true" />}
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      theme: s.theme === "light" ? "dark" : "light",
                    }))
                  }
                />
              </Tooltip>
              <Button
                icon={<GithubOutlined aria-hidden="true" />}
                aria-label="GitHub"
                href={REPOSITORY_URL}
                target="_blank"
                rel="noreferrer"
              />
            </div>
          </div>
        </Reveal>
        <DiscoveryHero
          {...{ items, state, update, t, fmt, showSpotlight }}
          atlas={showAtlas && (!studioPreview || showGraph) ? growth.atlas : null}
          generatedAt={dataset.metadata?.generated_at}
          className={`hero hero-centered container${state.section === "insights" ? " is-insights-compact" : ""}${studioPreview && state.section === "ranking" ? " is-catalog-compact" : ""}`}
          hidden={!["ranking", "insights"].includes(state.section)}
        >
          {(weeklyEntry) => (<>
          {studioPreview && state.section === "ranking" ? (
            <div className="catalog-compact-head">
              <div className="catalog-compact-left">
                <button
                  type="button"
                  className="guides-crumb-back catalog-back-pill"
                  onClick={backToDiscover}
                >
                  {state.lang === "zh" ? "← 返回发现" : "← Discover"}
                </button>
                <div className="catalog-compact-title-wrap">
                  {(() => {
                    const isSkillLanding = Boolean(selected && typeof location !== "undefined" && location.pathname.startsWith("/skills/"));
                    const customTopicH1 =
                      state.lang === "zh" &&
                      typeof window !== "undefined" &&
                      window.__ARS_CUSTOM_H1 &&
                      typeof location !== "undefined" &&
                      (/^\/(?:topics|disciplines)\//.test(location.pathname))
                        ? window.__ARS_CUSTOM_H1
                        : "";
                    const HeadingTag = isSkillLanding ? "h2" : "h1";
                    return (
                      <HeadingTag tabIndex={-1} className="catalog-compact-title">
                        {customTopicH1 ||
                          (state.query.trim() || visible.length !== scopeItems.length
                            ? (state.lang === "zh" ? "搜索结果" : "Search results")
                            : (state.lang === "zh" ? "全部科研 Skills" : "All Research Skills"))}
                      </HeadingTag>
                    );
                  })()}
                  <span className="catalog-compact-stats">
                    {state.query.trim() || visible.length !== scopeItems.length ? (
                      <b>{fmt(visible.length)} {state.lang === "zh" ? "款匹配" : "matches"}</b>
                    ) : state.lang === "zh" ? (
                      <>
                        共 <b>{fmt(scopeItems.length)}</b> 款 · 近 30 天更新 <b>{fmt(recentCount)}</b>
                        {newcomers > 0 && (
                          <>
                            {" "}· 本周 <strong>+{fmt(newcomers)}</strong>
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        <b>{fmt(scopeItems.length)}</b> total · <b>{fmt(recentCount)}</b> active
                      </>
                    )}
                  </span>
                </div>
              </div>
              <div className="catalog-compact-search">
                {indexError && <button type="button" onClick={prepareSearch}>{state.lang === "zh" ? "子技能索引加载失败，重试" : "Retry sub-skill index"}</button>}
                <SearchBox
                  inactive={stickySearchVisible}
                  inputRef={search}
                  state={state}
                  update={update}
                  items={visible}
                  allItems={items}
                  taskOptions={taskOptions}
                  t={t}
                  compact
                />
              </div>
            </div>
          ) : (
          <>
          {studioPreview && state.section === "ranking" && (
            <span className="studio-kicker" aria-hidden="true">RESEARCH SKILLS</span>
          )}
          {state.section === "ranking" && (
            <Reveal as="h1" kind="hero" tabIndex={-1}>
              {state.lang === "zh" ? <>科研<em>Skill</em>导航站</> : <>Research<em>Skill</em>Hub</>}
            </Reveal>
          )}
          {state.section !== "insights" && (
            <div
              className="hero-live-pill"
              data-testid="hero-live-pill"
              aria-label={state.lang === "zh" ? "核心收录指标" : "Key directory metrics"}
            >
            <button
              type="button"
              className="hero-stat-chip"
              title={state.lang === "zh" ? "查看全部收录并重置筛选" : "Show all listed Skills and reset filters"}
              onClick={() =>
                update((s) => ({
                  ...s,
                  section: "ranking",
                  query: "",
                  task: "all",
                  category: "all",
                  agent: "all",
                  favOnly: false,
                  webReady: false,
                  newOnly: false,
                  todayOnly: "",
                  discipline: "all",
                  major: "all",
                  stage: "",
                  pack: [],
                  packTitle: "",
                  sort: "rank",
                }))
              }
            >
              <i className="hero-live-dot" aria-hidden="true" />
              <span>
                {state.lang === "zh" ? (
                  <>
                    已收录 <strong>{fmt(scopeItems.length)}</strong> 款科研 Skills
                  </>
                ) : (
                  <>
                    <strong>{fmt(scopeItems.length)}</strong> Research Skills
                  </>
                )}
              </span>
            </button>
            <span className="hero-pill-sep" aria-hidden="true">·</span>
            <button
              type="button"
              className={`hero-stat-chip${state.sort === "updated" ? " is-active" : ""}`}
              aria-pressed={state.sort === "updated"}
              title={state.lang === "zh" ? "按最近更新排序" : "Sort by most recently updated"}
              onClick={() =>
                update((s) => ({
                  ...s,
                  section: "ranking",
                  sort: s.sort === "updated" ? "rank" : "updated",
                }))
              }
            >
              <span>
                {state.lang === "zh" ? (
                  <>
                    近期活跃 <strong>{fmt(recentCount)}</strong>
                  </>
                ) : (
                  <>
                    Active <strong>{fmt(recentCount)}</strong>
                  </>
                )}
              </span>
            </button>
            {newcomers > 0 && (
              <>
                <span className="hero-pill-sep" aria-hidden="true">·</span>
                <button
                  type="button"
                  className={`hero-stat-chip${state.newOnly ? " is-active" : ""}`}
                  aria-pressed={state.newOnly}
                  title={state.lang === "zh" ? "筛选本周新收录项目" : "Filter Skills added this week"}
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      section: "ranking",
                      todayOnly: "",
                      newOnly: !s.newOnly,
                    }))
                  }
                >
                  <span>
                    {state.lang === "zh" ? (
                      <>
                        本周新增 <strong className="is-warm">+{fmt(newcomers)}</strong>
                      </>
                    ) : (
                      <>
                        New <strong className="is-warm">+{fmt(newcomers)}</strong>
                      </>
                    )}
                  </span>
                </button>
              </>
            )}
            {!studioPreview && weeklyEntry}
            </div>
          )}

          <div className="hero-toolbar hero-search-stage">
            <SearchBox
              inactive={stickySearchVisible}
              inputRef={search}
              state={state}
              update={update}
              items={visible}
              allItems={items}
              taskOptions={taskOptions}
              t={t}
            />
          </div>

          {studioPreview && state.section === "ranking" && (
            <div className="studio-tools">
              {weeklyEntry}
              {showAtlas && (
                <button
                  type="button"
                  className="studio-graph-toggle"
                  aria-expanded={showGraph}
                  onClick={() => setShowGraph(value => !value)}
                >
                  <span>{state.lang === "zh" ? (showGraph ? "收起图谱" : "增长图谱") : (showGraph ? "Hide graph" : "Growth atlas")}</span>
                  <span className="studio-graph-plus" aria-hidden="true">+</span>
                </button>
              )}
            </div>
          )}
          </>
          )}
          </>)}
        </DiscoveryHero>
      </header>
      <main
        id="main"
        className="container"
        tabIndex={-1}
        style={{
          "--ranking-filter-height": `${filterHeight + (stickySearchVisible ? 48 : 0)}px`,
        }}
      >
        {["ranking", "insights"].includes(state.section) && (
          <>
            <section
              ref={filterRef}
              className="filters single-filter-bar"
              aria-label="Ranking controls"
            >
              <div className="sticky-search-slot">
                <SearchBox
                  inactive={!stickySearchVisible}
                  inputRef={stickySearch}
                  state={state}
                  update={update}
                  items={visible}
                  taskOptions={taskOptions}
                  t={t}
                  onBlur={syncStickySearch}
                  inputId="stickySearchInput"
                  compact
                />
              </div>
              <div className="filter-bar-left">
                <DeferredFeature
                  t={t}
                  loadingFallback={
                    <div className="discipline-selector" aria-hidden="true">
                      <span className="discipline-trigger">
                        <span className="discipline-trigger-label">
                          {state.lang === "zh" ? "全部专业" : "All disciplines"}
                        </span>
                        <span style={{ width: 12 }} />
                      </span>
                    </div>
                  }
                >
                  <DisciplineSelector
                    items={disciplineItems}
                    visible={visible}
                    state={state}
                    update={update}
                  />
                </DeferredFeature>
                {state.section === "ranking" && (
                  <AgentDropdown
                    state={state}
                    update={update}
                    platformIds={platformIds}
                  />
                )}
                <span className="filter-bar-divider" aria-hidden="true" />
                <section className="task-navigation" aria-labelledby="taskHeading">
                  <h2 id="taskHeading" className="sr-only">
                    {t("taskHeading")}
                  </h2>
                  <span className="sr-only" id="taskCountHint">
                    {t("taskCountHint")}
                  </span>
                  <SlidingTaskList value={state.task} title={t("taskCountHint")}>
                    <Button
                      type="text"
                      data-task="all"
                      aria-label={t("taskAll")}
                      aria-pressed={state.task === "all"}
                      aria-description={`${taskCounts.all} ${t("repos")}`}
                      onClick={() =>
                        update((previous) => ({
                          ...previous,
                          task: "all",
                          category: "all",
                        }))
                      }
                    >
                      <span>{state.lang === "zh" ? "全部" : "All"}</span>
                      <span className="task-count" aria-hidden="true">
                        {taskCounts.all}
                      </span>
                    </Button>
                    {RESEARCH_TASKS.map((task) => (
                      <Button
                        key={task.id}
                        type="text"
                        data-task={task.id}
                        aria-label={t(taskLabels[task.id])}
                        aria-description={`${taskCounts[task.id]} ${t("repos")}`}
                        disabled={taskCounts[task.id] === 0 && state.task !== task.id}
                        aria-pressed={state.task === task.id}
                        onClick={() =>
                          update((s) => ({
                            ...s,
                            task: task.id,
                            category: "all",
                          }))
                        }
                      >
                        <span>{t(taskLabels[task.id])}</span>
                        <span className="task-count" aria-hidden="true">
                          {taskCounts[task.id]}
                        </span>
                      </Button>
                    ))}
                  </SlidingTaskList>
                  <p className="task-count-note sr-only">{t("taskCountNote")}</p>
                </section>
              </div>
              <div className="filter-fields filter-bar-right">
                {state.section === "ranking" && (
                  <span
                    className="toolbar-result-count"
                    data-testid="toolbar-result-count"
                  >
                    {state.lang === "zh"
                      ? `${fmt(visible.length)} 款`
                      : `${fmt(visible.length)}`}
                  </span>
                )}
                {state.section === "ranking" && (
                  <SortDropdown state={state} update={update} t={t} />
                )}
                <button
                  type="button"
                  className={`toolbar-btn quick-fav-toggle is-compact${state.favOnly ? " is-active" : ""}${state.favorites.length > 0 ? " has-items" : ""}`}
                  data-testid="quick-favorites-toggle"
                  aria-pressed={Boolean(state.favOnly)}
                  title={
                    state.lang === "zh"
                      ? "查看我收藏的科研 Skills（快捷键 f）"
                      : "View my saved Skills (shortcut: f)"
                  }
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      section: "ranking",
                      favOnly: !s.favOnly,
                    }))
                  }
                >
                  {state.favOnly || state.favorites.length > 0 ? (
                    <StarFilled className="quick-fav-icon is-saved" aria-hidden="true" />
                  ) : (
                    <StarOutlined className="quick-fav-icon" aria-hidden="true" />
                  )}
                  <span className="quick-fav-text">
                    {state.lang === "zh" ? "收藏" : "Saved"}
                  </span>
                  {state.favorites.length > 0 && (
                    <b className="quick-fav-count">{state.favorites.length}</b>
                  )}
                </button>
                <ActionPopover
                  label={state.lang === "zh" ? "筛选" : "Filters"}
                  filter
                  lang={state.lang}
                  count={
                    Number(state.agent !== "all") +
                    Number(!["rank", "stars", "fit"].includes(state.sort)) +
                    Number(state.favOnly) +
                    Number(Boolean(state.recentOnly)) +
                    Number(Boolean(state.activeOnly)) +
                    Number(Boolean(state.casesOnly)) +
                    Number(Boolean(state.stage)) +
                    Number(Boolean(state.includeRelated))
                  }
                >
                  {() => (
                    <DeferredFeature
                      t={t}
                      loadingFallback={<OverlaySkeleton kind="filters" lang={state.lang} />}
                    >
                      <FilterControls
                        {...{ state, update, t, platformIds, relatedCount }}
                      />
                    </DeferredFeature>
                  )}
                </ActionPopover>
                {state.section === "ranking" && (
                  <details
                    className="export-menu more-menu"
                    data-testid="curated-packs-menu"
                  >
                    <summary
                      className="toolbar-btn export-menu-trigger"
                      aria-label={
                        state.lang === "zh"
                          ? "导出数据与课题组工具包"
                          : "Export data & curated packs"
                      }
                      title={
                        state.lang === "zh"
                          ? "导出数据、收藏清单与课题组工具包"
                          : "Export data, saved list & curated packs"
                      }
                    >
                      <svg
                        className="export-menu-icon"
                        width="13"
                        height="13"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.65"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M8 2.25v7.5" />
                        <path d="M5.25 7.25 8 10l2.75-2.75" />
                        <path d="M2.5 11.25v1.5A1.25 1.25 0 0 0 3.75 14h8.5a1.25 1.25 0 0 0 1.25-1.25v-1.5" />
                      </svg>
                      <span className="export-menu-text">
                        {state.lang === "zh" ? "导出" : "Export"}
                      </span>
                      <svg
                        className="dropdown-caret"
                        width="11"
                        height="11"
                        viewBox="0 0 12 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M2.5 4.5L6 8l3.5-3.5" />
                      </svg>
                    </summary>
                    <div
                      className="export-options more-menu-options"
                      role="group"
                      aria-label={t("exportMenu")}
                      onClick={(e) => {
                        if (e.target.closest("button:not(:disabled), a")) {
                          const detailsEl = e.currentTarget.closest("details");
                          if (detailsEl) detailsEl.open = false;
                        }
                      }}
                    >
                      <span className="more-menu-heading">{t("exportMenu")}</span>
                      <div className="more-menu-downloads">
                        <span>{state.lang === "zh" ? "下载数据" : "Download"}</span>
                        <a download="rankings.json" href={localFile("data/rankings.json")}>
                          JSON
                        </a>
                        <a download="rankings.csv" href={localFile("data/rankings.csv")}>
                          CSV
                        </a>
                      </div>
                      <button
                        type="button"
                        disabled={!state.favorites.length}
                        onClick={() => shareFavoritesPack(false)}
                      >
                        {state.lang === "zh" ? "复制收藏清单文案" : "Copy toolkit card"}
                      </button>
                      <button
                        type="button"
                        disabled={!state.favorites.length}
                        onClick={() => shareFavoritesPack(true)}
                      >
                        {state.lang === "zh" ? "复制收藏清单链接" : "Copy toolkit link"}
                      </button>
                      <button
                        type="button"
                        disabled={!state.favorites.length}
                        onClick={exportFavorites}
                      >
                        {t("exportFav")}
                      </button>
                      <span className="more-menu-heading">{t("curatedPacks")}</span>
                      {CURATED_PACKS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className="curated-pack-option"
                          data-testid={`curated-pack-${p.id}`}
                          title={p[`desc_${state.lang}`]}
                          onClick={() => {
                            trackEvent("apply_curated_pack", { id: p.id });
                            update((s) => ({
                              ...s,
                              section: "ranking",
                              pack: p.repos,
                              packTitle: p[s.lang].replace(/^[^\p{L}\p{N}]+\s*/u, ""),
                              query: "",
                              task: "all",
                              discipline: "all",
                              major: "all",
                              stage: "",
                            }));
                          }}
                        >
                          <strong>{p[state.lang]}</strong>
                        </button>
                      ))}
                    </div>
                  </details>
                )}
                {state.section === "ranking" && (
                  <div className="view-controls">
                    <Segmented
                      aria-label="View"
                      value={state.view}
                      onChange={(view) => update((s) => ({ ...s, view }))}
                      options={[
                        {
                          value: "table",
                          icon: (
                            <Tooltip title={t("viewTable")}>
                              <BarsOutlined aria-hidden="true" />
                            </Tooltip>
                          ),
                          label: <span className="sr-only">{t("viewTable")}</span>,
                        },
                        {
                          value: "card",
                          icon: (
                            <Tooltip title={t("viewCard")}>
                              <AppstoreOutlined aria-hidden="true" />
                            </Tooltip>
                          ),
                          label: <span className="sr-only">{t("viewCard")}</span>,
                        },
                      ]}
                    />
                  </div>
                )}
              </div>
            </section>
            <DeferredFeature t={t} loadingFallback={null}>
              <DisciplineContextNotice
                items={disciplineItems}
                visible={visible}
                state={state}
                update={update}
              />
            </DeferredFeature>
            {studioPreview &&
              state.section === "ranking" &&
              state.task !== "all" &&
              TASK_SUBFILTERS[state.task] && (
                <div
                  className="task-subfilters-bar"
                  data-testid="task-subfilters-bar"
                  role="group"
                  aria-label={state.lang === "zh" ? "细分科研场景" : "Refined sub-scenarios"}
                >
                  <span className="task-subfilters-label">
                    {state.lang === "zh" ? "细分场景" : "Focus"}
                  </span>
                  <SlidingPillTrack
                    activeKey={`${state.task}:${state.query?.trim().toLowerCase() || "__all__"}:${state.lang}`}
                    className="task-subfilters-track"
                  >
                    <button
                      type="button"
                      aria-pressed={!state.query?.trim()}
                      className={`task-subfilter-pill${!state.query?.trim() ? " is-active" : ""}`}
                      onClick={() => update((s) => ({ ...s, query: "" }))}
                    >
                      <span>{state.lang === "zh" ? "全部" : "All"}</span>
                    </button>
                    {TASK_SUBFILTERS[state.task].map((sub) => {
                      const active = state.query?.trim().toLowerCase() === sub.query.toLowerCase();
                      return (
                        <button
                          key={sub.query}
                          type="button"
                          aria-pressed={active}
                          className={`task-subfilter-pill${active ? " is-active" : ""}`}
                          onClick={() =>
                            update((s) => ({
                              ...s,
                              query: active ? "" : sub.query,
                            }))
                          }
                        >
                          <span>{state.lang === "zh" ? sub.label_zh : sub.label_en}</span>
                        </button>
                      );
                    })}
                  </SlidingPillTrack>
                </div>
              )}

        <ActiveFilters
          {...{ state, update, t }}
          empty={!visible.length}
                onShareFavorites={
                  state.favOnly && state.favorites.length
                    ? () => shareFavoritesPack(false)
                    : null
                }
              />
          </>
        )}
        {state.section === "discover" && (
          <div data-clarity-mask="true" id="panel-discover" className="section-stage-enter" data-testid="panel-discover">
            <DeferredFeature t={t} loadingFallback={discoverFallback}>
              <DiscoverHome
                toolbox={toolbox}
                onToggleFavorite={toggleFavorite}
                setup={growth.setup}
                t={t}
                inputRef={discoverSearch}
                discoveryDraft={discoveryDraft}
                openInContext={openInContext}
                indexError={indexError} prepareSearch={subskillsMap ? null : prepareSearch}
                items={items}
                totalSkillsCount={scopeItems.length}
                recentCount={recentCount}
                newWeekCount={newcomers}
                taskCounts={taskCounts}
                state={state}
                update={update}
                onOpenGuide={(slug) =>
                  update((s) => ({ ...s, section: "guides", guide: slug || "" }))
                }
                onOpenCatalog={openCatalog}
                onOpenWorkflow={(trackId) => {
                  update((s) => ({ ...s, section: "workflow", track: trackId || "" }));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </DeferredFeature>
          </div>
        )}
        {state.section === "showcase" && (
          <div id="panel-showcase" className="section-stage-enter" data-testid="panel-showcase">
            <DeferredFeature
              t={t}
              loadingFallback={<OverlaySkeleton lang={state.lang} />}
            >
              <ShowcasePage
                items={items}
                lang={state.lang}
                onOpenRepo={openInContext}
                onOpenCatalog={openCatalog}
              />
            </DeferredFeature>
          </div>
        )}
        {state.section === "workflow" && (
          <div id="panel-workflow" className="section-stage-enter" data-testid="panel-workflow">
            <DeferredFeature
              t={t}
              loadingFallback={<OverlaySkeleton lang={state.lang} />}
            >
              <WorkflowPage
                favorites={state.favorites}
                onToggleFavorite={toggleFavorite}
                items={items}
                lang={state.lang}
                activeId={state.track} setActiveId={track => update(s => ({...s, track}))}
                onOpenRepo={openInContext}
                onOpenCatalog={openCatalog}
                onOpenGuide={(slug) =>
                  update((s) => ({ ...s, section: "guides", guide: slug || "" }))
                }
              />
            </DeferredFeature>
          </div>
        )}
        {state.section === "leaderboard" && (
          <div id="panel-leaderboard" className="section-stage-enter" data-testid="panel-leaderboard">
            <DeferredFeature
              t={t}
              loadingFallback={<OverlaySkeleton lang={state.lang} />}
            >
              <LeaderboardPage
                favorites={state.favorites}
                onToggleFavorite={toggleFavorite}
                items={items}
                lang={state.lang}
                board={state.board || "rising"} setBoard={board => update(s => ({...s, board}))}
                onOpenRepo={openInContext}
                onOpenCatalog={openCatalog}
              />
            </DeferredFeature>
          </div>
        )}
        {state.section === "guides" && (
          <div id="panel-guides" className="section-stage-enter" data-testid="panel-guides">
            <DeferredFeature
              t={t}
              loadingFallback={<OverlaySkeleton lang={state.lang} />}
            >
              <AgentGuides
                lang={state.lang}
                activeSlug={state.guide || ""}
                onSelectSlug={(slug) =>
                  update((s) => ({ ...s, section: "guides", guide: slug }))
                }
                onBackToRanking={() =>
                  update((s) => ({ ...s, section: "ranking", guide: "" }))
                }
                onOpenCommunity={openCommunity}
                onOpenShop={openShop}
              />
            </DeferredFeature>
          </div>
        )}
        {state.section === "shop" && (
          <div id="panel-shop" className="section-stage-enter" data-testid="panel-shop">
            <DeferredFeature
              t={t}
              loadingFallback={<OverlaySkeleton lang={state.lang} />}
            >
              <ShopPage
                lang={state.lang}
                initialCategory={shopCategory}
                onOpenGuide={(slug) => {
                  update((s) => ({ ...s, section: "guides", guide: slug || "" }));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </DeferredFeature>
          </div>
        )}
        <div
          id="panel-ranking"
          role="tabpanel"
          aria-labelledby="tab-ranking"
          data-ss={studioPreview ? state.theme : undefined}
          hidden={state.section !== "ranking"}
        >
          {(!studioPreview || state.section === "ranking") && <>
          <Panel
            id="rankings"
            tabIndex={-1}
            className="ranking-section"
            bodyStyle={{ padding: 0 }}
          >
            <h2 className="sr-only">
              {t("tableTitle")}{" "}
              {visible.length !== scopeItems.length && (
                <Tag>{fmt(visible.length)}</Tag>
              )}
            </h2>
            {state.pack?.length > 0 && (
              <div
                className="shared-pack-banner"
                data-testid="pack-banner"
                role="region"
                aria-label={state.lang === "zh" ? "同门分享工具包" : "Shared toolkit"}
              >
                <div className="shared-pack-copy">
                  <strong>
                    📦{" "}
                    {state.packTitle ||
                      (state.lang === "zh"
                        ? "同门分享的科研 Skills 工具包"
                        : "Shared Research Skills Toolkit")}
                  </strong>
                  <span>
                    {state.lang === "zh"
                      ? `共匹配 ${visible.length} 款实用科研项目`
                      : `${visible.length} curated repositories`}
                  </span>
                </div>
                <div className="shared-pack-actions">
                  <Button
                    size="small"
                    type="primary"
                    data-testid="save-pack-to-favorites"
                    onClick={() => {
                      update((s) => ({
                        ...s,
                        favorites: [...new Set([...s.favorites, ...s.pack])],
                      }));
                      message.success(
                        state.lang === "zh"
                          ? "已将该清单全部加入我的收藏"
                          : "Saved all toolkit items to favorites",
                      );
                    }}
                  >
                    {state.lang === "zh" ? "⭐ 一键收入我的收藏" : "⭐ Save all"}
                  </Button>
                  <Button
                    size="small"
                    data-testid="reshare-pack"
                    onClick={async () => {
                      try {
                        const { formatPackShareText } = await import("./shareText");
                        await copyText(
                          formatPackShareText(visible, {
                            lang: state.lang,
                            title: state.packTitle,
                          }),
                        );
                        message.success(
                          state.lang === "zh"
                            ? "已复制工具包文案，可继续转发"
                            : "Toolkit card copied",
                        );
                      } catch {
                        message.error(t("copyFailed"));
                      }
                    }}
                  >
                    {state.lang === "zh" ? "转发给同门" : "Reshare"}
                  </Button>
                  <Button
                    size="small"
                    type="link"
                    data-testid="exit-pack"
                    onClick={() =>
                      update((s) => ({ ...s, pack: [], packTitle: "" }))
                    }
                  >
                    {state.lang === "zh" ? "查看全部榜单" : "View all Skills"}
                  </Button>
                </div>
              </div>
            )}
            {(state.todayOnly || (state.sort === "newest" && (visible.length > 0 || !items.length))) && (
              <DeferredFeature t={t}>
                <DailyArrivals {...{ items, state, update, t }} />
              </DeferredFeature>
            )}
            <RepositoryViews
              partners={showPartners && <SponsorSection lang={state.lang} />}
              {...{
                items: visible,
                allItems: items,
                filterHeight: filterHeight + (stickySearchVisible ? 48 : 0),
                state,
                update,
                toggleCompare,
                t,
                fmt,
                history: historyData,
                generatedAt: dataset.metadata?.generated_at,
              }}
              onPreloadDetail={preloadRepositoryDrawer}
              onOpenCommunity={openCommunity}
              onAskShushu={(q) => {
                setBotRequested(true);
                setBotInitialQuery(q);
                setBotOpen(true);
              }}
            />
          </Panel>
          <div id="beginner-paths">
            {editorialPicks(visible).length > 0 && (
              <ViewportEditorialPicks
                items={visible}
                state={state}
                t={t}
                onOpenRepo={(repo) => update((s) => ({ ...s, repo }))}
              />
            )}
          </div>
          </>}
        </div>
        <div
          id="panel-insights"
          role="tabpanel"
          aria-labelledby="tab-insights"
          hidden={state.section !== "insights"}
        >
          {state.section === "insights" && (
            <React.Suspense fallback={null}>
              <ViewportInsights
                scopeControl={
                  <ScopeControl {...{state,update,relatedCount}} />
                }
                items={visible}
                professionItems={disciplineItems}
                allItems={scopeItems}
                history={historyData || { series: {} }}
                generatedAt={dataset.metadata?.generated_at}
                state={state}
                update={update}
                t={t}
              />
            </React.Suspense>
          )}
        </div>
        {state.section !== "showcase" && state.section !== "shop" && (
          <DataTransparency t={t} base={base} lang={state.lang}>
            {state.section === "ranking" && (
            <div className="ranking-data-line" data-testid="ranking-data-line">
              <UpdateStatus
                generatedAt={dataset.metadata?.generated_at}
                collection={dataset.metadata?.collection}
                lang={state.lang}
                t={t}
                compact
              />
              <Button
                type="link"
                className="overview-toggle-btn"
                onClick={() => setOverviewOpen((value) => !value)}
                aria-expanded={overviewOpen}
                aria-controls="data-overview"
              >
                <span>{t("dataOverview")}</span>
                <svg
                  className={`dropdown-caret${overviewOpen ? " is-open" : ""}`}
                  width="11"
                  height="11"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.5 4.5L6 8l3.5-3.5" />
                </svg>
              </Button>
              <section
                id="data-overview"
                hidden={!overviewOpen}
                className="statistics compact-statistics"
                aria-label="Aggregate statistics"
              >
                <span>
                  {t("repos")} <strong>{fmt(scopeItems.length)}</strong>
                </span>
                <Tooltip title={t("newWeekHelp")}>
                  <button
                    type="button"
                    data-testid="new-this-week"
                    aria-pressed={state.newOnly}
                    onClick={() =>
                      update((s) => ({ ...s, newOnly: !s.newOnly }))
                    }
                  >
                    {t("statNewWeek")} <strong>{fmt(newcomers)}</strong>
                  </button>
                </Tooltip>
                <span title={state.lang==="zh" ? "仅统计起止日均有快照的项目，含负增长，短期数值不计入。" : "Net change between snapshots seven days apart, including losses. Shorter periods excluded."}>
                  {t("statNet7d")}{" "}
                  <strong>
                    {net7 > 0 ? "+" : ""}
                    {fmt(net7)}
                  </strong>
                </span>
                <span>
                  {t("statRecentPush")}{" "}
                  <strong>
                    {fmt(recentCount)} / {fmt(scopeItems.length)}
                  </strong>
                </span>
                <a
                  href={localFile("docs/methodology.md")}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("methodTitle")}
                </a>
              </section>
            </div>
          )}
        </DataTransparency>
        )}
      </main>
      <Reveal as="footer" className="site-footer container">
        <span>
          {state.lang === "zh" ? "科研鼠鼠 · Skills 导航站" : "Research Hamster · Skills Directory"} · MIT ·{" "}
          <a href={REPOSITORY_URL}>RiceAI88/shushu-research-skills</a> ·{" "}
          {state.lang === "zh" ? "基于" : "Based on"}{" "}
          <a href="https://github.com/kael-odin/awesome-academic-research-skills">
            kael-odin
          </a>
        </span>
        <a href={localFile("reports/")}>{t("reportsLink")}</a>
        <a href={localFile("feed.xml")}>{t("subscribeTitle")}</a>
        <span className="keyboard-hint">{t("shortcuts")}</span>
      </Reveal>
      {(selected || drawerRequested) && (
        <RepositoryDrawerDialog
          {...{
            item: selected,
            items: contextRows || visible,
            allItems: items,
            state,
            update,
            toggleCompare,
            t,
            fmt,
          }}
          onQuickCompare={(repoA, repoB) => {
            setComparisonRequested(true);
            update((s) => ({
              ...s,
              repo: null,
              compare: [repoA, repoB],
            }));
            setCompareOpen(true);
          }}
          onOpenGuide={(slug = "") => {
            const targetGuide = typeof slug === "string" ? slug : "";
            update((s) => ({ ...s, repo: null, section: "guides", guide: targetGuide }));
          }}
          onOpenShop={openShop}
        />
      )}
      {state.compare.length > 0 && (
        <div
          className="compare-tray"
          data-testid="compare-tray"
          data-ss={studioPreview ? state.theme : undefined}
        >
          <strong>
            {t("compareTray")} ({state.compare.length}/3)
          </strong>
          <div className="compare-names">
            {state.compare.map((repo) => (
              <Tag key={repo} closable onClose={() => toggleCompare(repo)}>
                {repo.split("/").pop()}
              </Tag>
            ))}
          </div>
          <Button
            type="primary"
            size="small"
            className="compare-open-btn"
            data-testid="open-compare"
            icon={<SwapOutlined aria-hidden="true" />}
            onClick={() => setCompareOpen(true)}
          >
            {state.lang === "zh" ? "开始对比" : "Compare"}
          </Button>
          <Tooltip title={t("compareClear")}>
            <Button
              size="small"
              type="text"
              className="compare-clear-btn"
              aria-label={t("compareClear")}
              data-testid="clear-compare"
              icon={<CloseOutlined aria-hidden="true" />}
              onClick={() => update((s) => ({ ...s, compare: [] }))}
            />
          </Tooltip>
        </div>
      )}
      <DeferredRechargeNotice
        lang={state.lang}
        busy={Boolean(state.repo || compareOpen || botOpen)}
      />
      {!state.repo && (
        <div
          className={`shushu-mascot-dock${botOpen ? " is-open" : ""}${stickySearchVisible && !botOpen && !petRoam ? " is-docked" : ""}${state.compare.length > 0 ? " above-comparison" : ""}`}
        >
          <button
            type="button"
            className={`shushu-bot-fab shushu-mascot-fab${botOpen ? " is-open" : ""}${petRoam && roamLoaded && !botOpen ? " is-roaming-away" : ""}`}
            data-testid="shushu-bot-trigger"
            aria-label={state.lang === "zh" ? "打开鼠鼠 AI 选工具顾问" : "Open Hamster AI Skill Advisor"}
            aria-expanded={botOpen}
            onPointerEnter={() => setBotRequested(true)}
            onFocus={() => setBotRequested(true)}
            onClick={() => {
              setBotRequested(true);
              setBotOpen((v) => !v);
            }}
          >
            <span className="shushu-mascot-speech" aria-hidden="true">
              {state.lang === "zh" ? "找工具？问问鼠鼠！" : "Need a Skill? Ask me!"}
            </span>
            <span className="shushu-mascot-stage" aria-hidden="true">
              <img
                className="hamster-mascot"
                src={localFile("assets/shushu-mascot.svg")}
                width="66"
                height="66"
                alt=""
              />
            </span>
            <span className="shushu-mascot-plate">
              {state.lang === "zh" ? "鼠鼠 AI 选工具" : "Hamster AI"}
            </span>
          </button>
          <button
            type="button"
            className={`shushu-roam-toggle${botOpen ? " is-hidden" : ""}`}
            data-testid="shushu-roam-toggle"
            tabIndex={botOpen ? -1 : 0}
            aria-hidden={botOpen || undefined}
            title={
              petRoam
                ? state.lang === "zh"
                  ? "让鼠鼠回右下角安静待着"
                  : "Dock mascot to corner"
                : state.lang === "zh"
                  ? "放出鼠鼠在页面自由漫游"
                  : "Let mascot roam around"
            }
            onClick={togglePetRoam}
          >
            {petRoam
              ? state.lang === "zh"
                ? "回窝"
                : "Dock"
              : state.lang === "zh"
                ? "放风"
                : "Roam"}
          </button>
        </div>
      )}
      {studioPreview && state.section !== "discover" && !state.repo && !sideGiftDismissed && (
        <aside className="side-gift-dock" aria-label={state.lang === "zh" ? "进群领取顶刊绘图 Prompt 手册" : "Get 50 Research Prompts PDF"}>
          <button
            type="button"
            className="side-gift-tab"
            data-testid="side-gift-tab"
            onPointerEnter={preloadCommunityQr}
            onFocus={preloadCommunityQr}
            onClick={() => openCommunity("side_gift_tab")}
          >
            <span className="side-gift-badge">{state.lang === "zh" ? "免费" : "DOC"}</span>
            <span className="side-gift-label">
              {state.lang === "zh" ? "领顶刊绘图Prompt" : "50 Prompts"}
            </span>
          </button>
          <button
            type="button"
            className="side-gift-close"
            aria-label={state.lang === "zh" ? "收起侧边入口" : "Hide"}
            onClick={() => setSideGiftDismissed(true)}
          >
            ×
          </button>
        </aside>
      )}
      {roamLoaded && !state.repo && (
        <React.Suspense fallback={null}>
          <RoamingMascot
            roaming={petRoam}
            botOpen={botOpen}
            lang={state.lang}
            onPreloadBot={() => setBotRequested(true)}
            onOpenBot={() => {
              setBotRequested(true);
              setBotOpen(true);
            }}
          />
        </React.Suspense>
      )}
      {(botOpen || botRequested) && (
        <DeferredFeature t={t} loadingFallback={null}>
          <ShushuAssistant
            open={botOpen}
            onClose={() => setBotOpen(false)}
            items={items}
            lang={state.lang}
            pageState={state}
            initialQuery={botInitialQuery}
            onConsumeInitialQuery={() => setBotInitialQuery("")}
            onOpenRepo={(repo) => {
              setBotOpen(false);
              update((s) => ({ ...s, repo }));
            }}
            onApplyPack={(repos, packTitle) =>
              update((s) => ({
                ...s,
                section: "ranking",
                pack: repos,
                packTitle,
                query: "",
                task: "all",
                discipline: "all",
                major: "all",
                stage: "",
              }))
            }
            onCompareRepos={(repos) => {
              setComparisonRequested(true);
              update((s) => ({ ...s, compare: repos.slice(0, 3) }));
              setCompareOpen(true);
            }}
            onOpenGuides={() => {
              setBotOpen(false);
              update((s) => ({ ...s, section: "guides", guide: "" }));
            }}
          />
        </DeferredFeature>
      )}
      {communityRequested && (
        <React.Suspense fallback={null}>
          <CommunityDialog lang={state.lang} openOnMount />
        </React.Suspense>
      )}
      <BackToTop
        label={t("backToTop")}
        comparisonOpen={state.compare.length > 0}
      />
      {(compareOpen || comparisonRequested) && (
        <DeferredFeature t={t}>
          <ComparisonDialog
            open={compareOpen}
            onClose={() => setCompareOpen(false)}
            onRemove={toggleCompare}
            onOpenRepo={(repo) => {
              setCompareOpen(false);
              update((s) => ({ ...s, repo }));
            }}
            repos={state.compare}
            items={items}
            lang={state.lang}
            history={historyData || { series: {} }}
            t={t}
          />
        </DeferredFeature>
      )}
      {recommendRequested && (
        <DeferredFeature t={t}>
          <RecommendSkillModal
            open={recommendOpen}
            onClose={() => setRecommendOpen(false)}
            items={items}
            lang={state.lang}
            onOpenRepo={(repo) => update((s) => ({ ...s, repo }))}
            onOpenCommunity={openCommunity}
          />
        </DeferredFeature>
      )}
    </div>
  );
}

// 高意图触发代充弹窗：放弃进站 12 秒盲弹，改为「阅读装机排错教程过半」时温和触达
// 同时保留 window.__ARS_NOTICE_DELAY_MS 显式定时注入以兼容自动化测试
function DeferredRechargeNotice({ lang, busy }) {
  const explicitDelay =
    typeof window !== "undefined" && Number.isFinite(window.__ARS_NOTICE_DELAY_MS)
      ? window.__ARS_NOTICE_DELAY_MS
      : null;
  const [trigger, setTrigger] = useState(() =>
    explicitDelay === 0 ? { reason: "entry_notice", platform: "general" } : null,
  );

  const isWithinCooldown = () => {
    try {
      const last = Number(localStorage.getItem("prs-recharge-notice-shown-v2"));
      return (
        Number.isFinite(last) &&
        last > 0 &&
        Date.now() - last >= 0 &&
        Date.now() - last < 12 * 3600000
      );
    } catch {
      return false;
    }
  };

  // 测试环境显式注入延迟时，保留定时触发行为
  useEffect(() => {
    if (explicitDelay === null || trigger) return undefined;
    if (isWithinCooldown()) return undefined;
    const timer = setTimeout(
      () => setTrigger({ reason: "entry_notice", platform: "general" }),
      explicitDelay,
    );
    return () => clearTimeout(timer);
  }, [trigger, explicitDelay]);

  // 监听高意图事件（阅读教程过半）
  useEffect(() => {
    if (explicitDelay !== null || trigger) return undefined;
    const onIntent = (e) => {
      if (isWithinCooldown()) return;
      const detail = e?.detail || {};
      const reason = detail.reason || "intent";
      const platform = detail.platform || "general";
      if (reason === "copy_install") return;
      setTrigger((prev) => prev || { reason, platform });
    };
    window.addEventListener("ars-recharge-intent", onIntent);
    return () => {
      window.removeEventListener("ars-recharge-intent", onIntent);
    };
  }, [explicitDelay, trigger]);

  if (!trigger) return null;
  return (
    <React.Suspense fallback={null}>
      <RechargeNotice
        lang={lang}
        busy={busy}
        reason={trigger.reason}
        platform={trigger.platform}
        immediate
      />
    </React.Suspense>
  );
}
