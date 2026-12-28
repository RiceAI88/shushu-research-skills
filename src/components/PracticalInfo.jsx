import { studioPreview } from "../palette";
import React from "react";
import { SearchHighlight } from "./SearchHighlight";
import { Button, Space, Tag, Tooltip } from "antd";
import { CopyOutlined } from "@ant-design/icons";
import {
  AGENT_PLATFORMS,
  detectAgents,
  isWebAiReady,
  safeExternalUrl,
} from "../domain";
import { EDITORIAL_CONTENT, installationFor } from "../practical";
import { useFeedback } from "./FeedbackProvider";
import { copyText } from "../clipboard";
import { detectPrimaryRechargePlatform, emitRechargeIntent } from "../usageGuide";
const HAS_CHINESE_RE = /[\u4e00-\u9fff]/;

// 在无搜索词高亮时为中英文粘连文本补充标准半角间距（如 "符合nature论文" -> "符合 nature 论文"）
function polishZhSpacing(str) {
  if (!str) return "";
  return String(str)
    .replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, "$1 $2")
    .replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g, "$1 $2");
}

export function SummaryText({ item, t, query = "", full = false, lang = "" }) {
  const [showOrig, setShowOrig] = React.useState(false);
  React.useEffect(() => {
    setShowOrig(false);
  }, [item?.repo]);
  const rawDesc = item.description || "";
  const curatedZh = item.curated_use_zh || "";
  const showCuratedZh =
    lang === "zh" &&
    Boolean(curatedZh) &&
    curatedZh.trim() !== rawDesc.trim();
  const description = showCuratedZh && !rawDesc.trim() ? null : (
      <p
        className={full ? "description-full" : "description-clamp"}
        title={full ? undefined : rawDesc}
      >
        <SearchHighlight
          text={rawDesc || t("noDescription")}
          query={query}
        />
      </p>
  );
  const inlineOriginalToggle = Boolean(studioPreview && showCuratedZh && full && description);
  return (
    <div
      className={`practical-description${showCuratedZh ? " has-curated-use" : ""}`}
    >
      {showCuratedZh && (
        <div className={inlineOriginalToggle ? "curated-use-row-inline" : undefined}>
          <div
            className="curated-use-line"
            data-testid="card-cn-summary"
            title={full ? undefined : curatedZh}
            style={inlineOriginalToggle ? { display: "inline" } : undefined}
          >
            <SearchHighlight
              text={query ? curatedZh : polishZhSpacing(curatedZh)}
              query={query}
            />
          </div>
          {inlineOriginalToggle && (
            <button
              type="button"
              className="studio-original-inline-btn"
              aria-expanded={showOrig}
              onClick={() => setShowOrig((v) => !v)}
            >
              {showOrig ? "收起原文" : "原文 +"}
            </button>
          )}
        </div>
      )}
      {inlineOriginalToggle ? (
        showOrig ? <div className="studio-original-expanded">{description}</div> : null
      ) : description}
    </div>
  );
}
export function dedupePlatformLabels(rawLabels) {
  const unique = [];
  const seenCompact = new Set();
  for (const label of rawLabels) {
    const clean = String(label || "").trim();
    if (!clean) continue;
    // 归一化空格、连字符与下划线，避免 "Claude Code" 与 "claude-code" 重复出现
    const compactKey = clean.toLowerCase().replace(/[-_\s]+/g, "");
    if (!compactKey || seenCompact.has(compactKey)) continue;
    seenCompact.add(compactKey);
    unique.push(clean);
  }
  // Drop shorter generic labels when a more specific official name is already present
  // (e.g. "Gemini" when "Gemini CLI" is listed, or "Antigravity" when "Google Antigravity" is listed).
  return unique.filter((label) => {
    const lower = label.toLowerCase().replace(/[-_]+/g, " ");
    return !unique.some((other) => {
      const otherLower = other.toLowerCase().replace(/[-_]+/g, " ");
      if (otherLower === lower || otherLower.length <= lower.length) return false;
      return (
        otherLower.startsWith(lower + " ") ||
        otherLower.endsWith(" " + lower)
      );
    });
  });
}
export function PlatformTags({ item, t, compact = false, maxVisible = 0 }) {
  const [expanded, setExpanded] = React.useState(false);
  React.useEffect(() => {
    setExpanded(false);
  }, [item?.repo]);
  const agents = detectAgents(item);
  const labels = dedupePlatformLabels([
    ...agents.map(
      (id) => AGENT_PLATFORMS.find((agent) => agent.id === id)?.label || id,
    ),
    ...(item.documented_platform_names || []),
  ]);
  if (compact) {
    const pairText = labels.slice(0, 2).join(" · ");
    const shownCount =
      labels.length >= 2 && pairText.length > 20 ? 1 : Math.min(2, labels.length);
    const overflow = labels.length - shownCount;
    return (
      <Tooltip title={labels.join(" · ") || t("platformUnspecifiedHint")}>
        <span className="card-platforms">
          {labels.slice(0, shownCount).join(" · ") || t("agentGeneral")}
          {overflow > 0 && ` +${overflow}`}
        </span>
      </Tooltip>
    );
  }
  const verified = Boolean(EDITORIAL_CONTENT.platforms[item.repo]);
  const shouldFold = maxVisible > 0 && !expanded && labels.length > maxVisible;
  const visibleLabels = shouldFold ? labels.slice(0, maxVisible) : labels;
  const hiddenCount = labels.length - visibleLabels.length;
  return (
    <Tooltip
      title={t(
        !labels.length
          ? "platformUnspecifiedHint"
          : verified
            ? "platformDocumented"
            : "platformInferred",
      )}
    >
      <Space size={[4, 4]} wrap className="platform-tags">
        {visibleLabels.length ? (
          <>
            {visibleLabels.map((label) => (
              <Tag key={label}>
                {label}
              </Tag>
            ))}
            {hiddenCount > 0 && (
              <button
                type="button"
                className="platform-tags-more"
                onClick={() => setExpanded(true)}
              >
                +{hiddenCount}
              </button>
            )}
          </>
        ) : (
          <Tag>{t("agentGeneral")}</Tag>
        )}
      </Space>
    </Tooltip>
  );
}
export function InstallationMode({
  item,
  t,
  lang = "zh",
  short = false,
  cardEntry = false,
}) {
  if (cardEntry) {
    if (!isWebAiReady(item)) return null;
    const zh = lang === "zh";
    return (
      <Tooltip
        title={
          zh
            ? "免命令行安装 · 可直接复制到网页版 AI 对话使用"
            : "Zero-install · Works directly in Web AI chat"
        }
      >
        <span
          className="card-web-badge"
          data-testid="installation-mode"
        >
          {zh ? "网页直用" : "Web AI"}
        </span>
      </Tooltip>
    );
  }
  const installation = installationFor(item);
  const label = t(
    {
      command: "installCommandMode",
      manual: "installManualMode",
      docs: "installUnknownMode",
      reference: "installReferenceMode",
    }[installation.mode],
  );
  return (
    <Tooltip title={label}>
      <Tag
        className={`install-mode install-mode-${installation.mode}`}
        data-testid="installation-mode"
        tabIndex={0}
      >
        {short
          ? t(
              {
                command: "installShortCommand",
                manual: "installShortManual",
                docs: "installPendingShort",
                reference: "installShortReference",
              }[installation.mode],
            )
          : label}
      </Tag>
    </Tooltip>
  );
}

export function CopyInstallButton({
  item,
  t,
  iconOnly = false,
  primary = false,
}) {
  const installation = installationFor(item);
  const message = useFeedback();
  if (!installation.command) return null;
  return (
    <Tooltip title={t("copyInstall")}>
      <Button
        type={primary ? "primary" : iconOnly ? "text" : "default"}
        size="small"
        icon={<CopyOutlined aria-hidden="true" />}
        aria-label={t("copyInstall")}
        data-install={item.repo}
        onClick={async (event) => {
          event.stopPropagation();
          try {
            await copyText(installation.command);
            message.success(t("toastCopiedInstall"));
            emitRechargeIntent({
              reason: "copy_install",
              platform: detectPrimaryRechargePlatform(item),
              repo: item.repo,
            });
          } catch {
            message.error(t("copyFailed"));
          }
        }}
      >
        {!iconOnly && t("copyInstall")}
      </Button>
    </Tooltip>
  );
}
