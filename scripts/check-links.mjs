#!/usr/bin/env node
// Checks links in dist/ (run after a build): every href/src to /... must exist, and no link may lead to the draft site.
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const DIST = 'dist';
async function* walk(d) {
  for (const e of await readdir(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) yield* walk(f);
    else if (f.endsWith('.html')) yield f;
  }
}
const exists = async (p) => stat(p).then(() => true, () => false);
const bad = [];
const draft = [];
for await (const file of walk(DIST)) {
  const html = await readFile(file, 'utf8');
  for (const [, url] of html.matchAll(/<a\b[^>]*\shref="(https?:\/\/[^"]*workers\.dev[^"]*)"/g)) draft.push(`${file}: ${url}`);
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    if (url.startsWith('/api/') || url.startsWith('//')) continue;
    const target = path.join(DIST, decodeURI(url));
    const ok = url.endsWith('/') ? await exists(path.join(target, 'index.html')) : await exists(target);
    if (!ok) bad.push(`${file}: ${url}`);
  }
}
console.log(bad.length ? `Broken links (${bad.length}):\n${[...new Set(bad)].join('\n')}` : 'All internal links OK');
if (draft.length) console.log(`Links to the draft site (${draft.length}):\n${[...new Set(draft)].join('\n')}`);
process.exitCode = bad.length || draft.length ? 1 : 0;
