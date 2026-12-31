// CHALLENGE 3 · Fix one · Values and types
//
// Diego studied for 30 minutes. After dinner, he did 15 more.
// The app says he's done 3,015 minutes. That's more than two days.
// Find out why, and fix it, so minutesAfterDinner("30", "15") gives the number 45.
export function minutesAfterDinner(before: string, after: string): number {
  const total = before + after;
  return Number(total);
}
