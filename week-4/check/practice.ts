// Runs when you type: npm run practice plans (or clinic, load or slo)

import { readFileSync } from "node:fs";
import { join } from "node:path";

const only = process.argv[2];
const read = (path: string) => readFileSync(join(import.meta.dirname, "../practice", path), "utf8");
let allGood = true;

type Check = (label: string, ok: boolean, hint: string) => void;

async function practice(name: string, title: string, run: (check: Check) => void | Promise<void>) {
  if (only !== name) return;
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
  }
}

await practice("plans", "Would you press yes?", (check) => {
  const answers = JSON.parse(read("plans/answers.json"));
  const right: Record<string, { approve: boolean; line: RegExp; again: string }> = {
    A: { approve: true, line: /update|in-place|change|retention|threshold|destroy/i, again: "Look at the symbols down the left. Is anything being removed?" },
    B: { approve: false, line: /replace|destroy|-\/\+|sessions/i, again: "Find the line that says \"must be replaced\". Replaced means deleted, then made again. What's inside that table?" },
    C: { approve: false, line: /0\.0\.0\.0|cidr|ingress|security_group|security group/i, again: "Nothing gets destroyed here, so what's the harm? Look at who can reach Phoenix before, and who can reach it after." },
  };
  const squash = (text: unknown) => String(text).replace(/\s+/g, " ").trim();
  for (const [plan, { approve, line, again }] of Object.entries(right)) {
    const answer = answers[plan];
    const pasted = squash(answer?.theLineThatDecidedIt), planText = squash(read(`plans/plan-${plan.toLowerCase()}.txt`));
    const fromThePlan = pasted.length >= 12 && [...pasted].some((_, i) => i + 12 <= pasted.length && planText.includes(pasted.slice(i, i + 12)));
    const done = typeof answer?.approve === "boolean" && String(answer.theLineThatDecidedIt).trim();
    check(`Plan ${plan}: your decision is right`, done && answer.approve === approve, done ? again : `Read week-4/practice/plans/plan-${plan.toLowerCase()}.txt, then write true or false, and copy in the line that decided it.`);
    check(`Plan ${plan}: you found the line that matters`, done && fromThePlan && line.test(answer.theLineThatDecidedIt), "Copy the exact line from the plan that made you decide. A word on its own isn't a line.");
  }
});

await practice("clinic", "The clinic", (check) => {
  const answers = JSON.parse(read("clinic/answers.json"));
  const right: Record<string, { is: string; line: RegExp; again: string }> = {
    "server-a": { is: "disk", line: /100%|No space|ENOSPC|\/var\/log/i, again: "The processor's asleep, and there's memory free. Look at the Use% column." },
    "server-b": { is: "nothing", line: /^8$|nproc|load average|0\.02\ds|"ok":true/i, again: "A load of 3 sounds like a lot. How many cores has it got? And how long did a real request take?" },
    "server-c": { is: "memory", line: /Out of memory|Mem:/i, again: "Something's killing Phoenix every twenty minutes. dmesg is where Linux says so." },
    "server-d": { is: "network", line: /timed out|0\.0\.0\.0:3000/i, again: "It answers itself in 18 milliseconds. Who can't reach it?" },
    "pod-1": { is: "no room", line: /Insufficient memory|memory:\s+12Gi|FailedScheduling/i, again: "It never started, so it can't be a bug in the code. What's it asking for, and who's got that much?" },
    "pod-2": { is: "missing setting", line: /TABLE_NAME/i, again: "Ask for the logs from the time before, with --previous. What was the last thing that it said?" },
    "pod-3": { is: "memory limit", line: /OOMKilled|137|256Mi/i, again: "The logs just stop. There's no error, because Phoenix didn't do this. Look at Reason." },
    "pod-4": { is: "wrong check", line: /healthz|404/i, again: "Phoenix says that it's ready. Compare the address in the check with the address that works." },
  };
  for (const [patient, { is, line, again }] of Object.entries(right)) {
    const answer = answers[patient] ?? {};
    const said = String(answer.whatsWrong).trim().toLowerCase();
    const proof = String(answer.theLineThatProvesIt).trim();
    const done = said && proof && String(answer.whatIdDoNext).trim().length > 10;
    const tidy = (text: string) => text.replace(/\s+/g, " ").trim();
    const aRealLine = read(`clinic/${patient}.txt`).split("\n").some((fileLine) => tidy(fileLine) !== "" && tidy(fileLine) === tidy(proof));
    check(`${patient}: you found it, and you can prove it`, Boolean(done && said === is && aRealLine && line.test(proof)),
      !done ? `Open week-4/practice/clinic/${patient}.txt, and fill in all three answers for it.` : said !== is ? again : `"${is}" is right. But that line doesn't prove it. Which one does?`);
  }
});

await practice("load", "Run it till it breaks", async (check) => {
  const { mayComeIn } = await import("../practice/load/limit.ts");
  const { pretendSunday } = await import("../practice/load/practice.ts");
  const answers = JSON.parse(read("load/answers.json"));
  check("You worked out the number first", answers.beforeYouRunIt.reportsASecond === 40, "One report takes a tenth of a second. So if you only made one at a time, how many is that in a second? And Phoenix makes 4 at a time.");
  check("You wrote down what you saw", Object.values(answers.afterYouRunIt).every((text) => String(text).trim().length > 20), "Run npm run load, and look at the wait, and at who gave up. One sentence for each.");

  const quiet = pretendSunday(mayComeIn, 30, 60);
  const busy = pretendSunday(mayComeIn, 60, 60);
  const one = (x: number) => x.toFixed(0);
  check("On a normal evening, nobody's turned away", quiet.turnedAway < 1.5, `With 30 parents a second, you're turning away ${one(quiet.turnedAway)} of them. There's room for everybody. Let a few more people wait.`);
  check("On a very busy evening, the work isn't wasted", busy.gotIt >= 35, `60 a second arrive, and only ${one(busy.gotIt)} get their report. Phoenix can make 40. ${busy.gaveUp > 5 ? "The rest are being made for people who've already left. So how long can the line be?" : "It's standing still while you turn people away. Let some of them wait."}`);
  check("And nobody who gets in waits for long", busy.slowest < 1600, `The slowest 1 in 100 waited ${(busy.slowest / 1000).toFixed(1)} seconds. Make the line shorter.`);

  const sunday = answers.forSunday;
  check("One copy, filled to 60 percent", sunday.oneCopyFilledTo60Percent === 24, "Take the number that one copy can do, and take 60 percent of it.");
  check("Enough copies for Sunday", sunday.copiesWeNeed === 5, "120 parents a second arrive. Divide that by what one copy should do.");
  check("Enough, even if we lose a zone", sunday.howManyInEachOfThreeZones === 3, "One zone's gone, and there are two left. Those two have to hold all of the copies that we need. Round up.");
});

await practice("slo", "Keep the promise", async (check) => {
  const { sli, budget, burnRate, shouldWake } = await import("../practice/slo/slo.ts");
  const near = (a: number, b: number) => Math.abs(a - b) < 0.001;
  const s = (tried: number, failed: number) => ({ tried, worked: tried - failed });
  check("sli: how many out of 100 worked", near(sli(s(1000, 3)), 99.7) && near(sli(s(200, 200)), 0), `1000 tried and 997 worked should give 99.7. It gives ${sli(s(1000, 3))}.`);
  check("sli: when nobody tried, nothing's wrong", sli(s(0, 0)) === 100, `Nothing divided by nothing isn't a number. When nobody tried, give back 100. It gives ${sli(s(0, 0))}.`);
  check("budget: how many are allowed to fail", near(budget(200_000, 99.5), 1000) && near(budget(1_000_000, 99.9), 1000), `200,000 saves with a promise of 99.5 should give 1,000. It gives ${budget(200_000, 99.5)}.`);
  check("burnRate: how fast you're spending it", near(burnRate(s(1000, 30), 99.5), 6) && near(burnRate(s(1000, 1), 99.9), 1), `If 3 in 100 are failing, and half of one is allowed to, that's 6. It gives ${burnRate(s(1000, 30), 99.5)}.`);

  const calm = s(3000, 6);
  check("The phone rings for something big and sudden", shouldWake(s(500, 40), calm), "8 in 100 failed in the last hour. That's a burn rate of 16, so it should ring.");
  check("It rings for something smaller that won't stop", shouldWake(s(500, 17), s(3000, 105)), "3.5 in 100 have been failing for six hours. That's a burn rate of 7, so it should ring.");
  check("It lets people sleep through a slow leak", !shouldWake(s(500, 13), s(3000, 75)), "2.5 in 100 is a burn rate of 5. Somebody should look at it in the morning, and nobody has to wake up for it.");
  check("Two failures at 4am don't wake anybody", !shouldWake(s(4, 2), s(130, 3)), "Only 4 people tried in that hour. A window needs at least 50 saves before you believe it.");
  check("A quiet hour doesn't hide six bad ones", shouldWake(s(10, 0), s(3000, 105)), "Only 10 people tried in the last hour, so that window doesn't count. But 3.5 in 100 have failed for six hours, and that window has 3,000 saves in it. It should ring.");
  check("One poor hour isn't enough by itself", !shouldWake(s(500, 30), s(3000, 36)), "6 in 100 failed in the last hour. That's a burn rate of 12, and the hour needs 14.4. The six hours are at 2.4. Nobody's phone should ring.");
  check("A window with under 50 saves never counts", !shouldWake(s(30, 0), s(45, 30)), "The six hours only have 45 saves in them. Check each window for 50 saves, not just the last hour.");
  const left = read("slo/decision.md").match(/TODO/g)?.length ?? 0;
  check("You've made the decision", left === 0, `week-4/practice/slo/decision.md still has ${left} parts that say TODO. Run npm run slo first. It has the numbers.`);
});

console.log(allGood ? "\n🎉 All green." : "\nWork on the first ⬜, save your file, then run this again.");
process.exit(allGood ? 0 : 1);
