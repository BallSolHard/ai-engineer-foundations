// Runs when you type: npm run check 401 (or 409, 417, 420, 421, 430 or 431)

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startPhoenix } from "../../phoenix/tests/start-phoenix.ts";
import type { Session } from "../incident/world.ts";

const week = join(import.meta.dirname, "..");
const top = join(week, "..");
const only = process.argv[2];
const read = (path: string) => readFileSync(join(top, path), "utf8");
let allGood = true;

type Check = (label: string, ok: boolean, hint: string) => void;

async function ticket(number: string, title: string, run: (check: Check) => void | Promise<void>) {
  if (only !== number) return;
  console.log(`\nPHX-${number} · ${title}`);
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
  }
}

const withoutComments = (text: string) => text.replace(/^\s*(#|\/\/).*$/gm, "");

// Your Phoenix, in another folder, so that we can break it without touching yours.
function anotherPhoenix(change: (folder: string) => void) {
  const copy = join(mkdtempSync(join(tmpdir(), "phoenix-")), "phoenix");
  cpSync(join(top, "phoenix"), copy, { recursive: true, filter: (from) => !/node_modules|\.db/.test(from) });
  change(copy);
  return copy;
}
function testsPass(file: string, app = join(top, "phoenix")) {
  return spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", "--test", file], { cwd: top, env: { ...process.env, PHOENIX_APP: app, PHOENIX_TABLE: "", NODE_TEST_CONTEXT: undefined } }).status === 0;
}

await ticket("401", "Build a bucket with code", (check) => {
  const file = join(top, "infra/bucket/main.tf");
  const code = existsSync(file) ? withoutComments(readFileSync(file, "utf8")) : "";
  check("main.tf says which provider it needs", /required_providers/.test(code) && /provider\s+"aws"/.test(code), "Make infra/bucket/main.tf, and start with the terraform block and the provider block.");
  check("It describes a bucket", /resource\s+"aws_s3_bucket"\s+"\w+"/.test(code), 'Add a block that starts: resource "aws_s3_bucket" "notes"');
  check("Everything gets the project label", /"?project"?\s*=\s*"phoenix"/i.test(code), "Add default_tags to the provider block, so you can always find what you made.");
  const state = join(top, "infra/bucket/terraform.tfstate");
  const snapshot = existsSync(state) ? JSON.parse(readFileSync(state, "utf8")) : undefined;
  const valid = !!snapshot?.lineage && snapshot?.serial > 0 && Array.isArray(snapshot?.resources);
  check("Terraform's made something from this folder", valid, "It hasn't yet. Run terraform plan, read it, then terraform apply.");
  check("And there's nothing left", valid && snapshot.resources.length === 0, "When you've finished every step, run terraform destroy.");
  console.log("     That's what Terraform remembers. To see what's really there, type npm run aws:leftovers.");
});

await ticket("409", "Make the pipeline say no", (check) => {
  const test = "phoenix/tests/streak.test.ts";
  const there = existsSync(join(top, test));
  const passes = there && testsPass(test);
  const stillBroken = /minutes\s*>\s*10\b/.test(withoutComments(read("phoenix/streak.ts")));
  check("You've written the test that Amara needed", passes, stillBroken ? "Amara's bug is still in your phoenix/streak.ts, or it's back in there. Fix that first. It's PHX-101, and it's one character." : there ? "It doesn't pass on your own Phoenix yet. Type npm test, and read what it expected." : `Make a new file: ${test}. Copy the first test in phx-214.test.ts, and change it. Ask for /api/me as Amara, and expect her streak to be 3.`);
  check("It would have caught her bug", passes && !testsPass(test, anotherPhoenix((copy) => cpSync(join(top, "week-2/check/before/streak.ts"), join(copy, "streak.ts")))), "We put the old bug back in another copy of Phoenix, and your test still passed. Does it look at Amara's streak, and expect 3?");
  const file = read(".github/workflows/phoenix.yml");
  const code = file.replace(/(^|\s)#.*$/gm, "");
  const [, testJob = "", releaseJob = ""] = code.split(/^ {2}(?:test|release):\s*$/m);
  const steps = testJob.split(/^ {6}- /m).slice(1);
  const testStep = steps.find((step) => /(^| {8})run:/m.test(step) && /\bnpm (run )?test\b/.test(step));
  const shaped = Boolean(testStep) && !/\t/.test(file);
  const hidden = Boolean(testStep) && /\|\||continue-on-error|^ {8}if:/m.test(testStep!);
  check("The test job runs the tests", shaped, /npm (run )?test/.test(testJob)
    ? "The words are right, but GitHub won't accept the shape. Put exactly six spaces before - name:, and eight before run:, like the steps above it. No tabs."
    : "Under the comment in the test job, add a step with two lines: a name, and run: npm test. Line it up with the steps above it.");
  check("Nothing hides a failure", !hidden && !/continue-on-error:\s*true|npm (run )?test\s*\|\|/.test(testJob), "Take out anything that lets the job carry on after a failed test, or that stops the step from running: ||, continue-on-error, and if.");
  check("The release waits for the tests", /^ {4}needs:\s*(\[?\s*test\s*\]?|\n {6}- test)\s*$/m.test(releaseJob), "Under release:, add needs: test, with four spaces in front of it.");
});

await ticket("417", "Take Phoenix live", (check) => {
  const users = ["server.ts", "tools.ts"].filter((file) => /from\s+["']\.\/sessions\.ts["']/.test(withoutComments(read(`phoenix/${file}`)).replace(/^import type .*$/gm, "")));
  const switched = ["server.ts", "tools.ts"].filter((file) => /from\s+["']\.\/store\.ts["']/.test(withoutComments(read(`phoenix/${file}`))));
  check("Phoenix gets its sessions from store.ts", switched.length === 2 && users.length === 0, `In ${(users[0] ?? "server.ts")}, near the top, there's a line that brings in listSessions from "./sessions.ts". Change it to "./store.ts". Do the same in the other file.`);
  check("And nothing's changed on your laptop", testsPass("phoenix/tests/phx-214.test.ts"), "Your own tests should still pass, because store.ts uses sessions.ts when there's no table. Run npm test to see what broke.");
  const lines = read("phoenix/Dockerfile").split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
  const last = (start: RegExp) => lines.findLastIndex((line) => start.test(line));
  const user = last(/^USER\s+/i);
  check("Phoenix doesn't run as root", user >= 0 && !/^USER\s+(root|0)\b/i.test(lines[user]), "In phoenix/Dockerfile, under the PHX-417 comment, add one line. The Node image comes with an ordinary user called node, and the word that switches to it is USER.");
  check("It switches at the right moment", user > last(/^(COPY|RUN)\b/i) && user < last(/^CMD\b/i), "Put it after the last COPY, and before CMD. Any earlier, and the npm ci line isn't allowed to write its files, so the build fails.");
  check("It's a user that exists in this image", /^USER\s+(node|1000)(:\S+)?$/i.test(lines[user] ?? ""), "The Node image has a user called node, in small letters. Other names aren't in there, so the box wouldn't start.");
});

await ticket("420", "Get learners saving again", async (check) => {
  const { whatToRestore } = await import("../incident/restore.ts");
  const s = (id: number): Session => ({ id, learner_id: 1, topic: "x", minutes: 1, day: "2027-01-01" });

  const world = join(week, "incident/world");
  if (!existsSync(join(world, "state.json"))) return check("The incident has started", false, "Open a second terminal, and type: npm run incident");
  const { release } = JSON.parse(readFileSync(join(world, "state.json"), "utf8"));
  check("Learners can save again", release === "1", `Phoenix is on release ${release}. Prove from the logs that this release is the problem, then go back to the last good one.`);

  const back = whatToRestore([s(1), s(2), s(3)], [s(2), s(4)]).map((x) => x.id).join();
  check("whatToRestore finds only what's missing", back === "1,3", `If the backup has 1, 2 and 3, and the database has 2 and 4, it should give back 1 and 3. It gives "${back}".`);

  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(join(world, "phoenix.db"));
  const total = (where: string) => Number(db.prepare(`SELECT COUNT(*) AS n FROM sessions WHERE ${where}`).get()!.n);
  check("Diego's six sessions are back", total("learner_id = 4") >= 6, "Run npm run restore, read the list, then run it again with: npm run restore -- --yes");
  check("Nobody lost anything they saved after 6pm", total("id IN (201, 202)") === 2, "Amara and Ben saved work after the backup, and it's gone. Start the world again with npm run incident -- --fresh, and restore only what's missing.");
});

await ticket("421", "Build the alarm that should've rung", async (check) => {
  const { shouldAlarm } = await import("../incident/alarm.ts");
  const rule = (...tries: [worked: number, failed: number, right: boolean][]) => {
    const wrong = tries.find(([worked, failed, right]) => shouldAlarm(worked, failed) !== right);
    return { ok: !wrong, hint: wrong ? `${wrong[0]} saves worked, and ${wrong[1]} failed. Your alarm ${wrong[2] ? "stayed quiet, and it should ring" : "rang, and it should stay quiet"}. ` : "" };
  };
  const bad = rule([0, 45, true], [90, 10, true], [94, 6, true], [5, 5, true], [0, 30, true]);
  check("It rings when learners can't save", bad.ok, bad.hint + "Add the two numbers together. That's how many saves there were. More than 5 in every 100 of them failed when failed / total is more than 0.05.");
  const fine = rule([100, 0, false], [400, 6, false], [95, 5, false]);
  check("It stays quiet on a normal evening", fine.ok, fine.hint + "Exactly 5 in 100 isn't more than 5 in 100. So use >, and not >=.");
  const night = rule([2, 1, false], [1, 2, false], [0, 0, false], [0, 9, false]);
  check("And it lets people sleep when it's one person's Wi-Fi", night.ok, night.hint + "There were fewer than 10 saves in that minute. Both halves of the rule have to be true: total >= 10 && ...");
  if (bad.ok && fine.ok && night.ok) console.log("     Play the evening again: npm run alarm");
});

await ticket("430", "Build what a learner asked for", async (check) => {
  const { tools } = await import("../../phoenix/tools.ts");
  const known = ["save_session", "get_streak", "list_sessions", "open_session", "get_week"];
  const [name] = Object.keys(tools).filter((tool) => !known.includes(tool));
  const tool = tools[name];
  check("Phoenix has a new tool", Boolean(tool), "Add it to phoenix/tools.ts, under the others. Give it a name that says what it does, like best_day.");
  check("A model could tell what it's for", (tool?.description ?? "").trim().length >= 20, "A real model only sees the name and the description. Write one that somebody who's never seen Phoenix would understand.");
  check("The practice model knows when to use it", Boolean(tool?.words?.length), 'Add words: ["best day"], with the words that a learner would really say.');

  const phoenix = await startPhoenix();
  try {
    const say = tool?.words?.[0] ?? "";
    const amara = tool ? await phoenix.talk("amara", say) : { said: "", used: [] };
    const ben = tool ? await phoenix.talk("ben", say) : { said: "", used: [] };
    check("It answers a learner", amara.used.includes(name) && !/needs a "say"|won't guess/.test(amara.said) && amara.said.length > 8, tool ? `As Amara, we said "${say}". Phoenix said: "${amara.said}" Your tool gives back { say: "..." }, and Phoenix reads it out.` : "First, the tool.");
    check("Everybody gets their own answer", Boolean(tool) && amara.said !== ben.said, `Amara and Ben have studied different things, and they both got: "${amara.said}" Use learner.id, the way get_streak does.`);
    const nobody = tool ? await phoenix.talk("hugo", say) : { said: "" };
    check("It copes with somebody who's hardly studied", Boolean(tool) && !/NaN|undefined|null|Infinity|won't guess/.test(nobody.said), `Hugo's only got one session. Phoenix told him: "${nobody.said}"`);
    const { DatabaseSync } = await import("node:sqlite");
    const db = new DatabaseSync(phoenix.file);
    db.exec("PRAGMA busy_timeout = 3000; DELETE FROM sessions WHERE learner_id = 8");
    db.close();
    const empty = tool ? await phoenix.talk("hugo", say) : { said: "" };
    check("And with somebody who's never saved anything", empty.said.length > 8 && !/NaN|undefined|null|Infinity|needs a "say"|won't guess/.test(empty.said), `On AWS, the table starts empty, so this is what you'll see first. Phoenix said: "${empty.said}"`);
  } finally {
    phoenix.stop();
  }

  const file = "phoenix/tests/phx-430.test.ts";
  const there = existsSync(join(top, file));
  const passes = there && testsPass(file);
  check("You've written a test for it", passes, there ? "Your test doesn't pass yet. Run npm test, and read what it expected." : `Make ${file}. This time, use phoenix.talk("amara", "..."), and look at what was said.`);
  check("The test would notice if it broke", passes && Boolean(tool) && !testsPass(file, anotherPhoenix((copy) => writeFileSync(join(copy, "tools.ts"), read("phoenix/tools.ts") + `\ndelete tools[${JSON.stringify(name)}];\n`))), "We took your tool out of another copy of Phoenix, and your test still passed. Check the answer itself, and not only that there was one.");
});

await ticket("431", "Put your own feature live", (check) => {
  const file = join(week, "ship-it/live.json");
  const live = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  check("Your Phoenix went live", Boolean(live.live), "Type npm run aws:up on your phx-431 branch. It writes down that it worked.");
  check("And you took it down again", live.takenDown === true, "When you've finished with it, type npm run aws:down. It's costing you about 7 cents an hour.");
  if (live.minutes) console.log(`     From nothing to live in ${live.minutes} minutes.`);
});

console.log(allGood ? "\n🎉 All green." : "\nWork on the first ⬜, save your file, then run this again.");
process.exit(allGood ? 0 : 1);
