// The same Sunday evening, worked out with a clock that isn't real, so the check takes no time.
import { luck } from "./luck.ts";
import { AT_ONCE, MS_EACH } from "./report.ts";

export function pretendSunday(mayComeIn: (beingMade: number, waiting: number) => boolean, perSecond: number, seconds: number, patience = 2000) {
  const next = luck(42);
  const gap = (average: number) => -Math.log(1 - next()) * average;
  const free: number[] = Array(AT_ONCE).fill(0); // when each of the four is free again
  let starts: number[] = []; // when each person who's still in the line gets their turn
  let gotIt = 0, turnedAway = 0, gaveUp = 0;
  const waits: number[] = [];
  for (let now = gap(1000 / perSecond); now < seconds * 1000; now += gap(1000 / perSecond)) {
    starts = starts.filter((start) => start > now);
    if (!mayComeIn(free.filter((when) => when > now).length, starts.length)) { turnedAway++; continue; }
    const first = free.indexOf(Math.min(...free));
    const start = Math.max(now, free[first]);
    if (start > now) starts.push(start);
    free[first] = start + gap(MS_EACH);
    const wait = free[first] - now;
    if (wait > patience) gaveUp++;
    else { gotIt++; waits.push(wait); }
  }
  waits.sort((a, b) => a - b);
  return { gotIt: gotIt / seconds, turnedAway: turnedAway / seconds, gaveUp: gaveUp / seconds, slowest: waits[Math.floor(waits.length * 0.99)] ?? 0 };
}
