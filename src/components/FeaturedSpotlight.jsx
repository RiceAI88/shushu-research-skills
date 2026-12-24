import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { studioPreview } from "../palette";
import { ExperimentOutlined, ReadOutlined, CodeOutlined, LineChartOutlined } from "@ant-design/icons";
import { DeferredFeature } from "./DeferredFeature";
import { trackEvent } from "../analytics";
import { fitLabels } from "../projectFacts";
import { ArrowUpOutlined, CopyOutlined, StarOutlined } from "@ant-design/icons";
import { ProjectIcon } from "./RepoAvatar";
import { useFeedback } from "./FeedbackProvider";
import { clientInstallPrompt } from "../practical";
import { copyText } from "../clipboard";
import { useSiteReducedMotion } from "./SiteMotion";

const GrowthAtlas = React.lazy(() => import("./GrowthAtlas").then(m => ({ default: m.GrowthAtlas })));

function StudioOrbit({ icons }) {
  return (
    <div>
      <div className="studio-wheel">
        {Array.from({ length: 16 }, (_, index) => {
          const Icon = icons[index % icons.length];
          return (
            <span key={index} style={{ transform: `rotate(${(index + 0.5) * 22.5}deg)` }}>
              <Icon />
            </span>
          );
        })}
      </div>
    </div>
  );
}

// 本周精选与上升榜排除名单（不出现在首屏推荐区，仍保留在常规客观榜单中）
const SPOTLIGHT_EXCLUDED = new Set(["yuan1z0825/nature-skills"]);

function isSpotlightExcluded(repo = "") {
  const normalized = String(repo).trim().toLowerCase();
  return SPOTLIGHT_EXCLUDED.has(normalized) || normalized.endsWith("/nature-skills");
}

// 取近 7 日 Stars 净增最高的 Skills 仓库（排除停更、非 Skill 与精选排除项）
export function weeklyRising(items, limit = 6) {
  return items
    .filter(
      (i) =>
        i.repository_kind === "skill" &&
        !i.stale &&
        i.has_7d_baseline &&
        Number(i.star_delta_7d) > 0 &&
        !isSpotlightExcluded(i.repo),
    )
    .sort((a, b) => (b.star_delta_7d || 0) - (a.star_delta_7d || 0))
    .slice(0, limit);
}

// Keep pointer updates inside the hero instead of rendering the whole repository grid.
export function DiscoveryHero({
  items,
  state,
  update,
  t,
  fmt,
  atlas,
  generatedAt,
  showSpotlight,
  children,
  ...props
}) {
  const [selected, select] = useState(null);
  const heroRef = useRef(null);
  const flipRectsRef = useRef(null);
  const reduced = useSiteReducedMotion();
  const hasAtlas = Boolean(atlas);

  // 切换「增长图谱」前捕获首屏各子元素坐标，借助 FLIP 实现丝滑左移/居中归位
  const captureHeroFlip = (event) => {
    if (!studioPreview || reduced || !heroRef.current) return;
    if (!event.target?.closest?.(".studio-graph-toggle")) return;
    const rects = new Map();
    for (const child of heroRef.current.children) {
      if (child.id === "weekly-highlights") continue;
      rects.set(child, child.getBoundingClientRect());
    }
    flipRectsRef.current = rects;
  };

  useLayoutEffect(() => {
    const prev = flipRectsRef.current;
    flipRectsRef.current = null;
    if (!prev || reduced || !heroRef.current) return;
    const anims = [];
    let order = 0;
    for (const child of heroRef.current.children) {
      const before = prev.get(child);
      if (!before || typeof child.animate !== "function") continue;
      const after = child.getBoundingClientRect();
      const dx = before.left - after.left;
      const dy = before.top - after.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      const anim = child.animate(
        [
          { transform: `translate3d(${dx}px, ${dy}px, 0)` },
          { transform: "translate3d(0, 0, 0)" },
        ],
        {
          duration: 540,
          delay: order * 24,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "backwards",
        },
      );
      anims.push(anim);
      order += 1;
    }
    return () => anims.forEach((a) => a.cancel());
  }, [hasAtlas, reduced]);

  const rising = useMemo(() => weeklyRising(items, 32), [items]);
  const week = useMemo(() => {
    // Only compare ridges sampled over the same intervals. Never plot a
    // two-day change as a daily observation or fabricate missing points.
    const sample = rising[0]?.weekTrend;
    if (!sample) return null;
    const days = sample.flatMap((value, i) => value === null ? [] : [i]);
    if (days.length < 2) return null;
    const rows = rising
      .filter(({ weekTrend }) => weekTrend?.every((value, i) => (value === null) === (sample[i] === null)))
      .map((item) => ({ repo: item.repo, values: days.map(i => item.weekTrend[i]), sum: item.star_delta_7d }));
    if (rows.length < 2) return null;
    const date = i => new Date(Date.parse(generatedAt) - (6 - i) * 86400000).toISOString().slice(0, 10);
    const dates = days.map(date);
    const starts = days.map((_, i) => date(days[i - 1] ?? -1));
    return { rows, dates, starts, total: rows.reduce((sum, row) => sum + row.sum, 0), weekly: true };
  }, [rising, generatedAt]);
  const available = showSpotlight && rising.length >= 2;
  const focused = available && selected && week?.rows.some((row) => row.repo === selected);
  return (
    <>
      {studioPreview && state.section === "discover" && (
        <div
          className={`studio-orbits${hasAtlas ? " is-receded" : ""}`}
          aria-hidden="true"
        >
          <StudioOrbit icons={[ReadOutlined, ExperimentOutlined, CodeOutlined, LineChartOutlined]} />
          <StudioOrbit icons={[CodeOutlined, LineChartOutlined, ReadOutlined, ExperimentOutlined]} />
        </div>
      )}
      <section {...props} ref={heroRef} onClickCapture={captureHeroFlip}>
        {children(available && (
          <button type="button" className="week-entry" popoverTarget="weekly-highlights">
            {state.lang === "zh" ? "本周看点" : "Highlights"} <ArrowUpOutlined rotate={45} />
          </button>
        ))}
        {available && (
          <WeekPanel top={rising.slice(0, 6)} {...{ state, update, t, fmt, selected, select }} />
        )}
      </section>
      {atlas && (
        <DeferredFeature
          t={t}
          loadingFallback={
            <>
              <div className="atlas-art" aria-hidden="true" />
              <div className="atlas-controls container" aria-hidden="true" />
            </>
          }
        >
          <GrowthAtlas
            key={state.theme}
            data={focused ? week : atlas}
            focusRepo={focused ? selected : null}
            theme={state.theme}
            lang={state.lang}
          />
        </DeferredFeature>
      )}
    </>
  );
}

function WeekPanel({ top, state, update, fmt, t, selected, select }) {
  const message = useFeedback();
  const zh = state.lang === "zh";
  const labels = zh ? ["本周精选", "本周上升榜"] : ["Weekly pick", "Rising this week"];
  const [hero] = top;
  const rising = !!selected;
  const fit = fitLabels(hero, { lang: state.lang, discipline: "all", major: "all" });
  const range = fit?.kind === "common" ? (zh ? "跨专业通用" : "General") : fit?.labels[0];
  const open = (repo, from) => {
    document.getElementById("weekly-highlights")?.hidePopover();
    trackEvent("open_featured", { repo, from });
    update((s) => ({ ...s, repo }));
  };
  async function copy() {
    try {
      await copyText(clientInstallPrompt(hero.repo, state.lang));
      trackEvent("copy_client_auto_install", { repo: hero.repo, slot: "featured" });
      message.success(zh ? "已复制安装口令，粘贴到 AI 客户端即可" : "Client setup prompt copied");
    } catch {
      message.error(t("copyFailed"));
    }
  }
  return (
    <div id="weekly-highlights" popover="auto" className="week-panel"
      data-testid="featured-spotlight" data-rising={rising}
      onToggle={event => { if (event.newState === "closed") select(null); }}
    >
      <div className="week-tabs" role="tablist" aria-label={zh ? "本周推荐" : "Weekly highlights"}>
        {labels.map((label, index) => {
          const active = index === Number(rising);
          return (
            <button
              type="button"
              key={index}
              role="tab"
              id={"week-" + index}
              aria-selected={active}
              aria-controls={"week-pane-" + index}
              tabIndex={active ? 0 : -1}
              onClick={() => select(index ? hero.repo : null)}
              onKeyDown={(e) => {
                if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
                e.preventDefault();
                const next = e.key === "Home" ? 0 : e.key === "End" ? 1 : 1 - index;
                select(next ? hero.repo : null);
                document.getElementById("week-" + next).focus();
              }}
            >
              {label}
            </button>
          );
        })}
        <small aria-hidden={!rising}>{zh ? "近 7 日净增 Stars" : "7-day star gain"}</small>
      </div>
      <div className="week-window">
        <div className="week-track">
          <div
            id="week-pane-0"
            role="tabpanel"
            aria-labelledby="week-0"
            inert={rising}
            aria-hidden={rising}
          >
            <article className="week-pick">
              <div className="week-head">
                <button type="button" onClick={() => open(hero.repo, "title")}>
                  <ProjectIcon repo={hero.repo} />
                  <span>{hero.repo.split("/").at(-1)}</span>
                </button>
                <b>
                  <ArrowUpOutlined rotate={45} /> +{fmt(hero.star_delta_7d)} <small>{zh ? "近 7 日" : "7 days"}</small>
                </b>
              </div>
              <p>{(zh && hero.curated_use_zh) || hero.description}</p>
              <div className="week-meta">
                <span>
                  <StarOutlined /> {fmt(hero.stars)}
                </span>
                {hero.skills_count > 0 && (
                  <span>
                    {hero.skills_count} {zh ? "个 skills" : "skills"}
                  </span>
                )}
                {range && <span>{range}</span>}
              </div>
              <div className="week-actions">
                <button
                  type="button"
                  data-testid="featured-open"
                  onClick={() => open(hero.repo, "button")}
                >
                  {zh ? "查看上手指南" : "Quick start"} <ArrowUpOutlined rotate={45} />
                </button>
                <button type="button" data-testid="featured-copy" onClick={copy}>
                  <CopyOutlined /> {zh ? "复制客户端口令" : "Copy client prompt"}
                </button>
              </div>
            </article>
          </div>
          <div
            id="week-pane-1"
            role="tabpanel"
            aria-labelledby="week-1"
            inert={!rising}
            aria-hidden={!rising}
          >
            <ol className="week-list">
              {top.map((item, i) => (
                <li key={item.repo}>
                  <button
                    type="button"
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") select(item.repo);
                    }}
                    onFocus={() => select(item.repo)}
                    onClick={() => open(item.repo, "rising")}
                    data-current={item.repo === selected}
                  >
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <strong>{item.repo.split("/").at(-1)}</strong>
                    <b>+{fmt(item.star_delta_7d)}</b>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
