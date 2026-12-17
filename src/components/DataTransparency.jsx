import { Reveal } from "./SiteMotion";
import { DISCIPLINES } from "../disciplines";
import { RESEARCH_TASKS } from "../domain";
import React from "react";

export function DataTransparency({ t, base, lang = "zh", children }) {
  const [open, setOpen] = React.useState(false);
  const zh = lang === "zh";
  return (
    <Reveal
      as="section"
      className="data-transparency"
      data-testid="data-transparency"
      aria-labelledby="transparencyHeading"
    >
      <h2 id="transparencyHeading">
        <button type="button" aria-expanded={open} aria-controls="ranking-method"
          onClick={() => setOpen(value => !value)}>
          {t("transparencyTitle")}
          <span>{open ? (zh ? "收起" : "Collapse") : (zh ? "展开详情" : "View details")}
            <svg className={`dropdown-caret${open ? " is-open" : ""}`} width="12" height="12"
              viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M2.5 4.5L6 8l3.5-3.5" />
            </svg>
          </span>
        </button>
      </h2>
      {children}
      <div id="ranking-method" hidden={!open}>
        <p>
          <strong>{t("rankingBasis")}</strong> {t("rankingBasisCopy")}
        </p>
        <p>
          <strong>{t("dataSource")}</strong> {t("dataSourceCopy")}
        </p>
        <a href={base + "docs/methodology.md"}>{t("fullMethodology")}</a>
        <nav
          className="seo-topic-directory"
          data-testid="seo-topic-directory"
          aria-label={zh ? "学科与任务专题索引" : "Discipline & task directories"}
        >
          <div className="seo-topic-row">
            <strong>{zh ? "学科专题：" : "Disciplines:"}</strong>
            {DISCIPLINES.map((d) => (
              <a key={d.id} href={`${base}disciplines/${d.id}/`}>
                {d[lang] || d.zh}
              </a>
            ))}
          </div>
          <div className="seo-topic-row">
            <strong>{zh ? "任务专题：" : "Research tasks:"}</strong>
            {RESEARCH_TASKS.map((task) => (
              <a key={task.id} href={`${base}topics/${task.id}/`}>
                {t("task" + task.id[0].toUpperCase() + task.id.slice(1))}
              </a>
            ))}
          </div>
        </nav>
      </div>
    </Reveal>
  );
}
