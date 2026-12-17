import { installationFor, installMetricFor, reviewedInstallSnapshot } from "../practical";
import React, { useState } from "react";
import { Modal, Tag, Tooltip } from "antd";
import { DownloadOutlined, StarOutlined } from "@ant-design/icons";
import { copyText } from "../clipboard";
import { useFeedback } from "./FeedbackProvider";
import { trackEvent } from "../analytics";
import { ComparisonChart } from "./TrendCharts";
import { PlatformTags } from "./PracticalInfo";
import { InstallationActions } from "./InstallationActions";
import { EditorialReviewNotice } from "./EditorialReviewNotice";
import {
  RESEARCH_TASKS,
  matchesResearchTask,
  safeExternalUrl,
} from "../domain";
import { deriveSetupThresholds } from "../usageGuide";
import installationDetails from "../../config/installation-details.json";
const labels = {
  analyze:"taskAnalyze",
  compute:"taskCompute",
  find: "taskFind",
  read: "taskRead",
  write: "taskWrite",
  figures: "taskFigures",
  reproduce: "taskReproduce",
  review: "taskReview",
};
export default function ComparisonDialog({
  open,
  onClose,
  onRemove,
  onOpenRepo,
  repos,
  items = [],
  lang = "zh",
  history,
  t,
}) {
  const message = useFeedback();
  const [copiedRepo, setCopiedRepo] = useState("");
  const fmt = (value) =>
    new Intl.NumberFormat(lang === "zh" ? "zh-CN" : "en-US").format(value || 0);
  const copyClientSetup = async (repo) => {
    const text =
      lang === "zh"
        ? `请帮我把这个科研 Skill 仓库下载并配置到当前工作区的 skills 目录中，装好后确认已生效并告诉我第一步怎么用：https://github.com/${repo}`
        : `Please download and configure this research Skill into my current workspace's skills directory, verify it is active, and show me how to start: https://github.com/${repo}`;
    try {
      await copyText(text);
      setCopiedRepo(repo);
      trackEvent("copy_client_auto_install", { repo, slot: "comparison" });
      message.success(
        lang === "zh"
          ? "已复制客户端安装口令，粘贴到 AI 客户端对话框即可自动安装"
          : "Client setup prompt copied",
      );
      window.setTimeout(() => {
        setCopiedRepo((cur) => (cur === repo ? "" : cur));
      }, 1800);
    } catch {
      message.error(t("copyFailed"));
    }
  };
  const selected = repos
    .map((repo) => items.find((item) => item.repo === repo))
    .filter(Boolean);
  const rows = [
    [
      "compareTasks",
      (item) => {
        const tasks = RESEARCH_TASKS.filter((task) =>
          matchesResearchTask(item, task),
        );
        return tasks.length
          ? tasks.map((task) => <Tag key={task.id}>{t(labels[task.id])}</Tag>)
          : t("compareUnknown");
      },
    ],
    ["agentLabel", (item) => <PlatformTags item={item} t={t} />],
    [
      "installation",
      (item) => (
        <>
          <InstallationActions item={item} lang={lang} t={t} />
          <EditorialReviewNotice repo={item.repo} t={t} lang={lang} />
        </>
      ),
    ],
    [
      "installEnvironment",
      (item) => {
        const curatedEnv = installationDetails[item.repo]?.[`environment_${lang}`];
        if (curatedEnv) return curatedEnv;
        const thresholds = deriveSetupThresholds(
          item,
          installationFor(item),
          installationDetails[item.repo],
          lang,
        );
        if (!thresholds.length) return t("compareUnknown");
        return (
          <div className="comparison-thresholds" data-testid="comparison-thresholds">
            {thresholds.map((b) => (
              <span
                key={b.id}
                className={`threshold-pill threshold-${b.tone || "easy"}`}
              >
                {b.label}
              </span>
            ))}
          </div>
        );
      },
    ],
    [
      "installDependencies",
      (item) =>
        installationDetails[item.repo]?.[`dependencies_${lang}`] ||
        t("compareUnknown"),
    ],
    [
      "compareMaintenance",
      (item) => (
        <>
          <Tooltip title={t("staleReason")}>
            <Tag color={item.stale ? "red" : undefined}>
              {item.stale
                ? t("staleTag")
                : item.last_push_date
                  ? t("compareNotFlagged")
                  : t("compareUnknown")}
            </Tag>
          </Tooltip>
          <div className="muted">
            {t("compareLastPush")}: {item.last_push_date || "—"}
          </div>
        </>
      ),
    ],
    [
      "docsChecked",
      (item) => {
        const install = installationFor(item),
          snapshot = reviewedInstallSnapshot(item, installationDetails[item.repo]);
        return install.reviewed_at ? (
          <>
            {install.reviewed_at}
            {snapshot && (
              <div>
                <a
                  href={snapshot}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("installSnapshot")} ↗
                </a>
              </div>
            )}
          </>
        ) : (
          t("compareUnknown")
        );
      },
    ],
  ];
  return (
    <Modal
      title={t("compareTitle")}
      open={open}
      onCancel={onClose}
      footer={null}
      width={1080}
    >
      <p className="muted">{t("compareTasksHint")}</p>
      <div
        className="comparison-scroll"
        tabIndex={0}
        role="region"
        aria-label={t("compareTitle")}
      >
        <table
          className="comparison-matrix"
          style={{ minWidth: 150 + selected.length * 250 }}
        >
          <thead>
            <tr>
              <th scope="col">{t("compareTitle")}</th>
              {selected.map((item) => {
                const license =
                  item.license?.spdx_id && item.license.spdx_id !== "NOASSERTION"
                    ? item.license.spdx_id
                    : item.license?.name || "";
                const delta = item.has_7d_baseline === false ? 0 : item.star_delta_7d || 0;
                return (
                  <th scope="col" key={item.repo}>
                    <div className="comparison-col-header">
                      <a
                        href={
                          safeExternalUrl(item.url) ||
                          `https://github.com/${item.repo}`
                        }
                        target="_blank"
                        rel="noreferrer"
                      >
                        {item.repo} ↗
                      </a>
                      {onRemove && (
                        <button
                          type="button"
                          className="comparison-remove-btn"
                          aria-label={
                            lang === "zh"
                              ? `从对比移除 ${item.repo}`
                              : `Remove ${item.repo} from comparison`
                          }
                          onClick={() => onRemove(item.repo)}
                        >
                          ×
                        </button>
                      )}
                    </div>
                    <div className="comparison-col-metrics">
                      <Tooltip
                        title={
                          lang === "zh"
                            ? `GitHub 星标（Stars）：${fmt(item.stars)}`
                            : `GitHub Stars: ${fmt(item.stars)}`
                        }
                      >
                        <span className="comparison-col-stars">
                          <StarOutlined
                            className="card-metric-icon"
                            aria-hidden="true"
                          />{" "}
                          {fmt(item.stars)}
                        </span>
                      </Tooltip>
                      {(() => {
                        const info = installMetricFor(item, lang);
                        if (!info) return null;
                        return (
                          <Tooltip title={info.tooltip}>
                            <span className="comparison-col-installs">
                              <DownloadOutlined
                                className="card-metric-icon"
                                aria-hidden="true"
                              />{" "}
                              {info.compact}
                            </span>
                          </Tooltip>
                        );
                      })()}
                      {item.skills_count > 0 && (
                        <span>
                          {item.skills_count}
                          {item.skills_count_complete === false ? "+" : ""}{" "}
                          {item.skills_count === 1 && item.skills_count_complete !== false
                            ? "skill"
                            : "skills"}
                        </span>
                      )}
                      {delta !== 0 && (
                        <span className="comparison-col-delta">
                          {lang === "zh" ? "7日 " : "7d "}
                          {delta > 0 ? "+" : ""}
                          {fmt(delta)}
                        </span>
                      )}
                      {license && <span>{license}</span>}
                    </div>
                    {((lang === "zh" ? item.curated_use_zh : item.curated_use_en) ||
                      item.description) && (
                      <div className="comparison-col-summary">
                        {(lang === "zh" ? item.curated_use_zh : item.curated_use_en) ||
                          item.description}
                      </div>
                    )}
                    <div className="comparison-header-actions">
                      {item.repository_kind === "skill" && (
                        <button
                          type="button"
                          className={`comparison-copy-client-btn${copiedRepo === item.repo ? " is-copied" : ""}`}
                          data-testid="comparison-copy-client"
                          onClick={() => copyClientSetup(item.repo)}
                        >
                          {copiedRepo === item.repo
                            ? lang === "zh"
                              ? "✓ 已复制口令"
                              : "✓ Copied"
                            : lang === "zh"
                              ? "复制客户端口令"
                              : "Copy client setup"}
                        </button>
                      )}
                      {onOpenRepo && (
                        <button
                          type="button"
                          className="comparison-open-guide-btn"
                          data-testid="comparison-open-guide"
                          onClick={() => onOpenRepo(item.repo)}
                        >
                          {lang === "zh"
                            ? "查看上手详情 ›"
                            : "Setup guide ›"}
                        </button>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map(([key, render]) => (
              <tr key={key} data-compare-field={key}>
                <th scope="row">{t(key)}</th>
                {selected.map((item) => (
                  <td key={item.repo}>{render(item)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>{t("compareGrowth")}</h3>
      <p className="muted">{t("compareHint")}</p>
      <ComparisonChart repos={repos} history={history} t={t} />
    </Modal>
  );
}
