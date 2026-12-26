import test from "node:test";
import assert from "node:assert/strict";
import { RESEARCH, IRIS, INK, HAMSTER, STUDIO } from "../../src/palette.js";
import { createThemes, themeCss } from "../../src/tokens.js";
import { createColorMaps } from "../../src/insights.js";

test("research palette preserves the original light and dark colors", () => {
  const { light, dark } = createThemes(RESEARCH);
  assert.equal(light.primary, "#215AB5");
  assert.equal(light.surface.ridge, "#E94B21");
  assert.equal(light.variables["primary-rgb"], "33 90 181");
  assert.equal(dark.primary, "#8CC9FF");
  assert.equal(dark.bgLayout, "#080D16");
  assert.equal(dark.bgContainer, "#0D1420");
  assert.equal(dark.surface.ridge, "#FFAC70");
});

test("hamster green retains the logo mint in dark mode after copying the preset", () => {
  const { light, dark } = createThemes(JSON.parse(JSON.stringify(HAMSTER)));
  assert.equal(light.primary, "#007747");
  assert.equal(light.bgLayout, "#FFFFFF");
  assert.equal(light.variables.brand, "#00B96B");
  assert.equal(light.surface.marker, "#FF8A34");
  assert.equal(light.variables["tag-bg"], "#F3F6FA");
  assert.equal(dark.surface.ridge, "#69F8BA");
  assert.equal(dark.variables.warm, dark.surface.ridge);
  assert.notEqual(light.warm, dark.warm);
});

test("studio v1.0 palette preserves pure white canvas and vivid orange tokens in both modes", () => {
  const { light, dark } = createThemes(JSON.parse(JSON.stringify(STUDIO)));
  assert.equal(light.bgLayout, "#FFFFFF");
  assert.equal(light.bgContainer, "#FFFFFF");
  assert.equal(light.variables["tag-bg"], "#F6F6F7");
  assert.equal(light.variables.brand, "#FF6321");
  assert.equal(light.variables.growth, "#D63F00");
  assert.equal(dark.variables.brand, "#FF783E");
  assert.equal(dark.variables.growth, "#FF884D");
});

test("preset changes reach controls, charts and both canvas renderers", () => {
  const reference = createThemes(RESEARCH);
  for (const palette of [IRIS, INK, HAMSTER, STUDIO]) {
    const themes = createThemes(palette);
    for (const mode of ["light", "dark"]) {
      const t = themes[mode];
      assert.equal(t.primary, t.variables.primary);
      assert.equal(t.primary, t.chartSeries[0]);
      assert.equal(t.warm, t.chartSeries[2]);
      assert.equal(t.primary, createColorMaps([{ repo: "demo" }], t.categories).repos.demo);
      assert.notEqual(t.primaryHover, reference[mode].primaryHover);
      assert.notEqual(t.surface.ridge, reference[mode].surface.ridge);
      assert.notDeepEqual(t.particles, reference[mode].particles);
      assert.ok(themeCss(themes).includes("--prs-primary:" + t.primary + ";"));
    }
    assert.notEqual(themes.dark.bgLayout, themes.dark.bgContainer);
    assert.ok(themeCss(themes).includes(".sponsor-section{--prs-text:" + RESEARCH.text));
  }
});

test("changing only the accent preserves the brand and restoring JSON restores every shade", () => {
  const reference = createThemes(RESEARCH);
  const changed = createThemes({ ...RESEARCH, warm: "#A34872" });
  for (const mode of ["light", "dark"]) {
    assert.equal(changed[mode].primary, reference[mode].primary);
    assert.notEqual(changed[mode].warm, reference[mode].warm);
    assert.notEqual(changed[mode].surface.ridge, reference[mode].surface.ridge);
  }
  assert.deepEqual(createThemes(JSON.parse(JSON.stringify(RESEARCH))), reference);
  assert.throws(() => createThemes({ ...RESEARCH, primary: "bogus" }), /RRGGBB/);
});
