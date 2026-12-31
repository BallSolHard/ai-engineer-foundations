// Sets the scene for the incident: two releases, a database, a backup from 6pm, and what's happened since.
//
// Release 1 is your own Phoenix, exactly as it is in the phoenix folder now.
// Release 2 is your Phoenix, with Sam's change in it. You can read his change in week-4/incident/release-2.

import { spawnSync } from "node:child_process";
import { cpSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { learners } from "../../phoenix/learners.ts";

export type Session = { id: number; learner_id: number; topic: string; minutes: number; day: string };

const phoenix = join(import.meta.dirname, "../../phoenix");
const idOf = (name: string) => learners.find((learner) => learner.name.toLowerCase() === name)!.id;
export const nameOf = (id: number) => learners.find((learner) => learner.id === id)?.name ?? `learner ${id}`;

export function makeReleases(folder: string) {
  for (const release of ["1", "2"]) {
    cpSync(phoenix, join(folder, "releases", release), { recursive: true, filter: (from) => !/node_modules|\.db|[\\/]tests$/.test(from) });
  }
  const two = join(folder, "releases/2");
  renameSync(join(two, "sessions.ts"), join(two, "saving.ts"));
  cpSync(join(import.meta.dirname, "release-2/sessions.ts"), join(two, "sessions.ts"));
  const file = join(two, "database.ts");
  const before = readFileSync(file, "utf8");
  const after = before.replace(/pass TEXT NOT NULL UNIQUE(,?)/, "pass TEXT NOT NULL UNIQUE,\n    last_studied TEXT$1");
  if (after === before) throw new Error("I can't find the learners table in phoenix/database.ts. Has it changed? git diff main phoenix/database.ts will tell you.");
  writeFileSync(file, after);
}

export async function makeWorld(folder: string) {
  makeReleases(folder);
  const file = join(folder, "phoenix.db");
  const made = spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", join(folder, "releases/1/database.ts")], { encoding: "utf8", env: { ...process.env, PHOENIX_DB: file } });
  if (made.status !== 0) throw new Error(`Your Phoenix couldn't make its database. Does npm start work?\n${made.stderr}`);

  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL");
  const save = db.prepare("INSERT INTO sessions (id, learner_id, topic, minutes, day) VALUES (?, ?, ?, ?, ?)");
  const day = (ago: number) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10);

  // Diego's been busy. With the two that he already had, that's six.
  ([[101, "Forces", 40, 5], [102, "Energy", 30, 4], [103, "Circuits", 45, 3], [104, "Magnets", 20, 2]] as const)
    .forEach(([id, topic, minutes, ago]) => save.run(id, idOf("diego"), topic, minutes, day(ago)));

  // The backup was taken at 6pm. It has everything up to then.
  writeFileSync(join(folder, "backup-6pm.json"), JSON.stringify(db.prepare("SELECT id, learner_id, topic, minutes, day FROM sessions ORDER BY id").all(), null, 2));

  // Between 6pm and 7pm, learners carried on.
  save.run(201, idOf("amara"), "Percentages", 15, day(0));
  save.run(202, idOf("ben"), "Enzymes", 25, day(0));

  // At 7:20pm, somebody "tidied up". Diego's work isn't in the database anymore.
  db.prepare("DELETE FROM sessions WHERE learner_id = ?").run(idOf("diego"));
  db.close();

  // What Phoenix wrote down earlier this evening. Release 1 until 7:02pm, then release 2.
  const today = new Date().toISOString().slice(0, 10);
  const people = ["amara", "ben", "chloe", "farah"];
  const lines: string[] = [];
  for (let minute = 0; minute < 54; minute++) {
    const release = minute < 32 ? "1" : "2"; // minute 0 is 6:30pm
    const post = minute % 3 === 1;
    const bad = post && release === "2";
    const time = `${today}T${String(18 + Math.floor((30 + minute) / 60)).padStart(2, "0")}:${String((30 + minute) % 60).padStart(2, "0")}:${String((minute * 17) % 60).padStart(2, "0")}.000Z`;
    lines.push(JSON.stringify({
      time, learner: people[minute % 4], method: post ? "POST" : "GET", path: "/api/sessions",
      status: bad ? 500 : post ? 201 : 200, ms: 2 + (minute % 5), ...(bad && { error: "no such column: last_studied" }), release, copy: String(1 + (minute % 2)),
    }));
  }
  writeFileSync(join(folder, "logs.jsonl"), lines.join("\n") + "\n");
}

// How far to move the clock, so that it carries on from the last line in the logs. The first time, that's 7:24pm.
export function eveningClock(logFile: string): number {
  const last = readFileSync(logFile, "utf8").trim().split("\n").at(-1) ?? "";
  return new Date(JSON.parse(last).time).getTime() + 30_000 - Date.now();
}
