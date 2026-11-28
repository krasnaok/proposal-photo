# How to publish changes to the site

In plain terms: the site has two versions.

| Version | GitHub branch | URL | Google sees it |
|---|---|---|---|
| **Draft** | `draft` | https://draft-proposal-photo.krasnaok.workers.dev | No |
| **Live site** | `main` | https://proposal.photo *(after the domain is moved; until then — https://proposal-photo.krasnaok.workers.dev, hidden from Google)* | Yes |

All changes — mine and yours from the admin panel — go to the **draft** first.
They reach the live site only when you click "publish" yourself (steps below).

## Publishing steps

1. Open the draft and check that everything looks right (on your phone too).
2. Open the repository: **github.com/krasnaok/proposal-photo**.
3. At the top, click the **Pull requests** tab, then the green **New pull request** button.
4. In the two dropdowns, choose: **base: `main`** ← **compare: `draft`**. A list of changes will appear below.
5. Click **Create pull request**, type a short title (for example, "New article about Central Park"), and click **Create pull request** again.
6. Click **Merge pull request**, then **Confirm merge**.
7. In 1–2 minutes Cloudflare will build the site. Open the live site and check your changes.

If something goes wrong, message me — any publish can be rolled back.

## What not to do

- Don't edit files directly in the `main` branch on GitHub — only through `draft`.
- Don't delete the `draft` branch after publishing (GitHub may offer a **Delete branch** button — you don't need to click it).
