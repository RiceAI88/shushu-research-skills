import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import shopData from "../../config/ai-shop.json";
import { trackEvent } from "../analytics";
import { copyText } from "../clipboard";
import "./ShopPage.css";

// 站内 3 秒安心下单确认双通道弹窗：填平跳转第三方发卡网的信任断层，同时开放微信免手续费/开发票直充
function ShopCheckoutModal({ item, zh, slot = "shop_grid", onClose }) {
  const [copiedWx, setCopiedWx] = useState(false);

  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  if (!item) return null;

  const deliveryText = zh
    ? item.deliveryLabel_zh || "24h 自动发货"
    : item.deliveryLabel_en || "24/7 Instant";

  const handleCopyWx = async () => {
    try {
      await copyText(shopData.wechat);
      setCopiedWx(true);
      trackEvent("copy_shop_wechat", { slot: `${slot}_checkout_modal`, item: item.id });
      window.setTimeout(() => setCopiedWx(false), 2400);
    } catch {
      // 忽略剪贴板受限异常
    }
  };

  return createPortal(
    <div
      className="shop-checkout-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-checkout-title"
      data-testid="shop-checkout-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="shop-checkout-card">
        <div className="shop-checkout-head">
          <span className="shop-checkout-kicker">
            {zh ? "科研鼠鼠 · 安心下单确认" : "Verified Checkout"}
          </span>
          <button
            type="button"
            className="shop-checkout-close"
            aria-label={zh ? "关闭确认窗口" : "Close"}
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <h3 id="shop-checkout-title" className="shop-checkout-title">
          {zh ? item.title_zh : item.title_en}
        </h3>
        <div className="shop-checkout-price-row">
          <span className="shop-checkout-price">
            <em>¥</em>
            <strong>{item.price}</strong>
          </span>
          <span className="shop-checkout-delivery">{deliveryText}</span>
          <span className="shop-checkout-sold">{zh ? item.soldLabel_zh : item.soldLabel_en}</span>
        </div>

        <ul className="shop-checkout-guarantees">
          <li>
            <strong>{zh ? "正规渠道：" : "Verified channel: "}</strong>
            {zh ? item.desc_zh : item.desc_en}
          </li>
          <li>
            <strong>{zh ? "售后质保：" : "Warranty: "}</strong>
            {zh
              ? "平台已缴保证金，支持核验官方账单，订阅期内遇异常优先售后处理。"
              : "Deposit-backed store with billing verification and active warranty support."}
          </li>
          <li>
            <strong>{zh ? "免手续费 / 开发票：" : "Zero fee & invoice: "}</strong>
            {zh
              ? `需要科研报销发票或想免发卡平台手续费，直接加鼠鼠微信 ${shopData.wechat} 一对一办理。`
              : `Contact WeChat ${shopData.wechat} for zero-fee top-ups or official invoices.`}
          </li>
        </ul>

        <div className="shop-checkout-actions">
          <a
            className="shop-checkout-primary"
            href={item.url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() => {
              trackEvent("click_shop_checkout_confirm", {
                slot,
                item: item.id,
                price: item.price,
              });
              onClose?.();
            }}
          >
            {zh ? "前往官方发卡页自助下单 ↗" : "Proceed to Store Checkout ↗"}
          </a>
          <button
            type="button"
            className="shop-checkout-secondary"
            onClick={handleCopyWx}
          >
            {copiedWx
              ? zh
                ? `已复制鼠鼠微信 ${shopData.wechat} ✓（打开微信添加即可）`
                : `Copied WeChat ${shopData.wechat} ✓`
              : zh
                ? `复制鼠鼠微信 ${shopData.wechat}（免手续费 / 开发票）`
                : `Copy WeChat ${shopData.wechat} (Zero fee / Invoice)`}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function useShopSlider(activeKey, depsKey = "") {
  const containerRef = useRef(null);
  const itemRefs = useRef(new Map());
  const [pill, setPill] = useState({ x: 0, y: 0, w: 0, h: 0, ready: false });

  const register = useCallback(
    (key) => (el) => {
      if (el) itemRefs.current.set(key, el);
      else itemRefs.current.delete(key);
    },
    [],
  );

  const measure = useCallback(() => {
    const el = itemRefs.current.get(activeKey);
    const box = containerRef.current;
    if (!el || !box) return;
    setPill({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, ready: true });
  }, [activeKey]);

  useLayoutEffect(() => {
    measure();
  }, [measure, depsKey]);

  useEffect(() => {
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [measure]);

  const thumbStyle = pill.ready
    ? { width: `${pill.w}px`, height: `${pill.h}px`, transform: `translate3d(${pill.x}px, ${pill.y}px, 0)`, opacity: 1 }
    : { opacity: 0 };

  return { containerRef, register, thumbStyle };
}

function mapPlatformToCategory(platform) {
  if (platform === "claude-code" || platform === "claude") return "claude";
  if (platform === "gemini" || platform === "antigravity") return "gemini";
  if (platform === "codex" || platform === "chatgpt") return "chatgpt";
  return "all";
}

// 可嵌入《新手排障》文章正文中的紧凑现货商品货架（带价格、已售数、质保与直跳单品下单）
export function ShopInlineShelf({
  platform = "general",
  lang = "zh",
  onOpenShop,
  heading,
}) {
  const zh = lang === "zh";
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [restockCopiedId, setRestockCopiedId] = useState("");
  const matched = useMemo(() => {
    const cat = mapPlatformToCategory(platform);
    const list = shopData.items || [];
    if (cat === "all") return list.filter((it) => it.featured).slice(0, 3);
    const primary = list.filter((it) => it.category === cat);
    const others = list.filter((it) => it.category !== cat && it.featured);
    return [...primary, ...others].slice(0, 3);
  }, [platform]);

  const handleRestockNotify = async (item) => {
    try {
      await copyText(shopData.wechat);
      setRestockCopiedId(item.id);
      trackEvent("click_shop_restock_wechat", { slot: "guide_inline", item: item.id });
      window.setTimeout(() => setRestockCopiedId((cur) => (cur === item.id ? "" : cur)), 2400);
    } catch {
      // 忽略剪贴板受限异常
    }
  };

  return (
    <section className="shop-inline-shelf" data-testid="shop-inline-shelf">
      <div className="shop-inline-head">
        <div>
          <span className="shop-inline-kicker">
            {zh ? "个人号直充与成品号 · 24h 发卡" : "INSTANT TOP-UP · 24/7 AUTO DELIVERY"}
          </span>
          <h3>
            {heading ||
              (zh
                ? "不便绑定海外银行卡？可选对应正规直充方案"
                : "Skip card declines & bans — pick a verified plan")}
          </h3>
        </div>
        {onOpenShop && (
          <button
            type="button"
            className="shop-inline-more"
            onClick={() => onOpenShop(mapPlatformToCategory(platform))}
          >
            {zh ? "进入完整 AI 商城 →" : "Full AI Shop →"}
          </button>
        )}
      </div>

      <div className="shop-inline-grid">
        {matched.map((item) => (
          <article key={item.id} className="shop-inline-card">
            <div className="shop-inline-top">
              <span className="shop-inline-tag">{zh ? item.tag_zh : item.tag_en}</span>
              <span className="shop-inline-sold">{zh ? item.soldLabel_zh : item.soldLabel_en}</span>
            </div>
            <h4 className="shop-inline-title">{zh ? item.title_zh : item.title_en}</h4>
            <p className="shop-inline-desc">{zh ? item.desc_zh : item.desc_en}</p>
            <div className="shop-inline-foot">
              <div className="shop-inline-price">
                <em>¥</em>
                <strong>{item.price}</strong>
                <span className={item.inStock === false ? "is-out" : ""}>
                  {item.inStock === false ? (zh ? "缺货" : "Out") : (zh ? "现货" : "In stock")}
                </span>
              </div>
              {item.inStock === false ? (
                <button
                  type="button"
                  className="shop-inline-buy is-restock"
                  onClick={() => handleRestockNotify(item)}
                >
                  {restockCopiedId === item.id
                    ? zh ? "已复制微信 ✓" : "WeChat copied ✓"
                    : zh ? "补货微信通知" : "Notify on WeChat"}
                </button>
              ) : (
                <button
                  type="button"
                  className="shop-inline-buy"
                  onClick={() => {
                    trackEvent("click_shop_item", {
                      slot: "guide_inline",
                      item: item.id,
                      price: item.price,
                    });
                    setCheckoutItem(item);
                  }}
                >
                  {zh ? "立即购买 →" : "Buy now →"}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      <ShopCheckoutModal
        item={checkoutItem}
        zh={zh}
        slot="guide_inline"
        onClose={() => setCheckoutItem(null)}
      />
    </section>
  );
}

// 完整站内「AI商城」选品页：先在科研鼠鼠品牌信任下选定具体规格，再直跳三方单品下单
export default function ShopPage({
  lang = "zh",
  initialCategory = "all",
  onOpenGuide,
}) {
  const zh = lang === "zh";
  const [activeCat, setActiveCat] = useState(
    shopData.categories.some((c) => c.id === initialCategory) ? initialCategory : "all",
  );
  const [copiedWx, setCopiedWx] = useState(false);
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [restockCopiedId, setRestockCopiedId] = useState("");

  useEffect(() => {
    if (shopData.categories.some((c) => c.id === initialCategory)) {
      setActiveCat(initialCategory);
    }
  }, [initialCategory]);

  const slider = useShopSlider(activeCat, zh ? "zh" : "en");

  const visibleItems = useMemo(() => {
    if (activeCat === "all") return shopData.items;
    return shopData.items.filter((it) => it.category === activeCat);
  }, [activeCat]);

  const handleCopyWechat = async () => {
    try {
      await copyText(shopData.wechat);
      setCopiedWx(true);
      trackEvent("copy_shop_wechat", { slot: "shop_page" });
      setTimeout(() => setCopiedWx(false), 2200);
    } catch {
      // 忽略剪贴板受限异常
    }
  };

  return (
    <section className="shop-page" data-testid="shop-page" aria-label={zh ? "AI 商城" : "AI Shop"}>
      {/* 顶部双栏：左侧科研算力选型导语 + 右侧「排障与自助售后工具台」信任背书 */}
      <div className="shop-hero-grid">
        <div className="shop-hero-main">
          <span className="shop-live-pill">
            <i className="shop-live-dot" aria-hidden="true" />
            {zh
              ? `科研鼠鼠官方认证小店 · 24h 自动发卡 · 30 天订阅质保`
              : "Verified Research Hamster Shop · 24/7 Instant Delivery · 30-Day Warranty"}
          </span>
          <h1 className="shop-hero-title">
            {zh ? "科研 AI 账号与订阅商城" : "Research AI Plans & Top-up"}
          </h1>
          <p className="shop-hero-sub">
            {zh ? (
              <>
                专为使用 Claude Code、Codex 与 Antigravity 的科研人整理。
                <br />
                支持咨询客服免手续费与开具发票。
              </>
            ) : (
              "Curated for researchers using Claude Code, Codex, and Antigravity. Contact support for zero-fee top-ups and official invoices."
            )}
          </p>
          <div className="shop-hero-actions">
            <a
              className="shop-btn-primary"
              href={shopData.shopUrl}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={() => trackEvent("click_shop_all", { slot: "shop_hero" })}
            >
              {zh ? "前往订阅商店 ↗" : "Visit Subscription Store ↗"}
            </a>
            <button
              type="button"
              className="shop-btn-secondary"
              onClick={handleCopyWechat}
              title={zh ? "点击复制鼠鼠微信号" : "Click to copy WeChat ID"}
            >
              {copiedWx
                ? zh ? `已复制微信号 ${shopData.wechat} ✓` : `Copied WeChat ${shopData.wechat} ✓`
                : zh ? `鼠鼠微信：${shopData.wechat}` : `WeChat: ${shopData.wechat}`}
            </button>
          </div>
        </div>

        <details className="shop-workbench-card" open={!window.matchMedia("(max-width:760px)").matches} aria-label={zh ? "排障与售后自助台" : "Setup & Support Tools"}>
          <summary className="shop-wb-head" style={{cursor:"pointer"}}>
            <strong>{zh ? "装机排障与售后直达" : "Setup & Troubleshooting"}</strong>
            <span>{zh ? "先查再买 · 避坑防封" : "Guides & Support"}</span>
          </summary>
          <div className="shop-wb-grid">
            {[
              { slug: "network-and-account-safety", title: zh ? "外网防封设置" : "Network Safety", sub: zh ? "Clash TUN 防跳节点" : "Prevent account bans" },
              { slug: "codex-phone-verification-and-otp", title: zh ? "Codex 手机验证" : "Codex Phone Verify", sub: zh ? "接码与直登排障" : "OTP troubleshooting" },
              { slug: "google-login-qr-verification", title: zh ? "Google 扫码过验" : "Google QR Fix", sub: zh ? "Antigravity 登录报错" : "Antigravity login fix" },
              { slug: "claude-code-setup", title: zh ? "Claude Code 装机" : "Claude Code Guide", sub: zh ? "零命令配置科研技能" : "Quick setup steps" },
            ].map((g) => (
              <button
                key={g.slug}
                type="button"
                className="shop-wb-item"
                onClick={() => onOpenGuide?.(g.slug)}
              >
                <strong>{g.title}</strong>
                <span>{g.sub}</span>
              </button>
            ))}
          </div>
        </details>
      </div>

      {/* 3 秒按科研场景选号导购条：帮助新手快速区分成品号与直充 */}
      <div className="shop-quick-pick" aria-label={zh ? "按科研场景快速选号" : "Quick plan selector"}>
        <div className="shop-quick-pick-head">
          <strong>{zh ? "3 秒选号：按你的科研场景直接挑" : "3-Second Picker: Match Your Research Workflow"}</strong>
          <span>{zh ? "成品号自带现成海外账号 · 个人号直充充到自己账号" : "Accounts come ready-to-use · Top-ups apply to your own account"}</span>
        </div>
        <div className="shop-quick-pick-grid">
          {[
            {
              id: "gpt-plus-account",
              scene_zh: "日常改论文 / 跑 Codex · 性价比首选",
              scene_en: "Daily Writing & Codex · Best Value",
              pick_zh: "GPT Plus 稳定成品号",
              pick_en: "GPT Plus Verified Account",
              reason_zh: "真实账单非试用号，到手换绑自己邮箱即可用",
              reason_en: "Real billing (not trial), changeable email",
            },
            {
              id: "gpt-plus-20",
              scene_zh: "稳定长期主力 · 充自己账号",
              scene_en: "Long-Term Stable · Personal Top-up",
              pick_zh: "ChatGPT Plus 个人号直充",
              pick_en: "ChatGPT Plus Direct Top-up",
              reason_zh: "正规 VISA 卡直充到自己账号，可查官方账单，长期使用最稳",
              reason_en: "Direct VISA top-up to your own account with official billing",
            },
            {
              id: "gemini-pro-account",
              scene_zh: "读百篇英文 PDF / NotebookLM",
              scene_en: "100+ PDFs & NotebookLM",
              pick_zh: "Gemini Pro 美区成品号",
              pick_en: "Gemini Pro US Account",
              reason_zh: "现货秒发含 2FA 与登录教程，大窗口读文献很省心",
              reason_en: "Instant delivery with 2FA & setup walkthrough",
            },
          ].map((rec) => {
            const target = (shopData.items || []).find((it) => it.id === rec.id);
            if (!target) return null;
            return (
              <button
                key={rec.id}
                type="button"
                className="shop-quick-pick-card"
                onClick={() => {
                  trackEvent("click_shop_quick_pick", { item: target.id, price: target.price });
                  setCheckoutItem(target);
                }}
              >
                <span className="shop-quick-pick-scene">{zh ? rec.scene_zh : rec.scene_en}</span>
                <div className="shop-quick-pick-row">
                  <strong>{zh ? rec.pick_zh : rec.pick_en}</strong>
                  <em>¥{target.price}</em>
                </div>
                <p>{zh ? rec.reason_zh : rec.reason_en}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 分类物理滑块筛选 */}
      <div className="shop-filter-bar">
        <div
          ref={slider.containerRef}
          className="shop-cat-tabs has-sliding-pill"
          role="tablist"
          aria-label={zh ? "商品分类" : "Product categories"}
        >
          <span className="sliding-pill-thumb is-ink-thumb" style={slider.thumbStyle} aria-hidden="true" />
          {shopData.categories.map((cat) => {
            const isActive = activeCat === cat.id;
            const count =
              cat.id === "all"
                ? shopData.items.length
                : shopData.items.filter((it) => it.category === cat.id).length;
            return (
              <button
                key={cat.id}
                ref={slider.register(cat.id)}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`shop-cat-tab${isActive ? " is-active" : ""}`}
                onClick={() => setActiveCat(cat.id)}
              >
                <span>{zh ? cat.zh : cat.en}</span>
                <em>{count}</em>
              </button>
            );
          })}
        </div>
        <span className="shop-deposit-note">
          {zh ? shopData.depositNote : "Verified Merchant · 24/7 Auto Delivery"}
        </span>
      </div>

      {/* 现货商品选品网格：点击单品直达对应三方付款页 */}
      <div className="shop-grid" data-testid="shop-product-grid">
        {visibleItems.map((item, idx) => {
          const isOut = item.inStock === false;
          const isFeatured = !isOut && Boolean(item.featured);
          const isFlagship = !isOut && idx === 0 && activeCat === "all";
          const deliveryText = zh
            ? item.deliveryLabel_zh || "24h 自动发货"
            : item.deliveryLabel_en || "Instant";
          return (
          <article
            key={item.id}
            className={`shop-card${isOut ? " is-out-of-stock" : ""}${isFeatured ? " is-featured" : ""}${isFlagship ? " is-flagship" : ""}`}
            data-testid="shop-product-card"
          >
            <div className="shop-card-top">
              <span className="shop-card-cat">{zh ? item.tag_zh : item.tag_en}</span>
              <span className={`shop-card-badge${isOut ? " is-out" : item.featured ? " is-hot" : ""}`}>
                {zh ? item.badge_zh : item.badge_en}
              </span>
            </div>

            <h2 className="shop-card-title">{zh ? item.title_zh : item.title_en}</h2>
            <p className="shop-card-desc">{zh ? item.desc_zh : item.desc_en}</p>

            <div className="shop-card-specs">
              {(zh ? item.specs_zh : item.specs_en).map((sp) => (
                <span key={sp}>{sp}</span>
              ))}
            </div>

            <div className="shop-card-foot">
              <div className="shop-price-box">
                <div className="shop-price-val">
                  <em>¥</em>
                  <strong>{item.price}</strong>
                </div>
                <span className={`shop-stock-line${isOut ? " is-out" : ""}`}>
                  <i aria-hidden="true" />
                  {isOut
                    ? zh ? `${item.soldLabel_zh} · 暂时缺货` : `${item.soldLabel_en} · Out of stock`
                    : zh ? `${item.soldLabel_zh} · ${deliveryText}` : `${item.soldLabel_en} · ${deliveryText}`}
                </span>
              </div>
              {isOut ? (
                <button
                  type="button"
                  className="shop-buy-btn is-restock"
                  onClick={async () => {
                    try {
                      await copyText(shopData.wechat);
                      setRestockCopiedId(item.id);
                      trackEvent("click_shop_restock_wechat", { slot: "shop_grid", item: item.id });
                      window.setTimeout(
                        () => setRestockCopiedId((cur) => (cur === item.id ? "" : cur)),
                        2600,
                      );
                    } catch {
                      // 忽略剪贴板受限异常
                    }
                  }}
                >
                  {restockCopiedId === item.id
                    ? zh ? `已复制微信 ${shopData.wechat} ✓` : "WeChat copied ✓"
                    : zh ? "补货微信通知" : "Restock notify"}
                </button>
              ) : (
                <button
                  type="button"
                  className="shop-buy-btn"
                  onClick={() => {
                    trackEvent("click_shop_item", {
                      slot: "shop_grid",
                      item: item.id,
                      price: item.price,
                    });
                    setCheckoutItem(item);
                  }}
                >
                  {zh ? "立即购买 →" : "Order now →"}
                </button>
              )}
            </div>
          </article>
          );
        })}
      </div>
      <ShopCheckoutModal
        item={checkoutItem}
        zh={zh}
        slot="shop_grid"
        onClose={() => setCheckoutItem(null)}
      />
    </section>
  );
}
