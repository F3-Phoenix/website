# Deploy f3phoenix.com on Cloudflare Workers

[https://www.f3phoenix.com/](https://www.f3phoenix.com/) is live on the Cloudflare Worker `f3phoenix-web` (account `96a1fadc8cb8e93828603c3f6fe5fe7c`, zone `f3phoenix.com`, Free Website plan). You usually do not need to deploy by hand: Cloudflare Workers Builds publishes `main` automatically after a merge.

The old Vercel preview at `https://f3-phoenix-region-preview.vercel.app/` is retired and redirects (308) to the live site.

No API token belongs in Git. `F3_API_CLIENT` is an application name, not a credential.

If you are making an ordinary content change, use the [README](../README.md) for local preview and pull-request steps. This page is the production deploy reference.

## Workers Builds settings

In the Cloudflare dashboard: Workers & Pages → `f3phoenix-web` → Settings → Builds. The connected repository is `F3-Phoenix/website`. The Worker name must stay `f3phoenix-web`, matching `wrangler.jsonc`.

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

Do not also enter `F3_API_CLIENT` as a Workers Builds secret. A later deploy replaces dashboard variables with the file.

Workers Builds runs `npx wrangler preview` on branches other than `main`. That command requires the `previews` block. `preview_urls` is false, so those previews are not given a workers.dev address.

`wrangler.jsonc` already sets Workers Logs and traces. Logs are sampled at 100% and traces at 1%.

## Production domains

`npx wrangler deploy` uploads the Worker, the files in `dist/public`, and the plain variable `F3_API_CLIENT`. Custom domains for `www.f3phoenix.com` and `f3phoenix.com` are attached to the Worker.

Cloudflare manages the proxied DNS records for those custom domains. Keep the Google site-verification TXT record on the apex. There are no MX records. Mail for the site is Gmail (`f3phoenixaz@gmail.com`), not this domain.

In the zone, SSL/TLS → Edge Certificates → Always Use HTTPS should stay on. The apex redirect already sends `https`. Legacy redirects keep the protocol of the request the Worker sees, which is `https` once Cloudflare terminates TLS.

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
| `https://f3-phoenix-region-preview.vercel.app/` | 308 to `https://www.f3phoenix.com/` |

Apex paths other than files under `/assets/` redirect in the Worker. Files that exist under `/assets/` are served by Workers static assets on either host, without invoking the Worker, so photos do not count against the daily request quota. Pages link to those files with root-relative URLs, and the browser loads them from www after the HTML redirect.

## Rollback

Use Cloudflare's Worker deployments to roll `f3phoenix-web` back to a previous version. Keep the custom domains attached so `www.f3phoenix.com` and `f3phoenix.com` continue to serve the Worker. Do not delete the TXT record.

## Local commands

```sh
npm install
npm run cf:dev
npm run build
npm run validate
npm run cf:dry-run
```

`cf:dev` builds, then starts Wrangler on port 8787. `deploy:cf` builds, validates, and deploys. Prefer Workers Builds for production deploys from `main`.

## F3 Nation Client header

Public reads of `https://api.f3nation.com/v1/` require a `Client` header and no API key. The API docs say the value identifies the application (`gloom-scheduler`, a site URL, and similar). It is not an allowlist. Requests with `f3phoenix-web`, `f3phoenix-region-preview`, and an unregistered name all returned the same public Phoenix org record.

Production sends `f3phoenix-web`. If `F3_API_CLIENT` is unset, the Worker uses that same name.

## Workers limits

The zone plan does not set the Workers plan:

- CPU time per request. A local `JSON.parse` of `map/location/events-and-locations` (about 1.6 MB, 3,868 rows) took about 12 ms before the page built any HTML. Cold isolates that render the homepage, a region, the workout finder, or the sitemap can exceed the Workers Free 10 ms CPU limit and return error 1102. Warm isolates reuse the five-minute in-memory cache and are cheaper. If 1102 appears, the account needs Workers Paid. Paid CPU time defaults to 30 seconds. Workers Paid is separate from the Free Website plan on the zone.
- 100,000 Worker requests per day on Workers Free. Static asset hits are not included while the Worker does not run first. HTML, robots, and the sitemap are included.
- 50 subrequests per request. The pages that call the API stay under that for the current region list.
- Static assets: 178 files, about 33 MB, largest file under 1 MB. Free allows 20,000 files and 25 MiB each.

`run_worker_first` is off on purpose. Turning it on would make every photo count as a Worker request, and over the daily limit those photos would return 429 instead of the image.
