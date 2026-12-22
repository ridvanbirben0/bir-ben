#!/usr/bin/env bash
# Tüm uçtan uca testleri çalıştırır. Gerekli: pip install playwright && playwright install chromium
cd "$(dirname "$0")/e2e" || exit 1
fail=0
for f in e2e*.py; do
  out=$(timeout 180 python3 "$f" 2>&1)
  if echo "$out" | grep -qE "Traceback|ERR \[['\"]"; then echo "✗ $f"; echo "$out" | tail -5; fail=1; else echo "✓ $f"; fi
done
exit $fail
