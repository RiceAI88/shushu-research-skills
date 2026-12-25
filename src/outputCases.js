// Assets are local snapshots, not live output from the upstream repositories.
const cases = {
  "imbad0202/academic-research-skills": {
    id: "matrix", commit: "c3140d0ed695383e81fe90d0644bc4930f465590",
    source: "deep-research/templates/literature_matrix_template.md",
    pages: ["preview.png"], input: "sources.txt", output: "matrix.md",
    label: ["文献对照表", "Evidence table"],
    title: ["三篇论文的 Top-1 能直接比吗？", "Can Top-1 scores be compared?"],
    task: ["按 deep-research 的事实核查步骤，逐篇检查 ImageNet 表格的指标方向、模型版本和裁剪方式。", "Check metric direction, model variant and crop protocol in three ImageNet papers."],
    result: ["ResNet 和 DenseNet 报错误率，MobileNetV2 报准确率。第三篇表中未列裁剪数，不能直接排名。这里只核对了三篇原文，不是系统综述。", "Two papers report error, one accuracy. MobileNetV2 Table 4 omits crop count. This is a source check, not a systematic review."],
  },
  "chenliu-1996/figures4papers": {
    id: "figure", commit: "daa2833f03878454cb9b6ad3f9ecb68acad36ade",
    source: "scientific-figure-making/SKILL.md",
    pages: ["preview.png"], input: "data.csv", output: "figure.pdf", script: "plot.py.txt",
    label: ["矢量图", "Vector plot"],
    title: ["DenseNet · 裁剪方式与错误率", "DenseNet · Top-1 error by crop protocol"],
    task: ["用 PyMuPDF 从 DenseNet 表 3 提取四种深度的两列错误率，按 figures4papers 规范绘制矢量图。", "Extract eight error rates from DenseNet Table 3 and use the figures4papers plotting guide."],
    result: ["十裁剪比单裁剪低 1.12–1.72 个百分点，差距最大的是 169 层。图表由本站用脚本根据论文数据重绘，未重新训练模型。", "Ten crops reduced reported error by 1.12–1.72 percentage points. Custom plot based on published results, not retraining."],
  },
  "ningzimu/codex-ppt-skill": {
    id: "slides", commit: "781c3cc1a29fe91bda3392b684d104a13342dace",
    source: "skills/codex-ppt/scripts/assemble_ppt.py",
    pages: ["page-1.png", "page-2.png", "page-3.png"], input: "input.zip", output: "report.pptx",
    label: ["组会 PPT", "Slides"],
    title: ["ImageNet 指标核查 · 组会汇报", "ImageNet metrics · lab meeting"],
    task: ["本站用论文对照表和曲线图制作页面，再用原项目的 assemble_ppt.py 将页面和讲稿合成 PPT。", "Assemble three pages based on the matrix and plot with the upstream script and notes."],
    result: ["3 页图片和讲稿均已核对。页面由本站制作，原项目脚本负责组装 PPTX，未调用模型生图。页内文字不可单独编辑。", "Verified all three images and notes. The upstream script assembled site-designed pages without AI image generation. Slide text is not separately editable."],
  },
};

export function outputCase(repo) {
  return cases[repo?.toLowerCase()];
}

export function caseFile(sample, file) {
  return `/cases/${sample.id}/${file}`;
}
