-- The learners table, the way it is in release 2. It's in phoenix/database.ts.

CREATE TABLE IF NOT EXISTS learners (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  pass TEXT NOT NULL UNIQUE,
  last_studied TEXT
);
