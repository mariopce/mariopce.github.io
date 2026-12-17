#!/usr/bin/env bash
# Uploads the committed site (HEAD) to OVH web hosting.
# Usage: scripts/deploy-ovh.sh [--ftp]
#   default  SFTP (port 22, built into macOS)
#   --ftp    FTP over TLS via lftp, for OVH plans without SFTP (brew install lftp)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$ROOT/.deploy.env" ] && . "$ROOT/.deploy.env"

: "${OVH_HOST:?Set OVH_HOST in .deploy.env (see .deploy.env.example)}"
: "${OVH_USER:?Set OVH_USER in .deploy.env (see .deploy.env.example)}"
OVH_DIR="${OVH_DIR:-www}"
MODE="${1:-sftp}"

if [ -n "$(git -C "$ROOT" status --porcelain -- index.html assets codelabs)" ]; then
  echo "Warning: uncommitted changes are NOT uploaded — only the last commit is." >&2
fi

BUILD="$(mktemp -d)"
trap 'rm -rf "$BUILD"' EXIT
git -C "$ROOT" archive HEAD index.html assets codelabs | tar -x -C "$BUILD"
echo "Uploading $(find "$BUILD" -type f | wc -l | tr -d ' ') files to $OVH_USER@$OVH_HOST:$OVH_DIR"

case "$MODE" in
  sftp)
    BATCH="$BUILD/.batch"
    cat > "$BATCH" <<EOF
lcd $BUILD
-mkdir $OVH_DIR/assets
-mkdir $OVH_DIR/codelabs
-mkdir $OVH_DIR/codelabs/tomtom-android-sdk
put index.html $OVH_DIR/index.html
put -r assets/* $OVH_DIR/assets/
put -r codelabs/tomtom-android-sdk/* $OVH_DIR/codelabs/tomtom-android-sdk/
ls -la $OVH_DIR
EOF
    sftp -o BatchMode=no -o PubkeyAuthentication=no -b "$BATCH" "$OVH_USER@$OVH_HOST"
    ;;
  --ftp)
    command -v lftp >/dev/null || { echo "lftp not found: brew install lftp" >&2; exit 1; }
    lftp -u "$OVH_USER" -e "set ftp:ssl-force true; set ssl:verify-certificate yes; mirror -R --parallel=8 --verbose $BUILD/ $OVH_DIR/; bye" "$OVH_HOST"
    ;;
  *)
    echo "Unknown option: $MODE (use --ftp or nothing)" >&2
    exit 1
    ;;
esac

echo "Done. Check https://saramak.pl"
