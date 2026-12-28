import {Modal} from 'antd';
import React, { useEffect, useRef, useState } from "react";
import { CloseOutlined, ArrowUpOutlined } from "@ant-design/icons";
import { trackEvent } from "../analytics";

export const NOTICE_STORAGE_KEY = "prs-recharge-notice-shown-v2";
export const NOTICE_INTERVAL_MS = 12 * 60 * 60 * 1000;

// Returns true when the entry notice has not been shown in the last 12 hours,
// and records the current time so the next visit within the window is quiet.
export function claimNoticeSlot(storage, now = Date.now()) {
  try {
    const last = Number(storage?.getItem(NOTICE_STORAGE_KEY));
    if (Number.isFinite(last) && last > 0 && now - last >= 0 && now - last < NOTICE_INTERVAL_MS)
      return false;
    storage?.setItem(NOTICE_STORAGE_KEY, String(now));
  } catch {
    // Storage blocked: fall back to showing the notice.
  }
  return true;
}

export const NOTICE_DELAY_MS = 12000;

function noticeCopyFor(platform, reason, zh) {
  const titles = {
    "claude-code": zh ? "Claude Pro / Max 稳定代充" : "Claude Pro / Max Top-up",
    codex: zh ? "ChatGPT Plus / Codex 代充" : "ChatGPT Plus / Codex Top-up",
    gemini: zh ? "Gemini / Antigravity 稳定代充" : "Gemini / Antigravity Top-up",
    general: zh ? "GPT / Claude / Gemini 代充" : "GPT / Claude / Gemini Top-up",
  };
  const title = titles[platform] || titles.general;
  if (reason === "copy_install") {
    return {
      title,
      desc: zh
        ? "安装口令已复制好！若还没配好稳定订阅或担心封号，鼠鼠推荐正规代充：稳定安全、拒绝黑充，质保 30 天订阅。"
        : "Install command copied! Need a stable subscription? Recommended safe top-up with 30-day warranty & invoices.",
    };
  }
  if (reason === "guide_read") {
    return {
      title,
      desc: zh
        ? "如需 ChatGPT / Claude / Gemini 订阅或成品号，可前往 AI 商城选购：正规渠道、30 天质保，支持开发票。"
        : "Finished the setup guide? Get a stable subscription with 30-day warranty and invoices available.",
    };
  }
  return {
    title,
    desc: zh
      ? "鼠鼠推荐正规代充：稳定安全、拒绝黑充，质保 30 天订阅，支持开发票。"
      : "Recommended top-up service: stable & safe, no gray cards, 30-day subscription warranty, invoices available.",
  };
}

export function RechargeNotice({
  lang,
  busy = false,
  immediate = false,
  platform = "general",
  reason = "entry_notice",
}) {
  const [open,setOpen] = useState(false);
  const [ready,setReady] = useState(false);
  const busyRef = useRef(busy);
  busyRef.current = busy;
  const zh = lang === "zh";
  const allowOverDrawer = reason === "copy_install";
  const canShowNow = () => {
    if (busyRef.current && !allowOverDrawer) return false;
    const active = document.activeElement;
    if (active && active.closest?.('input,textarea,select,[contenteditable="true"]'))
      return false;
    if (!allowOverDrawer && document.querySelector("dialog[open]")) return false;
    return true;
  };
  const tryOpen = () => {
    let storage = null;
    try {
      storage = window.localStorage;
    } catch {
      storage = null;
    }
    if (claimNoticeSlot(storage)) {
      setOpen(true);
      trackEvent("show_recharge_notice", { reason, platform });
    }
  };
  useEffect(() => {
    const delay = immediate
      ? 0
      : typeof window !== "undefined" && Number.isFinite(window.__ARS_NOTICE_DELAY_MS)
        ? window.__ARS_NOTICE_DELAY_MS
        : NOTICE_DELAY_MS;
    const trigger = () => {
      if (canShowNow()) {
        tryOpen();
      } else {
        // 用户正忙（正在输入或查看抽屉/弹窗），暂缓至空闲后再决定展示
        setReady(true);
      }
    };
    if (delay <= 0) {
      trigger();
      return undefined;
    }
    const timer = window.setTimeout(trigger, delay);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!ready || open || busy) return;
    const check = () => {
      if (canShowNow()) {
        setReady(false);
        tryOpen();
      }
    };
    const timer = window.setTimeout(check, 600);
    window.addEventListener("focusout", check);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focusout", check);
    };
  }, [ready, open, busy]);
  const close = () => setOpen(false);
  const copy = noticeCopyFor(platform, reason, zh);
  return (
    <Modal
      open={open}
      onCancel={close}
      footer={null}
      closable={false}
      title={<span className="sr-only">{zh ? "AI 订阅正规代充" : "Official AI top-up service"}</span>}
      centered
      width={440}
      rootClassName="recharge-modal"
      aria-labelledby="recharge-notice-title"
      aria-describedby="recharge-notice-description"
      styles={{
        header: { display: "none" },
        container: {
          padding: 28,
          borderRadius: 20,
          border: "1px solid var(--prs-border)",
          background: "var(--prs-panel)",
        },
      }}
    >
      <div className="recharge-notice">
        <div className="recharge-notice-top">
          <span className="recharge-notice-badge">
            <span className="recharge-notice-dot" aria-hidden="true" />
            {zh ? "鼠鼠推荐" : "Recommended"}
          </span>
          <button
            type="button"
            className="recharge-notice-close"
            onClick={close}
            aria-label={zh ? "关闭代充提示" : "Close top-up notice"}
          >
            <CloseOutlined aria-hidden="true" />
          </button>
        </div>
        <div className="recharge-notice-header-row">
          <h2 id="recharge-notice-title" tabIndex={-1} autoFocus>
            {copy.title}
          </h2>
          <p className="recharge-notice-invoice">
            {zh ? "支持开发票" : "Invoices available"}
          </p>
        </div>
        <p id="recharge-notice-description">{copy.desc}</p>
        <div className="recharge-notice-tags" aria-hidden="true">
          <span>{zh ? "✓ 稳定安全 · 拒绝黑充" : "✓ Stable & safe"}</span>
          <span>{zh ? "✓ 质保 30 天订阅" : "✓ 30-day warranty"}</span>
          <span>{zh ? "✓ 支持开发票" : "✓ Invoices available"}</span>
        </div>
        <div className="recharge-notice-actions">
          <a
            href="https://catfk.com/shop/1991"
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() => {
              trackEvent("click_recharge", { slot: "intent_notice", reason, platform });
              close();
            }}
          >
            {zh ? "查看代充服务" : "View top-up service"}{" "}
            <ArrowUpOutlined rotate={45} aria-hidden="true" />
          </a>
          <button type="button" onClick={close}>
            {zh ? "继续浏览" : "Continue browsing"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
