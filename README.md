# Travel Weather Embed — free climate card for travel sites

![WorldWeatherWeb](https://img.shields.io/badge/WorldWeatherWeb-climate%20data-0b3d66) ![License](https://img.shields.io/badge/license-see%20LICENSE-green) ![Destinations](https://img.shields.io/badge/destinations-158-blue)

> Free travel-weather tools and climate data from [WorldWeatherWeb](https://worldweatherweb.com) · [WordPress plugin](https://wordpress.org/plugins/worldweatherweb-climate-widget/) · [Widget picker](https://worldweatherweb.com/widget/)


A vanilla-JS embeddable widget: month-by-month temperatures, rain days and a
1–10 visit score for **158 destinations**, from 30 years of climate data by
[WorldWeatherWeb](https://worldweatherweb.com). No account, no cookies, no
tracking, no dependencies. Loads async; data comes from
`https://worldweatherweb.com/widget-data/<slug>.json` (CORS-open).

## Use it (hosted — recommended, always up to date)

```html
<div class="worldweatherweb-widget" data-destination="bali" data-size="article">
  <a href="https://worldweatherweb.com/weather/bali/august/">Bali climate by month — data by WorldWeatherWeb</a>
</div>
<script async src="https://worldweatherweb.com/widget.js"></script>
```

The placeholder link is real HTML, so the credit exists even before/without
JavaScript, and stays if the data fetch ever fails.

## Self-host it (this repo)

Copy `widget.js` to your own site and point the script tag at it. Note the
script derives its data origin from its own URL, so a self-hosted copy looks
for `/widget-data/<slug>.json` on **your** domain — either mirror that data
or use the hosted script above. See `demo.html` (uses the hosted script) and
`examples/` for article / sidebar / strip sizes.

## Options

| Attribute | Values | Default |
|---|---|---|
| `data-destination` | Destination slug, e.g. `bali`, `paris`, `california`, `spain` (list: https://worldweatherweb.com/widget-data/index.json) | required |
| `data-size` | `article` (600px, interactive month picker), `sidebar` (300px), `strip` (compact best-month banner) | `article` |
| `data-credit` | Credit link is **on by default**. Set `data-credit="no"` to opt out. | on |

Please keep the credit if you can — it is how a free widget pays for itself,
and the underlying data (NASA POWER / Meteostat, CC BY 4.0) requires
attribution. The opt-out exists for layouts where it genuinely cannot fit;
attribution somewhere on the page still applies under CC BY 4.0.

Dynamic pages: after adding widget divs, call `WorldWeatherWebWidget.init()`.

## WordPress?

Use the free plugin instead:
https://wordpress.org/plugins/worldweatherweb-climate-widget/

## Tests

```bash
node --check widget.js
node --test test/*.test.mjs
```

Tests run the widget against a mocked DOM + mocked data response and verify
rendering, the credit-on-by-default behaviour, and the `data-credit="no"`
opt-out. No network needed.

## Licence

MIT for the code (see `LICENSE`). Climate data: NASA POWER / Meteostat,
CC BY 4.0, compiled by WorldWeatherWeb — normals describe typical
conditions, not a forecast.