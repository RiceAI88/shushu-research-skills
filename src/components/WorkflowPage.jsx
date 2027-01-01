import { tabKeys } from "./tabKeys";
import React, { useMemo } from "react";
import { motion } from "motion/react";
import { RESEARCH_WORKFLOWS } from "../discoverData";
import { trackEvent } from "../analytics";
import { outputCase, caseTrustInfo } from "../outputCases";

export default function WorkflowPage({
  items,
  lang = "zh",
  toolbox, activeId, setActiveId,
  onOpenRepo,
  onOpenCatalog,
  onOpenGuide,
}) {
  const zh = lang === "zh";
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
          <span className="guides-blog-kicker">
            {zh ? "科研工作流" : "RESEARCH WORKFLOWS"}
          </span>
          <h2 id="workflow-page-heading">
            {zh ? "写一篇论文，每一步该用哪款 Skill？" : "Step-by-Step Skill Recipes for Your Paper"}
          </h2>
          <p>
            {zh
              ? "按论文类型整理常用工具，点击任意步骤可查看效果预览、安装方式与提示词。"
              : "Choose your paper track below. Click any step to preview outputs and copy setup prompts."}
          </p>
        </div>
        <button
          type="button"
          className="agent-guides-back-btn"
          onClick={() => onOpenCatalog({})}
        >
          {zh ? `去分类搜索全部 ${skillCount} 款 →` : `Browse all ${skillCount} Skills →`}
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
              aria-selected={isActive} tabIndex={isActive ? 0 : -1}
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
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="workflow-pill-label">{zh ? wf.name_zh : wf.name_en}</span>
            </button>
          );
        })}
      </div>

      <div className="guides-blog-fade" key={current.id}>
        <p className="workflow-tagline">{zh ? current.tagline_zh : current.tagline_en}</p>

        <p className="workflow-progress">{zh ? "已完成" : "Completed"} {current.steps.filter(s => toolbox.done.includes(current.id + ":" + s.repo)).length} / {current.steps.length}</p>
        <div className="workflow-steps-grid">
          {current.steps.map((st, idx) => {
            const live = repoMap.get(st.repo.toLowerCase());
            const stars = live?.stars ? `★ ${live.stars >= 1000 ? `${(live.stars / 1000).toFixed(1)}k` : live.stars}` : "";
            return (
              <article
                key={st.repo + st.stage_zh}
                className="workflow-step-card discover-stagger"
                style={{ "--stagger": idx }}
                onClick={() => {
                  trackEvent("open_workflow_skill", { track: current.id, repo: st.repo });
                  if (live) onOpenRepo(st.repo, steps);
                }}
              >
                <div className="workflow-step-head">
                  <span className="workflow-step-stage">
                    {zh ? st.stage_zh : st.stage_en}
                  </span>
                  {(() => {
                    const sample = outputCase(st.repo);
                    if (!sample) return null;
                    const trust = caseTrustInfo(sample, zh);
                    return (
                      <span className={`case-trust-badge is-${trust.id} is-compact`}>
                        <i className="case-trust-dot" aria-hidden="true" />
                        {trust.label}
                      </span>
                    );
                  })()}
                </div>
                <h3>{zh ? st.title_zh : st.title_en}</h3>
                <p>{zh ? st.action_zh : st.action_en}</p>
                <label className="workflow-check" onClick={e => e.stopPropagation()}>
                  <input type="checkbox" checked={toolbox.done.includes(current.id + ":" + st.repo)}
                    onChange={() => toolbox.toggle(current.id, st.repo)} />
                  {zh ? "已完成此步骤" : "Step complete"}
                </label>
                <div className="workflow-step-repo">
                  <code>{st.repo}</code>
                  {stars && <span>{stars}</span>}
                </div>
                <button
                  type="button"
                  className="workflow-step-cta" disabled={!live}
                  onClick={(e) => {
                    e.stopPropagation();
                    trackEvent("open_workflow_skill", {track:current.id, repo:st.repo});
                    if (live) onOpenRepo(st.repo, steps);
                  }}
                >
                  {!live ? (zh ? "项目暂不可用" : "Unavailable") : zh ? "看效果 & 复制安装口令 →" : "Preview & install →"}
                </button>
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
              ? "先看教程攻略，5 分钟用鼠标装好 Antigravity / Claude Code / Codex，无需敲命令。"
              : "Follow our visual setup guides to install Antigravity, Claude Code, or Codex in 5 minutes."}
          </p>
        </div>
        <button
          type="button"
          className="agent-finish-btn"
          onClick={() => onOpenGuide("")}
        >
          {zh ? "查看教程攻略 →" : "Open Guides & Playbooks →"}
        </button>
      </div>
    </section>
  );
}
