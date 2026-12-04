# F3 Phoenix website

Source for the five-region F3 Phoenix website redesign.

**Review preview:** https://f3-phoenix-region-preview.vercel.app/

This repository preserves the working preview for regional leadership review. Uploading this source does not deploy the site. The preview remains active, including the custom workout finder. Publishing to f3phoenix.com and replacing the custom finder with the official F3 Nation map are pending decisions.

## Structure

| Path | Purpose |
| --- | --- |
| `worker/index.js` | Page rendering, styles, browser interactions, public API integration, and routing |
| `api/regions.mjs` | Vercel serverless adapter for the request/response handler |
| `vercel.json` | Static-asset and page rewrites |
| `assets/` | Original Phoenix artwork for Fitness, Fellowship, Faith |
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

There are no npm package dependencies. The build creates an ignored `dist/` artifact. Validation checks that the generated module is valid ESM and exports the request handler; it does not exercise the live API or browser interactions.

The Vercel application entry point is `api/regions.mjs`. The worker itself exports `default.fetch(request)`. The existing build script creates a separate legacy hosting artifact; it is not a deployment command.

## Pages

The site includes the homepage region map chooser, region directory, five regional pages, individual scheduled AO pages, workout finder, first-visit guide, connection forms, visitor information, fellowship/service, and PAX resources including Q-101.

`/font-preview` is a design comparison page. Stencil fonts have not been applied to the main site.

The custom workout finder is still active at `/workouts`. Its implementation, including neighborhood lookup and filters, is preserved in this initial import. No archive or removal has been performed.

## Deployment status

The review preview has been deployed separately through Vercel's source-file API. This import does not configure GitHub-triggered deployment, change the preview, alter DNS, or publish to f3phoenix.com.

Before a future production release, configure and verify the deployment separately. The preview currently emits `noindex` directives, which must be reviewed before launch.

No API credentials are needed for the current public data integration. Keep any future secrets in the hosting platform's environment settings, outside Git.
