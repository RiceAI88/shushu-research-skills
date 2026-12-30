import OutputCase from "./OutputCase";
import { outputCase } from "../outputCases";
import { studioPreview } from "../palette";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button, Select } from "antd";
import { CheckOutlined, CopyOutlined, LaptopOutlined } from "@ant-design/icons";
import { installationFor, clientInstallPrompt } from "../practical";
import {
  applyPromptPlaceholders,
  classifyInstallLocation,
  deriveSetupThresholds,
  drawerRechargePitchFor,
  drawerSupportHintsFor,
  emitRechargeIntent,
  extractEditablePlaceholders,
  usagePromptFor,
} from "../usageGuide";
import { AGENT_PLATFORMS, detectAgents } from "../domain";
import { trackEvent } from "../analytics";
import { PlatformTags, InstallationMode } from "./PracticalInfo";
import { InstallationActions } from "./InstallationActions";
import { OutputPreviewCard } from "./OutputPreviewCard";
import { SkillPreviewVisual } from "./SkillPreviewVisual";
import { FEATURED_DISCOVER_SKILLS } from "../discoverData";
import { useFeedback } from "./FeedbackProvider";
import { copyText } from "../clipboard";

// 将提示词中的【占位符】或 [placeholder] 高亮；可编辑槽位支持点击聚焦输入框并实时预览替换结果
function renderPromptWithPlaceholders(text, editableSet, slotValues = {}, onFocusToken) {
  const parts = String(text || "").split(/(【[^】]+】|\[[^\]]+\])/g);
  return parts.map((part, index) => {
    if (!/^(?:【[^】]+】|\[[^\]]+\])$/.test(part)) {
      return <React.Fragment key={index}>{part}</React.Fragment>;
    }
    if (editableSet?.has(part) && onFocusToken) {
      const filled = String(slotValues[part] ?? "").trim();
      const installTabsRef = useRef(null);
  const [installThumb, setInstallThumb] = useState({ x: 0, w: 0, ready: false });

  useLayoutEffect(() => {
    const box = installTabsRef.current;
    if (!box) return undefined;
    const measure = () => {
      const active = box.querySelector('[aria-selected="true"]');
      if (!active) return;
      setInstallThumb({ x: active.offsetLeft, w: active.offsetWidth, ready: true });
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(box);
    return () => ro?.disconnect();
  }, [installTab, mirrorCmd, zh, item?.repo]);

  return (
        <button
          key={index}
          type="button"
          className={`prompt-placeholder is-editable${filled ? " is-filled" : ""}`}
          onClick={() => onFocusToken(part)}
          title={filled ? part : undefined}
        >
          {filled || part}
        </button>
      );
    }
    const installTabsRef = useRef(null);
  const [installThumb, setInstallThumb] = useState({ x: 0, w: 0, ready: false });

  useLayoutEffect(() => {
    const box = installTabsRef.current;
    if (!box) return undefined;
    const measure = () => {
      const active = box.querySelector('[aria-selected="true"]');
      if (!active) return;
      setInstallThumb({ x: active.offsetLeft, w: active.offsetWidth, ready: true });
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(box);
    return () => ro?.disconnect();
  }, [installTab, mirrorCmd, zh, item?.repo]);

  return (
      <mark key={index} className="prompt-placeholder">
        {part}
      </mark>
    );
  });
}

const CLIENT_KEY = "prs-install-client";
const EnvironmentStep = studioPreview ? "details" : "div";
const EnvironmentHeading = studioPreview ? "summary" : "div";

export function SkillUsageGuide({
  item,
  lang,
  t,
  preferredAgent = "all",
  detailsInfo = {},
  onOpenGuide,
  onOpenShop,
  activeSubskill = null,
  onClearSubskill,
}) {
  const zh = lang === "zh";
  const message = useFeedback();
  const [copiedKey, setCopiedKey] = useState("");
  const [postCopyTip, setPostCopyTip] = useState(false);
  const [manual, setManual] = useState("");
  const [slotValues, setSlotValues] = useState({});
  const [installTab, setInstallTab] = useState("client");
  const slotInputRefs = useRef({});
  useEffect(() => {
    setSlotValues({});
  }, [item?.repo, lang, activeSubskill?.p]);
  useEffect(() => {
    setManual("");
    setInstallTab("client");
    setPostCopyTip(false);
  }, [item?.repo]);

  const installation = installationFor(item);
  const location = classifyInstallLocation(installation, lang);
  const thresholds = deriveSetupThresholds(item, installation, detailsInfo, lang);
  const supportHints = drawerSupportHintsFor(item, installation, thresholds);
  const rechargePitch = drawerRechargePitchFor(item, preferredAgent, lang);
  const baseExample = usagePromptFor(item, lang);
  const example = activeSubskill
    ? {
        scenario: activeSubskill.n,
        prompt: zh
          ? `请使用 ${item.repo} 技能库中的 ${activeSubskill.n} 子技能，处理当前目录下的【你的论文或数据文件】，按该技能规范输出结构化结果。`
          : `Using the ${activeSubskill.n} sub-skill from ${item.repo}, process [your manuscript or data file] in this folder and output structured results.`,
        output: zh
          ? `调用「${activeSubskill.n}」子技能规范完成当前课题任务。`
          : `Executes the ${activeSubskill.n} sub-skill workflow on your local files.`,
        isCurated: true,
      }
    : baseExample;
  const [savedClient, setSavedClient] = useState(() => {
    try { return localStorage.getItem(CLIENT_KEY) || ""; } catch { return ""; }
  });
  const agents = detectAgents(item);
  const clients = AGENT_PLATFORMS.filter(a => a.id !== "mcp" && agents.includes(a.id));
  const client = clients.find(a => a.id === savedClient) || clients.find(a => a.id === preferredAgent) || (clients.length === 1 ? clients[0] : null);
  const clientName = client?.label || (zh ? "你的 AI 客户端" : "your AI client");
  const clientAutoInstallPrompt = (client
    ? (zh ? `我使用的是 ${client.label}。` : `I use ${client.label}. `)
    : "") + clientInstallPrompt(item.repo, lang);
  const editableSlots = extractEditablePlaceholders(example.prompt, item);
  const editableTokenSet = new Set(editableSlots.map((s) => s.token));
  const filledUsagePrompt = applyPromptPlaceholders(example.prompt, slotValues);
  const hasFilledSlot = editableSlots.some((s) => String(slotValues[s.token] ?? "").trim());
  const isReference = installation.mode === "reference";
  const envText = detailsInfo[`environment_${lang}`];
  const depText = detailsInfo[`dependencies_${lang}`];
  const rawCmd = String(installation?.command || "").trim();
  const clientLabel = zh ? "常用客户端" : "Preferred client";
  const clientPicker = !isReference && clients.length > 1 && installTab === "client" && (
    <Select
      className="install-client-choice"
      classNames={{ popup: { root: "install-client-menu" } }}
      aria-label={clientLabel}
      prefix={<LaptopOutlined aria-hidden="true" />}
      virtual={false}
      value={clients.some(a => a.id === savedClient) ? savedClient : ""}
      options={[
        { value: "", label: zh ? "自动匹配" : "Automatic" },
        ...clients.map(({ id, label }) => ({ value: id, label })),
      ]}
      onChange={id => {
        setSavedClient(id);
        try {
          if (id) localStorage.setItem(CLIENT_KEY, id);
          else localStorage.removeItem(CLIENT_KEY);
        } catch { /* 隐私模式下仅在当前详情生效 */ }
      }}
    />
  );
  const mirrorCmd =
    /^(?:npx|npm)\s+/i.test(rawCmd) && !/--registry/i.test(rawCmd)
      ? rawCmd.replace(/^(npx|npm)\s+/i, "$1 --registry=https://registry.npmmirror.com ")
      : /^(?:pip3?|uv\s+pip)\s+install\s+/i.test(rawCmd) && !/(?:\s-i\s|--index-url)/i.test(rawCmd)
        ? `${rawCmd} -i https://pypi.tuna.tsinghua.edu.cn/simple`
        : "";

  const handleCopy = async (key, text, successMsg) => {
    try {
      await copyText(text);
      setManual("");
      setCopiedKey(key);
      if (studioPreview && (key === "client-install" || key === "mirror-cmd")) {
        setPostCopyTip(true);
      }
      message.success(successMsg);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? "" : current));
      }, 2000);
    } catch {
      setManual(text);
      message.error(t("copyFailed"));
    }
  };

  const sample = outputCase(item.repo);
  const featuredVisual = FEATURED_DISCOVER_SKILLS.find(
    (f) => f.repo.toLowerCase() === String(item?.repo || "").toLowerCase(),
  );

  const installTabsRef = useRef(null);
  const [installThumb, setInstallThumb] = useState({ x: 0, w: 0, ready: false });

  useLayoutEffect(() => {
    const box = installTabsRef.current;
    if (!box) return undefined;
    const measure = () => {
      const active = box.querySelector('[aria-selected="true"]');
      if (!active) return;
      setInstallThumb({ x: active.offsetLeft, w: active.offsetWidth, ready: true });
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(box);
    return () => ro?.disconnect();
  }, [installTab, mirrorCmd, zh, item?.repo]);

  return (
    <section
      className="usage-guide-flow"
      data-testid="skill-usage-guide"
      aria-label={zh ? "快速上手指南" : "Quick start guide"}
    >
      {/* 第一眼先看效果：有专属可视化画布时展示高清预览（避免与下方抽象流程图重复堆叠），否则展示标准产出预览卡 */}
      {sample ? (
        <OutputCase key={item.repo} sample={sample} repo={item.repo} zh={zh} />
      ) : featuredVisual ? (
        <div className="drawer-module-card drawer-visual-preview-card" data-testid="drawer-visual-preview">
          <div className="drawer-visual-head">
            <strong>{zh ? "典型产出效果预览" : "Output Preview"}</strong>
          </div>
          <div className="drawer-visual-stage">
            <SkillPreviewVisual type={featuredVisual.previewType} lang={lang} />
          </div>
        </div>
      ) : (
        <OutputPreviewCard item={item} lang={lang} />
      )}

      {/* 非 Studio 模式保留运行环境折叠块；Studio 模式已移除效果图下方的平台胶囊行 */}
      {!studioPreview && (
      <EnvironmentStep className="usage-step drawer-module-card">
        <EnvironmentHeading className="usage-step-header">
          <span className="usage-step-num" aria-hidden="true">
            1
          </span>
          <div className="usage-step-title-stack">
            <span className="drawer-step-kicker">
              {zh ? "STEP 01 · 运行环境" : "STEP 01 · ENVIRONMENT"}
            </span>
            <h3>{zh ? "适用 AI Agent 与运行环境" : "Compatible AI Agents & Environment"}</h3>
          </div>
        </EnvironmentHeading>
        <div className="usage-step-body">
          {preferredAgent && preferredAgent !== "all" && (
            <div className="preferred-agent-banner" data-testid="preferred-agent-banner">
              <span>
                {zh
                  ? `✓ 已匹配你当前筛选的「${AGENT_PLATFORMS.find((a) => a.id === preferredAgent)?.label || preferredAgent}」环境`
                  : `✓ Matched to your selected "${AGENT_PLATFORMS.find((a) => a.id === preferredAgent)?.label || preferredAgent}" environment`}
              </span>
            </div>
          )}
          <div className="drawer-platforms">
            <span>{t("drAgent")}</span>
            <PlatformTags item={item} t={t} maxVisible={5} />
          </div>
          {(envText || depText) && (
            <details className="usage-prereq-fold">
              <summary>
                <span>
                  {zh ? "查看运行环境与前置依赖说明" : "Environment & dependency details"}
                </span>
                <svg
                  className="dropdown-caret"
                  width="11"
                  height="11"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.5 4.5L6 8l3.5-3.5" />
                </svg>
              </summary>
              <div className="usage-prereq-box">
                {envText && (
                  <p>
                    <strong>{zh ? "运行环境：" : "Environment: "}</strong>
                    {envText}
                  </p>
                )}
                {depText && (
                  <p>
                    <strong>{zh ? "前置依赖：" : "Dependencies: "}</strong>
                    {depText}
                  </p>
                )}
              </div>
            </details>
          )}
        </div>
      </EnvironmentStep>
      )}

      {/* 第 1 步（Studio） / 第 2 步（非 Studio）：执行安装 */}
      <div className="usage-step drawer-module-card">
        {studioPreview ? (
          <div className="usage-step-header is-studio-step">
            <h3 className="studio-step-heading">
              <span className="studio-step-pill">STEP 01</span>
              <span className="studio-step-title">
                {isReference
                  ? zh
                    ? "查阅官方资料"
                    : "Browse official resource"
                  : zh
                    ? "安装到你的 AI Agent"
                    : "Install into your AI Agent"}
              </span>
            </h3>
            {thresholds.length > 0 && (
              <div
                className="setup-threshold-strip"
                data-testid="setup-thresholds"
                aria-label={zh ? "环境与使用门槛提示" : "Setup threshold hints"}
              >
                {thresholds.map((badge) => (
                  <span
                    key={badge.id}
                    className={`threshold-pill threshold-${badge.tone}`}
                  >
                    {badge.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="usage-step-header">
            <span className="usage-step-num" aria-hidden="true">
              2
            </span>
            <div className="usage-step-title-stack">
              <span className="drawer-step-kicker">
                {isReference
                  ? zh ? "STEP 01 · 官方资料" : "STEP 01 · OFFICIAL DOCS"
                  : zh ? "STEP 02 · 一键安装" : "STEP 02 · INSTALL"}
              </span>
              <h3>
                {isReference
                  ? zh
                    ? "查阅官方资料"
                    : "Browse official resource"
                  : zh
                    ? "安装到你的 AI Agent"
                    : "Install into your AI Agent"}
              </h3>
            </div>
            {!isReference && rawCmd && <InstallationMode item={item} t={t} />}
            {thresholds.length > 0 && (
              <div
                className="setup-threshold-strip"
                data-testid="setup-thresholds"
                aria-label={zh ? "环境与使用门槛提示" : "Setup threshold hints"}
              >
                {thresholds.map((badge) => (
                  <span
                    key={badge.id}
                    className={`threshold-pill threshold-${badge.tone}`}
                  >
                    {badge.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="usage-step-body">
          {!isReference && rawCmd ? (
            <div className="install-method-switcher">
              <div className="install-method-toolbar">
                <div
                  ref={installTabsRef}
                  className="install-method-tabs has-sliding-pill"
                  role="tablist"
                  aria-label={zh ? "安装方式选择" : "Installation methods"}
                >
                  {installThumb.ready && (
                    <span
                      className="install-tab-thumb"
                      style={{
                        width: `${installThumb.w}px`,
                        transform: `translate3d(${installThumb.x}px, 0, 0)`,
                      }}
                      aria-hidden="true"
                    />
                  )}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={installTab === "client"}
                    className={`install-method-tab${installTab === "client" ? " is-active" : ""}`}
                    data-testid="install-tab-client"
                    onClick={() => setInstallTab("client")}
                  >
                    {zh ? "客户端自动装" : "AI client"}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={installTab === "cli"}
                    className={`install-method-tab${installTab === "cli" ? " is-active" : ""}`}
                    data-testid="install-tab-cli"
                    onClick={() => setInstallTab("cli")}
                  >
                    {zh ? "终端命令" : "Terminal"}
                  </button>
                  {mirrorCmd && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={installTab === "mirror"}
                      className={`install-method-tab${installTab === "mirror" ? " is-active" : ""}`}
                      data-testid="install-tab-mirror"
                      onClick={() => setInstallTab("mirror")}
                    >
                      {zh ? "国内镜像" : "CN mirror"}
                    </button>
                  )}
                </div>
                {clientPicker}
              </div>

              {installTab === "client" && (
                <div className="client-install-strip install-command-block" data-testid="client-auto-install">
                  <div className="client-install-copy-meta">
                    <strong>
                      {zh
                        ? `粘贴到 ${clientName} 对话框`
                        : `Paste into ${clientName} chat`}
                    </strong>
                    <span className="client-install-prompt-preview" title={clientAutoInstallPrompt}>
                      {clientAutoInstallPrompt}
                    </span>
                  </div>
                  <Button
                    size="small"
                    type="primary"
                    className={`client-install-copy-btn${copiedKey === "client-install" ? " is-copied" : ""}`}
                    data-testid="copy-client-install"
                    data-install={item?.repo}
                    onClick={() => {
                      trackEvent("copy_client_auto_install", { repo: item?.repo });
                      emitRechargeIntent({
                        reason: "copy_install",
                        platform: rechargePitch.platform,
                        repo: item?.repo,
                      });
                      handleCopy(
                        "client-install",
                        clientAutoInstallPrompt,
                        zh
                          ? "已复制安装指令，直接粘贴到 AI 客户端对话框发送即可"
                          : "Client setup prompt copied—paste into your AI client chat",
                      );
                    }}
                  >
                    {copiedKey === "client-install"
                      ? zh
                        ? studioPreview ? "✓ 已复制" : "✓ 已复制口令"
                        : "✓ Copied"
                      : zh
                        ? "复制安装指令"
                        : "Copy client prompt"}
                  </Button>
                </div>
              )}

              {installTab === "cli" && (
                <InstallationActions
                  item={item}
                  lang={lang}
                  t={t}
                  details
                  hideExtras
                  hideMode
                />
              )}

              {installTab === "mirror" && mirrorCmd && (
                <div className="install-command-block" data-testid="campus-mirror-tip">
                  <div className="install-command-heading">
                    <span className="install-command-title">
                      <span>{zh ? "国内镜像源加速命令" : "Mirror-accelerated command"}</span>
                    </span>
                    <Button
                      size="small"
                      type="primary"
                      icon={
                        copiedKey === "mirror-cmd" ? (
                          <CheckOutlined aria-hidden="true" />
                        ) : (
                          <CopyOutlined aria-hidden="true" />
                        )
                      }
                      onClick={() => {
                        emitRechargeIntent({
                          reason: "copy_install",
                          platform: rechargePitch.platform,
                          repo: item?.repo,
                        });
                        handleCopy(
                          "mirror-cmd",
                          mirrorCmd,
                          zh ? "已复制国内镜像源加速命令" : "Mirror command copied",
                        );
                      }}
                    >
                      {copiedKey === "mirror-cmd"
                        ? zh
                          ? "已复制"
                          : "Copied"
                        : zh
                          ? "复制加速命令"
                          : "Copy mirror cmd"}
                    </Button>
                  </div>
                  <pre className="install-command" tabIndex={0}>
                    {mirrorCmd}
                  </pre>
                </div>
              )}
            </div>
          ) : (
            <>
              {clientPicker && (
                <div className="install-method-toolbar">
                  <span>{clientLabel}</span>
                  {clientPicker}
                </div>
              )}
              {!isReference && (
                <div className="client-install-strip install-command-block" data-testid="client-auto-install">
                  <div className="client-install-copy-meta">
                    <strong>
                      {zh
                        ? `粘贴到 ${clientName} 对话框`
                        : `Paste into ${clientName} chat`}
                    </strong>
                    <span className="client-install-prompt-preview" title={clientAutoInstallPrompt}>
                      {clientAutoInstallPrompt}
                    </span>
                  </div>
                  <Button
                    size="small"
                    type="primary"
                    className={`client-install-copy-btn${copiedKey === "client-install" ? " is-copied" : ""}`}
                    data-testid="copy-client-install"
                    onClick={() => {
                      trackEvent("copy_client_auto_install", { repo: item?.repo });
                      emitRechargeIntent({
                        reason: "copy_install",
                        platform: rechargePitch.platform,
                        repo: item?.repo,
                      });
                      handleCopy(
                        "client-install",
                        clientAutoInstallPrompt,
                        zh
                          ? "已复制安装指令，直接粘贴到 AI 客户端对话框发送即可"
                          : "Client setup prompt copied—paste into your AI client chat",
                      );
                    }}
                  >
                    {copiedKey === "client-install"
                      ? zh
                        ? studioPreview ? "✓ 已复制" : "✓ 已复制口令"
                        : "✓ Copied"
                      : zh
                        ? "复制安装指令"
                        : "Copy client prompt"}
                  </Button>
                </div>
              )}
              {(!studioPreview || isReference) && !installation.command && (
                <p className="install-doc-concise">
                  {location.hint}
                </p>
              )}
              {(!studioPreview || isReference) && (
                <InstallationActions
                  item={item}
                  lang={lang}
                  t={t}
                  details
                  hideExtras
                />
              )}
            </>
          )}
          {manual && <textarea readOnly data-clarity-mask="true" aria-label={zh ? "手动复制" : "Copy manually"}
            style={{width:"100%"}} value={manual} onFocus={e => e.target.select()} />}
          {studioPreview && postCopyTip && !isReference && (
            <div className="post-copy-coach" role="status" data-testid="post-copy-coach">
              <div className="post-copy-coach-top">
                <span className="post-copy-coach-text">
                  <strong>{zh ? "✓ 指令已复制！" : "✓ Copied!"}</strong>{" "}
                  {zh
                    ? "粘贴到客户端即可安装。如缺稳定账号或卡在验证："
                    : "Paste into your AI client. Need a stable account or setup fix?"}
                </span>
                <button
                  type="button"
                  className="post-copy-coach-close"
                  aria-label={zh ? "关闭提示" : "Dismiss"}
                  onClick={() => setPostCopyTip(false)}
                >
                  ×
                </button>
              </div>
              <div className="post-copy-coach-actions">
                {onOpenGuide && (
                  <button
                    type="button"
                    className="post-copy-coach-btn"
                    onClick={() => {
                      const targetSlug =
                        rechargePitch.platform === "claude-code"
                          ? "claude-code-setup"
                          : rechargePitch.platform === "codex"
                            ? "codex-phone-verification-and-otp"
                            : rechargePitch.platform === "gemini"
                              ? "google-login-qr-verification"
                              : "network-and-account-safety";
                      trackEvent("click_post_copy_guide", { repo: item?.repo, targetSlug });
                      onOpenGuide(targetSlug);
                    }}
                  >
                    {zh ? "3 分钟排障指南" : "Setup guide"}
                  </button>
                )}
                {onOpenShop && (
                  <button
                    type="button"
                    className="post-copy-coach-btn is-primary"
                    onClick={() => {
                      trackEvent("click_post_copy_shop", {
                        repo: item?.repo,
                        platform: rechargePitch.platform,
                      });
                      onOpenShop(rechargePitch.platform);
                    }}
                  >
                    {zh ? "正规个人号直充 / 成品号 →" : "Verified AI Plans →"}
                  </button>
                )}
              </div>
            </div>
          )}
          {!isReference && (
            <div className="install-help-row">
              <SetupCheck key={item.repo} {...{item, zh, savedClient, clients, sample}} />
              {onOpenGuide && (
                <button
                  type="button"
                  className="install-hook-btn"
                  data-testid="install-troubleshoot"
                  onClick={() => {
                    const targetSlug =
                      rechargePitch.platform === "claude-code"
                        ? "claude-code-setup"
                        : rechargePitch.platform === "codex"
                          ? "codex-phone-verification-and-otp"
                          : rechargePitch.platform === "gemini"
                            ? "google-login-qr-verification"
                            : "network-and-account-safety";
                    trackEvent("click_troubleshoot_hook", {
                      repo: item?.repo,
                      targetSlug,
                    });
                    onOpenGuide(targetSlug);
                  }}
                >
                  <span>
                    {rechargePitch.platform === "claude-code"
                      ? zh
                        ? "Claude 装不上、登录报错或网络不通？查看图文排障指南 →"
                        : "Claude install failed or blocked? View troubleshooting guide →"
                      : rechargePitch.platform === "codex"
                        ? zh
                          ? "卡在 Codex 手机验证或登录报错？查看图文排障指南 →"
                          : "Stuck on Codex phone verification? View troubleshooting guide →"
                        : rechargePitch.platform === "gemini"
                          ? zh
                            ? "Google 扫码不过验证或装机报错？查看图文排障指南 →"
                            : "Google QR verification failed? View troubleshooting guide →"
                          : zh
                            ? "装不上、连不上 GitHub 或终端报错？查看图文排障指南 →"
                            : "Install failed or GitHub timeout? View troubleshooting guide →"}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 第 2 步（Studio） / 第 3 步（非 Studio）：装完怎么用（直接可抄的提示词案例） */}
      {!isReference && (
        <div className="usage-step usage-step-highlight drawer-module-card">
          {studioPreview ? (
            <div className="usage-step-header is-studio-step">
              <h3 className="studio-step-heading">
                <span className="studio-step-pill">STEP 02</span>
                <span className="studio-step-title">
                  {zh
                    ? "装好后，发送这段话开始使用"
                    : "How to use: Prompt example"}
                </span>
              </h3>
              <span className="usage-scenario-tag">{example.scenario}</span>
            </div>
          ) : (
            <div className="usage-step-header">
              <span className="usage-step-num" aria-hidden="true">
                3
              </span>
              <div className="usage-step-title-stack">
                <span className="drawer-step-kicker">
                  {zh ? "STEP 03 · 使用示例" : "STEP 03 · QUICK PROMPT"}
                </span>
                <h3>
                  {zh
                    ? "装好后，发送这段话开始使用"
                    : "How to use: Prompt example"}
                </h3>
              </div>
              <span className="usage-scenario-tag">{example.scenario}</span>
            </div>
          )}
          <div className="usage-step-body">
            {!studioPreview && (
            <p className="usage-how-intro">
              {zh
                ? "打开你的 AI Agent 并进入论文或实验数据目录，直接发送下面这段话（把高亮【】替换成你的文件名或课题）："
                : "Open your AI Agent in your paper or data folder and send the prompt below (replace highlighted [brackets] with your own files or topic):"}
            </p>
            )}
            <div
              className="usage-prompt-card"
              data-testid="usage-prompt-example"
            >
              <div className="usage-prompt-card-top">
                <span className="usage-prompt-kind">
                  {activeSubskill ? (
                    <>
                      {zh
                        ? `子技能「${activeSubskill.n}」调用示例`
                        : `Sub-skill: ${activeSubskill.n}`}
                      {onClearSubskill && (
                        <button
                          type="button"
                          className="usage-subskill-reset"
                          onClick={onClearSubskill}
                        >
                          {zh ? "恢复默认 ×" : "Reset ×"}
                        </button>
                      )}
                    </>
                  ) : example.isCurated ? (
                    zh
                      ? "提示词示例"
                      : "Tailored example"
                  ) : zh ? (
                    "提示词模板"
                  ) : (
                    "Research prompt template"
                  )}
                </span>
                <Button
                  size="small"
                  className="usage-copy-prompt-btn"
                  icon={
                    copiedKey === "usage-prompt" ? (
                      <CheckOutlined aria-hidden="true" />
                    ) : (
                      <CopyOutlined aria-hidden="true" />
                    )
                  }
                  data-copy-prompt={item.repo}
                  onClick={() =>
                    handleCopy(
                      "usage-prompt",
                      filledUsagePrompt,
                      hasFilledSlot
                        ? zh
                          ? "已复制替换后的专属提示词"
                          : "Customized prompt copied"
                        : zh
                          ? "已复制提示词案例"
                          : "Prompt example copied",
                    )
                  }
                >
                  {copiedKey === "usage-prompt"
                    ? zh
                      ? "已复制"
                      : "Copied"
                    : zh
                      ? "复制提示词"
                      : "Copy prompt"}
                </Button>
              </div>
              <p className="usage-prompt-text">
                {renderPromptWithPlaceholders(
                  example.prompt,
                  editableTokenSet,
                  slotValues,
                  studioPreview ? null : (tok) => slotInputRefs.current[tok]?.focus(),
                )}
              </p>
              {studioPreview ? (
                editableSlots.length > 0 && (
                  <p className="usage-prompt-slot-hint">
                    {zh
                      ? "提示：把高亮【】里的内容替换成你自己的文件名或课题即可"
                      : "Replace highlighted [brackets] with your own file or topic."}
                  </p>
                )
              ) : (
                <>
                  {editableSlots.length > 0 && (
                    <div className="usage-prompt-slots" data-testid="usage-prompt-slots">
                      <span className="usage-prompt-slots-label">
                        {zh ? "填入自动替换：" : "Fill to replace:"}
                      </span>
                      {editableSlots.map((slot) => (
                        <input
                          key={slot.token}
                          ref={(el) => {
                            slotInputRefs.current[slot.token] = el;
                          }}
                          type="text"
                          className="prompt-slot-input"
                          data-testid="prompt-slot-input"
                          maxLength={100}
                          value={slotValues[slot.token] || ""}
                          placeholder={slot.inner}
                          aria-label={slot.inner}
                          onChange={(e) =>
                            setSlotValues((prev) => ({
                              ...prev,
                              [slot.token]: e.target.value,
                            }))
                          }
                        />
                      ))}
                      {hasFilledSlot && (
                        <button
                          type="button"
                          className="prompt-slot-reset"
                          onClick={() => setSlotValues({})}
                        >
                          {zh ? "清空" : "Reset"}
                        </button>
                      )}
                    </div>
                  )}
                  <div className="usage-prompt-output">
                    <strong>{zh ? "预期产出：" : "Expected output: "}</strong>
                    <span>{example.output}</span>
                  </div>
                </>
              )}
            </div>
            {!studioPreview && supportHints.needsAgentAccess && (
              <div
                className="usage-support-tip"
                data-testid="drawer-recharge-tip"
                data-platform={rechargePitch.platform}
              >
                <div className="usage-support-tip-main">
                  <span className="usage-support-tip-badge">{rechargePitch.badge}</span>
                  <strong>{rechargePitch.title}</strong>
                  <span>{rechargePitch.body}</span>
                </div>
                {onOpenShop ? (
                  <a
                    className="usage-support-tip-cta"
                    href="#section=shop"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                        e.preventDefault();
                        trackEvent("click_recharge", {
                          slot: "drawer_install",
                          platform: rechargePitch.platform,
                          repo: item?.repo,
                        });
                        onOpenShop(rechargePitch.platform);
                      }
                    }}
                  >
                    {zh ? "进 AI 商城选型 →" : "Open AI Shop →"}
                  </a>
                ) : (
                  <a
                    className="usage-support-tip-cta"
                    href="https://catfk.com/shop/1991"
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    onClick={() =>
                      trackEvent("click_recharge", {
                        slot: "drawer_install",
                        platform: rechargePitch.platform,
                        repo: item?.repo,
                      })
                    }
                  >
                    {rechargePitch.cta}
                  </a>
                )}
              </div>
            )}
            {supportHints.isPaperWritingFlow && (
              <div className="usage-zhi1ke-tip" data-testid="drawer-zhi1ke-tip">
                <span>
                  {zh
                    ? "不便配置本地环境？可使用在线工具 "
                    : "Short on time? Try partner studio "}
                  <a
                    href="https://zhi1ke.com?pic=6PEB"
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    onClick={() =>
                      trackEvent("click_zhi1ke", {
                        slot: "drawer_writing",
                        repo: item?.repo,
                      })
                    }
                  >
                    {zh
                      ? "智一刻 AI 生成开题报告与论文初稿（免费无限改稿）\u00A0↗"
                      : "Zhi1ke AI for instant outlines & first drafts\u00A0↗"}
                  </a>
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {onOpenGuide && (
        <p className="drawer-guide-footnote">
          <span>
            {zh
              ? "还没安装 Antigravity / Claude Code / Codex？"
              : "Haven't set up a local AI Agent yet? "}
          </span>
          <button type="button" onClick={() => onOpenGuide()}>
            {zh ? "查看新手指南与装机图文教程 ›" : "Read Starter Guide & Setup Tutorials ›"}
          </button>
        </p>
      )}
    </section>
  );
}

function SetupCheck({item, zh, savedClient, clients, sample}) {
  const [answer, setAnswer] = useState("");
  const unknown = savedClient && !clients.some(a => a.id === savedClient);
  return <>
    {unknown && <p>{zh ? "尚未确认支持你的常用客户端，请先核对项目文档。" : "Support for your preferred client is unconfirmed. Check the project docs."}</p>}
    <details className="install-troubleshoot-fold install-verify-fold">
      <summary>
        <span>{zh ? "复制后如何验证安装？" : "How do I check the installation?"}</span>
        <svg
          className="dropdown-caret"
          width="11"
          height="11"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2.5 4.5L6 8l3.5-3.5" />
        </svg>
      </summary>
      <p>{zh ? "复制不等于已安装。执行并重启客户端，在技能列表确认项目，再用示例试跑。找不到时检查安装目录和依赖。" : "Copying is not installation. Run the instructions, restart, check the skill list and try a sample. If missing, check paths and dependencies."}</p>
      {sample && <p>{zh ? "预期检查点：用上方案例的原始输入试跑，对照下载文件检查结果。" : "Checkpoint: try the case input above and compare against the downloadable output."}</p>}
      {answer ? <span role="status">{zh ? "谢谢反馈" : "Thank you"}</span> :
        <div>{zh ? "自愿反馈：" : "Optional feedback: "}
          {["success","failure"].map(result => <button type="button" className="discover-quick-chip" key={result} onClick={() => {
            trackEvent("install_feedback", {result, repo:item.repo});
            setAnswer(result);
          }}>{result === "success" ? (zh ? "安装成功" : "Installed") : (zh ? "安装失败" : "Failed")}</button>)}
        </div>}
    </details>
  </>;
}
