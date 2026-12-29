import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { BADGE_FLAVORS, BADGE_SHAPES, BADGE_THEMES, RANK_LEVELS, renderRankBadge } from "../agent-rank-insignia.mjs";

const recorded = JSON.parse(readFileSync(new URL("./fixtures/badges-0.1.0.json", import.meta.url), "utf8"));
const labels = [
  { base: 10, digits: 1, priority: 7 },
  { base: 10, digits: 5, priority: 12345 },
  { base: 2, digits: 5, priority: 21 },
  { base: 16, digits: 3, priority: 2748 },
  { base: 36, digits: 2, priority: 24 },
];
const colors = ["#263d52", "#fdfcf7", "#7f1d1d"];

function digest(shape, theme, flavor) {
  const hash = createHash("sha256");
  for (const { level } of RANK_LEVELS) {
    for (const label of labels) {
      for (const color of colors) hash.update(renderRankBadge({ level, shape, theme, flavor, color, ...label }));
    }
  }
  return hash.digest("hex");
}

test("draws every badge of version 0.1.0 byte for byte as before", () => {
  const drawn = {};
  for (const shape of BADGE_SHAPES) {
    for (const theme of BADGE_THEMES) {
      for (const flavor of [undefined, ...BADGE_FLAVORS]) {
        drawn[[shape, theme, flavor].filter(Boolean).join(" ")] = digest(shape, theme, flavor);
      }
    }
  }
  assert.deepEqual(drawn, recorded);
});
