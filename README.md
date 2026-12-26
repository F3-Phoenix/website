# F3 Phoenix website

Welcome. This repo is the source for [www.f3phoenix.com](https://www.f3phoenix.com/), the F3 Phoenix megaregion site. It helps men around the Phoenix metro find a free, peer-led F3 workout, see what a first visit looks like, and connect with their local region.

If you are an F3 PAX member or a web developer opening this for the first time, you are in the right place. The live site is already up; most changes are a branch, a local preview, and a pull request.

## How the site works

Pages are rendered on the fly by a Cloudflare Worker named `f3phoenix-web`. Schedules, workout locations, region write-ups, and leadership come from the public [F3 Nation API](https://api.f3nation.com/docs) at `https://api.f3nation.com/v1/`. When a region updates an AO, a Q assignment, or a weekly schedule in F3 Nation, the website picks that up on the next request. Those updates land on the site automatically.

The Worker lives in `worker/index.js`. That file is where routing, page HTML, styles, and the API calls all sit together.

### What we pull from F3 Nation

These are the public reads the Worker actually calls:

- **Region info, descriptions, and official region logos** — `org/id/{id}?orgType=region`
- **AO (workout location) details** — `org/id/{id}?orgType=ao`
- **Regional leadership and Site Qs** — `org-chart/{id}` (region pages use the region id; AO pages use the AO id)
- **Workout schedules, map coordinates, locations, meeting notes, and upcoming events** — the `map/location/*` family:
  - `map/location/aos-in-region?regionId={id}` — which AOs belong to a region
  - `map/location/events-and-locations` — map pins, coordinates, and workout schedules
  - `map/location/location-id-to-region-name-lookup` — which region a map location belongs to
  - `map/location/location-workout?locationId={id}` — location names, addresses, meeting notes, and workout details
  - `map/location/upcoming-instances` — upcoming dated events

Our five Phoenix regions map to three F3 Nation organization IDs:

| Phoenix region | F3 Nation org ID |
| --- | --- |
| Phoenix Central | `42465` |
| Phoenix North Valley | `42465` |
| Phoenix West Valley | `42465` |
| Vanguard | `42466` |
| Crown Valley | `52941` |

Central, North Valley, and West Valley share `42465`. The site tells them apart with AO name suffixes and leadership title prefixes (`NV`, `WV`, and `PC`).

These public reads work without an API key. Each request sends a `Client` header so F3 Nation can identify the app in their logs. Production sets that name to `f3phoenix-web` in `wrangler.jsonc` (`F3_API_CLIENT`). Map pins and per-location workout details are kept in a short in-memory cache (about five minutes) so a warm Worker is not refetching the same feed on every page view.

## Integrations and outside services

A few pieces of the site live outside this repo:

- **Cloudflare Workers and Workers Builds** host `www.f3phoenix.com` as `f3phoenix-web`. When a pull request merges to `main`, Workers Builds rebuilds and deploys the site.
- **Maps.** The homepage region picker uses [Leaflet](https://leafletjs.com/) with [OpenStreetMap](https://www.openstreetmap.org/) tiles. `/workouts` embeds the official [F3 Nation Map](https://map.f3nation.com/).
- **Forms and community links.** New-participant / FNG info and Slack sign-up use embedded Google Forms, each with a direct “open in a new tab” fallback. The homepage and first-visit guide embed the F3 Nation intro video on YouTube. Resource pages link out to [Exicon](https://codex.f3nation.com/exicon), [Lexicon](https://codex.f3nation.com/lexicon), [QSource](https://f3nation.com/q-source), and [F3 Near Me](https://f3near.me/nearby).

## Getting started locally

You will want Node.js 22 or newer, npm, and Bash.

```sh
npm install
npm run cf:dev
```

Then open [http://127.0.0.1:8787/](http://127.0.0.1:8787/). `npm run cf:dev` builds the static assets and starts Wrangler’s local Worker.

A short map of the repo:

| Path | What you will find |
| --- | --- |
| `worker/index.js` | Pages, routing, styles, and the F3 Nation API calls |
| `worker/photography.js` | Which curated photo belongs on which page |
| `assets/` | Logos, Fitness / Fellowship / Faith artwork, favicon, and photos |
| `docs/` | Maintenance notes, photo records, and deploy details |
| `wrangler.jsonc` | Worker name, static assets, custom domains, and the `F3_API_CLIENT` name |

Most copy and layout changes happen in `worker/index.js`. Photo swaps usually touch `assets/photos/`, `worker/photography.js`, and `docs/photo-manifest.json`.

## Making a change

1. Branch from `main`.
2. Edit, then preview the pages you touched on a desktop width and a narrow mobile width.
3. Before you open a pull request, run:

```sh
npm run build
npm run validate
npm run cf:dry-run
```

`npm run build` copies `assets/` into `dist/public`. `npm run validate` checks the Worker entry point, Wrangler config, and built assets. `npm run cf:dry-run` asks Wrangler to package a deploy without publishing it.

4. Open a pull request against `main`. After review and merge, Workers Builds deploys production.

If a schedule, AO, or leadership listing looks wrong on the live site, check F3 Nation first. The website is showing whatever the public API currently returns.

## Where to read more

- [`docs/maintenance.md`](docs/maintenance.md) — day-to-day notes on API data, maps, photos, and content
- [`docs/deploy-cloudflare.md`](docs/deploy-cloudflare.md) — Workers Builds settings, production checks, and rollback
- [`docs/photo-manifest.json`](docs/photo-manifest.json) — provenance, sizes, and placements for the curated photos

The `leadership-review-preview` branch keeps the earlier custom workout finder, including neighborhood lookup and filters, if you ever need to look at that version.
