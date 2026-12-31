// Runs when you type: npm run aws:up   (PHX-417 and PHX-431)
//
// It puts Phoenix live, in three steps. You could type every one of them yourself:
//   1. terraform plan and terraform apply, in infra/phoenix. That builds the 27 pieces.
//   2. It tells GitHub which AWS role your pipeline can borrow.
//   3. It starts the pipeline, and waits. The pipeline tests what's on main, builds it, and releases it.
// It's safe to run twice.

import { writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { copy } from "../tools/clipboard.mjs";
import { region, remember, run, stop, sure, top, wait } from "./helper.mjs";

const folder = join(top, "infra/phoenix");
const terraform = (...args) => run("terraform", args, { cwd: folder });
const gh = (...args) => run("gh", args);
const started = Date.now();
const minutes = () => `${Math.floor((Date.now() - started) / 60_000)}m ${String(Math.floor(((Date.now() - started) / 1000) % 60)).padStart(2, "0")}s`;
const tidy = (text) => text.replace(/\d{12}/g, "(account number)").trim();

// Is this computer ready?
const ready = run("bash", ["tools/doctor.sh", "4"]);
if (ready.status !== 0) stop("❌ Your computer isn't ready yet:", "", ...ready.stdout.split("\n").filter((line, i, all) => line.startsWith("❌") || all[i - 1]?.startsWith("❌")));

// What goes live is what's on main, on GitHub. Not what's on your laptop.
run("git", ["fetch", "origin", "main"]);
const onMain = (file) => run("git", ["show", `origin/main:${file}`]).stdout ?? "";
if (!/from\s+["']\.\/store\.ts["']/.test(onMain("phoenix/server.ts"))) stop("❌ The Phoenix that's on main still keeps its sessions in a file on one computer.", "   Do PHX-417 up to the merge first. What goes live is what's on main.");

// Your repository's full name, the way AWS wants it. The numbers never change, even if you rename it.
const where = gh("api", "repos/{owner}/{repo}", "--jq", '"repo:\\(.owner.login)@\\(.owner.id)/\\(.name)@\\(.id)"');
if (where.status !== 0) stop("❌ I couldn't find your repository on GitHub.", `   ${tidy(where.stderr)}`);
writeFileSync(join(folder, "terraform.tfvars"), `github_repository = "${where.stdout.trim()}"\n`);

// 1. The plan
console.log("\nStep 1 of 3 · Asking Terraform what it would build...");
const init = terraform("init", "-input=false");
if (init.status !== 0) stop("❌ terraform init didn't work.", tidy(init.stderr));
const planned = terraform("plan", "-input=false", "-out=phoenix.tfplan");
if (planned.status !== 0) stop("❌ terraform plan didn't work.", tidy(planned.stderr));
const plan = JSON.parse(terraform("show", "-json", "phoenix.tfplan").stdout);
const changes = (plan.resource_changes ?? []).filter((r) => r.mode === "managed");
const making = changes.filter((r) => r.change.actions.includes("create")), removing = changes.filter((r) => r.change.actions.includes("delete"));

const groups = {
  "The network, in two buildings": /^aws_(vpc|subnet|internet_gateway|route|route_table|route_table_association)$/,
  "The guards at the doors": /security_group/,
  "The front door: a load balancer": /^aws_lb/,
  "Somewhere to keep and run Phoenix": /^aws_(ecr|ecs)/,
  "The table for learners' sessions": /dynamodb/,
  "Who's allowed to do what": /^aws_iam/,
  "Logs, and an alarm": /cloudwatch/,
};
if (making.length) {
  console.log(`\nIt'll make ${making.length} pieces:\n`);
  for (const [name, type] of Object.entries(groups)) {
    const count = making.filter((r) => type.test(r.type)).length;
    if (count) console.log(`  ${String(count).padStart(2)}  ${name}`);
  }
  if (removing.length) console.log(`\n⚠️  And it'll delete ${removing.length}: ${removing.map((r) => r.address).join(", ")}`);
  console.log("\nIt costs about 7 cents an hour, until you type npm run aws:down.\n");
  if (!(await sure("Shall I build it?"))) stop("Nothing's been built.");
  console.log("\nBuilding. The load balancer's the slow one, and it takes about three minutes.\n");
  await apply(making.length);
} else console.log("✅ It's all there already.");

// 2. The pipeline's role
const output = (name) => terraform("output", "-raw", name).stdout.trim();
for (const [name, value] of [["AWS_DEPLOY_ROLE", output("pipeline_role")], ["PHOENIX_COPIES", output("copies")]]) {
  const set = gh("variable", "set", name, "--body", value);
  if (set.status !== 0) stop(`❌ I couldn't tell GitHub about ${name}.`, `   ${tidy(set.stderr)}`);
}
console.log(`\nStep 2 of 3 · ✅ GitHub knows which role to borrow. There's no key anywhere. (${minutes()})`);

// 3. The pipeline
console.log("\nStep 3 of 3 · Starting your pipeline. It tests Phoenix, builds it, and releases it. About five minutes.\n");
const lastRun = () => JSON.parse(gh("run", "list", "--workflow", "phoenix.yml", "--branch", "main", "--event", "workflow_dispatch", "--limit", "1", "--json", "databaseId").stdout || "[]")[0]?.databaseId;
const before = lastRun();
const go = gh("workflow", "run", "phoenix.yml", "--ref", "main");
if (go.status !== 0) stop("❌ GitHub wouldn't start the pipeline.", `   ${tidy(go.stderr)}`);
let id;
for (let i = 0; i < 20 && !id; i++) {
  await wait(3);
  const now = lastRun();
  if (now && now !== before) id = now;
}
if (!id) stop("❌ I started it, but I can't find it. Look at the Actions tab of your repository on GitHub.");

const said = new Set();
let done;
while (!done) {
  const view = gh("run", "view", String(id), "--json", "status,conclusion,jobs,url");
  if (view.status === 0) {
    const now = JSON.parse(view.stdout);
    for (const job of now.jobs) for (const step of job.steps ?? []) {
      const key = `${job.name}/${step.name}`;
      if (step.status !== "completed" || said.has(key) || /^(Set up job|Complete job|Post |Run actions\/)/.test(step.name)) continue;
      said.add(key);
      if (step.conclusion !== "skipped") console.log(`  ${step.conclusion === "success" ? "✅" : "❌"} ${step.name}   (${minutes()})`);
    }
    if (now.status === "completed") done = now;
  }
  if (!done) await wait(process.env.PHOENIX_HURRY ? 1 : 8);
}
if (done.conclusion !== "success") stop(`❌ The pipeline stopped, so nothing new went live. It says why here:`, `   ${done.url}`, "   Fix it, merge the fix, and run this again. Your AWS pieces are still there, and they still cost about 7 cents an hour.");

const address = output("phoenix_address");
let answers = false;
for (let i = 0; i < 30 && !answers; i++) {
  try { answers = (await fetch(`${address}/health`, { signal: AbortSignal.timeout(5000) })).ok; } catch {}
  if (!answers) await wait(process.env.PHOENIX_HURRY ? 1 : 5);
}
if (!answers) stop("❌ The release worked, but Phoenix isn't answering yet. Try the address in a minute:", `   ${address}`);

// The proof goes with PHX-431. It says when, and it doesn't say whose account.
if (/^phx-431/i.test(run("git", ["branch", "--show-current"]).stdout.trim())) remember("week-4/ship-it/live.json", { live: new Date().toISOString().slice(0, 10), minutes: Math.round((Date.now() - started) / 60_000) });
copy(address);
console.log(`
🎉 Phoenix is live. From nothing to the internet in ${minutes()}.

   ${address}

Send that to your phone, and open it. It has two copies, in two buildings in ${region}.
It's costing you about 7 cents an hour. When you've finished:  npm run aws:down
`);

// Terraform's own words are long. This says the same thing, one piece at a time.
function apply(howMany) {
  return new Promise((finished) => {
    const program = spawn("terraform", ["apply", "-input=false", "-no-color", "phoenix.tfplan"], { cwd: folder, env: { ...process.env, AWS_REGION: region } });
    let text = "", problem = "", count = 0;
    program.stderr.on("data", (more) => (problem += more));
    program.stdout.on("data", (more) => {
      text += more;
      const lines = text.split("\n");
      text = lines.pop();
      for (const line of lines) {
        const made = line.match(/^([\w.[\]"-]+): Creation complete/);
        if (made) console.log(`  ${String(++count).padStart(2)} of ${howMany}   ${made[1]}`);
      }
    });
    program.on("exit", (status) => {
      if (status === 0) return finished();
      stop("❌ Terraform stopped in the middle. What it made is still there, and it remembers.", tidy(problem), "", "Run this again, and it'll carry on. Or take it all away:  npm run aws:down");
    });
  });
}
