#!/bin/zsh -l
set -eu
cd "${0:A:h}"
if ! curl -fsS --max-time 2 http://127.0.0.1:4178/api/instructor >/dev/null 2>&1; then
  if [[ ! -d node_modules ]]; then npm ci; fi
  npm run build
  node --experimental-strip-types server.mjs &
  server_pid=$!
  trap 'kill "$server_pid" 2>/dev/null || true' EXIT
  for i in {1..60}; do
    if curl -fsS http://127.0.0.1:4178/api/state >/dev/null 2>&1; then break; fi
    sleep 0.2
  done
  kill -0 "$server_pid" || exit 1
  open http://127.0.0.1:4178/
  wait "$server_pid"
else
  open http://127.0.0.1:4178/
fi
