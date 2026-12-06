#!/bin/sh
set -eu

root=$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd)
cd "$root"
if [ "$#" -eq 0 ]; then
  echo "Usage: $0 /path [/another-path ...]" >&2
  exit 2
fi
payload=$(python3 - "$@" <<'PY'
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit

host = 'www.mrxplorer.com'
key_file, = (p for p in Path('.').glob('*.txt') if re.fullmatch(r'[0-9a-f]{32}', p.stem))
key = key_file.read_text().strip()
if key != key_file.stem:
    raise SystemExit('IndexNow key and filename differ')
urls = []
for path in sys.argv[1:]:
    if not path.startswith('/') or path.startswith('//') or urlsplit(path).fragment:
        raise SystemExit(f'Expected a site-relative URL without a fragment: {path}')
    urls.append(f'https://{host}{path}')
print(json.dumps({'host': host, 'key': key, 'keyLocation': f'https://{host}/{key_file.name}', 'urlList': urls}))
PY
)
curl --fail-with-body --silent --show-error --max-time 30 \
  --write-out '\nIndexNow HTTP %{http_code}\n' \
  --header 'Content-Type: application/json; charset=utf-8' \
  --data "$payload" https://api.indexnow.org/indexnow
