import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { MAKER_SIGNS, hatColor, renderMakerSign, renderNameTag } from "../figure-signs.mjs";
import { describeFigure, figureTexts } from "../page-figure.mjs";

const languages = Object.keys(figureTexts);
const form = { name: "Cosmos", maker: "local", day: "21", month: "12" };

test("describes the figure the form asks for", () => {
  for (const language of languages) {
    const { tag, sign, hat, nameProblem } = describeFigure(form, language);
    assert.equal(tag, renderNameTag({ name: "Cosmos" }));
    assert.equal(sign, renderMakerSign({ maker: "local" }));
    assert.equal(hat.color, hatColor({ day: 21, month: 12 }));
    assert(hat.text.includes(hat.color) && hat.text.includes("21"));
    assert.equal(hat.problem, undefined);
    assert.equal(nameProblem, undefined);
  }
  assert.match(describeFigure(form, "de").hat.text, /21\. Dezember/);
  assert.match(describeFigure(form, "en-US").hat.text, /December 21/);
});

test("shows a grey hat without a date and says so", () => {
  for (const language of languages) {
    const { hat } = describeFigure({ ...form, day: "", month: "" }, language);
    assert.equal(hat.color, hatColor());
    assert.equal(hat.text, figureTexts[language].undatedHat(hatColor()));
  }
});

test("names what is wrong with a date or a name", () => {
  for (const language of languages) {
    const texts = figureTexts[language];
    for (const half of [{ day: "" }, { month: "" }]) {
      assert.deepEqual(describeFigure({ ...form, ...half }, language).hat, { problem: texts.halfDate });
    }
    assert.deepEqual(describeFigure({ ...form, day: "30", month: "2" }, language).hat, { problem: texts.invalidDate });
    assert.equal(describeFigure({ ...form, day: "29", month: "2" }, language).hat.problem, undefined);
    for (const name of ["", "   ", "a".repeat(513)]) {
      const { tag, nameProblem } = describeFigure({ ...form, name }, language);
      assert.equal(tag, undefined);
      assert.equal(nameProblem, texts.invalidName);
    }
  }
});

test("hides no fault of a caller behind a message for the reader", () => {
  assert.throws(() => describeFigure({ ...form, name: undefined }, "de"), TypeError);
  assert.throws(() => describeFigure({ ...form, maker: "nobody" }, "de"), RangeError);
});

test("speaks both languages at every place of the section", () => {
  assert.deepEqual(languages, ["en-US", "de"]);
  const page = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const [section] = page.match(/<section class="figure"[\s\S]+?\n<\/section>/);
  const places = [...section.matchAll(/data-copy="([^"]+)"/g)].map(([, key]) => key);
  assert(places.length > 0);
  const [first, ...others] = languages.map(language => Object.keys(figureTexts[language]).sort());
  for (const other of others) assert.deepEqual(other, first);
  for (const language of languages) {
    const texts = figureTexts[language];
    for (const key of places) assert(texts[key]?.length > 0, `${language} has no text for ${key}`);
    for (const maker of MAKER_SIGNS) assert(texts.makerNames[maker]?.length > 0, `${language} has no name for ${maker}`);
    assert.equal(texts.monthColors.length, 12);
  }
});
