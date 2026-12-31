// Runs when you type: npm run check setup
// It looks at your computer, and tells you what's missing. It never changes anything.

import { spawnSync } from "node:child_process";
import { join } from "node:path";

const top = join(import.meta.dirname ?? ".", "..");
let allGood = true;
let shown = false;

function run(command, ...args) {
  const { status, stdout, stderr } = spawnSync(command, args, { cwd: top, encoding: "utf8", timeout: 20_000, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
  return { ok: status === 0, said: String(stdout ?? "").trim(), problem: String(stderr ?? "").trim() };
}

function check(label, ok, hint) {
  console.log(ok ? `  ✅ ${label}` : `  ⬜ ${label}`);
  if (ok) return;
  allGood = false;
  if (!shown) console.log(`     ${hint}`);
  shown = true;
}

console.log("\nGet your machine ready");

check("Your work's in the right place", !process.cwd().startsWith("/mnt/"), "This folder's on your Windows drive, and things break there. In Ubuntu, type cd ~ and clone your repository again.");

const [big, small] = process.versions.node.split(".").map(Number);
check(`Node's new enough (you've got ${process.versions.node})`, big > 22 || (big === 22 && small >= 18), "You need 22.18 or newer. Go back to the Node step in the guide.");

check("Git's installed", run("git", "--version").ok, "Go back to the Git step in the guide.");
check("Git knows who you are", Boolean(run("git", "config", "user.name").said && run("git", "config", "user.email").said), 'Type these two, with your own name and email:\n     git config --global user.name "Your Name"\n     git config --global user.email you@example.com');
check("You're signed in to GitHub from here", run("gh", "auth", "status").ok, "Type gh auth login. Choose GitHub.com, then HTTPS, and say yes when it asks about Git.");

const place = run("git", "config", "--get", "remote.origin.url").said;
const [, owner = ""] = place.match(/github\.com[:/]([^/]+)\//) ?? [];
const me = run("gh", "api", "user", "--jq", ".login").said;
check("This is your own copy of the code", Boolean(owner && me) && owner.toLowerCase() === me.toLowerCase(), !place
  ? "This folder didn't come from GitHub. Did you download a zip? Make your copy with Use this template, and then clone it."
  : `It belongs to ${owner || "somebody"}, and you're signed in as ${me || "nobody"}. On GitHub, press Use this template to make your own copy, and then clone that one.`);
check("Your computer can send work to it", run("git", "push", "--dry-run", "origin", "HEAD").ok, "GitHub said no. Type gh auth setup-git, and then run this again. (This was only a rehearsal. Nothing was sent.)");

console.log(allGood
  ? "\n🎉 All green. This is the same setup that working engineers use. The check can't see Cursor, so open this folder in it, and see for yourself. Your next ticket's in week-1/tickets/sorry-we-missed-you.md."
  : "\nWork on the first ⬜, then run this again. Stuck for 15 minutes? Copy the whole message into the community, and ask.");
process.exit(allGood ? 0 : 1);
