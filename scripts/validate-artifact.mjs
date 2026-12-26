import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const workerPath = resolve(projectRoot, "worker/index.js");
const wranglerPath = resolve(projectRoot, "wrangler.jsonc");
const assetsDir = resolve(projectRoot, "dist/public/assets");

await access(assetsDir);

const wranglerConfig = await readFile(wranglerPath, "utf8");
assert.match(
  wranglerConfig,
  /"name":\s*"f3phoenix-web"/,
  "wrangler.jsonc must keep the production Worker name f3phoenix-web",
);
assert.match(
  wranglerConfig,
  /"directory":\s*"\.\/dist\/public"/,
  "wrangler.jsonc must serve static assets from dist/public",
);
assert.match(
  wranglerConfig,
  /"main":\s*"worker\/index\.js"/,
  "wrangler.jsonc must use worker/index.js as the Worker entry point",
);

const workerModule = await import(pathToFileURL(workerPath).href);
assert.equal(
  typeof workerModule.default?.fetch,
  "function",
  `${pathToFileURL(workerPath)} must export default.fetch`,
);

console.log("Worker entry point, Wrangler config, and built assets look valid");
