import { studioPreview } from "../palette";
import { DisciplineEvidence } from "./DisciplineEvidence";
import React, { useEffect, useMemo, useRef, useState } from "react";
import installationDetails from "../../config/installation-details.json";
import { Descriptions, Space, Tag } from "antd";
import { RESEARCH_TASKS, matchesResearchTask } from "../domain";
import { DISCIPLINES, disciplineFit } from "../disciplines";
import { trackEvent } from "../analytics";
import { QualityBadges } from "./RepositoryViews";
import { filterPublicSignals, installMetricFor } from "../practical";
import { SummaryText } from "./PracticalInfo";
import { InstallationRequirements } from "./InstallationRequirements";
import { SkillUsageGuide } from "./SkillUsageGuide";
import { SubskillsExplorer } from "./SubskillsExplorer";

export function RepositoryDrawer({
  item,
  items,
  allItems = items,
  state,
  update,
  onQuickCompare,
  onOpenGuide,
  onOpenShop,
  t,
  fmt,
}) {
  const contentRef = useRef(null);
  const [activeSubskill, setActiveSubskill] = useState(null);
  const similarSkills = useMemo(() => {
    if (!item) return [];
    const itemTasks = RESEARCH_TASKS.filter((task) =>
      matchesResearchTask(item, task),
    );
    const itemDiscs = DISCIPLINES.filter(
      (d) => disciplineFit(item, { discipline: d.id, major: "all" }) === "specific",
    ).map((d) => d.id);
    const pool = (allItems || items).filter(
      (c) => c.repository_kind === "skill" && c.repo !== item.repo && !c.stale,
    );
    return pool
      .map((cand) => {
        let score = 0;
        for (const task of itemTasks) {
          if (matchesResearchTask(cand, task)) score += 32;
        }
        for (const did of itemDiscs) {
          if (disciplineFit(cand, { discipline: did, major: "all" }) === "specific") {
            score += 26;
          }
        }
        const webFriendly =
          !cand.language || ["Markdown", "TeX", "HTML"].includes(cand.language);
        if (webFriendly) score += 8;
        score += Math.min(14, Math.log10(Math.max(10, cand.stars || 10)) * 3.2);
        return { cand, score, webFriendly };
      })
      .filter((x) => x.score >= 28)
      .sort((a, b) => b.score - a.score || (b.cand.stars || 0) - (a.cand.stars || 0))
      .slice(0, 3);
  }, [item, allItems, items]);

  useEffect(() => {
    setActiveSubskill(null);
    const body = contentRef.current?.closest(".ant-drawer-body");
    const section = contentRef.current?.closest(".studio-detail");
    if (body) body.scrollTop = 0;
    section?.classList.remove("is-scrolled");
    contentRef.current?.querySelectorAll("details[open]").forEach((details) => {
      details.open = false;
    });
    if (!body || !section) return undefined;
    const onScroll = () => {
      section.classList.toggle("is-scrolled", body.scrollTop > 4);
    };
    body.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      body.removeEventListener("scroll", onScroll);
      section.classList.remove("is-scrolled");
    };
  }, [item?.repo]);

  if (!item) return null;

  const delta = item.star_delta_7d || 0;
  const publicSignals = filterPublicSignals(item.precision_signals);
  const installInfo = installMetricFor(item, state.lang);
  const details = [
    ...(installInfo
      ? [
          {
            key: "installs",
            label: state.lang === "zh" ? "下载量" : "Downloads",
            children: installInfo.detail,
          },
        ]
      : []),
    {
      key: "topics",
      label: t("drTopics"),
      children: (
        <Space size={[4, 4]} wrap>
          {item.topics?.length
            ? item.topics.map((topic) => <Tag key={topic}>{topic}</Tag>)
            : "—"}
        </Space>
      ),
    },
    {
      key: "signals",
      label: t("drSignals"),
      children: (
        <Space size={[4, 4]} wrap>
          {publicSignals.length
            ? publicSignals.map((signal) => <Tag key={signal}>{signal}</Tag>)
            : "—"}
        </Space>
      ),
    },
    {
      key: "issues",
      label: t("drIssues"),
      children: fmt(item.open_issues),
    },
    {
      key: "language",
      label: t("drLanguage"),
      children: item.language || "—",
    },
    {
      key: "created",
      label: t("drCreated"),
      children: item.created_date || "—",
    },
    {
      key: "delta30",
      label: t("drDelta30d"),
      children: fmt(item.star_delta_30d ?? item.star_delta_7d ?? 0),
    },
  ];

  return (
    <div ref={contentRef} className="drawer-content" key={item.repo}>
      <section className="drawer-module-card drawer-overview-card">
        <SummaryText item={item} t={t} lang={state.lang} full />
        <div className="drawer-inline-metrics" data-testid="drawer-inline-metrics">
          <span>★ {fmt(item.stars)}</span>
          {installInfo && <span title={installInfo.detail}>↓ {installInfo.compact}</span>}
          {item.has_7d_baseline && delta > 0 && (
            <span className="is-growth">
              {t("shortDelta7")} +{fmt(delta)}
            </span>
          )}
          {item.license?.spdx_id && item.license.spdx_id !== "NOASSERTION" && (
            <span>{item.license.spdx_id}</span>
          )}
          {item.last_push_date && (
            <span>
              {item.last_push_date} {state.lang === "zh" ? "更新" : "updated"}
            </span>
          )}
        </div>
      </section>
      {Boolean(state.query?.trim()) && (
        <SubskillsExplorer
          item={item}
          lang={state.lang}
          initialFilter={state.query}
          activeSubskill={activeSubskill}
          onSelectSubskill={setActiveSubskill}
        />
      )}
      <SkillUsageGuide
        item={item}
        lang={state.lang}
        t={t}
        preferredAgent={state.agent}
        detailsInfo={installationDetails[item.repo]}
        onOpenGuide={onOpenGuide}
        onOpenShop={onOpenShop}
        activeSubskill={activeSubskill}
        onClearSubskill={() => setActiveSubskill(null)}
      />
      {!state.query?.trim() && (
        <SubskillsExplorer
          item={item}
          lang={state.lang}
          initialFilter={state.query}
          activeSubskill={activeSubskill}
          onSelectSubskill={setActiveSubskill}
        />
      )}
      {!studioPreview && (
      <dl className="drawer-health drawer-overview-metrics drawer-module-card">
        <div>
          <dt>Stars</dt>
          <dd>{fmt(item.stars)}</dd>
        </div>
        {installInfo && (
          <div>
            <dt>{state.lang === "zh" ? "下载量" : "Downloads"}</dt>
            <dd title={installInfo.detail}>{installInfo.compact}</dd>
          </div>
        )}
        <div>
          <dt>{t("shortDelta7")}</dt>
          <dd>{item.has_7d_baseline === false ? "—" : delta ? `${delta > 0 ? "+" : ""}${fmt(delta)}` : item.has_7d_baseline ? "0" : "—"}</dd>
        </div>
        <div>
          <dt>{t("drPushed")}</dt>
          <dd>
            <time dateTime={item.last_push_date}>
              {item.last_push_date || "—"}
            </time>
          </dd>
        </div>
        <div>
          <dt>{t("drLicense")}</dt>
          <dd title={item.license?.name}>
            {item.license?.spdx_id && item.license.spdx_id !== "NOASSERTION"
              ? item.license.spdx_id
              : item.license?.name || "—"}
          </dd>
        </div>
      </dl>
      )}
      {!studioPreview && <DisciplineEvidence item={item} state={state} />}
      {similarSkills.length > 0 && (
        <section
          className="drawer-alternatives"
          data-testid="drawer-alternatives"
          aria-label={
            state.lang === "zh" ? "同类工具" : "Similar verified Skills"
          }
        >
          <div className="drawer-alternatives-head">
            {studioPreview ? (
              <div className="studio-step-heading">
                <span className="studio-step-pill">
                  {state.lang === "zh" ? "同类工具" : "SIMILAR"}
                </span>
                <h4 className="studio-step-title">
                  {state.lang === "zh"
                    ? "功能相近的其他开源 Skills"
                    : "Similar Verified Skills"}
                </h4>
              </div>
            ) : (
              <>
                <div className="drawer-alternatives-title-stack">
                  <span className="drawer-step-kicker">
                    {state.lang === "zh" ? "ALTERNATIVES · 同类工具" : "ALTERNATIVES"}
                  </span>
                  <h4>
                    {state.lang === "zh"
                      ? "同类工具"
                      : "Similar Verified Skills"}
                  </h4>
                </div>
                <span>
                  {state.lang === "zh"
                    ? "功能相近的其他开源 Skills"
                    : "Switch to another verified Skill for the same workflow"}
                </span>
              </>
            )}
          </div>
          <div className="drawer-alternatives-grid">
            {similarSkills.map(({ cand }) => (
              <div
                key={cand.repo}
                className="drawer-alt-card"
                data-testid="drawer-alt-card"
              >
                <button
                  type="button"
                  className="drawer-alt-main"
                  onClick={() => {
                    trackEvent("click_drawer_alternative", {
                      from: item.repo,
                      to: cand.repo,
                    });
                    update((s) => ({ ...s, repo: cand.repo }));
                  }}
                >
                  <div className="drawer-alt-top">
                    <strong>{cand.repo.split("/").pop()}</strong>
                    <span className="drawer-alt-meta">
                      <span>★ {fmt(cand.stars)}</span>
                    </span>
                  </div>
                  <p>
                    {(state.lang === "zh" && cand.curated_use_zh) ||
                      cand.description ||
                      t("noDescription")}
                  </p>
                </button>
                {onQuickCompare && (
                  <button
                    type="button"
                    className="drawer-alt-pk"
                    data-testid="drawer-alt-compare"
                    onClick={() => {
                      trackEvent("quick_compare_alternative", {
                        from: item.repo,
                        to: cand.repo,
                      });
                      onQuickCompare(item.repo, cand.repo);
                    }}
                  >
                    {state.lang === "zh" ? "⇄ 与当前项目对比" : "⇄ Compare side by side"}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      <details className="drawer-more">
        <summary>{t("moreRepositoryDetails")}</summary>
        <InstallationRequirements
          item={item}
          lang={state.lang}
          t={t}
          detailsInfo={installationDetails[item.repo]}
        />
        <QualityBadges item={item} t={t} />
        <Descriptions column={1} bordered size="small" items={details} />
      </details>
    </div>
  );
}
