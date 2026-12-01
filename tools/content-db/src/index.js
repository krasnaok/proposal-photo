// proposal.photo content DB — internal tool for the manager (not part of the site).
// One Worker: sign-in page, the app page and a small JSON API over D1 (binding DB).
//
//   GET  /login, POST /login, POST /logout   — sign in / out (cookie "sid", 30 days)
//   GET  /                                     — the app (src/app.html), signed-in only
//   GET  /api/data                             — everything: proposals, spots, districts, me
//   PUT  /api/<collection>/<id>                — create or update one record
//   DELETE /api/<collection>/<id>              — delete one record
//
// Two people may edit at once: an update sends the `updated_at` it started from and is
// refused (409) if the record has changed since, so nobody overwrites someone else's edit.

import APP from './app.html';
import LOGIN from './login.html';
import { COLLECTIONS, ID_RE, clean, toRow, fromRow } from './schema.js';
import { verifyPassword, DUMMY_HASH, randomToken, sha256 } from './auth.js';

const SESSION_DAYS = 30;
const LOCK_WINDOW_MS = 15 * 60 * 1000;
const LOCK_AFTER = 8; // failed sign-ins per username or per IP within the window

const SECURITY_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'Cache-Control': 'no-store',
};

const html = (body, status = 200, extra = {}) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...SECURITY_HEADERS, ...extra } });
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS } });
const redirect = (to, extra = {}) => new Response(null, { status: 303, headers: { Location: to, ...SECURITY_HEADERS, ...extra } });

const cookie = (token, maxAge) =>
  `sid=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

function readCookie(request, name) {
  const m = (request.headers.get('Cookie') || '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : '';
}

async function currentUser(request, env) {
  const token = readCookie(request, 'sid');
  if (!token) return null;
  const row = await env.DB.prepare(
    'SELECT u.username, u.name FROM sessions s JOIN users u ON u.username = s.username WHERE s.token_hash = ? AND s.expires_at > ?',
  ).bind(await sha256(token), Date.now()).first();
  return row || null;
}

/** Writes must come from this tool's own page (blocks cross-site requests). */
function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  return !origin || origin === new URL(request.url).origin;
}

async function login(request, env) {
  if (!sameOrigin(request)) return redirect('/login?e=1');
  const form = await request.formData();
  const username = String(form.get('username') || '').trim().toLowerCase();
  const password = String(form.get('password') || '');
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const now = Date.now();
  const keys = [`u:${username}`, `ip:${ip}`];

  const { n } = await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM login_failures WHERE key IN (?, ?) AND at > ?',
  ).bind(...keys, now - LOCK_WINDOW_MS).first();
  if (n >= LOCK_AFTER) return redirect('/login?e=locked');

  const user = username ? await env.DB.prepare('SELECT username, pass FROM users WHERE username = ?').bind(username).first() : null;
  const ok = await verifyPassword(password, user ? user.pass : DUMMY_HASH);
  if (!user || !ok) {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO login_failures (key, at) VALUES (?, ?), (?, ?)').bind(keys[0], now, keys[1], now),
      env.DB.prepare('DELETE FROM login_failures WHERE at < ?').bind(now - 24 * 3600 * 1000),
    ]);
    return redirect('/login?e=1');
  }

  const token = randomToken();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO sessions (token_hash, username, expires_at) VALUES (?, ?, ?)')
      .bind(await sha256(token), user.username, now + SESSION_DAYS * 86400 * 1000),
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now),
    env.DB.prepare('DELETE FROM login_failures WHERE key = ?').bind(keys[0]),
  ]);
  return redirect('/', { 'Set-Cookie': cookie(token, SESSION_DAYS * 86400) });
}

async function logout(request, env) {
  const token = readCookie(request, 'sid');
  if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
  return redirect('/login', { 'Set-Cookie': cookie('', 0) });
}

async function allData(env, user) {
  const out = { me: { username: user.username, name: user.name } };
  for (const coll of Object.keys(COLLECTIONS)) {
    const { results } = await env.DB.prepare(`SELECT * FROM ${coll}`).all();
    out[coll] = results.map((r) => fromRow(coll, r));
  }
  return out;
}

async function putRecord(request, env, user, coll, id) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Bad JSON' }, 400); }
  const expected = body.expected ?? null; // updated_at the editor started from; null = new record
  const existing = await env.DB.prepare(`SELECT * FROM ${coll} WHERE id = ?`).bind(id).first();

  if (existing && expected !== existing.updated_at) {
    return json({ error: 'conflict', current: fromRow(coll, existing) }, 409);
  }
  const checked = clean(coll, body.record, { partial: !!existing });
  if (!checked.ok) return json({ error: checked.error }, 400);

  const row = toRow(coll, checked.value);
  const now = new Date().toISOString();
  row.updated_at = now;
  row.updated_by = user.name || user.username;

  if (!existing) {
    if (expected) return json({ error: 'gone' }, 409); // deleted by someone else meanwhile
    row.id = id; row.created_at = now;
    const cols = Object.keys(row);
    await env.DB.prepare(`INSERT INTO ${coll} (${cols.map((c) => `"${c}"`).join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`)
      .bind(...cols.map((c) => row[c])).run();
  } else {
    const cols = Object.keys(row);
    const res = await env.DB.prepare(`UPDATE ${coll} SET ${cols.map((c) => `"${c}" = ?`).join(', ')} WHERE id = ? AND updated_at = ?`)
      .bind(...cols.map((c) => row[c]), id, existing.updated_at).run();
    if (!res.meta.changes) {
      const cur = await env.DB.prepare(`SELECT * FROM ${coll} WHERE id = ?`).bind(id).first();
      return json({ error: cur ? 'conflict' : 'gone', current: cur ? fromRow(coll, cur) : null }, 409);
    }
  }
  const saved = await env.DB.prepare(`SELECT * FROM ${coll} WHERE id = ?`).bind(id).first();
  return json({ record: fromRow(coll, saved) });
}

async function deleteRecord(env, coll, id) {
  if (coll === 'districts') {
    const used = await env.DB.prepare('SELECT 1 FROM spots WHERE district = ? LIMIT 1').bind(id).first();
    if (used) return json({ error: 'Move or delete the spots in this district first.' }, 409);
  }
  if (coll === 'spots') {
    const used = await env.DB.prepare('SELECT 1 FROM proposals WHERE spot = ? LIMIT 1').bind(id).first();
    if (used) return json({ error: 'Some shoots point to this spot. Change their spot first.' }, 409);
  }
  await env.DB.prepare(`DELETE FROM ${coll} WHERE id = ?`).bind(id).run();
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    try {
      if (path === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain' } });
      if (path === '/login') {
        if (method === 'POST') return await login(request, env);
        return html(LOGIN);
      }
      if (path === '/logout' && method === 'POST') return await logout(request, env);

      const user = await currentUser(request, env);

      if (path === '/') return user ? html(APP) : redirect('/login');

      if (path.startsWith('/api/')) {
        if (!user) return json({ error: 'signed-out' }, 401);
        if (path === '/api/data' && method === 'GET') return json(await allData(env, user));
        const m = path.match(/^\/api\/([a-z]+)\/([^/]+)$/);
        if (m && COLLECTIONS[m[1]]) {
          const id = decodeURIComponent(m[2]);
          if (!ID_RE.test(id)) return json({ error: 'Bad id' }, 400);
          if (method !== 'GET' && !sameOrigin(request)) return json({ error: 'Forbidden' }, 403);
          if (method === 'PUT') return await putRecord(request, env, user, m[1], id);
          if (method === 'DELETE') return await deleteRecord(env, m[1], id);
        }
        return json({ error: 'Not found' }, 404);
      }
      return html('<p>Not found. <a href="/">Back</a></p>', 404);
    } catch (err) {
      console.error(err);
      return path.startsWith('/api/') ? json({ error: 'Server error, try again' }, 500) : html('<p>Something went wrong. Reload the page.</p>', 500);
    }
  },
};
