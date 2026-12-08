// Content DB schema: the three collections, their fields and the allowed values.
// Shared by the Worker (src/index.js) and the scripts (scripts/*.mjs), so the
// rules are checked the same way on save and on import.
// The status / consent / decor values and the mood list come from the
// proposal.photo content DB handoff (2026-12-01) — keep them as they are.

export const MOODS = [
  'Iconic New York', 'By the water', 'Just the two of us', 'Rooftop',
  'Rain or snow', 'Holiday season', 'Spring bloom', 'Sunset',
  'Skyline view', 'In the park', 'On the beach', 'After dark',
  'Indoor', // added 2026-12-02: proposals made inside (restaurant, hotel, museum…)
  'On the boat', // added 2026-12-02: proposals on a boat or yacht
];

export const STATUS = {
  val: 'Validation',        // added automatically, Eugene checks it
  valx: 'Validation X',     // "x" at the start of the gallery title: check publication rights
  check: 'Check',           // possible duplicate or gallery unavailable (see notes)
  raw: 'Links only',
  int: 'Needs interview',
  ready: 'Ready to publish',
  pub: 'Published',
};
export const CONSENT = { ask: 'Not asked', yes: 'Yes, can publish', initials: 'Initials only', no: 'No' };
export const DECOR = { unknown: 'Not marked', yes: 'Had decor', no: 'No decor' };
// Setting type (added 2026-12-08): where the proposal happened. "spot" = a public place another
// couple can go to (goes to location pages); the rest go to their own pages (restaurant, boat…).
export const SETTING = { spot: 'Spot', restaurant: 'Restaurant', home: 'At home', boat: 'Boat', venue: 'Venue' };
export const PERMIT = { unknown: "Don't know", no: 'Not needed', yes: 'Needed' };

// type: text | longtext | date | url | list (string[]) | moods (string[] from MOODS)
//       | urls (string[] of URLs) | int | enum (values in `values`) | ref (id of a record)
// col: SQL column name when it differs from the key.
export const COLLECTIONS = {
  proposals: {
    fields: {
      date: { type: 'date' },
      proposer: { type: 'text' },
      partner: { type: 'text' },
      place: { type: 'text' },
      setting: { type: 'enum', values: SETTING, default: 'spot' },
      spot: { type: 'ref' },
      tags: { type: 'moods' },
      decor: { type: 'enum', values: DECOR, default: 'unknown' },
      gallery: { type: 'url' },
      videos: { type: 'urls' },
      consent: { type: 'enum', values: CONSENT, default: 'ask' },
      status: { type: 'enum', values: STATUS, default: 'raw' },
      met: { type: 'longtext' },
      knew: { type: 'longtext' },
      ring: { type: 'text' },
      cover: { type: 'longtext' },
      notes: { type: 'longtext' },
    },
  },
  spots: {
    fields: {
      name: { type: 'text', required: true },
      slug: { type: 'text' },
      district: { type: 'ref' },
      tags: { type: 'moods' },
      best: { type: 'text' },
      crowds: { type: 'text' },
      rain: { type: 'text' },
      permit: { type: 'enum', values: PERMIT, default: 'unknown' },
      photos: { type: 'url' },
      notes: { type: 'longtext' },
    },
  },
  districts: {
    fields: {
      name: { type: 'text', required: true },
      slug: { type: 'text' },
      intro: { type: 'text' },
      cover: { type: 'url' },
      order: { type: 'int', col: 'sort_order' },
    },
  },
};

export const ID_RE = /^[A-Za-z0-9_-]{1,100}$/;
const MAX = { text: 300, longtext: 10000 };

export const col = (coll, key) => COLLECTIONS[coll].fields[key].col || key;

/**
 * Check and clean one record. Only known fields are kept; fields that are not
 * in `input` are left out (so an update does not touch them).
 * Returns { ok: true, value } or { ok: false, error }.
 */
export function clean(coll, input, { partial = false } = {}) {
  const def = COLLECTIONS[coll];
  if (!def) return { ok: false, error: `Unknown collection: ${coll}` };
  if (!input || typeof input !== 'object') return { ok: false, error: 'Record must be an object' };
  const out = {};
  for (const [key, f] of Object.entries(def.fields)) {
    if (!(key in input)) {
      if (partial) continue;
      if (f.required) return { ok: false, error: `${key} is required` };
      out[key] = f.type === 'int' ? null : ['moods', 'urls', 'list'].includes(f.type) ? [] : f.default ?? '';
      continue;
    }
    let v = input[key];
    switch (f.type) {
      case 'text': case 'longtext': case 'ref':
        v = String(v ?? '').trim();
        if (v.length > MAX[f.type === 'ref' ? 'text' : f.type]) return { ok: false, error: `${key} is too long` };
        if (f.type === 'ref' && v && !ID_RE.test(v)) return { ok: false, error: `${key} is not a valid id` };
        if (f.required && !v) return { ok: false, error: `${key} is required` };
        break;
      case 'date':
        v = String(v ?? '').trim();
        if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return { ok: false, error: `${key} must be YYYY-MM-DD` };
        break;
      case 'url':
        v = String(v ?? '').trim();
        if (v && !/^https:\/\/\S+$/i.test(v)) return { ok: false, error: `${key} must be an https:// link` };
        if (v.length > 1000) return { ok: false, error: `${key} is too long` };
        break;
      case 'urls': case 'moods': case 'list': {
        const arr = Array.isArray(v) ? v : String(v ?? '').split(/\s*\n\s*/);
        v = [...new Set(arr.map((s) => String(s ?? '').trim()).filter(Boolean))];
        if (v.length > 50) return { ok: false, error: `${key}: too many items` };
        if (f.type === 'urls' && v.some((u) => !/^https:\/\/\S+$/i.test(u) || u.length > 1000)) return { ok: false, error: `${key}: every link must start with https://` };
        if (f.type === 'moods') { const bad = v.find((m) => !MOODS.includes(m)); if (bad) return { ok: false, error: `Unknown mood: ${bad}` }; }
        break;
      }
      case 'int':
        if (v === '' || v == null) { v = null; break; }
        v = Number(v);
        if (!Number.isInteger(v) || v < -100000 || v > 100000) return { ok: false, error: `${key} must be a whole number` };
        break;
      case 'enum':
        v = String(v ?? '').trim() || f.default;
        if (!(v in f.values)) return { ok: false, error: `${key}: unknown value "${v}"` };
        break;
    }
    out[key] = v;
  }
  return { ok: true, value: out };
}

/** Record → SQL values (arrays are stored as JSON text). */
export function toRow(coll, rec) {
  const row = {};
  for (const [key, f] of Object.entries(COLLECTIONS[coll].fields)) {
    if (!(key in rec)) continue;
    row[col(coll, key)] = ['moods', 'urls', 'list'].includes(f.type) ? JSON.stringify(rec[key]) : rec[key];
  }
  return row;
}

/** SQL row → record. */
export function fromRow(coll, row) {
  const rec = { id: row.id };
  for (const [key, f] of Object.entries(COLLECTIONS[coll].fields)) {
    let v = row[col(coll, key)];
    if (['moods', 'urls', 'list'].includes(f.type)) { try { v = JSON.parse(v || '[]'); } catch { v = []; } }
    rec[key] = v ?? (f.type === 'int' ? null : '');
  }
  rec.created_at = row.created_at; rec.updated_at = row.updated_at; rec.updated_by = row.updated_by;
  return rec;
}
