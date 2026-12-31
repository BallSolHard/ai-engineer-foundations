// Runs when you type: npm run check first-day

import { firstDay } from "./first-day.ts";

const items = await firstDay();
console.log("\nYour first day");
let first = true;
for (const item of items) {
  console.log(`  ${item.done ? "✅" : "⬜"} ${item.name}`);
  if (!item.done && first) {
    console.log(`     ${item.hint}`);
    first = false;
  }
}
const left = items.filter((item) => !item.done).length;
const onlyTheMerge = left === 1 && !items.at(-1)!.done;
if (!left) console.log("\n🎉 That's your first day done. Welcome to StudyTech AI.");
else if (!onlyTheMerge) console.log("\nWork on the first ⬜, save your file, then run this again.");
process.exit(onlyTheMerge && !process.env.CI ? 0 : left ? 1 : 0);
