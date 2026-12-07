const ranks = Object.freeze([
  ["General", "Generale", "general", 4],
  ["Generalleutnant", "Generale", "general", 3],
  ["Generalmajor", "Generale", "general", 2],
  ["Brigadegeneral", "Generale", "general", 1],
  ["Oberst", "Stabsoffiziere", "stab", 3],
  ["Oberstleutnant", "Stabsoffiziere", "stab", 2],
  ["Major", "Stabsoffiziere", "stab", 1],
  ["Stabshauptmann", "Hauptleute", "star", 4],
  ["Hauptmann", "Hauptleute", "star", 3],
  ["Oberleutnant", "Leutnante", "star", 2],
  ["Leutnant", "Leutnante", "star", 1],
  ["Oberstabsfeldwebel", "Unteroffiziere mit Portepee", "tresse", 3, true],
  ["Stabsfeldwebel", "Unteroffiziere mit Portepee", "tresse", 2, true],
  ["Hauptfeldwebel", "Unteroffiziere mit Portepee", "tresse", 1, true],
  ["Oberfeldwebel", "Unteroffiziere mit Portepee", "tresse", 2],
  ["Feldwebel", "Unteroffiziere mit Portepee", "tresse", 1],
  ["Stabsunteroffizier", "Unteroffiziere ohne Portepee", "tresse", 0, true],
  ["Unteroffizier", "Unteroffiziere ohne Portepee", "tresse", 0],
  ["Stabskorporal", "Mannschaften", "angle", 2],
  ["Korporal", "Mannschaften", "angle", 1],
  ["Oberstabsgefreiter", "Mannschaften", "stripe", 5],
  ["Stabsgefreiter", "Mannschaften", "stripe", 4],
  ["Hauptgefreiter", "Mannschaften", "stripe", 3],
  ["Obergefreiter", "Mannschaften", "stripe", 2],
  ["Gefreiter", "Mannschaften", "stripe", 1],
  ["Schütze", "Mannschaften", "recruit", 0],
]);

export const RANK_LEVELS = Object.freeze(ranks.map(([name, group], i) =>
  Object.freeze({ level: i + 1, name, group }),
));

const shapes = new Map([
  ["abgerundet", [100, 42, true, '<rect x="2" y="2" width="96" height="38" rx="8"/>']],
  ["kapsel", [100, 42, true, '<rect x="2" y="2" width="96" height="38" rx="19"/>']],
  ["eckig", [64, 64, false, '<rect x="2" y="2" width="60" height="60" rx="2"/>']],
  ["rund", [64, 64, false, '<circle cx="32" cy="32" r="30"/>']],
  ["sechseck", [64, 64, false, '<path d="M32 2 61 17v30L32 62 3 47V17Z"/>']],
  ["schild", [64, 64, false, '<path d="M4 4h56v29c0 12-10 23-28 29C14 56 4 45 4 33Z"/>']],
]);

const flavors = new Map([
  [undefined, ["Neutral", ""]],
  ["heer", ["Heer", '<path d="M5 8h20v2.5H5Z"/>']],
  ["luftwaffe", ["Luftwaffe", '<path d="m2 2 13 3 13-3-4 5-9 4-9-4Z"/>']],
  ["marine", ["Marine", '<path d="M6 4h18v2H6Zm-3 5h24v2H3Z"/>']],
  ["sanitaet", ["Sanität", '<path d="M15 0v12m5-10c-9-3-11 2-5 4 5 1 4 4-3 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>']],
]);

export const BADGE_SHAPES = Object.freeze([...shapes.keys()]);
export const BADGE_FLAVORS = Object.freeze([...flavors.keys()].filter(Boolean));
export const BADGE_THEMES = Object.freeze(["neutral", "festlich"]);

const rankAccents = new Map([
  ["Generale", ["#ffd681", "#694200", "12 3 2 3"]],
  ["Stabsoffiziere", ["#e6f0ff", "#324661", "9 3"]],
  ["Hauptleute", ["#ffba94", "#712d14", "7 2 1 2"]],
  ["Leutnante", ["#afe0ff", "#164c73", "5 3"]],
  ["Unteroffiziere mit Portepee", ["#bcebd7", "#185341", "4 2"]],
  ["Unteroffiziere ohne Portepee", ["#e1ccff", "#4d2a77", "3 3"]],
  ["Mannschaften", ["#d8e2a2", "#49540b", "2 4"]],
]);

const symbolPaths = [
  "M4 1C1 1 1 3 1 7s0 6 3 6 3-2 3-6 0-6-3-6Z",
  "M1.3 3.2 4.5 1v12m-2.9 0h5.2",
  "M1 3.7C1 .2 7 .1 7 3.6c0 2.8-6 5.2-6 9.4h6",
  "M1 2.5C3-.3 7 1 7 3.8 7 5.6 5.9 7 4 7c1.9 0 3 1 3 3s-2.8 4.1-6 1.8",
  "M5.5 1 1 8.7h6.4M5.7 5.4V13",
  "M7 1H1.5v5.7C4 4.9 7 6.3 7 9.5c0 3.2-3.6 4.7-6 2.5",
  "M6.7 1.8C2.5-.8.9 3.2 1 8.7c.1 4 2.2 4.9 4.1 4.2C8.5 11.6 7.2 5 3.6 6.2 2.3 6.6 1.4 7.5 1 8.7",
  "M1 1h6L2.6 13",
  "M4 7C.2 5.9 0 1 4 1s3.8 4.9 0 6C-.2 8.1-.1 13 4 13s4.2-4.9 0-6Z",
  "M1.3 12.2c4.2 2.6 5.8-1.4 5.7-6.9C6.9 1.3 4.8.4 2.9 1.1-.5 2.4.8 9 4.4 7.8 5.7 7.4 6.6 6.5 7 5.3",
  "M.7 13 4 1l3.3 12M1.7 9h4.6",
  "M1.2 13V1h2.5c4.4 0 4.5 5.8.2 5.8H1.2m2.8 0c4.6 0 4.4 6.2 0 6.2H1.2",
  "M6.9 2.7C5.4 0 1 .3 1 6.9s4.3 7 5.9 4.4",
  "M1.3 13V1h1.9C6 1 7 3.2 7 7s-1 6-3.8 6Z",
  "M7 1H1.2v12H7M1.2 6.8h4.5",
  "M7 1H1.2v12m0-6.2h4.5",
  "M6.8 2.6C5.3 0 1 .3 1 7s5 7.2 6 4.1V7.5H4.4",
  "M1.1 1v12M6.9 1v12M1.1 7h5.8",
  "M1.3 1h5.4M4 1v12m-2.7 0h5.4",
  "M2.4 1H7v8.4c0 4.4-5.3 4.8-6.1 1",
  "M1.2 1v12M6.8 1 1.2 7l5.8 6",
  "M1.3 1v12H7",
  "M.9 13V1L4 7l3.1-6v12",
  "M1 13V1l6 12V1",
  "M4 1C1.2 1 .8 3.5.8 7s.4 6 3.2 6 3.2-2.5 3.2-6S6.8 1 4 1Z",
  "M1.3 13V1h2.5c4.3 0 4.3 6.3 0 6.3H1.3",
  "M4 1C1.2 1 .8 3.5.8 7s.4 6 3.2 6 3.2-2.5 3.2-6S6.8 1 4 1Zm.8 9.1L7.5 13",
  "M1.3 13V1h2.5c4.3 0 4.3 6.3 0 6.3H1.3m2.9 0L7 13",
  "M6.8 2.3C4-1.2-.2 2.3 1.5 5.2c1 1.7 4 1.7 5.1 3.4 2 3.1-2.7 6.2-5.7 2.9",
  "M.6 1h6.8M4 1v12",
  "M1 1v8.2c0 5 6 5 6 0V1",
  "M.8 1 4 13 7.2 1",
  "M.6 1 2 13 4 6l2 7L7.4 1",
  "M1 1l6 12M7 1 1 13",
  "M.8 1 4 7l3.2-6M4 7v6",
  "M1 1h6L1 13h6",
];

const starPositions = [
  [],
  [[15, 8, 1.3]],
  [[10, 8, 1], [20, 8, 1]],
  [[15, 4, .85], [9, 12, .85], [21, 12, .85]],
  [[15, 3.8, .83], [7, 9.2, .83], [23, 9.2, .83], [15, 14.6, .83]],
];

function star(x, y, scale) {
  return `<path transform="translate(${x} ${y}) scale(${scale})" d="M0-4.4 1.6-1.6 4.4 0 1.6 1.6 0 4.4-1.6 1.6-4.4 0-1.6-1.6Z"/>`;
}

function officerMark(style, count) {
  const stars = starPositions[count].map(([x, y, scale]) => star(x, y, scale)).join("");
  if (style === "star") {
    return `<g transform="translate(-1.5 1.5) scale(1.1)">${stars}</g>`;
  }
  const wreath = '<path d="M2 7c1 7 5 12 13 14C23 19 27 14 28 7l-4.3 2-1.6 5.2-7.1 4-7.1-4L6.3 9Z"/>';
  const lower = style === "general" ? '<path d="M9 22h12v2H9Z"/>' : "";
  return `${wreath}${lower}${stars}`;
}

function chevrons(count, start, halfWidth, spacing) {
  return Array.from({ length: count }, (_, i) => {
    const y = start + i * spacing;
    return `<path d="M${15 - halfWidth} ${y} 15 ${y - 4.5} ${15 + halfWidth} ${y}v2.7L15 ${y - 1.8} ${15 - halfWidth} ${y + 2.7}Z"/>`;
  }).join("");
}

function nonOfficerMark(style, count, device) {
  if (style === "angle") return chevrons(count, count === 1 ? 12 : 9, 10, 6);
  if (style === "recruit") {
    return '<circle cx="15" cy="11" r="4" fill="none" stroke="currentColor" stroke-width="2.1"/>';
  }
  if (style === "stripe") {
    return Array.from({ length: count }, (_, i) => {
      const x = 14.4 - (count - 1) * 2.5 + i * 5;
      return `<path d="M${x} 3h3.1l-4.3 16h-3.1Z"/>`;
    }).join("");
  }
  if (count === 0 && device) {
    return '<rect x="4" y="4" width="22" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2.5"/>';
  }
  const frame = '<path d="M4 5v10a3 3 0 0 0 3 3h16a3 3 0 0 0 3-3V5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>';
  return `${frame}${chevrons(count, device ? 6 : 8, 6, 4)}${device ? star(15, 16, .64) : ""}`;
}

const navyBands = [
  [4, 2, 2, 2], [4, 2, 2], [4, 2], [4],
  [2, 2, 4, 2], [2, 4, 2], [2, 1, 2],
  [2, 2, 2, 2], [2, 2, 2], [2, 2], [2],
];

function navyOfficerMark(level) {
  const bands = navyBands[level - 1];
  let y = 11 - (bands.reduce((total, width) => total + width, 0) + (bands.length - 1) * 2.4) / 2;
  return bands.map((height) => {
    const rect = `<rect x="4" y="${y.toFixed(2)}" width="22" height="${height}"/>`;
    y += height + 2.4;
    return rect;
  }).join("");
}

function rankMark(level, flavor, device) {
  const [, , style, count, crossed] = ranks[level - 1];
  const officer = level <= 11;
  const mark = officer
    ? (flavor === "marine" ? navyOfficerMark(level) : officerMark(style, count))
    : nonOfficerMark(style, count, crossed);
  return device
    ? `<g transform="translate(3 0) scale(.8)">${mark}</g><g transform="translate(5.7 17) scale(.62)">${device}</g>`
    : mark;
}

function luminance(color) {
  const channels = color.slice(1).match(/../g).map((hex) => Number.parseInt(hex, 16) / 255);
  const linear = channels.map((channel) =>
    channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4,
  );
  return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
}

export function formatRankPriority({ priority, digits, base = 10 }) {
  if (!Number.isInteger(digits) || digits < 1 || digits > 5) {
    throw new RangeError("digits muss eine ganze Zahl zwischen 1 und 5 sein.");
  }
  if (!Number.isInteger(base) || base < 2 || base > 36) {
    throw new RangeError("base muss eine ganze Zahl zwischen 2 und 36 sein.");
  }
  if (!Number.isInteger(priority) || priority < 1 || priority >= base ** digits) {
    throw new RangeError(`priority muss eine positive ganze Zahl sein, die in ${digits} Stelle(n) zur Basis ${base} passt.`);
  }
  return priority.toString(base).toUpperCase().padStart(digits, "0");
}

function renderDigits(label, horizontal, base) {
  const x = horizontal ? 68 : 32;
  const y = horizontal ? 11 : 33;
  const scale = horizontal ? 1 : .77;
  const spacing = 9.2;
  const paths = Array.from(label, (digit, i) => {
    const offset = (i - (label.length - 1) / 2) * spacing - 4;
    const zeroSlash = digit === "0" && base >= 25 ? "M2.4 9.4l3.2-4.8" : "";
    return `<path d="${symbolPaths[Number.parseInt(digit, 36)]}${zeroSlash}" transform="translate(${offset} 0)"/>`;
  }).join("");
  return `<g transform="translate(${x} ${y}) scale(${scale} 1.42)" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`;
}

function colorsFor(group, color, theme) {
  const background = luminance(color);
  const lightInk = background < .179;
  const ink = lightInk ? "#ffffff" : "#000000";
  if (theme === "neutral") return [ink, ink, ""];

  const [lightAccent, darkAccent, trim] = rankAccents.get(group);
  const accent = lightInk ? lightAccent : darkAccent;
  const foreground = luminance(accent);
  const contrast = (Math.max(background, foreground) + .05) /
    (Math.min(background, foreground) + .05);
  return [ink, contrast >= 3 ? accent : ink, trim];
}

export function renderRankBadge({ level, digits, priority, shape, color, flavor, base = 10, theme = "neutral" }) {
  if (!Number.isInteger(level) || level < 1 || level > ranks.length) {
    throw new RangeError(`level muss eine ganze Zahl zwischen 1 und ${ranks.length} sein.`);
  }
  const label = formatRankPriority({ priority, digits, base });
  if (!shapes.has(shape)) throw new RangeError("shape ist keine unterstützte Form.");
  if (!flavors.has(flavor)) throw new RangeError("flavor ist keine unterstützte Variante.");
  if (!BADGE_THEMES.includes(theme)) throw new RangeError("theme ist kein unterstützter Stil.");
  if (typeof color !== "string" || color.length !== 7 || !/^#[0-9a-f]{6}$/i.test(color)) {
    throw new TypeError("color muss eine Hex-Farbe im Format #RRGGBB sein.");
  }

  const [width, height, horizontal, outline] = shapes.get(shape);
  const [flavorName, device] = flavors.get(flavor);
  const [name, group] = ranks[level - 1];
  const [ink, accent, trim] = colorsFor(group, color, theme);
  const priorityTitle = base === 10 ? label : `${priority}, Anzeige ${label} in Basis ${base}`;
  const title = `Level ${level}, ${name}, Prioritätsplatz ${priorityTitle}${flavor ? `, ${flavorName}` : ""}`;
  const number = renderDigits(label, horizontal, base);
  const separator = horizontal ? "M39 10v22" : "M18 32h28";
  const mark = rankMark(level, flavor, device);
  const position = horizontal ? "translate(8 8)" : "translate(17 7)";
  const ornament = trim
    ? `<g class="rank-badge__trim" fill="none" stroke="${accent}" style="stroke:var(--rank-badge-trim,${accent})" stroke-width="1.25" stroke-dasharray="${trim}" stroke-linecap="round" stroke-opacity=".82">${outline}</g>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" class="rank-badge" data-rank-badge="" data-theme="${theme}" data-base="${base}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}">
  <title>${title}</title>
  <g class="rank-badge__body" fill="${color}" stroke="#111827" style="fill:var(--rank-badge-fill,${color});stroke:var(--rank-badge-edge,#111827)" stroke-width="1.5" stroke-linejoin="round">${outline}</g>${ornament ? "\n  " + ornament : ""}
  <g class="rank-badge__content" color="${ink}" style="color:var(--rank-badge-ink,${ink})" fill="currentColor">
    <g class="rank-badge__rank" color="${accent}" style="color:var(--rank-badge-accent,var(--rank-badge-ink,${accent}))" transform="${position}">${mark}</g>
    <path d="${separator}" fill="none" stroke="currentColor" stroke-opacity=".46" stroke-width="1"/>
    ${number}
  </g>
</svg>`;
}

export function createRankBadge(options) {
  const template = document.createElement("template");
  template.innerHTML = renderRankBadge(options);
  return template.content.firstElementChild;
}
