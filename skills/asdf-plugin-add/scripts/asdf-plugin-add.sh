#!/usr/bin/env bash
# asdf-plugin-add.sh — Add an asdf plugin after allow-list validation.
#
# Usage: asdf-plugin-add.sh <allowlist-file> <plugin-name>
#
# Output (stdout):
#   JSON object with result.
#
# Exit codes:
#   0 — plugin added or already present
#   1 — rejected or error
#
# Dependencies:
#   ../asdf-allowlist/scripts/asdf-check-allowlist.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ALLOWLIST_SCRIPT="$SCRIPT_DIR/../../asdf-allowlist/scripts/asdf-check-allowlist.sh"
ALLOWLIST_FILE="${1:?Usage: asdf-plugin-add.sh <allowlist-file> <plugin-name>}"
PLUGIN_NAME="${2:?Usage: asdf-plugin-add.sh <allowlist-file> <plugin-name>}"

# Step 1: Check allowlist
result=$(bash "$ALLOWLIST_SCRIPT" "$ALLOWLIST_FILE" "$PLUGIN_NAME") || {
  echo "$result"
  exit 1
}

REPO_URL=$(echo "$result" | jq -r '.repo_url')

# Step 2: Check if already added
if asdf plugin list 2>/dev/null | grep -qw "$PLUGIN_NAME"; then
  jq -n --arg plugin "$PLUGIN_NAME" \
    '{status: "ok", action: "already_added", plugin: $plugin}'
  exit 0
fi

# Step 3: Add the plugin
if asdf plugin add "$PLUGIN_NAME" "$REPO_URL" 2>/dev/null; then
  # Verify
  if asdf plugin list 2>/dev/null | grep -qw "$PLUGIN_NAME"; then
    jq -n --arg plugin "$PLUGIN_NAME" --arg repo_url "$REPO_URL" \
      '{status: "ok", action: "added", plugin: $plugin, repo_url: $repo_url}'
    exit 0
  else
    jq -n --arg plugin "$PLUGIN_NAME" \
      '{status: "error", message: "Plugin \"\($plugin)\" was not found after add command."}'
    exit 1
  fi
else
  jq -n --arg plugin "$PLUGIN_NAME" \
    '{status: "error", message: "Failed to add plugin \"\($plugin)\"."}'
  exit 1
fi
