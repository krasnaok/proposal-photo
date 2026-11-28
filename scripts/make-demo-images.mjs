#!/usr/bin/env node
// Creates gray placeholder photos for the demo entries (draft-only content)
// in images-src/demo/. Then `npm run images` turns them into WebP in public/images/demo/.
// Delete public/images/demo/ and the demo entries once real content arrives.
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const sets = {
  'locations/central-park': ['hero'],
  'locations/central-park/bow-bridge': ['hero', ...Array.from({ length: 8 }, (_, i) => `gallery-${i + 1}`)],
  'locations/central-park/gapstow-bridge': ['hero', ...Array.from({ length: 6 }, (_, i) => `gallery-${i + 1}`)],
  'locations/rooftops-and-venues': ['hero'],
  'locations/rooftops-and-venues/edge': ['hero', ...Array.from({ length: 6 }, (_, i) => `gallery-${i + 1}`)],
  'stories/bow-bridge-proposal-alex-maria': ['hero', 'moment-1', 'moment-2', 'moment-3', 'moment-4'],
  'stories/edge-proposal-sam-jordan': ['hero', 'moment-1', 'moment-2', 'moment-3'],
  'blog/rainy-day-proposal-nyc': ['hero'],
};
const tones = ['#8a8278', '#7b7f86', '#857a70', '#6f766e', '#8b8070'];
let n = 0;
for (const [dir, names] of Object.entries(sets)) {
  for (const name of names) {
    const [w, h] = name === 'hero' || n % 3 ? [2000, 1333] : [1333, 2000];
    const label = `DEMO · ${dir.split('/').pop()} · ${name}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <rect width="100%" height="100%" fill="${tones[n++ % tones.length]}"/>
      <text x="50%" y="50%" font-family="Georgia, serif" font-size="64" fill="#f4efe8" text-anchor="middle">${label}</text></svg>`;
    const out = path.join('images-src/demo', dir, `${name}.jpg`);
    await mkdir(path.dirname(out), { recursive: true });
    await sharp(Buffer.from(svg)).jpeg({ quality: 80 }).toFile(out);
  }
}
console.log(`Created ${n} placeholder photos in images-src/demo/`);
