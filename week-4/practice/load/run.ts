// Pretend parents. Type: npm run load
//
// It sends real requests to the weekly report, on your own laptop. It starts with 10 parents a second, and turns it up.
// Real people don't wait for the person in front to finish before they open a page, so this doesn't either.

import { luck } from "./luck.ts";
import { startReports } from "./report.ts";

const steps = [10, 20, 30, 40, 60];
const seconds = 10;
const patience = 2000; // after 2 seconds, a parent closes the page

type Visit = { how: "got it" | "gave up" | "told to come back"; ms: number };

async function visit(url: string): Promise<Visit> {
  const started = performance.now();
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(patience) });
    await response.text();
    return { how: response.status === 200 ? "got it" : "told to come back", ms: performance.now() - started };
  } catch {
    return { how: "gave up", ms: patience };
  }
}

console.log(`\nIt's Sunday, and the weekly report's just gone out. Each line takes about ${seconds} seconds.\n`);
console.log("parents     really       got their      gave up      told to       the wait, for");
console.log("a second    arrived /s   report /s      /s           come back /s  the slowest 1 in 100");
console.log("─".repeat(89));

for (const [i, perSecond] of steps.entries()) {
  const report = await startReports();
  const next = luck(100 + i);
  const visits: Promise<Visit>[] = [];
  const started = performance.now();
  let at = 0;
  while ((at += (-Math.log(1 - next()) / perSecond) * 1000) < seconds * 1000) {
    const wait = started + at - performance.now();
    if (wait > 1) await new Promise((done) => setTimeout(done, wait));
    visits.push(visit(report.url));
  }
  const all = await Promise.all(visits);
  report.stop();

  const each = (how: Visit["how"]) => (all.filter((v) => v.how === how).length / seconds).toFixed(0);
  const waits = all.filter((v) => v.how === "got it").map((v) => v.ms).sort((a, b) => a - b);
  const slowest = waits.length ? waits[Math.min(waits.length - 1, Math.ceil(waits.length * 0.99) - 1)] / 1000 : 0;
  console.log(`${String(perSecond).padEnd(12)}${(all.length / seconds).toFixed(0).padEnd(13)}${each("got it").padEnd(15)}${each("gave up").padEnd(13)}${each("told to come back").padEnd(14)}${slowest.toFixed(1)} seconds`);
}
console.log(`\nA parent closes the page after ${patience / 1000} seconds. Look at the last line. Where did all the work go?\n`);
