// Runs when you type: npm run practice python-3

import * as mine from "../practice/python/my-answers.ts";

const questions = [
  { answer: mine.theMessages, right: ["a"], hint: "Look at the first line inside handler. What does it go through, one record at a time?" },
  { answer: mine.theSecondTime, right: ["b"], hint: "The second time, there's already one with that ID. Which error comes back, and what does the except part do with it?" },
  { answer: mine.whyRaise, right: ["a"], hint: "Remember the empty catch in PHX-214. If this carried on quietly, who'd know that the session wasn't saved?" },
  { answer: mine.whyNotInTheCode, right: ["c"], hint: "The name isn't a secret. What's different between where you test, and where customers are?" },
  { answer: mine.theAction, right: ["dynamodb:putitem"], hint: "The code calls put_item. The permission has the same name, written the way that AWS writes it: PutItem." },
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
