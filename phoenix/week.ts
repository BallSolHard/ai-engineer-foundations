// How long has a learner studied this week? You write the second part of this file in PHX-118.

import { daysAgo } from "./days.ts";
import type { Session } from "./sessions.ts";

// Turn 80 into "1h 20m", 45 into "45m" and 120 into "2h 0m".
export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60); // Always goes down, so 119 minutes is 1 hour and some, and not 2.
  const minutes = total % 60; // What's left over.
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

// Add up the minutes from the last 7 days. Today counts as the first of the seven.
export function minutesThisWeek(sessions: Session[]): number {
  const firstDay = daysAgo(6);
  // PHX-118: write this one. Days are text like "2027-01-18", so you can compare them with >=
  return 0;
}
