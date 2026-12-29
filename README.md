# Rank

Rank generates compact SVG badges for agent hierarchies. It also draws the signs of a figure: a name tag, a maker's sign, and the color of a hat. Use the [interactive preview](https://kevinveenbirkenbach.github.io/rank/) in US English or German to explore all 26 levels, adjust each attribute, and download the result as SVG. The [badge catalog](agent-rank-insignia.svg) shows examples of shapes, styles, and flavors.

## Usage

```html
<link rel="stylesheet" href="./agent-rank-insignia.css">
<span id="rank"></span>
<script type="module">
  import { createRankBadge } from "./agent-rank-insignia.mjs";

  document.querySelector("#rank").append(createRankBadge({
    level: 1,
    priority: 42,
    digits: 5,
    base: 16,
    shape: "capsule",
    color: "#263d52",
    theme: "ceremonial",
  }));
</script>
```

In Node.js and agent skills, `renderRankBadge(options)` returns a standalone SVG string. `formatRankPriority({ priority, digits, base })` returns the display label, `0002A` in the example above.

| Option | Values |
| --- | --- |
| `level` | `1` (General) through `26` (Rifleman) |
| `priority` | An integer from `0` to `base ** digits - 1` |
| `digits` | `1` through `5`, including leading zeroes |
| `base` | `2` through `36`, default `10`. Uses `0–9` followed by `A–Z` |
| `shape` | `rounded`, `capsule`, `square`, `rectangle`, `circle`, `hexagon`, `shield` |
| `color` | Badge fill as a `#RRGGBB` hex color |
| `theme` | `neutral` (default), `ceremonial`, or `legible` |
| `flavor` | Optional `army`, `air-force`, `navy`, or `medical` |

The rounded and capsule shapes are horizontal and expand with the digit count. The rectangle expands horizontally while retaining its portrait proportions. The square keeps equal sides. Legacy German option values are still accepted.

Use the `legible` theme for small badges. It gives the priority label larger, heavier characters and keeps the rank emblem in a simpler layout.

Inline SVGs support the CSS variables `--rank-badge-size`, `--rank-badge-fill`, `--rank-badge-edge`, `--rank-badge-ink`, `--rank-badge-accent`, and `--rank-badge-trim`. The stylesheet sets the default height to 32 px.

## Signs of a figure

An agent that is drawn as a figure can be told by what it wears. The file `figure-signs.mjs` draws a name tag and a maker's sign and gives the color of the hat, and `renderRankBadge` draws the small shield. Each SVG stands alone, without an outside file or a stylesheet.

```js
import { renderRankBadge } from "./agent-rank-insignia.mjs";
import { hatColor, renderMakerSign, renderNameTag } from "./figure-signs.mjs";

renderNameTag({ name: "Cosmos" });
renderMakerSign({ maker: "local" });
renderRankBadge({ level: 7, priority: 2, digits: 1, shape: "shield", theme: "legible", color: "#0072b2" });
hatColor({ day: 21, month: 12 });
```

| Function | Options | Result |
| --- | --- | --- |
| `renderNameTag` | `name`, a string of at most 512 code units with at least one visible character | A tag of 160 × 40 px. Up to 24 characters are shown, a longer name keeps 23 and ends with `…`. The full name stands in the title |
| `renderMakerSign` | `maker`, one of `MAKER_SIGNS`: `claude`, `openai`, `google`, `local`, `unknown` | A round sign of 64 × 64 px. Any other value throws a `RangeError`, so pass `unknown` yourself |
| `hatColor` | `day` and `month` as integers and nothing else | A `#RRGGBB` color. Grey without an argument, or when both are missing or `null`. Half a date or a day that does not exist throws a `RangeError`, a year or another argument a `TypeError` |

Names are treated as untrusted text. Markup is escaped. Control characters, invisible characters and marks that reverse the reading direction are dropped, unless an emoji or a script needs them to join its letters. Letters are composed (NFC), and more than four accents on one letter are cut to four. Two different names can still look the same, for example with letters of another alphabet: tell agents apart by their id, never by the drawn name. The text is fitted to the width of the tag and runs in the direction of its first letter.

The hat color follows the seasons: blue on 21 December, green on 21 March, yellow on 21 June, orange red on 21 September, then over violet back to blue. There is no jump at the turn of the year, 29 February has a color of its own, and no year is asked for.

For a small shield, use `renderRankBadge` with the shape `shield`, the theme `legible`, and one or two digits. It reads at 48 px.

### Makers' signs are not logos

The signs for the makers are our own drawings: a book for Claude by Anthropic, a key for OpenAI, a magnifying glass for Google, a house for a local model, and a question mark for an unknown maker. They are not the logos of these companies and are neither copied nor traced from them. The names and logos of the makers are trademarks of their owners. The names appear here only to say which model an agent runs on, and this project is not affiliated with or endorsed by any of these companies.

## Local development

```sh
npm test
python3 -m http.server 8000
```

Open the preview at `http://localhost:8000/`. The library and preview use standard browser and Node.js APIs.

`test/fixtures/badges-0.1.0.json` holds one digest for each combination of shape, style, and flavor, taken over all of its badges. After a change that is meant to alter a badge, the failed comparison of `npm test` prints the new digests. Look at the badges first, then copy the new digests into the file.

The original vector motifs draw on the [Bundeswehr rank chart](https://www.bundeswehr.de/resource/blob/5919624/dbb6cb44053419e051a5ee325c0cb9e4/download-dienstgrade-bundeswehr-data.pdf#page=1). The English rank labels are descriptive. `RANK_LEVELS` also provides each original designation as `germanName`.

## License

[MIT](LICENSE)
