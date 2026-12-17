#!/usr/bin/env bash
# Uploads the committed site (HEAD) to OVH web hosting.
# Usage: scripts/deploy-ovh.sh [--ftp or --list]
#   default  SFTP (port 22, built into macOS)
#   --ftp    FTP over TLS via lftp, for OVH plans without SFTP (brew install lftp)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$ROOT/.deploy.env" ] && . "$ROOT/.deploy.env"

: "${OVH_HOST:?Set OVH_HOST in .deploy.env (see .deploy.env.example)}"
: "${OVH_USER:?Set OVH_USER in .deploy.env (see .deploy.env.example)}"
OVH_DIR="${OVH_DIR:-www}"
MODE="${1:-sftp}"

if [ -n "$(git -C "$ROOT" status --porcelain -- index.html style.css robot.js motion.js old-page codelabs)" ]; then
  echo "Warning: uncommitted changes are NOT uploaded — only the last commit is." >&2
fi

BUILD="$(mktemp -d)"
trap 'rm -rf "$BUILD"' EXIT
git -C "$ROOT" archive HEAD index.html style.css robot.js motion.js old-page codelabs | tar -x -C "$BUILD"
echo "Prepared $(find "$BUILD" -type f | wc -l | tr -d ' ') files to $OVH_USER@$OVH_HOST:$OVH_DIR"

case "$MODE" in
  sftp|--list)
    BATCH="$BUILD/.batch"
    echo "cd $OVH_DIR" > "$BATCH"
    if [ "$MODE" = sftp ]; then
      cat >> "$BATCH" <<EOF
lcd "$BUILD"
put style.css
put robot.js
put motion.js
put -r old-page .
put -r codelabs .
put index.html
EOF
    fi
    echo "ls -la" >> "$BATCH"
    if [ -n "${OVH_PASS:-}" ]; then
      export OVH_PASS
      export SSH_ASKPASS="$BUILD/askpass"
      export SSH_ASKPASS_REQUIRE=force
      cat > "$SSH_ASKPASS" <<'ASK'
#!/bin/sh
printf '%s\n' "$OVH_PASS"
ASK
      chmod 700 "$SSH_ASKPASS"
    fi
    sftp -o BatchMode=no -o NumberOfPasswordPrompts=1 -o StrictHostKeyChecking=yes -b "$BATCH" "$OVH_USER@$OVH_HOST"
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
