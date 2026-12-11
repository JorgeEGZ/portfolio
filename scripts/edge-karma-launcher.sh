#!/usr/bin/env bash
# WSL bridge for Karma's disposable profile only. Reject all other launch shapes.
set -euo pipefail
profile=''
url=''
args=()
for arg in "$@"; do
  case "$arg" in
    --user-data-dir=*)
      [[ -z "$profile" ]] || { echo 'Duplicate isolated profile' >&2; exit 2; }
      profile=${arg#*=} ;;
    --remote-debugging-port=*)
      [[ ${arg#*=} == 0 ]] || { echo 'Invalid debug port' >&2; exit 2; }
      args+=("$arg") ;;
    --enable-automation|--no-default-browser-check|--no-first-run|--disable-default-apps|--disable-popup-blocking|--disable-translate|--disable-background-timer-throttling|--disable-renderer-backgrounding|--disable-device-discovery-notifications|--headless|--disable-gpu|--disable-dev-shm-usage)
      args+=("$arg") ;;
    http://*)
      [[ -z "$url" && "$arg" =~ ^http://(localhost|127\.0\.0\.1):[0-9]{1,5}/(\?id=[A-Za-z0-9_-]+)?$ ]] || { echo 'Only local Karma URLs are allowed' >&2; exit 2; }
      url=$arg ;;
    *) echo 'Unapproved Edge argument or external URL' >&2; exit 2 ;;
  esac
done
# Karma creates its leaf under os.tmpdir(), which may itself be nested in /tmp.
runtime_tmp=$(realpath -e -- "${TMPDIR:-/tmp}") || { echo 'Explicit isolated temporary Karma profile required' >&2; exit 2; }
[[ "$runtime_tmp" == /tmp || "$runtime_tmp" == /tmp/* || "$runtime_tmp" == /var/tmp || "$runtime_tmp" == /var/tmp/* ]] || { echo 'Explicit isolated temporary Karma profile required' >&2; exit 2; }
leaf=${profile##*/}
[[ "$leaf" =~ ^karma-[A-Za-z0-9_-]+$ && "$profile" == "$runtime_tmp/$leaf" && -d "$profile" && ! -L "$profile" && -O "$profile" ]] || { echo 'Explicit isolated temporary Karma profile required' >&2; exit 2; }
created=$(stat -c %Y -- "$profile")
now=$(date +%s)
(( created <= now && now - created <= 300 )) || { echo 'Explicit isolated fresh Karma profile required' >&2; exit 2; }
shopt -s nullglob dotglob
entries=("$profile"/*)
(( ${#entries[@]} == 0 )) || { echo 'Explicit isolated empty Karma profile required' >&2; exit 2; }
[[ -n "$url" ]] || { echo 'Local Karma URL required' >&2; exit 2; }
windows_profile=$(wslpath -w "$profile")
exec node "$(dirname -- "${BASH_SOURCE[0]}")/edge-karma-process.mjs" "$profile" "$windows_profile" "${args[@]}" "$url"
