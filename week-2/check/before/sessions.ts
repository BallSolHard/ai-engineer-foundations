// The broken version of sessions.ts. The check uses it, to see if your test would have caught the bug. You don't need to change it.

import { db } from "./database.ts";
import { today } from "./days.ts";

export type Session = {
  id: number | string;
  learner_id: number;
  topic: string;
  minutes: number;
  day: string;
};

export async function listSessions(learnerId: number): Promise<Session[]> {
  return db
    .prepare("SELECT id, learner_id, topic, minutes, day FROM sessions WHERE learner_id = ? ORDER BY day DESC, id DESC")
    .all(learnerId) as Session[];
}

export async function findSession(id: string, learnerId: number): Promise<Session | undefined> {
  return db
    .prepare("SELECT id, learner_id, topic, minutes, day FROM sessions WHERE id = ?")
    .get(id) as Session | undefined;
}

export async function saveSession(learnerId: number, topic: string, minutes: number, saveId: string) {
  db.prepare("INSERT INTO save_requests (learner_id, topic, minutes, day) VALUES (?, ?, ?, ?)")
    .run(learnerId, topic, minutes, today());

  try {
    db.exec(`INSERT INTO sessions (learner_id, topic, minutes, day)
             VALUES (${learnerId}, '${topic}', ${minutes}, '${today()}')`);
  } catch {
    // Don't let a problem here crash the whole app.
  }
}
