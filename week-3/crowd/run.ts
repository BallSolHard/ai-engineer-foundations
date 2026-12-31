// Runs when you type: npm run crowd
//
// It gives your Phoenix the database it'll have next year: 10,000 learners, and one and a half million sessions.
// Then it behaves like eight o'clock in the evening. Learners open Phoenix, and we time how long they wait.
//
// To start again with a new database: npm run crowd -- --fresh

import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const here = import.meta.dirname;
const phoenix = join(here, "../../phoenix");
const file = join(here, "crowd.db");
const port = 3111;
const learners = 10_000, sessionsEach = 150, seconds = 8, arrivalsASecond = 35; // 35 learners, 2 requests each: the 70 a second in the brief
let answered = 0; // How many learners have their page so far?

export function howItLooks(db: DatabaseSync): string {
  return String(db.prepare("EXPLAIN QUERY PLAN SELECT id, learner_id, topic, minutes, day FROM sessions WHERE learner_id = ? ORDER BY day DESC, id DESC").all(1)[0]?.detail);
}

if (process.argv[1]?.endsWith("run.ts")) await main();

async function main() {
  if (process.argv.includes("--fresh")) for (const end of ["", "-wal", "-shm", "-journal"]) rmSync(file + end, { force: true });
  const program = start();
  try {
    await untilItAnswers();
    const db = new DatabaseSync(file);
    if ((db.prepare("SELECT COUNT(*) AS n FROM learners").get() as { n: number }).n < learners) fillIt(db);
    const plan = howItLooks(db);
    db.close();
    const megabytes = Math.round(statSync(file).size / 1_000_000);

    console.log(`\nIt's eight o'clock. ${arrivalsASecond} learners a second open Phoenix, for ${seconds} seconds.\n`);
    const waits = await eightOClock();
    const sorted = waits.map((w) => w ?? Infinity).sort((a, b) => a - b);
    const half = sorted[Math.floor(sorted.length * 0.5)], slow = sorted[Math.floor(sorted.length * 0.95)];
    const lost = waits.filter((w) => w === null).length;
    const say = (ms: number) => (ms === Infinity ? "more than 20 seconds" : ms < 1000 ? `${Math.round(ms)} thousandths of a second` : `${(ms / 1000).toFixed(1)} seconds`);

    console.log(`Half of them waited less than ${say(half)}.`);
    console.log(`The slowest 1 in 20 waited more than ${say(slow)}.`);
    if (lost) console.log(`${lost} of them never got a page.`);

    const scans = plan.startsWith("SCAN");
    console.log(`\nWe asked the database how it finds one learner's sessions. It said:\n\n  ${plan}\n`);
    console.log(scans
      ? `SCAN means that it reads every row, from the first one to the last. That's ${(learners * sessionsEach).toLocaleString("en-US")} rows, to find ${sessionsEach}. And it does that every time.`
      : "SEARCH means that it goes straight to the right place.");
    console.log(`\nThe database file is ${megabytes} MB.`);

    // Your proof. Commit this file with your ticket.
    const results = join(here, "results.json");
    const all = existsSync(results) ? JSON.parse(readFileSync(results, "utf8")) : {};
    all[scans ? "before" : "after"] = { theDatabaseSays: plan, halfWaitedMs: Math.round(half === Infinity ? 20_000 : half), slowestOneIn20Ms: Math.round(slow === Infinity ? 20_000 : slow), megabytes };
    writeFileSync(results, JSON.stringify(all, null, 2) + "\n");
    if (all.before && all.after) {
      console.log("\n                         before       after");
      console.log(`  The slowest 1 in 20    ${(all.before.slowestOneIn20Ms / 1000).toFixed(1).padStart(5)} s   ${(all.after.slowestOneIn20Ms / 1000).toFixed(3).padStart(7)} s`);
      console.log(`  The database file      ${String(all.before.megabytes).padStart(5)} MB   ${String(all.after.megabytes).padStart(6)} MB`);
    } else if (scans) console.log("\nNow fix it, and run this again.");
  } finally {
    program.kill("SIGKILL");
  }
  process.exit(0);
}

function start() {
  const program = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", join(phoenix, "server.ts")], {
    env: { ...process.env, PORT: String(port), HOST: "127.0.0.1", PHOENIX_DB: file, PHOENIX_TABLE: "" }, stdio: ["ignore", "ignore", "inherit"],
  });
  program.on("exit", (code) => { if (code) { console.error("\nPhoenix stopped. Does npm start work?"); process.exit(1); } });
  return program;
}

async function untilItAnswers() {
  for (let i = 0; i < 300; i++) {
    try { await fetch(`http://127.0.0.1:${port}/health`); return; } catch { await new Promise((done) => setTimeout(done, 100)); }
  }
  throw new Error("Phoenix didn't start");
}

function fillIt(db: DatabaseSync) {
  console.log("Making a year of learners. This happens once, and it takes a few seconds...");
  const topics = ["Fractions", "Cell biology", "The Cold War", "French verbs", "Atoms", "Poetry", "Forces", "Ratios"];
  db.exec("PRAGMA synchronous = OFF; BEGIN");
  const learner = db.prepare("INSERT OR IGNORE INTO learners (id, name, pass) VALUES (?, ?, ?)");
  for (let id = 1; id <= learners; id++) learner.run(id, `Learner ${id}`, `crowd-${id}`);
  const session = db.prepare("INSERT INTO sessions (learner_id, topic, minutes, day) VALUES (?, ?, ?, ?)");
  const start = Date.now();
  // Everybody's sessions are mixed together, in the order that they were saved. That's how a real table looks.
  for (let ago = sessionsEach; ago > 0; ago--) {
    const day = new Date(start - ago * 2 * 86_400_000).toISOString().slice(0, 10);
    for (let id = 1; id <= learners; id++) session.run(id, topics[(id + ago) % topics.length], 5 + ((id * ago) % 55), day);
  }
  db.exec("COMMIT");
}

// Every learner opens Phoenix: their name and streak first, and then their sessions.
async function eightOClock(): Promise<(number | null)[]> {
  const people = ["amara", "ben", "chloe", "diego", "esi", "farah", "grace", "hugo"];
  const visits: Promise<number | null>[] = [];
  const since = performance.now();
  for (let i = 0; i < seconds * arrivalsASecond; i++) {
    const late = since + (i * 1000) / arrivalsASecond - performance.now();
    if (late > 0) await new Promise((done) => setTimeout(done, late));
    visits.push(visit(people[i % people.length]));
    if ((i + 1) % (arrivalsASecond * 2) === 0) console.log(`  ${String((i + 1) / arrivalsASecond).padStart(2)} seconds in: ${visits.length} have arrived, and ${answered} have their page`);
  }
  return Promise.all(visits);
}

async function visit(who: string): Promise<number | null> {
  const started = performance.now();
  try {
    for (const path of ["/api/me", "/api/sessions"]) {
      const answer = await fetch(`http://127.0.0.1:${port}${path}`, { headers: { authorization: `pass-${who}` }, signal: AbortSignal.timeout(20_000) });
      await answer.text();
    }
    answered++;
    return performance.now() - started;
  } catch {
    return null;
  }
}
