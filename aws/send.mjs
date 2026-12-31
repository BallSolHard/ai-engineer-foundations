// Runs when you type: npm run aws:send   (PHX-313)
//
// It gets AWS ready for your server:
//   1. it puts Phoenix's code in a private bucket
//   2. it makes a role that's allowed to fetch that one file, and nothing else
//   3. it gives you the script that your server runs when it starts
// You launch the server yourself, in the console.

import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { copy } from "../tools/clipboard.mjs";
import { aws, bucketFor, byHand, run, stop, top, whoAmI } from "./helper.mjs";

const bucket = bucketFor(whoAmI().Account);
console.log("");

const packed = run("bash", ["aws/pack.sh"]);
if (packed.status !== 0) stop("❌ I couldn't pack Phoenix into one file.", packed.stderr.trim());
if (!aws("s3api", "head-bucket", "--bucket", bucket)) aws("s3api", "create-bucket", "--bucket", bucket);
aws("s3api", "put-object", "--bucket", bucket, "--key", "phoenix.tgz", "--body", join(top, "phoenix.tgz"));
console.log("✅ Phoenix's code is in a private bucket.");

const note = (name, policy) => {
  const file = join(tmpdir(), `${byHand}-${name}.json`);
  writeFileSync(file, JSON.stringify({ Version: "2012-10-17", Statement: [policy] }));
  return `file://${file}`;
};
// Who may wear this role? A server.
if (!aws("iam", "get-role", "--role-name", byHand)) {
  aws("iam", "create-role", "--role-name", byHand, "--assume-role-policy-document", note("who", { Effect: "Allow", Principal: { Service: "ec2.amazonaws.com" }, Action: "sts:AssumeRole" }));
}
// What may it do? Read one file. You wrote a policy just like this in PHX-305.
aws("iam", "put-role-policy", "--role-name", byHand, "--policy-name", "fetch-phoenix", "--policy-document", note("what", { Effect: "Allow", Action: "s3:GetObject", Resource: `arn:aws:s3:::${bucket}/phoenix.tgz` }));
// And this one lets you open a terminal on the server from the console, with no key and no open port.
aws("iam", "attach-role-policy", "--role-name", byHand, "--policy-arn", "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore");
const profile = aws("iam", "get-instance-profile", "--instance-profile-name", byHand);
if (!profile) aws("iam", "create-instance-profile", "--instance-profile-name", byHand);
if (!profile?.InstanceProfile.Roles.length) aws("iam", "add-role-to-instance-profile", "--instance-profile-name", byHand, "--role-name", byHand);
console.log("✅ There's a role that can fetch that one file, and nothing else.");

const script = `#!/bin/bash
# Runs once, by itself, when the server starts.
dnf install -y nodejs22
mkdir -p /phoenix && cd /phoenix
aws s3 cp s3://${bucket}/phoenix.tgz .
tar -xzf phoenix.tgz
HOST=0.0.0.0 node --experimental-strip-types server.ts > phoenix.log 2>&1 &
`;
const copied = copy(script);
console.log(`
Here's your server's start-up script. ${copied ? "It's copied already." : "Copy all of it."} Paste it into User data, when you launch the server.
Read it first. It installs Node, it fetches your code, and it starts Phoenix. You could do every line of it by hand.

────────────────────────────────────────
${script}────────────────────────────────────────

Now launch the server. The settings are in week-3/tickets/PHX-313.md, step 3.
`);
