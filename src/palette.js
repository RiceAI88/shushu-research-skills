// 内置色板。保留 RESEARCH 作为原版校色基准；只需修改文件末尾的 PALETTE。
export const RESEARCH = {
  primary: "#215AB5", warm: "#CB451C", bg: "#FAFBFC",
  panel: "#FFFFFF", text: "#111822", muted: "#5D6879",
};

export const IRIS = {
  primary: "#5D48B2", warm: "#B63B60", bg: "#F9F9FD",
  panel: "#FFFFFF", text: "#1D1930", muted: "#655F78",
};

export const INK = {
  primary: "#334D63", warm: "#A64A22", bg: "#F8F8F6",
  panel: "#FFFEFA", text: "#1E2328", muted: "#60686F",
};

// Logo 的深绿轮廓与薄荷色书封。亮底上将薄荷色压暗，保证小字可读。
export const HAMSTER = {
  primary: "#007747", warm: "#008A50", darkWarm: "#69F8BA",
  brand: "#00B96B", marker: "#FF8A34", tag: "#F3F6FA",
  bg: "#FFFFFF", panel: "#FFFFFF", text: "#111111", muted: "#595959",
};

// 运行 npm run dev，访问 /?palette=1 试色。替换下一行即可发布选定色板。
// 科研鼠鼠视觉语言 v1.0：连续纯白画布 #FFFFFF + 浅中性灰 #F6F6F7 + 主黑 #101010 + 品牌鲜橙 #FF6321 / 操作深橙 #D63F00
export const STUDIO = {
  primary: "#101010", warm: "#D63F00", darkWarm: "#FF884D",
  brand: "#FF6321", darkBrand: "#FF783E", marker: "#FF6321", tag: "#F6F6F7",
  bg: "#FFFFFF", panel: "#FFFFFF", text: "#101010", muted: "#66686C",
  darkBg: "#0E0E10", darkPanel: "#161618", darkText: "#F5F5F7", darkMuted: "#989AA0",
};

export const studioPreview = (import.meta.env?.VITE_STUDIO ?? (typeof process !== "undefined" ? process.env.VITE_STUDIO : undefined)) === "true";
export const PALETTE = studioPreview ? STUDIO : HAMSTER;
