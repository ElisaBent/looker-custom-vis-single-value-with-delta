# Looker KPI Single Value Tile

A custom Looker visualization that renders a compact KPI tile with:

- a title
- a large primary value
- a comparison delta with conditional formatting (red/green/grey + arrows)

Designed to match compact dashboard KPI tiles: clear label, bold metric, smaller delta under the main number.

## Expected query shape

Use a query that returns **exactly one row** (no dimensions, or filters that collapse to one row).

Field pattern:

1. **Measure 1** — primary KPI value (e.g. Subscribers, Churn Rate)
2. **Measure 2** — comparison/delta value (e.g. Subscriber Change, MoM % Change)

The visualization does **not** compute period-over-period deltas — your second measure must already be the delta in LookML.

Examples:

- Subscribers + Subscriber Change
- Churn Rate + Churn Rate Change
- New Subscribers + MoM % Change

## Visualization options

| Setting | Default | Purpose |
|---|---|---|
| Tile Title Override | (empty) | Custom title; falls back to first measure label |
| Comparison Label | (empty) | Optional text after delta (e.g. "vs prior period") |
| Color By Sign | true | Negative = red ↓, positive = green ↑ |
| Positive Change Is Good | true | Used only when Color By Sign is off (semantic mode) |
| Show Arrows | true | Show ↑/↓ before delta |
| Prefix / Suffix | (empty) | Override formatting for primary and comparison values |
| Decimals | 0 / 1 | Decimal places for primary and comparison |

### Sign mode vs semantic mode

**Sign mode (default, `Color By Sign = true`):** matches most dashboard tiles — negative deltas are red with ↓, positive are green with ↑, regardless of whether the metric is "good" or "bad."

**Semantic mode (`Color By Sign = false`):** uses **Positive Change Is Good** to determine color and arrow direction. Use this when a positive delta is bad (e.g. churn increase) or a negative delta is good.

## Local development

```bash
npm install
npm run build
```

Output is written to both:

- `dist/looker_kpi_single_value_tile.js` — local testing
- `docs/looker_kpi_single_value_tile.js` — GitHub Pages deploy target

Open `test.html` in a browser to preview tiles with screenshot-matching fixture data before deploying to Looker.

## Setup (Admin — one time)

An admin needs to register the visualization before analysts can use it.

### Option A: Admin Upload (recommended)

1. Build and host the JS bundle (see [GitHub Pages setup](#github-pages-setup) below)
2. Go to **Admin → Platform → Visualizations**
3. Click **Add Visualization**
4. Set:
   - **ID:** `kpi_single_value_tile`
   - **Label:** `KPI Single Value Tile`
   - **Main File:** `https://elisabent.github.io/looker-custom-vis-single-value-with-delta/looker_kpi_single_value_tile.js`
5. Save

### Option B: LookML Project

1. In Looker, go to **Develop → Manage LookML Projects → New LookML Project**
2. Choose **Blank Project**, name it `viz-kpi-single-value-tile`
3. Create `manifest.lkml` using the template in this repo
4. Update `VIS_URL` constant to your hosted JS URL
5. Click **Deploy to Production**

## GitHub Pages setup

1. Push this repo to GitHub (public repo recommended for free Pages)
2. Run `npm install && npm run build` — this writes the bundle to `docs/`
3. In repo **Settings → Pages**, set source to **Deploy from branch**
4. Branch: `main`, folder: `/docs`
5. After deploy, verify the URL loads raw JavaScript:
   `https://elisabent.github.io/looker-custom-vis-single-value-with-delta/looker_kpi_single_value_tile.js`
6. Register that URL in Looker Admin (see above)

After code changes: run `npm run build`, commit `docs/looker_kpi_single_value_tile.js`, push. Append `?v=2` to the URL in Looker Admin if the instance caches the old bundle.

## Using in Looker

1. Open an Explore
2. Add two measures (primary + delta), no dimensions (or filter to one row)
3. Run the query
4. Select **KPI Single Value Tile** from the visualization picker
5. Configure title, color mode, and optional comparison label in the gear menu

## Troubleshooting

| Problem | Fix |
|---|---|
| Viz not in chart picker | Confirm Admin registration with ID `kpi_single_value_tile` and a working HTTPS URL |
| URL returns 404 | Run `npm run build`, commit `docs/`, verify GitHub Pages is enabled on `/docs` |
| Blank tile | Query needs at least 2 measures and 1 row of data |
| Wrong colors | Check **Color By Sign** — use semantic mode for metrics where sign ≠ good/bad |
| Stale viz after update | Hard-refresh or bump URL version (`?v=2`) in Admin settings |
| Delta shows wrong format | Use LookML `value_format` on measures, or set prefix/suffix/decimals in viz settings |

## Repo contents

- `src/looker_kpi_single_value_tile.js` — visualization source
- `dist/` — local build output (gitignored)
- `docs/` — GitHub Pages deploy bundle (committed)
- `test.html` — local test harness with screenshot fixtures
- `manifest.lkml` — LookML registration template
- `scripts/build.js` — esbuild bundler

## Suggested dashboard use cases

- Subscribers
- Active Subscribers
- New Subscribers
- Churn Rate
- Expansion Rate
- Contraction Rate
- Days Between Cycles

Place one tile per Looker dashboard cell to build a multi-KPI grid.
