// The first ten days of the month, using what you wrote in slo.ts. Type: npm run slo
import { readFileSync } from "node:fs";
import { budget, burnRate, promise, shouldWake, sli, type Saves } from "./slo.ts";

const hours = readFileSync(new URL("saves.csv", import.meta.url), "utf8").trim().split("\n").slice(1)
  .map((row) => row.split(",").map(Number)).map(([day, hour, tried, worked]) => ({ day, hour, tried, worked }));
const add = (rows: Saves[]): Saves => rows.reduce((all, row) => ({ tried: all.tried + row.tried, worked: all.worked + row.worked }), { tried: 0, worked: 0 });
const n = (x: number, places = 0) => x.toLocaleString("en-US", { maximumFractionDigits: places, minimumFractionDigits: places });

const soFar = add(hours);
const month = 200_000;
const allowed = budget(month, promise);
const failed = soFar.tried - soFar.worked;

console.log(`\nPhoenix, day 10 of 30. The promise is that ${promise}% of saves work.\n`);
console.log(`  Saves that people tried   ${n(soFar.tried)}`);
console.log(`  Saves that failed         ${n(failed)}`);
console.log(`  Worked                    ${n(sli(soFar), 2)}%`);
console.log(`  Allowed to fail           ${n(allowed)} this month`);
if (allowed) console.log(`  Budget left               ${n(((allowed - failed) / allowed) * 100)}%`);
console.log(`  Burn rate so far          ${n(burnRate(soFar, promise), 1)}`);

console.log("\n          failed   burn rate");
for (let day = 1; day <= 10; day++) {
  const today = add(hours.filter((h) => h.day === day));
  const rate = burnRate(today, promise);
  console.log(`  day ${String(day).padEnd(3)} ${n(today.tried - today.worked).padStart(5)}   ${n(rate, 1).padStart(5)}  ${"█".repeat(Math.min(50, Math.round(rate * 4)))}`);
}

const calls: string[] = [];
hours.forEach((hour, i) => {
  const when = `day ${hour.day}, ${String(hour.hour).padStart(2, "0")}:00`;
  if (shouldWake(hour, add(hours.slice(Math.max(0, i - 5), i + 1)))) calls.push(when);
});
console.log(`\nYour rule rings somebody's phone:  ${calls.join("  ·  ") || "never"}\n`);
