// Runs when you type: npm run done
// It looks at your Git, finds everything that you've merged, and ticks it off your list in the app.

import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { columnFor, git, readGit } from "../company/git.ts";
import { tickets as company } from "../company/tickets.ts";
import { find } from "./tickets.mjs";

const { homepage } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const app = (process.env.ACADEMY_APP ?? homepage).replace(/\/$/, "");
const state = readGit();
const all = [{ id: "brightway", branches: ["missed-delivery"] }, { id: "first-day", branches: ["first-day"] }, ...company];
const ids = (column) => all.filter((ticket) => columnFor(ticket, state) === column).map(({ id }) => id.replace("PHX-", ""));
const merged = ids("done"), waiting = ids("review"), started = ids("doing");
const say = (id) => find(id)?.title ?? id;

if (!merged.length) {
  console.log("\nNothing's been merged yet, so there's nothing to tick off.");
} else {
  console.log(`\nMerged, and ticked off:\n${merged.map((id) => `  ✅ ${say(id)}`).join("\n")}`);
}
for (const id of waiting) console.log(`\n⬜ ${say(id)} isn't merged yet. Merge its pull request on GitHub. Then type:\n\n  git switch main\n  git pull\n  npm run done`);
if (!merged.length && !waiting.length && started.length) console.log(`You've started "${say(started[0])}". Its page tells you what to do next.`);
if (!waiting.length && state.branch && state.branch !== "main") console.log("\nJust merged something? Type git switch main, and then git pull. Then type this again.");
if (!merged.length) process.exit(0);

const link = `${app}/#done-${merged.join("_")}`;
const browser = process.env.BROWSER;
const [command, ...rest] = browser === "none" ? [] : browser ? [browser] : process.platform === "darwin" ? ["open"] : existsSync("/proc/sys/fs/binfmt_misc/WSLInterop") ? ["explorer.exe"] : ["xdg-open"];
if (command) spawn(command, [...rest, link], { stdio: "ignore", detached: true }).on("error", () => {}).unref();
console.log(`\n${command ? "Your list's opening in your browser. If it isn't, open this link" : "Open this link, and your list's up to date"}:\n\n  ${link}\n`);
