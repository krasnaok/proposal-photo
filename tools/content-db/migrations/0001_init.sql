-- Content DB (D1 database "proposal-photo-content"): shoots, spots, districts,
-- plus the people who can sign in. Arrays (tags, videos) are JSON text.
-- Apply: npm run content:migrate -- --remote   (or --local for testing)

CREATE TABLE IF NOT EXISTS proposals (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL DEFAULT '',          -- YYYY-MM-DD or ''
  proposer TEXT NOT NULL DEFAULT '',
  partner TEXT NOT NULL DEFAULT '',
  place TEXT NOT NULL DEFAULT '',         -- free text for now
  spot TEXT NOT NULL DEFAULT '',          -- spots.id, later
  tags TEXT NOT NULL DEFAULT '[]',        -- moods, JSON array
  decor TEXT NOT NULL DEFAULT 'unknown',
  gallery TEXT NOT NULL DEFAULT '',
  videos TEXT NOT NULL DEFAULT '[]',      -- JSON array of URLs
  consent TEXT NOT NULL DEFAULT 'ask',
  status TEXT NOT NULL DEFAULT 'raw',
  met TEXT NOT NULL DEFAULT '',
  knew TEXT NOT NULL DEFAULT '',
  ring TEXT NOT NULL DEFAULT '',
  cover TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS proposals_date ON proposals (date);

CREATE TABLE IF NOT EXISTS spots (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL DEFAULT '',
  district TEXT NOT NULL DEFAULT '',      -- districts.id
  tags TEXT NOT NULL DEFAULT '[]',
  best TEXT NOT NULL DEFAULT '',
  crowds TEXT NOT NULL DEFAULT '',
  rain TEXT NOT NULL DEFAULT '',
  permit TEXT NOT NULL DEFAULT 'unknown',
  photos TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS districts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL DEFAULT '',
  intro TEXT NOT NULL DEFAULT '',
  cover TEXT NOT NULL DEFAULT '',
  sort_order INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL DEFAULT ''
);

-- People who can sign in. Passwords are never stored, only PBKDF2 hashes (src/auth.js).
CREATE TABLE IF NOT EXISTS users (
  username TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  pass TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Signed-in browsers. Only the SHA-256 of the cookie token is stored.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  expires_at INTEGER NOT NULL             -- unix ms
);

-- Failed sign-ins, for the lockout after too many wrong passwords.
CREATE TABLE IF NOT EXISTS login_failures (
  key TEXT NOT NULL,                      -- "u:<username>" or "ip:<address>"
  at INTEGER NOT NULL                     -- unix ms
);
CREATE INDEX IF NOT EXISTS login_failures_key ON login_failures (key, at);
