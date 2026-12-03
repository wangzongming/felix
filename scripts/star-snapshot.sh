#!/usr/bin/env bash
set -euo pipefail
export GH_TOKEN="${GH_TOKEN:-}"
if [[ -z "${GH_TOKEN}" && -f /root/.git-credentials ]]; then
  GH_TOKEN=$(python3 - <<'PY'
from pathlib import Path
import re
raw=Path("/root/.git-credentials").read_text()
for line in raw.splitlines():
    m=re.search(r"https://([^:@]+):([^@]+)@github\.com", line)
    if m:
        print(m.group(2)); break
PY
)
  export GH_TOKEN
fi
OUT_DIR="${HOME}/.felix-growth"
mkdir -p "$OUT_DIR"
TS=$(date -u +%Y-%m-%dT%H:%M:%SZ)
DAY=$(date +%F)
bash "$HOME/.agents/skills/github-stars/github-stars.sh" wangzongming/felix --tz Asia/Shanghai --days 30 \
  | tee "$OUT_DIR/latest.txt"
STARS=$(curl -sS -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" \
  https://api.github.com/repos/wangzongming/felix | python3 -c 'import sys,json;print(json.load(sys.stdin)["stargazers_count"])')
echo "$DAY,$TS,$STARS" >> "$OUT_DIR/stars.csv"
echo "snapshot stars=$STARS -> $OUT_DIR/stars.csv"
