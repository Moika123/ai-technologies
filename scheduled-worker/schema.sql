CREATE TABLE IF NOT EXISTS scheduled_tasks (
  id TEXT PRIMARY KEY,
  owner_hash TEXT NOT NULL,
  prompt TEXT NOT NULL,
  run_at INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('scheduled', 'running', 'complete', 'failed')),
  result TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  claimed_at INTEGER,
  finished_at INTEGER
);

CREATE INDEX IF NOT EXISTS scheduled_tasks_due ON scheduled_tasks(status, run_at);
CREATE INDEX IF NOT EXISTS scheduled_tasks_owner ON scheduled_tasks(owner_hash, created_at DESC);

CREATE TABLE IF NOT EXISTS scheduled_usage (
  day TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0
);
