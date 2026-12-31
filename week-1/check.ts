// Runs when you type: npm run check
// It starts the app on a spare port, asks it questions like a browser would, and tells you what it found.

import { spawn } from "node:child_process";

const port = 20000 + Math.floor(Math.random() * 10000); // a quiet range, so nothing else on your laptop has it
const app = spawn(process.execPath, ["server.ts"], {
  cwd: import.meta.dirname,
  env: { ...process.env, PORT: String(port) },
});
let errors = "";
app.stderr.on("data", (text) => (errors += text));

async function ask(path: string) {
  const response = await fetch(`http://localhost:${port}${path}`);
  return { status: response.status, body: await response.text() };
}

async function waitForApp() {
  for (let i = 0; i < 50; i++) {
    if (app.exitCode !== null) return false;
    try {
      await ask("/");
      return true;
    } catch {
      await new Promise((done) => setTimeout(done, 100));
    }
  }
  return false;
}

// Keep the useful part of an error and drop the long list of file paths under it.
function tidy(text: string) {
  return text.split("\n").filter((line) => !/^\s+at |^node:internal|triggerUncaught|^\s+\^$|^Node\.js|^\s+code:|^}$/.test(line)).join("\n").trim();
}

let broken = false;
function check(name: string, passed: boolean, hint: string) {
  console.log(passed ? `✅ ${name}` : `❌ ${name}\n   ${hint}`);
  if (!passed) broken = true;
}

async function message(customer: string) {
  const answer = await ask(`/api/delivery?customer=${customer}`);
  try {
    return String(JSON.parse(answer.body).message);
  } catch {
    return answer.body;
  }
}

if (!(await waitForApp())) {
  console.log("❌ The app doesn't start. Here's what it said:\n");
  console.log(tidy(errors) || "Nothing. Run npm start to see for yourself.");
  console.log("\nType git diff to see what you changed. To throw it all away and start again: git restore .");
  app.kill();
  process.exit(1);
}

check("The page loads", (await ask("/")).status === 200, "Run npm start and look at the error.");

const expected: [string, string][] = [
  ["1042", "Your package arrives on Thursday between 9am and noon."],
  ["1043", "Your package has been delivered."],
  ["1045", "Your package arrives on Friday between 2pm and 5pm."],
  ["9999", "We can't find a delivery for that number."],
];
for (const [customer, text] of expected) {
  const got = await message(customer);
  check(`Customer ${customer} sees the right message`, got === text, `Expected: ${text}\n   Got:      ${got}`);
}

const missed = await message("1044");
const original = "Sorry we missed you. Your package is back at the depot.";
let todo = false;
if (missed === original) {
  todo = true;
  console.log("⬜ Customer 1044 still doesn't know what to do next. That's your ticket.");
} else {
  check(
    "Customer 1044 is told what to do next",
    /missed you/i.test(missed) && /repl(y|ies)|respond|answer/i.test(missed) && /\b(text|message)\b/i.test(missed) && /\bday\b/i.test(missed),
    `Keep the "Sorry we missed you" part, and tell them to reply to their text to pick a new day.\n   Got:      ${missed}`,
  );
}

console.log();
if (broken) console.log("Something's not right yet. Fix the first ❌, then run this again.");
else if (todo) console.log("The app works. Your ticket is still open.");
else console.log("🎉 All green. Now send it in. The commands are in the ticket.");

app.kill();
process.exit(broken || todo ? 1 : 0);
