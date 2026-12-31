const paper = "#fdfcf7";
const print = "#1f2937";
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function escapeMarkup(text) {
  return text.replace(/[&<>"']/g, sign => entities[sign]);
}

const nameSigns = 24;
const nameWidth = 352;
const largestNameFont = 58;
const narrowestName = .8;
const signWidths = [
  [.4, " ',./:;IJ\\|ijl"],
  [.5, "!()-[]_`frt"],
  [.6, "\"*?csz"],
  [.7, "$0123456789EFLTaekovxy"],
  [.75, "CPSYZbdghnpqu{}"],
  [.85, "#+<=>ABDGHKNOQRUVX^~"],
  [1, "&w\u2026"],
  [1.15, "%@MWm"],
];
const squareSigns = /[\p{Ideographic}\p{Script_Extensions=Hiragana}\p{Script_Extensions=Katakana}\p{Script_Extensions=Hangul}\p{Extended_Pictographic}]/u;
const slenderSigns = /\p{Script_Extensions=Arabic}/u;
const startsRightToLeft = /^\P{L}*(?=\p{L})[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Samaritan}\p{Script=Mandaic}\p{Script=Adlam}]/u;
const emoji = String.raw`(?:(?!\p{Emoji_Presentation})\p{Extended_Pictographic}\ufe0f|\p{Extended_Pictographic}\p{Emoji_Modifier}?)`;
const viramas = {
  Devanagari: "\u094d", Bengali: "\u09cd", Gurmukhi: "\u0a4d", Gujarati: "\u0acd", Oriya: "\u0b4d",
  Tamil: "\u0bcd", Telugu: "\u0c4d", Kannada: "\u0ccd", Malayalam: "\u0d4d", Sinhala: "\u0dca",
};
const joinedSigns = [
  String.raw`\u{1f3f4}\u{e0067}\u{e0062}(?:\u{e0065}\u{e006e}\u{e0067}|\u{e0073}\u{e0063}\u{e0074}|\u{e0077}\u{e006c}\u{e0073})\u{e007f}`,
  String.raw`[#*0-9]\ufe0f\u20e3`,
  String.raw`${emoji}(?:\u200d${emoji})*`,
  ...Object.entries(viramas).map(([script, virama]) => String.raw`${virama}[\u200c\u200d](?=\p{Script=${script}})(?=\p{L})`),
  String.raw`(?<=[\u0d15-\u0d39])\u0d4d\u200d`,
  String.raw`\u09b0\u200d(?=\u09cd)|\u0cb0\u200d(?=\u0ccd)|\u09a4\u09cd\u200d`,
  String.raw`(?![\u0621-\u0625\u0627\u0629\u062f-\u0632\u0648\u0671-\u0677\u0688-\u0699\u06c0\u06c3-\u06cb\u06cd\u06cf\u06d2\u06d3\u06d5\u06ee\u06ef])(?=\p{Lo})[\u0620-\u06ff]\p{Mn}*\u200c(?![\u0621\u0674])(?=\p{Lo})(?=[\u0620-\u06ff])`,
];
const hiddenSign = String.raw`(?![\t-\r])[\p{Cc}\p{Cs}\p{Noncharacter_Code_Point}\p{Default_Ignorable_Code_Point}\ufff9-\ufffc\u{13430}-\u{13440}\u{16fe4}]`;
const keptOrHidden = new RegExp(`(${joinedSigns.join("|")})|${hiddenSign}`, "gu");
const longestName = 512;
const longestSign = 10;

function signWidth(sign) {
  const [letter, ...marks] = sign.normalize("NFD");
  const known = signWidths.find(([, signs]) => signs.includes(letter));
  if (known) return { width: known[0], measured: marks.every(mark => mark >= "\u0300" && mark <= "\u036f") };
  if (squareSigns.test(letter)) return { width: 1.05, measured: false };
  return { width: slenderSigns.test(letter) ? .6 : .75, measured: false };
}

function rounded(value) {
  return Number(value.toFixed(2));
}

function cleanName(name) {
  if (typeof name !== "string") throw new TypeError("name must be a string.");
  if (name.length > longestName) throw new RangeError(`name must not be longer than ${longestName} code units.`);
  const clean = name
    .replace(keptOrHidden, (_, kept = "") => kept)
    .normalize("NFD")
    .replace(/(?<=(?:[\p{Mn}\p{Me}][\p{Mc}\u200c\u200d]*){4})[\p{Mn}\p{Me}\u200c\u200d]/gu, "")
    .normalize("NFC")
    .replace(/[\s\u2800\u{1d159}\u{13441}\u{13442}]+/gu, " ")
    .trim();
  if (!/[^\s\p{M}\p{Cf}]/u.test(clean)) throw new RangeError("name must hold at least one visible character.");
  return clean;
}

function splitName(name) {
  const segments = new Intl.Segmenter("en", { granularity: "grapheme" }).segment(name);
  return Array.from(segments, ({ segment }) => Array.from(segment))
    .flatMap(points => points.length > longestSign ? points : [points.join("")]);
}

function cutName(signs) {
  if (signs.length <= nameSigns) return signs;
  const kept = signs.slice(0, nameSigns - 1);
  if (kept.at(-1) === " ") kept.pop();
  return [...kept, "\u2026"];
}

export function renderNameTag({ name }) {
  const fullName = cleanName(name);
  const shown = cutName(splitName(fullName));
  const widths = shown.map(signWidth);
  const naturalWidth = widths.reduce((sum, { width }) => sum + width, 0);
  const squeeze = Math.max(narrowestName, Math.min(1, nameWidth / (naturalWidth * largestNameFont)));
  const fontSize = Math.min(largestNameFont, nameWidth / (naturalWidth * squeeze));
  const fixed = squeeze < 1 || widths.some(({ measured }) => !measured);
  const fit = fixed ? ` textLength="${rounded(naturalWidth * fontSize)}" lengthAdjust="spacingAndGlyphs"` : "";
  const title = escapeMarkup(fullName);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="name-tag" data-name-tag="" width="160" height="40" viewBox="0 0 400 100" role="img" aria-label="${title}">
  <title>${title}</title>
  <rect x="4" y="4" width="392" height="92" rx="22" fill="${paper}" stroke="${print}" stroke-width="7"/>
  <text transform="translate(200 ${rounded(50 + fontSize * .35)}) scale(${rounded(squeeze)} 1)" direction="${startsRightToLeft.test(fullName) ? "rtl" : "ltr"}" text-anchor="middle" font-family="DejaVu Sans,Verdana,sans-serif" font-weight="bold" font-size="${rounded(fontSize)}" fill="${print}"${fit}>${escapeMarkup(shown.join(""))}</text>
</svg>`;
}

const makers = new Map([
  ["claude", ["Claude", "#b34a24", '<path d="M0-34C-16-48-42-51-64-45V35C-42 29-16 32 0 46 16 32 42 29 64 35V-45C42-51 16-48 0-34ZV46"/>']],
  ["openai", ["OpenAI", "#0c7a57", '<circle cx="-34" cy="0" r="25"/><path d="M-9 0H64V26M34 0V22"/>']],
  ["google", ["Google", "#2f63cf", '<circle cx="-15" cy="-15" r="39"/><path d="M15 15 51 51" stroke-width="21"/>']],
  ["local", ["Local model", "#6d3fae", '<path d="M-64-4 0-60 64-4M-45-16V54H45V-16M0 54V18"/>']],
  ["unknown", ["Unknown maker", "#5b6470", '<path d="M-27-27C-27-66 27-66 27-27 27-3 0-4 0 21M0 52V52.1" stroke-width="18"/>']],
]);

export const MAKER_SIGNS = Object.freeze([...makers.keys()]);

export function renderMakerSign({ maker }) {
  if (!makers.has(maker)) throw new RangeError("Unsupported maker.");
  const [title, color, motif] = makers.get(maker);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="maker-sign" data-maker-sign="${maker}" width="64" height="64" viewBox="-100 -100 200 200" role="img" aria-label="${title}">
  <title>${title}</title>
  <circle r="95" fill="${paper}" stroke="${color}" stroke-width="7"/>
  <g fill="none" stroke="${color}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round">${motif}</g>
</svg>`;
}

const monthLengths = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const daysOfYear = 366;
const winterDay = 356;
const undatedHat = "#8c8c8c";
const seasonColors = [
  [0, 222, 72, 48],
  [91, 130, 62, 38],
  [183, 51, 92, 52],
  [275, 14, 90, 50],
  [331, -80, 60, 48],
  [366, -138, 72, 48],
];

function hexColor(hue, saturation, lightness) {
  const light = lightness / 100;
  const chroma = saturation / 100 * Math.min(light, 1 - light);
  const channel = offset => {
    const position = (offset + hue / 30 + 12) % 12;
    const value = light - chroma * Math.max(-1, Math.min(position - 3, 9 - position, 1));
    return Math.round(value * 255).toString(16).padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

function isMissing(value) {
  return value === undefined || value === null;
}

export function hatColor(birthday) {
  if (isMissing(birthday)) return undatedHat;
  const plain = Object.prototype.toString.call(birthday) === "[object Object]";
  if (!plain || Reflect.ownKeys(birthday).some(key => key !== "day" && key !== "month")) {
    throw new TypeError("birthday must be an object that holds day and month and nothing else.");
  }
  const { day, month } = birthday;
  if (isMissing(day) && isMissing(month)) return undatedHat;
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError("month must be an integer from 1 to 12.");
  }
  if (!Number.isInteger(day) || day < 1 || day > monthLengths[month - 1]) {
    throw new RangeError(`day must be an integer from 1 to ${monthLengths[month - 1]} in month ${month}.`);
  }
  const dayOfYear = monthLengths.slice(0, month - 1).reduce((sum, length) => sum + length, day);
  const position = (dayOfYear - winterDay + daysOfYear) % daysOfYear;
  const next = seasonColors.findIndex(([start]) => start > position);
  const [start, ...from] = seasonColors[next - 1];
  const [end, ...to] = seasonColors[next];
  const share = (position - start) / (end - start);
  return hexColor(...from.map((value, index) => value + (to[index] - value) * share));
}
