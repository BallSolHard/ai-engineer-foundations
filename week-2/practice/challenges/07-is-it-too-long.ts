// CHALLENGE 7 · Finish one · Conditions and loops
//
// Nobody studies for eleven hours without stopping, so Phoenix has a limit: 600 minutes for one session.
// Exactly 600 is fine. Anything more than 600 is too long.
// One symbol in this function is wrong. Change it.
export function isTooLong(minutes: number, limit: number): boolean {
  return minutes >= limit;
}

// The database has the same rule. Look for the word BETWEEN in phoenix/database.ts
