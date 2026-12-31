// Runs when you type: npm run check 305 (or 312, 313, 316 or 320)

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { lights, readDesign } from "./design.ts";
import { decide, type Policy } from "./iam.ts";
import { howItLooks } from "../crowd/run.ts";

const week = join(import.meta.dirname, "..");
const top = join(week, "..");
const wanted = process.argv[2];
const read = (path: string) => readFileSync(join(week, path), "utf8");
let allGood = true;

async function part(ticket: string, title: string, run: (check: (label: string, ok: boolean, hint: string) => void) => void | Promise<void>) {
  if (ticket !== wanted) return;
  console.log(`\n${title}`);
  let shown = false;
  try {
    await run((label, ok, hint) => {
      console.log(ok ? `  ✅ ${label}` : `  ⬜ ${label}`);
      if (ok) return;
      allGood = false;
      if (!shown) console.log(`     ${hint}`);
      shown = true;
    });
  } catch (error) {
    allGood = false;
    console.log(`  ❌ ${(error as Error).message}`);
    console.log("     In a .json file, the usual cause is a missing comma, or one comma too many at the end of a list.");
  }
}

const notes = "arn:aws:s3:::phoenix-notes";

await part("305", "PHX-305 · Write the permissions", (check) => {
  const api: Policy = JSON.parse(read("iam/phoenix-api-policy.json"));
  const can = (action: string, resource: string) => decide(api, action, resource) === "allowed";
  check("Phoenix can read a learner's note", can("s3:GetObject", `${notes}/amara/fractions.pdf`), `It needs s3:GetObject on the files in the bucket: ${notes}/*`);
  check("Phoenix can save a learner's note", can("s3:PutObject", `${notes}/amara/fractions.pdf`), `It needs s3:PutObject on ${notes}/*`);
  check("Phoenix can't delete notes", !can("s3:DeleteObject", `${notes}/amara/fractions.pdf`), "Phoenix never deletes notes, so it shouldn't be able to. List the two actions it needs, and nothing else.");
  check("Phoenix can't delete an old version of a note, or open one to the public", !can("s3:DeleteObjectVersion", `${notes}/amara/fractions.pdf`) && !can("s3:PutObjectAcl", `${notes}/amara/fractions.pdf`), "If you allow s3:* and then deny one action, there's always another that you forgot. List the two actions it needs, and nothing else.");
  check("Phoenix can't touch another bucket", !can("s3:GetObject", "arn:aws:s3:::studytech-payroll/2027.csv"), `"Resource": "*" means every bucket in the account. Name the one it needs.`);
  check("Phoenix can't delete or change the bucket itself", !can("s3:DeleteBucket", notes) && !can("s3:PutBucketPolicy", notes), "A star in the actions gives more than you meant. List the two actions it needs.");
  check("Phoenix can't reach a bucket with a similar name", !can("s3:GetObject", "arn:aws:s3:::phoenix-notes-backup/2026.zip"), `phoenix-notes* also matches phoenix-notes-backup. Put a slash before the star: ${notes}/*`);
  check("Phoenix can't create users", !can("iam:CreateUser", "arn:aws:iam::111122223333:user/someone"), "If someone breaks into Phoenix, they get everything Phoenix can do.");

  const agent: Policy = JSON.parse(read("iam/study-agent-policy.json"));
  const agentCan = (action: string, resource: string) => decide(agent, action, resource) === "allowed";
  check("The study agent can list the notes", agentCan("s3:ListBucket", notes), `Listing is something you do to the bucket, not to a file, so the resource is ${notes} with nothing after it.`);
  check("The study agent can read a note", agentCan("s3:GetObject", `${notes}/amara/fractions.pdf`), `Reading is something you do to a file, so the resource is ${notes}/*`);
  check("The study agent can't read another bucket", !agentCan("s3:GetObject", "arn:aws:s3:::studytech-payroll/2027.csv") && !agentCan("s3:ListBucket", "arn:aws:s3:::studytech-payroll"), `"Resource": "*" means every bucket in the account. Name the one it needs.`);
  check("The study agent can't change or delete a note", !agentCan("s3:PutObject", `${notes}/a.pdf`) && !agentCan("s3:DeleteObject", `${notes}/a.pdf`) && !agentCan("s3:DeleteObjectVersion", `${notes}/a.pdf`) && !agentCan("s3:PutObjectAcl", `${notes}/a.pdf`) && !agentCan("s3:PutBucketPolicy", notes), "Allow the two actions it needs, by name. If you allow everything and then deny two things, there's always a third that you forgot. Telling an agent not to delete things isn't a control. Not giving it the permission is.");
});

const proof = existsSync(join(week, "by-hand/proof.json")) ? JSON.parse(read("by-hand/proof.json")) : {};

await part("312", "PHX-312 · Build a network by hand", (check) => {
  check("AWS can see your network, with its gate and its guard", proof.network === true, "This can't see your AWS account, so ask the command that can:  npm run look");
});

await part("313", "PHX-313 · Put Phoenix on a real server", (check) => {
  check("Phoenix answered from the internet", proof.phoenixAnswered === true, "Launch your server, and wait two minutes. Then type npm run look. It asks your server if Phoenix is there.");
  check("And you've taken it all away again", proof.takenAway === true, "Have you opened it on your phone, and deleted the server to see what happens? Then type:  npm run aws:clean");
});

await part("316", "PHX-316 · Make it fast for 10,000 learners", (check) => {
  const results = existsSync(join(week, "crowd/results.json")) ? JSON.parse(read("crowd/results.json")) : {};
  check("You measured it before you changed anything", /^SCAN/.test(results.before?.theDatabaseSays ?? ""), "Type npm run crowd before you fix it. If you've fixed it already: git stash, npm run crowd -- --fresh, then git stash pop.");

  // Ask your own Phoenix to make a new database, and see how that database looks for one learner's sessions.
  const file = join(mkdtempSync(join(tmpdir(), "phoenix-")), "phoenix.db");
  const made = spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", "phoenix/database.ts"], { cwd: top, encoding: "utf8", env: { ...process.env, PHOENIX_DB: file } });
  const plan = made.status === 0 ? howItLooks(new DatabaseSync(file)) : "";
  check("Phoenix's database still starts", made.status === 0, `phoenix/database.ts stopped with this: ${made.stderr?.split("\n").find((line) => /Error/.test(line)) ?? ""} A missing semicolon after the line above yours is the usual cause.`);
  check("It goes straight to one learner's sessions", /USING (COVERING )?INDEX/.test(plan) && /learner_id=\?/.test(plan), `The database says: ${plan}. In phoenix/database.ts, under the sessions table, add: CREATE INDEX IF NOT EXISTS sessions_by_learner ON sessions (learner_id, day);`);
  check("You measured it again afterwards", /INDEX/.test(results.after?.theDatabaseSays ?? "") && results.after.slowestOneIn20Ms < results.before?.slowestOneIn20Ms / 5, "Type npm run crowd again, now that you've fixed it. The second set of numbers goes next to the first.");
});

await part("320", "PHX-320 · Fix the AI's design", (check) => {
  for (const { promise, ok, hint } of lights(readDesign())) check(promise, ok, hint);
});

console.log(allGood ? "\n🎉 All green." : "\nWork on the first ⬜, save your file, then run this again.");
process.exit(allGood ? 0 : 1);
