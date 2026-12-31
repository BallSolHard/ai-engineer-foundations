// Phoenix's database. It's one file called phoenix.db, and SQLite comes with Node.
// The first time Phoenix starts, this file creates the tables and adds some learners.

import { DatabaseSync } from "node:sqlite";
import { daysAgo } from "./days.ts";
import { learners } from "./learners.ts";

const file = process.env.PHOENIX_DB ?? new URL("phoenix.db", import.meta.url).pathname;
export const db = new DatabaseSync(decodeURIComponent(file));
db.exec("PRAGMA busy_timeout = 3000"); // If somebody else is writing, wait up to 3 seconds for your turn.

db.exec(`
  CREATE TABLE IF NOT EXISTS learners (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    pass TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY,
    learner_id INTEGER NOT NULL REFERENCES learners(id),
    topic TEXT NOT NULL,
    minutes INTEGER NOT NULL CHECK (minutes BETWEEN 1 AND 600),
    day TEXT NOT NULL,
    save_id TEXT UNIQUE
  );

  -- Every time a learner presses Save, we write down what they sent us.
  CREATE TABLE IF NOT EXISTS save_requests (
    id INTEGER PRIMARY KEY,
    learner_id INTEGER NOT NULL,
    topic TEXT NOT NULL,
    minutes INTEGER,
    day TEXT NOT NULL
  );
`);

const empty = db.prepare("SELECT COUNT(*) AS total FROM learners").get()!.total === 0;
if (empty) addLearners();

function addLearners() {
  const learner = db.prepare("INSERT INTO learners (id, name, pass) VALUES (?, ?, ?)");
  for (const { id, name, pass } of learners) learner.run(id, name, pass);

  const session = db.prepare("INSERT INTO sessions (learner_id, topic, minutes, day) VALUES (?, ?, ?, ?)");
  const request = db.prepare("INSERT INTO save_requests (learner_id, topic, minutes, day) VALUES (?, ?, ?, ?)");

  // Saved properly: [learner, topic, minutes, how many days ago]
  const saved: [number, string, number, number][] = [
    [1, "Fractions", 10, 0], [1, "Percentages", 10, 1], [1, "Ratios", 10, 2], [1, "Graphs", 25, 9],
    [2, "Cell biology", 45, 0], [2, "Photosynthesis", 30, 1],
    [3, "The Cold War", 60, 2], [3, "The Berlin Wall", 35, 3],
    [4, "French verbs", 20, 0], [4, "French verbs", 5, 1],
    [5, "Supply and demand", 40, 1], [6, "Atoms", 30, 4], [7, "Poetry", 15, 0], [8, "Forces", 50, 2],
  ];
  for (const [who, topic, minutes, ago] of saved) {
    session.run(who, topic, minutes, daysAgo(ago));
    request.run(who, topic, minutes, daysAgo(ago));
  }

  // These learners pressed Save too. Their work isn't in the sessions table.
  const lost: [number, string, number, number][] = [
    [3, "Stalin's five-year plans", 50, 1], [3, "Truman's speech", 40, 0],
    [6, "Newton's laws", 35, 1], [6, "Newton's laws", 35, 1],
    [8, "Hooke's law", 30, 0],
  ];
  for (const [who, topic, minutes, ago] of lost) request.run(who, topic, minutes, daysAgo(ago));
}
