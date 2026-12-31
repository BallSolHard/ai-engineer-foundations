// Runs when you type: npm run prove   (PHX-305)
//
// It sends your two permission files to the real AWS, and asks what they'd allow.
// AWS calls this the policy simulator. It doesn't make anything, and it's free.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { aws, top, whoAmI } from "./helper.mjs";

whoAmI();
const bucket = "arn:aws:s3:::phoenix-notes", note = `${bucket}/amara/fractions.pdf`;
const questions = {
  "Phoenix": ["phoenix-api-policy.json", [["read a note", "s3:GetObject", note, true], ["save a note", "s3:PutObject", note, true], ["delete a note", "s3:DeleteObject", note, false], ["read the payroll", "s3:GetObject", "arn:aws:s3:::studytech-payroll/2027.csv", false]]],
  "The AI agent": ["study-agent-policy.json", [["list the notes", "s3:ListBucket", bucket, true], ["read a note", "s3:GetObject", note, true], ["change a note", "s3:PutObject", note, false], ["delete a note", "s3:DeleteObject", note, false]]],
};

let allGood = true;
console.log("\nWe asked the real AWS. This is what it said.");
for (const [who, [file, asks]] of Object.entries(questions)) {
  const policy = JSON.stringify(JSON.parse(readFileSync(join(top, "week-3/iam", file), "utf8")));
  console.log(`\n${who}`);
  for (const [what, action, resource, should] of asks) {
    const [answer] = aws("iam", "simulate-custom-policy", "--policy-input-list", policy, "--action-names", action, "--resource-arns", resource).EvaluationResults;
    const allowed = answer.EvalDecision === "allowed";
    if (allowed !== should) allGood = false;
    console.log(`  ${allowed === should ? "✅" : "❌"} Can it ${what}? AWS says ${allowed ? "yes" : `no (${answer.EvalDecision})`}`);
  }
}
console.log(allGood
  ? "\n🎉 AWS agrees with you. implicitDeny means that nobody ever said yes, so the answer's no.\n"
  : "\nLook at the ❌. Fix the file, run npm run check 305, and then ask AWS again.\n");
process.exit(allGood ? 0 : 1);
