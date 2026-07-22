#!/usr/bin/env bash
# asdf-version-install.sh — Install an asdf tool version after allow-list validation.
#
# Usage: asdf-version-install.sh <allowlist-file> <plugin-name> <version> [<pin-dir>]
#   <allowlist-file>  Path to allowed-plugins.md
#   <plugin-name>     asdf plugin name (e.g. ivm-node)
#   <version>         Version to install (e.g. 20.11.0)
#   <pin-dir>         Optional directory for pinning the version
#
# Output (stdout):
#   JSON object with result.
#
# Exit codes:
#   0 — installed and pinned
#   1 — rejected or error
#
# Dependencies:
#   ../asdf-allowlist/scripts/asdf-check-allowlist.sh
#   ../asdf-plugin-add/scripts/asdf-plugin-add.sh
#   ../asdf-version-set/scripts/asdf-version-set.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS_DIR="$SCRIPT_DIR/../.."
ALLOWLIST_SCRIPT="$SKILLS_DIR/asdf-allowlist/scripts/asdf-check-allowlist.sh"
PLUGIN_ADD_SCRIPT="$SKILLS_DIR/asdf-plugin-add/scripts/asdf-plugin-add.sh"
VERSION_SET_SCRIPT="$SKILLS_DIR/asdf-version-set/scripts/asdf-version-set.sh"

ALLOWLIST_FILE="${1:?Usage: asdf-version-install.sh <allowlist-file> <plugin-name> <version> [<pin-dir>]}"
PLUGIN_NAME="${2:?Usage: asdf-version-install.sh <allowlist-file> <plugin-name> <version> [<pin-dir>]}"
VERSION="${3:?Usage: asdf-version-install.sh <allowlist-file> <plugin-name> <version> [<pin-dir>]}"
PIN_DIR="${4:-}"

# Step 1: Check allowlist (plugin + version)
allowlist_result=$(bash "$ALLOWLIST_SCRIPT" "$ALLOWLIST_FILE" "$PLUGIN_NAME" "$VERSION") || {
  echo "$allowlist_result"
  exit 1
}

# Step 2: Ensure plugin is added
plugin_result=$(bash "$PLUGIN_ADD_SCRIPT" "$ALLOWLIST_FILE" "$PLUGIN_NAME") || {
  echo "$plugin_result"
  exit 1
}

# Step 3: Install the version
install_output=$(asdf install "$PLUGIN_NAME" "$VERSION" 2>&1) || {
  jq -n --arg plugin "$PLUGIN_NAME" --arg version "$VERSION" --arg output "$install_output" \
    '{status: "error", message: "Failed to install \($plugin) \($version). Output: \($output)"}'
  exit 1
}

# Step 4: Pin the version
if [ -n "$PIN_DIR" ]; then
  pin_result=$(bash "$VERSION_SET_SCRIPT" "$ALLOWLIST_FILE" "$PLUGIN_NAME" "$VERSION" "$PIN_DIR") || {
    echo "$pin_result"
    exit 1
  }
else
  pin_result=$(bash "$VERSION_SET_SCRIPT" "$ALLOWLIST_FILE" "$PLUGIN_NAME" "$VERSION") || {
    echo "$pin_result"
    exit 1
  }
fi

jq -n --arg plugin "$PLUGIN_NAME" --arg version "$VERSION" \
  '{status: "ok", action: "installed_and_pinned", plugin: $plugin, version: $version}'
