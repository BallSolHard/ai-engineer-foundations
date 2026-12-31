// CHALLENGE 6 · Fix one · Functions
//
// Somebody at StudyTech AI is trying out an idea: 5 points for every ten sessions that you log.
// The points print in the terminal, but the page says "undefined".
// Fix it, so points(20) gives 10.
export function points(sessions: number): number {
  const total = Math.floor(sessions / 10) * 5;
  console.log(total);
}
