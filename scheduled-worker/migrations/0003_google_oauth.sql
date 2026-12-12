CREATE TABLE IF NOT EXISTS google_oauth_accounts (
  owner_hash TEXT PRIMARY KEY,
  token_cipher TEXT NOT NULL,
  token_iv TEXT NOT NULL,
  scopes_json TEXT NOT NULL DEFAULT '[]',
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS google_oauth_sessions (
  session_hash TEXT PRIMARY KEY,
  owner_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (owner_hash) REFERENCES google_oauth_accounts(owner_hash) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS google_oauth_sessions_owner ON google_oauth_sessions(owner_hash);
CREATE INDEX IF NOT EXISTS google_oauth_sessions_expiry ON google_oauth_sessions(expires_at);

CREATE TABLE IF NOT EXISTS google_oauth_pending (
  state_hash TEXT PRIMARY KEY,
  verifier_cipher TEXT NOT NULL,
  verifier_iv TEXT NOT NULL,
  nonce TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS google_oauth_pending_expiry ON google_oauth_pending(expires_at);
