import "./RepositoryViews.css";
import { ProjectFacts, GrowthValue } from "./ProjectFacts";
import { updateDateLabel } from "../projectFacts";
import { SearchHighlight } from "./SearchHighlight";
import { matchSubskillsForItem } from "../subskillsLoader";
import { Panel } from "./Panel";
import React, { Suspense, lazy, useEffect, useState } from "react";
import { Button, Space, Tag, Tooltip } from "antd";
import {
  DownloadOutlined,
  StarFilled,
  StarOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import {
  SummaryText,
  CopyInstallButton,
} from "./PracticalInfo";
import { useFeedback } from "./FeedbackProvider";
import { DeferredFeature } from "./DeferredFeature";
import { ProjectIcon } from "./RepoAvatar";
const RepositoryTable = lazy(() => import("./RepositoryTable"));
const EmptyResults = lazy(() =>
  import("./EmptyResults").then((m) => ({ default: m.EmptyResults })),
);
import { safeExternalUrl } from "../domain";
import { installMetricFor } from "../practical";
import { outputCase, caseTrustInfo } from "../outputCases";
function WeekTrend({ values, lang }) {
  const id = React.useId();
  // Cumulative change at real observations. Dashed connectors span missing days.
  const points = [{ x: 2, value: 0 }];
  for (const [day, delta] of values.entries()) {
    if (delta !== null) points.push({ x: 2 + (day + 1) * 10, value: points.at(-1).value + delta });
  }
  const min = Math.min(...points.map(p => p.value));
  const range = Math.max(...points.map(p => p.value)) - min;
  if (!range || points.length < 3) return null;
  const xy = points.map(p => [p.x, 20 - (p.value - min) * 16 / range]);
  const gap = values.includes(null);
  const label = lang === "zh" ? "近 7 日 Stars 累计变化" : "Cumulative 7-day Stars change";
  const note = lang === "zh" ? "虚线表示中间缺少快照" : "Dashed lines span missing snapshots";
  return (
    <svg className="week-trend" viewBox="0 0 76 24" width="72" height="23" fill="none" role="img"
      aria-label={label}>
      <title>{gap ? label + " · " + note : label}</title>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".15" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill={`url(#${id})`} d={`M${xy.join(" L")} V24 H2 Z`} />
      {xy.slice(1).map(([x, y], i) => (
        <line key={x} x1={xy[i][0]} y1={xy[i][1]} x2={x} y2={y} stroke="currentColor"
          strokeWidth="1.4" strokeLinecap="round" strokeDasharray={x - xy[i][0] > 10 ? "2 3" : undefined} />
      ))}
      <circle cx="72" cy={xy.at(-1)[1]} r="1.85" fill="currentColor" />
    </svg>
  );
}

export function QualityBadges({
  item,
  t,
  compact = false,
  statusOnly = false,
}) {
  const typeLabel =
    item.skills_count > 0
      ? `${item.skills_count}${item.skills_count_complete === false ? "+" : ""} ${item.skills_count === 1 && item.skills_count_complete !== false ? "skill" : "skills"}`
      : t(
          item.repository_kind === "related"
            ? "projectRelated"
            : "projectUnknown",
        );
  if (compact)
    return (
      <Tooltip title={t("projectTypeHelp")}>
        <span className="card-project-type">{typeLabel}</span>
      </Tooltip>
    );
  return (
    <Space size={[4, 4]} wrap>
      {item.new_today && !statusOnly && (
        <Tooltip title={t("dailyBadge")} trigger={["hover", "focus"]}>
          <Tag className="daily-new-badge" tabIndex={0}>
            {t("newShort")}
          </Tag>
        </Tooltip>
      )}
      {!statusOnly && (
        <Tooltip title={t("projectTypeHelp")}>
          <Tag>{typeLabel}</Tag>
        </Tooltip>
      )}
      {item.refresh_status === "pending" && (
        <Tooltip title={t("metadataPendingHelp")}>
          <Tag color="warning">{t("metadataPending")}</Tag>
        </Tooltip>
      )}
      {item.verifies_citations && (
        <Tag className="warm-tag">{t("citeCheck")} ✓</Tag>
      )}
      {item.stale && (
        <Tooltip title={t("staleReason")} trigger={["hover", "focus", "click"]}>
          <Tag
            className="stale-tag"
            data-testid="stale-tag"
            tabIndex={0}
            onClick={(event) => event.stopPropagation()}
          >
            {t("staleTag")}
          </Tag>
        </Tooltip>
      )}
    </Space>
  );
}
export function RepositoryActions({
  item,
  state,
  update,
  toggleCompare,
  t,
  labels = false,
  context = "ranking",
}) {
  const message = useFeedback();
  const favorite = state.favorites.includes(item.repo),
    compared = state.compare.includes(item.repo);
  return (
    <Space size={0} className="repository-actions">
      <Tooltip title={t("favoriteAction")}>
        <Button
          type="text"
          size="small"
          icon={
            favorite ? (
              <StarFilled aria-hidden="true" />
            ) : (
              <StarOutlined aria-hidden="true" />
            )
          }
          aria-label={`${t("favoriteAction")} ${item.repo}`}
          aria-pressed={favorite}
          data-testid={`${context === "detail" ? "detail-" : ""}favorite-${item.repo}`}
          style={{ color: favorite ? "var(--prs-primary)" : undefined }}
          onClick={(e) => {
            e.stopPropagation();
            if (!favorite && state.favorites.length === 1) {
              message.success(
                state.lang === "zh"
                  ? "已加入「我的收藏 (2)」· 可在工具栏随时查看，或按 Ctrl/Cmd+D 收藏本站防丢失"
                  : "Saved (2)! View anytime in the toolbar or press Cmd/Ctrl+D to bookmark",
              );
            } else {
              message.success(t(favorite ? "favoriteRemoved" : "favoriteSaved"));
            }
            update((s) => ({
              ...s,
              favorites: favorite
                ? s.favorites.filter((r) => r !== item.repo)
                : [...s.favorites, item.repo],
            }));
          }}
        >
          {labels && t("favoriteAction")}
        </Button>
      </Tooltip>
      <Tooltip title={t("compareTray")}>
        <Button
          type="text"
          size="small"
          icon={<SwapOutlined aria-hidden="true" />}
          aria-label={`${t("compareTray")} ${item.repo}`}
          aria-pressed={compared}
          data-compare={item.repo}
          onClick={(e) => {
            e.stopPropagation();
            toggleCompare(item.repo);
          }}
        >
          {labels && t("compareTray")}
        </Button>
      </Tooltip>
    </Space>
  );
}
function TableLoadingFallback({ lang }) {
  const zh = lang === "zh";
  return (
    <div
      className="table-loading-shell"
      role="status"
      aria-live="polite"
      aria-busy="true"
      data-testid="table-loading-skeleton"
    >
      <div className="table-loading-indicator">
        <span className="table-loading-spinner" aria-hidden="true" />
        <span>{zh ? "正在切换列表视图…" : "Switching to table view…"}</span>
      </div>
      <div className="table-loading-rows" aria-hidden="true">
        {Array.from({ length: 6 }, (_, idx) => (
          <div key={idx} className="table-loading-row">
            <span className="skel-block skel-rank" />
            <div className="skel-repo-col">
              <span className="skel-block skel-title" />
              <span className="skel-block skel-sub" />
            </div>
            <span className="skel-block skel-pill" />
            <span className="skel-block skel-pill" />
            <span className="skel-block skel-metric" />
          </div>
        ))}
      </div>
    </div>
  );
}
export function RepositoryViews({
  partners,
  generatedAt,
  items,
  allItems = items,
  filterHeight,
  onReady,
  onAskShushu,
  onOpenCommunity,
  onPreloadDetail,
  state,
  update,
  toggleCompare,
  t,
  fmt,
  history,
}) {
  useEffect(() => {
    if (state.view === "card" || !items.length) onReady?.(state.view);
  }, [state.view, items.length, onReady]);
  const resultKey = JSON.stringify([
    state.query,
    state.task,
    state.category,
    state.agent,
    state.sort,
    state.favOnly,
    state.webReady,
    state.newOnly,
    state.todayOnly,
    items.map((item) => item.repo),
  ]);
  const [batch, setBatch] = useState({ key: resultKey, limit: 30 });
  const limit = batch.key === resultKey ? batch.limit : 30;
  const selectedIndex = items.findIndex((item) => item.repo === state.repo);
  const shown = Math.max(limit, Math.ceil((selectedIndex + 1) / 30) * 30);
  useEffect(() => {
    setBatch((previous) => {
      const nextLimit = Math.max(
        previous.key === resultKey ? previous.limit : 30,
        Math.ceil((selectedIndex + 1) / 30) * 30,
      );
      return previous.key === resultKey && previous.limit === nextLimit
        ? previous
        : { key: resultKey, limit: nextLimit };
    });
  }, [resultKey, selectedIndex]);
  const entries = items.slice(0, shown);
  const more = shown < items.length && (
    <div className="ranking-load-more">
      <span role="status">
        {t("showingResults")} {entries.length} / {items.length}
      </span>
      <Button
        data-testid="load-more"
        onClick={() => setBatch({ key: resultKey, limit: shown + 30 })}
      >
        {t("loadMore")}
      </Button>
    </div>
  );
  const actions = (item) => (
    <RepositoryActions
      {...{ item, state, update, toggleCompare, t }}
      labels={false}
    />
  );
  const open = (item) => update((s) => ({ ...s, repo: item.repo }));
  const link = (item) => (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        open(item);
      }}
      className="repo-name repo-title table-repo-btn"
      title={item.repo}
    >
      <SearchHighlight text={item.repo} query={state.query} />
    </button>
  );
  const preloadOnMouse = (event) => {
    if (event.pointerType === "mouse") onPreloadDetail?.();
  };
  if (!items.length)
    return (
      <Suspense fallback={null}>
        <EmptyResults
          items={allItems}
          state={state}
          update={update}
          t={t}
          onAskShushu={onAskShushu}
        />
      </Suspense>
    );
  if (state.view === "card")
    return (
      <>
        <div className="repository-grid">
          {entries.map((item, index) => (
            <React.Fragment key={item.repo}>
              <Panel
                data-testid="repo-card"
                animated
                motionOrder={index % 3}
                className="repository-card"
                tabIndex={0}
                onPointerEnter={preloadOnMouse}
                onClick={() => open(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.target === e.currentTarget)
                    open(item);
                }}
              >
                <div className="card-head">
                  <ProjectIcon repo={item.repo} />
                  <div className="card-title-row">
                    <button
                      type="button"
                      className="repo-name repo-title"
                      aria-label={item.repo}
                      title={item.repo}
                      onClick={(event) => {
                        event.stopPropagation();
                        open(item);
                      }}
                    >
                      <SearchHighlight
                        text={item.repo.split("/").slice(1).join("/")}
                        query={state.query}
                      />
                    </button>
                    <a
                      className="repository-owner"
                      href={`/skills/${item.repo}/`}
                      style={{ textDecoration: "none" }}
                      onClick={(event) => {
                        if (!event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0) {
                          event.preventDefault();
                          event.stopPropagation();
                          open(item);
                        } else {
                          event.stopPropagation();
                        }
                      }}
                    >
                      {item.repo.split("/")[0]}
                    </a>
                  </div>
                  <div className="card-top">
                    <div className="card-rank-group">
                      {item.rank <= 3 && (
                        <svg
                          className="card-medal"
                          data-rank={item.rank}
                          role="img"
                          aria-label={state.lang === "zh" ? `第${item.rank}名` : `Rank ${item.rank}`}
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M6 15.7 4 23l3.8-1.8 2.5 2.3 1.1-5.4A9 9 0 0 1 6 15.7Zm12 0L20 23l-3.8-1.8-2.5 2.3-1.1-5.4a9 9 0 0 0 5.4-2.4Z" />
                          <path fillRule="evenodd" d="M12 1a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 3.4 1.4 2.9 3.2.5-2.3 2.2.5 3.2-2.8-1.5-2.8 1.5.5-3.2-2.3-2.2 3.2-.5Z" />
                        </svg>
                      )}
                      {item.new_today && (
                        <Tooltip title={t("dailyBadge")} trigger={["hover", "focus"]}>
                          <span
                            className="daily-new-badge"
                            tabIndex={0}
                            aria-label={t("dailyBadge")}
                          >
                            {t("newShort")}
                          </span>
                        </Tooltip>
                      )}
                      {(() => {
                        const sample = outputCase(item.repo);
                        if (!sample) return null;
                        const trust = caseTrustInfo(sample, state.lang === "zh");
                        return (
                          <span
                            className={`case-trust-badge is-${trust.id} is-compact`}
                            data-testid="card-case-badge"
                          >
                            <i className="case-trust-dot" aria-hidden="true" />
                            {trust.label}
                          </span>
                        );
                      })()}
                    </div>
                    {/* 操作按钮：桌面端悬停或键盘聚焦时浮现，触屏设备常显 */}
                    <div
                      className={`card-actions${state.favorites.includes(item.repo) || state.compare.includes(item.repo) ? " has-selection" : ""}`}
                    >
                      {actions(item)}
                      <CopyInstallButton item={item} t={t} iconOnly />
                      <a
                        className="repository-external"
                        href={safeExternalUrl(item.url) || undefined}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${t("drOpenRepo")} ${item.repo}`}
                        title="GitHub"
                        onClick={(event) => event.stopPropagation()}
                      >
                        ↗
                      </a>
                    </div>
                  </div>
                </div>
                <SummaryText item={item} t={t} query={state.query} lang={state.lang} />
                {state.query && (() => {
                  const hits = matchSubskillsForItem(item, state.query);
                  if (!hits.length) return null;
                  const firstHit = hits[0].n;
                  return (
                    <div className="card-subskill-hit" data-testid="card-subskill-hit">
                      <span className="card-subskill-pill">
                        <em className="card-subskill-label">
                          {state.lang === "zh" ? "命中子技能" : "Matched"}
                        </em>
                        <strong className="card-subskill-name">{firstHit}</strong>
                        {hits.length > 1 && (
                          <em className="card-subskill-more">
                            {state.lang === "zh" ? `等 ${hits.length} 项` : `+${hits.length - 1}`}
                          </em>
                        )}
                        <i className="card-subskill-arrow" aria-hidden="true">›</i>
                      </span>
                    </div>
                  );
                })()}
                <div className="card-key-metrics">
                  <div className="card-primary-stats">
                    <Tooltip
                      title={
                        state.lang === "zh"
                          ? `GitHub 星标（Stars）：${fmt(item.stars)}`
                          : `GitHub Stars: ${fmt(item.stars)}`
                      }
                    >
                      <div
                        className="card-stars-stat"
                        data-testid="card-stars"
                        aria-label={
                          state.lang === "zh"
                            ? `GitHub 星标 ${fmt(item.stars)}`
                            : `GitHub Stars ${fmt(item.stars)}`
                        }
                      >
                        <StarOutlined className="card-metric-icon" aria-hidden="true" />
                        <strong>{fmt(item.stars)}</strong>
                      </div>
                    </Tooltip>
                    {(() => {
                      const installInfo = installMetricFor(item, state.lang);
                      if (!installInfo) return null;
                      return (
                        <Tooltip title={installInfo.tooltip}>
                          <div
                            className="card-installs-stat"
                            data-testid="card-installs"
                            aria-label={installInfo.tooltip}
                          >
                            <DownloadOutlined className="card-metric-icon" aria-hidden="true" />
                            <strong>{installInfo.compact}</strong>
                          </div>
                        </Tooltip>
                      );
                    })()}
                  </div>
                  <div className={`card-growth${item.star_delta_7d > 0 && item.has_7d_baseline ? "" : " no-growth"}`}>
                    {item.weekTrend && <WeekTrend values={item.weekTrend} lang={state.lang} />}
                    <GrowthValue {...{item,history,generatedAt,fmt}} lang={state.lang} withPeriod />
                  </div>
                </div>
                <div className="card-foot">
                <ProjectFacts {...{item,state,t}} />
                <time
                  data-testid="card-updated"
                  className={`card-updated-line${item.inactive90 ? " card-maintenance" : ""}`}
                  dateTime={item.last_push_date}
                  title={`${state.lang === "zh" ? "最近提交日期" : "Last push date"}: ${item.last_push_date || "—"} (UTC)`}
                >
                  {item.inactive90 ? t("inactive90") : updateDateLabel(item.last_push_date, state.lang)}
                </time>
                </div>
              </Panel>
              {index === 2 && partners}
            </React.Fragment>
          ))}
        </div>
        {more}
      </>
    );
  return (
    <>
      <DeferredFeature
        t={t}
        loadingFallback={<TableLoadingFallback lang={state.lang} />}
      >
        <RepositoryTable
          onReady={onReady}
          className="ranking-table"
          rowKey="repo"
          {...{ state, update, t, fmt, history, generatedAt, link, actions }}
          badges={(item) => <QualityBadges item={item} t={t} />}
          dataSource={entries}
          pagination={false}
          scroll={{ x: 1200 }}
          tableLayout="fixed"
          sticky={{ offsetHeader: filterHeight }}
          size="middle"
          onRow={(item) => ({
            "data-repo": item.repo,
            tabIndex: 0,
            onPointerEnter: preloadOnMouse,
            onClick: (e) => {
              if (!e.target.closest("button,a")) open(item);
            },
            onKeyDown: (e) => {
              if (e.key === "Enter" && e.target === e.currentTarget) open(item);
            },
          })}
        />
      </DeferredFeature>
      {partners}
      {more}
    </>
  );
}
