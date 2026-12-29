#!/bin/zsh -f
# Finder opens this command in Terminal. Keep the first Terminal open to play.
set -eu
cd -P -- "${0:A:h}"
if [[ ! -x /opt/homebrew/bin/node ]]; then
  print -r -- "Node non è disponibile in /opt/homebrew/bin/node."
  exit 1
fi
exec /opt/homebrew/bin/node ./local.mjs --open "$@"
