#!/usr/bin/env bash
set -euo pipefail

project_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
dist_root="$project_root/dist"

rm -rf "$dist_root"
mkdir -p "$dist_root/public"
# URL /assets/* maps to dist/public/assets/* for Workers static assets.
cp -R "$project_root/assets" "$dist_root/public/assets"

echo "Built $dist_root"
