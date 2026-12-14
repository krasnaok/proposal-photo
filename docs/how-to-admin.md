# How to edit stories and blog articles in the admin

The admin is at **https://draft-proposal-photo.krasnaok.workers.dev/admin/**.
Everything you save goes to the **draft site** first. The live site changes only after you give Claude an OK to publish (a pull request to `main`).

## First sign-in (once)

1. Open the admin link above and click **Sign In with Token**.
2. In the window that opens, click the link to GitHub. GitHub opens a page for a new token with the right permissions already ticked.
3. Name it `proposal.photo admin`, set **Expiration** to 1 year, and click **Generate token** at the bottom.
4. Copy the token (it starts with `ghp_` or `github_pat_`), paste it into the admin and press **Enter**.
5. Don't send the token to anyone, Claude included. The browser remembers it. On a new computer, repeat these steps.

## Edit a story or an article

1. On the left choose **Stories** or **Blog articles**, then click the entry.
2. Change the text. Optional fields can stay empty.
3. Click **Save** (top right). After 1–2 minutes the change is on the draft site.
4. **View on Live Site** (top right) opens the page on the draft site.

## Photos

- **Add a photo:** in the article (**Article**) or story (**Story sections → Content**) click **Add block → Photos**, then **Browse → Upload**. Any JPG, PNG or WebP from your computer works; at least 2000 px on the long side is best.
- **Always fill in "Photo description (alt)"**: what is in the photo, in English, e.g. "Troy proposing to Tamika in Times Square". Google reads it.
- **Move a photo:** drag the block by the ≡ handle to another place between paragraphs.
- **Story gallery:** **All photos** at the bottom, 10–20 photos; drag to change the order.
- Large photos are shrunk in the browser. About 2 minutes after saving, GitHub makes the phone copies on its own.

## SEO (for each story and article)

- **Google title**: up to 60 characters. Stories start with the names: "Troy & Tamika's Times Square Proposal | proposal.photo".
- **Google description**: up to 160 characters.
- **Photo description (alt)** for every photo.
- **Page address** (slug): the pencil in the right panel. Stories: names, then the place, e.g. `troy-and-tamika-times-square`. Don't change the address of a page that is already live: ask Claude to add a redirect first.
- **Headings**: a text section's heading (H2) works best as a question people search for.

## Publishing

- New stories start as **Draft** (hidden on the live site). Turn **Draft** off only when the couple agreed to publish; tick **Couple agreed to publish** too.
- Then tell Claude "publish". Claude checks the page and moves it to the live site after your OK.

## If something goes wrong

- **The draft site shows an error or the old text after 5 minutes:** tell Claude which page you edited. Every save is a separate change in GitHub, so it can be undone.
- **"This field is required":** fill in the field marked with *.
