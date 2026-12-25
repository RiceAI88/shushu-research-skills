// 四级案例可信度标识体系：严格区分实测与示意，绝不混淆来源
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

// Assets are local snapshots, not live output from the upstream repositories.
const cases = {
  "imbad0202/academic-research-skills": {
    id: "matrix",
    trustLevel: "verified",
    displayMode: "table",
    testedAt: "2026-12-25",
    commit: "c3140d0ed695383e81fe90d0644bc4930f465590",
    source: "deep-research/templates/literature_matrix_template.md",
    pages: ["preview.png"],
    input: "sources.txt",
    output: "matrix.md",
    label: ["文献对照表", "Evidence table"],
    title: ["三篇论文的 Top-1 能直接比吗？", "Can Top-1 scores be compared?"],
    task: [
      "按 deep-research 的事实核查步骤，逐篇检查 ImageNet 表格的指标方向、模型版本和裁剪方式。",
      "Check metric direction, model variant and crop protocol in three ImageNet papers.",
    ],
    result: [
      "ResNet 和 DenseNet 报错误率，MobileNetV2 报准确率。第三篇表中未列裁剪数，不能直接排名。这里只核对了三篇原文，不是系统综述。",
      "Two papers report error, one accuracy. MobileNetV2 Table 4 omits crop count. This is a source check, not a systematic review.",
    ],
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
    prompt: [
      "请使用 academic-research-skills 的 deep-research 事实核查流程，阅读当前目录下的 ResNet (1512.03385v1 表3)、DenseNet (1608.06993v5 表3)、MobileNetV2 (1801.04381v4 表4) 原文 PDF，逐篇核对 ImageNet Top-1 的指标方向（准确率还是错误率）、模型变体、测试裁剪数与页码定位，缺失信息绝不推断，输出 Markdown 对照表 matrix.md。",
      "Using academic-research-skills deep-research fact-checking workflow, inspect ResNet (1512.03385v1 Table 3), DenseNet (1608.06993v5 Table 3), and MobileNetV2 (1801.04381v4 Table 4). Verify metric direction (error vs accuracy), model variant, crop protocol, and exact page numbers without guessing missing fields. Output matrix.md.",
    ],
    meta: {
      client: "Claude Code / Codex",
      runtime: "Python 3.13 + PyMuPDF",
      duration: ["约 45 秒", "~45s"],
      cost: ["零额外付费 API", "No extra API key"],
      caveat: [
        "仅核查论文表格，不包含多智能体系统综述或重训验证",
        "Verifies source tables only; not a full systematic review",
      ],
    },
  },
  "chenliu-1996/figures4papers": {
    id: "figure",
    trustLevel: "verified",
    displayMode: "image",
    testedAt: "2026-12-25",
    commit: "daa2833f03878454cb9b6ad3f9ecb68acad36ade",
    source: "scientific-figure-making/SKILL.md",
    pages: ["preview.png"],
    input: "data.csv",
    output: "figure.pdf",
    script: "plot.py.txt",
    label: ["矢量图", "Vector plot"],
    title: ["DenseNet · 裁剪方式与错误率", "DenseNet · Top-1 error by crop protocol"],
    task: [
      "用 PyMuPDF 从 DenseNet 表 3 提取四种深度的两列错误率，按 figures4papers 规范绘制矢量图。",
      "Extract eight error rates from DenseNet Table 3 and use the figures4papers plotting guide.",
    ],
    result: [
      "十裁剪比单裁剪低 1.12–1.72 个百分点，差距最大的是 169 层。图表由本站用脚本根据论文数据重绘，未重新训练模型。",
      "Ten crops reduced reported error by 1.12–1.72 percentage points. Custom plot based on published results, not retraining.",
    ],
    prompt: [
      "请遵循 figures4papers 的 scientific-figure-making 规范读取当前目录的 data.csv，对比 DenseNet 四个深度（121/169/201/264）的 Single crop 与 10 crops ImageNet Top-1 错误率。要求去上右边框、嵌 TrueType 字体（pdf.fonttype=42）、保留两位小数数据标注，输出矢量 figure.pdf 与 150 DPI 预览图 preview.png。",
      "Follow figures4papers scientific-figure-making guidelines to plot data.csv comparing single-crop vs 10-crop ImageNet Top-1 error across DenseNet depths (121/169/201/264). Remove top/right spines, embed TrueType fonts (pdf.fonttype=42), annotate 2-decimal values, and export vector figure.pdf plus preview.png.",
    ],
    meta: {
      client: "Claude Code / Codex",
      runtime: "Python 3.13 + Matplotlib 3.11",
      duration: ["约 20 秒", "~20s"],
      cost: ["零额外付费 API", "No extra API key"],
      caveat: [
        "中文标签需提前指定系统字体（如 PingFang SC / SimHei）以防乱码",
        "Set a CJK font explicitly if adding Chinese axis labels",
      ],
    },
  },
  "ningzimu/codex-ppt-skill": {
    id: "slides",
    trustLevel: "verified",
    displayMode: "slides",
    testedAt: "2026-12-25",
    commit: "781c3cc1a29fe91bda3392b684d104a13342dace",
    source: "skills/codex-ppt/scripts/assemble_ppt.py",
    pages: ["page-1.png", "page-2.png", "page-3.png"],
    input: "input.zip",
    output: "report.pptx",
    label: ["组会 PPT", "Slides"],
    title: ["ImageNet 指标核查 · 组会汇报", "ImageNet metrics · lab meeting"],
    task: [
      "本站用论文对照表和曲线图制作页面，再用原项目的 assemble_ppt.py 将页面和讲稿合成 PPT。",
      "Assemble three pages based on the matrix and plot with the upstream script and notes.",
    ],
    result: [
      "3 页图片和讲稿均已核对。页面由本站制作，原项目脚本负责组装 PPTX，未调用模型生图。页内文字不可单独编辑。",
      "Verified all three images and notes. The upstream script assembled site-designed pages without AI image generation. Slide text is not separately editable.",
    ],
    notes: [
      [
        "只看 Top-1 这一列，很容易把准确率和错误率混在一起。我们回到三篇论文的表格，逐项核对模型、指标和测试设置。",
        "He 等表 3 与 Huang 等表 3 报告错误率。Sandler 等表 4 的标准版为 72.0% 准确率，换算后是 28.0% 错误率。表中未注明裁剪数量，不能直接排名。",
        "Huang 等表 3 中，四种深度下十裁剪的错误率都更低。最大差值出现在 169 层，23.80 减 22.08 等于 1.72 个百分点。这里只复核已发表的数据，未重训模型。",
      ],
      [
        "Reading Top-1 numbers without checking metric direction mixes up error rate and accuracy. Let's inspect all three source tables.",
        "He et al. Table 3 and Huang et al. Table 3 report error rate. Sandler et al. Table 4 reports 72.0% accuracy (28.0% error) without specifying crop count.",
        "In Huang et al. Table 3, 10-crop lowers error across all four depths, with the largest drop of 1.72 pp at DenseNet-169 (23.80% vs 22.08%).",
      ],
    ],
    prompt: [
      "请使用 codex-ppt-skill 将当前目录的 origin_image/slide_01~03.png 与逐页演讲稿 speech.md 组装为 16:9 组会汇报 PPT（report.pptx），确保每页备注完整写入 notesSlide，并导出 PDF 检查排版无溢出。",
      "Use codex-ppt-skill to assemble origin_image/slide_01~03.png and speaker notes in speech.md into a 16:9 lab-meeting deck (report.pptx), ensuring all speaker notes are embedded and verified without overflow.",
    ],
    meta: {
      client: "Codex",
      runtime: "Python 3.13 + python-pptx 1.0",
      duration: ["约 15 秒", "~15s"],
      cost: ["组装零 API（生图需配图 Key）", "No API for assembly"],
      caveat: [
        "成品为整页图片式 PPTX，页内文字不可直接编辑，改字需重绘输入页",
        "Outputs image-based slides; edit source pages before re-assembling",
      ],
    },
  },
};

export function outputCase(repo) {
  return cases[repo?.toLowerCase()];
}

export function hasVerifiedCase(repo) {
  return Boolean(outputCase(repo));
}

export function caseTrustInfo(sample, zh = true) {
  const key = sample?.trustLevel || "mock";
  const def = TRUST_LEVELS[key] || TRUST_LEVELS.mock;
  return {
    id: def.id,
    label: def.label[zh ? 0 : 1],
    short: def.short[zh ? 0 : 1],
  };
}

export function caseFile(sample, file) {
  return `/cases/${sample.id}/${file}`;
}
