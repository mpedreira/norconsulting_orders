#!/usr/bin/env bash
# asdf-check-allowlist.sh — Validate an asdf plugin/version against the allow-list.
#
# Usage: asdf-check-allowlist.sh <allowlist-file> <plugin-name> [<version>]
#
# Output (stdout):
#   JSON object with validation result.
#
# Exit codes:
#   0 — approved
#   1 — rejected or error

set -euo pipefail

ALLOWLIST_FILE="${1:?Usage: asdf-check-allowlist.sh <allowlist-file> <plugin-name> [<version>]}"
PLUGIN_NAME="${2:?Usage: asdf-check-allowlist.sh <allowlist-file> <plugin-name> [<version>]}"
VERSION="${3:-}"

if [ ! -f "$ALLOWLIST_FILE" ]; then
  jq -n --arg file "$ALLOWLIST_FILE" \
    '{status: "error", message: "Allowlist file not found: \($file)"}'
  exit 1
fi

# Parse the markdown table for approved plugins
approved=false
repo_url=""
allowed_versions=""

while IFS= read -r line; do
  # Skip lines that don't look like table data rows
  [[ ! "$line" =~ ^\| ]] && continue
  [[ "$line" =~ ^\|[[:space:]]*-+ ]] && continue
  [[ "$line" =~ ^\|[[:space:]]*Plugin ]] && continue

  # Split by pipe and trim whitespace
  plugin_col=$(echo "$line" | awk -F'|' '{print $2}' | xargs)
  url_col=$(echo "$line" | awk -F'|' '{print $3}' | xargs)
  versions_col=$(echo "$line" | awk -F'|' '{print $4}' | xargs)

  [ -z "$plugin_col" ] && continue

  # Handle wildcard patterns (e.g., ivm-*)
  if [[ "$plugin_col" == *"*" ]]; then
    prefix="${plugin_col%\*}"
    if [[ "$PLUGIN_NAME" == "$prefix"* ]]; then
      approved=true
      repo_url="$url_col"
      allowed_versions="$versions_col"
      break
    fi
  elif [ "$plugin_col" = "$PLUGIN_NAME" ]; then
    approved=true
    repo_url="$url_col"
    allowed_versions="$versions_col"
    break
  fi
done <"$ALLOWLIST_FILE"

if [ "$approved" = false ]; then
  jq -n --arg plugin "$PLUGIN_NAME" --arg file "$ALLOWLIST_FILE" \
    '{status: "rejected", reason: "plugin_not_found", message: "Plugin \"\($plugin)\" is not listed in the approved allow-list (\($file)). To add it: verify the plugin exists in https://github.com/inditex/cac-asdftooling, then add a row to allowed-plugins.md via the normal review process."}'
  exit 1
fi

# If no version to check, return plugin approval only
if [ -z "$VERSION" ]; then
  jq -n --arg plugin "$PLUGIN_NAME" --arg repo_url "$repo_url" --arg versions "$allowed_versions" \
    '{status: "approved", plugin: $plugin, repo_url: $repo_url, allowed_versions: $versions}'
  exit 0
fi

# Version validation
if [ "$allowed_versions" = "*" ]; then
  jq -n --arg plugin "$PLUGIN_NAME" --arg repo_url "$repo_url" --arg version "$VERSION" \
    '{status: "approved", plugin: $plugin, repo_url: $repo_url, version: $version, allowed_versions: "*"}'
  exit 0
fi

# Check comma-separated version constraints
IFS=',' read -ra constraints <<<"$allowed_versions"
for constraint in "${constraints[@]}"; do
  constraint=$(echo "$constraint" | xargs)

  if [[ "$constraint" == *"." ]]; then
    # Prefix match: "20." matches "20.11.0" but not "200.0.0"
    if [[ "$VERSION" == "$constraint"* ]]; then
      jq -n --arg plugin "$PLUGIN_NAME" --arg repo_url "$repo_url" \
        --arg version "$VERSION" --arg versions "$allowed_versions" \
        '{status: "approved", plugin: $plugin, repo_url: $repo_url, version: $version, allowed_versions: $versions}'
      exit 0
    fi
  else
    # Exact match
    if [ "$VERSION" = "$constraint" ]; then
      jq -n --arg plugin "$PLUGIN_NAME" --arg repo_url "$repo_url" \
        --arg version "$VERSION" --arg versions "$allowed_versions" \
        '{status: "approved", plugin: $plugin, repo_url: $repo_url, version: $version, allowed_versions: $versions}'
      exit 0
    fi
  fi
done

jq -n --arg plugin "$PLUGIN_NAME" --arg version "$VERSION" --arg versions "$allowed_versions" \
  '{status: "rejected", reason: "version_not_allowed", message: "Version \"\($version)\" does not match the allowed constraints for \"\($plugin)\". Allowed: \($versions)"}'
exit 1
