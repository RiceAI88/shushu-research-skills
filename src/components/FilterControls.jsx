import React from "react";
import { Button, Select, Tag } from "antd";
import {
  HistoryOutlined,
  StarFilled,
  StarOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import { AGENT_PLATFORMS, RESEARCH_STAGES } from "../domain";
import { ScopeOptions } from "./ScopeControl";

export default function FilterControls({ state, update, t, platformIds, relatedCount = 0 }) {
  const zh = state.lang === "zh";
  return (
    <div className="filter-controls-stack">
      {/* 论文阶段组合：从首屏收进筛选面板，减少主路径上的入口数量 */}
      <section
        className="filter-quick-section stage-quick-bar"
        data-testid="stage-quick-bar"
        aria-label={zh ? "论文阶段组合" : "Research stage kits"}
      >
        <span className="filter-quick-heading">{zh ? "论文阶段" : "Research stage"}</span>
        <div className="stage-pill-list">
          {RESEARCH_STAGES.map((stage) => {
            const active = state.stage === stage.id;
            const label = stage[state.lang].split(" ").slice(1).join(" ");
            return (
              <button
                key={stage.id}
                type="button"
                className={`stage-pill${active ? " is-active" : ""}`}
                data-stage={stage.id}
                aria-pressed={active}
                title={stage[`hint_${state.lang}`]}
                onClick={() =>
                  update((s) => ({
                    ...s,
                    section: "ranking",
                    stage: active ? "" : stage.id,
                  }))
                }
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>
      <div className="filter-select-row">
        <label htmlFor="agentFilter">
          <span>{t("agentLabel")}</span>
          <Select
            id="agentFilter"
            getPopupContainer={(node) => node.parentElement}
            value={state.agent}
            onChange={(agent) => update((s) => ({ ...s, agent }))}
            options={[
              { value: "all", label: t("allAgents") },
              ...AGENT_PLATFORMS.filter((a) => platformIds.has(a.id)).map((a) => ({
                value: a.id,
                label: a.label,
              })),
            ]}
          />
        </label>
        <label htmlFor="sortSelect">
          <span>{t("sortLabel")}</span>
          <Select
            id="sortSelect"
            getPopupContainer={(node) => node.parentElement}
            value={state.sort === "stars" ? "rank" : state.sort}
            onChange={(sort) => update((s) => ({ ...s, sort }))}
            options={[
              ...(state.discipline !== "all"
                ? [["fit", zh ? "专业适用优先" : "Discipline fit first"]]
                : []),
              ["rank", "Stars"],
              ["installs", t("sortInstalls")],
              ["delta7", t("sortDelta7")],
              ["newest", t("sortNewest")],
              ["updated", t("sortUpdated")],
              ["trend", t("sortTrend")],
              ["delta30", t("sortDelta30")],
            ].map(([value, label]) => ({
              value,
              label,
            }))}
          />
        </label>
      </div>

      <div className="filter-quick-section">
        <span className="filter-quick-heading">
          {zh ? "快捷筛选" : "Quick filters"}
        </span>
        <div className="filter-toggle-grid">
          <Button
            aria-label={t("favoritesOnly")}
            data-testid="favorites-only"
            className="filter-grid-btn"
            icon={
              state.favOnly ? (
                <StarFilled aria-hidden="true" />
              ) : (
                <StarOutlined aria-hidden="true" />
              )
            }
            type={state.favOnly ? "primary" : "default"}
            aria-pressed={state.favOnly}
            onClick={() => update((s) => ({ ...s, favOnly: !s.favOnly }))}
          >
            <span className="favorite-filter-label">{t("favoritesOnly")}</span>
            <Tag variant="borderless">{state.favorites.length}</Tag>
          </Button>

          <Button
            aria-label={t("recentOnly")}
            data-testid="recent-only"
            className="filter-grid-btn"
            icon={<HistoryOutlined aria-hidden="true" />}
            type={state.recentOnly ? "primary" : "default"}
            aria-pressed={Boolean(state.recentOnly)}
            disabled={!(state.recent?.length > 0) && !state.recentOnly}
            onClick={() => update((s) => ({ ...s, recentOnly: !s.recentOnly }))}
          >
            <span className="favorite-filter-label">{t("recentOnly")}</span>
            <Tag variant="borderless">{(state.recent || []).length}</Tag>
          </Button>

          <Button
            aria-label={t("activeOnly")}
            data-testid="active-only"
            className="filter-grid-btn"
            icon={<ThunderboltOutlined aria-hidden="true" />}
            type={state.activeOnly ? "primary" : "default"}
            aria-pressed={Boolean(state.activeOnly)}
            onClick={() => update((s) => ({ ...s, activeOnly: !s.activeOnly }))}
          >
            <span className="favorite-filter-label">{t("activeOnly")}</span>
          </Button>

          <Button
            aria-label={zh ? "仅看实测案例" : "Verified cases only"}
            data-testid="cases-only"
            className="filter-grid-btn"
            type={state.casesOnly ? "primary" : "default"}
            aria-pressed={Boolean(state.casesOnly)}
            onClick={() => update((s) => ({ ...s, casesOnly: !s.casesOnly }))}
          >
            <i className="case-trust-dot" aria-hidden="true" />
            <span className="favorite-filter-label">
              {zh ? "仅看实测案例" : "Verified cases"}
            </span>
          </Button>
        </div>
      </div>

      <div className="filter-quick-section filter-scope-section">
        <span className="filter-quick-heading">{zh ? "收录范围" : "Scope"}</span>
        <ScopeOptions {...{ state, update, relatedCount }} />
      </div>
    </div>
  );
}
