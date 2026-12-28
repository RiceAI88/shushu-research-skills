import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CloseOutlined } from "@ant-design/icons";
import qrImage from "../../assets/research-community-2027-01-04.png";
import { REPOSITORY_URL, beijingDay } from "../domain";
import { copyText } from "../clipboard";
import { trackEvent } from "../analytics";

export const COMMUNITY_EVENT = "ars-open-community";
export const COMMUNITY_QR_VALID_UNTIL = "2027-01-04";
const SHUSHU_WECHAT = "dbh202010";

function resolveQrSrc() {
  if (
    typeof window !== "undefined" &&
    typeof window.__ARS_COMMUNITY_QR_URL === "string" &&
    window.__ARS_COMMUNITY_QR_URL.trim()
  ) {
    return window.__ARS_COMMUNITY_QR_URL.trim();
  }
  return qrImage;
}

let preloadedSrc = "";
// 悬停或触摸顶部入口按钮时提前预热群二维码图片，点击即出图
export function preloadCommunityQr() {
  if (typeof Image === "undefined") return;
  const src = resolveQrSrc();
  if (!src || preloadedSrc === src) return;
  preloadedSrc = src;
  const img = new Image();
  img.decoding = "async";
  img.src = src;
}

export function triggerCommunityDialog() {
  window.dispatchEvent(new CustomEvent(COMMUNITY_EVENT));
}

export default function CommunityDialog({ lang, openOnMount = false }) {
  const dialog = useRef(null);
  const imgRef = useRef(null);
  const qrSrc = resolveQrSrc();
  const [imgLoaded, setImgLoaded] = useState(false);
  const [copiedWx, setCopiedWx] = useState(false);

  useLayoutEffect(() => {
    const el = imgRef.current;
    if (el?.complete && el.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [qrSrc]);

  useLayoutEffect(() => {
    if (openOnMount && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
    }
  }, [openOnMount]);

  useEffect(() => {
    const open = () => {
      if (dialog.current && !dialog.current.open) {
        dialog.current.showModal();
      }
    };
    window.addEventListener(COMMUNITY_EVENT, open);
    return () => window.removeEventListener(COMMUNITY_EVENT, open);
  }, []);

  const zh = lang === "zh";
  const hasCustomQr = qrSrc !== qrImage;
  const qrExpired = !hasCustomQr && beijingDay() > COMMUNITY_QR_VALID_UNTIL;
  const title = zh ? "扫码进群 · 领 50 条科研 Prompt" : "Join & Get 50 Research Prompts";
  const loadingLabel = zh ? "正在加载群二维码…" : "Loading group QR code…";
  const modal = (
    <dialog
      ref={dialog}
      className="community-dialog"
      aria-labelledby="community-dialog-title"
      onClick={(event) => {
        if (event.target === dialog.current) {
          const box = dialog.current.getBoundingClientRect();
          if (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
          )
            dialog.current.close();
        }
      }}
    >
      <div className="community-dialog-heading">
        <h2 id="community-dialog-title">{title}</h2>
        <button
          type="button"
          aria-label={zh ? "关闭二维码" : "Close QR code"}
          onClick={() => dialog.current.close()}
        >
          <CloseOutlined aria-hidden="true" />
        </button>
      </div>
      <div className="community-gift-card">
        <div className="community-gift-head">
          <span className="community-gift-badge">PDF</span>
          <div className="community-gift-meta">
            <strong>
              {zh
                ? "《2026 顶刊绘图 & 论文去 AI 味 50 条实测 Prompt》"
                : "2026 Top-Journal Figures & Academic Polish (50 Prompts)"}
            </strong>
            <span>{zh ? "PDF 电子版 · 进群看公告直接保存" : "Free PDF · Pinned in group notice"}</span>
          </div>
        </div>
        <ul className="community-gift-toc">
          <li>
            <em>01</em>
            <span>{zh ? "顶刊折线/柱状/SVG 架构图脚本指令（20 条）" : "Publication-ready figures & SVG diagrams (20)"}</span>
          </li>
          <li>
            <em>02</em>
            <span>{zh ? "论文去 AI 味、降重与审稿 Rebuttal 模板（20 条）" : "De-AI polishing & reviewer rebuttal templates (20)"}</span>
          </li>
          <li>
            <em>03</em>
            <span>{zh ? "文献综述对照矩阵 & Stata / R 三线表（10 条）" : "Literature matrices & Stata/R tables (10)"}</span>
          </li>
        </ul>
      </div>
      <div className={`community-qr-stage${imgLoaded ? " is-loaded" : " is-loading"}`}>
        {!imgLoaded && (
          <div
            className="community-qr-skeleton"
            role="status"
            aria-busy="true"
            aria-label={loadingLabel}
          >
            <span>{loadingLabel}</span>
          </div>
        )}
        <img
          ref={imgRef}
          src={qrSrc}
          alt={
            zh
              ? "AI科研交流群1 微信入群二维码，1月4日前有效"
              : "WeChat group QR code, valid before January 4"
          }
          width="360"
          height="547"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgLoaded(true)}
        />
      </div>
      <p>
        {qrExpired ? (
          zh ? (
            <>
              当前群二维码可能已过 7 天有效期，可前往{" "}
              <a
                href={`${REPOSITORY_URL}/issues/new?template=feedback.yml`}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub 反馈入口
              </a>{" "}
              获取最新入群码。
            </>
          ) : (
            <>
              This 7-day WeChat QR code may have expired. Request a refreshed invite via{" "}
              <a
                href={`${REPOSITORY_URL}/issues/new?template=feedback.yml`}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Issues
              </a>
              .
            </>
          )
        ) : zh ? (
          "微信扫码进群，群公告直接领 PDF；手机端可长按保存图片。"
        ) : (
          "Scan with WeChat to grab the PDF from group notice, or save the image on your phone."
        )}
      </p>
      <button
        type="button"
        className="community-wechat-fallback"
        onClick={async () => {
          try {
            await copyText(SHUSHU_WECHAT);
            setCopiedWx(true);
            trackEvent("copy_community_wechat", { slot: "community_dialog" });
            window.setTimeout(() => setCopiedWx(false), 2400);
          } catch {
            // 忽略剪贴板受限异常
          }
        }}
      >
        {copiedWx
          ? zh
            ? `已复制鼠鼠微信 ${SHUSHU_WECHAT} ✓（备注“领手册”）`
            : `Copied WeChat ${SHUSHU_WECHAT} ✓`
          : zh
            ? `复制鼠鼠微信：${SHUSHU_WECHAT}（备注“领手册”）`
            : `Copy WeChat ID: ${SHUSHU_WECHAT}`}
      </button>
    </dialog>
  );
  return typeof document !== "undefined"
    ? createPortal(modal, document.body)
    : modal;
}
