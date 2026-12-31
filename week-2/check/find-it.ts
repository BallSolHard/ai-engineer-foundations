// Runs when you type: npm run practice find-it

import * as mine from "../practice/find-it/my-answers.ts";

const tidy = (value: unknown) => String(value ?? "").trim().toLowerCase().replaceAll(/["'`<>()]/g, "");

const questions = [
  { after: "Product, UX And UI", answer: mine.whoToldYouWhatToDo, right: (a: string) => a === "ideas", hint: "They're near the bottom of index.html, inside a div. What's its id?" },
  { after: "HTTP", answer: mine.whenItDoesntKnowYou, right: (a: string) => a.startsWith("401"), hint: 'Look for the words "Please log in". The number\'s on the same line.' },
  { after: "Values And Types", answer: mine.theTypeOfADay, right: (a: string) => a === "string" || a === "text", hint: "It's near the top, on the line that starts with day: and it isn't a number." },
  { after: "Functions", answer: mine.theFunctionItAsks, right: (a: string) => a === "studiedenough", hint: "Read the line that starts with while. There are two functions on it. One comes from days.ts, and the other's further down this file." },
  { after: "Conditions And Loops", answer: mine.whatTheLoopMakes, right: (a: string) => a === "li", hint: "Look inside the loop for createElement. What's between the quotation marks?" },
  { after: "Async Code", answer: mine.theSecondQuestion, right: (a: string) => a.includes("api/sessions"), hint: "Look inside showDashboard for the other ask(...). What's the address?" },
  { after: "npm And package.json", answer: mine.theFileThatStarts, right: (a: string) => a.endsWith("server.ts"), hint: 'Look under "scripts", for the line that says "start". It\'s the last thing on that line.' },
  { after: "HTML And CSS", answer: mine.theIdOfTheNumber, right: (a: string) => a.replace("#", "") === "streak", hint: "Find the line with the 0 on it." },
  { after: "A Backend In Node", answer: mine.whoAreYouFunction, right: (a: string) => a === "whohas", hint: "Look for the line that starts with const learner. The function comes from learners.ts." },
  { after: "APIs And Contracts", answer: mine.whatApiMeAnswers, right: (a: string) => a.includes("name") && a.includes("streak"), hint: "In server.ts, find /api/me. The answer's in the curly brackets, at the end of the next few lines." },
  { after: "Errors, Logs And Stack Traces", answer: mine.whatTheLogCallsIt, right: (a: string) => a === "status", hint: "Save a session, and look at the line that Phoenix prints in the terminal. Which word is next to 201?" },
  { after: "Timeouts, Retries And Idempotency", answer: mine.theTicketNumber, right: (a: string) => a === "saveid", hint: "Look for crypto.randomUUID() in page.js. What does it give a new value to?" },
  { after: "What A Database Is", answer: mine.whoseSessionIsIt, right: (a: string) => a === "learner_id", hint: "Look under CREATE TABLE IF NOT EXISTS sessions. One line points at another table." },
  { after: "Login", answer: mine.amarasPass, right: (a: string) => a === "pass-amara", hint: "Open the developer tools, click Network, reload the page, and click me. It's under Request Headers, next to authorization." },
];

let done = 0;
let first = true;
questions.forEach(({ after, answer, right, hint }, i) => {
  const text = tidy(answer);
  const ok = right(text);
  console.log(`${ok ? "✅" : "⬜"} ${i + 1}. ${after}`);
  if (!ok && text) console.log(`   Not quite. ${hint}`);
  if (!ok && !text && first) console.log("   This one's next, once you've watched the video.");
  if (!ok) first = false;
  if (ok) done++;
});
console.log(done === questions.length ? "\n🎉 All fourteen. You know your way around Phoenix." : `\n${done} of ${questions.length} done.`);
process.exit(process.env.CI && done < questions.length ? 1 : 0);
