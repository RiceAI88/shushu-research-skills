// 详情抽屉懒加载完整案例数据：含复现 Prompt、运行环境、讲稿及 4 款上游 🔵 官方案例（首屏 0 字节开销）
import { CDN_PREVIEW_BASE } from "./outputCases.js";
import { OFFICIAL_CASE_DETAILS_BATCH2 } from "./officialCaseDetailsBatch2.js";

const details = {
  "imbad0202/academic-research-skills": {
    testedAt: "2026-12-25",
    commit: "c3140d0ed695383e81fe90d0644bc4930f465590",
    source: "deep-research/templates/literature_matrix_template.md",
    input: "sources.txt",
    output: "matrix.md",
    task: [
      "按 deep-research 的事实核查步骤，逐篇检查 ImageNet 表格的指标方向、模型版本和裁剪方式。",
      "Check metric direction, model variant and crop protocol in three ImageNet papers.",
    ],
    result: [
      "ResNet 和 DenseNet 报错误率，MobileNetV2 报准确率。第三篇表中未列裁剪数，不能直接排名。这里只核对了三篇原文，不是系统综述。",
      "Two papers report error, one accuracy. MobileNetV2 Table 4 omits crop count. This is a source check, not a systematic review.",
    ],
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

  "chenliu-1996/figures4papers": {
    testedAt: "2026-12-25",
    commit: "daa2833f03878454cb9b6ad3f9ecb68acad36ade",
    source: "scientific-figure-making/SKILL.md",
    input: "data.csv",
    output: "figure.pdf",
    script: "plot.py.txt",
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
    official: {
      title: ["ImmunoStruct 论文官方多模型对比图", "Official Published Figure · ImmunoStruct"],
      caption: [
        "来自原作者仓库公开的已发表顶刊论文插图（bars_comparison_IEDB.png），展示了多组误差棒、配色体系与紧凑多面板排版。",
        "Published multi-panel bar comparison from the author's repository (bars_comparison_IEDB.png).",
      ],
      image: `${CDN_PREVIEW_BASE}/figure/official.webp`,
      sourcePath: "figure_ImmunoStruct/figures/bars_comparison_IEDB.png",
      sourceUrl: "https://github.com/ChenLiu-1996/figures4papers/blob/daa2833f03878454cb9b6ad3f9ecb68acad36ade/figure_ImmunoStruct/figures/bars_comparison_IEDB.png",
    },
  },

  "ningzimu/codex-ppt-skill": {
    testedAt: "2026-12-25",
    commit: "781c3cc1a29fe91bda3392b684d104a13342dace",
    source: "skills/codex-ppt/scripts/assemble_ppt.py",
    input: "input.zip",
    output: "report.pptx",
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

  "aiscientists-dev/academic-humanizer": {
    testedAt: "2026-12-25",
    commit: "63e1582601e48ca227b47be447007ad321dd85e4",
    source: "README.md",
    input: "before.md",
    output: "after.md",
    task: [
      "输入包含典型 LLM 套话（rapidly evolving landscape / delves into / tapestry）的实证结论段，按去 AI 味规则精炼表达并锁定统计值与引用编号。",
      "Feed an empirical conclusion containing typical LLM clichés and rewrite into concise academic prose while preserving exact numbers and citation keys.",
    ],
    result: [
      "删去 6 处空泛套话与修饰副词，字数压缩 44%，关键数值 11.4% (p < 0.01) 与引用标记 [12] 100% 完整保留。",
      "Removed 6 cliché phrases and cut word count by 44% while preserving 11.4% (p < 0.01) and citation [12] verbatim.",
    ],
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

  "brycewang-stanford/auto-empirical-research-skills": {
    testedAt: "2026-12-25",
    commit: "c03625519050dc9889333a722b9c63e98d2afb00",
    source: "README.md",
    input: "panel_did.csv",
    output: "table_did.tex",
    task: [
      "基于 200 城市 × 6 年合成面板数据集 panel_did.csv，实跑 (1) OLS、(2) 城市固定效应、(3) 双向固定效应 DID 回归并导出标准 LaTeX 三线表。",
      "Estimate OLS, City FE, and Two-Way FE DID regressions on a 1,200-obs synthetic panel and export a LaTeX three-line table.",
    ],
    result: [
      "控制城市与年份双向固定效应后，核心交互项 Treat×Post 系数为 0.104*** (SE = 0.033)，R² 升至 0.772，已直接导出可直接编译的 table_did.tex。",
      "Under Two-Way FE, Treat×Post is 0.104*** (SE = 0.033, R² = 0.772), exported directly to ready-to-compile table_did.tex.",
    ],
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

  "edwardxlai/easyread": {
    testedAt: "2026-12-25",
    commit: "d9af52a383135a502857bbf51729115faaca019b",
    source: "README.md",
    input: "excerpt.txt",
    output: "reading_notes.md",
    task: [
      "选取 Vaswani et al. (arXiv:1706.03762) 第 3.2.1 节原文，输出中英逐段对照与「为何必须除以 √d_k」的方差推导批注。",
      "Translate and annotate Section 3.2.1 of Attention Is All You Need (arXiv:1706.03762) with a variance derivation note.",
    ],
    result: [
      "准确保留 Query/Key/Softmax 专业术语，并自动补充点积方差 Var(q·k) = d_k 的数学直觉，生成可直接存入笔记库的 reading_notes.md。",
      "Preserves exact terminology and adds the variance intuition Var(q·k) = d_k in structured Markdown reading_notes.md.",
    ],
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
    official: {
      title: ["官方软件界面 · 译文与 PDF 原页左右对照", "Official UI · Side-by-Side PDF & Translation"],
      caption: [
        "来自原作者仓库 README 实拍（docs/images/pages.jpg），直观展示本地 PDF 原页排版与同步中文精译对照阅读界面。",
        "Official screenshot from the author's README (docs/images/pages.jpg) showing synced PDF pages alongside Chinese translation.",
      ],
      image: `${CDN_PREVIEW_BASE}/easyread/official.webp`,
      sourcePath: "docs/images/pages.jpg",
      sourceUrl: "https://github.com/Edwardxlai/easyread/blob/d9af52a383135a502857bbf51729115faaca019b/docs/images/pages.jpg",
    },
  },

  "dwzhu-pku/paperbanana": {
    testedAt: "2026-12-25",
    commit: "a167e5bbca68b48d3d4778917e49b676d86b04ef",
    source: "README.md",
    input: "method_spec.md",
    output: "architecture.svg",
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
    official: {
      title: ["PaperBanana 官方顶会学术配图合集", "Official Showcase · Conference Diagrams"],
      caption: [
        "来自原作者仓库官方展示图（assets/teaser_figure.jpg），呈现由多智能体视觉生图管线自动生成的各类方法框架图与插图效果。",
        "Official teaser showcase from dwzhu-pku/PaperBanana (assets/teaser_figure.jpg) featuring auto-generated academic illustrations.",
      ],
      image: `${CDN_PREVIEW_BASE}/paperbanana/official.webp`,
      sourcePath: "assets/teaser_figure.jpg",
      sourceUrl: "https://github.com/dwzhu-pku/PaperBanana/blob/a167e5bbca68b48d3d4778917e49b676d86b04ef/assets/teaser_figure.jpg",
    },
  },

  "wanshuiyin/auto-claude-code-research-in-sleep": {
    testedAt: "2026-12-25",
    commit: "d2d74840ad3f5937f4c7b0a16492a1438b5d6a49",
    source: "README.md",
    input: "run_ablation.py",
    output: "ablation_results.csv",
    script: "execution_log.txt",
    task: [
      "固定随机种子 seed=42，在公开数据集 Breast Cancer Wisconsin (N=569) 上实跑完整管道与 3 组消融变体，记录准确率、F1 与 ROC AUC。",
      "Run deterministic 5-fold CV (seed=42) on Breast Cancer Wisconsin (N=569) across full pipeline and 3 ablations.",
    ],
    result: [
      "完整管道达 97.36% 准确率（AUC 0.9947）；去掉特征标准化下降 1.93%，去掉 L2 正则下降 1.76%，浅层树基线低 4.92%，全部指标可下载脚本一键复现。",
      "Full pipeline reaches 97.36% Acc (0.9947 AUC); removing scaling drops -1.93%, removing L2 drops -1.76%—all reproducible via run_ablation.py.",
    ],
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

  "mlnlp-world/paper-rebuttal-tips": {
    testedAt: "2026-12-25",
    commit: "eedc98dd4071fb46d3fa6cdc82c336e3d7fa60b0",
    source: "README.md",
    input: "reviewer_comments.txt",
    output: "rebuttal_letter.md",
    task: [
      "拆解审稿人关于「缺少 7B 大规模消融与路由开销」的尖锐质疑，按顶会返修规范生成礼貌专业、带精确页码与表号定位的 rebuttal_letter.md。",
      "Break down a tough reviewer critique on 7B scaling and routing overhead into a polite, evidence-backed rebuttal with exact revision pointers.",
    ],
    result: [
      "先致谢再分「效果保持（PPL -0.18，附录表 R1 p.13）」与「开销拆分（门控仅占 1.9%，净提速 34.2%，正文 Sec 4.3 p.7）」两条直接闭环回应。",
      "Addresses both quality (-0.18 PPL, Table R1 p.13) and overhead (1.9% gate cost, 34.2% speedup, Sec 4.3 p.7) concisely.",
    ],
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

  "cookjohn/cnki-skills": {
    testedAt: "2026-12-25",
    commit: "20d65f660456daf53ad0f7c74494ac3b829b925f",
    source: "README.md",
    input: "query.txt",
    output: "cnki_matrix.md",
    script: "citations.bib",
    task: [
      "围绕「数字经济 × 全要素生产率」构造检索式，整理中文顶刊（《管理世界》《中国工业经济》）经典文献的实证方法并导出 BibTeX 题录。",
      "Organize core Chinese journal papers on digital economy & TFP into a structured table and export GB/T 7714 compatible citations.bib.",
    ],
    result: [
      "输出结构化文献对照表 cnki_matrix.md（含期刊、作者年份与核心实证策略）及标准 citations.bib，可直接导入 Zotero / EndNote。",
      "Outputs structured cnki_matrix.md and standard citations.bib ready for Zotero or EndNote import.",
    ],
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

  "gostyan/docx-skill-4-cn-paper": {
    testedAt: "2026-12-25",
    commit: "e3b2f7edd2aa7c6d96c16e594035ebc906c2faf4",
    source: "README.md",
    input: "raw_draft.txt",
    output: "thesis_sample.docx",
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
    official: {
      title: ["官方中文论文 Word 排版成品实拍", "Official Word Output · Chinese Thesis"],
      caption: [
        "来自原作者仓库示例截图（example/figure/Snipaste_2026-03-02_23-26-44.png），展示完整中文学术论文的版心、标题编号与图表排版效果。",
        "Official output screenshot from Gostyan/docx-skill-4-cn-paper showing formatted Chinese academic document layout.",
      ],
      image: `${CDN_PREVIEW_BASE}/docx/official.webp`,
      sourcePath: "example/figure/Snipaste_2026-03-02_23-26-44.png",
      sourceUrl: "https://github.com/Gostyan/docx-skill-4-cn-paper/blob/e3b2f7edd2aa7c6d96c16e594035ebc906c2faf4/example/figure/Snipaste_2026-03-02_23-26-44.png",
    },
  },

  "k-dense-ai/scientific-agent-skills": {
    testedAt: "2026-12-25",
    commit: "e4e38c16181e688f379e7fbe287a9fae882b447d",
    source: "README.md",
    input: "cohort_expression.csv",
    output: "stats_figure.pdf",
    script: "analysis_report.md",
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

  // Top 100 热门项目 · 官方案例详情（随详情抽屉懒加载，原始出处均指向原作者 GitHub）
  "hkustdial/supervisor-skills": {
    official: {
      title: ["官方实景对照 · 装前 vs 装后写 NeurIPS 论文", "Official Before / After · Guided NeurIPS Writing"],
      caption: [
        "来自 HKUSTDial/Supervisor-Skills（Ducktor）官方 README 对比图：展示同一句「把实验结果写成 NeurIPS 论文」指令下，未装技能直接硬写 335 行与装后分步拆解贡献、证据强度与对照实验的差异。",
        "Official before/after comparison from HKUSTDial/Supervisor-Skills showing structured outline, evidence-aligned claims, and ablation review.",
      ],
      image: `${CDN_PREVIEW_BASE}/supervisor/official.webp`,
      sourceUrl: "https://github.com/HKUSTDial/Supervisor-Skills#readme",
    },
  },
  "aiming-lab/autoresearchclaw": {
    official: {
      title: ["官方生成论文样张 · Random Matrix 研究初稿", "Official Sample Paper · Random Matrix Study"],
      caption: [
        "来自 aiming-lab/AutoResearchClaw 官方 showcase（docs/showcase/thumbnails/paper_I_random_matrix-01.png），展示自动端到端产出的完整双栏学术论文首页排版效果。",
        "Official sample paper page from aiming-lab/AutoResearchClaw showcasing end-to-end automated research paper output.",
      ],
      image: `${CDN_PREVIEW_BASE}/autoresearchclaw/official.webp`,
      sourceUrl: "https://github.com/aiming-lab/AutoResearchClaw/blob/main/docs/showcase/thumbnails/paper_I_random_matrix-01.png",
    },
  },
  "larashero3-dotcom/lieflat-charts": {
    official: {
      title: ["官方可视化样例 · 统一视觉语法科研图表", "Official Visual Showcase · Lieflat Charts"],
      caption: [
        "来自 larashero3-dotcom/lieflat-charts 官方 README（docs/assets/readme-hero-zh.png），展示统一字体、留白、线条与配色规范下的数据可视化成品风格。",
        "Official visualization showcase from lieflat-charts demonstrating consistent typography, spacing, and color grammar.",
      ],
      image: `${CDN_PREVIEW_BASE}/lieflat-charts/official.webp`,
      sourceUrl: "https://github.com/larashero3-dotcom/lieflat-charts/blob/main/docs/assets/readme-hero-zh.png",
    },
  },
  "wubing2023/paperspine": {
    official: {
      title: ["官方论文成品图 · 484 条大西洋气旋路径六面板图", "Official 6-Panel Figure · Atlantic Cyclone Tracks"],
      caption: [
        "来自 WUBING2023/PaperSpine 官方 README，展示 484 条大西洋气旋路径与三组统计分布的出版级六面板科研组图。",
        "Official six-panel scientific figure from PaperSpine depicting 484 Atlantic cyclone tracks and statistical panels.",
      ],
      image: `${CDN_PREVIEW_BASE}/paperspine/official.webp`,
      sourceUrl: "https://github.com/WUBING2023/PaperSpine#readme",
    },
  },
  "jihe520/mathmodelagent": {
    official: {
      title: ["官方示例 · 数模论文转英文 IEEE 双栏会议论文", "Official Demo · Math Modeling to IEEE Paper"],
      caption: [
        "来自 jihe520/MathModelAgent 官方文档（docs/mathmodel-to-ei-demo.png），展示从数学建模报告自动整理改稿清单并生成标准 IEEE 双栏英文论文的实景预览。",
        "Official demo from MathModelAgent showing revision checklist and formatted IEEE two-column conference manuscript.",
      ],
      image: `${CDN_PREVIEW_BASE}/mathmodelagent/official.webp`,
      sourceUrl: "https://github.com/jihe520/MathModelAgent/blob/main/docs/mathmodel-to-ei-demo.png",
    },
  },
  "mikubaka88/ccfa-skills": {
    official: {
      title: ["官方顶会配图作品 · 参考驱动方法机制图", "Official Top-Conf Figure · Reference-Driven Mechanism"],
      caption: [
        "来自 mikubaka88/CCFA-Skills 官方作品集（assets/visual-showcase/dyntrace-paper-mechanism-llava4d-reference.png），展示参照 ICLR 顶会风格生成的清晰方法机制架构图。",
        "Official visual showcase from CCFA-Skills illustrating a conference-grade method architecture diagram.",
      ],
      image: `${CDN_PREVIEW_BASE}/ccfa-skills/official.webp`,
      sourceUrl: "https://github.com/mikubaka88/CCFA-Skills/blob/main/assets/visual-showcase/dyntrace-paper-mechanism-llava4d-reference.png",
    },
  },
  "icip-cas/pptagent": {
    official: {
      title: ["官方成果展示 · 论文自动生成学术演示文稿", "Official Showcase · Paper-to-Slides Pipeline"],
      caption: [
        "来自中科院计算所 icip-cas/PPTAgent 官方 README（resource/pptagent.png），展示从学术文档解析、模板规划到版式对齐的自动 PPT 生成效果。",
        "Official showcase from icip-cas/PPTAgent illustrating reference-guided academic presentation generation.",
      ],
      image: `${CDN_PREVIEW_BASE}/pptagent/official.webp`,
      sourceUrl: "https://github.com/icip-cas/PPTAgent/blob/main/resource/pptagent.png",
    },
  },
  "evoscientist/evoscientist": {
    official: {
      title: ["官方获奖案例 · ICAIS 最佳论文实证产出", "Official Case · ICAIS Best Paper Showcase"],
      caption: [
        "来自 EvoScientist/EvoScientist 官方仓库（.github/assets/ICAIS_best_paper.png），展示多智能体自演进科研系统产出的完整论文成果案例。",
        "Official showcase from EvoScientist featuring its ICAIS Best Paper research workflow output.",
      ],
      image: `${CDN_PREVIEW_BASE}/evoscientist/official.webp`,
      sourceUrl: "https://github.com/EvoScientist/EvoScientist/blob/main/.github/assets/ICAIS_best_paper.png",
    },
  },
  "synthetic-sciences/openscience": {
    official: {
      title: ["官方工作台实景 · EGFR 抑制剂活性对比分析", "Official Workspace · EGFR Inhibitor Comparison"],
      caption: [
        "来自 synthetic-sciences/openscience 官方 README（assets/workspace.png），展示科研 Agent 在工作台内完成药物分子活性对比、数据检验与图表输出的全过程。",
        "Official workspace screenshot from OpenScience comparing EGFR inhibitor potency with live charts and analysis.",
      ],
      image: `${CDN_PREVIEW_BASE}/openscience/official.webp`,
      sourceUrl: "https://github.com/synthetic-sciences/openscience/blob/main/assets/workspace.png",
    },
  },
  "paper2poster/paper2poster": {
    official: {
      title: ["官方成品展示 · 学术论文一键转会议 Poster", "Official Showcase · Paper to Academic Poster"],
      caption: [
        "来自 Paper2Poster/Paper2Poster 官方仓库（assets/teaser.jpeg），展示直接从论文 PDF 自动提炼图文布局并生成可印刷学术海报的效果。",
        "Official teaser from Paper2Poster showing automated multi-agent layout and generation of conference posters.",
      ],
      image: `${CDN_PREVIEW_BASE}/paper2poster/official.webp`,
      sourceUrl: "https://github.com/Paper2Poster/Paper2Poster/blob/main/assets/teaser.jpeg",
    },
  },
  "poco-ai/agentero": {
    official: {
      title: ["官方界面实拍 · 文献库 + 原文 + 引文问答三栏工作台", "Official UI · Library, Paper & Citation Chat"],
      caption: [
        "来自 poco-ai/Agentero 官方 README（.github/readme/workspace.webp）：左侧文献库、中间 MAE 论文原文、右侧直接引用 ViT 与 MAE 进行溯源问答。",
        "Official workspace screenshot from Agentero showing synchronized library, paper viewer, and citation-grounded Q&A.",
      ],
      image: `${CDN_PREVIEW_BASE}/agentero/official.webp`,
      sourceUrl: "https://github.com/poco-ai/Agentero/blob/main/.github/readme/workspace.webp",
    },
  },
  "openags/paper-search-mcp": {
    official: {
      title: ["官方演示 · 多学术数据库 MCP 联合检索结果", "Official Demo · Multi-Source Academic Search"],
      caption: [
        "来自 openags/paper-search-mcp 官方文档（docs/images/demo.png），展示客户端通过 MCP 工具直连 arXiv、PubMed 等学术库返回结构化论文清单的实景。",
        "Official demo from paper-search-mcp illustrating structured paper retrieval across academic databases.",
      ],
      image: `${CDN_PREVIEW_BASE}/paper-search-mcp/official.webp`,
      sourceUrl: "https://github.com/openags/paper-search-mcp/blob/main/docs/images/demo.png",
    },
  },
  "ligphidonk/academic-figure-generator": {
    official: {
      title: ["官方示例图 · 深度学习网络架构矢量示意图", "Official Example · Neural Architecture Diagram"],
      caption: [
        "来自 LigphiDonk/academic-figure-generator 官方示例（docs/images/example-architecture.png），展示面向顶会论文生成的清晰模块连接与层级标注图。",
        "Official example from academic-figure-generator showcasing a clean publication-ready network architecture diagram.",
      ],
      image: `${CDN_PREVIEW_BASE}/academic-figure-gen/official.webp`,
      sourceUrl: "https://github.com/LigphiDonk/academic-figure-generator/blob/main/docs/images/example-architecture.png",
    },
  },
  "evomap/autoresearch": {
    official: {
      title: ["官方监控界面 · 自动科研管线进度与评审追踪", "Official Monitor · Research Pipeline & Reviews"],
      caption: [
        "来自 EvoMap/AutoResearch 官方文档（docs/images/autoresearch-project-monitor.png），展示自动化研究任务在多轮实验、评审与证据归档中的实时面板。",
        "Official monitor view from EvoMap/AutoResearch tracking pipeline stages, automated reviews, and experiment rounds.",
      ],
      image: `${CDN_PREVIEW_BASE}/evomap-autoresearch/official.webp`,
      sourceUrl: "https://github.com/EvoMap/AutoResearch/blob/main/docs/images/autoresearch-project-monitor.png",
    },
  },
  "zsyggg/paper-craft-skills": {
    official: {
      title: ["官方插图成品 · Transformer 论文总览架构图", "Official Figure · Transformer Architecture Overview"],
      caption: [
        "来自 zsyggg/paper-craft-skills 官方示例（examples/paper-illustrated/attention-is-all-you-need/transformer-overview-paper-figure.png），由论文原文直接提炼并绘制的出版级机制插图。",
        "Official illustrated figure generated from Attention Is All You Need by paper-craft-skills.",
      ],
      image: `${CDN_PREVIEW_BASE}/paper-craft/official.webp`,
      sourceUrl: "https://github.com/zsyggg/paper-craft-skills/blob/main/examples/paper-illustrated/attention-is-all-you-need/transformer-overview-paper-figure.png",
    },
  },
  "pku-dair/autosci": {
    official: {
      title: ["官方产出 · AutoSci 自动探索研究脉络树", "Official Output · AutoSci Research Tree"],
      caption: [
        "来自北大 PKU-DAIR/AutoSci 官方仓库（assets/research-tree.light.webp），展示从初始科研问题自动分叉推演实验假设与验证分支的完整研究树。",
        "Official research tree visualization from PKU-DAIR/AutoSci branching hypotheses and experiment outcomes.",
      ],
      image: `${CDN_PREVIEW_BASE}/autosci/official.webp`,
      sourceUrl: "https://github.com/PKU-DAIR/AutoSci/blob/main/assets/research-tree.light.webp",
    },
  },
  "917dhj/deeppapernote": {
    official: {
      title: ["官方精读笔记成品 · Attention Is All You Need 深度笔记", "Official Note · DeepPaperNote Reading Output"],
      caption: [
        "来自 917Dhj/DeepPaperNote 官方示例（assets/demo-note.en.webp），展示按问题背景、核心公式、实验结论与批判思考自动组织的结构化精读笔记。",
        "Official deep-reading note preview from DeepPaperNote for Attention Is All You Need.",
      ],
      image: `${CDN_PREVIEW_BASE}/deeppapernote/official.webp`,
      sourceUrl: "https://github.com/917Dhj/DeepPaperNote/blob/main/assets/demo-note.en.webp",
    },
  },
  "hang-jin/editaplot": {
    official: {
      title: ["官方作品集 · SHAP 特征重要性与蜂群组合图", "Official Gallery · SHAP Importance & Beeswarm"],
      caption: [
        "来自 hang-jin/editaplot 官方图库（assets/gallery/shap-dashboard-blue-red.png），展示可二次编辑的顶刊级 SHAP 重要性、分组贡献与蜂群组合图表。",
        "Official gallery plot from EditaPlot displaying publication-grade SHAP importance and beeswarm panels.",
      ],
      image: `${CDN_PREVIEW_BASE}/editaplot/official.webp`,
      sourceUrl: "https://github.com/hang-jin/editaplot/blob/main/assets/gallery/shap-dashboard-blue-red.png",
    },
  },
  "yjz211/vivid-illustration-skill": {
    official: {
      title: ["官方顶会图案例 · SOSP 系统与硬件执行映射架构图", "Official Top-Conf Asset · SOSP Architecture Diagram"],
      caption: [
        "来自 yjz211/vivid-illustration-skill 官方资产库（architecture/source-assets/sosp24-024_fig4/preview.png），展示系统顶会 SOSP 级别的复杂多模块资源调度与映射示意图。",
        "Official SOSP-grade architecture diagram preview from vivid-illustration-skill.",
      ],
      image: `${CDN_PREVIEW_BASE}/vivid-illustration/official.webp`,
      sourceUrl: "https://github.com/yjz211/vivid-illustration-skill/blob/main/architecture/source-assets/sosp24-024_fig4/preview.png",
    },
  },
  "spark-to-paper-skills/spark-to-paper-skills": {
    official: {
      title: ["官方生成论文样张 · 轴承故障诊断完整论文页", "Official Sample Paper · Bearing Fault Diagnosis"],
      caption: [
        "来自 Spark-To-Paper-Skills 官方示例（docs/showcase/bearing_fault_diagnosis-01.png），展示从研究灵感出发自动推进实验并输出规范论文排版的成品首页。",
        "Official sample paper page from Spark-To-Paper-Skills on bearing fault diagnosis.",
      ],
      image: `${CDN_PREVIEW_BASE}/spark-to-paper/official.webp`,
      sourceUrl: "https://github.com/Spark-To-Paper-Skills/spark-to-paper-skills/blob/main/docs/showcase/bearing_fault_diagnosis-01.png",
    },
  },
  "cynicalight/neoread": {
    official: {
      title: ["官方界面实拍 · 双语对照阅读与 AI 溯源问答", "Official UI · Bilingual PDF Reader & AI Q&A"],
      caption: [
        "来自 cynicalight/NeoRead 官方截图（website/assets/screenshots/bilingual-reading-ai.webp）：支持多文档标签页、原文与译文段落联动对照及右侧 Agent 溯源问答。",
        "Official screenshot from NeoRead demonstrating synchronized bilingual reading and citation-backed AI Q&A.",
      ],
      image: `${CDN_PREVIEW_BASE}/neoread/official.webp`,
      sourceUrl: "https://github.com/cynicalight/NeoRead/blob/main/website/assets/screenshots/bilingual-reading-ai.webp",
    },
  },
  "trae1oung/paper-plot-skills": {
    official: {
      title: ["官方复现成品 · 顶会论文分组柱状图精准复现", "Official Repro · Conference Bar Plot Reproduction"],
      caption: [
        "来自 Trae1ounG/paper-plot-skills 官方复现库（repro/bar_memevolve_repro.png），展示按原论文视觉风格精准复现坐标轴、配色与数据标注的科研绘图成品。",
        "Official reproduced conference bar chart from paper-plot-skills matching publication typography and palette.",
      ],
      image: `${CDN_PREVIEW_BASE}/paper-plot/official.webp`,
      sourceUrl: "https://github.com/Trae1ounG/paper-plot-skills/blob/main/repro/bar_memevolve_repro.png",
    },
  },
  "crui5in/paper-ppt-agent": {
    official: {
      title: ["官方演示 · 学术论文自动拆解与 PPT 生成流程", "Official Demo · Paper-to-PPT Generation Flow"],
      caption: [
        "来自 CRui5in/paper-ppt-agent 官方 README（demo.png），展示论文内容提炼、页面结构规划到最终演示文稿生成的端到端产出效果。",
        "Official workflow and output demo from paper-ppt-agent converting research papers into presentation slides.",
      ],
      image: `${CDN_PREVIEW_BASE}/paper-ppt-agent/official.webp`,
      sourceUrl: "https://github.com/CRui5in/paper-ppt-agent/blob/master/demo.png",
    },
  },
};

export function outputCaseDetail(repo) {
  const key = repo?.toLowerCase();
  return details[key] || OFFICIAL_CASE_DETAILS_BATCH2[key] || null;
}
