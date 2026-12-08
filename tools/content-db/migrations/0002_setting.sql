-- Setting type of a shoot (2026-12-08): spot | restaurant | home | boat | venue.
-- Existing shoots become "spot"; the manager changes the few that are not.
ALTER TABLE proposals ADD COLUMN setting TEXT NOT NULL DEFAULT 'spot';
