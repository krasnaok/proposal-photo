// Cloudflare Worker: handles only the admin sign-in via GitHub (OAuth for Decap CMS).
// All other URLs are regular static site files; the Worker doesn't touch them
// (see assets.run_worker_first in wrangler.jsonc).
//
// Secrets are set in Cloudflare (Settings → Variables and Secrets), not in the code:
//   GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET — from the GitHub OAuth App.
//
// Flow: the admin opens a /oauth/auth window → GitHub → /oauth/callback →
// the window passes the access token back to the admin (only to our own origins).

const SCOPE = 'public_repo,read:user';
const STATE_COOKIE = 'oauth_state';

// Origins the admin is allowed to receive the access token on
const ALLOWED_ORIGINS = [
  /^https:\/\/(www\.)?proposal\.photo$/,
  /^https:\/\/([a-z0-9-]+-)?proposal-photo\.krasnaok\.workers\.dev$/,
  /^http:\/\/localhost:\d+$/,
];
const isAllowed = (origin) => ALLOWED_ORIGINS.some((re) => re.test(origin));

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/oauth/auth') return auth(url, env);
    if (url.pathname === '/oauth/callback') return callback(request, url, env);
    return env.ASSETS.fetch(request);
  },
};

function auth(url, env) {
  if (!env.GITHUB_CLIENT_ID) return text('Sign-in is not configured: GITHUB_CLIENT_ID is missing', 500);
  const state = crypto.randomUUID();
  const gh = new URL('https://github.com/login/oauth/authorize');
  gh.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  gh.searchParams.set('redirect_uri', `${url.origin}/oauth/callback`);
  gh.searchParams.set('scope', SCOPE);
  gh.searchParams.set('state', state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: gh.href,
      'Set-Cookie': `${STATE_COOKIE}=${state}; Path=/oauth; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      'Cache-Control': 'no-store',
    },
  });
}

async function callback(request, url, env) {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookie = (request.headers.get('Cookie') || '').match(new RegExp(`${STATE_COOKIE}=([\\w-]+)`))?.[1];
  if (!code || !state || state !== cookie) return page('error', { message: 'Sign-in could not be verified. Close this window and try again.' });

  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'proposal-photo-admin' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/oauth/callback`,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.access_token) return page('error', { message: data.error_description || 'GitHub did not grant access.' });
  return page('success', { token: data.access_token, provider: 'github' });
}

// Decap CMS protocol: the window announces "authorizing:github", the admin replies,
// and the window sends the result only to the admin's origin (if it's on the allowlist).
function page(status, payload) {
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex">
<title>Signing in…</title></head><body><p id="m">Finishing sign-in…</p><script>
(function () {
  var allowed = ${JSON.stringify(ALLOWED_ORIGINS.map((r) => r.source))}.map(function (s) { return new RegExp(s); });
  var msg = ${JSON.stringify(message).replace(/</g, '\\u003c')};
  function onMessage(e) {
    if (!allowed.some(function (re) { return re.test(e.origin); })) return;
    window.removeEventListener('message', onMessage);
    window.opener.postMessage(msg, e.origin);
    setTimeout(function () { window.close(); }, 300);
  }
  if (!window.opener) { document.getElementById('m').textContent = 'Open the admin and click "Login with GitHub".'; return; }
  window.addEventListener('message', onMessage);
  window.opener.postMessage('authorizing:github', '*');
})();
</script></body></html>`;
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'Set-Cookie': `${STATE_COOKIE}=; Path=/oauth; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
    },
  });
}

function text(body, status = 200) {
  return new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}
