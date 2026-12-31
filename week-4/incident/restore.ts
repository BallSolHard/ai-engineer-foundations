// PHX-420: bring back only what was lost. Run it with: npm run restore
//
// The backup is from 6pm. Learners have saved more since then.
// If you replaced the whole database with the backup, you'd lose everything they did after 6pm.

import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { nameOf, type Session } from "./world.ts";

// Finish this one. It gets every session in the backup, and every session in the database right now.
// Give back the ones that are in the backup, and aren't in the database.
// Every session has its own id. Hint: current.some((session) => session.id === 104) says whether an id is there.
export function whatToRestore(backup: Session[], current: Session[]): Session[] {
  const missing: Session[] = [];
  return missing;
}

if (process.argv[1]?.endsWith("restore.ts")) {
  const world = join(import.meta.dirname, "world");
  if (!existsSync(world)) {
    console.log("There's nothing to restore yet. Start with: npm run incident");
    process.exit(0);
  }
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(join(world, "phoenix.db"));
  const backup: Session[] = JSON.parse(readFileSync(join(world, "backup-6pm.json"), "utf8"));
  const current = db.prepare("SELECT id, learner_id, topic, minutes, day FROM sessions").all() as Session[];
  const missing = whatToRestore(backup, current);

  console.log(`In the backup: ${backup.length}. In the database: ${current.length}. To bring back: ${missing.length}.`);
  for (const s of missing) console.log(`  ${s.id}  ${nameOf(s.learner_id)}  ${s.topic}`);
  if (!process.argv.includes("--yes")) {
    console.log("\nNothing has changed yet. If that list looks right, run: npm run restore -- --yes");
  } else {
    const save = db.prepare("INSERT INTO sessions (id, learner_id, topic, minutes, day) VALUES (?, ?, ?, ?, ?)");
    db.exec("BEGIN");
    try {
      for (const s of missing) save.run(s.id, s.learner_id, s.topic, s.minutes, s.day);
      db.exec("COMMIT");
      console.log("\nDone. Check it as the learner: open the page and choose Diego.");
    } catch {
      db.exec("ROLLBACK");
      console.log("\nStopped, and changed nothing. Some of those are already in the database. Your list should only have what's missing.");
    }
  }
}
