import assert from "node:assert/strict";
import { test } from "node:test";
import { renderRankBadge } from "../agent-rank-insignia.mjs";
import { MAKER_SIGNS, hatColor, renderMakerSign, renderNameTag } from "../figure-signs.mjs";

const monthLengths = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const calendar = monthLengths.flatMap((length, index) =>
  Array.from({ length }, (_, day) => ({ day: day + 1, month: index + 1 })));

function readMarkup(text) {
  const signs = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
  return text.replace(/&(amp|lt|gt|quot|#39);/g, (_, entity) => signs[entity]);
}

function readTag(name) {
  const svg = renderNameTag({ name });
  const text = svg.match(/<text ([^>]+)>([^<]*)<\/text>/);
  const [, x, , squeeze] = text[1].match(/translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+) 1\)/).map(Number);
  return {
    svg,
    x,
    squeeze,
    shown: readMarkup(text[2]),
    title: readMarkup(svg.match(/<title>([^<]*)<\/title>/)[1]),
    label: readMarkup(svg.match(/aria-label="([^"]*)"/)[1]),
    fontSize: Number(text[1].match(/font-size="([\d.]+)"/)[1]),
    textLength: Number(text[1].match(/textLength="([\d.]+)"/)?.[1]),
  };
}

function channels(color) {
  return color.slice(1).match(/../g).map(hex => Number.parseInt(hex, 16));
}

function hueOf(color) {
  const [red, green, blue] = channels(color);
  const top = Math.max(red, green, blue);
  const chroma = top - Math.min(red, green, blue);
  const sixth = top === red ? (green - blue) / chroma
    : top === green ? 2 + (blue - red) / chroma
      : 4 + (red - green) / chroma;
  return (sixth * 60 + 360) % 360;
}

function hueStep(one, other) {
  return Math.abs((hueOf(hatColor(one)) - hueOf(hatColor(other)) + 540) % 360 - 180);
}

function contrast(one, other) {
  const [dark, light] = [one, other].map(color => {
    const [red, green, blue] = channels(color).map(value => {
      const share = value / 255;
      return share <= .04045 ? share / 12.92 : ((share + .055) / 1.055) ** 2.4;
    });
    return .2126 * red + .7152 * green + .0722 * blue;
  }).sort((a, b) => a - b);
  return (light + .05) / (dark + .05);
}

test("shows a name of 24 signs whole and cuts the 25th with a mark", () => {
  const whole = readTag("abcdefghijklmnopqrstuvwx");
  assert.equal(whole.shown, "abcdefghijklmnopqrstuvwx");
  assert.equal(whole.title, whole.shown);

  const cut = readTag("abcdefghijklmnopqrstuvwxy");
  assert.equal(cut.shown, "abcdefghijklmnopqrstuvw…");
  assert.equal(cut.title, "abcdefghijklmnopqrstuvwxy");
  assert.equal(cut.label, cut.title);
});

test("counts what a reader sees as one sign and never cuts through it", () => {
  const astronaut = "👩‍🚀";
  assert.equal(readTag(astronaut.repeat(24)).shown, astronaut.repeat(24));
  assert.equal(readTag(astronaut.repeat(25)).shown, `${astronaut.repeat(23)}…`);
  const longestEmoji = "👩🏻‍❤️‍💋‍👨🏻";
  assert.equal(readTag(longestEmoji.repeat(24)).shown, longestEmoji.repeat(24));
  const accented = "x\u0301";
  assert.equal(readTag(accented.repeat(24)).shown, accented.repeat(24));
  assert.equal(readTag(`${"a".repeat(22)} bcd`).shown, `${"a".repeat(22)}…`);
});

test("bounds a sign made of many parts and a name without an end", () => {
  for (const name of [`${"👩\u200d".repeat(60)}👩`, "\u1100".repeat(80)]) {
    const { shown } = readTag(name);
    assert(shown.endsWith("…"));
    assert(Array.from(shown).length <= 24);
  }
  assert.equal(readTag("a".repeat(512)).title.length, 512);
  assert.throws(() => renderNameTag({ name: "a".repeat(513) }), RangeError);
});

test("keeps every name inside the frame of the tag", () => {
  const frame = 400 - 2 * 7.5;
  const measuredInDejaVuSansBold = {
    Cosmos: 4.341,
    CEO: 2.268,
    "Mina 2.0": 4.845,
    WWWWW: 5.516,
    Kubernetes: 6.499,
    "main-figures-hats-skills": 13.296,
  };
  for (const [name, width] of Object.entries(measuredInDejaVuSansBold)) {
    const { squeeze, fontSize, x } = readTag(name);
    assert.equal(x, 200);
    assert(width * fontSize * squeeze <= frame, name);
  }
  for (const sign of ["W", "i", "@", "Щ", "漢", "ش", "👩‍🚀"]) {
    for (const count of [1, 8, 24, 40]) {
      const { squeeze, fontSize, textLength } = readTag(sign.repeat(count));
      assert(fontSize > 0 && squeeze > 0 && squeeze <= 1);
      if (!Number.isNaN(textLength)) assert(textLength * squeeze <= frame, `${count} times ${sign}`);
      else assert("Wi@".includes(sign), `${sign} has no measured width and needs a fixed length`);
    }
  }
});

test("fixes the length of a text that fills the tag or has unknown widths", () => {
  const full = readTag("W".repeat(24));
  assert(Math.abs(full.textLength * full.squeeze - 352) < 2);
  const square = readTag("漢字");
  assert(square.textLength >= 2 * square.fontSize);
  for (const name of [`Ad${"🏽".repeat(9)}min`, "a\u20dd"]) assert(readTag(name).textLength <= 352, name);
  const slender = readTag("مرحبا");
  assert(slender.textLength < 5 * .7 * slender.fontSize);
  assert(Number.isNaN(readTag("Cosmos").textLength));
});

test("keeps the accents of real names and cuts a tower of them", () => {
  assert.equal(readTag("Žluťoučký kůň").title, "Žluťoučký kůň");
  assert.equal(readTag("Vie\u0302\u0323t").title, "Việt");
  assert.equal(readTag(`x${"\u0301".repeat(200)}b`).title, `x${"\u0301".repeat(4)}b`);
  assert.equal(readTag(`x${"\u0301\u20dd".repeat(9)}b`).title, `x${"\u0301\u20dd".repeat(2)}b`);
});

test("counts an accent alike whether it is composed with its letter or not", () => {
  const accentsOf = name => readTag(name).title.normalize("NFD").match(/[\p{Mn}\p{Me}]/gu).length;
  for (const letter of ["x", "a", "\u0103", "\u1ebf"]) {
    assert.equal(accentsOf(letter + "\u0301".repeat(8)), 4, letter);
  }
  assert.equal(readTag("\u1ebf\u0301\u0301").title, "\u1ebf\u0301\u0301");
});

test("counts the accents of a letter across the vowel signs that stand between them", () => {
  assert.equal(readTag(`x${"\u0301\u0301\u0903".repeat(4)}`).title, `x${"\u0301\u0301\u0903".repeat(2)}\u0903\u0903`);
  assert.equal(readTag("\u1019\u103c\u102d\u102f\u1037").title, "\u1019\u103c\u102d\u102f\u1037");
});

test("prints a cut name as large as its signs allow", () => {
  const sizeOf = (sign, count) => readTag(sign.repeat(count)).fontSize;
  for (const accented of ["\u00e4", "a\u0304\u0301"]) assert.equal(sizeOf(accented, 25), sizeOf("a", 25), accented);
  for (const sign of ["a", "\u00e4", "👩‍🚀", "👩🏻‍❤️‍💋‍👨🏻"]) {
    assert(Math.abs(sizeOf(sign, 25) - sizeOf(sign, 24)) < 1, sign);
  }
});

test("holds no second drawing that the style of a page could resize", () => {
  for (const svg of [renderNameTag({ name: "Cosmos" }), renderMakerSign({ maker: "local" })]) {
    assert.equal(svg.match(/<svg /g).length, 1);
  }
});

test("prints a short name larger than a long one", () => {
  assert(readTag("Cosmos").fontSize > readTag("main-figures-hats-skills").fontSize);
});

test("reads a name in the direction of its first letter", () => {
  const direction = name => readTag(name).svg.match(/<text [^>]*direction="(\w+)"/)[1];
  for (const name of ["Cosmos", "Cosmos محمد", "2.0", "漢字", "٣ Nova", "👩‍🚀 Nova"]) assert.equal(direction(name), "ltr", name);
  for (const name of ["محمد", "محمد 2.0!", "(שלום) Cosmos", "٣ محمد", "2.0 שלום", "ࡌࡀࡍࡃࡀ", "2.0 ࠔࠌࠓ"]) assert.equal(direction(name), "rtl", name);
});

test("treats a name as text, never as markup", () => {
  const tagsOf = svg => svg.match(/<[^>]+>/g).map(tag => tag.match(/^<\/?[\w-]+/)[0]);
  const plain = tagsOf(renderNameTag({ name: "Cosmos" }));
  for (const name of [
    "<b>Cosmos</b>",
    "</text></svg><script>x()</script>",
    '" onload="x()',
    "' onload='x()",
    "&lt;b&gt; & &amp;",
    "]]><!--",
  ]) {
    const { svg, title, label } = readTag(name);
    assert.deepEqual(tagsOf(svg), plain);
    assert.equal(title, name);
    assert.equal(label, name);
    assert.doesNotMatch(svg.replace(/<[^<>]+>/g, ""), /[<>]/);
    assert.doesNotMatch(svg.match(/^<svg [^>]+>/)[0], /onload='|onload="/);
  }
  assert.equal(readTag("<b>Cosmos & Horizon</b> <i>").shown, "<b>Cosmos & Horizon</b>…");
});

test("drops signs that break the file or turn the name around", () => {
  assert.equal(readTag("Cos\u0000mos\u001b").title, "Cosmos");
  assert.equal(readTag("\u202esomsoC\u202c").title, "somsoC");
  assert.equal(readTag("Cos\ud800mos\uffff").title, "Cosmos");
  assert.equal(readTag("  Mina\n\t2.0  ").title, "Mina 2.0");
});

test("drops invisible signs that would let one name pass for another", () => {
  for (const name of [
    "Cos\u200dmos", "Cos\u200cmos", "Cosmos\u3164", "Cosmos\ufe0f", "Cos\u00admos", "\ufeffCosmos",
    "Cosmos\u2800", "Cosmos\u200d", "\u200dCosmos", "Cos\u2066mos", "Cos\ufff9mos", "Cos\ufffcmos",
  ]) {
    assert.equal(readTag(name).title, "Cosmos", JSON.stringify(name));
  }
  for (const [odd, plain] of [
    ["👩\u200dNova", "👩Nova"], ["👩\ufe0f", "👩"], ["Nova\ufe0f\u200d👩", "Nova👩"], ["\ufe0f\u200d👩", "👩"],
    ["مح\u200dمد", "محمد"], ["ر\u200cضا", "رضا"], ["क\u200cक", "कक"], ["\u06f1\u200c\u06f2", "\u06f1\u06f2"], ["\u0628\u200c\u0621", "\u0628\u0621"], ["\u0759\u200c\u0628", "\u0759\u0628"], ["x\u0941\u0941\u0941\u0941\u094d\u200cy", "x\u0941\u0941\u0941\u0941y"], ["\u0628\u200c\u06e5", "\u0628\u06e5"], ["\u0915\u094d\u200c", "\u0915\u094d"], ["x\u094d\u200dy", "x\u094dy"], ["x\u094d\u200d\u094dy", "x\u094d\u094dy"], ["Nova\u{16fe4}", "Nova"], ["Nova\u{13430}", "Nova"], ["Nova\u{1d159}", "Nova"], ["Jose\u0301", "José"],
  ]) {
    assert.equal(readTag(odd).title, plain, JSON.stringify(odd));
  }
});

test("keeps the invisible signs an emoji or a script is built with", () => {
  for (const name of ["👩‍🚀", "👩🏽‍🚀", "❤️‍🔥", "👁️‍🗨️", "🏳️‍🌈", "1️⃣", "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "🇩🇪", "می\u200cخواهم", "نامهٔ\u200cای", "क्\u200dष", "രാജന്\u200d", "\u0cb0\u200d\u0ccd\u0ca8", "\u09a4\u09cd\u200d"]) assert.equal(readTag(name).title, name);
});

test("refuses a name nobody could read", () => {
  for (const name of [undefined, null, 42, ["Cosmos"]]) assert.throws(() => renderNameTag({ name }), TypeError);
  for (const name of ["", "   ", "\u200d", "\u202e", "\u3164", "\u0301", "\u2800", "\u094d\u200d", "\u{13441}"]) assert.throws(() => renderNameTag({ name }), RangeError);
});

test("draws a sign of its own for each maker", () => {
  assert.deepEqual(MAKER_SIGNS, ["claude", "openai", "google", "local", "unknown"]);
  const motifs = new Set();
  const titles = { claude: "Claude", openai: "OpenAI", google: "Google", local: "Local model", unknown: "Unknown maker" };
  for (const maker of MAKER_SIGNS) {
    const svg = renderMakerSign({ maker });
    motifs.add([...svg.matchAll(/ d="([^"]+)"/g)].map(([, path]) => path).join(" "));
    assert.equal(svg.match(/<title>([^<]+)<\/title>/)[1], titles[maker]);
    assert(svg.includes(`aria-label="${titles[maker]}"`));
    const [, color] = svg.match(/<g fill="none" stroke="(#[0-9a-f]{6})"/);
    const [, ground] = svg.match(/<circle r="95" fill="(#[0-9a-f]{6})"/);
    assert(contrast(color, ground) >= 4.5, maker);
  }
  assert.equal(motifs.size, MAKER_SIGNS.length);
});

test("refuses a maker it does not know instead of guessing", () => {
  for (const maker of [undefined, "", "Claude", "toString", '"><script>']) {
    assert.throws(() => renderMakerSign({ maker }), RangeError);
  }
});

test("keeps the small shield readable at 48 pixels", () => {
  const scale = 48 / 64;
  for (const { level, priority, digits, base, color } of [
    { level: 7, priority: 2, digits: 1, base: 36, color: "#0072b2" },
    { level: 2, priority: 9, digits: 1, base: 36, color: "#7f1d1d" },
    { level: 3, priority: 35, digits: 1, base: 36, color: "#1e3a5f" },
    { level: 26, priority: 88, digits: 2, base: 10, color: "#f5d314" },
  ]) {
    const svg = renderRankBadge({ level, priority, digits, base, color, shape: "shield", theme: "legible" });
    assert.match(svg, /viewBox="0 0 64 64"/);
    const [, ink] = svg.match(/class="rank-badge__content" color="(#[0-9a-f]{6})"/);
    assert(contrast(ink, color) >= 4.5, color);
    const label = svg.split('class="rank-badge__label"')[1];
    const stroke = Number(label.match(/stroke-width="([\d.]+)"/)[1]);
    const glyphs = [...label.matchAll(/scale\(([\d.]+) ([\d.]+)\)/g)].map(([, x, y]) => [Number(x), Number(y)]);
    assert.equal(glyphs.length, digits);
    for (const [x, y] of glyphs) {
      assert(12 * y * scale >= 12, "a character is at least 12 pixels high");
      assert(stroke * x * scale >= 1, "a line is at least one pixel wide");
    }
  }
});

test("needs nothing beside the file itself", () => {
  for (const svg of [
    renderNameTag({ name: "Cosmos" }),
    renderNameTag({ name: "main-figures-hats-skills-line" }),
    ...MAKER_SIGNS.map(maker => renderMakerSign({ maker })),
  ]) {
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" [\s\S]+<\/svg>$/);
    assert.doesNotMatch(svg.replace('xmlns="http://www.w3.org/2000/svg"', ""), /<style|<image|<use|href|url\(|https?:|var\(/);
  }
});

test("gives the hat the colour of its season", () => {
  const between = (date, low, high) => {
    const hue = hueOf(hatColor(date));
    assert(hue >= low && hue <= high, `${date.day}.${date.month}. has hue ${hue}`);
    const values = channels(hatColor(date));
    const [top, bottom] = [Math.max(...values), Math.min(...values)];
    assert(top >= 150 && top - bottom >= 110, `${date.day}.${date.month}. is dull`);
  };
  between({ day: 21, month: 12 }, 210, 240);
  between({ day: 21, month: 3 }, 110, 140);
  between({ day: 21, month: 6 }, 46, 60);
  between({ day: 21, month: 9 }, 8, 24);
  between({ day: 16, month: 11 }, 270, 290);
});

test("runs through the year without a jump", () => {
  assert.equal(calendar.length, 366);
  assert(hueStep({ day: 31, month: 12 }, { day: 1, month: 1 }) < 2);
  calendar.forEach((date, index) => {
    const next = calendar[(index + 1) % calendar.length];
    const [one, other] = [date, next].map(when => channels(hatColor(when)));
    assert(hueStep(date, next) < 2.5, `${date.day}.${date.month}.`);
    assert(one.every((value, channel) => Math.abs(value - other[channel]) <= 9), `${date.day}.${date.month}.`);
  });
});

test("gives 29 February a colour between its neighbours and asks for no year", () => {
  const before = hueOf(hatColor({ day: 28, month: 2 }));
  const leap = hueOf(hatColor({ day: 29, month: 2 }));
  const after = hueOf(hatColor({ day: 1, month: 3 }));
  assert(before > leap && leap > after);
  assert.throws(() => hatColor({ day: 29, month: 2, year: 2024 }), TypeError);
});

test("gives grey without a date and refuses half a date or a wrong one", () => {
  const [red, green, blue] = channels(hatColor());
  assert(red === green && green === blue);
  for (const none of [null, {}, { day: undefined, month: undefined }, { day: null, month: null }]) {
    assert.equal(hatColor(none), hatColor());
  }
  assert(calendar.every(date => hatColor(date) !== hatColor()));
  for (const date of [
    { day: 21 }, { month: 12 }, { day: 0, month: 1 }, { day: 32, month: 1 }, { day: 30, month: 2 },
    { day: 31, month: 4 }, { day: 1, month: 0 }, { day: 1, month: 13 }, { day: 1.5, month: 1 },
    { day: "21", month: 12 }, { day: 21, month: "12" }, { day: null, month: 12 },
  ]) {
    assert.throws(() => hatColor(date), RangeError, JSON.stringify(date));
  }
  for (const wrong of [new Date(), "2026-12-21", 21, [21, 12], { Day: 21, Month: 12 }]) {
    assert.throws(() => hatColor(wrong), TypeError, String(wrong));
  }
});

test("hands a hat colour over to the badge as it is", () => {
  for (const date of calendar) {
    assert.doesNotThrow(() => renderRankBadge({
      level: 3, priority: 1, digits: 1, shape: "shield", theme: "legible", color: hatColor(date),
    }));
  }
});
