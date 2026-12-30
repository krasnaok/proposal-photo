# How to edit stories and blog articles in the admin

The admin is at **https://draft-proposal-photo.krasnaok.workers.dev/admin/**.
Everything you save goes to the **draft site** first. The live site changes only after you give Claude an OK to publish (a pull request to `main`).

## First setup (owner, once)

1. Open `private/cms-admin-secret.txt` on the Mac mini (Claude shows where). Copy the **admin secret** into your password manager. Then ask Claude to delete the file.
2. Open the admin link above and click **Use Admin Secret**. Paste the secret.
3. **Step 1 of the wizard:** choose your username and a strong password. This is the admin account.
4. **Step 2:** click to connect GitHub. GitHub opens a page to create the app: click **Create GitHub App**, then **Install**. Choose **Only select repositories** → `proposal-photo` → **Install**. GitHub sends you back to the admin.
5. Sign in with your new username and password.

## Add the manager (or anyone else)

1. In the admin, open **Administration** in the top bar.
2. Add a user: username, a temporary password, role **Editor** (can edit and save; can't manage users).
3. Send the manager the admin link, the username and the password. They can change the password after signing in.
4. To remove access, open **Administration** and disable the user. It works at once.

Roles: **Admin** (you): everything, including users. **Editor**: edit and save stories and articles. **Viewer**: read only.

If you forget your password: ask Claude. Claude sets a new admin secret, then you open **Use Admin Secret** and reset the password (GitHub may ask you to reconnect the app once).

## Edit a story or an article

1. On the left choose **Stories** or **Blog articles**, then click the entry.
2. Change the text. Optional fields can stay empty.
3. Click **Save** (top right). After 1–2 minutes the change is on the draft site.
4. **View on Live Site** (top right) opens the page on the draft site.

## Photos

- **Add a photo:** in the article (**Article**) or story (**Story sections → Content**) click **Add block → Photos**, then **Browse → Upload**. Any JPG, PNG or WebP from your computer works; at least 2000 px on the long side is best.
- **Rename the file before uploading**, e.g. `bow-bridge-proposal-one-knee-1.jpg`. Rules and examples for names and alts: [how-to-name-photos.md](how-to-name-photos.md).
- **Always fill in "Photo description (alt)"**: what is in the photo, in English, e.g. "Troy proposing to Tamika in Times Square". Google reads it.
- **Move a photo:** drag the block by the ≡ handle to another place between paragraphs.
- **Main photo:** for a story, a vertical photo with the couple near the center is best. It is cut to 4:5 (portrait) everywhere on the site; if a head or feet get cut, move the frame in **Crop** under the photo. For an article, a horizontal photo is best.
- **Crop frame** (main photos of stories, articles and locations, photographers' portraits): drag the frame over the photo. The bright part is what the site shows, the dark part is cut off; the small pictures show the result. The buttons above switch between the places on the site where the photo is used. All places share one setting, so check each of them, then click **Save**. The frame moves but does not zoom.
- A location's main photo is 4:5 at the top of its page, but horizontal (3:2) in the locations list.
- **Story gallery:** **All photos** at the bottom, 10–20 photos; drag to change the order.
- Large photos are shrunk in the browser. About 2 minutes after saving, GitHub makes the phone copies on its own. You never see them in the admin: every photo is there once, the original.

## SEO (for each story and article)

- **Google title**: up to 60 characters. Stories start with the names: "Troy & Tamika's Times Square Proposal | proposal.photo".
- **Google description**: up to 160 characters.
- **Photo description (alt)** for every photo.
- **Page address** (slug): the pencil in the right panel. Stories: names, then the place, e.g. `troy-and-tamika-times-square`. Don't change the address of a page that is already live: ask Claude to add a redirect first.
- **Headings**: a text section's heading (H2) works best as a question people search for.

## Publishing

- New stories start as **Draft** (hidden on the live site). Turn **Draft** off only when the couple agreed to publish; tick **Couple agreed to publish** too.
- Then tell Claude "publish". Claude checks the page and moves it to the live site after your OK.

## History and rollback

- Every save is kept as a separate version, forever.
- In an open story or article, the **History** icon (clock) in the right sidebar lists who saved it and when. Click a line to see what changed.
- **To roll back**, tell Claude which page and which version (date or "before the manager's change today"). Claude restores it on the draft site.

## If something goes wrong

- **The draft site shows an error or the old text after 5 minutes:** tell Claude which page you edited. Every save is a separate change in GitHub, so it can be undone.
- **"This field is required":** fill in the field marked with *.

## Location photos

Admin → **Location photos** lists the location guides that have a page (Gapstow Bridge, Bow Bridge, …). Only photos are edited here; the page texts stay as they are.

1. Open the location.
2. **Main photo:** Replace → upload a full-size photo (2000 px or more), write the description (alt), e.g. “Proposal on Gapstow Bridge with Midtown behind”.
3. **Gallery:** Add photo for each one, vertical photos work best. The first 3 show on the page, all open in the viewer. Drag to reorder.
4. **Spots on site:** one card per place around the location (on the bridge, from the path…): name, 1–2 lines on what is in the frame, a vertical photo. Shown as cards near the bottom of the page, above the questions; phones swipe them sideways.
5. **Rain plan photo:** optional, the photo in the “If it rains” box.
6. When the photos are yours, clear **Draft note under the main photo** and **Draft note under the gallery**.
7. Save. The draft site updates in 1–2 minutes.

## Photographers (About page)

1. Open **Photographers** and choose the name (Eugene, Vlad).
2. **Portrait → Photo → Browse → Upload**. A vertical photo, face clearly visible, 1200 px or more.
3. Fill in **Photo description (alt)**, e.g. "Vlad, proposal photographer in New York". Click **Save**.
4. In about 3 minutes the photo is on the draft About page.

New photographer: **Create New**, name, portrait, Save. The card appears by itself.
