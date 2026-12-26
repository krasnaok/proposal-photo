# Backups

What can be lost and where the copy is.

| What | Where it lives | Copy |
|---|---|---|
| Site: texts, photos, code | GitHub (`krasnaok/proposal-photo`), full history | Every change can be undone; also in `site.bundle` below |
| Requests from the form | Cloudflare D1 `proposal-photo-inquiries` | Telegram copy; `inquiries.sql` below. Cloudflare also keeps its own restore points for a limited time (Time Travel) |
| Shoots catalog | Cloudflare D1 `proposal-photo-content` | `content-db.sql` below |
| `private/`: photographer guide, owner's answers, analytics, client data | **Only on the Mac mini** | `private.tar.gz` below |
| Old WordPress site | Namecheap hosting, until it ends | `private/old-site/` (pages and photos as visitors see them, 2026-12-26). The full copy with the database is made by the owner in cPanel |

## Make a backup

On the Mac mini, in the project folder:

```bash
bash scripts/backup.sh
```

It takes about 10 seconds, saves everything to `~/Backups/proposal-photo/<date>/` and checks that the copy opens.
The last 12 copies are kept. The files hold clients' contacts: keep them private.

**The copy is on the same disk as the originals.** If the Mac mini breaks, both are gone. Until there is a second place
(an external drive with Time Machine, or a private cloud folder), copy the newest folder somewhere else by hand.

## Restore

- Site: `git clone site.bundle`, or roll back a change on GitHub.
- Live site broke after publishing: Cloudflare → Workers & Pages → proposal-photo → Deployments → the previous one → **Rollback**.
- Databases: `npx wrangler d1 execute <name> --remote --file <file>.sql` into a new, empty database. Ask Claude.
- `private/`: `tar -xzf private.tar.gz` in the project folder.

## Full copy of the old site (owner, before the hosting ends)

1. Namecheap → **Hosting List** → proposal.photo → **Go to cPanel**.
2. **Backup** (or **Backup Wizard**) → **Download a Full Account Backup** → **Generate Backup**.
3. Wait for the email, open the same page, download the file (`backup-….tar.gz`).
4. Put it into `~/Backups/old-site/` on the Mac mini.
