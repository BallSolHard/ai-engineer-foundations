// Runs when you type: npm run change-request
// It gives you one change to the requirements, the way a real meeting would.
// It only works once your decision is written and committed, because that's when real changes arrive.

import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const here = import.meta.dirname;
const saved = join(here, "change-request.md");
const run = (command: string) => execSync(command, { cwd: here, encoding: "utf8" }).trim();

if (existsSync(saved)) {
  console.log(readFileSync(saved, "utf8"));
  process.exit(0);
}
if (readFileSync(join(here, "decision.md"), "utf8").includes("TODO")) {
  console.log("Finish week-3/practice/defend/decision.md first. Then commit it, and run this again.");
  process.exit(0);
}
if (run("git status --porcelain decision.md")) {
  console.log("Your decision isn't committed yet. Commit it, so nobody can say you changed it afterwards:\n");
  console.log('  git add week-3/practice/defend/decision.md\n  git commit -m "PHX-320: decide how Phoenix runs"');
  process.exit(0);
}

// Scrambled, so you don't read them by accident.
const changes = [
  "SnVzdCBiZWZvcmUgdGhlIG1lZXRpbmcgZW5kcywgT21hciBzYXlzOiAiVGhlIGJ1ZGdldCdzIGNoYW5nZWQuIEl0J3MgMTUwIGRvbGxhcnMgYSBtb250aCwgbm90IDQwMC4gV2hhdCBkbyB3ZSBsb3NlPyI=",
  "SnVzdCBiZWZvcmUgdGhlIG1lZXRpbmcgZW5kcywgTmFkaWEgc2F5czogIlRoZSBzY2hvb2xzIGNhbGxlZC4gRml2ZSBtaW51dGVzIG9mIGxvc3Qgd29yayBpcyB0b28gbXVjaC4gVGhleSB3YW50IG5vIGxvc3Qgd29yayBhdCBhbGwuIENhbiB3ZSBwcm9taXNlIHRoYXQsIGFuZCB3aGF0IGRvZXMgaXQgY29zdD8i",
  "SnVzdCBiZWZvcmUgdGhlIG1lZXRpbmcgZW5kcywgTmFkaWEgc2F5czogIkEgc2Nob29sIGluIFRvcm9udG8gd2FudHMgdG8gam9pbiB3aXRoIDMwMCBzdHVkZW50cywgYW5kIENhbmFkaWFuIGRhdGEgaGFzIHRvIHN0YXkgaW4gQ2FuYWRhLiBDYW4gd2UganVzdCBhZGQgdGhlbT8i",
  "SnVzdCBiZWZvcmUgdGhlIG1lZXRpbmcgZW5kcywgTmFkaWEgc2F5czogIkEgc2Vjb25kIG5ldHdvcmsgc2lnbmVkLiBUaGF0J3MgMjAwLDAwMCBsZWFybmVycyBieSB0aGUgZW5kIG9mIHRoZSB5ZWFyLCBub3QgMTAsMDAwLiBEb2VzIHlvdXIgZGVzaWduIHN0aWxsIHdvcms/Ig==",
];
const change = Buffer.from(changes[Math.floor(Math.random() * changes.length)], "base64").toString("utf8");
const text = `# The change\n\n${change}\n\nYou have 10 minutes. Write your answer in week-3/practice/defend/my-answer-to-the-change.md, then say it out loud, in under three minutes.\n`;
writeFileSync(saved, text);
console.log(text);
