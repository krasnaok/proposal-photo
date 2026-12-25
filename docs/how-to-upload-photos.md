# Which photos to upload

**In short:** upload the originals from your camera or Lightroom; the site will resize and compress them on its own.

| | |
|---|---|
| Format | JPG, PNG, HEIC |
| Minimum | **1200 px** on the long side. Anything smaller won't be accepted |
| Best | 2000 px or more (Lightroom export: "long edge 2500 px, quality 90"); on the site the photo will be 1600 px |
| Maximum | up to 20 MB per file |
| File name | place + what happens, e.g. `bow-bridge-proposal-one-knee-1.jpg`; rules: [how-to-name-photos.md](how-to-name-photos.md) |

## What happens after you upload
1. You send the photos to Claude (or drop them into `images-src/`) — they are added to the draft.
2. Within about a minute, the site automatically:
   - resizes the photo to **1600 px** on the long side (if it's larger);
   - converts it to **WebP** — the file becomes many times smaller than the original;
   - cleans up the file name (small Latin letters and hyphens; it does not make the name descriptive) and strips hidden data (GPS, camera model).
3. About a minute later, the updated draft is visible on the site.

## If a photo is too small
- It won't make it to the live site, and GitHub will send you an email titled "**Optimize photos** — failed", with the photo's name.
- What to do: send a larger original.

## Required
- For every photo, fill in the **description (alt)** in English: what's in the photo and where.
  Example: *Couple kissing after proposal at Bow Bridge, Central Park*. More examples: [how-to-name-photos.md](how-to-name-photos.md).
- Don't upload videos — we use YouTube/Vimeo for video.
- The logo and small icons (`public/images/site/`) can be smaller than 1200 px.
