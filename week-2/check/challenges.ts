// Runs when you type: npm run practice challenges
// To check just one, add its number: npm run practice challenges 4

import { readdirSync } from "node:fs";

const folder = new URL("../practice/challenges/", import.meta.url);
const only = process.argv[2] ? Number(process.argv[2]) : null;

type Work = Record<string, any>;
type Problem = string | null;

// Each check gets the student's file and says what's wrong, or nothing if it's right.
const checks: Record<number, (work: Work) => Problem> = {
  1: (w) => {
    if (!w.myGuess) return "Write your guess first. It doesn't matter if it's wrong.";
    if (w.addToToday("10", 5) !== 15) return `addToToday("10", 5) gives ${show(w.addToToday("10", 5))}. It should give 15.`;
    if (!["105", '"105"'].includes(String(w.myGuess).trim())) return `Your code is right. Now look at your guess again: "10" + 5 gives "105", because + joins text together. Change your guess to 105.`;
    return null;
  },
  2: (w) => {
    if (w.session?.topic !== "Fractions") return `topic is ${show(w.session?.topic)}. It should be "Fractions".`;
    if (w.session.minutes !== 10) return `minutes is ${show(w.session.minutes)}. It should be the number 10, with no quotation marks.`;
    if (w.session.isFinished !== true) return `isFinished is ${show(w.session.isFinished)}. It should be true, with no quotation marks.`;
    return null;
  },
  3: (w) => compare("minutesAfterDinner", w, [[["30", "15"], 45], [["10", "5"], 15]]),
  4: (w) => compare("planned", w, [[[25, 4], 100], [[40, 0], 0]]),
  5: (w) => compare("showAverage", w, [[[12.5], "12.5 minutes a day"], [[3], "3.0 minutes a day"]]),
  6: (w) => quietly(() => compare("points", w, [[[20], 10], [[9], 0]])),
  7: (w) => compare("isTooLong", w, [[[600, 600], false], [[601, 600], true], [[599, 600], false]]),
  8: (w) => compare("countStudiedToday", w, [[[[]], 0], [[[{ name: "Amara", studiedToday: true }, { name: "Hugo", studiedToday: false }, { name: "Ben", studiedToday: true }]], 2]]),
  9: (w) => {
    if (!w.wouldYouApproveIt) return `Decide first: "yes" or "no"?`;
    if (String(w.wouldYouApproveIt).toLowerCase() !== "no") return "Read Nadia's rule again, slowly. What happens to a learner with a streak of exactly seven?";
    if (w.theNumberThatProvesIt !== 7) return `You're right not to approve it, but ${show(w.theNumberThatProvesIt)} doesn't prove it. Which streak do the rule and the code disagree about?`;
    return compare("getsBadge", w, [[[7], true], [[6], false], [[8], true]]);
  },
  10: (w) => {
    const right = [false, false, true];
    const names = Object.keys(w.expected);
    for (let i = 0; i < right.length; i++) {
      if (w.expected[names[i]] === null) return `Fill in true or false for "${names[i]}".`;
      if (w.expected[names[i]] !== right[i]) return `Look at "${names[i]}" again. Is that too long?`;
    }
    return null;
  },
  11: (w) => {
    if (w.myTests.length < 3) return `You've got ${w.myTests.length} test${w.myTests.length === 1 ? "" : "s"}. ${w.myTests.length === 2 ? "Add at least one more." : "Add at least two more."}`;
    if (!w.myTests.some((t: Work) => t.give.length === 0)) return "None of your tests is a learner with no sessions: []";
    for (const t of w.myTests) {
      const got = w.longestSession(t.give);
      if (got !== t.expect) return `Your test found something. longestSession(${show(t.give)}) gives ${show(got)}, and you expected ${show(t.expect)}. If your test is right, fix the function.`;
    }
    return compare("longestSession", w, [[[[]], 0], [[[7]], 7]]);
  },
  12: (w) => {
    const t = w.theTestItForgot;
    const learners = t.give.map((s: Work) => s.learner);
    if (t.give.length === 0) return "Add the test it forgot. What could be different about a real evening on Phoenix?";
    if (new Set(learners).size === learners.length) return "Your test doesn't show the bug yet. When would counting sessions give a different answer from counting learners?";
    if (t.expect !== new Set(learners).size) return `Your list is a good one. Now check the answer you expect: you wrote ${show(t.expect)}.`;
    return compare("uniqueLearners", w, [[[t.give], t.expect], [[[]], 0]]);
  },
};

function compare(name: string, work: Work, cases: [any[], any][]): Problem {
  if (typeof work[name] !== "function") return `There's no function called ${name} yet. Did you write "export function ${name}"?`;
  for (const [inputs, answer] of cases) {
    const got = work[name](...inputs);
    if (got !== answer) return `${name}(${inputs.map(show).join(", ")}) gives ${show(got)}. It should give ${show(answer)}.`;
  }
  return null;
}

function show(value: unknown): string {
  return value === undefined ? "undefined" : JSON.stringify(value);
}

function quietly<T>(run: () => T): T {
  const log = console.log;
  console.log = () => {};
  try { return run(); } finally { console.log = log; }
}

if (only !== null && !Object.hasOwn(checks, only)) {
  console.error("\nThere isn't a challenge with that number, so nothing was checked. Choose 1 to 12.");
  process.exit(2);
}
let done = 0;
let first = "";
const files = readdirSync(folder).filter((name) => /^\d\d-.*\.ts$/.test(name)).sort();
for (const file of files) {
  const number = Number(file.slice(0, 2));
  if (only && number !== only) continue;
  let problem: Problem;
  try {
    problem = checks[number](await quietly(() => import(new URL(file, folder).href)));
  } catch (error) {
    problem = `This file has a mistake in it, so it can't run: ${(error as Error).message}`;
  }
  if (problem) {
    console.log(`⬜ ${number}. challenges/${file}`);
    if (only || !first) console.log(`   ${problem}`);
    first ||= file;
  } else {
    done++;
    console.log(`✅ ${number}. challenges/${file}`);
  }
}
console.log();
if (only) console.log(done ? "Done. On to the next one." : "Not yet. Change the file, save it, and run this again.");
else if (done === files.length) console.log("🎉 All 12 done.");
else console.log(`${done} of ${files.length} done. Next: challenges/${first}`);
process.exit(only ? (done ? 0 : 1) : done === files.length ? 0 : 1);
