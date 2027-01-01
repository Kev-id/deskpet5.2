#!/usr/bin/env bash
# 打包：macOS (arm64)、Windows (x64)、Linux (x64)。用法：./scripts/pack.sh [mac|win|linux|all]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
node "$ROOT/scripts/pack.mjs" "${1:-all}"
