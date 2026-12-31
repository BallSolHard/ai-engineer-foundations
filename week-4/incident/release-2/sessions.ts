// PHX-419: remember when each learner last studied.
// Everything else is in saving.ts, and I haven't changed it. (Sam)

import { db } from "./database.ts";
import { today } from "./days.ts";
import { saveSession as save } from "./saving.ts";

export { findSession, listSessions } from "./saving.ts";
export type { Session } from "./saving.ts";

export async function saveSession(learnerId: number, topic: string, minutes: number, saveId: string) {
  db.prepare("UPDATE learners SET last_studied = ? WHERE id = ?").run(today(), learnerId);
  return save(learnerId, topic, minutes, saveId);
}
