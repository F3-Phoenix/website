# F3 Phoenix website

Source for the five-region F3 Phoenix website.

**Production:** https://www.f3phoenix.com/

The live site runs on the Cloudflare Worker `f3phoenix-web`. Cloudflare Workers Builds deploys automatically on pushes to `main`. The old Vercel preview at https://f3-phoenix-region-preview.vercel.app/ is retired and redirects (308) to https://www.f3phoenix.com/.

This repository contains the website source, approved SLT review changes, and responsive photography.

## Structure

| Path | Purpose |
| --- | --- |
| `worker/index.js` | Page rendering, styles, browser interactions, public API integration, and routing |
| `wrangler.jsonc` | Cloudflare Worker name, static assets, custom domains, and runtime variables |
| `docs/deploy-cloudflare.md` | Production deploy and operations notes for f3phoenix.com |
| `assets/` | Official transparent Phoenix header logo and original Fitness, Fellowship, Faith artwork |
| `scripts/` | Local build and artifact validation |
| `.openai/hosting.json` | Legacy artifact-hosting project metadata used by the existing build script; not a credential |
| `docs/QA-2026-12-03.md` | Historical QA findings from the initial whole-site review |
| `docs/maintenance.md` | Data dependencies, current behavior, and maintenance notes |

The repository root corresponds to the local `region-preview` application directory.

## Validate locally

Use a current Node.js installation with native Fetch, Request, Response, and AbortSignal.timeout support, plus Bash.

```sh
npm run build
npm run validate
```

Wrangler is the only npm dependency, and it is a dev dependency used to deploy. The build creates an ignored `dist/` artifact: `dist/server` for the legacy validator, and `dist/public` for Workers static assets. Validation checks that the generated module is valid ESM and exports the request handler; it does not exercise the live API or browser interactions.

The worker exports `default.fetch(request, env)`. `npm run deploy:cf` builds, validates, and deploys to Cloudflare. It does not run unless someone invokes it. Production deploys normally come from Workers Builds on `main`.

## Pages

The site includes the homepage region map chooser, region directory, five regional pages, individual scheduled AO pages, workout finder, first-visit guide, connection forms, visitor information, fellowship/service, and PAX resources including Q-101.

`/font-preview` is a design comparison page. Stencil fonts have not been applied to the main site.

The current source uses the official F3 Nation map at `/workouts`, with a full-screen link. Regional AO cards and individual AO pages remain available.

The previous custom finder, including neighborhood lookup and filters, is preserved in Git at commit `aee1e74aaf97a0bef5dfa490182f2dcce7a17f9f` and branch `leadership-review-preview`.

## Deployment status

https://www.f3phoenix.com/ is live in production on the Cloudflare Worker `f3phoenix-web`. Cloudflare Workers Builds deploys that Worker automatically when `main` is updated. Follow `docs/deploy-cloudflare.md` for Workers Builds settings, local commands, and production checks.

The retired Vercel preview at https://f3-phoenix-region-preview.vercel.app/ redirects (308) to https://www.f3phoenix.com/. Preview hosts emit `noindex`. `www.f3phoenix.com` is indexable, with canonical URLs on `https://www.f3phoenix.com`. The apex host 301s to www and keeps the path and query. Legacy Google Site paths redirect with 301 from the Worker.

No API credentials are needed for the current public data integration. Keep any future secrets in the hosting platform's environment settings, outside Git.
