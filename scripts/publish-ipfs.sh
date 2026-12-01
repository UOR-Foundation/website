#!/usr/bin/env bash
# Publishes a built dist/ to IPFS and points uor.foundation at it. Runs on any machine; CI is one caller.
#   1. adds dist/ to IPFS (CIDv1, raw leaves, hidden files kept) with kubo and exports it as a CAR;
#   2. uploads the CAR to Filebase, which imports and pins it, and checks Filebase pinned the same CID;
#   3. deploys the Cloudflare Worker in ipfs-host/ with that CID.
# Needs: ipfs (kubo), aws (CLI v2), npx. Env: FILEBASE_KEY, FILEBASE_SECRET, CLOUDFLARE_API_TOKEN,
# CLOUDFLARE_ACCOUNT_ID, and PUBLISHER_SSH (user@host of the always-on node that holds the IPNS key).
# Set SKIP_PIN=1 / SKIP_WORKER=1 to skip those steps.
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
  # Filebase sets the CID once its import finishes: a site CAR of over 100 MB took more than a minute, so look every
  # 10 s for up to 10 minutes.
  pinned=""
  for _ in $(seq 60); do
    pinned=$(aws --endpoint-url https://s3.filebase.io s3api head-object --bucket "$bucket" --key "$key" --query "Metadata.Cid || Metadata.cid" --output text 2>/dev/null || true)
    [ -n "$pinned" ] && [ "$pinned" != "None" ] && break
    sleep 10
  done
  if [ "$pinned" != "$cid" ]; then
    echo "publish-ipfs: Filebase pinned $pinned, expected $cid; it answers for $bucket/$key:" >&2
    aws --endpoint-url https://s3.filebase.io s3api head-object --bucket "$bucket" --key "$key" >&2 || true
    exit 1
  fi
  echo "publish-ipfs: pinned on Filebase ($bucket/$key)"
fi

# The site's IPNS name (k51qzi5uqu5djc9o6rb3kwvh3dloxiezkiq5rni2cmqu06wv2dcf1y3ilel5p6) has one publisher: the
# always-on kubo node that holds its key (PUBLISHER_SSH, a host running kubo in the PUBLISHER_CONTAINER container).
# That node pins the site, serves it to browsers (AutoTLS, WebTransport) and republishes the name; one publisher means
# two machines never overwrite each other. _dnslink.uor.foundation points at the name.
ipns_key="${IPNS_KEY_NAME:-uor-foundation}"
if [ -n "${PUBLISHER_SSH:-}" ]; then
  container="${PUBLISHER_CONTAINER:-hub-ipfs}"
  # The publisher fetches the new CID from the network (Filebase, this machine), pins it, then points the name at it.
  ssh -o BatchMode=yes "$PUBLISHER_SSH" "docker exec $container ipfs pin add --progress=false /ipfs/$cid && \
    docker exec $container ipfs name publish --key=$ipns_key --lifetime=8760h --ttl=1h /ipfs/$cid"
elif "$ipfs" key list | grep -qx "$ipns_key"; then
  # MSYS_NO_PATHCONV: Git Bash on Windows would otherwise rewrite /ipfs/... into a file path.
  MSYS_NO_PATHCONV=1 "$ipfs" name publish --key="$ipns_key" --lifetime=8760h --ttl=1h "/ipfs/$cid"
else
  echo "publish-ipfs: no PUBLISHER_SSH and no IPNS key here; the IPNS name still points at the previous CID"
fi

if [ -z "${SKIP_WORKER:-}" ]; then
  (cd "$root/ipfs-host" && npx --yes wrangler@4 deploy --var "CID:$cid")
  echo "publish-ipfs: uor.foundation now serves /ipfs/$cid"
fi
