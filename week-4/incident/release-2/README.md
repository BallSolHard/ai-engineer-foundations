# PHX-419 · Remember when each learner last studied

**From:** Sam. **Reviewed by:** nobody yet. It was a small one, and it was nearly dinner.

So that we can send a kind message to learners who've stopped, Phoenix now remembers the last day that each one studied.

**What changed**

- `phoenix/database.ts`: the `learners` table has a new column, called `last_studied`
- `phoenix/sessions.ts`: before a session is saved, Phoenix writes today's date in that column

**How I know it works:** all the tests pass.
