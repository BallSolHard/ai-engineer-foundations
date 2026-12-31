// PHX-421: make sure that a person hears about it first next time.
//
// Every minute, this gets the number of saves that worked and the number that failed.
// Give back true when somebody should be woken up.
//
// The rule the team agreed:
//   more than 5 in every 100 saves failed, and there were at least 10 saves in that minute.
//   (With only 2 or 3 saves, one learner's bad connection would set it off.)
export function shouldAlarm(worked: number, failed: number): boolean {
  // Write this one.
  return false;
}
