// Runs when you type: npm run check 214-harder
// It checks the harder version of PHX-214. The steps are in tickets/PHX-214-harder.md

import { startPhoenix } from "../../phoenix/tests/start-phoenix.ts";

let allGood = true;
function check(label: string, ok: boolean, hint: string) {
  console.log(ok ? `  ✅ ${label}` : `  ⬜ ${label}`);
  if (!ok && allGood) console.log(`     ${hint}`);
  if (!ok) allGood = false;
}

console.log("\nPHX-214, the harder version · The answer got lost");
const { ask, stop } = await startPhoenix();
try {
  const save = (who: string, topic: string, minutes: number, saveId?: string) => ask(who, "POST", "/api/sessions", { topic, minutes, saveId });
  const kept = async (who: string, word: string) =>
    ((await ask(who, "GET", "/api/sessions")).body as { topic: string; minutes: number }[]).filter((s) => s.topic.includes(word));

  const both = await Promise.all([save("diego", "Magnets", 20, "harder-1"), save("diego", "Magnets", 20, "harder-1")]);
  const magnets = await kept("diego", "Magnets");
  check("The same save, sent twice at once, is saved once", magnets.length === 1 && both.every((a) => a.status < 300), `It was saved ${magnets.length} times, and Phoenix answered ${both.map((a) => a.status).join(" and ")}. Finish PHX-214 first.`);

  const changed = await save("diego", "Magnets", 45, "harder-1");
  const after = await kept("diego", "Magnets");
  check("The same ID with different details gets a 409", changed.status === 409, `Diego changed 20 minutes to 45, and used the same ID. Phoenix answered ${changed.status} and ${JSON.stringify(changed.body)}. He was told it worked, and it didn't.`);
  check("The first save isn't touched", after.length === 1 && after[0].minutes === 20, `Phoenix now has ${JSON.stringify(after.map((s) => s.minutes))} minutes for Magnets. It should still have one session, of 20.`);

  const stranger = await save("ben", "Magnets", 20, "harder-1");
  check("Somebody else's save ID gets a 409", stranger.status === 409, `Ben used an ID that belongs to Diego, and Phoenix answered ${stranger.status}. Ben's work wasn't saved, so he can't be told that it was.`);
  check("And the answer gives nothing away", !/diego|magnets/i.test(JSON.stringify(stranger.body)), `Phoenix told Ben this: ${JSON.stringify(stranger.body)}`);

  const none = await save("diego", "Prisms", 15);
  check("A save with no ID gets a 400", none.status === 400 && (await kept("diego", "Prisms")).length === 0, `Phoenix answered ${none.status}. Without an ID, you can't tell a repeat from a new one.`);

  const normal = await save("diego", "Lenses", 30, "harder-2");
  check("An ordinary save still works", normal.status < 300 && (await kept("diego", "Lenses")).length === 1, `Phoenix answered ${normal.status}.`);
} finally {
  stop();
}
console.log(allGood ? "\n🎉 All green. Now try the page by hand, and answer the three questions in your pull request." : "\nWork on the first ⬜, save your file, then run this again.");
process.exit(process.env.CI && !allGood ? 1 : 0);
