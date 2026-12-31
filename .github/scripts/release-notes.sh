#!/usr/bin/env bash
# Prints the part of CHANGELOG.md that belongs to one version.
# Usage: release-notes.sh 4.5.0
set -euo pipefail

notes=$(awk -v heading="## [$1]" '
  index($0, "## ") == 1 || index($0, "[Unreleased]:") == 1 { printing = index($0, heading) == 1; next }
  printing
' CHANGELOG.md)

if [ -z "${notes//[[:space:]]/}" ]; then
  echo "CHANGELOG.md has no text for version $1" >&2
  exit 1
fi

echo "$notes"
