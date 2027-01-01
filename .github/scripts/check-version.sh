#!/usr/bin/env bash
# Prints what is left to release for the version in package.json:
#   version=4.5.0    on_npm=true|false    on_github=true|false
#   commit=<commit the GitHub release should point to>
set -euo pipefail

version=$(node -p "require('./package.json').version")
published=$(npm view tambola versions --json)

on_npm=false
commit=$(git rev-parse HEAD)
if node -e 'process.exit([].concat(JSON.parse(process.argv[1])).includes(process.argv[2]) ? 0 : 1)' "$published" "$version"; then
  on_npm=true
  commit=$(npm view "tambola@$version" gitHead)
fi

releases=$(gh release list --repo geek4teck/tambola --limit 1000 --json tagName --jq '.[].tagName')
on_github=false
if grep -qxF "v$version" <<< "$releases"; then
  on_github=true
fi

echo "version=$version"
echo "on_npm=$on_npm"
echo "on_github=$on_github"
echo "commit=$commit"
