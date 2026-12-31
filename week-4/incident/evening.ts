// Runs when you type: npm run alarm   (PHX-421)
// It plays a busy evening back, one minute at a time, and asks your alarm about every minute.
// The numbers are made up. The shape is the same as the evening in PHX-420: release 2 went out at 7:02pm.

import { shouldAlarm } from "./alarm.ts";

const evening: [time: string, worked: number, failed: number][] = [
  ["6:58pm", 41, 0], ["6:59pm", 38, 1], ["7:00pm", 52, 0], ["7:01pm", 47, 1], ["7:02pm", 23, 21],
  ["7:03pm", 0, 45], ["7:04pm", 0, 49], ["7:05pm", 0, 51], ["7:06pm", 0, 44], ["7:07pm", 0, 40], ["7:08pm", 0, 36], ["7:09pm", 0, 38],
];

console.log("\n  Time     Worked   Failed   Your alarm");
let rang = "";
for (const [time, worked, failed] of evening) {
  const ring = shouldAlarm(worked, failed);
  if (ring) rang ||= time;
  console.log(`  ${time}  ${String(worked).padStart(6)}   ${String(failed).padStart(6)}   ${ring ? "📟 rings" : "quiet"}`);
  if (rang) break;
}
const night = shouldAlarm(2, 1);
console.log(`\n  3:00am       2        1   ${night ? "📟 rings" : "quiet"}      (one person, on bad Wi-Fi)`);

if (!rang) console.log("\nYour phone never rang. At 7:09pm, a learner told Lena, and Lena told us.\nWrite the rule in week-4/incident/alarm.ts, and play it again.\n");
else if (["6:58pm", "6:59pm", "7:00pm", "7:01pm"].includes(rang)) console.log(`\nYour phone rang at ${rang}, and nothing was wrong yet. Do that every night, and people stop listening to it.\n`);
else if (night) console.log("\nIt caught the real one. But it also woke somebody up at 3 in the morning, because of one person's Wi-Fi. What does the rule say about very quiet minutes?\n");
else console.log(`\n🎉 Your phone rings at ${rang}. Lena heard about it at 7:09pm. You'd have known ${rang === "7:02pm" ? "seven" : "a few"} minutes before the first learner had to tell you.\n`);
