#!/usr/bin/env bash
# asdf-version-set.sh — Pin an asdf tool version after allow-list validation.
#
# Usage: asdf-version-set.sh <allowlist-file> <plugin-name> <version> [<pin-dir>]
#   <allowlist-file>  Path to allowed-plugins.md
#   <plugin-name>     asdf plugin name (e.g. ivm-node)
#   <version>         Version to pin (e.g. 20.11.0)
#   <pin-dir>         Optional directory to pin in (writes .tool-versions there)
#
# Output (stdout):
#   JSON object with result.
#
# Exit codes:
#   0 — version pinned
#   1 — rejected or error
#
# Dependencies:
#   ../asdf-allowlist/scripts/asdf-check-allowlist.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ALLOWLIST_SCRIPT="$SCRIPT_DIR/../../asdf-allowlist/scripts/asdf-check-allowlist.sh"

ALLOWLIST_FILE="${1:?Usage: asdf-version-set.sh <allowlist-file> <plugin-name> <version> [<pin-dir>]}"
PLUGIN_NAME="${2:?Usage: asdf-version-set.sh <allowlist-file> <plugin-name> <version> [<pin-dir>]}"
VERSION="${3:?Usage: asdf-version-set.sh <allowlist-file> <plugin-name> <version> [<pin-dir>]}"
PIN_DIR="${4:-}"

# Step 1: Check allowlist
allowlist_result=$(bash "$ALLOWLIST_SCRIPT" "$ALLOWLIST_FILE" "$PLUGIN_NAME" "$VERSION") || {
  echo "$allowlist_result"
  exit 1
}

# Step 2: Determine scope and pin
scope=""
pin_path=""

if [ -n "$PIN_DIR" ]; then
  # Explicit pin directory
  cd "$PIN_DIR"
  asdf set "$PLUGIN_NAME" "$VERSION"
  scope="local"
  pin_path="$PIN_DIR/.tool-versions"
elif [ -f ".tool-versions" ] || git rev-parse --is-inside-work-tree &>/dev/null; then
  # Local scope — CWD is a project
  asdf set "$PLUGIN_NAME" "$VERSION"
  scope="local"
  pin_path="$(pwd)/.tool-versions"
else
  # Global scope — no project context
  asdf set --home "$PLUGIN_NAME" "$VERSION"
  scope="global"
  pin_path="$HOME/.tool-versions"
fi

# Step 3: Verify
current=$(asdf current "$PLUGIN_NAME" 2>/dev/null || echo "verification failed")

jq -n --arg plugin "$PLUGIN_NAME" --arg version "$VERSION" \
  --arg scope "$scope" --arg pin_path "$pin_path" --arg current "$current" \
  '{status: "ok", action: "pinned", plugin: $plugin, version: $version, scope: $scope, pin_path: $pin_path, current: $current}'
