// Runs when you type: npm run check
// To check a ticket, add its number: npm run check 101
// It's plain JavaScript, so that it still starts when your Node is too old, and can tell you so.

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { branchOf, find, harder, isNumber, tickets } from "./tickets.mjs";

const top = join(import.meta.dirname, "..");
const raw = process.argv[2];
const ticket = find(raw) ?? harder.find(({ id }) => id === raw?.toLowerCase().replace(/^phx-/, ""));

if (!ticket) {
  if (raw) console.log(`\nThere isn't a ticket called "${raw}", so nothing was checked.`);
  console.log("\nWhich ticket? Add its number, like this:  npm run check 101");
  for (let week = 1; week <= 4; week++) {
    console.log(`\nWeek ${week}`);
    for (const { id, title } of tickets.filter((t) => t.week === week)) console.log(`  ${id.padEnd(12)} ${title}`);
    for (const { id, title } of harder.filter((t) => t.week === week)) console.log(`  ${id.padEnd(12)} ${title.padEnd(42)} if you want more`);
  }
  process.exit(raw ? 2 : 0);
}

const { status } = spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", join(top, ticket.check), ticket.id.replace("-harder", ""), ...process.argv.slice(3)], { cwd: top, stdio: "inherit" });

if (status === 0 && ticket.message) sendItIn();
if (status === 1 && !process.env.CI && find(ticket.id)) console.log(`Stuck for ten minutes? Type:  npm run stuck ${ticket.id}`);
process.exit(status ?? 1);

// All green? Then say exactly what to type next, if there's still something to send.
function sendItIn() {
  const git = (...args) => spawnSync("git", args, { cwd: top, encoding: "utf8" }).stdout?.trim() ?? "";
  const branch = git("branch", "--show-current");
  const changed = git("status", "--porcelain");
  if (branch === "main" || !branch) {
    if (changed) console.log(`\nYou're on main. Move your work to its own branch first:  git switch -c ${branchOf(ticket)}`);
    else console.log("\nIs it merged? Then tick it off your list:  npm run done");
    return;
  }
  const waiting = changed || git("log", "main..HEAD", "--oneline");
  if (!waiting) return;
  const title = `${isNumber(ticket.id) ? `PHX-${ticket.id}: ` : ""}${ticket.message}`;
  console.log(`\nNow send it in. ${changed ? "Type these, one at a time" : "It's committed already, so type these"}:\n`);
  if (changed) console.log(`  git add -A\n  git commit -m "${title}"`);
  console.log(`  git push -u origin ${branch}\n  gh pr create --web\n`);
  console.log("In your pull request, say what was wrong and how you know it's fixed. Two sentences. Then merge it.\n");
  console.log("When it's merged, type these. The last one ticks it off your list:\n\n  git switch main\n  git pull\n  npm run done");
}
