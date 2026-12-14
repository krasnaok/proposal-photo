# Admin sign-in service (Sveltia CMS Additions)

Gives the site admin (`/admin/`, Sveltia CMS) sign-in with a username and password, roles
(admin / editor / viewer), entry locks and comments. Runs as the Cloudflare Worker
`proposal-photo-cms-auth` on the Workers Free plan; data in its own Durable Object.
Content never passes through it: it only hands the browser a short GitHub token from the
site's GitHub App. Docs: https://sveltiacms.app/docs/additions

- Deploy / update (from this folder): `npm install && npx wrangler deploy`.
  To update, change the `@sveltia/cms-additions` version in `package.json` first.
  Don't change `wrangler.jsonc` unless the release notes say so.
- `ADMIN_SECRET` is a Worker secret (`npx wrangler secret put ADMIN_SECRET`). It is NOT in git;
  the owner keeps it in a password manager. It opens the setup wizard ("Use Admin Secret"
  on the admin sign-in page): reset a forgotten admin password, reconnect GitHub.
- Users are managed in the admin: Administration (toolbar).
