# proposal.photo — content DB handoff

What goes to the code: the internal database of past proposal shoots (93 records as of 2026-12-01) and the rules for filling it in. The goal is to move it into the site project as the first piece of the admin panel, so that an outside employee can add and edit records **without a Claude account**.

## Files

| File | What it is |
|---|---|
| `proposals-db.json` | Full export: `meta` (statuses, consent, decor, list of moods), `proposals` (93), `districts` (7), `spots` (12) |
| `proposals.csv` | The same shoots as a table (UTF-8 with BOM, opens in Excel/Google Sheets) |
| `content-db-form-reference.html` | The current form from the Claude artifact: logic and UI to use as a reference (not to copy as is: it runs on Claude's `claude.use('db')`) |

## Shoot record (proposal)

| Field | Type | Notes |
|---|---|---|
| `id` | string | Stable key, keep it on import |
| `date` | `YYYY-MM-DD` or empty | Shoot date |
| `proposer` | string | Who proposed (often the only known name) |
| `partner` | string | Who was proposed to, may be empty |
| `place` | string | Free text for now; will later be sorted into `spots`/`districts` |
| `tags` | string[] | Moods, only from `meta.moods` (12 values) |
| `decor` | `unknown` / `yes` / `no` | Whether there was decor on the shoot (Eugene marks this himself) |
| `gallery` | URL | Pic-Time, normalized (see below) |
| `videos` | URL[] | One link per line |
| `consent` | `ask` / `yes` / `initials` / `no` | Consent to publish |
| `status` | see `meta.statuses` | `val` red, `valx` dark red, `check` yellow, `int`, `raw`, `ready`, `pub` |
| `met`, `knew`, `ring`, `cover` | text | Couple interview (for Stories) |
| `notes` | text | Internal notes |

Name display: `proposer & partner`; if only `proposer` → `"{proposer}’s proposal"`; if no names → `—`.

## Rules (agreed with Eugene)

1. **Records added automatically (not by hand)** → status `val` (Validation, red). Moods and place are **not** filled in, Eugene fills them himself.
2. **X at the start of the gallery title** (`x Anik's proposal`, `X Dean's Proposal`) → status `valx`: publication rights need to be checked.
3. **Same name + dates within 1–2 days of each other** → status `check` (yellow), with a note saying what to check. If the dates are far apart, they are different people and get no flag.
4. **Gallery unavailable** (Pic-Time shows `Gallery not found` / `!projectnotonline`) → `check` + note; once it's back, set the date and the right status.
5. Shoot data is taken **only from the gallery**, not from email.

## Pic-Time: link and date

- **Link normalization:** strip `?inviteptoken2=…&s={…}`; keep `https://krasnaok.pic-time.com/-{slug}` or `/client/{slug}`.
- **Name from the slug:** `ryans-proposal` → Ryan, `jonathan--kelsey` → Jonathan & Kelsey, `x-` prefix → status `valx`. Exceptions to dropping the final "s": Hans, Christos, Carlos, James, Chris, Thomas and others (list `KEEP_S` in the reference form). The gallery title (`<title>`) is more reliable than the slug: `-muhammadproposal` is titled "Mohammad".
- **Date:** often missing from the cover, but present in the gallery settings. Inside an open gallery page:
  1. take the `projectId` from the page HTML (`/projectId["']?\s*[:=]\s*["']?(\d+)/`);
  2. `POST {gallery path}/services.asmx/getProjectDetails` with body `{"projectId": <id>}` (JSON) → `d.eventDate`.
  If `eventDate` is `null`, use the date on the cover (`Month D, YYYY`) and leave a note.
- This is Pic-Time's internal endpoint, not a public API: it may change. Pic-Time shows the security check "User Blocked" if galleries are opened too quickly in a row; pause about 5 seconds between galleries.

## What to build in the site (proposal)

- An `/admin/shoots` page behind login and password (separate accounts for Eugene and the employee).
- Table: date, place, couple, moods + "Decor" tag, gallery link, videos, status (colored tag). Filters by status and decor, search by name/place/notes, sorted by date (newest first).
- Form: everything from the table above; a custom date picker; a datalist of places; moods as checkboxes; when a Pic-Time link is pasted, auto-cleanup + name autofill (+ `valx` when there is an `x-` prefix).
- CSV export.
- Import `proposals-db.json` on first run (keep the `id`s).
- Later: `place` → link to `spots`/`districts`; consented shoots go into the Locations and Stories pages.

## What to tell Claude Code

> Here is the content DB of proposal.photo (proposals-db.json, proposals.csv, content-db-form-reference.html, HANDOFF.md). Read HANDOFF.md. Make an admin page in the site project for shoots with login/password, following the description from the "What to build in the site" section, and import proposals-db.json. Keep the statuses, colors and filling rules exactly as described. First show me the plan and where the data will be stored, then build it.
