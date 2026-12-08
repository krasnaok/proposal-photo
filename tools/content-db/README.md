# Content DB (internal tool)

The manager's working base of past proposal shoots: collect every shoot, give it a place and a
mood, and later move the consented ones to the site step by step. **Not part of the site**: a
separate Cloudflare Worker with its own D1 database; deploying it never touches proposal.photo.

- URL: https://proposal-photo-content.krasnaok.workers.dev (noindex, sign-in required)
- Owner guide: [docs/how-to-content-db.md](../../docs/how-to-content-db.md)
- The Shoots header shows "Latest shoot: <date>" (max `date` in the base): newer Pic-Time galleries are the ones still to add.

## Files
| What | Where |
|---|---|
| Worker: sign-in, sessions, JSON API | `src/index.js` |
| The app page (tabs Shoots / Spots / Districts, form, table, CSV) | `src/app.html` |
| Sign-in page | `src/login.html` |
| Fields, allowed values, validation (shared by Worker and scripts) | `src/schema.js` |
| Password hashing (PBKDF2-SHA256, 100k) | `src/auth.js` |
| Tables | `migrations/0001_init.sql` |
| Import of the JSON export (keeps ids, skips existing records) | `scripts/import.mjs` |
| Add a user / change a password | `scripts/user.mjs` |
| Data files with client names (export, CSV, original form) | `private/content-db/` — Mac mini only, never in git |

## Commands (from the repo root)
```bash
npm run content:migrate -- --local      # create tables in the local test DB
npm run content:import -- --local       # load private/content-db/proposals-db.json
npm run content:user -- --local test "Test"
npm run content:dev                     # http://127.0.0.1:8788
npm run content:deploy                  # migrations on the real DB + deploy the Worker
npm run content:import -- --remote      # one-time import into the real DB
npm run content:user -- --remote eugene "Eugene"
```

## Shoot record
`id`, `date` (YYYY-MM-DD or empty), `proposer`, `partner`, `place` (free text for now), `setting`
(spot / restaurant / home / boat / venue, default spot; spot = a public place another couple can go to,
the others go to their own site pages, not location pages; added 2026-12-08), `spot`
(spot id, later), `tags` (moods, only the 14 in `schema.js`; "Indoor" and "On the boat" added 2026-12-02), `decor` (unknown/yes/no), `gallery`
(Pic-Time link, normalized), `videos` (links), `consent` (ask/yes/initials/no), `status`,
`met`/`knew`/`ring`/`cover` (interview for Stories), `notes`; plus `created_at`, `updated_at`,
`updated_by`. Name display: `proposer & partner`, or `{proposer}’s proposal`, or `—`.

## Filling rules (agreed with Eugene, 2026-12-01)
1. Records added automatically (not by hand) → status `val` (red). Place and mood are left empty: Eugene fills them.
2. "x" at the start of the gallery title → `valx` (dark red): check publication rights.
3. Same name + dates 1–2 days apart → `check` (yellow) with a note on what to check. Far-apart dates = different people, no flag.
4. Gallery unavailable (`Gallery not found` / `!projectnotonline`) → `check` + note; when it's back, set the date and the right status.
5. Shoot data comes only from the gallery, never from email.

Status colors: `val` red, `valx` dark red, `check` yellow, `int` sand, `ready` light green, `pub` pine; "Decor" tag brass.

## Pic-Time
- Link: strip `?inviteptoken2=…&s={…}`; keep `https://krasnaok.pic-time.com/-{slug}` or `/client/{slug}` (done in the form on paste).
- Name from the slug: `ryans-proposal` → Ryan, `jonathan--kelsey` → Jonathan & Kelsey, `x-` prefix → `valx`. Names that keep their final "s": `KEEP_S` in `src/app.html`. The gallery title is more reliable than the slug.
- Date (not in the link), most reliable: open the gallery in a browser; once it loads, the page
  holds `_pt$.photosService[<key>].galleryMeta.raw.projectDate` (YYYY-MM-DD) and `.title`
  (checked 2026-12-02, when `getProjectDetails` returned `eventDate: null`). Iframes of several
  galleries trip the bot check; open them one by one with pauses. If Pic-Time shows "User Blocked",
  stop: add the shoot as `check` with a note, never click through the check by script.
- Newer `/client/{slug}` galleries have no `_pt$`: the page loads `…/pictures/{id path}/…/gallery.json.txt`
  (find it in `performance.getEntriesByType('resource')`); the same `projectDate` and `title` are in it.
- Faster, no page render (checked 2026-12-02): from any gallery page on the same host, `fetch()` the
  other gallery's HTML; it holds `projectId`, `"projectPathToken"` and `"projectStorageId"`. The JSON is at
  `https://pictime{storageId}eus1public-pub-….a02.azurefd.net/pictures/{id[:-6]}/{id[-6:-3] no leading 0}/{id}/{token}/gallery.json.txt`
  (host list is in the HTML). Keep ~12 s between galleries; Chrome throttles timers in background tabs, so
  long loops stall there. Some galleries ask for name + email first: never fill that form; take the date
  from the cover (`Month D, YYYY`) and leave a note.
- A gallery title starting with "x" or "- " seems to mark publication limits: x → `valx`; "- " alone → `val` with a note.
- Older method: open the gallery, take `projectId` from the page HTML (`/projectId["']?\s*[:=]\s*["']?(\d+)/`), then `POST {gallery path}/services.asmx/getProjectDetails` with `{"projectId": <id>}` → `d.eventDate`. If null, use the cover date (`Month D, YYYY`) and leave a note. Internal endpoint, may change; wait ~5 s between galleries or Pic-Time shows "User Blocked".

## Safety
- Sessions: random token in an HttpOnly, Secure, SameSite=Lax cookie; only its SHA-256 is stored; 30 days.
- 8 wrong passwords per username or per IP within 15 minutes → sign-in locked for 15 minutes.
- Writes must come from the tool's own origin. Two editors: an update carries the `updated_at` it started from; if the record changed meanwhile the save is refused and the editor is told who changed it.
