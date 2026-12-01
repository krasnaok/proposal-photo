#!/usr/bin/env node
// Add a person who can sign in, or change their password.
// The password is typed here (hidden), hashed on this Mac and only the hash goes to D1.
// Changing a password signs that person out everywhere.
//
//   npm run content:user -- --remote eugene "Eugene"
//   npm run content:user -- --local test "Test"

import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashPassword } from '../src/auth.js';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const target = args.includes('--remote') ? '--remote' : args.includes('--local') ? '--local' : null;
const [username, name] = args.filter((a) => !a.startsWith('--'));
if (!target || !username) {
  console.error('Usage: npm run content:user -- --remote <username> "<Name>"');
  process.exit(1);
}
const login = username.trim().toLowerCase();
if (!/^[a-z0-9._-]{2,40}$/.test(login)) { console.error('Username: 2–40 characters, letters, digits, dot, dash, underscore.'); process.exit(1); }

function ask(prompt) {
  // Hidden input: type the password, press Enter. Or pipe it in (CONTENT_PASSWORD env for scripts).
  if (process.env.CONTENT_PASSWORD) return Promise.resolve(process.env.CONTENT_PASSWORD);
  return new Promise((done) => {
    process.stdout.write(prompt);
    const stdin = process.stdin;
    let value = '';
    stdin.setRawMode?.(true); stdin.resume(); stdin.setEncoding('utf8');
    const onData = (ch) => {
      for (const c of ch) {
        if (c === '\r' || c === '\n') { stdin.setRawMode?.(false); stdin.pause(); stdin.off('data', onData); process.stdout.write('\n'); return done(value); }
        if (c === '\u0003') { process.stdout.write('\n'); process.exit(130); }
        if (c === '\u007f' || c === '\b') value = value.slice(0, -1); else value += c;
      }
    };
    stdin.on('data', onData);
  });
}

const pw = await ask(`Password for ${login} (at least 10 characters): `);
if (pw.length < 10) { console.error('Too short: use at least 10 characters.'); process.exit(1); }
if (!process.env.CONTENT_PASSWORD) {
  const again = await ask('Same password again: ');
  if (again !== pw) { console.error('The two passwords differ. Nothing changed.'); process.exit(1); }
}

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const hash = await hashPassword(pw);
const sql = `INSERT INTO users (username, name, pass, created_at) VALUES (${q(login)}, ${q(name || login)}, ${q(hash)}, ${q(new Date().toISOString())})
  ON CONFLICT(username) DO UPDATE SET pass = excluded.pass, name = excluded.name;
DELETE FROM sessions WHERE username = ${q(login)};`;

const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'proposal-photo-content', target, '--yes', '--command', sql, '-c', resolve(here, '../wrangler.jsonc')], { stdio: ['ignore', 'pipe', 'inherit'] });
if (r.status === 0) console.log(`✓ ${login} can sign in now.`);
else { console.error(r.stdout?.toString()); console.error('✗ Not saved.'); }
process.exit(r.status ?? 1);
