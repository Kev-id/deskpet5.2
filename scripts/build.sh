#!/usr/bin/env bash
# 从 src/ 生成 app/，并对所有生成的 JS 做语法检查
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
node "$ROOT/scripts/build.mjs"
