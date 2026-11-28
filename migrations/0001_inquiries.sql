-- Copy of every inquiry (D1 database "proposal-photo-inquiries").
-- Apply: npx wrangler d1 migrations apply proposal-photo-inquiries --remote
CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  received_at TEXT NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  data TEXT NOT NULL, -- all fields as JSON (stable keys, see worker/index.js)
  country TEXT
);
CREATE INDEX IF NOT EXISTS inquiries_received_at ON inquiries (received_at);
