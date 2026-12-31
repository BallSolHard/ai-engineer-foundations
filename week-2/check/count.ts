// Runs when you type: npm run practice count

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const top = join(import.meta.dirname, "../..");
const query = readFileSync(join(top, "week-2/practice/count/count.sql"), "utf8");
const answer = await countWith(query);
const again = await countWith(query, true);

console.log("\nHow many learners lost work?");
const right = answer === "3", every = right && again === "5";
console.log(`  ${right ? "✅" : "⬜"} Your SQL counts them`);
if (!right) console.log(answer === "5"
  ? "     It says 5. That's how many saves were lost. Support wants to know how many different learners. Look at COUNT(DISTINCT ...)."
  : `     It says ${answer}. It should give one number: how many different learners sent a save that we didn't keep.`);
console.log(`  ${every ? "✅" : "⬜"} It works on another day's data too`);
if (right && !every) console.log(`     We tried it on a day when 5 learners lost work, and it says ${again}. Match on learner_id, topic and day, and let the database do the counting.`);
console.log(every ? "\n🎉 All green. Now, a learner studies the same topic twice in one day, and only the second one's lost. Would your number notice?" : "\nChange week-2/practice/count/count.sql, and run this again.");
process.exit(every ? 0 : 1);

async function countWith(query: string, anotherDay = false) {
  const file = join(mkdtempSync(join(tmpdir(), "phoenix-")), "phoenix.db");
  const made = spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", "phoenix/database.ts"], { cwd: top, env: { ...process.env, PHOENIX_DB: file } });
  if (made.status !== 0) return "an error while making a test database";
  if (!query.replace(/--.*$/gm, "").trim()) return "nothing yet";
  try {
    const db = new DatabaseSync(file);
    if (anotherDay) {
      // Ben lost something, and so did Diego, who'd saved the same topic on another day.
      const request = db.prepare("INSERT INTO save_requests (learner_id, topic, minutes, day) VALUES (?, ?, ?, ?)");
      request.run(2, "Enzymes", 25, "2020-01-01");
      request.run(4, "French verbs", 20, "2020-01-01");
    }
    const row = db.prepare(query).get();
    return row ? Object.values(row).join(", ") : "no rows";
  } catch (error) {
    return `an error: ${(error as Error).message}`;
  }
}
