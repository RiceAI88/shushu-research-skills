const SITE_URL = "https://riceai985.cc/";
export const CLARITY_PROJECT_ID = "zihqusczc3";
export const LA_ID = "3RvWxo8gzUw6CRfi";
export const LA_CK = "3RvWxo8gzUw6CRfi";

let started = false;

export function startAnalytics() {
  const site = new URL(SITE_URL);
  if (
    started ||
    location.origin !== site.origin ||
    !location.pathname.startsWith(site.pathname) ||
    navigator.webdriver
  ) {
    return;
  }
  started = true;

  // 仅保留落地路径与约定的推广参数。
  const campaign = new URLSearchParams();
  for (const [key, value] of new URLSearchParams(location.search)) {
    if (/^utm_(source|medium|campaign)$/.test(key) && /^[a-z0-9_-]{1,64}$/i.test(value)) campaign.set(key, value);
  }
  const entryURL = location.pathname + (campaign.size ? "?" + campaign : "");

  // 探测访客本地语言与东八区时区，用于区分「国内挂 VPN 的中文用户」与「真实海外/爬虫流量」
  const primaryLang = String(navigator.language || "").slice(0, 16) || "unknown";
  const isZhBrowser =
    /^zh\b/i.test(primaryLang) ||
    (Array.isArray(navigator.languages) && navigator.languages.some((l) => /^zh\b/i.test(String(l))));
  let tzName = "";
  try {
    tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    tzName = "";
  }
  const isUtc8 =
    new Date().getTimezoneOffset() === -480 ||
    /^Asia\/(Shanghai|Chongqing|Harbin|Urumqi|Hong_Kong|Macau|Taipei)$/i.test(tzName);
  const visitorOrigin = isZhBrowser || isUtc8 ? "cn_env" : "non_cn_env";

  // 1. Microsoft Clarity（录屏回放 + 点击/滚动热力图 + 转化事件标记）
  if (CLARITY_PROJECT_ID) {
    window.clarity =
      window.clarity ||
      function () {
        (window.clarity.q = window.clarity.q || []).push(arguments);
      };
    window.clarity("set", "entry_url", entryURL);
    window.clarity("set", "visitor_origin", visitorOrigin);
    window.clarity("set", "browser_lang", primaryLang);
    window.clarity("set", "tz_utc8", isUtc8 ? "yes" : "no");
    if (document.referrer) {
      window.clarity("set", "entry_referrer", new URL(document.referrer).origin);
    }
    const clarityScript = document.createElement("script");
    clarityScript.async = true;
    clarityScript.defer = true;
    clarityScript.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`;
    clarityScript.dataset.clarityId = CLARITY_PROJECT_ID;
    document.head.append(clarityScript);
  }

  // 2. 51LA V6 国内流量与事件统计（配置 LA_ID 后自动生效）
  if (LA_ID) {
    const laScript = document.createElement("script");
    laScript.id = "LA_COLLECT";
    laScript.async = true;
    laScript.charset = "UTF-8";
    laScript.src = "https://sdk.51.la/js-sdk-pro.min.js";
    laScript.addEventListener(
      "load",
      () => {
        try {
          window.LA?.init({
            id: LA_ID,
            ck: LA_CK || LA_ID,
            autoTrack: true,
            hashMode: false,
          });
          // 上报访客本地语言与东八区标记，在 51LA 事件报表可无视 VPN 归属地统计真实中文环境访客
          window.LA?.track?.("visitor_env", {
            origin: visitorOrigin,
            zh_browser: isZhBrowser ? "yes" : "no",
            tz_utc8: isUtc8 ? "yes" : "no",
            browser_lang: primaryLang,
          });
        } catch {
          /* 统计初始化异常绝不阻断正常浏览 */
        }
      },
      { once: true },
    );
    document.head.append(laScript);
  }
}

// 统一上报核心转化点击与工具复制行为（同时支持 Clarity 会话事件筛选与 51LA 事件报表）
export function trackEvent(name, data = {}) {
  if (typeof window === "undefined" || (typeof navigator !== "undefined" && navigator.webdriver) || !name) return;
  // Never forward user-entered text to event providers.
  data = Object.fromEntries(Object.entries(data).filter(([key]) => !/^(query|q|search|text|prompt|url)$/i.test(key)));
  try {
    if (typeof window.clarity === "function") {
      window.clarity("event", name);
      for (const [k, v] of Object.entries(data || {})) {
        if (v !== undefined && v !== null && v !== "") {
          window.clarity("set", `${name}_${k}`, String(v));
        }
      }
    }
    if (window.LA?.track) {
      window.LA.track(name, data);
    }
  } catch {
    /* ignore */
  }
}
