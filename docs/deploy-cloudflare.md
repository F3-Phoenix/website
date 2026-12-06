# Deploy f3phoenix.com on Cloudflare Workers

This runbook publishes the site as the Worker `f3phoenix-web` on account `96a1fadc8cb8e93828603c3f6fe5fe7c` (zone `f3phoenix.com`, Free Website plan). It does not change DNS by itself. The Vercel preview at https://f3-phoenix-region-preview.vercel.app/ stays as it is.

Use either Workers Builds or the optional GitHub Actions workflow. Do not enable both. Both deploy on push to `main`, and a second deploy is easy to mistake for a failed one.

No API token belongs in Git. `F3_API_CLIENT` is an application name, not a credential.

## Workers Builds settings

In the Cloudflare dashboard: Workers & Pages → Create → Import a repository → `F3-Phoenix/website`. The Worker name must be `f3phoenix-web`, matching `wrangler.jsonc`.

| Setting | Value |
| --- | --- |
| Root directory | `/` |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Preview builds | Off |
| Build variable `NODE_VERSION` | `22` |
| Build API token | Cloudflare's automatic token |

Leave the deploy command as `npx wrangler deploy`. `npm run deploy:cf` builds again, and Workers Builds already ran the build command.

Non-secret runtime configuration is already in `wrangler.jsonc`:

| Variable | Value | Where |
| --- | --- | --- |
| `F3_API_CLIENT` | `f3phoenix-web` | `vars` and `previews.vars` in `wrangler.jsonc` |

Do not also enter `F3_API_CLIENT` as a Workers Builds secret. A later deploy replaces dashboard variables with the file. Do not set `F3_API_CLIENT` on the Vercel project. Unset, the preview keeps sending `Client: f3phoenix-region-preview`.

Workers Builds runs `npx wrangler preview` on branches other than `main`. That command requires the `previews` block. `preview_urls` is false, so those previews are not given a workers.dev address. The Vercel app remains the review preview.

`wrangler.jsonc` already sets Workers Logs and traces. Logs are sampled at 100% and traces at 1% so the cutover is visible without storing a trace for every request.

## What the first deploy does

`npx wrangler deploy` uploads the Worker, the files in `dist/public`, and the plain variable `F3_API_CLIENT`. It then attaches custom domains for `www.f3phoenix.com` and `f3phoenix.com`.

Cloudflare creates those DNS records itself. It will not do that while another record already owns the hostname. Today the zone has:

| Record | Value | Proxied | Action |
| --- | --- | --- | --- |
| A `f3phoenix.com` | `52.203.217.224` | No | Delete before the custom domain can attach |
| CNAME `www.f3phoenix.com` | `ghs.googlehosted.com` | No | Delete before the custom domain can attach |
| TXT `f3phoenix.com` | Google site verification | No | Keep |

There are no MX records. Mail for the site is Gmail (`f3phoenixaz@gmail.com`), not this domain.

The Google Site keeps serving until those two records are deleted. Expect the first deploy to fail at domain attachment while they still exist. That failure does not move DNS.

## Cutover

1. Connect Workers Builds with the settings above and let the first build run. If it fails only because the A or CNAME record already exists, the Google Site is still live.
2. Open the `f3phoenix-web` Worker and see whether `workers.dev` is already serving. The hostname is shown on the Worker under Domains. If it is up, request `/`, `/robots.txt`, and `/assets/favicon.png` before changing DNS. `Error 1102` means the request exceeded the Workers Free CPU limit. Subscribe the account to Workers Paid and deploy again before the cutover. Workers Paid is separate from the Free Website plan on the zone. See the note below.
3. When you are ready to switch, delete only the apex A record and the www CNAME. Keep the TXT record.
4. Retry the Workers Builds deploy. Wrangler creates proxied records for both custom domains and requests certificates.
5. Run the checks below. There is a short gap after the old records are deleted and before this deploy succeeds. Keep the rollback values handy.
6. In the zone, turn on SSL/TLS → Edge Certificates → Always Use HTTPS if it is off. The apex redirect already sends `https`. Legacy redirects keep the protocol of the request the Worker sees, which is `https` once Cloudflare terminates TLS.

Optional smoke test with no DNS change: comment out the `routes` array locally, run `npm run deploy:cf` with a token, exercise the `workers.dev` URL, then restore `routes` before the real cutover. Do not commit a config that omits the routes.

## Checks

| Request | Expect |
| --- | --- |
| `https://www.f3phoenix.com/` | 200 HTML, `index,follow`, canonical `https://www.f3phoenix.com/` |
| `https://www.f3phoenix.com/font-preview` | 200 HTML, `noindex` |
| `https://f3phoenix.com/locations?x=1` | 301 to `https://www.f3phoenix.com/locations?x=1` |
| `https://www.f3phoenix.com/locations?x=1` | 301 to `https://www.f3phoenix.com/workouts?x=1` |
| `https://www.f3phoenix.com/robots.txt` | `Allow: /`, sitemap `https://www.f3phoenix.com/sitemap.xml` |
| `https://f3phoenix.com/robots.txt` | 301 to `https://www.f3phoenix.com/robots.txt` |
| `https://www.f3phoenix.com/sitemap.xml` | XML, locations on `https://www.f3phoenix.com` |
| `https://www.f3phoenix.com/assets/favicon.png` | 200 `image/png` |
| `https://f3-phoenix-region-preview.vercel.app/` | Still 200 and `noindex` |

Apex paths other than files under `/assets/` redirect in the Worker. Files that exist under `/assets/` are served by Workers static assets on either host, without invoking the Worker, so photos do not count against the daily request quota. Pages link to those files with root-relative URLs, and the browser loads them from www after the HTML redirect.

## Rollback

1. In the Worker, remove the custom domains for `www.f3phoenix.com` and `f3phoenix.com`. That deletes the proxied records Cloudflare created. If a record remains, delete the proxied apex and www records in DNS. Do not delete the TXT record.
2. Add the original records back, both DNS only (not proxied):
   - A `f3phoenix.com` → `52.203.217.224`
   - CNAME `www.f3phoenix.com` → `ghs.googlehosted.com`
3. Wait for DNS, then open `https://www.f3phoenix.com/`. It should be the Google Site again.

Leaving the Worker deployed does not serve the domain once those records point at Google. You can delete the Worker later.

## GitHub Actions instead of Workers Builds

`.github/workflows/deploy-cloudflare.yml` deploys on push to `main`, and from the Actions tab with "Run workflow". The deploy job is skipped unless both repository secrets are set:

| Secret | Value |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | API token. Do not commit it. |
| `CLOUDFLARE_ACCOUNT_ID` | `96a1fadc8cb8e93828603c3f6fe5fe7c` |

Create the token for this account and the `f3phoenix.com` zone with:

- Account / Workers Scripts / Edit
- Account / Account Settings / Read
- Zone / Workers Routes / Edit
- Zone / DNS / Edit

A short gate job still runs when the secrets are absent, prints that it is skipping, and does not deploy. A missing secret is an empty string, which GitHub does not allow a job-level `if` to read directly.

The same DNS rule applies: the first real deploy cannot attach the custom domains until the A and CNAME records are gone.

## Local commands

```sh
npm ci
npm run cf:dry-run
npm run cf:dev
```

`cf:dev` builds, then starts Wrangler on port 8787. `deploy:cf` builds, validates, and deploys. Do not run it until the token and the DNS window are ready.

## F3 Nation Client header

Public reads of `https://api.f3nation.com/v1/` require a `Client` header and no API key. The API docs say the value identifies the application (`gloom-scheduler`, a site URL, and similar). It is not an allowlist. Requests with `f3phoenix-web`, `f3phoenix-region-preview`, and an unregistered name all returned the same public Phoenix org record.

Production sends `f3phoenix-web`. The Vercel preview keeps `f3phoenix-region-preview` unless someone sets `F3_API_CLIENT` there.

## Workers Free limits to check before cutover

The zone plan does not set the Workers plan. A new Worker lands on Workers Free:

- 10 ms CPU per request. A local `JSON.parse` of `map/location/events-and-locations` (about 1.6 MB, 3,868 rows) took about 12 ms before the page built any HTML. Cold isolates that render the homepage, a region, the workout finder, or the sitemap can exceed 10 ms and return error 1102. Warm isolates reuse the five-minute in-memory cache and are cheaper. Confirm this on `workers.dev` before deleting DNS. If 1102 appears, enable Workers Paid before cutover. Paid CPU time defaults to 30 seconds.
- 100,000 Worker requests per day. Static asset hits are not included while the Worker does not run first. HTML, robots, and the sitemap are included.
- 50 subrequests per request. The pages that call the API stay under that for the current region list.
- Static assets: 178 files, about 33 MB, largest file under 1 MB. Free allows 20,000 files and 25 MiB each.

`run_worker_first` is off on purpose. Turning it on would make every photo count as a Worker request, and over the daily limit those photos would return 429 instead of the image.
