// Runs when you type: npm run practice python

import * as mine from "../practice/python/my-answers.ts";

const questions = [
  { answer: mine.whatItPrints, right: ["2"], hint: "Go one day at a time. Today is 25 minutes. Yesterday is 4 and 6, so add them up. What about the day before?" },
  { answer: mine.insideTheLoop, right: ["b"], hint: "Look at the start of each line under \"for session in sessions:\". What's different about them?" },
  { answer: mine.movedReturn, right: ["c"], hint: "If the return is inside the loop, when does Python reach it for the first time? What does return do?" },
  { answer: mine.noTypes, right: ["b"], hint: "Think of challenge 1. Who warned you that a price was text, and not a number?" },
  { answer: mine.theCharacter, right: ["="], hint: "In PHX-101, somebody who'd studied for exactly 10 minutes didn't count. Look at the last line of studied_enough." },
];

let done = 0;
questions.forEach(({ answer, right, hint }, i) => {
  const ok = right.includes(String(answer).trim().toLowerCase().replace(/^\$/, ""));
  console.log(ok ? `✅ Question ${i + 1}` : `⬜ Question ${i + 1}`);
  if (!ok && done === i) console.log(`   ${hint}`);
  if (ok) done++;
});
console.log(done === questions.length ? "\n🎉 All five. You just read Python." : "\nWork on the first ⬜, save your file, then run this again.");
process.exit(process.env.CI && done < questions.length ? 1 : 0);
