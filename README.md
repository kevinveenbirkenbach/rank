# Rank

Rank erzeugt kompakte SVG-Abzeichen für Agentenhierarchien. Die [interaktive Vorschau](https://kevinveenbirkenbach.github.io/rank/) zeigt alle 26 Level, lässt die Attribute einzeln ändern und exportiert das ausgewählte Abzeichen als SVG. Die [statische Übersicht](agent-rank-insignia.svg) zeigt die Formen, Stile und Flavor-Varianten.

## Einbinden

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
    shape: "kapsel",
    color: "#263d52",
    theme: "festlich",
  }));
</script>
```

In Node.js und Agenten-Skills gibt `renderRankBadge(options)` einen eigenständigen SVG-String zurück. `formatRankPriority({ priority, digits, base })` liefert die Darstellung der Nummer, im Beispiel `0002A`.

| Attribut | Werte |
| --- | --- |
| `level` | `1` (General) bis `26` (Schütze) |
| `priority` | Positive Ganzzahl bis `base ** digits - 1` |
| `digits` | `1` bis `5` |
| `base` | `2` bis `36`, Standard `10`. Alphabet `0–9`, dann `A–Z` |
| `shape` | `abgerundet`, `kapsel`, `eckig`, `rund`, `sechseck`, `schild` |
| `color` | Hex-Farbe der Innenfläche als `#RRGGBB` |
| `theme` | `neutral` (Standard) oder `festlich` |
| `flavor` | Optional `heer`, `luftwaffe`, `marine` oder `sanitaet` |

Für inline eingebundene SVGs sind `--rank-badge-size`, `--rank-badge-fill`, `--rank-badge-edge`, `--rank-badge-ink`, `--rank-badge-accent` und `--rank-badge-trim` über CSS einstellbar. Die Standardhöhe mit Stylesheet beträgt 32 px.

## Lokal testen

```sh
npm test
python3 -m http.server 8000
```

Die Vorschau öffnet sich unter `http://localhost:8000/`. Bibliothek und Vorschau verwenden die APIs des Browsers beziehungsweise von Node.js ohne zusätzliche Abhängigkeiten.

Die Rangmotive sind eigene Vektorzeichnungen nach dem Vorbild der [Bundeswehr-Dienstgradtafel](https://www.bundeswehr.de/resource/blob/5919624/dbb6cb44053419e051a5ee325c0cb9e4/download-dienstgrade-bundeswehr-data.pdf#page=1).

## Lizenz

[MIT](LICENSE)
