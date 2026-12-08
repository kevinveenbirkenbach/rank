# Rank

Rank generates compact SVG badges for agent hierarchies. Use the [interactive preview](https://kevinveenbirkenbach.github.io/rank/) in US English or German to explore all 26 levels, adjust each attribute, and download the result as SVG. The [badge catalog](agent-rank-insignia.svg) shows examples of shapes, styles, and flavors.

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

## Local development

```sh
npm test
python3 -m http.server 8000
```

Open the preview at `http://localhost:8000/`. The library and preview use standard browser and Node.js APIs.

The original vector motifs draw on the [Bundeswehr rank chart](https://www.bundeswehr.de/resource/blob/5919624/dbb6cb44053419e051a5ee325c0cb9e4/download-dienstgrade-bundeswehr-data.pdf#page=1). The English rank labels are descriptive. `RANK_LEVELS` also provides each original designation as `germanName`.

## License

[MIT](LICENSE)
