#!/usr/bin/env bash
# Pre-publish check: type-check, script syntax, and builds on several dates (this season,
# next season's first day, and a year beyond the listed seasons), scanning every page for
# text that would look broken. Exits non-zero on any problem. Run: bash tools/check.sh
set -uo pipefail
cd "$(dirname "$0")/.."
fail=0
npx tsc --noEmit || { echo "FAIL: TypeScript errors"; fail=1; }
node --check public/main.js || { echo "FAIL: public/main.js has a syntax error"; fail=1; }
python3 tools/poster_events.py --help >/dev/null 2>&1; true
for day in "" 2027-08-02 2028-08-02 2030-08-02; do
  label=${day:-today}
  out=$(SITE_TODAY=$day pnpm -s build 2>&1) || { echo "FAIL: build on $label"; echo "$out"; fail=1; continue; }
  echo "== $label: $(echo "$out" | grep -E '^season' )"
  echo "$out" | grep -E '^warning' | sed 's/^/   /'
  bad=$(grep -l -E 'undefined|NaN|\[object Object\]|Hosted by  |Hosted by ,| in ,| at ,|null</|>null<' dist/*.html || true)
  [ -n "$bad" ] && { echo "FAIL: broken-looking text on $label in: $bad"; grep -o -E '.{40}(undefined|NaN|\[object Object\]|Hosted by  |Hosted by ,| in ,| at ,|>null<).{40}' dist/*.html | head; fail=1; }
done
pnpm -s build >/dev/null 2>&1   # leave dist/ built for today
[ $fail = 0 ] && echo "ALL CHECKS PASSED" || echo "CHECKS FAILED"
exit $fail
