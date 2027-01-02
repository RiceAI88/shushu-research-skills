import { StarFilled, StarOutlined } from "@ant-design/icons";
import { tabKeys } from "./tabKeys";
import React, { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { RESEARCH_WORKFLOWS } from "../discoverData";
import { trackEvent } from "../analytics";
import { outputCase, caseTrustInfo } from "../outputCases";
import "./WorkflowPage.css";

const trackLabels = {
  thesis: ["本硕毕业论文", "Thesis"],
  sci: ["SCI 投稿与返修", "SCI & revisions"],
  econ: ["经管与社科实证", "Social science"],
  biomed: ["医学与生信", "Biomed & omics"],
};

export default function WorkflowPage({
  items,
  lang = "zh",
  favorites, onToggleFavorite, activeId, setActiveId,
  onOpenRepo,
  onOpenCatalog,
  onOpenGuide,
}) {
  const zh = lang === "zh";
  const reducedMotion = useReducedMotion();
  const skillCount = useMemo(
    () => items.filter((it) => it.repository_kind === "skill").length,
    [items],
  );

  const repoMap = useMemo(
    () => new Map(items.map((it) => [it.repo.toLowerCase(), it])),
    [items],
  );

  const current =
    RESEARCH_WORKFLOWS.find((w) => w.id === activeId) || RESEARCH_WORKFLOWS[0];

  const steps = current.steps.map(step => repoMap.get(step.repo.toLowerCase())).filter(Boolean);

  return (
    <section
      className="workflow-page"
      data-testid="workflow-page"
      aria-labelledby="workflow-page-heading"
    >
      <header className="workflow-page-header">
        <div>
          <h2 id="workflow-page-heading">{zh ? "科研工作流" : "Research workflows"}</h2>
          <p>{zh ? "按论文类型查找每一步需要的 Skill。" : "Choose a track to find Skills for each step."}</p>
        </div>
        <button
          type="button"
          className="agent-guides-back-btn"
          onClick={() => onOpenCatalog({})}
        >
          {zh ? `全部 ${skillCount} 款 →` : `All ${skillCount} Skills →`}
        </button>
      </header>

      <div className="workflow-tab-strip" role="tablist" onKeyDown={tabKeys} aria-label={zh ? "论文场景选择" : "Workflow tracks"}>
        {RESEARCH_WORKFLOWS.map((wf) => {
          const isActive = wf.id === current.id;
          return (
            <button
              key={wf.id}
              type="button"
              role="tab"
              id={`track-${wf.id}`}
              aria-controls="workflow-steps"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              title={zh ? wf.name_zh : wf.name_en}
              className={`workflow-pill${isActive ? " is-active" : ""}`}
              onClick={() => {
                setActiveId(wf.id);
                trackEvent("switch_workflow_track", { track: wf.id });
              }}
            >
              {isActive && (
                <motion.span
                  layoutId="workflow-pill-bg"
                  className="workflow-pill-bg"
                  transition={reducedMotion ? { duration: 0 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                />
              )}
              <span className="workflow-pill-label">{trackLabels[wf.id]?.[zh ? 0 : 1] ?? (zh ? wf.name_zh : wf.name_en)}</span>
            </button>
          );
        })}
      </div>

      <div id="workflow-steps" role="tabpanel" aria-labelledby={`track-${current.id}`}>
        <p className="workflow-tagline">{zh ? current.tagline_zh : current.tagline_en}</p>
        <div className="workflow-steps-grid" key={current.id}>
          {current.steps.map((st, idx) => {
            const live = repoMap.get(st.repo.toLowerCase());
            const saved = favorites.includes(st.repo);
            const title = zh ? st.title_zh : st.title_en;
            const stage = (zh ? st.stage_zh : st.stage_en).replace(/^Step \d+ · /, "");
            const sample = outputCase(st.repo);
            const trust = sample && caseTrustInfo(sample, zh);
            const openStep = () => {
              if (!live) return;
              trackEvent("open_workflow_skill", { track: current.id, repo: st.repo });
              onOpenRepo(st.repo, steps);
            };
            const stars = live?.stars ? `★ ${live.stars >= 1000 ? `${(live.stars / 1000).toFixed(1)}k` : live.stars}` : "";
            return (
              <article
                key={st.repo}
                className="workflow-step-card discover-stagger"
                style={{ "--stagger": idx }}
                onClick={openStep}
              >
                <div className="workflow-step-head">
                  <span className="workflow-step-stage">
                    <span className="workflow-step-number">{String(idx + 1).padStart(2, "0")}</span>
                    {stage}
                  </span>
                  {trust && (
                    <span className={`case-trust-badge is-${trust.id} is-compact`}>
                      <i className="case-trust-dot" aria-hidden="true" />
                      {trust.label}
                    </span>
                  )}
                </div>
                <h3>{title}</h3>
                <p>{zh ? st.action_zh : st.action_en}</p>
                <div className="workflow-step-repo">
                  <code title={st.repo}>{st.repo}</code>
                  {stars && <span>{stars}</span>}
                </div>
                <div className="workflow-actions">
                  <button
                    type="button"
                    className="workflow-save"
                    aria-pressed={saved}
                    aria-label={zh ? `收藏：${title}` : `Favorite: ${title}`}
                    onClick={e => {
                      e.stopPropagation();
                      onToggleFavorite(st.repo);
                    }}
                  >
                    {saved ? <StarFilled /> : <StarOutlined />}
                    {saved ? (zh ? "已收藏" : "Saved") : (zh ? "收藏" : "Save")}
                  </button>
                  <button
                    type="button"
                    className="workflow-step-cta"
                    disabled={!live}
                    aria-label={live ? (zh ? `查看详情：${title}` : `View details: ${title}`) : undefined}
                    onClick={e => {
                      e.stopPropagation();
                      openStep();
                    }}
                  >
                    {!live ? (zh ? "暂不可用" : "Unavailable") : zh ? "查看详情 ↗" : "View details ↗"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="workflow-bottom-banner">
        <div>
          <strong>{zh ? "还没装好本地 AI 客户端？" : "Haven't installed a local AI client yet?"}</strong>
          <p>
            {zh
              ? "按图文教程安装 Antigravity、Claude Code 或 Codex。"
              : "Follow the setup guides for Antigravity, Claude Code or Codex."}
          </p>
        </div>
        <button
          type="button"
          className="agent-finish-btn"
          onClick={() => onOpenGuide("")}
        >
          {zh ? "查看教程 →" : "Setup guides →"}
        </button>
      </div>
    </section>
  );
}
