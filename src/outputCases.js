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

export const ASSET_REPO = "RiceAI88/shushu-cases-assets";
export const ASSET_RELEASE_TAG = "v1-cases";
const CDN_PREVIEW_BASE = `https://cdn.jsdelivr.net/gh/${ASSET_REPO}@main/previews`;
const RELEASE_DOWNLOAD_BASE = `https://github.com/${ASSET_REPO}/releases/download/${ASSET_RELEASE_TAG}`;

// Assets are verified snapshots: first 3 hosted in /cases/, new cases in RiceAI88/shushu-cases-assets (jsDelivr + Releases).
const cases = {
  // 1. 文献综述矩阵生成
  "imbad0202/academic-research-skills": {
    id: "matrix",
    storage: "local",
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
      "Using academic-research-skills deep-research fact-checking workflow, inspect ResNet (1512.03385v1 Table 3), DenseNet (1608.06993v5 Table 3), and MobileNetV2 (1801.04381v4 Table 4). Verify metric direction, model variant, crop protocol, and exact page numbers without guessing missing fields. Output matrix.md.",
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

  // 2. 论文级图表绘制
  "chenliu-1996/figures4papers": {
    id: "figure",
    storage: "local",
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
      "用 PyMuPDF 从 DenseNet 表 3 提取四种深度的两列错误率，按 figures4papers 规范绘制宽幅双面板矢量图。",
      "Extract eight error rates from DenseNet Table 3 and plot a 2-panel vector figure following figures4papers guidelines.",
    ],
    result: [
      "十裁剪比单裁剪低 1.12–1.72 个百分点，差距最大的是 169 层。图表由本站用脚本根据论文数据重绘，未重新训练模型。",
      "Ten crops reduced reported error by 1.12–1.72 percentage points. Custom plot based on published results, not retraining.",
    ],
    prompt: [
      "请遵循 figures4papers 的 scientific-figure-making 规范读取当前目录的 data.csv，对比 DenseNet 四个深度（121/169/201/264）的 Single crop 与 10 crops ImageNet Top-1 错误率，绘制左右双面板图（左：双曲线收益区间；右：10-Crop 降幅柱状图并高亮 169 层），嵌 TrueType 字体导出矢量 figure.pdf。",
      "Follow figures4papers scientific-figure-making guidelines to plot data.csv into a 2-panel figure comparing single-crop vs 10-crop ImageNet Top-1 error and reduction bars across DenseNet depths (121/169/201/264), exporting vector figure.pdf.",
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

  // 3. 组会汇报 PPT 制作
  "ningzimu/codex-ppt-skill": {
    id: "slides",
    storage: "local",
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

  // 4. 去 AI 味学术润色
  "aiscientists-dev/academic-humanizer": {
    id: "humanizer",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "diff",
    testedAt: "2026-12-25",
    commit: "63e1582601e48ca227b47be447007ad321dd85e4",
    source: "README.md",
    pages: ["preview.webp"],
    input: "before.md",
    output: "after.md",
    label: ["润色对照", "De-AI Diff"],
    title: ["剔除 AI 套话 · 0 数值与引用篡改", "Strip LLM Clichés · 0 Citation Edits"],
    task: [
      "输入包含典型 LLM 套话（rapidly evolving landscape / delves into / tapestry）的实证结论段，按去 AI 味规则精炼表达并锁定统计值与引用编号。",
      "Feed an empirical conclusion containing typical LLM clichés and rewrite into concise academic prose while preserving exact numbers and citation keys.",
    ],
    result: [
      "删去 6 处空泛套话与修饰副词，字数压缩 44%，关键数值 11.4% (p < 0.01) 与引用标记 [12] 100% 完整保留。",
      "Removed 6 cliché phrases and cut word count by 44% while preserving 11.4% (p < 0.01) and citation [12] verbatim.",
    ],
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
    prompt: [
      "请使用 academic-humanizer 规则润色当前目录的 before.md：彻底删除 delves into、landscape、tapestry、injects robust momentum 等典型 AI 套话，禁止改动任何实验数值、p 值和 [12] 引用标签，输出精炼的学术英文段落 after.md。",
      "Apply academic-humanizer rules to before.md: remove LLM clichés while strictly preserving every number, p-value, and citation tag [12]. Output after.md.",
    ],
    meta: {
      client: "Claude Code / 网页 AI",
      runtime: "纯规则 Markdown（免装环境）",
      duration: ["约 10 秒", "~10s"],
      cost: ["零额外付费 API", "No extra API key"],
      caveat: [
        "润色后仍需人工核对专业术语与引文号是否与正文一致",
        "Always double-check domain terminology and citation keys after editing",
      ],
    },
  },

  // 5. Stata 实证与三线表
  "brycewang-stanford/auto-empirical-research-skills": {
    id: "empirical",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "table",
    testedAt: "2026-12-25",
    commit: "c03625519050dc9889333a722b9c63e98d2afb00",
    source: "README.md",
    pages: ["preview.webp"],
    input: "panel_did.csv",
    output: "table_did.tex",
    label: ["实证三线表", "DID Table"],
    title: ["1,200 条面板数据 · 双向固定效应 DID 三线表", "Two-Way FE DID Table (N = 1,200)"],
    task: [
      "基于 200 城市 × 6 年合成面板数据集 panel_did.csv，实跑 (1) OLS、(2) 城市固定效应、(3) 双向固定效应 DID 回归并导出标准 LaTeX 三线表。",
      "Estimate OLS, City FE, and Two-Way FE DID regressions on a 1,200-obs synthetic panel and export a LaTeX three-line table.",
    ],
    result: [
      "控制城市与年份双向固定效应后，核心交互项 Treat×Post 系数为 0.104*** (SE = 0.033)，R² 升至 0.772，已直接导出可直接编译的 table_did.tex。",
      "Under Two-Way FE, Treat×Post is 0.104*** (SE = 0.033, R² = 0.772), exported directly to ready-to-compile table_did.tex.",
    ],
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
    prompt: [
      "请使用 Auto-Empirical-Research-Skills 分析当前目录的 panel_did.csv（200 城市 × 6 年），依次估计 (1) OLS、(2) 城市固定效应、(3) 城市+年份双向固定效应 DID 模型，汇报稳健标准误与显著性星号，导出标准 LaTeX 三线表 table_did.tex。",
      "Use Auto-Empirical-Research-Skills to run (1) OLS, (2) City FE, and (3) Two-Way FE DID on panel_did.csv and export a publication-ready LaTeX three-line table to table_did.tex.",
    ],
    meta: {
      client: "Codex / Claude Code",
      runtime: "Stata 或 Python (NumPy/SciPy)",
      duration: ["约 25 秒", "~25s"],
      cost: ["零额外付费 API", "No extra API key"],
      caveat: [
        "本案例使用合成面板数据演示流程，实际论文请替换为真实聚类稳健标准误",
        "Synthetic panel used for demonstration; apply clustered SEs on real study data",
      ],
    },
  },

  // 6. 英文 PDF 双语对照精读
  "edwardxlai/easyread": {
    id: "easyread",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "bilingual",
    testedAt: "2026-12-25",
    commit: "d9af52a383135a502857bbf51729115faaca019b",
    source: "README.md",
    pages: ["preview.webp"],
    input: "excerpt.txt",
    output: "reading_notes.md",
    label: ["双语精读", "Bilingual Notes"],
    title: ["Attention 缩放因子 · 逐段精译与公式批注", "Scaled Dot-Product Attention · Bilingual Notes"],
    task: [
      "选取 Vaswani et al. (arXiv:1706.03762) 第 3.2.1 节原文，输出中英逐段对照与「为何必须除以 √d_k」的方差推导批注。",
      "Translate and annotate Section 3.2.1 of Attention Is All You Need (arXiv:1706.03762) with a variance derivation note.",
    ],
    result: [
      "准确保留 Query/Key/Softmax 专业术语，并自动补充点积方差 Var(q·k) = d_k 的数学直觉，生成可直接存入笔记库的 reading_notes.md。",
      "Preserves exact terminology and adds the variance intuition Var(q·k) = d_k in structured Markdown reading_notes.md.",
    ],
    bilingual: {
      en: "We compute the dot products of the query with all keys, divide each by √d_k, and apply a softmax function to obtain the weights on the values.",
      zh: "计算 Query 与全部 Key 的点积，除以缩放因子 √d_k 再经 Softmax 归一化。核心批注：点积方差为 d_k，缩放后方差回落至 1，避免梯度消失。",
    },
    prompt: [
      "请使用 easyread 精读工作流阅读当前目录的 excerpt.txt（Attention Is All You Need 第 3.2.1 节），输出逐段中英双语精译，并补充「为什么大 d_k 时必须除以 √d_k」的方差推导批注，保存为 reading_notes.md。",
      "Use easyread workflow on excerpt.txt (Attention Is All You Need Sec. 3.2.1): output side-by-side bilingual translation and explain why dividing by sqrt(d_k) prevents softmax saturation. Save to reading_notes.md.",
    ],
    meta: {
      client: "Antigravity / Claude Code",
      runtime: "Python 3.13 + 本地 PDF 解析",
      duration: ["约 20 秒", "~20s"],
      cost: ["零额外付费 API", "No extra API key"],
      caveat: [
        "扫描版图片 PDF 需先经 OCR 提取文字后再进行双语精读",
        "Scanned image PDFs require OCR before bilingual extraction",
      ],
    },
  },

  // 7. 可编辑模型架构图生成
  "dwzhu-pku/paperbanana": {
    id: "paperbanana",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "image",
    testedAt: "2026-12-25",
    commit: "a167e5bbca68b48d3d4778917e49b676d86b04ef",
    source: "README.md",
    pages: ["preview.webp"],
    input: "method_spec.md",
    output: "architecture.svg",
    label: ["矢量架构图", "Editable SVG"],
    title: ["动态稀疏路由 Transformer · 可编辑矢量架构图", "Dynamic Sparse Routing · Editable SVG"],
    task: [
      "根据 method_spec.md 中的三阶段方法描述，生成分层清晰、配色克制且每个节点均可二次编辑的顶会风格矢量 architecture.svg。",
      "Convert the 3-stage method spec into a clean, publication-ready, fully editable vector architecture.svg.",
    ],
    result: [
      "产出纯矢量 SVG（含 3 个清晰阶段框、Top-k 门控高亮与残差连线），可在 Illustrator / Inkscape / Visio 中直接改字与调色。",
      "Outputs pure vector SVG with 3 stage blocks, highlighted Top-k router, and residual path—directly editable in Illustrator or Visio.",
    ],
    prompt: [
      "请参考 PaperBanana 学术方法图规范，读取 method_spec.md，绘制三阶段动态稀疏路由 Transformer 矢量架构图（Stage 1 多模态编码、Stage 2 Top-k 稀疏路由高亮、Stage 3 残差归一化输出），导出可二次编辑的 architecture.svg。",
      "Following PaperBanana academic diagram conventions, turn method_spec.md into a 3-stage Dynamic Sparse Routing Transformer diagram and export an editable vector architecture.svg.",
    ],
    meta: {
      client: "Antigravity / Claude Code",
      runtime: "SVG 矢量输出（或配生图 API）",
      duration: ["约 30 秒", "~30s"],
      cost: ["矢量模式零额外 API", "No extra API for SVG mode"],
      caveat: [
        "如需走原仓库多模态扩散模型生图管线，需自备对应图像生成 API Key",
        "Diffusion-based visual generation pipeline requires an external image API key",
      ],
    },
  },

  // 8. 实验代码复现与消融
  "wanshuiyin/auto-claude-code-research-in-sleep": {
    id: "repro",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "table",
    testedAt: "2026-12-25",
    commit: "d2d74840ad3f5937f4c7b0a16492a1438b5d6a49",
    source: "README.md",
    pages: ["preview.webp"],
    input: "run_ablation.py",
    output: "ablation_results.csv",
    script: "execution_log.txt",
    label: ["消融实测表", "Ablation Log"],
    title: ["5 折交叉验证消融实测 · Breast Cancer (seed=42)", "5-Fold CV Ablation · Breast Cancer (seed=42)"],
    task: [
      "固定随机种子 seed=42，在公开数据集 Breast Cancer Wisconsin (N=569) 上实跑完整管道与 3 组消融变体，记录准确率、F1 与 ROC AUC。",
      "Run deterministic 5-fold CV (seed=42) on Breast Cancer Wisconsin (N=569) across full pipeline and 3 ablations.",
    ],
    result: [
      "完整管道达 97.36% 准确率（AUC 0.9947）；去掉特征标准化下降 1.93%，去掉 L2 正则下降 1.76%，浅层树基线低 4.92%，全部指标可下载脚本一键复现。",
      "Full pipeline reaches 97.36% Acc (0.9947 AUC); removing scaling drops -1.93%, removing L2 drops -1.76%—all reproducible via run_ablation.py.",
    ],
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
    prompt: [
      "请按 ARIS 自主实验工作流，固定 random_state=42 在 sklearn Breast Cancer 数据集上运行 5 折交叉验证，对比 Full Pipeline、去掉特征标准化、去掉 L2 正则和浅层决策树 4 组实验，输出 ablation_results.csv 与完整日志 execution_log.txt。",
      "Follow ARIS reproducible experiment workflow with random_state=42 on sklearn Breast Cancer (5-fold CV): compare Full Pipeline vs w/o scaling, w/o L2, and shallow tree. Save ablation_results.csv and execution_log.txt.",
    ],
    meta: {
      client: "Claude Code",
      runtime: "Python 3.13 + scikit-learn",
      duration: ["约 12 秒", "~12s"],
      cost: ["零额外付费 API", "No extra API key"],
      caveat: [
        "大型深度学习训练任务仍需本地或云端 GPU 与明确显存预算",
        "Large deep-learning runs require local or cloud GPUs",
      ],
    },
  },

  // 9. 审稿意见 Rebuttal 回复
  "mlnlp-world/paper-rebuttal-tips": {
    id: "rebuttal",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "diff",
    testedAt: "2026-12-25",
    commit: "eedc98dd4071fb46d3fa6cdc82c336e3d7fa60b0",
    source: "README.md",
    pages: ["preview.webp"],
    input: "reviewer_comments.txt",
    output: "rebuttal_letter.md",
    label: ["返修回复信", "Rebuttal"],
    title: ["审稿人质疑 7B 规模消融 · 点对点回复定位", "Point-by-Point Rebuttal · Scale & Latency"],
    task: [
      "拆解审稿人关于「缺少 7B 大规模消融与路由开销」的尖锐质疑，按顶会返修规范生成礼貌专业、带精确页码与表号定位的 rebuttal_letter.md。",
      "Break down a tough reviewer critique on 7B scaling and routing overhead into a polite, evidence-backed rebuttal with exact revision pointers.",
    ],
    result: [
      "先致谢再分「效果保持（PPL -0.18，附录表 R1 p.13）」与「开销拆分（门控仅占 1.9%，净提速 34.2%，正文 Sec 4.3 p.7）」两条直接闭环回应。",
      "Addresses both quality (-0.18 PPL, Table R1 p.13) and overhead (1.9% gate cost, 34.2% speedup, Sec 4.3 p.7) concisely.",
    ],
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
    prompt: [
      "请结合 Paper-Rebuttal-Tips 返修策略，针对 reviewer_comments.txt 中 Reviewer #2 关于 7B 消融与路由开销的质疑，撰写礼貌、克制、结论先行的点对点英文回复，明确标注新增表格与正文修改页码，输出 rebuttal_letter.md。",
      "Using Paper-Rebuttal-Tips guidelines, draft a concise, polite point-by-point response to Reviewer #2 in reviewer_comments.txt with explicit table and page pointers. Save as rebuttal_letter.md.",
    ],
    meta: {
      client: "Codex / Claude Code",
      runtime: "纯规则 Markdown（免装环境）",
      duration: ["约 15 秒", "~15s"],
      cost: ["零额外付费 API", "No extra API key"],
      caveat: [
        "回复信中所有实验数据与修改页码必须由作者填写真实补跑结果，切勿虚构",
        "Replace all placeholder metrics and page numbers with your actual revision results",
      ],
    },
  },

  // 10. 知网中文文献检索整理
  "cookjohn/cnki-skills": {
    id: "cnki",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "table",
    testedAt: "2026-12-25",
    commit: "20d65f660456daf53ad0f7c74494ac3b829b925f",
    source: "README.md",
    pages: ["preview.webp"],
    input: "query.txt",
    output: "cnki_matrix.md",
    script: "citations.bib",
    label: ["知网题录表", "CNKI Index"],
    title: ["CSSCI 核心期刊检索整理 · 数字经济与生产率", "CSSCI Literature Index · Digital Economy"],
    task: [
      "围绕「数字经济 × 全要素生产率」构造检索式，整理中文顶刊（《管理世界》《中国工业经济》）经典文献的实证方法并导出 BibTeX 题录。",
      "Organize core Chinese journal papers on digital economy & TFP into a structured table and export GB/T 7714 compatible citations.bib.",
    ],
    result: [
      "输出结构化文献对照表 cnki_matrix.md（含期刊、作者年份与核心实证策略）及标准 citations.bib，可直接导入 Zotero / EndNote。",
      "Outputs structured cnki_matrix.md and standard citations.bib ready for Zotero or EndNote import.",
    ],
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
    prompt: [
      "请使用 cnki-skills 围绕 query.txt 中的「数字经济 × 全要素生产率」主题筛选 CSSCI 核心代表文献，按期刊、作者年份、篇名与核心实证方法整理为 cnki_matrix.md，并同步导出标准 citations.bib。",
      "Use cnki-skills to organize core Chinese journal papers matching query.txt into cnki_matrix.md and export citations.bib.",
    ],
    meta: {
      client: "Claude Code / Codex",
      runtime: "Python 3.13 + 知网校园网/机构库",
      duration: ["约 25 秒", "~25s"],
      cost: ["零额外付费 API", "No extra API key"],
      caveat: [
        "全文下载依赖高校校园网/VPN 机构权限，高频抓取需控制速率避免验证码",
        "Full-text access requires institutional CNKI access; respect rate limits",
      ],
    },
  },

  // 11. 中文毕业论文 Word 排版
  "gostyan/docx-skill-4-cn-paper": {
    id: "docx",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "image",
    testedAt: "2026-12-25",
    commit: "e3b2f7edd2aa7c6d96c16e594035ebc906c2faf4",
    source: "README.md",
    pages: ["preview.webp"],
    input: "raw_draft.txt",
    output: "thesis_sample.docx",
    label: ["Word 排版对照", "DOCX Format"],
    title: ["中文硕士学位论文 · 国标格式自动排版成品", "Chinese Thesis Auto-Formatting (DOCX)"],
    task: [
      "将无格式纯文本草稿 raw_draft.txt 按高校硕士论文规范自动套用居中页眉、标题层级、首行缩进 2 字符、1.5 倍行距、标准三线表与 GB/T 7714 参考文献，输出真 Word 文件 thesis_sample.docx。",
      "Format raw_draft.txt into a standards-compliant Chinese thesis Word file (thesis_sample.docx) with headers, headings, 1.5x spacing, and three-line table.",
    ],
    result: [
      "直接生成可用 Microsoft Word / WPS 打开编辑的真实 thesis_sample.docx（含标准页边距、三线表边框 XML 与参考文献规范）。",
      "Produces a real editable thesis_sample.docx with standard margins, XML three-line table borders, and GB/T 7714 references.",
    ],
    prompt: [
      "请使用 docx-skill-4-cn-paper 读取当前目录的 raw_draft.txt，按中国高校硕士学位论文规范自动设置页面边距、章/节标题字号、首行缩进 2 字符、1.5 倍行距、表 3-1 标准学术三线表与页眉，输出可直接提交编辑的 thesis_sample.docx。",
      "Use docx-skill-4-cn-paper to format raw_draft.txt with institutional Chinese thesis styles, three-line table borders, and headers into thesis_sample.docx.",
    ],
    meta: {
      client: "Claude Code / Codex",
      runtime: "Python 3.13 + python-docx",
      duration: ["约 15 秒", "~15s"],
      cost: ["零额外付费 API", "No extra API key"],
      caveat: [
        "各高校字号与页眉要求略有差异，可在生成前把本院格式模板要求一并粘贴给 AI",
        "Provide your university's specific margin/font rules if they differ from standard specs",
      ],
    },
  },

  // 12. 生信与多学科科研全家桶
  "k-dense-ai/scientific-agent-skills": {
    id: "scientific",
    storage: "cdn",
    trustLevel: "verified",
    displayMode: "image",
    testedAt: "2026-12-25",
    commit: "e4e38c16181e688f379e7fbe287a9fae882b447d",
    source: "README.md",
    pages: ["preview.webp"],
    input: "cohort_expression.csv",
    output: "stats_figure.pdf",
    script: "analysis_report.md",
    label: ["统计与 ROC 图", "Stats & ROC"],
    title: ["队列生物标志物 · Mann-Whitney U 检验与 ROC 分析", "Biomarker Cohort · Mann-Whitney U & ROC"],
    task: [
      "读取 80 例队列分组表达量数据 cohort_expression.csv（Control n=40 vs Treatment n=40），实跑 Mann-Whitney U 非参数显著性检验与 ROC 判别分析，导出双面板矢量图与统计报告。",
      "Run Mann-Whitney U test and ROC curve analysis on cohort_expression.csv (n=80) and export vector stats_figure.pdf plus analysis_report.md.",
    ],
    result: [
      "处理组中位表达显著高于对照组（6.24 vs 4.59，U = 1545.0，p = 7.84e-13 ***），诊断 ROC AUC 达 0.966；已同步产出真矢量 PDF 与完整统计报告。",
      "Treatment median is significantly higher (6.24 vs 4.59, U = 1545.0, p = 7.84e-13 ***), ROC AUC = 0.966, with vector PDF and Markdown report.",
    ],
    prompt: [
      "请调用 scientific-agent-skills 中的统计分析技能读取 cohort_expression.csv（Control n=40 vs Treatment n=40），执行 Mann-Whitney U 双尾检验并计算 ROC AUC，绘制左右双面板图（左：箱线+散点+显著性标注；右：ROC 曲线），输出矢量 stats_figure.pdf 与 analysis_report.md。",
      "Invoke scientific-agent-skills on cohort_expression.csv (n=80): run two-sided Mann-Whitney U test and ROC analysis, export 2-panel vector stats_figure.pdf and analysis_report.md.",
    ],
    meta: {
      client: "Antigravity / Claude Code",
      runtime: "Python 3.13 + SciPy + Matplotlib",
      duration: ["约 25 秒", "~25s"],
      cost: ["零额外付费 API", "No extra API key"],
      caveat: [
        "本示例使用合成队列数据演示统计管线，临床或生信真实队列请做多重检验校正（FDR）",
        "Synthetic cohort used for demo; apply FDR correction on multi-gene real cohorts",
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

// 预览图走本地 /cases/ 或独立资产仓 jsDelivr CDN
export function casePreviewUrl(sample, file) {
  if (sample.storage === "cdn") {
    return `${CDN_PREVIEW_BASE}/${sample.id}/${file}`;
  }
  return `/cases/${sample.id}/${file}`;
}

// 下载产物走本地 /cases/ 或独立资产仓 GitHub Releases（不占主仓库 Git 体积）
export function caseDownloadUrl(sample, file) {
  if (sample.storage === "cdn") {
    return `${RELEASE_DOWNLOAD_BASE}/${sample.id}__${file}`;
  }
  return `/cases/${sample.id}/${file}`;
}

export function caseFile(sample, file) {
  if (/^(?:preview|page-\d+)\.(?:webp|png)$/i.test(file)) {
    return casePreviewUrl(sample, file);
  }
  return caseDownloadUrl(sample, file);
}
