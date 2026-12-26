# Maintenance notes

These notes are for people updating the live F3 Phoenix site. Start with the [README](../README.md) if you are new to the repository.

Production is [https://www.f3phoenix.com/](https://www.f3phoenix.com/) on the Cloudflare Worker `f3phoenix-web`. Cloudflare Workers Builds deploys `main` automatically. The retired Vercel preview at `https://f3-phoenix-region-preview.vercel.app/` redirects to the live site.

## Public F3 Nation data

Base URL: `https://api.f3nation.com/v1/`

The site uses public endpoints with a `Client` request header. F3 Nation's docs describe that header as an application name for their logs, not a registered credential, and public reads need no API key. `F3_API_CLIENT` sets the name. Production Workers use `f3phoenix-web` from `wrangler.jsonc`. If that variable is unset, the Worker falls back to the same `f3phoenix-web` name.

A separate authenticated photo-source test confirmed that public-event backblast attachments are available in `event-instance` metadata. Runtime photo selections remain curated local assets, with their API source URLs recorded in the manifest.

| Endpoint | Used for |
| --- | --- |
| `org/id/{id}?orgType=region` | Region metadata, descriptions, and official logo URL |
| `org/id/{id}?orgType=ao` | AO metadata and descriptions |
| `org-chart/{id}` | Regional leadership and Site Q assignments |
| `map/location/aos-in-region?regionId={id}` | AO affiliation |
| `map/location/events-and-locations` | Map coordinates and workout schedules |
| `map/location/location-id-to-region-name-lookup` | Region lookup for map locations |
| `map/location/upcoming-instances` | Upcoming dated events |
| `map/location/location-workout?locationId={id}` | Location names, meeting instructions, address, and detailed workout information |

Phoenix Central, Phoenix North Valley, and Phoenix West Valley share API organization `42465`. AO suffixes and leadership title prefixes distinguish the three subregions. Vanguard uses `42466`; Crown Valley uses `52941`.

Vanguard currently has an explicit allowed AO ID list in the source, reflecting the region split. Only scheduled AOs are shown. Review that list with regional leadership if affiliation changes. Other region metadata and assignments are fetched from the API.

Region listings are alphabetical. Phoenix and Vanguard logos are fetched from the API; Crown Valley's region logo field was empty at the last review. Missing logos are omitted and will appear when an API logo is added.

## Maps and workout finder

The official F3 Nation map is embedded from `https://map.f3nation.com/`, centered using published workout coordinates.

The homepage chooser uses Leaflet 1.9.4 and OpenStreetMap tiles. Region colors identify individual workout pins, not official geographic boundaries. Selecting a region twice clears the selection.

The current `/workouts` source contains only the official F3 Nation workout map and a full-screen link. The map iframe delegates geolocation to F3 Nation; the browser and map control any permission prompt. No location request is made by the Phoenix site itself. The custom AO search, results, filters, and `/search-place` endpoint have been removed. AO cards still appear on regional pages, with links to AO details and leadership.

Public F3 API lookups generally use five-minute in-memory caches. Caches are per runtime instance and do not persist through restarts.

### Restoring the custom finder

Commit `aee1e74aaf97a0bef5dfa490182f2dcce7a17f9f` (branch `leadership-review-preview`) preserves the complete working version before the map-only change. Keep that branch. Its custom finder indexed AO names, parks, addresses, and instructions; provided region/day filters; and used Photon (`https://photon.komoot.io/api/`) for nearby results when no text match existed. The Photon cache was bounded to 200 queries, with a 24-hour lifetime.

Inspect the checkpoint with:

```sh
git show leadership-review-preview:worker/index.js
git diff leadership-review-preview..main -- worker/index.js
```

For a whole-site historical checkout, use a separate worktree:

```sh
git worktree add ../website-review-preview leadership-review-preview
```

To restore only the custom finder in a future version, selectively restore the `placeCache`/`searchPlace` code, `workoutFinder` implementation and browser script, `/search-place` route, finder-specific styles, and related page copy from the checkpoint. Shared dependencies include `metroCatalog`, `publicLocation`, `scheduleForLocation`, and `regionalMapURL`; preserve subsequent fixes to those helpers. Validate neighborhood lookup, region/day filtering, generated browser scripts, and regional/AO pages before deploying.

The custom finder checkpoint remains in Git on `leadership-review-preview`.

## Artwork and external embeds

- `assets/fitness.png`, `assets/fellowship.png`, and `assets/faith.png` are copies of original Phoenix artwork. Keep these local assets; the old Google Sites image URLs expire.
- `assets/f3-phoenix-white.png` is the unmodified official white-on-transparent Phoenix logo supplied by Ben, from `F3 Phoenix Logo set/F3Phoenix-Logo-Final-V2-11.png` outside Archive folders. The header uses this local asset. Include it with the other assets in any deployment; region logos remain API-backed. Its visible pixels are white and its background is transparent.
- Core-principle icons currently load from the official F3 Nation image CDN.
- Curated photography is local in `assets/photos/`; ship all responsive WebP variants with the site. `docs/photo-manifest.json` records provenance, source dimensions/hashes, placements, and exports. Do not add the entire private photo library or anything from Archive to Git. Preserve the originals and review CSS focal points/crops before replacing a photo; each page has its own photograph. Desktop banners use the shared edge-to-edge, feathered photographic treatment with a responsive minimum height of 340–460px. Photographs touch the top, bottom, and right of the banner; no rounded photo frames or separate homepage design are used. Each photo’s reviewed `bannerCrop` records the top/bottom source fraction to retain; the image file is unchanged. Selected narrow banners use `desktopWidth` to fill roughly 64vw, aligned right, while the approved reference banners retain their framing. `desktopFocus` balances the crop of sky and feet and makes small face-preserving adjustments. `desktopMax` limits excessive zoom on closeups. Source photos remain unchanged. Collapsed banners place the photograph above the copy with no fade or mask, retain at least the reviewed source area, and never crop the sides of a wide group. The lower-homepage convergence photograph retains its full panoramic aspect ratio so the whole group remains visible. See `docs/photo-manifest.json` and `docs/ao-photo-coverage.md` for public provenance and coverage.
- Both Google Forms retain direct-open links as a fallback to their embeds. Do not submit test participant data.
- The original YouTube introduction remains alongside the credo.
- `/font-preview` loads four optional Google Fonts only for visual comparison.

## Content and layout

The homepage title is **F3 Phoenix Regions**. Use **Fitness, Fellowship, Faith**. The linked three-F headings route to the workout finder, the community page, and its Faith/service section.

The navigation uses the official Phoenix logo. Region cards show API logos, and regional pages place the logo to the right of the About text. Logos remain outside the photographic hero. All pages share the lighter right-anchored photo banner treatment. AOQ pairs are horizontal and right aligned.

AO descriptions are escaped rather than rendered as raw API HTML. Published HTTPS links in arrival notes are clickable. Duplicate schedule/address lines are suppressed only when they match the structured API data. Preserve distinct location instructions and day-specific workout notes.

Most page copy lives in `worker/index.js`. After a functional change, check the relevant pages on desktop and mobile. Verify the official map and the forms without submitting them.

## Review and production

The QA note in [`docs/QA-2026-12-03.md`](QA-2026-12-03.md) is a historical review, not a claim that every later change was recrawled.

`www.f3phoenix.com` is indexable, canonical URLs use `https://www.f3phoenix.com`, and the apex host 301s to that www URL keeping the path and query. Legacy Google Site paths 301 from the Worker in `worker/index.js`. Preview hosts stay `noindex`. Deploy and operations notes are in [`docs/deploy-cloudflare.md`](deploy-cloudflare.md).
