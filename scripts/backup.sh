#!/bin/bash
# Backup of everything the site can't be rebuilt from: both databases, the full git history, and the
# private/ folder that never goes to GitHub. Run on the Mac mini: bash scripts/backup.sh [folder]
# Holds clients' contacts: keep the copies private. Guide: docs/how-to-backup.md
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="${1:-$HOME/Backups/proposal-photo}"
OUT="$ROOT/$(date +%Y-%m-%d_%H%M)"
umask 077
mkdir -p "$OUT"
npx wrangler d1 export proposal-photo-inquiries --remote --output "$OUT/inquiries.sql" >/dev/null
npx wrangler d1 export proposal-photo-content --remote -c tools/content-db/wrangler.jsonc --output "$OUT/content-db.sql" >/dev/null
git fetch -q origin
git bundle create "$OUT/site.bundle" --all 2>/dev/null
tar -czf "$OUT/private.tar.gz" private
# A backup that can't be read is not a backup
for f in inquiries.sql content-db.sql; do sqlite3 "$OUT/check.db" < "$OUT/$f"; done
echo "requests: $(sqlite3 "$OUT/check.db" 'select count(*) from inquiries'), shoots: $(sqlite3 "$OUT/check.db" 'select count(*) from proposals')"
rm -f "$OUT/check.db"
git bundle verify -q "$OUT/site.bundle"
tar -tzf "$OUT/private.tar.gz" >/dev/null
du -sh "$OUT"
# Keep the last 12 copies made by this script
ls -d "$ROOT"/20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]_[0-9][0-9][0-9][0-9] | sort -r | tail -n +13 | while read -r old; do rm -rf "$old"; done
