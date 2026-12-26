import { OFFICIAL_CASES_BATCH2 } from "./officialCasesBatch2.js";

// 首屏极简案例索引：仅保留首页卡片与全站筛选必需的轻量字段（< 2 KB gzip），
// 完整 Prompt / 环境 / 讲稿 / 官方案例全部拆分到 src/outputCaseDetails.js 随详情抽屉懒加载。
export const TRUST_LEVELS = {
  verified: {
    id: "verified",
    label: ["鼠鼠实测", "Verified"],
    short: ["鼠鼠实测 ✓", "Verified ✓"],
  },
  official: {
    id: "official",
    label: ["官方案例", "Official"],
    short: ["官方案例", "Official"],
  },
  community: {
    id: "community",
    label: ["用户实测", "Community"],
    short: ["用户实测", "Community"],
  },
  mock: {
    id: "mock",
    label: ["效果示意", "Preview"],
    short: ["效果示意", "Preview"],
  },
};

export const ASSET_REPO = "RiceAI88/shushu-cases-assets";
export const ASSET_RELEASE_TAG = "v1-cases";
export const CDN_PREVIEW_BASE = `https://cdn.jsdelivr.net/gh/${ASSET_REPO}@main/previews`;
const RELEASE_DOWNLOAD_BASE = `https://github.com/${ASSET_REPO}/releases/download/${ASSET_RELEASE_TAG}`;

const cases = {
  "imbad0202/academic-research-skills": {
    id: "matrix",
    storage: "local",
    trustLevel: "verified",
    displayMode: "table",
    pages: ["preview.png"],
    label: ["文献对照表", "Evidence table"],
    title: ["三篇论文的 Top-1 能直接比吗？", "Can Top-1 scores be compared?"],
    table: {
      headers: [
        ["来源", "模型", "指标", "原文数值", "测试裁剪"],
        ["Src", "Model", "Metric", "Reported", "Crop"],
      ],
      rows: [
        [
          ["A", "ResNet-50", "错误率", "22.85%", "十裁剪"],
          ["B", "DenseNet-121", "错误率", "25.02% / 23.61%", "单 / 十裁剪"],
          ["C", "MobileNetV2", "准确率", "72.0%", "表中未注明"],
        ],
        [
          ["A", "ResNet-50", "Error", "22.85%", "10-crop"],
          ["B", "DenseNet-121", "Error", "25.02% / 23.61%", "1 / 10-crop"],
          ["C", "MobileNetV2", "Accuracy", "72.0%", "Unspecified"],
        ],
      ],
    },
  },
  "chenliu-1996/figures4papers": {
    id: "figure",
    storage: "local",
    trustLevel: "verified",
    hasOfficial: true,
    displayMode: "image",
    pages: ["preview.png"],
    label: ["矢量图", "Vector plot"],
    title: ["DenseNet · 裁剪方式与错误率", "DenseNet · Top-1 error by crop protocol"],
  },
  "ningzimu/codex-ppt-skill": {
    id: "slides",
    storage: "local",
    trustLevel: "verified",
    displayMode: "slides",
    pages: ["page-1.png", "page-2.png", "page-3.png"],
    label: ["组会 PPT", "Slides"],
    title: ["ImageNet 指标核查 · 组会汇报", "ImageNet metrics · lab meeting"],
  },
  "aiscientists-dev/academic-humanizer": {
    id: "humanizer",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "diff",
    pages: ["preview.webp"],
    label: ["润色对照", "De-AI Diff"],
    title: ["剔除 AI 套话 · 0 数值与引用篡改", "Strip LLM Clichés · 0 Citation Edits"],
    diff: {
      beforeLabel: ["修改前 · 典型 AI 套话初稿", "Before · LLM cliché draft"],
      afterLabel: ["修改后 · 精炼学术表达", "After · Concise academic prose"],
      before: [
        "In the rapidly evolving landscape of digital innovation, this study delves into the multifaceted interplay... vividly underscore that the policy injects robust momentum (11.4%, p<0.01) [12].",
        "In the rapidly evolving landscape, this study delves into the multifaceted interplay... vividly underscores that the policy injects robust momentum (11.4%, p<0.01) [12].",
      ],
      after: [
        "This study examines the effect of broadband expansion on regional patent output. Panel estimates show annual filings rose by 11.4% (p < 0.01) [12].",
        "This study examines the effect of broadband expansion on regional patent output. Panel estimates show annual filings rose by 11.4% (p < 0.01) [12].",
      ],
    },
  },
  "brycewang-stanford/auto-empirical-research-skills": {
    id: "empirical",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "table",
    pages: ["preview.webp"],
    label: ["实证三线表", "DID Table"],
    title: ["1,200 条面板数据 · 双向固定效应 DID 三线表", "Two-Way FE DID Table (N = 1,200)"],
    table: {
      headers: [
        ["变量", "(1) OLS", "(2) 城市 FE", "(3) 双向 FE"],
        ["Variables", "(1) OLS", "(2) City FE", "(3) Two-Way FE"],
      ],
      rows: [
        [
          ["Treat×Post", "0.172***", "0.245***", "0.104***"],
          ["标准误", "(0.033)", "(0.024)", "(0.033)"],
          ["观测值 / R²", "1,200 / 0.171", "1,200 / 0.759", "1,200 / 0.772"],
        ],
        [
          ["Treat×Post", "0.172***", "0.245***", "0.104***"],
          ["Std. Err.", "(0.033)", "(0.024)", "(0.033)"],
          ["Obs / R²", "1,200 / 0.171", "1,200 / 0.759", "1,200 / 0.772"],
        ],
      ],
    },
  },
  "edwardxlai/easyread": {
    id: "easyread",
    storage: "cdn",
    trustLevel: "verified",
    hasOfficial: true,
    displayMode: "bilingual",
    pages: ["preview.webp"],
    label: ["双语精读", "Bilingual Notes"],
    title: ["Attention 缩放因子 · 逐段精译与公式批注", "Scaled Dot-Product Attention · Bilingual Notes"],
    bilingual: {
      en: "We compute the dot products of the query with all keys, divide each by √d_k, and apply a softmax function to obtain the weights on the values.",
      zh: "计算 Query 与全部 Key 的点积，除以缩放因子 √d_k 再经 Softmax 归一化。核心批注：点积方差为 d_k，缩放后方差回落至 1，避免梯度消失。",
    },
  },
  "dwzhu-pku/paperbanana": {
    id: "paperbanana",
    storage: "cdn",
    trustLevel: "verified",
    hasOfficial: true,
    displayMode: "image",
    pages: ["preview.webp"],
    label: ["矢量架构图", "Editable SVG"],
    title: ["动态稀疏路由 Transformer · 可编辑矢量架构图", "Dynamic Sparse Routing · Editable SVG"],
  },
  "wanshuiyin/auto-claude-code-research-in-sleep": {
    id: "repro",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "table",
    pages: ["preview.webp"],
    label: ["消融实测表", "Ablation Log"],
    title: ["5 折交叉验证消融实测 · Breast Cancer (seed=42)", "5-Fold CV Ablation · Breast Cancer (seed=42)"],
    table: {
      headers: [
        ["实验变体", "准确率", "F1", "AUC", "变化"],
        ["Variant", "Acc", "F1", "AUC", "Delta"],
      ],
      rows: [
        [
          ["Full (Scaler+L2)", "97.36%", "97.93%", "0.9947", "Baseline"],
          ["w/o Scaling", "95.43%", "96.39%", "0.9897", "-1.93%"],
          ["w/o L2 Reg", "95.61%", "96.50%", "0.9795", "-1.76%"],
          ["Shallow Tree", "92.44%", "94.02%", "0.9461", "-4.92%"],
        ],
        [
          ["Full (Scaler+L2)", "97.36%", "97.93%", "0.9947", "Baseline"],
          ["w/o Scaling", "95.43%", "96.39%", "0.9897", "-1.93%"],
          ["w/o L2 Reg", "95.61%", "96.50%", "0.9795", "-1.76%"],
          ["Shallow Tree", "92.44%", "94.02%", "0.9461", "-4.92%"],
        ],
      ],
    },
  },
  "mlnlp-world/paper-rebuttal-tips": {
    id: "rebuttal",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "diff",
    pages: ["preview.webp"],
    label: ["返修回复信", "Rebuttal"],
    title: ["审稿人质疑 7B 规模消融 · 点对点回复定位", "Point-by-Point Rebuttal · Scale & Latency"],
    diff: {
      beforeLabel: ["审稿人质疑 · Reviewer #2 (W2)", "Reviewer #2 Concern (W2)"],
      afterLabel: ["点对点专业回复 · 带正文定位", "Structured Response with Pointers"],
      before: [
        "W2: Ablation in Sec 4.2 is only on 1.3B. Unclear whether dynamic sparse routing holds at 7B without hurting perplexity or adding routing overhead.",
        "W2: Ablation in Sec 4.2 is only on 1.3B. Unclear whether dynamic sparse routing holds at 7B without hurting perplexity or adding routing overhead.",
      ],
      after: [
        "We extended ablation to 7B: (1) PPL improves by -0.18 at 62% sparsity (Table R1, p.13, blue); (2) Gate adds 1.9% time, net -34.2% latency (Sec 4.3, p.7).",
        "We extended ablation to 7B: (1) PPL improves by -0.18 at 62% sparsity (Table R1, p.13, blue); (2) Gate adds 1.9% time, net -34.2% latency (Sec 4.3, p.7).",
      ],
    },
  },
  "cookjohn/cnki-skills": {
    id: "cnki",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "table",
    pages: ["preview.webp"],
    label: ["知网题录表", "CNKI Index"],
    title: ["CSSCI 核心期刊检索整理 · 数字经济与生产率", "CSSCI Literature Index · Digital Economy"],
    table: {
      headers: [
        ["期刊", "作者（年份）", "篇名", "实证方法"],
        ["Journal", "Author (Yr)", "Title", "Method"],
      ],
      rows: [
        [
          ["管理世界", "赵涛 等 (2020)", "数字经济、创业活跃度与高质量发展", "地级市面板 + 机制"],
          ["中国工业经济", "黄群慧 等 (2019)", "互联网发展与制造业生产率提升", "历史邮电工具变量 IV"],
          ["中国工业经济", "柏培文、张云 (2021)", "数字经济、人口红利下降与劳动权益", "省际面板 + 异质性"],
        ],
        [
          ["Mgmt World", "Zhao et al. (2020)", "Digital Economy & High-Quality Dev.", "City Panel + Mech."],
          ["China Ind Econ", "Huang et al. (2019)", "Internet Dev. & Mfg. Productivity", "Historical IV"],
          ["China Ind Econ", "Bai & Zhang (2021)", "Digital Economy & Labor Rights", "Provincial Panel"],
        ],
      ],
    },
  },
  "gostyan/docx-skill-4-cn-paper": {
    id: "docx",
    storage: "cdn",
    trustLevel: "verified",
    hasOfficial: true,
    displayMode: "image",
    pages: ["preview.webp"],
    label: ["Word 排版对照", "DOCX Format"],
    title: ["中文硕士学位论文 · 国标格式自动排版成品", "Chinese Thesis Auto-Formatting (DOCX)"],
  },
  "k-dense-ai/scientific-agent-skills": {
    id: "scientific",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "image",
    pages: ["preview.webp"],
    label: ["统计与 ROC 图", "Stats & ROC"],
    title: ["队列生物标志物 · Mann-Whitney U 检验与 ROC 分析", "Biomarker Cohort · Mann-Whitney U & ROC"],
  },
  // Top 100 热门项目 · 官方案例索引（完整图文随抽屉懒加载自 outputCaseDetails.js）
  "hkustdial/supervisor-skills": { id: "supervisor", storage: "cdn", trustLevel: "official", label: ["论文前后对比", "Before / After"] },
  "aiming-lab/autoresearchclaw": { id: "autoresearchclaw", storage: "cdn", trustLevel: "official", label: ["生成论文样张", "Sample Paper"] },
  "larashero3-dotcom/lieflat-charts": { id: "lieflat-charts", storage: "cdn", trustLevel: "official", label: ["科研数据可视化", "Data Viz"] },
  "wubing2023/paperspine": { id: "paperspine", storage: "cdn", trustLevel: "official", label: ["多面板科研图", "Multi-Panel Fig"] },
  "jihe520/mathmodelagent": { id: "mathmodelagent", storage: "cdn", trustLevel: "official", label: ["数模转会议论文", "Paper Demo"] },
  "mikubaka88/ccfa-skills": { id: "ccfa-skills", storage: "cdn", trustLevel: "official", label: ["顶会架构图", "Top-Conf Fig"] },
  "icip-cas/pptagent": { id: "pptagent", storage: "cdn", trustLevel: "official", label: ["自动学术 PPT", "Auto Slides"] },
  "evoscientist/evoscientist": { id: "evoscientist", storage: "cdn", trustLevel: "official", label: ["顶会论文案例", "Paper Showcase"] },
  "synthetic-sciences/openscience": { id: "openscience", storage: "cdn", trustLevel: "official", label: ["科研工作台实景", "Workspace"] },
  "paper2poster/paper2poster": { id: "paper2poster", storage: "cdn", trustLevel: "official", label: ["论文转学术海报", "Academic Poster"] },
  "poco-ai/agentero": { id: "agentero", storage: "cdn", trustLevel: "official", label: ["文献工作台", "Reading Space"] },
  "openags/paper-search-mcp": { id: "paper-search-mcp", storage: "cdn", trustLevel: "official", label: ["文献检索演示", "Search Demo"] },
  "ligphidonk/academic-figure-generator": { id: "academic-figure-gen", storage: "cdn", trustLevel: "official", label: ["方法架构图", "Architecture"] },
  "evomap/autoresearch": { id: "evomap-autoresearch", storage: "cdn", trustLevel: "official", label: ["实验监控面板", "Pipeline Monitor"] },
  "zsyggg/paper-craft-skills": { id: "paper-craft", storage: "cdn", trustLevel: "official", label: ["论文插图成品", "Paper Figure"] },
  "pku-dair/autosci": { id: "autosci", storage: "cdn", trustLevel: "official", label: ["研究脉络树", "Research Tree"] },
  "917dhj/deeppapernote": { id: "deeppapernote", storage: "cdn", trustLevel: "official", label: ["论文精读笔记", "Reading Note"] },
  "hang-jin/editaplot": { id: "editaplot", storage: "cdn", trustLevel: "official", label: ["SHAP 科研图表", "SHAP Plot"] },
  "yjz211/vivid-illustration-skill": { id: "vivid-illustration", storage: "cdn", trustLevel: "official", label: ["顶会系统架构图", "Systems Fig"] },
  "spark-to-paper-skills/spark-to-paper-skills": { id: "spark-to-paper", storage: "cdn", trustLevel: "official", label: ["生成论文样张", "Sample Paper"] },
  "cynicalight/neoread": { id: "neoread", storage: "cdn", trustLevel: "official", label: ["双语对照精读", "Bilingual PDF"] },
  "trae1oung/paper-plot-skills": { id: "paper-plot", storage: "cdn", trustLevel: "official", label: ["顶会图复现", "Figure Repro"] },
  "crui5in/paper-ppt-agent": { id: "paper-ppt-agent", storage: "cdn", trustLevel: "official", label: ["论文转 PPT", "Paper Slides"] },
};

// 展开 Top 400 扩展官方案例极简表（80 款，保持首屏包体积极致精简）
for (const [repoKey, id, zhLabel, enLabel] of OFFICIAL_CASES_BATCH2) {
  if (!cases[repoKey]) {
    cases[repoKey] = {
      id,
      storage: "cdn",
      trustLevel: "official",
      label: [zhLabel, enLabel],
    };
  }
}

export function outputCase(repo) {
  return cases[repo?.toLowerCase()];
}

export function hasVerifiedCase(repo) {
  return Boolean(outputCase(repo));
}

export function caseTrustInfo(sample, zh = true) {
  // 有官方案例的项目统一展示「官方案例」标识，不再重复标注「鼠鼠实测」
  const key = sample?.hasOfficial ? "official" : sample?.trustLevel || "mock";
  const def = TRUST_LEVELS[key] || TRUST_LEVELS.mock;
  return {
    id: def.id,
    label: def.label[zh ? 0 : 1],
    short: def.short[zh ? 0 : 1],
  };
}

export function casePreviewUrl(sample, file) {
  if (sample.storage === "cdn") {
    return `${CDN_PREVIEW_BASE}/${sample.id}/${file}`;
  }
  return `/cases/${sample.id}/${file}`;
}

export function caseDownloadUrl(sample, file) {
  if (sample.storage === "cdn") {
    return `${RELEASE_DOWNLOAD_BASE}/${sample.id}__${file}`;
  }
  return `/cases/${sample.id}/${file}`;
}

export function caseFile(sample, file) {
  if (/^(?:preview|page-\d+|official)\.(?:webp|png)$/i.test(file)) {
    return casePreviewUrl(sample, file);
  }
  return caseDownloadUrl(sample, file);
}
