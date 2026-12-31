// Runs when you type: npm run review 214
// It gets your change ready for a review by two people at StudyTech AI: Priyanka and Nadia.
// A free AI chat plays both of them. This file only writes the message that you paste into it.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { copy } from "./clipboard.mjs";

const number = process.argv[2]?.replace(/\D/g, "");
const top = join(import.meta.dirname, "..");
const notes = join(import.meta.dirname, "review", `${number}.md`);
const longest = 14_000; // letters. Free chats can't take much more than that in one go.

function stop(...lines: string[]): never {
  console.log(`\n${lines.join("\n")}\n`);
  process.exit(1);
}
function run(command: string, args: string[], options = {}) {
  return spawnSync(command, args, { cwd: top, encoding: "utf8", ...options });
}

if (!number || !existsSync(notes)) stop("Which ticket? Type the number too, like this:  npm run review 214", "In Week 2, PHX-118 and PHX-214 get a review.");

const branch = run("git", ["branch", "--show-current"]).stdout.trim();
if (branch === "main") stop("❌ You're on main, so there's nothing to compare.", "   Run this on your ticket's branch, before you merge it.");

// 1. Nobody at work reviews a change that fails its own checks.
if (run("npm", ["run", "--silent", "check", number], { env: { ...process.env, CI: "1" }, shell: process.platform === "win32" }).status !== 0)
  stop(`❌ npm run check ${number} isn't all green yet.`, "   Finish that first. Reviewers' time is for the things that a check can't see.");

// 2. What did you change, compared with main?
const start = run("git", ["merge-base", "main", "HEAD"]).stdout.trim();
// Your tests go first, so that they're never the part that's cut off.
const diff = (...paths: string[]) => run("git", ["diff", "--unified=4", start, "--", ...paths]).stdout.trim();
let change = [diff("phoenix/tests"), diff("phoenix", ":!phoenix/tests")].filter(Boolean).join("\n");
if (!change) stop("❌ I can't find a change on this branch.", "   Did you commit it on main by mistake? git log --oneline -5 shows your last commits.");
const cut = change.length > longest;
if (cut) change = change.slice(0, longest) + "\n(The rest was too long to include.)";

// 3. What does your pull request say?
const pr = run("gh", ["pr", "view", "--json", "title,body", "--jq", '.title + "\\n\\n" + .body']);
const words = pr.status === 0 ? pr.stdout.trim() : "";

const ticket = readFileSync(join(top, "week-2/tickets", `PHX-${number}.md`), "utf8").trim();
const questions = readFileSync(notes, "utf8").trim();
const parts: Record<string, string> = {
  HOW_MANY: String(questions.match(/^\d+\. /gm)?.length),
  NOTES: questions,
  TICKET: ticket,
  PULL_REQUEST: words || "(It isn't here.)",
  CHANGE: change,
  START: words ? "Now start the review. Ask me the first question, and nothing else." : "Now start. Your first message only says this: \"Paste what you wrote in your pull request, and we'll start.\" Wait for it, and then ask me the first question.",
};
// Fill them all in at once. Then nothing inside your change can be mistaken for one of these.
const message = readFileSync(join(import.meta.dirname, "review", "how-it-works.md"), "utf8").replace(/\{\{(\w+)\}\}/g, (_, name) => parts[name]);

const file = join(top, `review-${number}.txt`);
writeFileSync(file, message);

const copied = copy(message);

console.log(`
✅ Your review's ready.${cut ? "\n   Your change is very long, so I left the end out. Did you mean to change that much?" : ""}

1. Open any free AI chat, and start a new conversation.
2. ${copied ? "It's copied already. Paste it in, and send it." : `Open review-${number}.txt in the top folder, copy all of it, paste it in, and send it.`}
3. Priyanka runs engineering, and Nadia runs product. They ask one question at a time. Answer in your own words.
4. At the end, copy the review, and paste it as a comment on your pull request.

Use the best model that your chat gives you for free. And remember that it can be wrong.
If it says that something's broken, prove it before you change anything.
This is practice code, so it's fine to paste it. At work, never put company code into a free AI chat without asking.
`);
