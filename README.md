# F3 Phoenix website

This repository is the source for the F3 Phoenix website at [https://www.f3phoenix.com/](https://www.f3phoenix.com/). The site helps men in the Phoenix metro find a free, peer-led F3 workout, learn what a first visit is like, and connect with a local region.

Production runs on the Cloudflare Worker `f3phoenix-web`. When a change lands on `main`, Cloudflare Workers Builds rebuilds and deploys the site automatically.

The old Vercel preview at `https://f3-phoenix-region-preview.vercel.app/` is retired. It now redirects to the live site.

## What’s in the repo

| Path | What it’s for |
| --- | --- |
| `worker/` | Page rendering, styles, browser interactions, public F3 Nation API calls, and routing |
| `assets/` | Logos, principle artwork, favicon, and the curated photo set |
| `docs/` | Maintenance notes, photo records, deploy details, and historical review notes |
| `scripts/` | Local build and validation helpers |
| `wrangler.jsonc` | Worker name, static assets, custom domains, and non-secret runtime settings |
| `package.json` | npm scripts for local preview, build, and checks |

Most page copy and layout live in `worker/index.js`. Photo assignments live in `worker/photography.js`.

## Run it locally

You need Node.js 22 or newer, npm, and Bash.

```sh
npm install
npm run cf:dev
```

Then open [http://127.0.0.1:8787/](http://127.0.0.1:8787/). `npm run cf:dev` builds the static assets and starts Wrangler.

Useful check commands:

```sh
npm run build
npm run validate
npm run cf:dry-run
```

`npm run build` copies `assets/` into `dist/public`. `npm run validate` checks the Worker entry point, Wrangler config, and built assets. `npm run cf:dry-run` asks Wrangler to package a deploy without publishing it.

There is no separate lint or unit-test script in this repo. After a content or layout change, preview the affected pages on desktop and a narrow mobile width.

## Common edits

**Pages and links.** Edit the matching route in `worker/index.js`. Keep headings, intro text, and links consistent with the rest of the page. Prefer root-relative links such as `/start-here` for pages on this site.

**Photos.** Add or replace files in `assets/photos/`, then update the assignment in `worker/photography.js` and the record in `docs/photo-manifest.json`. Keep every responsive WebP size that a page already uses. See `docs/ao-photo-coverage.md` before changing an AO banner.

**Logo and principle art.** `assets/f3-phoenix-white.png`, `assets/fitness.png`, `assets/fellowship.png`, and `assets/faith.png` are the local brand files the header and homepage use.

**Open a pull request.** Create a branch from `main`, make the change, run the local checks, and open a PR against `main`. After review and merge, Workers Builds deploys `main` to production. You do not need to run a production deploy by hand for ordinary site updates.

Do not commit API tokens or other secrets. The public F3 Nation reads used by the site do not need an API key. `F3_API_CLIENT` in `wrangler.jsonc` is an application name, not a credential.

## Deploy and production

Cloudflare Workers Builds is already connected to this repository:

- Production branch: `main`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

More deploy detail, production checks, and rollback notes are in [`docs/deploy-cloudflare.md`](docs/deploy-cloudflare.md). Day-to-day data, map, photo, and content notes are in [`docs/maintenance.md`](docs/maintenance.md).

`www.f3phoenix.com` is the canonical host and is indexable. The apex host `f3phoenix.com` redirects to www. Old Google Site paths redirect from the Worker. Preview hosts send `noindex`.

## Historical notes

The previous custom workout finder, including neighborhood lookup and filters, is preserved in Git at commit `aee1e74aaf97a0bef5dfa490182f2dcce7a17f9f` on branch `leadership-review-preview`. Keep that branch if you need to inspect or restore the older finder.

[`docs/QA-2026-12-03.md`](docs/QA-2026-12-03.md) is a historical QA pass from the first whole-site review. [`docs/launch-audit.md`](docs/launch-audit.md) is the December 6 pre-launch audit.
