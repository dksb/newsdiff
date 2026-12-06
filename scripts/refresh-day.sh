#!/bin/sh
# Cron helper: ask the running NewsDiff server to merge-refresh if due.
# Safe no-op when Vite is not listening.
curl -fsS "http://127.0.0.1:5173/api/day?job=1" >/dev/null 2>&1 || true
