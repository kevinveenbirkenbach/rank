import { hatColor, renderMakerSign, renderNameTag } from "./figure-signs.mjs";

export const figureTexts = {
  "en-US": {
    figure: "Signs of a figure",
    figureIntro: "A figure shows who it is: a name tag above a small shield, the maker's sign on the backpack, and a hat in the color of its birthday. The makers' signs are our own drawings, not the logos of the companies.",
    figureSettings: "Settings of the figure",
    name: "Name (24 characters fit)",
    maker: "Maker",
    day: "Birthday: day",
    month: "Birthday: month",
    noDate: "No date",
    worn: "Name tag, shield at 48 px and maker's sign",
    makers: "Makers' signs",
    shields: "Small shields at 48 px",
    year: "Hat color through the year",
    downloadTag: "Download name tag",
    downloadSign: "Download maker's sign",
    makerNames: { claude: "Claude", openai: "OpenAI", google: "Google", local: "Local model", unknown: "Unknown maker" },
    monthColors: ["Sky blue", "Teal", "Green", "Green", "Lime", "Yellow", "Amber", "Orange", "Orange red", "Crimson", "Violet", "Blue"],
    datedHat: (date, color) => `Hat for ${date}: ${color}`,
    undatedHat: color => `Hat without a date: ${color}`,
    invalidName: "Enter a name of up to 512 characters with at least one visible character.",
    halfDate: "Choose a day and a month, or neither of them.",
    invalidDate: "This month does not have that many days.",
  },
  de: {
    figure: "Zeichen einer Figur",
    figureIntro: "Eine Figur zeigt, wer sie ist: ein Namensschild über einem kleinen Wappenschild, das Herstellerzeichen auf dem Rucksack und ein Hut in der Farbe ihres Geburtstags. Die Herstellerzeichen sind eigene Zeichnungen, nicht die Logos der Firmen.",
    figureSettings: "Einstellungen der Figur",
    name: "Name (24 Zeichen passen)",
    maker: "Hersteller",
    day: "Geburtstag: Tag",
    month: "Geburtstag: Monat",
    noDate: "Kein Datum",
    worn: "Namensschild, Wappenschild mit 48 px und Herstellerzeichen",
    makers: "Herstellerzeichen",
    shields: "Kleine Wappenschilde mit 48 px",
    year: "Hutfarbe im Lauf des Jahres",
    downloadTag: "Namensschild herunterladen",
    downloadSign: "Herstellerzeichen herunterladen",
    makerNames: { claude: "Claude", openai: "OpenAI", google: "Google", local: "Lokales Modell", unknown: "Unbekannter Hersteller" },
    monthColors: ["Himmelblau", "Türkis", "Grün", "Grün", "Gelbgrün", "Gelb", "Goldgelb", "Orange", "Orangerot", "Purpurrot", "Violett", "Blau"],
    datedHat: (date, color) => `Hut für den ${date}: ${color}`,
    undatedHat: color => `Hut ohne Datum: ${color}`,
    invalidName: "Gib einen Namen mit höchstens 512 Zeichen ein, von denen mindestens eines sichtbar ist.",
    halfDate: "Wähle Tag und Monat oder keines von beiden.",
    invalidDate: "So viele Tage hat dieser Monat nicht.",
  },
};

function attempt(draw) {
  try {
    return draw();
  } catch (issue) {
    if (issue instanceof RangeError) return undefined;
    throw issue;
  }
}

function describeHat({ day, month }, language) {
  const texts = figureTexts[language];
  if (Boolean(day) !== Boolean(month)) return { problem: texts.halfDate };
  if (!day) return { color: hatColor(), text: texts.undatedHat(hatColor()) };
  const color = attempt(() => hatColor({ day: Number(day), month: Number(month) }));
  if (!color) return { problem: texts.invalidDate };
  const date = new Intl.DateTimeFormat(language, { day: "numeric", month: "long", timeZone: "UTC" });
  return { color, text: texts.datedHat(date.format(new Date(Date.UTC(2024, month - 1, day))), color) };
}

export function describeFigure({ name, maker, day, month }, language) {
  const tag = attempt(() => renderNameTag({ name }));
  return {
    tag,
    sign: renderMakerSign({ maker }),
    hat: describeHat({ day, month }, language),
    nameProblem: tag ? undefined : figureTexts[language].invalidName,
  };
}
