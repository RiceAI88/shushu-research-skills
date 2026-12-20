import { PALETTE, RESEARCH } from "./palette.js";

function rgb(hex) {
  if (!/^#[\da-f]{6}$/i.test(hex)) throw new Error("Expected #RRGGBB: " + hex);
  return hex.slice(1).match(/../g).map(pair => parseInt(pair, 16));
}

function mix(from, to, weight) {
  const end = rgb(to);
  return "#" + rgb(from).map((v, i) =>
    Math.round(v + (end[i] - v) * weight).toString(16).padStart(2, "0"),
  ).join("");
}

// 保留原版校色；改动任一基色时，只重新推导依赖它的色阶。
function makeTheme(palette, dark) {
  const { primary: brand, warm: accent, bg, panel, text: ink, muted } = palette;
  const tone = (key, original, derived) =>
    palette[key].toUpperCase() === RESEARCH[key] ? original : derived;
  const white = "#FFFFFF", black = "#000000";
  const brandTone = (original, target, weight) => tone("primary", original, mix(brand, target, weight));
  const warmTone = (original, target, weight) => tone("warm", original, mix(accent, target, weight));
  const primary = dark ? brandTone("#8CC9FF", white, .56) : brand;
  const warm = dark ? palette.darkWarm ?? warmTone("#FF9966", white, .47) : accent;
  const brandFill = dark ? (palette.darkBrand ?? primary) : palette.brand ?? primary;
  const marker = palette.marker ?? warm;
  const primaryStrong = dark ? primary : brandTone("#1B4FA4", black, .12);
  const primaryHover = dark ? brandTone("#B8DDFF", white, .72) : brandTone("#163F83", black, .26);
  const text = dark ? (palette.darkText ?? tone("text", "#F4F7FF", mix(ink, white, .96))) : ink;
  const textSecondary = dark ? (palette.darkMuted ?? tone("muted", "#A1AFC4", mix(muted, white, .5))) : muted;
  // 暗色画布、卡片共用正文底色，避免换色后留下旧色的深蓝卡片。
  function darkSurface(key, original, shade) {
    if (ink === RESEARCH.text && palette[key] === RESEARCH[key]) return original;
    return mix(mix(ink, black, shade), palette[key], .025);
  }
  const bgLayout = dark ? (palette.darkBg ?? darkSurface("bg", "#080D16", .64)) : bg;
  const bgContainer = dark ? (palette.darkPanel ?? darkSurface("panel", "#0D1420", .4)) : panel;
  const deep = dark ? brandTone("#38BDF8", white, .32) : brandTone("#647FA8", muted, .55);
  const hint = dark ? tone("text", "#192233", mix(ink, white, .1)) : tone("text", "#EEF1F5", mix(muted, white, .925));
  const body = dark ? tone("text", "#CDD6E4", mix(ink, white, .84)) : tone("text", "#303A48", mix(ink, muted, .56));
  const border = dark ? tone("text", "#253346", mix(ink, white, .18)) : tone("text", "#E1E6ED", mix(ink, white, .89));
  const field = dark ? (palette.darkPanel ?? tone("text", "#101A29", mix(ink, white, .04))) : panel;
  const onDark = brandTone("#08182B", black, .8);
  const warmStrong = dark
    ? (palette.darkWarm ? mix(warm, white, .3) : warmTone("#FFB781", white, .63))
    : warmTone("#AB3619", black, .18);
  const tint = dark ? primary + "24" : brandTone("#EEF4FD", white, .93);
  const variables = {
    brand: brandFill, growth: dark ? (palette.darkBrand ? warm : primary) : warm,
    primary, "primary-rgb": rgb(primary).join(" "), "primary-strong": primaryStrong,
    "primary-hover": primaryHover, "on-primary-dark": onDark,
    secondary: dark ? primaryHover : primaryStrong, deep,
    selected: tone("text", dark ? "#F4F4F5" : "#18181B", text),
    "on-selected": dark ? tone("text", "#09090B", bgLayout) : white,
    bg: bgLayout, panel: bgContainer, field, text, body, muted: textSecondary,
    faint: tone("muted", dark ? "#8592A6" : "#758399", mix(textSecondary, bgContainer, .19)),
    tint, hint, "tag-bg": dark ? hint : palette.tag ?? tone("text", "#F4F4F5", mix(ink, white, .95)),
    warm, "warm-rgb": rgb(warm).join(" "), "warm-strong": warmStrong,
    "warm-tint": dark ? warm + "26" : warmTone("#FFF7ED", white, .93),
    "atlas-halo": dark ? brandTone("#57AAFF", white, .4) + "5c" : warmTone("#F16933", white, .18) + "26",
    "atlas-sky": brandTone("#256ABA", black, .12) + "59",
    "atlas-base": brandTone("#174B96", black, .36) + "a8",
  };
  return {
    primary, primaryHover, warm, text, textSecondary, border, bgLayout, bgContainer, tint,
    tableHeaderBg: dark ? field : bg, link: primary, linkHover: dark ? primaryHover : primaryStrong,
    linkActive: primaryHover, onPrimary: dark ? onDark : white,
    chartSeries: [primary, deep, warm],
    categories: [primary, warm, "#0284C7", "#0F766E", "#64748B", "#94A3B8"],
    particles: [
      dark ? brandTone("#BAD3F3", white, .72) : brandTone("#506F97", muted, .65),
      dark ? brandTone("#8BC6FF", white, .56) : brandTone("#5B8BBE", white, .25),
    ].map(color => rgb(color).join(", ")),
    surface: {
      marker,
      ridge: dark ? palette.darkWarm ?? warmTone("#FFAC70", white, .54) : palette.brand ?? warmTone("#E94B21", white, .07),
      guide: dark ? brandTone("#8ABAFF", white, .48) + "60" : brandTone("#8793A5", muted, .8) + "61",
      dots: dark ? brandTone("#B8DAFF", white, .74) + "80" : brandTone("#9DA6B4", white, .6) + "48",
      stroke: brandTone("#17263E", ink, .8),
      fill: dark ? brandTone("#041329", black, .86) : tone("bg", "#F6F7F9", mix(bg, ink, .02)),
      spark: brandTone("#A4D9FF", white, .64),
      gradient: [brandTone("#EFFFFF", white, .95), brandTone("#83CCFF", white, .58),
        brandTone("#4789F1", white, .22), brandTone("#243E67", black, .52)],
    },
    variables,
  };
}

export function createThemes(palette) {
  return { light: makeTheme(palette, false), dark: makeTheme(palette, true) };
}

export const THEME_TOKENS = createThemes(PALETTE);

function cssVariables(theme, keys = Object.keys(theme.variables)) {
  return keys.map(key => "--prs-" + key + ":" + theme.variables[key] + ";").join("");
}

// 无 React 的月报、404 页面跟随系统明暗模式。
export function staticThemeCss() {
  const css = t => cssVariables(t) + "--prs-surface:" + t.variables.hint
    + ";--prs-border:" + t.border + ";--prs-on-primary:" + t.onPrimary + ";";
  return ":root{" + css(THEME_TOKENS.light) + "}"
    + "@media(prefers-color-scheme:dark){:root{" + css(THEME_TOKENS.dark) + "}}";
}

// Vite 在首屏绘制前注入。试色面板也走同一条生成路径。
export function themeCss(themes) {
  const original = PALETTE === RESEARCH ? THEME_TOKENS : createThemes(RESEARCH);
  const sponsor = ["text", "panel", "muted", "faint", "body"];
  return ":root{" + cssVariables(themes.light) + "}[data-theme=dark]{" + cssVariables(themes.dark) + "}"
    + ".sponsor-section{" + cssVariables(original.light, sponsor) + "}"
    + "[data-theme=dark] .sponsor-section{" + cssVariables(original.dark, sponsor) + "}";
}
