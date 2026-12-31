// Runs when you type: npm run practice python-4

import * as mine from "../practice/python/my-answers.ts";

const questions = [
  { answer: mine.aGetLine, right: ["b"], hint: "GET isn't POST. What does continue do?" },
  { answer: mine.whyTheZero, right: ["a"], hint: "failed starts as {}. What's in there when the very first failure comes along?" },
  { answer: mine.threeSaves, right: ["release 1: 1 of 3 saves failed"], hint: "All three are saves, so the total's 3. Which of them is 500 or more?" },
  { answer: mine.theNewNumber, right: ["400"], hint: "Find the line that decides what counts as a failure. At the moment, 400 is too small." },
  { answer: mine.theDanger, right: ["c"], hint: "It's the empty catch again. What does the script print, if it quietly skips every line?" },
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
