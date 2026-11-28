#!/usr/bin/env bash
# Publishes a built dist/ to IPFS and points uor.foundation at it. Runs on any machine; CI is one caller.
#   1. adds dist/ to IPFS (CIDv1, raw leaves, hidden files kept) with kubo and exports it as a CAR;
#   2. uploads the CAR to Filebase, which imports and pins it, and checks Filebase pinned the same CID;
#   3. deploys the Cloudflare Worker in ipfs-host/ with that CID.
# Needs: ipfs (kubo), aws (CLI v2), npx. Env: FILEBASE_KEY, FILEBASE_SECRET, CLOUDFLARE_API_TOKEN,
# CLOUDFLARE_ACCOUNT_ID. Set SKIP_PIN=1 / SKIP_WORKER=1 to stop after the CID.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
dist="${1:-$root/dist}"
bucket="${FILEBASE_BUCKET:-uor-foundation-website}"
ipfs="${IPFS:-ipfs}"

test -f "$dist/index.html" || { echo "publish-ipfs: $dist/index.html is not there: build first" >&2; exit 1; }

cid=$("$ipfs" add -r -Q --hidden --cid-version=1 --raw-leaves "$dist")
car="$(mktemp -d)/site.car"
"$ipfs" dag export "$cid" > "$car"
echo "publish-ipfs: CID $cid ($(wc -c < "$car") bytes as CAR)"
[ -n "${GITHUB_OUTPUT:-}" ] && echo "cid=$cid" >> "$GITHUB_OUTPUT"

if [ -z "${SKIP_PIN:-}" ]; then
  key="site-${cid: -12}.car"
  export AWS_ACCESS_KEY_ID="$FILEBASE_KEY" AWS_SECRET_ACCESS_KEY="$FILEBASE_SECRET" AWS_DEFAULT_REGION=us-east-1
  aws --endpoint-url https://s3.filebase.io s3 cp "$car" "s3://$bucket/$key" --metadata import=car --only-show-errors
  pinned=$(aws --endpoint-url https://s3.filebase.io s3api head-object --bucket "$bucket" --key "$key" --query Metadata.cid --output text)
  [ "$pinned" = "$cid" ] || { echo "publish-ipfs: Filebase pinned $pinned, expected $cid" >&2; exit 1; }
  echo "publish-ipfs: pinned on Filebase ($bucket/$key)"
fi

if [ -z "${SKIP_WORKER:-}" ]; then
  (cd "$root/ipfs-host" && npx --yes wrangler@4 deploy --var "CID:$cid")
  echo "publish-ipfs: uor.foundation now serves /ipfs/$cid"
fi
