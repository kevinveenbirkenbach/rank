import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BADGE_FLAVORS,
  BADGE_SHAPES,
  BADGE_THEMES,
  RANK_LEVELS,
  formatRankPriority,
  renderRankBadge,
} from "../agent-rank-insignia.mjs";

const badge = {
  level: 1,
  priority: 42,
  digits: 5,
  shape: "capsule",
  color: "#263d52",
};

test("formats priority numbers starting at zero in every supported base and width", () => {
  for (let base = 2; base <= 36; base++) {
    for (let digits = 1; digits <= 5; digits++) {
      const max = base ** digits - 1;
      assert.equal(formatRankPriority({ priority: 0, digits, base }), "0".repeat(digits));
      assert.equal(formatRankPriority({ priority: 1, digits, base }), "1".padStart(digits, "0"));
      assert.equal(Number.parseInt(formatRankPriority({ priority: max, digits, base }), base), max);
      assert.throws(() => formatRankPriority({ priority: max + 1, digits, base }), RangeError);
    }
  }
  assert.equal(formatRankPriority({ priority: 12345, digits: 5, base: 32 }), "00C1P");
  assert.equal(formatRankPriority({ priority: 60466175, digits: 5, base: 36 }), "ZZZZZ");
  assert.match(renderRankBadge({ ...badge, priority: 0 }), /<title>Level 1, General, priority 00000<\/title>/);
});

test("renders all 26 levels in every shape, style and flavor", () => {
  assert.equal(RANK_LEVELS.length, 26);
  for (const flavor of [undefined, ...BADGE_FLAVORS]) {
    const motifs = new Set();
    for (const { level, name } of RANK_LEVELS) {
      for (const shape of BADGE_SHAPES) {
        for (const theme of BADGE_THEMES) {
          const svg = renderRankBadge({ ...badge, level, flavor, shape, theme, base: 16 });
          assert.match(svg, /^<svg [\s\S]+<\/svg>$/);
          assert(svg.includes(`<title>Level ${level}, ${name}, priority 42, displayed as 0002A in base 16`));
          assert.equal(svg.includes('class="rank-badge__trim"'), theme === "ceremonial");
        }
      }
      const svg = renderRankBadge({ ...badge, level, flavor });
      motifs.add(svg.split('class="rank-badge__rank"')[1].split('stroke-opacity=".46"')[0]);
    }
    assert.equal(motifs.size, 26);
  }
});

test("keeps the priority label legible on dark and light fills", () => {
  assert.match(renderRankBadge(badge), /class="rank-badge__content" color="#ffffff"/);
  assert.match(renderRankBadge({ ...badge, color: "#ffffff" }), /class="rank-badge__content" color="#000000"/);
  assert.match(renderRankBadge({ ...badge, theme: "ceremonial" }), /class="rank-badge__rank" color="#ffd681"/);
  assert.match(renderRankBadge({ ...badge, theme: "ceremonial", level: 5 }), /class="rank-badge__rank" color="#e6f0ff"/);
  assert.match(renderRankBadge({ ...badge, priority: 24, digits: 2, base: 36 }), /M2\.4 9\.4l3\.2-4\.8/);
});

test("adapts the width and label placement to digit count without changing shape orientation", () => {
  for (const shape of ["capsule", "rounded", "rectangle", "square"]) {
    let previousWidth = 0;
    for (let digits = 1; digits <= 5; digits++) {
      const svg = renderRankBadge({ ...badge, shape, digits, priority: 1 });
      const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
      const width = Number(w);
      const height = Number(h);
      assert(svg.includes(`<rect x="2" y="2" width="${width - 4}" height="${height - 4}"`));
      if (shape === "square") {
        assert.equal(width, height);
        continue;
      }
      assert(width > previousWidth);
      assert.equal(width > height, shape !== "rectangle");
      const center = shape === "rectangle" ? width / 2 : (width + 36) / 2;
      assert(svg.includes(`translate(${center} ${shape === "rectangle" ? 35 : 11}) scale(`));
      previousWidth = width;
    }
  }
});

test("keeps previously published German option values usable", () => {
  const legacyShapes = [
    ["abgerundet", "rounded"], ["kapsel", "capsule"], ["eckig", "square"],
    ["rund", "circle"], ["sechseck", "hexagon"], ["schild", "shield"],
  ];
  for (const [legacy, shape] of legacyShapes) {
    assert.equal(renderRankBadge({ ...badge, shape: legacy }), renderRankBadge({ ...badge, shape }));
  }
  const legacyFlavors = [
    ["heer", "army"], ["luftwaffe", "air-force"], ["marine", "navy"], ["sanitaet", "medical"],
  ];
  for (const [legacy, flavor] of legacyFlavors) {
    assert.equal(renderRankBadge({ ...badge, flavor: legacy, theme: "festlich" }),
      renderRankBadge({ ...badge, flavor, theme: "ceremonial" }));
  }
  assert.equal(RANK_LEVELS[25].germanName, "Schütze");
});

test("rejects out-of-range values and invalid styling inputs", () => {
  for (const override of [
    { level: 0 }, { level: 27 }, { digits: 0 }, { digits: 6 },
    { priority: -1 }, { priority: NaN }, { priority: 42.5 }, { digits: 2, priority: 100 },
    { base: 1 }, { base: 37 }, { base: "16" }, { shape: "oval" },
    { flavor: "toString" }, { theme: "unknown" }, { color: "#fff" },
    { color: '#ffffff" data-test="injected' },
  ]) {
    assert.throws(() => renderRankBadge({ ...badge, ...override }));
  }
});
