#!/usr/bin/env bash
# asdf-recover.sh — Recover from "command not found" by installing via asdf.
#
# Usage: asdf-recover.sh <allowlist-file> <command-name> [<search-dir>]
#   <allowlist-file>  Path to allowed-plugins.md
#   <command-name>    The command that was not found (e.g. "node", "java")
#   <search-dir>      Directory to start searching for .tool-versions (defaults to PWD)
#
# Output (stdout):
#   JSON object with recovery result.
#
# Exit codes:
#   0 — recovered successfully
#   1 — recovery failed
#
# Dependencies:
#   ../asdf-version-install/scripts/asdf-version-install.sh
#     (which transitively calls asdf-check-allowlist.sh, asdf-plugin-add.sh, asdf-version-set.sh)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS_DIR="$SCRIPT_DIR/../.."
VERSION_INSTALL_SCRIPT="$SKILLS_DIR/asdf-version-install/scripts/asdf-version-install.sh"

ALLOWLIST_FILE="${1:?Usage: asdf-recover.sh <allowlist-file> <command-name> [<search-dir>]}"
COMMAND_NAME="${2:?Usage: asdf-recover.sh <allowlist-file> <command-name> [<search-dir>]}"
SEARCH_DIR="${3:-$(pwd)}"

# Step 1: Tool name mapping
resolve_plugin_name() {
  case "$1" in
    node | npm | npx) echo "ivm-node" ;;
    python3 | pip | pip3) echo "ivm-python" ;;
    go) echo "ivm-golang" ;;
    java | javac) echo "ivm-java" ;;
    mvn) echo "ivm-maven" ;;
    cargo | rustc) echo "ivm-rust" ;;
    gem | bundle | irb) echo "ivm-ruby" ;;
    *) echo "$1" ;;
  esac
}

PLUGIN_NAME=$(resolve_plugin_name "$COMMAND_NAME")

# Step 2: Resolve version from .tool-versions walking up from search_dir
VERSION=""
PIN_DIR=""
search="$SEARCH_DIR"

while [ "$search" != "/" ]; do
  if [ -f "$search/.tool-versions" ]; then
    ver=$(grep "^${PLUGIN_NAME} " "$search/.tool-versions" 2>/dev/null | awk '{print $2}' || true)
    if [ -n "$ver" ]; then
      VERSION="$ver"
      PIN_DIR="$search"
      break
    fi
  fi
  search=$(dirname "$search")
done

# Fallback to asdf current
if [ -z "$VERSION" ]; then
  VERSION=$(asdf current "$PLUGIN_NAME" 2>/dev/null | awk '{print $2}' || true)
fi

# If still no version, report error
if [ -z "$VERSION" ]; then
  jq -n --arg plugin "$PLUGIN_NAME" --arg command "$COMMAND_NAME" --arg search_dir "$SEARCH_DIR" \
    '{status: "error", reason: "no_version", plugin: $plugin, command: $command, message: "No version found for \($plugin) (command: \($command)). No .tool-versions entry found walking up from \($search_dir) and no asdf current version set."}'
  exit 1
fi

# Step 3 & 4: Install (plugin-add + allowlist check happen inside the install script)
if [ -n "$PIN_DIR" ]; then
  install_result=$(bash "$VERSION_INSTALL_SCRIPT" "$ALLOWLIST_FILE" "$PLUGIN_NAME" "$VERSION" "$PIN_DIR") || {
    echo "$install_result"
    exit 1
  }
else
  install_result=$(bash "$VERSION_INSTALL_SCRIPT" "$ALLOWLIST_FILE" "$PLUGIN_NAME" "$VERSION") || {
    echo "$install_result"
    exit 1
  }
fi

jq -n --arg plugin "$PLUGIN_NAME" --arg version "$VERSION" --arg command "$COMMAND_NAME" \
  '{status: "ok", action: "recovered", plugin: $plugin, version: $version, command: $command}'
