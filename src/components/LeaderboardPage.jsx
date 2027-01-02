import { StarFilled, StarOutlined } from "@ant-design/icons";
import { tabKeys } from "./tabKeys";
import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { trackEvent } from "../analytics";
import { RESEARCH_TASKS, matchesResearchTask } from "../domain";
import { outputCase, caseTrustInfo } from "../outputCases";
import "./LeaderboardPage.css";

function fmtNum(n) {
  return Number(n || 0).toLocaleString("en-US");
}

const TASK_FILTERS = [
  { id: "all", zh: "全部", en: "All" },
  { id: "find", zh: "找文献", en: "Search" },
  { id: "read", zh: "读论文", en: "Reading" },
  { id: "write", zh: "写论文", en: "Writing" },
  { id: "figures", zh: "科研绘图", en: "Figures" },
  { id: "analyze", zh: "数据分析", en: "Analysis" },
  { id: "reproduce", zh: "实验复现", en: "Reproduce" },
  { id: "review", zh: "投稿审稿", en: "Review" },
];

export default function LeaderboardPage({
  items,
  lang = "zh",
  favorites = [],
  onToggleFavorite,
  onOpenRepo,
  onOpenCatalog,
  board,
  setBoard,
}) {
  const zh = lang === "zh";
  const reducedMotion = useReducedMotion();
  const [taskFilter, setTaskFilter] = useState("all");

  const skillsOnly = useMemo(
    () => items.filter((it) => it.repository_kind === "skill"),
    [items],
  );

  const scopedSkills = useMemo(() => {
    if (taskFilter === "all") return skillsOnly;
    const taskObj = RESEARCH_TASKS.find((t) => t.id === taskFilter);
    return taskObj
      ? skillsOnly.filter((it) => matchesResearchTask(it, taskObj))
      : skillsOnly;
  }, [skillsOnly, taskFilter]);

  const boards = useMemo(() => {
    const rising = [...scopedSkills]
      .filter((it) => !it.stale && it.has_7d_baseline && Number(it.star_delta_7d) > 0)
      .sort((a, b) => (b.star_delta_7d || 0) - (a.star_delta_7d || 0))
      .slice(0, 15);

    const topStars = [...scopedSkills]
      .filter((it) => RESEARCH_TASKS.some((task) => matchesResearchTask(it, task)))
      .sort((a, b) => (b.stars || 0) - (a.stars || 0))
      .slice(0, 15);

    const newest = [...scopedSkills]
      .sort(
        (a, b) =>
          (Date.parse(b.first_seen_at || b.first_seen_date) || 0) -
            (Date.parse(a.first_seen_at || a.first_seen_date) || 0) ||
          (b.stars || 0) - (a.stars || 0),
      )
      .slice(0, 15);

    return {
      rising: {
        id: "rising",
        label_zh: "本周飙升",
        label_en: "Weekly rising",
        desc_zh: "按近 7 日 GitHub 新增 Stars 排序。",
        desc_en: "Ranked by 7-day GitHub Star gains.",
        col2_zh: "近 7 日",
        col2_en: "7d gain",
        sortKey: "delta7",
        list: rising,
      },
      stars: {
        id: "stars",
        label_zh: "总星标",
        label_en: "Most starred",
        desc_zh: "按 GitHub Stars 总数排序，热度不代表适用性。",
        desc_en: "Ranked by total GitHub Stars.",
        col2_zh: "近 7 日",
        col2_en: "7d gain",
        sortKey: "stars",
        list: topStars,
      },
      newest: {
        id: "newest",
        label_zh: "最新收录",
        label_en: "Newly added",
        desc_zh: "按本站首次收录时间从新到旧排序。",
        desc_en: "Sorted by latest verified addition date.",
        col2_zh: "收录日期",
        col2_en: "Added",
        sortKey: "newest",
        list: newest,
      },
    };
  }, [scopedSkills]);

  const activeBoard = boards[board] || boards.rising;
  const catalogParams = {
    sort: activeBoard.sortKey,
    ...(taskFilter !== "all" ? { task: taskFilter } : {}),
  };

  return (
    <section
      className="leaderboard-page"
      data-testid="leaderboard-page"
      aria-labelledby="leaderboard-heading"
    >
      <header className="leaderboard-header">
        <div>
          <h2 id="leaderboard-heading">{zh ? "排行榜" : "Leaderboard"}</h2>
          <p>{zh ? activeBoard.desc_zh : activeBoard.desc_en}</p>
        </div>
        <button
          type="button"
          className="agent-guides-back-btn"
          data-testid="leaderboard-view-all"
          onClick={() => onOpenCatalog(catalogParams)}
        >
          {zh
            ? `全部 ${scopedSkills.length} 款 →`
            : `All ${scopedSkills.length} Skills →`}
        </button>
      </header>

      {/* 筛选工具栏：维度切换 + 科研任务过滤 */}
      <div className="leaderboard-toolbar">
        <div
          className="workflow-tab-strip"
          role="tablist"
          onKeyDown={tabKeys}
          aria-label={zh ? "榜单维度切换" : "Leaderboard tabs"}
        >
          {Object.values(boards).map((b) => {
            const isActive = activeBoard.id === b.id;
            return (
              <button
                key={b.id}
                type="button"
                role="tab"
                id={`board-${b.id}`}
                aria-controls="leaderboard-panel"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                className={`workflow-pill${isActive ? " is-active" : ""}`}
                onClick={() => {
                  setBoard(b.id);
                  trackEvent("switch_leaderboard_tab", { board: b.id });
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="leaderboard-pill-bg"
                    className="workflow-pill-bg"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                    }
                  />
                )}
                <span className="workflow-pill-label">
                  {zh ? b.label_zh : b.label_en}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="leaderboard-task-strip"
          role="group"
          aria-label={zh ? "按科研任务筛选榜单" : "Filter leaderboard by task"}
        >
          {TASK_FILTERS.map((tf) => {
            const selected = taskFilter === tf.id;
            return (
              <button
                key={tf.id}
                type="button"
                aria-pressed={selected}
                className={`leaderboard-task-chip${selected ? " is-active" : ""}`}
                onClick={() => {
                  setTaskFilter(tf.id);
                  trackEvent("filter_leaderboard_task", {
                    board: activeBoard.id,
                    task: tf.id,
                  });
                }}
              >
                {selected && (
                  <motion.span
                    layoutId="leaderboard-task-bg"
                    className="leaderboard-task-bg"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                    }
                  />
                )}
                <span className="leaderboard-task-label">{zh ? tf.zh : tf.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="leaderboard-panel"
        role="tabpanel"
        aria-labelledby={`board-${activeBoard.id}`}
        className="leaderboard-table-wrap"
      >
        <div className="leaderboard-head-row" aria-hidden="true">
          <span className="lb-col-rank">#</span>
          <span className="lb-col-main">{zh ? "项目与用途" : "Skill & purpose"}</span>
          <span className="lb-col-stars">Stars</span>
          <span className="lb-col-secondary">
            {zh ? activeBoard.col2_zh : activeBoard.col2_en}
          </span>
          <span className="lb-col-actions">{zh ? "操作" : "Action"}</span>
        </div>

        {activeBoard.list.length === 0 ? (
          <div className="leaderboard-empty" data-testid="leaderboard-empty">
            <p>
              {zh
                ? "当前任务筛选下暂无上榜项目，可切换全部任务查看。"
                : "No ranked Skills match this task filter."}
            </p>
            <button
              type="button"
              className="agent-guides-back-btn"
              onClick={() => setTaskFilter("all")}
            >
              {zh ? "查看全部任务" : "Show all tasks"}
            </button>
          </div>
        ) : (
          <div className="leaderboard-list" key={`${activeBoard.id}-${taskFilter}`}>
            {activeBoard.list.map((item, idx) => {
              const rank = idx + 1;
              const repoName = item.repo.split("/").slice(1).join("/");
              const owner = item.repo.split("/")[0];
              const sample = outputCase(item.repo);
              const trust = sample ? caseTrustInfo(sample, zh) : null;
              const saved = favorites.includes(item.repo);
              const hasDelta =
                item.has_7d_baseline && Number(item.star_delta_7d) > 0;
              const secondaryVal =
                activeBoard.id === "newest"
                  ? item.first_seen_date || item.first_seen_at?.slice(0, 10) || "—"
                  : hasDelta
                    ? `+${fmtNum(item.star_delta_7d)}`
                    : "—";

              return (
                <article
                  key={item.repo}
                  className="leaderboard-row"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      trackEvent("open_leaderboard_skill", {
                        board: activeBoard.id,
                        repo: item.repo,
                        rank,
                      });
                      onOpenRepo(item.repo, activeBoard.list);
                    }
                  }}
                  onClick={() => {
                    trackEvent("open_leaderboard_skill", {
                      board: activeBoard.id,
                      repo: item.repo,
                      rank,
                    });
                    onOpenRepo(item.repo, activeBoard.list);
                  }}
                >
                  <span className={`leaderboard-rank${rank <= 3 ? " is-top" : ""}`}>
                    {String(rank).padStart(2, "0")}
                  </span>

                  <div className="leaderboard-main">
                    <div className="leaderboard-title-line">
                      <strong title={repoName}>{repoName}</strong>
                      <span className="leaderboard-owner" title={owner}>
                        {owner}
                      </span>
                      {trust && (
                        <span className={`case-trust-badge is-${trust.id} is-compact`}>
                          <i className="case-trust-dot" aria-hidden="true" />
                          {trust.label}
                        </span>
                      )}
                    </div>
                    <p>{(zh && item.curated_use_zh) || item.description || ""}</p>
                  </div>

                  <span className="leaderboard-stars" data-col="stars">
                    {fmtNum(item.stars)}
                  </span>

                  <span
                    className={`leaderboard-secondary${
                      activeBoard.id !== "newest" && hasDelta ? " is-gain" : ""
                    }`}
                    data-col="secondary"
                  >
                    {secondaryVal}
                  </span>

                  <div className="leaderboard-row-actions">
                    {onToggleFavorite && (
                      <button
                        type="button"
                        className="leaderboard-save"
                        aria-pressed={saved}
                        aria-label={
                          zh ? `收藏：${repoName}` : `Favorite: ${repoName}`
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(item.repo);
                        }}
                      >
                        {saved ? <StarFilled /> : <StarOutlined />}
                      </button>
                    )}
                    <span className="leaderboard-cta">
                      {zh ? "详情 ↗" : "View ↗"}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <div className="leaderboard-foot">
        <button
          type="button"
          className="agent-guides-back-btn"
          onClick={() => onOpenCatalog(catalogParams)}
        >
          {zh
            ? `展开完整分类搜索（共 ${scopedSkills.length} 款）→`
            : `Open full catalog (${scopedSkills.length} Skills) →`}
        </button>
      </div>
    </section>
  );
}
