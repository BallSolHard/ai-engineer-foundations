// Runs when you type: npm run check 320-harder
// It checks the harder version of PHX-320. The steps are in tickets/PHX-320-harder.md

import { readFileSync } from "node:fs";
import { join } from "node:path";

const read = (name: string) => readFileSync(join(import.meta.dirname, "../design", name), "utf8");
let allGood = true;
function check(label: string, ok: boolean, hint: string) {
  console.log(ok ? `  ✅ ${label}` : `  ⬜ ${label}`);
  if (!ok && allGood) console.log(`     ${hint}`);
  if (!ok) allGood = false;
}

console.log("\nPHX-320, the harder version · Everybody saves at eight o'clock");
const mine = JSON.parse(read("harder.json")) as Record<string, number | null>;
const learners = 200_000 * 0.4;
const saves = learners / 60;
const near = (value: number | null, right: number) => typeof value === "number" && Math.abs(value - right) <= right * 0.02;

check("Requests a second, on average", near(mine.requestsPerSecondOnAverage, (learners * 60) / (5 * 3600)), "How many learners study in the evening? Times 60 requests each. Then divide by the number of seconds in five hours.");
check("Saves a second, at 8pm", near(mine.savesPerSecondAtEight, saves), "Every one of those learners saves once, and it all happens in 60 seconds.");
check("Explanations being written at the same moment", near(mine.explanationsAtTheSameMoment, saves * 2), "Each one takes 2 seconds. So at any moment, you've got everything that started in the last 2 seconds.");
check("Copies of Phoenix", mine.copiesOfPhoenix === Math.ceil(saves / 150) * 2, "How many copies can handle every save at 8pm? You can't have part of a copy, so go up. Then remember that one zone has to manage alone.");

const left = read("harder.md").match(/TODO/g)?.length ?? 0;
check("Your answers are written", left === 0, `design/harder.md still has ${left} parts that say TODO.`);

console.log("     The check can do sums. It can't tell whether it's a good design. That's what step 3 is for.");
console.log(allGood ? "\n🎉 All green." : "\nWork on the first ⬜, save your file, then run this again.");
process.exit(process.env.CI && !allGood ? 1 : 0);
