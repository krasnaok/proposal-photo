#!/usr/bin/env node
// Import the content DB export (proposals-db.json) into D1, keeping every id.
// Safe to run again: records that already exist are skipped, never overwritten.
//
//   npm run content:import -- --local            (test database on this Mac)
//   npm run content:import -- --remote           (the real database in Cloudflare)
//   npm run content:import -- --remote path/to/proposals-db.json
//
// Default file: private/content-db/proposals-db.json (client names — never commit it).

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLLECTIONS, ID_RE, clean, toRow } from '../src/schema.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const args = process.argv.slice(2);
const target = args.includes('--remote') ? '--remote' : args.includes('--local') ? '--local' : null;
if (!target) { console.error('Say where to import: --local or --remote'); process.exit(1); }
const file = resolve(root, args.find((a) => !a.startsWith('--')) || 'private/content-db/proposals-db.json');

const db = JSON.parse(readFileSync(file, 'utf8'));
const now = new Date().toISOString();
const sql = [];
const q = (v) => (v == null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
let problems = 0;

// Districts first, then spots, then shoots.
for (const coll of ['districts', 'spots', 'proposals']) {
  let n = 0;
  for (const rec of db[coll] || []) {
    if (!ID_RE.test(rec.id || '')) { console.error(`✗ ${coll}: bad id ${JSON.stringify(rec.id)}`); problems++; continue; }
    const res = clean(coll, rec);
    if (!res.ok) { console.error(`✗ ${coll}/${rec.id}: ${res.error}`); problems++; continue; }
    const row = { id: rec.id, ...toRow(coll, res.value), created_at: now, updated_at: now, updated_by: 'import' };
    const cols = Object.keys(row);
    sql.push(`INSERT OR IGNORE INTO ${coll} (${cols.map((c) => `"${c}"`).join(', ')}) VALUES (${cols.map((c) => q(row[c])).join(', ')});`);
    n++;
  }
  console.log(`${coll}: ${n} ready`);
}
if (problems) { console.error(`\n${problems} record(s) failed the checks. Nothing imported — fix the file and run again.`); process.exit(1); }

const out = resolve(root, 'private/content-db/import.sql');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, sql.join('\n') + '\n');

const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'proposal-photo-content', target, '--yes', '--file', out, '-c', resolve(here, '../wrangler.jsonc')], { stdio: 'inherit', cwd: root });
process.exit(r.status ?? 1);
