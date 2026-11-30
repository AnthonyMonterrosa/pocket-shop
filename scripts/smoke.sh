#!/usr/bin/env bash
# Smoke test against a NEW or disposable Compose deployment; POST creates a real contact record.
set -euo pipefail
BASE_URL="${1:-https://localhost}"
CURL=(curl --silent --show-error --fail --insecure)
printf 'Checking home page...\n'
"${CURL[@]}" "$BASE_URL/" | grep -q 'POCKET SHOP'
printf 'Checking contact page...\n'
"${CURL[@]}" "$BASE_URL/contact/" | grep -q 'Contact'
printf 'Checking API...\n'
"${CURL[@]}" "$BASE_URL/api/health" | grep -q 'healthy'
printf 'Submitting a smoke-test inquiry...\n'
status="$(curl --silent --show-error --insecure --output /tmp/pocket-shop-smoke-response --write-out '%{http_code}' \
  -F 'name=Deployment Smoke Test' -F 'preferredContact=email' \
  -F 'email=smoke-test@example.invalid' -F 'message=Automated deployment smoke test. No follow-up needed.' \
  "$BASE_URL/api/contact")"
case "$status" in
  200|201|202|204) echo "Contact API accepted request (HTTP $status)." ;;
  *) echo "Contact API failed (HTTP $status)"; cat /tmp/pocket-shop-smoke-response; exit 1 ;;
esac
printf 'Smoke test passed. Remember to delete the test contact record if necessary.\n'
