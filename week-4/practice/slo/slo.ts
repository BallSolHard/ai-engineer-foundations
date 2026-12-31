// Keep the promise.
//
// The promise: out of every 1,000 times that a learner presses Save, at least 995 work. That's 99.5%.
// Below that, learners stop trusting us. Write these four, one at a time, and run npm run slo after each one.

/** Some saves: how many people tried, and how many of those worked. */
export type Saves = { tried: number; worked: number };

export const promise = 99.5;

// 1. How many out of 100 worked? With 1000 tried and 997 worked, it's 99.7.
//    If nobody tried, nothing went wrong, so give back 100.
export function sli(saves: Saves): number {
  return 0;
}

// 2. How many saves are allowed to fail? With 200,000 saves in a month, and a promise of 99.5, it's 1,000.
export function budget(triedInAMonth: number, promise: number): number {
  return 0;
}

// 3. How fast are we spending it? It's the part that's failing now, divided by the part that's allowed to fail.
//    If 0.5 in 100 are failing, it's 1. If 3 in 100 are failing, it's 6.
export function burnRate(saves: Saves, promise: number): number {
  return 0;
}

// 4. Should somebody's phone ring?
//    The rule the team agreed: yes, if the last hour is burning at 14.4 or more, or the last six hours at 6 or more.
//    But only count a window that has at least 50 saves in it. At four in the morning, three people are awake.
export function shouldWake(lastHour: Saves, lastSixHours: Saves): boolean {
  return false;
}
