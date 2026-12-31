// Runs when you type: npm run practice network (or places, events, helper, jobs or plan)

import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as rule from "./drawings.ts";
import { canGetOutPrivately, insideVpc, internetCanReach, isPublic, overlapping, partCanReach, type Network } from "./network.ts";

const only = process.argv[2];
const read = (path: string) => readFileSync(join(import.meta.dirname, "../practice", path), "utf8");
let allGood = true;

async function part(name: string, title: string, run: (check: (label: string, ok: boolean, hint: string) => void) => void | Promise<void>) {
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
    console.log("     In a .json file, the usual cause is a missing comma, or one comma too many at the end of a list.");
  }
}

await part("plan", "The plan: what we're building on AWS, and why", (check) => {
  const sections = read("plan/plan.md").split(/^## /m).slice(1);
  const empty = sections.filter((text) => /TODO/.test(text)).map((text) => text.split("\n")[0]);
  check(`You've said why, for all ${sections.length} choices`, sections.length >= 16 && empty.length === 0, empty.length ? `${empty.length} left. The next one is: ${empty[0]}` : "Some of the choices are missing from week-3/practice/plan/plan.md. git diff shows what you took out.");
});

await part("network", "Where everything lives", (check) => {
  const net: Network = JSON.parse(read("network/network.json"));
  const clash = overlapping(net);
  check("No two subnets use the same addresses", clash.length === 0, clash.length ? `${clash[0].join(" and ")} share addresses. Give one of them a range nothing else uses.` : "");
  check("Every subnet fits inside the VPC", Object.keys(net.subnets).every((s) => insideVpc(net, s)), "One of your subnets is outside 10.0.0.0/16. The first two numbers have to be 10.0.");
  check("Learners can reach the load balancer", internetCanReach(net, "load-balancer", 443), "The load balancer needs public subnets, and a rule that lets everyone in on port 443.");
  check("The load balancer can reach Phoenix", partCanReach(net, "load-balancer", "app", 3000), "Phoenix's security group should let the load balancer in on port 3000.");
  check("Nobody can skip the load balancer and reach Phoenix", !internetCanReach(net, "app", 3000) && net.parts.app.subnets.every((s) => !isPublic(net, s)), "Phoenix should be in private subnets, and only accept traffic from the load balancer.");
  check("Phoenix can reach the database", partCanReach(net, "app", "database", 5432), "The database's security group should let Phoenix in on port 5432.");
  const publicData = net.parts.database.subnets.filter((s) => isPublic(net, s));
  check("The database's subnets really are private", publicData.length === 0, `${publicData[0]} has "private" in its name, but look at its route table. What makes a subnet public?`);
  check("Only Phoenix can reach the database", !partCanReach(net, "load-balancer", "database", 5432) && net.securityGroups.database.every((r) => r.from !== "0.0.0.0/0"), "0.0.0.0/0 means everyone. Change it to the security group that needs to get in.");
  check("Phoenix can download updates without being reachable", canGetOutPrivately(net, "app"), "Phoenix's route table has no way out. Send 0.0.0.0/0 to the NAT gateway: \"nat-gateway\".");
  check("The NAT gateways sit in public subnets", net.parts["nat-gateway"].subnets.every((s) => isPublic(net, s)), "A NAT gateway has to reach the internet itself, so it lives in a public subnet. Phoenix stays in the private ones.");
  const zones = (p: string) => new Set(net.parts[p].subnets.map((s) => net.subnets[s].zone)).size;
  check("Everything runs in two Availability Zones", ["load-balancer", "app", "database"].every((p) => zones(p) >= 2), "Each part should have subnets in two different zones.");
});

// The first two lines of every drawing's check. If the file can't be read, nothing else makes sense yet.
function drawing(file: string, check: (label: string, ok: boolean, hint: string) => void): [rule.Drawing, (label: string, answer: rule.Answer) => void] {
  const d: rule.Drawing = JSON.parse(read(`drawings/${file}`));
  const say = (label: string, { ok, hint }: rule.Answer) => check(label, ok, hint);
  const readable = rule.readable(d);
  say("The drawing can be read", readable);
  return [d, (label, answer) => say(label, readable.ok ? answer : { ok: false, hint: readable.hint })];
}

await part("places", "Drawing 1: where everything lives", (check) => {
  const [d, say] = drawing("1-where-things-live.json", check);
  const kinds = Object.values(d.pieces).map((p) => p.is);
  const gone = ["Person", "CloudFront", "Load balancer", "Container", "NAT gateway", "RDS", "S3"].filter((k) => !kinds.includes(k));
  check("Every piece is still in the drawing", gone.length === 0, `There's no ${gone[0]} anymore. Move the pieces, but don't take them out.`);
  say("The worldwide piece is at the edge", rule.inItsPlace(d, "CloudFront", "Route 53", "WAF"));
  say("The bucket isn't in a subnet", rule.inItsPlace(d, "S3"));
  say("The database is where nobody can knock on it", rule.inItsPlace(d, "RDS", "Aurora", "ElastiCache"));
  say("Everything else is in the right layer", rule.inItsPlace(d));
  say("Nothing outside our network has a zone", rule.noZonesOutsideTheNetwork(d));
  say("One building can go dark, and Phoenix carries on", rule.survivesOneBuilding(d));
  say("A learner comes in through the front", rule.comesInThroughTheFront(d));
  say("Phoenix can still save sessions and notes", rule.keepsWorking(d));
});

await part("events", "Drawing 2: a quiz is marked", (check) => {
  const [d, say] = drawing("2-a-quiz-is-marked.json", check);
  say("Phoenix announces it once", rule.announcedOnce(d));
  say("All three teams hear about it", rule.everyTeamHears(d));
  say("Each team has a queue of its own", rule.aQueueEach(d));
  say("The queue carries the ticket, and not the bag", rule.ticketNotTheBag(d));
  say("A message that keeps failing isn't lost", rule.nothingIsLost(d));
  say("Every piece is in its place", rule.inItsPlace(d));
});

await part("helper", "Drawing 3: the study helper", (check) => {
  const [d, say] = drawing("3-the-study-helper.json", check);
  say("The browser never talks to the model", rule.noBrowserToModel(d));
  say("The question comes in through the front", rule.comesInThroughTheFront(d));
  say("The model only talks to Phoenix", rule.modelIsKeptApart(d));
  say("Phoenix finds the right notes, and then it asks", rule.findsNotesFirst(d));
  say("Learners' data stays in the United States", rule.staysInTheUs(d));
  say("Every question and answer is written down", rule.everythingWrittenDown(d));
  say("Every piece is in its place", rule.inItsPlace(d));
  say("One building can go dark, and it carries on", rule.survivesOneBuilding(d));
});

await part("jobs", "Eight jobs, and what you'd pick", (check) => {
  const mine = JSON.parse(read("drawings/jobs.json"));
  for (const name of rule.jobNames) {
    const { ok, hint } = rule.judge(name, mine[name]);
    check(ok ? `${name}: ${mine[name].pick}` : name, ok, hint);
  }
  const left = read("drawings/say-it.md").match(/TODO/g)?.length ?? 0;
  check("One of them is written so you can say it out loud", left === 0, `week-3/practice/drawings/say-it.md has ${left} parts that still say TODO.`);
});

console.log(allGood ? "\n🎉 All green." : "\nWork on the first ⬜, save your file, then run this again.");
process.exit(allGood ? 0 : 1);
