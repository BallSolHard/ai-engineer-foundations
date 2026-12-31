#!/usr/bin/env bash
# npm run aws:send uses this.
# It puts Phoenix into one file, called phoenix.tgz, so that you can send it to a server.
# Your database stays here. So do the tests, and anything that npm installed.
set -euo pipefail
cd "$(dirname "$0")/.."
tar --exclude=node_modules --exclude='*.db*' --exclude=tests --exclude=Dockerfile -czf phoenix.tgz -C phoenix .
echo "✅ phoenix.tgz is ready ($(du -h phoenix.tgz | cut -f1 | tr -d ' '))"
