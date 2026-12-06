#!/usr/bin/env bash
set -euo pipefail

project_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
dist_root="$project_root/dist"

rm -rf "$dist_root"
mkdir -p "$dist_root/server" "$dist_root/.openai" "$dist_root/public"
cp "$project_root/worker/"*.js "$dist_root/server/"
cp "$project_root/.openai/hosting.json" "$dist_root/.openai/hosting.json"
# URL /assets/* maps to dist/public/assets/* for Workers static assets.
# The legacy dist/server copy stays in place for npm run validate.
cp -R "$project_root/assets" "$dist_root/public/assets"

echo "Built $dist_root"
