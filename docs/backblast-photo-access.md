# F3 Nation backblast photo access

Live read-only test: December 5, 2026. Initial scope: Phoenix region 42465 and Vanguard region 42466. A subsequent read-only public-event photo review also covered Crown Valley for its requested region and Offroad banners. Public-event attachments were accessible without Crown Valley administrator rights; no records were changed.

The regional API key authenticated successfully. Between September 5 and December 5, Phoenix returned 403 event instances and 217 public-event photo attachments; Vanguard returned 134 instances and 92 attachments. Attachment counts are not counts of unique or approved photographs.

62 recent attachment URLs were checked and all returned HTTP 200. JPEG and PNG images were downloaded for review; HEIC sources required conversion before browser display. Private events were excluded from the selection process.

## Supported interface

Use `Authorization: Bearer <key>` and `Client: f3phoenix-region-preview` on server-side requests only. Never put the key in browser JavaScript, a URL, repository files, or logs.

`GET /v1/event-instance` supports `regionOrgId`, `aoOrgId`, `startDate`, `startDateTo`, `pageIndex`, and `pageSize`. Authenticated results expose attachment URLs in `meta.files`. Anonymous results omit metadata. The protected detail endpoint is `/v1/event-instance/id/{id}`; the API source also defines `backblastRich` image blocks.

The live website uses curated, optimized local photo assets, not an unreviewed rotating feed. `photo-manifest.json` records the selected API URLs and event IDs. No API credential is included in the deployed source.

Saving the key in Vercel's environment settings was denied by the connected account's permissions. That step remains outstanding before any ongoing authenticated server integration. Existing public API data remains unaffected.

Primary implementation sources:

- https://github.com/F3-Nation/f3-nation/blob/main/packages/api/src/router/event-instance.ts
- https://github.com/F3-Nation/f3-nation/blob/main/apps/slackbot/features/backblast.py
- https://github.com/F3-Nation/f3-nation/blob/main/apps/api/src/docs.ts
