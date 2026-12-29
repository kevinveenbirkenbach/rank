import { BADGE_FLAVORS, BADGE_SHAPES, BADGE_THEMES, RANK_LEVELS, formatRankPriority, renderRankBadge } from "./agent-rank-insignia.mjs";
import { describeFigure, figureTexts } from "./page-figure.mjs";
import { MAKER_SIGNS, hatColor, renderMakerSign } from "./figure-signs.mjs";

const translations = {
  "en-US": {
    title: "Agent Rank Badges", language: "Language", editor: "Badge editor", settings: "Badge settings",
    level: "Level", shape: "Shape", priority: "Priority (decimal)", digits: "Digits", color: "Color",
    flavor: "Flavor", base: "Number base", size: "Preview height", theme: "Style", preview: "Preview",
    dark: "Dark background", light: "Light background", download: "Download SVG", gallery: "All 26 levels",
    baseLabel: "Base",
    shapes: { rounded: "Rounded", capsule: "Capsule", square: "Square", rectangle: "Portrait rectangle", circle: "Circle", hexagon: "Hexagon", shield: "Shield" },
    flavors: { "": "Neutral", army: "Army", "air-force": "Air Force", navy: "Navy", medical: "Medical Service" },
    themes: { neutral: "Neutral", ceremonial: "Ceremonial", legible: "High legibility" },
    bases: { 2: "Binary", 8: "Octal", 10: "Decimal", 16: "Hexadecimal" },
    groups: Object.fromEntries(RANK_LEVELS.map(rank => [rank.group, rank.group])),
    invalidPriority: max => `Enter a whole number from 0 to ${max}.`,
  },
  de: {
    title: "Agenten-Rangabzeichen", language: "Sprache", editor: "Abzeichen-Editor", settings: "Einstellungen",
    level: "Stufe", shape: "Form", priority: "Prioritätsplatz (dezimal)", digits: "Stellen", color: "Farbe",
    flavor: "Variante", base: "Zahlenbasis", size: "Vorschauhöhe", theme: "Stil", preview: "Vorschau",
    dark: "Dunkler Hintergrund", light: "Heller Hintergrund", download: "SVG herunterladen", gallery: "Alle 26 Stufen",
    baseLabel: "Basis",
    shapes: { rounded: "Abgerundet", capsule: "Kapsel", square: "Quadrat", rectangle: "Hochformat-Rechteck", circle: "Kreis", hexagon: "Sechseck", shield: "Schild" },
    flavors: { "": "Neutral", army: "Heer", "air-force": "Luftwaffe", navy: "Marine", medical: "Sanität" },
    themes: { neutral: "Neutral", ceremonial: "Festlich", legible: "Gut lesbar" },
    bases: { 2: "Binär", 8: "Oktal", 10: "Dezimal", 16: "Hexadezimal" },
    groups: { Generals: "Generale", "Field officers": "Stabsoffiziere", Captains: "Hauptleute", Lieutenants: "Leutnante", "Senior NCOs": "Unteroffiziere mit Portepee", "Junior NCOs": "Unteroffiziere ohne Portepee", "Enlisted ranks": "Mannschaften" },
    invalidPriority: max => `Gib eine ganze Zahl zwischen 0 und ${max} ein.`,
  },
};
for (const [key, texts] of Object.entries(figureTexts)) Object.assign(translations[key], texts);
const form = document.getElementById("settings");
const language = document.getElementById("language");
const levels = document.getElementById("levels");
const swatches = document.querySelectorAll("#dark, #light");
const error = document.getElementById("error");
const metadata = document.getElementById("metadata");
const download = document.getElementById("download");
const bases = Array.from({ length: 35 }, (_, index) => index + 2);
const signs = document.getElementById("signs");
const signsError = document.getElementById("signs-error");
const chests = document.querySelectorAll(".chest");
const makerCards = document.getElementById("makers");
const year = document.getElementById("year");
const hatSwatch = document.getElementById("hat-color");
const hatText = document.getElementById("hat-text");
const downloadTag = document.getElementById("download-tag");
const downloadSign = document.getElementById("download-sign");
const smallShields = [
  { level: 3, priority: 1, color: "#1e3a5f" },
  { level: 2, priority: 9, color: "#7f1d1d" },
  { level: 6, priority: 14, color: "#0072b2" },
  { level: 7, priority: 2, color: "#0072b2" },
].map(shield => renderRankBadge({ digits: 1, base: 36, shape: "shield", theme: "legible", ...shield }));
const monthStarts = Array.from({ length: 12 }, (_, index) => new Date(Date.UTC(2024, index, 1)));
let currentSvg;
let currentTag;
let currentSign;
let rankBadges;

function rankName(rank) {
  return language.value === "de" ? rank.germanName : rank.name;
}

function svgElement(svg) {
  return document.importNode(new DOMParser().parseFromString(svg, "image/svg+xml").documentElement, true);
}

function save(svg, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 0);
}

function setOptions(controls, name, options, initial) {
  const control = controls.elements[name];
  const selected = control.options.length ? control.value : initial;
  control.replaceChildren(...options.map(([value, label]) => new Option(label, value)));
  control.value = selected;
}

function updateLanguage() {
  const copy = translations[language.value];
  document.documentElement.lang = language.value;
  document.title = copy.title;
  document.querySelectorAll("[data-copy]").forEach(node => { node.textContent = copy[node.dataset.copy]; });
  document.querySelectorAll("[data-aria]").forEach(node => { node.setAttribute("aria-label", copy[node.dataset.aria]); });
  setOptions(form, "level", RANK_LEVELS.map(rank => [rank.level, rank.level + " · " + rankName(rank)]), "1");
  setOptions(form, "shape", BADGE_SHAPES.map(key => [key, copy.shapes[key]]), "rounded");
  setOptions(form, "flavor", ["", ...BADGE_FLAVORS].map(key => [key, copy.flavors[key]]), "");
  setOptions(form, "theme", BADGE_THEMES.map(key => [key, copy.themes[key]]), "legible");
  setOptions(form, "base", bases.map(base => [base, copy.bases[base] ? base + " · " + copy.bases[base] : copy.baseLabel + " " + base]), "16");

  const monthName = new Intl.DateTimeFormat(language.value, { month: "long", timeZone: "UTC" });
  const shortMonth = new Intl.DateTimeFormat(language.value, { month: "short", timeZone: "UTC" });
  setOptions(signs, "maker", MAKER_SIGNS.map(key => [key, copy.makerNames[key]]), "claude");
  setOptions(signs, "day", [["", copy.noDate], ...Array.from({ length: 31 }, (_, index) => [index + 1, index + 1])], "21");
  setOptions(signs, "month", [["", copy.noDate], ...monthStarts.map((start, index) => [index + 1, monthName.format(start)])], "12");
  makerCards.replaceChildren(...MAKER_SIGNS.map(maker => {
    const card = document.createElement("div");
    card.className = "sign";
    const text = document.createElement("span");
    text.textContent = copy.makerNames[maker];
    const sign = svgElement(renderMakerSign({ maker }));
    sign.setAttribute("aria-hidden", "true");
    card.append(sign, text);
    return card;
  }));
  year.replaceChildren(...monthStarts.map((start, index) => {
    const entry = document.createElement("li");
    const band = document.createElement("i");
    const days = [1, 8, 15, 22].map(day => hatColor({ day, month: index + 1 }));
    band.style.background = `linear-gradient(90deg, ${days.join(", ")}, ${hatColor({ day: 1, month: (index + 1) % 12 + 1 })})`;
    const text = document.createElement("span");
    text.textContent = shortMonth.format(start);
    const colorName = document.createElement("small");
    colorName.textContent = copy.monthColors[index];
    entry.append(band, text, colorName);
    return entry;
  }));
  refreshSigns();

  levels.replaceChildren();
  rankBadges = [];
  let group;
  let groupCards;
  for (const rank of RANK_LEVELS) {
    if (rank.group !== group) {
      group = rank.group;
      const section = document.createElement("section");
      section.className = "group";
      const heading = document.createElement("h3");
      heading.textContent = copy.groups[group];
      groupCards = document.createElement("div");
      groupCards.className = "cards";
      section.append(heading, groupCards);
      levels.append(section);
    }
    const card = document.createElement("div");
    card.className = "card";
    const badge = document.createElement("div");
    badge.className = "gallery-badge";
    badge.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = rankName(rank);
    const level = document.createElement("small");
    level.textContent = copy.level + " " + rank.level;
    text.prepend(level);
    card.append(badge, text);
    groupCards.append(card);
    rankBadges.push(badge);
  }
  refresh();
}
function refreshSigns() {
  const { tag, sign, hat, nameProblem } = describeFigure(Object.fromEntries(new FormData(signs)), language.value);
  currentTag = tag;
  currentSign = sign;
  hatSwatch.style.background = hat.problem ? "none" : hat.color;
  hatText.textContent = hat.problem ? "" : hat.text;
  const makerName = translations[language.value].makerNames[signs.elements.maker.value];
  chests.forEach(chest => {
    const row = document.createElement("div");
    row.className = "chest-row";
    const makerSign = svgElement(currentSign);
    makerSign.setAttribute("aria-label", makerName);
    makerSign.querySelector("title").textContent = makerName;
    row.append(svgElement(smallShields[0]), makerSign);
    chest.replaceChildren(...(currentTag ? [svgElement(currentTag)] : []), row);
  });
  downloadTag.disabled = !currentTag;
  signs.elements.name.setAttribute("aria-invalid", String(Boolean(nameProblem)));
  signs.elements.day.setAttribute("aria-invalid", String(Boolean(hat.problem)));
  signs.elements.month.setAttribute("aria-invalid", String(Boolean(hat.problem)));
  signsError.textContent = [nameProblem, hat.problem].filter(Boolean).join(" ");
}
function refresh(event) {
  const values = new FormData(form);
  const props = {
    level: Number(values.get("level")),
    digits: Number(values.get("digits")),
    priority: form.elements.priority.valueAsNumber,
    color: values.get("color"),
    shape: values.get("shape"),
    ...(values.get("flavor") && { flavor: values.get("flavor") }),
    base: Number(values.get("base")),
    theme: values.get("theme"),
  };
  form.elements.priority.max = String(props.base ** props.digits - 1);
  try {
    currentSvg = renderRankBadge(props);
    swatches.forEach(swatch => {
      swatch.style.setProperty("--rank-badge-size", values.get("size") + "px");
      swatch.innerHTML = currentSvg;
    });
    const rank = RANK_LEVELS[props.level - 1];
    metadata.textContent = rankName(rank) + " · " + formatRankPriority(props) + " (" + translations[language.value].baseLabel + " " + props.base + ")";
    error.textContent = "";
    download.disabled = false;
  } catch (issue) {
    currentSvg = undefined;
    swatches.forEach(swatch => swatch.replaceChildren());
    metadata.textContent = "";
    error.textContent = form.elements.priority.validity.valid
      ? issue.message
      : translations[language.value].invalidPriority(form.elements.priority.max);
    download.disabled = true;
  }
  if (!event || ["shape", "color", "flavor", "digits", "base", "theme"].includes(event.target.name)) {
    rankBadges.forEach((badge, index) => {
      badge.innerHTML = renderRankBadge({ ...props, level: index + 1, priority: 1 });
    });
  }
}
form.addEventListener("input", refresh);
language.addEventListener("change", updateLanguage);
form.addEventListener("submit", event => event.preventDefault());
download.addEventListener("click", () => save(currentSvg, "rank-badge.svg"));
downloadTag.addEventListener("click", () => save(currentTag, "name-tag.svg"));
downloadSign.addEventListener("click", () => save(currentSign, "maker-sign.svg"));
signs.addEventListener("input", refreshSigns);
signs.addEventListener("submit", event => event.preventDefault());
document.querySelectorAll(".shields").forEach(shelf => shelf.append(...smallShields.map(svgElement)));
updateLanguage();
