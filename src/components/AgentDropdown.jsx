import React, { useEffect, useRef, useState } from "react";
import { Popover } from "antd";
import { AGENT_PLATFORMS } from "../domain";

// 工具栏紧凑「适用平台」直选下拉：让已有 Claude / Codex / Antigravity / Cursor 账号的用户一键只看自己能跑的 Skill
export function AgentDropdown({ state, update, platformIds = [] }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const zh = state.lang === "zh";

  const syncA11y = (nextOpen) => {
    const container = menuRef.current?.closest('[role="tooltip"]');
    if (!container) return;
    if (nextOpen) container.removeAttribute("aria-hidden");
    else container.setAttribute("aria-hidden", "true");
  };

  const setOpenSafe = (nextOpen) => {
    syncA11y(nextOpen);
    setOpen(nextOpen);
  };

  useEffect(() => {
    syncA11y(open);
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpenSafe(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // 优先展示科研人群最常用的客户端顺序
  const priorityOrder = [
    "claude-code",
    "codex",
    "antigravity",
    "cursor",
    "gemini",
    "opencode",
    "mcp",
    "cline",
    "windsurf",
  ];
  const availableSet = new Set(platformIds);
  const platforms = priorityOrder
    .map((id) => AGENT_PLATFORMS.find((p) => p.id === id))
    .filter((p) => p && (availableSet.size === 0 || availableSet.has(p.id)));

  const currentPlatform = platforms.find((p) => p.id === state.agent);
  const currentLabel = currentPlatform
    ? currentPlatform.label
    : zh
      ? "全部平台"
      : "All Agents";

  const selectAgent = (agentId) => {
    update((s) => ({
      ...s,
      section: "ranking",
      agent: s.agent === agentId ? "all" : agentId,
    }));
    setOpenSafe(false);
  };

  return (
    <Popover
      trigger="click"
      placement="bottomLeft"
      arrow={false}
      open={open}
      onOpenChange={setOpenSafe}
      classNames={{ root: "sort-dropdown-overlay agent-dropdown-overlay" }}
      styles={{ container: { padding: 6 } }}
      content={
        <div
          ref={menuRef}
          className="sort-dropdown-menu agent-dropdown-menu"
          role="group"
          aria-label={zh ? "按我的 AI 客户端筛选" : "Filter by AI Agent"}
        >
          <button
            type="button"
            className={`sort-dropdown-item${state.agent === "all" ? " is-active" : ""}`}
            aria-pressed={state.agent === "all"}
            onClick={() => {
              update((s) => ({ ...s, agent: "all" }));
              setOpenSafe(false);
            }}
          >
            <span>{zh ? "全部 AI 客户端" : "All AI Agents"}</span>
            {state.agent === "all" && (
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3.5 8.5l3 3 6-6.5" />
              </svg>
            )}
          </button>
          {platforms.map((platform) => {
            const active = state.agent === platform.id;
            const label =
              zh && platform.id === "codex"
                ? "Codex (GPT)"
                : platform.label;
            return (
              <button
                key={platform.id}
                type="button"
                className={`sort-dropdown-item${active ? " is-active" : ""}`}
                aria-pressed={active}
                onClick={() => selectAgent(platform.id)}
              >
                <span>{label}</span>
                {active && (
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-6.5" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      }
    >
      <button
        ref={triggerRef}
        type="button"
        className={`toolbar-btn agent-dropdown-trigger${state.agent !== "all" ? " is-customized" : ""}`}
        data-testid="agent-dropdown-trigger"
        aria-expanded={open}
        aria-label={`${zh ? "按客户端筛选" : "Filter by Agent"}: ${currentLabel}`}
      >
        <span>{currentLabel}</span>
        <svg
          className={`toolbar-caret${open ? " is-open" : ""}`}
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 4.5L6 7.5l3-3" />
        </svg>
      </button>
    </Popover>
  );
}
