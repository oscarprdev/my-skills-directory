#!/usr/bin/env sh
# Flags common README gaps. Usage: check-readme.sh README.md
set -eu

file="${1:-README.md}"
status=0

if [ ! -f "$file" ]; then
  echo "missing: $file"
  exit 1
fi

for section in "Quick start" "Configuration"; do
  if ! grep -qi "^## $section" "$file"; then
    echo "missing section: $section"
    status=1
  fi
done

if grep -q "TODO" "$file"; then
  echo "contains TODO markers"
  status=1
fi

[ "$status" -eq 0 ] && echo "ok: $file"
exit "$status"
