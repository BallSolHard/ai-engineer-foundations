// Runs when you type: npm run practice
// Practice is extra. It's here if you want more, and nothing later needs it. If you're new to code, do the challenges.

import { spawnSync } from "node:child_process";
import { join } from "node:path";

const top = join(import.meta.dirname, "..");

const practice: Record<string, [title: string, folder: string, check: string, argument?: string]> = {
  "find-it": ["Find it in Phoenix, one minute after each lesson", "week-2/practice/find-it", "week-2/check/find-it.ts"],
  "challenges": ["Twelve small pieces of code", "week-2/practice/challenges", "week-2/check/challenges.ts"],
  "python-2": ["The streak, in Python", "week-2/practice/python", "week-2/check/python.ts"],
  "count": ["Count the learners who lost work, in SQL", "week-2/practice/count", "week-2/check/count.ts"],
  "network": ["Repair a network with four mistakes in it", "week-3/practice/network", "week-3/check/practice.ts", "network"],
  "places": ["First drawing: what goes where", "week-3/practice/drawings", "week-3/check/practice.ts", "places"],
  "events": ["Second drawing: a quiz is marked", "week-3/practice/drawings", "week-3/check/practice.ts", "events"],
  "helper": ["Third drawing: the AI study helper", "week-3/practice/drawings", "week-3/check/practice.ts", "helper"],
  "jobs": ["Which service for which job", "week-3/practice/drawings", "week-3/check/practice.ts", "jobs"],
  "plan": ["Sixteen choices, and why we made them", "week-3/practice/plan", "week-3/check/practice.ts", "plan"],
  "python-3": ["A Lambda function, in Python", "week-3/practice/python", "week-3/check/python.ts"],
  "plans": ["Would you press yes?", "week-4/practice/plans", "week-4/check/practice.ts", "plans"],
  "clinic": ["Eight patients, one minute each", "week-4/practice/clinic", "week-4/check/practice.ts", "clinic"],
  "load": ["Run it till it breaks", "week-4/practice/load", "week-4/check/practice.ts", "load"],
  "slo": ["Keep the promise", "week-4/practice/slo", "week-4/check/practice.ts", "slo"],
  "python-4": ["A script for a bad evening, in Python", "week-4/practice/python", "week-4/check/python.ts"],
};

const name = process.argv[2]?.toLowerCase();
const chosen = name && practice[name];
if (!chosen) {
  if (name) console.log(`\nThere's no practice called "${name}".`);
  console.log("\nWhich one? Add its name, like this:  npm run practice find-it\n");
  for (const [key, [title, folder]] of Object.entries(practice)) console.log(`  ${key.padEnd(12)} ${title.padEnd(50)} ${folder}`);
  process.exit(name ? 2 : 0);
}
const [, , check, argument] = chosen;
const { status } = spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", join(top, check), ...(argument ? [argument] : []), ...process.argv.slice(3)], { cwd: top, stdio: "inherit" });
process.exit(status ?? 1);
