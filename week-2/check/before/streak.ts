// The broken version of streak.ts. A check in Week 4 uses it, to see if your test would have caught the bug.
// The streak: how many days in a row a learner has studied, counting back from today.
//
// The rule, agreed with the product team:
// a day counts when the learner studied for 10 minutes or more that day.

import { daysAgo } from "./days.ts";
import type { Session } from "./sessions.ts";

export function countStreak(sessions: Session[]): number {
  let streak = 0;
  while (studiedEnough(sessions, daysAgo(streak))) {
    streak = streak + 1;
  }
  return streak;
}

function studiedEnough(sessions: Session[], day: string): boolean {
  let minutes = 0;
  for (const session of sessions) {
    if (session.day === day) {
      minutes = minutes + session.minutes;
    }
  }
  return minutes > 10;
}
