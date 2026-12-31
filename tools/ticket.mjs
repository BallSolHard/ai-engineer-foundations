// Runs when you type: npm run ticket 101
// It gets you ready to start: a clean copy of main, a branch of your own, and fresh learners in Phoenix.
// If you've already started the ticket, it takes you back to it. It never throws your work away.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { branchOf, find, isNumber, nameOf, pageOf } from "./tickets.mjs";

const top = join(import.meta.dirname, "..");
const ticket = find(process.argv[2]);
const git = (...args) => spawnSync("git", args, { cwd: top, encoding: "utf8", env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
const said = (...args) => git(...args).stdout?.trim() ?? "";
function stop(...lines) {
  console.log(`\n${lines.join("\n")}\n`);
  process.exit(1);
}

if (!ticket || !isNumber(ticket.id)) stop("Which ticket? Add its number, like this:  npm run ticket 101", "Type npm run check to see them all.");

if (git("rev-parse", "--verify", "main").status !== 0) stop(
  "This folder doesn't have any Git history, so I can't start a ticket in it. Did you download a zip?",
  "On GitHub, press Use this template to make your own copy, and then clone it. It's in week-1/tickets/get-your-machine-ready.md, Part 2.", "",
  `Only looking around? That's fine. The ticket's in ${pageOf(ticket)}, and npm start and npm run check ${ticket.id} both work.`);

const mine = branchOf(ticket);
const branch = said("branch", "--show-current");
const onIt = new RegExp(`^phx-${ticket.id}(?!\\d)`, "i");
const branches = said("for-each-ref", "--format=%(refname:lstrip=2)", "refs/heads").split("\n");
const started = branches.find((name) => onIt.test(name));

// A few tickets carry on from another one. They say so here, before you start.
if (ticket.needs && !started && !process.argv.includes("--anyway")) {
  const done = said("log", "main", "--format=%s", "-n", "1000").split("\n").some((line) => new RegExp(`phx-${ticket.needs}(?!\\d)`, "i").test(line));
  if (!done) stop(`This one carries on from PHX-${ticket.needs}, and I can't see that on your main yet.`, `Do that one first:  npm run ticket ${ticket.needs}`, "", `Merged it already? Type git switch main, and git pull. Still sure? Type:  npm run ticket ${ticket.id} -- --anyway`);
}

let isNew = false;
if (onIt.test(branch)) console.log(`\nYou're on ${branch} already, so carry on.`);
else {
  if (said("status", "--porcelain")) stop(`You've got changes on ${branch} that you haven't saved yet.`, "Finish that ticket first. Or save them, and come back to it later:", "", "  git add -A", '  git commit -m "Not finished yet"', "", `Then type npm run ticket ${ticket.id} again.`);
  if (started) {
    git("switch", started);
    console.log(`\nYou'd already started this one, so I've taken you back to ${started}.`);
  } else {
    if (git("switch", "main").status !== 0) stop("I couldn't switch to main. Type git status, and read what it says.");
    const pulled = git("pull", "--ff-only");
    if (pulled.status !== 0 && said("remote")) console.log("\n(I couldn't get the newest main from GitHub, so I'm using the one on your computer.)");
    if (git("switch", "-c", mine).status !== 0) stop(`I couldn't make the branch ${mine}. Type git status, and read what it says.`);
    isNew = true;
    console.log(`\n✅ You're on a new branch, called ${mine}.`);
  }
}

if (ticket.week === 2 && isNew) {
  const reset = spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", join(top, "phoenix/reset.ts")], { cwd: top, encoding: "utf8" });
  console.log(reset.status === 0 ? "✅ Phoenix's learners are back to how they started." : "⚠️  Phoenix is still running in another terminal. Go there, and press Control and C. Then type npm run reset, so that you start with fresh learners.");
}

const page = pageOf(ticket);
const goal = existsSync(join(top, page)) ? readFileSync(join(top, page), "utf8").match(/\*\*You're building:\*\* (.+)/)?.[1] : "";
console.log(`\n${nameOf(ticket)} · ${ticket.title}`);
if (goal) console.log(`You're building: ${goal.replace(/[*`]/g, "")}`);
console.log(`\nThe steps:   ${page}\nTo check it: npm run check ${ticket.id}\nIf you're stuck for ten minutes: npm run stuck ${ticket.id}\n`);
