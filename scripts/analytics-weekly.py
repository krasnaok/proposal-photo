#!/usr/bin/env python3
"""Weekly analytics snapshot: Google Analytics 4 + Search Console -> private/analytics/.

Read-only. Auth: Application Default Credentials made by
`gcloud auth application-default login --impersonate-service-account=ga-reader@...`
(service account `ga-reader`, Viewer in GA4, Restricted in Search Console).
Setup and how to re-login: docs/how-to-analytics.md.

Usage: python3 scripts/analytics-weekly.py [--end YYYY-MM-DD]
Writes private/analytics/<end-date>.json and private/analytics/<end-date>.md (Mac mini only, not in git).
"""
import argparse
import datetime as dt
import json
import subprocess
import urllib.request
from pathlib import Path

GA_PROPERTY = '430205065'  # proposal.photo
GSC_SITE = 'sc-domain:proposal.photo'
QUOTA_PROJECT = 'proposal-photo-analytics'
GCLOUD = '/opt/homebrew/bin/gcloud'
OUT = Path(__file__).resolve().parent.parent / 'private' / 'analytics'


def token() -> str:
    return subprocess.check_output([GCLOUD, 'auth', 'application-default', 'print-access-token'], text=True).strip()


def post(url: str, body: dict, tok: str) -> dict:
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method='POST', headers={
        'Authorization': f'Bearer {tok}', 'x-goog-user-project': QUOTA_PROJECT, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def ga(tok, start, end, metrics, dims=(), limit=20, order=None):
    body = {'dateRanges': [{'startDate': str(start), 'endDate': str(end)}],
            'metrics': [{'name': m} for m in metrics], 'dimensions': [{'name': d} for d in dims], 'limit': limit}
    if order:
        body['orderBys'] = [{'metric': {'metricName': order}, 'desc': True}]
    r = post(f'https://analyticsdata.googleapis.com/v1beta/properties/{GA_PROPERTY}:runReport', body, tok)
    rows = []
    for row in r.get('rows', []):
        d = {k: v['value'] for k, v in zip(dims, row.get('dimensionValues', []))}
        d.update({k: float(v['value']) for k, v in zip(metrics, row['metricValues'])})
        rows.append(d)
    return rows


def gsc(tok, start, end, dims=(), limit=25):
    body = {'startDate': str(start), 'endDate': str(end), 'dimensions': list(dims), 'rowLimit': limit}
    url = f'https://searchconsole.googleapis.com/webmasters/v3/sites/{urllib.parse.quote(GSC_SITE, safe="")}/searchAnalytics/query'
    rows = post(url, body, tok).get('rows', [])
    return [{**{d: k for d, k in zip(dims, r.get('keys', []))}, 'clicks': r['clicks'], 'impressions': r['impressions'],
             'ctr': round(r['ctr'] * 100, 2), 'position': round(r['position'], 1)} for r in rows]


def pct(a, b):
    return '—' if not b else f'{(a - b) / b * 100:+.0f}%'


def main():
    import urllib.parse  # noqa: F401  (used in gsc)
    ap = argparse.ArgumentParser()
    ap.add_argument('--end', help='last day of the week (default: yesterday)')
    a = ap.parse_args()
    end = dt.date.fromisoformat(a.end) if a.end else dt.date.today() - dt.timedelta(days=1)
    start = end - dt.timedelta(days=6)
    prev = (start - dt.timedelta(days=7), start - dt.timedelta(days=1))
    year = (start - dt.timedelta(days=364), end - dt.timedelta(days=364))
    # Search Console data lags ~3 days.
    g_end = min(end, dt.date.today() - dt.timedelta(days=3))
    g_start = g_end - dt.timedelta(days=6)
    g_prev = (g_start - dt.timedelta(days=7), g_start - dt.timedelta(days=1))

    tok = token()
    M = ['activeUsers', 'newUsers', 'sessions', 'keyEvents', 'eventCount', 'engagementRate']
    tot = lambda s, e: (ga(tok, s, e, M) or [{m: 0.0 for m in M}])[0]
    snap = {
        'week': [str(start), str(end)],
        'ga': {
            'totals': {'this': tot(start, end), 'prev': tot(*prev), 'last_year': tot(*year)},
            'channels': ga(tok, start, end, ['sessions', 'keyEvents'], ['sessionDefaultChannelGroup'], order='sessions'),
            'landing_pages': ga(tok, start, end, ['sessions', 'keyEvents'], ['landingPage'], order='sessions'),
            'key_events': ga(tok, start, end, ['keyEvents'], ['eventName'], order='keyEvents'),
            'sources': ga(tok, start, end, ['sessions', 'keyEvents'], ['sessionSource'], order='sessions'),
            'devices': ga(tok, start, end, ['sessions', 'keyEvents'], ['deviceCategory'], order='sessions'),
        },
        'gsc': {
            'week': [str(g_start), str(g_end)],
            'totals': {'this': (gsc(tok, g_start, g_end) or [{}])[0], 'prev': (gsc(tok, *g_prev) or [{}])[0]},
            'queries': gsc(tok, g_start, g_end, ['query'], 50),
            'pages': gsc(tok, g_start, g_end, ['page'], 30),
        },
    }
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f'{end}.json').write_text(json.dumps(snap, indent=1, ensure_ascii=False))

    t, p, y = (snap['ga']['totals'][k] for k in ('this', 'prev', 'last_year'))
    gt, gp = snap['gsc']['totals']['this'], snap['gsc']['totals']['prev']
    lines = [f'# Analytics {start} – {end}', '', '## Google Analytics (vs previous week / same week last year)', '',
             '| Metric | This week | Prev | Δ | Last year | Δ |', '|---|---|---|---|---|---|']
    for m in M:
        f = (lambda v: f'{v * 100:.0f}%') if m == 'engagementRate' else (lambda v: f'{v:.0f}')
        lines.append(f'| {m} | {f(t[m])} | {f(p[m])} | {pct(t[m], p[m])} | {f(y[m])} | {pct(t[m], y[m])} |')
    lines += ['', f'## Search Console ({g_start} – {g_end})', '', '| Metric | This week | Prev | Δ |', '|---|---|---|---|']
    for m in ('clicks', 'impressions', 'ctr', 'position'):
        lines.append(f'| {m} | {gt.get(m, 0)} | {gp.get(m, 0)} | {pct(gt.get(m, 0), gp.get(m, 0))} |')
    lines += ['', '### Top queries', '', '| Query | Clicks | Impr. | Pos. |', '|---|---|---|---|']
    lines += [f"| {r['query']} | {r['clicks']} | {r['impressions']} | {r['position']} |" for r in sorted(snap['gsc']['queries'], key=lambda r: (-r['clicks'], -r['impressions']))[:15]]
    lines += ['', '### Top landing pages (GA)', '', '| Page | Sessions | Key events |', '|---|---|---|']
    lines += [f"| {r['landingPage']} | {r['sessions']:.0f} | {r['keyEvents']:.0f} |" for r in snap['ga']['landing_pages'][:10]]
    (OUT / f'{end}.md').write_text('\n'.join(lines) + '\n')
    print(f'Saved {OUT / f"{end}.md"}')


if __name__ == '__main__':
    import urllib.parse
    main()
