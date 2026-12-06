# F3 Phoenix website

Source for the five-region F3 Phoenix website redesign.

**Review preview:** https://f3-phoenix-region-preview.vercel.app/

This repository contains the website source, approved SLT review changes, and responsive photography. The review preview was updated on December 5, 2026. Publishing to f3phoenix.com is still separate.

## Structure

| Path | Purpose |
| --- | --- |
| `worker/index.js` | Page rendering, styles, browser interactions, public API integration, and routing |
| `api/regions.mjs` | Vercel serverless adapter for the request/response handler |
| `vercel.json` | Static-asset and page rewrites |
| `wrangler.jsonc` | Cloudflare Worker name, static assets, custom domains, and runtime variables |
| `docs/deploy-cloudflare.md` | Production cutover runbook for f3phoenix.com |
| `assets/` | Official transparent Phoenix header logo and original Fitness, Fellowship, Faith artwork |
| `scripts/` | Local build and artifact validation |
| `.openai/hosting.json` | Legacy artifact-hosting project metadata used by the existing build script; not a credential |
| `QA-2026-12-03.md` | Historical QA findings from the initial whole-site review |
| `docs/maintenance.md` | Data dependencies, current behavior, and maintenance notes |

The repository root corresponds to the local `region-preview` application directory.

## Validate locally

Use a current Node.js installation with native Fetch, Request, Response, and AbortSignal.timeout support, plus Bash.

```sh
npm run build
npm run validate
```

Wrangler is the only npm dependency, and it is a dev dependency used to deploy. The build creates an ignored `dist/` artifact: `dist/server` for the legacy validator, and `dist/public` for Workers static assets. Validation checks that the generated module is valid ESM and exports the request handler; it does not exercise the live API or browser interactions.

The Vercel application entry point is `api/regions.mjs`. The worker itself exports `default.fetch(request, env)`. `npm run deploy:cf` builds, validates, and deploys to Cloudflare. It does not run unless someone invokes it.

## Pages

The site includes the homepage region map chooser, region directory, five regional pages, individual scheduled AO pages, workout finder, first-visit guide, connection forms, visitor information, fellowship/service, and PAX resources including Q-101.

`/font-preview` is a design comparison page. Stencil fonts have not been applied to the main site.

The current source uses the official F3 Nation map at `/workouts`, with a full-screen link. Regional AO cards and individual AO pages remain available.

The previous custom finder, including neighborhood lookup and filters, is preserved in Git at commit `aee1e74aaf97a0bef5dfa490182f2dcce7a17f9f` and branch `leadership-review-preview`. The hosted preview remains active and was updated on December 5, 2026.

## Deployment status

The review preview has been deployed separately through Vercel's source-file API. The December 5 review release is deployment `dpl_pJYQWuZxz4Z2gwBDYfZCYesvg9qp` (READY), using all runtime assets and no legacy artifact build. That Vercel preview stays the review host. No DNS changes are made from this repository.

Production on Cloudflare Workers is configured but not deployed. Follow `docs/deploy-cloudflare.md`. Preview hosts emit `noindex`. `www.f3phoenix.com` is indexable, with canonical URLs on `https://www.f3phoenix.com`. The apex host 301s to www and keeps the path and query. Legacy Google Site paths redirect with 301 from the Worker.

No API credentials are needed for the current public data integration. Keep any future secrets in the hosting platform's environment settings, outside Git.
