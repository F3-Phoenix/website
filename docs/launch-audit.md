# F3 Phoenix pre-launch audit

Audited December 6, 2026, against this repository and a local render of it, the review preview at https://f3-phoenix-region-preview.vercel.app/, and the current live site at https://www.f3phoenix.com/.

Desktop checks used a 1440px viewport. Mobile checks used 390px. Every linked page was opened at both widths: home, five region pages, 37 scheduled AO pages, workout finder, regions directory, Start Here, Connect, both forms, Visiting, Fellowship and Faith, resources, Q-101, and the font preview. Hero photo crops and banner heights were left as approved in PR #1.

Findings are ordered by severity. Each one is **Fixed** or **Needs Ben's decision**.

## Fixed

### 1. Regions looked selected on every page, and content pages reused the homepage eyebrow

**Fixed.** Confirmed on the preview and in source.

`summary { font-weight: 650 }` made the Regions disclosure heavier than every other nav item, on every page, including Start Here. No nav item set `aria-current`. The eyebrow fell through to the homepage default, "Phoenix metro", on Start Here, Find a workout, Connect, both forms, Visiting, Fellowship and Faith, Resources, Q-101, and the font preview.

The current section is now underlined, and only that item is heavier. Start Here says "First visit" and marks First visit. Region and AO pages mark Regions (and the open region in the menu). Connect, the forms, and Visiting mark Connect. Resources and Q-101 mark Resources. The homepage eyebrow stays "Phoenix metro". Before and after screenshots at 1440px and 390px are in the pull request.

### 2. The site could not be indexed, shared, or favicon'd for launch

**Fixed.** Every response sent `noindex, nofollow` in both the meta tag and `X-Robots-Tag`. There was no canonical URL, Open Graph, or Twitter card. `/favicon.ico`, `/robots.txt`, and `/sitemap.xml` returned the HTML 404. The homepage title was `F3 Phoenix Regions | F3 Phoenix`. Every page used the same meta description. The favicon 404 was the only console error on the homepage and on Phoenix Central.

What ships now:

- `www.f3phoenix.com` and `f3phoenix.com` are indexable. Every other host, including the Vercel preview, stays `noindex`. `/font-preview` stays `noindex` everywhere and is omitted from the sitemap.
- Canonical URLs use `https://www.f3phoenix.com` plus the path. Apex `f3phoenix.com` already 301s to www on the current DNS, so www stays the canonical host.
- Each page's meta description is its existing intro. Region, AO, and Fellowship and Faith pages get a short factual description. The homepage title is `F3 Phoenix Regions`.
- Open Graph and Twitter large-card tags point at `/assets/og-image.jpg` (1200×630), a crop of the homepage Sasquatch night photograph.
- Favicon and apple-touch icon are the official white logo on the header color (`#1b2225`). `/favicon.ico` 301s to `/assets/favicon.png`.
- `/robots.txt` allows the production site, disallows `/font-preview`, and points at the sitemap. Preview hosts disallow all crawling.
- `/sitemap.xml` lists 53 URLs: 11 static pages, 5 regions, and 37 scheduled AOs.

### 3. Legacy Google Site URLs were only partly redirected, and only with 302

**Fixed.** Redirects are HTTP 301 from the Worker in `worker/index.js`. Both the Vercel adapter and a Cloudflare Worker call that `fetch` handler, so this is the map that will run on f3phoenix.com. A static `_redirects` file would not run, because pages are not static files. Trailing slashes 301 to the same path without the slash, so `/start-here/` no longer serves a second copy of the page.

The redirect table is below.

### 4. Font preview linked to a missing Google Fonts page

**Fixed.** On `/font-preview` only, "View font details" for Saira Stencil One pointed at `https://fonts.google.com/specimen/Saira+Stencil+One`, which 404s. The font file still loads. The link now goes to `https://fonts.google.com/specimen/Saira+Stencil`, which returns 200.

## Needs Ben's decision

### 5. Shared and missing region descriptions are API records

**Needs Ben's decision.** Not rewritten.

- Crown Valley's About section has a heading and no description. The API region record has no description.
- Phoenix Central, North Valley, and West Valley all show the kicker "About F3 Phoenix" and the same sentence: "Phoenix, AZ megaregion, containing 3 subregions: Central, North Valley, and West Valley." That text is the shared organization record, not three different descriptions.
- Vanguard's description does name Chandler, Mesa, and Gilbert and says the region is in the East Valley. Its listed region email is `f3vanguard@gmail.com` from the API. The site footer remains `f3phoenixaz@gmail.com`.

### 6. Four AO notes still carry old API copy

**Needs Ben's decision.** Left exactly as the feed returns them.

- The Furnace's Site Q name is `TBD`.
- The Range's address field is `Coors Lite Birds Nest`. The arrival note still gives the regular meeting point at Princess Dr. and 82nd Street.
- The Shadow still says "Official Launch is Aug 30th, 2025".
- Westwing still says "Official Launch April 19, 2025".

Every one of the 37 scheduled AO pages does show at least one Site Q card when the API lists one. The earlier review note that AO pages omitted Site Q is not what the pages do now.

These strings are not in the repo, and the site does not override them. `https://api.f3nation.com/v1/` is called with `Client: f3phoenix-region-preview`. Org and org-chart responses are fetched on each page view and are not cached. Map pins (`events-and-locations` plus the region lookup) and `location-workout` are cached in memory for five minutes per server instance, then dropped. Text is escaped. The only transforms are the "About F3 {name}" kicker on the three Phoenix subregions, assembling the street/city/state/ZIP into one line, and dropping a note line when it duplicates that address or the schedule.

| Item | API source and field | Current value |
| --- | --- | --- |
| Crown Valley About text | `GET org/id/52941?orgType=region` → `org.description` (section still renders because `org.logoUrl` is set; the "About the region" kicker is site text) | `null` |
| Shared subregion sentence on Central, North Valley, and West Valley | `GET org/id/42465?orgType=region` → `org.description`. Kicker is site text "About F3 " plus `org.name` (`Phoenix`), because those three pages share this org | `Phoenix, AZ megaregion, containing 3 subregions: Central, North Valley, and West Valley.` |
| The Furnace Site Q | `GET org-chart/34336` → `positions[]` where `title` is `Site Q`, field `f3Name`. AO `org/id/34336?orgType=ao` `description` is empty | `TBD` |
| The Range address | `GET map/location/location-workout?locationId=32259` → `location.locationAddress` (city/state/ZIP from `locationCity`, `locationState`, `locationZip`). Same street is pin address index 5 on `map/location/events-and-locations` for pin `32259`. The Princess Dr. note is that location's Friday event `description` (event id `32259`) | `Coors Lite Birds Nest` |
| The Shadow 2025 note | `GET map/location/location-workout?locationId=50272` → Saturday event id `50463` `description` for AO `The Shadow (North)`. Not the AO org record (`50142`) | `Official Launch is Aug 30th, 2025!` |
| Westwing 2025 note | Same endpoint, `locationId=49799`. `location.description` and `location.locationDescription` are the trailhead line. Saturday event id `49799` `description` is the launch line | `Official Launch April 19, 2025` |

### 7. Southeast Valley calendar target is inferred

**Needs Ben's decision.** `/fellowship/region-calendars/east-valley` 301s to `/regions/vanguard` because Vanguard's own description says it is the East Valley. `/fellowship/region-calendars/central` 301s to `/regions/phoenix-central`. `/fellowship/region-calendars/southeast-valley` 301s to `/regions/crown-valley` because Crown Valley's only listed city is Queen Creek. If that calendar was not Crown Valley, change that one target.

The new site has no Google Calendar embeds. Those old pages were calendar embeds with no other copy, so the redirect lands on the region rather than a calendar that does not exist.

### 8. Older URLs that already 404 were not bulk-redirected

**Needs Ben's decision.**

- `/about/media` existed on an earlier version of the site and 404s today. There is no page to send it to, so it is not in the map.
- Wayback has a large set of WordPress backblast posts under `/2018/` through `/2022/`, plus short AO slugs such as `/camelback` and `/arrowhead`. They already 404 on the current Google Site. They are not redirected. Pointing hundreds of old posts at the homepage would look like a soft 404 to search engines.

### 9. Homepage pin spacing still fails the touch-target audit

**Needs Ben's decision.** Lighthouse `target-size` fails on the homepage map because several downtown pins sit closer together than 24px. The visible dot is 13px inside a 24px control. Raising the hit area to 44px still overlapped those pins and did not pass, so the markers were left as they were. Clustering pins, or accepting the audit, is a map-design choice.

OpenStreetMap tiles are 256px and look soft on a 2x screen (`image-size-responsive`). The `@2x` tile URL returns HTTP 400, so retina tiles were not turned on. A sharper map would need a different tile source.

### 10. Third-party embeds set cookies

**Needs Ben's decision.** Lighthouse best-practices flags cookies from the YouTube intro and from `map.f3nation.com`. The embeds are the official video and the official workout map. They were left in place. Removing either would be a content change.

The Slack form iframe logs a report-only Content-Security-Policy note from Google (`frame-ancestors 'self'`). The form still loads, and the direct "open in a new tab" link works. No form was submitted.

### 11. Canonical host

**Needs Ben's decision** only if the launch should prefer apex `https://f3phoenix.com` instead of www. Today apex 301s to www, and the new canonical tags use www so existing results stay put. If that should flip, the canonical origin in `worker/index.js` is the one line to change, and Cloudflare should redirect the other way.

Logged SLT comments in `docs/review-feedback.md` (palette, extra photos, testimonials, FAQ ideas that are already on Start Here) were not implemented.

## Checked, and not a defect

- No horizontal overflow at 1440px or 390px on any page, including AO pages with two Site Q cards, the homepage map, and the workout iframe.
- No broken internal links. Local images, including responsive WebP variants and the three principle artworks, returned 200. Core-principle icons on the F3 Nation CDN returned 200.
- `https://f3nation.com/` returns a Cloudflare challenge to non-browser clients. `https://f3nation.com/disclaimer-notice`, `/q-source`, and `/top-five-eh-excuses/` return 200, as do the Lexicon, Exicon, Travis Manion Foundation, F3 Near Me, Facebook, Instagram, and X. The homepage link was not changed.
- Footer and general contact is `f3phoenixaz@gmail.com`.
- Rendered HTML has no `vercel.app` URL. The README and the December 3 QA note still name the review preview, which is accurate.
- AO names and counts match on the homepage chooser, the region directory, and each region page:

  | Region | Scheduled AOs | Cities on the chooser |
  | --- | --- | --- |
  | Crown Valley | 5 | Queen Creek |
  | Phoenix Central | 16 | Phoenix, Scottsdale, Tempe |
  | Phoenix North Valley | 4 | Anthem, Phoenix |
  | Phoenix West Valley | 5 | Buckeye, Glendale, Peoria, Phoenix |
  | Vanguard | 7 | Chandler, Gilbert, Mesa |

  Total 37. The homepage map shows pins in all five of those clusters, including Queen Creek and the East Valley. The workout finder is the F3 Nation map centered on the bounds of those pins (about 33.54, -112.07, zoom 8). The earlier note that Vanguard and Crown Valley were missing from the finder was not reproduced.
- axe-core reported 0 violations before the changes, and 0 after, on home, Phoenix Central, Start Here, the workout finder, and Connect at desktop width. Empty `alt` attributes are on decorative icons and avatars that already have a text name beside them.

## Lighthouse and axe

Same local server, Lighthouse's simulated throttling, mobile at 390×844 device pixel ratio 2, and the desktop preset. Home and Phoenix Central.

The only failing SEO audit on both runs is `is-crawlable`. This measurement host is not `f3phoenix.com`, so it correctly sends `noindex`. A request whose URL is `https://www.f3phoenix.com/start-here` returns `index,follow` and does not send `X-Robots-Tag`.

| Page | Viewport | | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- |
| Home | Mobile | Before | 100 | 96 | 88 | 63 |
| Home | Mobile | After | 100 | 96 | 92 | 69 |
| Phoenix Central | Mobile | Before | 100 | 100 | 92 | 63 |
| Phoenix Central | Mobile | After | 100 | 100 | 96 | 69 |
| Home | Desktop | Before | 100 | 96 | 92 | 63 |
| Home | Desktop | After | 100 | 96 | 96 | 69 |
| Phoenix Central | Desktop | Before | 100 | 100 | 92 | 63 |
| Phoenix Central | Desktop | After | 100 | 100 | 96 | 69 |

axe-core violations on home and Phoenix Central: **0 before, 0 after.**

Homepage accessibility stays 96 because of pin spacing (finding 9). The favicon 404 is gone, so best practices rose. What remains is cookies from YouTube or the F3 Nation map, and on the mobile homepage the soft map tiles. SEO rose from 63 to 69. The only failing SEO audit is still `is-crawlable`, and only because this measurement host is not the production domain.

## Current live URLs

These return 200 on https://www.f3phoenix.com/ today. The nav is Home, Start here, Find a Workout, Exicon, In Community, Lexicon, For Community, QSource, FNG Info Form, Downrange in Phoenix, Slack, Time to Q, and Leadership. Three calendar pages are published but not in that nav.

| Current URL | New URL |
| --- | --- |
| `/` and `/home` | `/` |
| `/start-here` | `/start-here` (same path) |
| `/locations` | `/workouts` |
| `/pax/fng-info-form` | `/connect/new` |
| `/pax/slack` | `/connect/slack` |
| `/pax/downrange-in-phoenix` | `/visiting` |
| `/pax/time-to-q` | `/resources/q-101` |
| `/pax/leadership` | `/regions` |
| `/fellowship/in-community` | `/community` |
| `/faith/for-community` | `/community#faith-and-service` |
| `/fellowship/region-calendars/central` | `/regions/phoenix-central` |
| `/fellowship/region-calendars/east-valley` | `/regions/vanguard` |
| `/fellowship/region-calendars/southeast-valley` | `/regions/crown-valley` |

Also 301'd, because they were published earlier and already 404 on the current site:

| Old URL | New URL |
| --- | --- |
| `/pax/downrange` | `/visiting` |
| `/pax/calendars` | `/regions` |
| `/pax/calendars/ev` | `/regions/vanguard` |
| `/pax/calendars/se` | `/regions/crown-valley` |
| `/about/in-community` | `/community` |
| `/about/for-community` | `/community#faith-and-service` |
| `/about/leadership` | `/regions` |
| `/favicon.ico` | `/assets/favicon.png` |

Exicon, Lexicon, QSource, the F3 Nation map, and F3 Near Me stay external. They were never pages on this domain.
