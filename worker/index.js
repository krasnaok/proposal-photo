// Cloudflare Worker: handles ONLY the inquiry form (POST /api/inquiry).
// All other URLs are static site files (see assets.run_worker_first in wrangler.jsonc).
//
// Every inquiry is:
//   1. saved to the D1 database "proposal-photo-inquiries" (binding DB) — so nothing is lost;
//   2. emailed to INQUIRY_TO via Cloudflare Email Service (binding EMAIL; free when
//      sending to a verified address in our Cloudflare account);
//   3. copied to Telegram via a bot (optional: only if TELEGRAM_BOT_TOKEN and
//      TELEGRAM_CHAT_ID are set);
//   4. answered with JSON {ok:true} (the form then opens /thanks/) or, without JS, a redirect to /thanks/.
// The channels are independent: if one fails, the others still work. Only if every
// channel fails does the visitor see an error page with a contact link.
//
// Setup in Cloudflare (once the domain is on Cloudflare):
//   - Email Service → Email Sending → onboard proposal.photo (adds DNS records);
//   - verify the destination address (the owner clicks a link in a confirmation email);
//   - variables (Workers → proposal-photo → Settings → Variables), not in the public code:
//       INQUIRY_TO   — where inquiries go (the business inbox, verified)
//       INQUIRY_FROM — sender on proposal.photo, e.g. forms@proposal.photo
//       TELEGRAM_CHAT_ID   — chat(s) for the copy, comma-separated (a person, group or channel id)
//   - secret (type "Secret", never in the code):
//       TELEGRAM_BOT_TOKEN — the bot token from @BotFather
//   Step-by-step: docs/how-to-telegram-inquiries.md
// Locally (`wrangler dev`) emails are not sent: they are printed to the console.
// Telegram works locally if both values are in .dev.vars.

import { DIAL, countryName, countryOf, toIntl } from '../src/lib/phone.ts';

// Stable field keys (the 4-step form, src/components/PlanModal.astro) — mapped to a CRM later.
const FIELDS = [
  'first_name', 'phone', 'phone_typed', 'phone_country', 'email',
  'contact_method', 'contact_time',
  'intent', 'spot', 'spot_other', 'date', 'date_unsure', 'idea',
  'visiting', 'booking_for', 'privacy', 'budget', 'package', 'extras',
  'page_url', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
];
const REQUIRED = ['first_name', 'email', 'phone'];
/** Anything filled in faster than this is a bot (SPEC 5: time check). */
const MIN_FILL_MS = 3000;
const MAX_LEN = 3000;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/inquiry' || url.pathname === '/api/inquiry/') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
      return inquiry(request, env, ctx, url);
    }
    // The form preselects the phone code of the country the visitor is in. Nothing is stored.
    if (url.pathname === '/api/country') return json({ country: request.cf?.country ?? '' });
    return env.ASSETS.fetch(request);
  },

  // Once a day (wrangler.jsonc → triggers): rebuild the live site, so what depends on the date changes
  // by itself (seasonal articles on the home page, years behind the camera). Cloudflare runs this only
  // for the live Worker, not for previews. Without DEPLOY_HOOK_URL it does nothing.
  async scheduled(event, env) {
    if (!env.DEPLOY_HOOK_URL) return console.log('Daily rebuild: DEPLOY_HOOK_URL is not set, skipped');
    const res = await fetch(env.DEPLOY_HOOK_URL, { method: 'POST' });
    // The URL itself is the key to start builds: never log it
    if (!res.ok) throw new Error(`Daily rebuild: deploy hook answered ${res.status}`);
    console.log('Daily rebuild started');
  },
};

async function inquiry(request, env, ctx, url) {
  // Only our own pages may post here
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return errorPage('This form can only be sent from our website.', 403);

  const wantsJson = (request.headers.get('Accept') || '').includes('application/json');

  // Flood protection: at most 5 requests a minute from one address (wrangler.jsonc → ratelimits)
  if (env.INQUIRY_LIMIT) {
    const { success } = await env.INQUIRY_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'unknown' });
    if (!success) {
      const message = 'Too many requests in a row. Please wait a minute and try again, or call us.';
      return wantsJson ? json({ ok: false, error: message }, 429) : errorPage(message, 429);
    }
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return errorPage('We could not read the form. Please try again.', 400);
  }

  const ok = () => (wantsJson ? json({ ok: true }) : redirect(url, '/thanks/'));

  // Spam: trap field filled in, or the form was filled in too fast -> pretend success, store nothing
  const elapsed = Number(form.get('elapsed_ms') || 0);
  if ((form.get('company') || '').toString().trim() || (elapsed > 0 && elapsed < MIN_FILL_MS)) return ok();

  const data = {};
  for (const key of FIELDS) {
    const values = form.getAll(key).map((v) => v.toString().trim().slice(0, MAX_LEN)).filter(Boolean);
    data[key] = key === 'extras' ? values.join(', ') : (values[0] ?? '');
  }
  // International form for calls and texts; what the client typed is kept when the country isn't the US
  const typed = data.phone;
  const country = DIAL[data.phone_country] ? data.phone_country : 'US';
  data.phone = toIntl(typed, country) ?? typed;
  const abroad = data.phone.startsWith('+') && !data.phone.startsWith('+1 ');
  data.phone_typed = abroad ? typed : '';
  data.phone_country = abroad ? countryName(countryOf(data.phone, country)) : '';
  const missing = REQUIRED.filter((k) => !data[k]);
  if (missing.length || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    const message = 'Please fill in your first name, a valid email and phone, then send the form again.';
    return wantsJson ? json({ ok: false, error: message, fields: missing }, 400) : errorPage(message, 400);
  }

  const meta = {
    received_at: new Date().toISOString(),
    country: request.cf?.country ?? '',
    referer: request.headers.get('Referer') ?? '',
  };

  const results = await Promise.allSettled([save(env, data, meta), email(env, data, meta), telegram(env, data, meta)]);
  for (const r of results) if (r.status === 'rejected') console.error('inquiry:', r.reason?.message ?? r.reason);

  // telegram() resolves to false when it's not configured: that doesn't count as delivered
  const delivered = results.some((r) => r.status === 'fulfilled' && r.value !== false);
  if (!delivered) {
    const message = 'Sorry — something went wrong on our side and your request was not sent. Please email us directly.';
    return wantsJson ? json({ ok: false, error: message }, 500) : errorPage(message, 500);
  }
  return ok();
}

async function save(env, data, meta) {
  if (!env.DB) throw new Error('D1 binding DB is not configured');
  // The table is created on first use (same as migrations/0001_inquiries.sql)
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS inquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, received_at TEXT NOT NULL, email TEXT NOT NULL, name TEXT NOT NULL, data TEXT NOT NULL, country TEXT)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS inquiries_received_at ON inquiries (received_at)'),
  ]);
  await env.DB.prepare('INSERT INTO inquiries (received_at, email, name, data, country) VALUES (?, ?, ?, ?, ?)')
    .bind(meta.received_at, data.email, data.first_name, JSON.stringify({ ...data, ...meta }), meta.country)
    .run();
}

async function email(env, data, meta) {
  if (!env.EMAIL || !env.INQUIRY_TO || !env.INQUIRY_FROM) throw new Error('Email is not configured (EMAIL binding / INQUIRY_TO / INQUIRY_FROM)');
  const name = data.first_name;
  const where = data.spot === 'Somewhere else' ? data.spot_other : data.spot;
  const rows = [...FIELDS.map((k) => [k, data[k]]), ['received_at', meta.received_at], ['country', meta.country]].filter(([, v]) => v);
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<table cellpadding="6" style="border-collapse:collapse;font:14px sans-serif">${rows
    .map(([k, v]) => `<tr><td style="color:#666;vertical-align:top">${esc(k)}</td><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`)
    .join('')}</table>`;

  await env.EMAIL.send({
    from: { email: env.INQUIRY_FROM, name: 'Proposal.Photo website' },
    to: env.INQUIRY_TO.split(',').map((s) => s.trim()).filter(Boolean),
    replyTo: data.email, // "Reply" in the inbox answers the client directly
    subject: `New inquiry: ${oneLine(name)}${data.date ? ` · ${data.date}` : ''}${where ? ` · ${oneLine(where)}` : data.intent === 'help' ? ' · help me choose' : ''}`,
    text,
    html,
  });
}

// Telegram message limit is 4096 characters. Long values are shortened; the full copy is in D1 and the email.
const TG_LIMIT = 3800;
const TG_FIELD_MAX = 1200;

async function telegram(env, data, meta) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return false;
  const name = data.first_name;
  const where = data.spot === 'Somewhere else' ? data.spot_other : data.spot;
  const rows = [...FIELDS.map((k) => [k, data[k]]), ['received_at', meta.received_at], ['country', meta.country]].filter(([, v]) => v);
  let text = `<b>New inquiry: ${esc(name)}</b>\n`;
  for (const [k, v] of rows) {
    const value = v.length > TG_FIELD_MAX ? `${v.slice(0, TG_FIELD_MAX)}…` : v;
    const line = `\n<b>${esc(k)}:</b> ${esc(value)}`;
    if (text.length + line.length > TG_LIMIT) {
      text += '\n\n… more in the email';
      break;
    }
    text += line;
  }

  const chats = env.TELEGRAM_CHAT_ID.split(',').map((s) => s.trim()).filter(Boolean);
  const sent = await Promise.allSettled(
    chats.map(async (chat_id) => {
      const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }),
      });
      // The token is part of the URL: never log the URL, only Telegram's answer
      if (!res.ok) throw new Error(`Telegram ${res.status} for chat ${chat_id}: ${(await res.text()).slice(0, 200)}`);
    }),
  );
  const failed = sent.filter((r) => r.status === 'rejected');
  if (failed.length === sent.length) throw new Error(failed.map((r) => r.reason?.message).join('; ') || 'Telegram: no chat id');
  for (const r of failed) console.error('inquiry:', r.reason?.message);
  return true;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** For the email subject: no line breaks, not endless. */
const oneLine = (s) => String(s).replace(/\s+/g, ' ').slice(0, 80);

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

function redirect(url, path) {
  return new Response(null, { status: 303, headers: { Location: new URL(path, url.origin).href, 'Cache-Control': 'no-store' } });
}

function errorPage(message, status) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Request not sent</title>
<style>body{font:17px/1.6 Georgia,serif;max-width:36rem;margin:15vh auto;padding:0 1rem;color:#1d1a17;background:#f6f2ec}a{color:#8c3b2a}</style></head>
<body><h1>Request not sent</h1><p>${esc(message)}</p><p><a href="javascript:history.back()">← Back to the form</a></p></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
