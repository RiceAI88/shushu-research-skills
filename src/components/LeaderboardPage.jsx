import { tabKeys } from "./tabKeys";
import React, { useMemo } from "react";
import { motion } from "motion/react";
import { trackEvent } from "../analytics";
import { outputCase, caseTrustInfo } from "../outputCases";

function fmtNum(n) {
  return Number(n || 0).toLocaleString("en-US");
}

export default function LeaderboardPage({
  items,
  lang = "zh",
  onOpenRepo,
  onOpenCatalog, board, setBoard,
}) {
  const zh = lang === "zh";


  const skillsOnly = useMemo(
    () => items.filter((it) => it.repository_kind === "skill"),
    [items],
  );

  const boards = useMemo(() => {
    const rising = [...skillsOnly]
      .filter((it) => !it.stale && it.has_7d_baseline && Number(it.star_delta_7d) > 0)
      .sort((a, b) => (b.star_delta_7d || 0) - (a.star_delta_7d || 0))
      .slice(0, 15);

    const topStars = [...skillsOnly]
      .sort((a, b) => (b.stars || 0) - (a.stars || 0))
      .slice(0, 15);

    const newest = [...skillsOnly]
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
        label_zh: "本周飙升榜",
        label_en: "Weekly Rising",
        desc_zh: "近 7 天 GitHub 星标净增最快的活跃科研 Skills，紧跟学术圈最新好工具。",
        desc_en: "Fastest-growing active research Skills over the past 7 days.",
        sortKey: "delta7",
        list: rising,
      },
      stars: {
        id: "stars",
        label_zh: "总星标榜",
        label_en: "Most Starred",
        desc_zh: "按 GitHub Stars 总数排序，热度不代表适用性。",
        desc_en: "Highest-starred research Skills across GitHub.",
        sortKey: "stars",
        list: topStars,
      },
      newest: {
        id: "newest",
        label_zh: "最新收录榜",
        label_en: "Newly Added",
        desc_zh: "近期刚通过审核入库的新鲜科研 Skills，抢先体验新思路。",
        desc_en: "Recently verified research Skills added to the directory.",
        sortKey: "newest",
        list: newest,
      },
    };
  }, [skillsOnly]);

  const activeBoard = boards[board] || boards.rising;

  return (
    <section
      className="leaderboard-page"
      data-testid="leaderboard-page"
      aria-labelledby="leaderboard-heading"
    >
      <header className="workflow-page-header">
        <div>
          <span className="guides-blog-kicker">
            {zh ? "风向标榜单 · 每日同步" : "LEADERBOARD · UPDATED DAILY"}
          </span>
          <h2 id="leaderboard-heading">
            {zh ? "科研 Skills 排行榜" : "Research Skills Leaderboard"}
          </h2>
          <p>{zh ? activeBoard.desc_zh : activeBoard.desc_en}</p>
        </div>
        <button
          type="button"
          className="agent-finish-btn"
          data-testid="leaderboard-view-all"
          onClick={() => onOpenCatalog({ sort: activeBoard.sortKey })}
        >
          {zh
            ? `查看全部 ${skillsOnly.length} 款（按分类筛选）→`
            : `Browse all ${skillsOnly.length} Skills →`}
        </button>
      </header>

      <div className="workflow-tab-strip" role="tablist" onKeyDown={tabKeys} aria-label={zh ? "榜单维度切换" : "Leaderboard tabs"}>
        {Object.values(boards).map((b) => {
          const isActive = board === b.id;
          return (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={isActive} tabIndex={isActive ? 0 : -1}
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
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="workflow-pill-label">{zh ? b.label_zh : b.label_en}</span>
            </button>
          );
        })}
      </div>

      <div className="leaderboard-list guides-blog-fade" key={board}>
        {activeBoard.list.map((item, idx) => {
          const rank = idx + 1;
          return (
            <article
              key={item.repo}
              className="leaderboard-row discover-stagger"
              role="button" tabIndex={0}
              onKeyDown={e => {
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.currentTarget.click(); }
              }}
              style={{ "--stagger": Math.min(idx, 8) }}
              onClick={() => {
                trackEvent("open_leaderboard_skill", { board, repo: item.repo, rank });
                onOpenRepo(item.repo, activeBoard.list);
              }}
            >
              <span className={`leaderboard-rank${rank <= 3 ? " is-top" : ""}`}>
                {String(rank).padStart(2, "0")}
              </span>
              <div className="leaderboard-main">
                <div className="leaderboard-title-line">
                  <strong>{item.repo.split("/").slice(1).join("/")}</strong>
                  <span className="leaderboard-owner">{item.repo.split("/")[0]}</span>
                  {(() => {
                    const sample = outputCase(item.repo);
                    if (!sample) return null;
                    const trust = caseTrustInfo(sample, zh);
                    return (
                      <>
                        {sample.hasOfficial && (
                          <span className="case-trust-badge is-official is-compact">
                            <i className="case-trust-dot" aria-hidden="true" />
                            {zh ? "官方案例" : "Official"}
                          </span>
                        )}
                        <span className={`case-trust-badge is-${trust.id} is-compact`}>
                          <i className="case-trust-dot" aria-hidden="true" />
                          {trust.label}
                        </span>
                      </>
                    );
                  })()}
                </div>
                <p>
                  {(zh && item.curated_use_zh) || item.description || ""}
                </p>
              </div>
              <div className="leaderboard-metrics">
                <span className="leaderboard-stars">{board === "newest" ? item.first_seen_date || item.first_seen_at?.slice(0,10) : "★ " + fmtNum(item.stars)}</span>
                {board === "rising" && item.has_7d_baseline && item.star_delta_7d > 0 && (
                  <span className="leaderboard-delta">+{fmtNum(item.star_delta_7d)} / 7d</span>
                )}
              </div>
              <span className="leaderboard-cta">
                {zh ? "看效果 →" : "Preview →"}
              </span>
            </article>
          );
        })}
      </div>

      <div className="leaderboard-foot">
        <button
          type="button"
          className="agent-guides-back-btn"
          onClick={() => onOpenCatalog({ sort: activeBoard.sortKey })}
        >
          {zh
            ? `展开完整分类搜索页（全部 ${skillsOnly.length} 款）→`
            : `Open full catalog (${skillsOnly.length} Skills) →`}
        </button>
      </div>
    </section>
  );
}
