// What the AWS commands have in common.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline/promises";

export const top = join(import.meta.dirname, "..");
export const region = "us-east-1";
export const byHand = "phoenix-by-hand"; // everything that you make by hand has this name
const env = { ...process.env, AWS_PAGER: "", AWS_REGION: region, AWS_DEFAULT_REGION: region };

export function stop(...lines) {
  console.log(`\n${lines.join("\n")}\n`);
  process.exit(1);
}

export function run(command, args, options = {}) {
  return spawnSync(command, args, { cwd: top, encoding: "utf8", env, maxBuffer: 50_000_000, ...options });
}

// Ask AWS something. It gives back what AWS said, or undefined when AWS said that there's no such thing.
export function aws(...args) {
  const { status, stdout, stderr, error } = run("aws", [...args, "--output", "json"]);
  if (error) stop("❌ The AWS CLI isn't installed. Go back to the AWS setup guide.");
  if (status === 0) return stdout.trim() ? JSON.parse(stdout) : {};
  if (/NoSuchEntity|NoSuchBucket|NotFound|Not Found|404|does not exist/.test(stderr)) return undefined;
  if (/Unable to locate credentials|ExpiredToken|InvalidClientTokenId|expired|aws login|Error loading SSO|credentials/i.test(stderr)) stop("❌ You're not signed in to AWS. Type:  aws login", "   Then run this again.");
  stop(`❌ AWS said no, when I tried this: aws ${args.slice(0, 2).join(" ")}`, `   ${stderr.trim().replace(/\d{12}/g, "(account number)")}`, "   It's safe to run this again.");
}

export function whoAmI() {
  const me = aws("sts", "get-caller-identity");
  if (/:root$/.test(me.Arn)) stop("❌ You're signed in as the root user. Sign in as the admin user that you made in the AWS setup guide.");
  return me;
}

// Every bucket in the world needs its own name. This one always comes out the same for you, and it doesn't show your account number.
export const bucketFor = (account) => `${byHand}-${createHash("sha256").update(account).digest("hex").slice(0, 10)}`;

export async function sure(question) {
  if (process.argv.includes("--yes")) return true;
  const ask = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await ask.question(`${question} Type yes: `);
  ask.close();
  return answer.trim().toLowerCase() === "yes";
}

// Your proof that it happened. There's nothing in it that says whose account it was.
export function remember(path, facts) {
  const file = join(top, path);
  const old = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...old, ...facts }, null, 2) + "\n");
}

export const wait = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));
