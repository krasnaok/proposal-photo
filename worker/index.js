// Cloudflare Worker: handles ONLY the inquiry form (POST /api/inquiry).
// All other URLs are static site files (see assets.run_worker_first in wrangler.jsonc).
//
// Every inquiry is:
//   1. saved to the D1 database "proposal-photo-inquiries" (binding DB) — so nothing is lost;
//   2. emailed to INQUIRY_TO via Cloudflare Email Service (binding EMAIL; free when
//      sending to a verified address in our Cloudflare account);
//   3. copied to Telegram via a bot (optional: only if TELEGRAM_BOT_TOKEN and
//      TELEGRAM_CHAT_ID are set);
//   4. answered with a redirect to /thank-you/.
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

// Stable field keys (spec, section 5) — mapped to a CRM later. Don't rename.
const FIELDS = [
  'first_name', 'last_name', 'email', 'phone', 'contact_pref', 'proposal_date', 'location',
  'visiting', 'need_location_help', 'booking_for_other', 'privacy', 'package', 'extras', 'idea',
  'source', 'page_url', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
];
const REQUIRED = ['first_name', 'email', 'phone'];
const MAX_LEN = 3000;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/inquiry' || url.pathname === '/api/inquiry/') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
      return inquiry(request, env, ctx, url);
    }
    return env.ASSETS.fetch(request);
  },
};

async function inquiry(request, env, ctx, url) {
  // Only our own pages may post here
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return errorPage('This form can only be sent from our website.', 403);

  let form;
  try {
    form = await request.formData();
  } catch {
    return errorPage('We could not read the form. Please try again.', 400);
  }

  // Spam trap filled in -> pretend success, store nothing
  if ((form.get('website') || '').toString().trim()) return redirect(url, '/thank-you/');

  const data = {};
  for (const key of FIELDS) {
    const values = form.getAll(key).map((v) => v.toString().trim().slice(0, MAX_LEN)).filter(Boolean);
    data[key] = key === 'extras' ? values.join(', ') : (values[0] ?? '');
  }
  const missing = REQUIRED.filter((k) => !data[k]);
  if (missing.length || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return errorPage('Please fill in your name, a valid email and phone, then send the form again.', 400);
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
    return errorPage('Sorry — something went wrong on our side and your request was not sent. Please email us directly.', 500);
  }
  return redirect(url, '/thank-you/');
}

async function save(env, data, meta) {
  if (!env.DB) throw new Error('D1 binding DB is not configured');
  // The table is created on first use (same as migrations/0001_inquiries.sql)
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS inquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, received_at TEXT NOT NULL, email TEXT NOT NULL, name TEXT NOT NULL, data TEXT NOT NULL, country TEXT)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS inquiries_received_at ON inquiries (received_at)'),
  ]);
  await env.DB.prepare('INSERT INTO inquiries (received_at, email, name, data, country) VALUES (?, ?, ?, ?, ?)')
    .bind(meta.received_at, data.email, `${data.first_name} ${data.last_name}`.trim(), JSON.stringify({ ...data, ...meta }), meta.country)
    .run();
}

async function email(env, data, meta) {
  if (!env.EMAIL || !env.INQUIRY_TO || !env.INQUIRY_FROM) throw new Error('Email is not configured (EMAIL binding / INQUIRY_TO / INQUIRY_FROM)');
  const name = `${data.first_name} ${data.last_name}`.trim();
  const rows = [...FIELDS.map((k) => [k, data[k]]), ['received_at', meta.received_at], ['country', meta.country]].filter(([, v]) => v);
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<table cellpadding="6" style="border-collapse:collapse;font:14px sans-serif">${rows
    .map(([k, v]) => `<tr><td style="color:#666;vertical-align:top">${esc(k)}</td><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`)
    .join('')}</table>`;

  await env.EMAIL.send({
    from: { email: env.INQUIRY_FROM, name: 'Proposal.Photo website' },
    to: env.INQUIRY_TO.split(',').map((s) => s.trim()).filter(Boolean),
    replyTo: data.email, // "Reply" in the inbox answers the client directly
    subject: `New inquiry: ${name}${data.proposal_date ? ` · ${data.proposal_date}` : ''}${data.location ? ` · ${data.location}` : ''}`,
    text,
    html,
  });
}

// Telegram message limit is 4096 characters; long "idea" texts are cut, the full copy is in D1 and the email.
const TG_LIMIT = 4000;

async function telegram(env, data, meta) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return false;
  const name = `${data.first_name} ${data.last_name}`.trim();
  const rows = [...FIELDS.map((k) => [k, data[k]]), ['received_at', meta.received_at], ['country', meta.country]].filter(([, v]) => v);
  let text = `<b>New inquiry: ${esc(name)}</b>\n\n${rows.map(([k, v]) => `<b>${esc(k)}:</b> ${esc(v)}`).join('\n')}`;
  if (text.length > TG_LIMIT) text = `${text.slice(0, TG_LIMIT)}… (cut, full text in the email)`;
  // Cutting could break an HTML tag or entity; send as plain text in that case
  const plain = text.length >= TG_LIMIT;

  const chats = env.TELEGRAM_CHAT_ID.split(',').map((s) => s.trim()).filter(Boolean);
  const sent = await Promise.allSettled(
    chats.map(async (chat_id) => {
      const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id,
          text: plain ? text.replace(/<\/?b>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (m, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e]) : text,
          ...(plain ? {} : { parse_mode: 'HTML' }),
          link_preview_options: { is_disabled: true },
        }),
      });
      // The token is part of the URL: never log the URL, only Telegram's answer
      if (!res.ok) throw new Error(`Telegram ${res.status} for chat ${chat_id}: ${(await res.text()).slice(0, 200)}`);
    }),
  );
  const failed = sent.filter((r) => r.status === 'rejected');
  if (failed.length === sent.length) throw new Error(failed.map((r) => r.reason?.message).join('; '));
  for (const r of failed) console.error('inquiry:', r.reason?.message);
  return true;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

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
