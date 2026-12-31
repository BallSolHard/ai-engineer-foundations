// The promises in the brief, written as code, and what a design costs each month.
// The design page and "npm run check 320" both use this.
//
// It checks a drawing, and not a real system. It can't tell whether your code's any good.

import { readFileSync } from "node:fs";
import { inItsPlace, readable, survivesOneBuilding, type Answer, type Drawing } from "./drawings.ts";

export type Design = Drawing & { region: string; runsOn: string; copies: number; size: string; backups: string };
export type Light = { promise: string; ok: boolean; hint: string };

export const designFile = new URL("../design/my-design.json", import.meta.url);
export const readDesign = (): Design => JSON.parse(readFileSync(designFile, "utf8"));

const price = JSON.parse(readFileSync(new URL("../design/prices.json", import.meta.url), "utf8"));
const hours = 730; // in an average month
const sizes: Record<string, { cpu: number; gb: number }> = { small: { cpu: 0.5, gb: 1 }, medium: { cpu: 1, gb: 2 }, large: { cpu: 4, gb: 8 } };
const zonesOf = (d: Design, name: string) => d.pieces[name]?.zones?.length ?? 0;
const nameOf = (d: Design, ...kinds: string[]) => Object.keys(d.pieces).find((name) => kinds.includes(d.pieces[name].is)) ?? "";

export function monthlyBill(d: Design): Record<string, number> {
  const size = sizes[d.size] ?? sizes.large;
  const database = nameOf(d, "RDS", "DynamoDB"), nat = zonesOf(d, nameOf(d, "NAT gateway")), twoZones = zonesOf(d, database) > 1;
  const bill: Record<string, number> = {
    [`${d.copies} ${d.size} ${d.copies === 1 ? "copy" : "copies"} of Phoenix`]: d.copies * hours * (size.cpu * price.fargateVcpuHour + size.gb * price.fargateGbHour),
  };
  if (/kubernetes|eks/i.test(d.runsOn)) bill["The Kubernetes cluster"] = hours * price.kubernetesClusterHour;
  if (nameOf(d, "Load balancer")) bill["The load balancer"] = hours * (price.loadBalancerHour + price.loadBalancerUnitHour);
  if (nat) bill[`${nat === 1 ? "One NAT gateway" : `${nat} NAT gateways`}`] = nat * hours * price.natGatewayHour + 20 * price.natGatewayGb;
  if (d.pieces[database]?.is === "DynamoDB") bill["DynamoDB"] = 6.5 * price.dynamodbMillionReads + 0.7 * price.dynamodbMillionSaves + 20 * (price.dynamodbGbMonth + price.dynamodbBackupGbMonth);
  else if (database) bill[`The database, in ${twoZones ? "two zones" : "one zone"}`] = hours * (twoZones ? price.rdsSmallTwoZonesHour : price.rdsSmallHour) + 20 * (twoZones ? price.rdsDiskTwoZonesGbMonth : price.rdsDiskGbMonth);
  bill["50 GB of notes"] = 50 * price.s3GbMonth;
  return bill;
}
export const total = (bill: Record<string, number>) => Object.values(bill).reduce((sum, amount) => sum + amount, 0);

const yes: Answer = { ok: true, hint: "" };
const no = (hint: string): Answer => ({ ok: false, hint });

function inAmerica(d: Design) {
  return /^us-(east|west)-[12]$/.test(d.region) ? yes : no(`"region" is "${d.region}". That's ${d.region === "eu-west-1" ? "in Ireland" : "not one that we can use"}. The contract says that learners' data stays in the United States. Try "us-east-1".`);
}
function databaseIsPrivate(d: Design) {
  const name = nameOf(d, "RDS", "DynamoDB");
  if (!name) return no('Phoenix needs a database. Keep it, as "RDS" or "DynamoDB".');
  const place = inItsPlace(d, d.pieces[name].is);
  if (!place.ok) return d.pieces[name].is === "RDS" ? no(`The database is in "${d.pieces[name].in}". Anybody on the internet can knock on it. Put it in "data", which is private.`) : place;
  return d.arrows.some((a) => a.from === nameOf(d, "Container") && a.to === name) ? yes : no("Phoenix still has to save sessions. Keep the arrow to the database.");
}
function oneFrontDoor(d: Design) {
  const person = nameOf(d, "Person"), door = nameOf(d, "Load balancer"), app = nameOf(d, "Container");
  if (!door || !app) return no("Keep the load balancer and Phoenix in the design. Move them, but don't take them out.");
  const place = inItsPlace(d, "Load balancer", "NAT gateway");
  if (!place.ok) return place;
  if (d.pieces[app].in !== "app") return no(`Phoenix is in "${d.pieces[app].in}", so people could reach it without going through the front door. Put it in "app", which is private.`);
  if (d.arrows.some((a) => a.from === person && a.to !== door)) return no('Look at the first arrow. The learner goes straight to Phoenix. They should meet the load balancer first: "from": "Learner", "to": "Load balancer".');
  const joined = (from: string, to: string) => d.arrows.some((a) => a.from === from && a.to === to);
  if (!joined(person, door)) return no('Nobody can get in yet. Add an arrow: "from": "Learner", "to": "Load balancer".');
  return joined(door, app) ? yes : no('The load balancer doesn\'t send anybody to Phoenix yet. Add an arrow: "from": "Load balancer", "to": "Phoenix".');
}
function survives(d: Design) {
  const all = survivesOneBuilding(d);
  if (!all.ok) return no(`${all.hint} Like this: "zones": ["a", "b"]`);
  return d.copies >= 2 ? yes : no('There\'s only one copy of Phoenix, and it can\'t be in two buildings at once. "copies" has to be 2 or more.');
}
function backedUp(d: Design) {
  return /\b(every|each)\s+(5|five|4|3|2|four|three|two|single)?\s*(minutes?|seconds?)\b|continuous|point.in.time/i.test(d.backups) ? yes
    : no(`It's backed up "${d.backups}". If you lose the database on Saturday, you lose the whole week. The brief says 5 minutes at most. Write "every 5 minutes".`);
}
function theTeamCanRunIt(d: Design) {
  if (/kubernetes|eks/i.test(d.runsOn)) return no('Four engineers, six weeks, and none of them has ever run Kubernetes. "Fargate" runs containers, and there\'s nothing to look after.');
  return /fargate/i.test(d.runsOn) ? yes : no(`"runsOn" is "${d.runsOn}". Use "Fargate" for this one.`);
}
function affordable(d: Design) {
  const cost = total(monthlyBill(d));
  if (!sizes[d.size]) return no(`"size" is "${d.size}". Use "small", "medium" or "large".`);
  if (!Number.isInteger(d.copies) || d.copies < 1) return no('"copies" has to be a whole number, with no quotation marks.');
  return cost < 400 ? yes : no(`It comes to $${cost.toFixed(0)} a month. What's the biggest line on the bill? The brief says that the busiest minute is under 70 requests a second. That isn't a lot, so you don't need twelve large copies.`);
}

export function lights(d: Design): Light[] {
  const fine = readable(d);
  const rules: [string, (d: Design) => Answer][] = [
    ["Learners' data stays in the United States", inAmerica],
    ["Nobody on the internet can reach the database", databaseIsPrivate],
    ["There's one front door, and nobody can go around it", oneFrontDoor],
    ["One building can go dark, and Phoenix carries on", survives],
    ["If the database is lost, you lose 5 minutes of work at most", backedUp],
    ["Four engineers can have it live in six weeks", theTeamCanRunIt],
    ["It costs less than $400 a month", affordable],
  ];
  return rules.map(([promise, rule]) => ({ promise, ...(fine.ok ? rule(d) : fine) }));
}

// Zone a goes dark. Who's still up?
export function zoneAGoesDark(d: Design): string {
  const phoenix = d.pieces[nameOf(d, "Container")], database = d.pieces[nameOf(d, "RDS", "DynamoDB")], door = d.pieces[nameOf(d, "Load balancer")];
  const gone = [["the load balancer", door], ["Phoenix", phoenix], ["the database", database]].filter(([, piece]) => { const zones = (piece as { zones?: string[] })?.zones; return zones && zones.length < 2 && zones.includes("a"); }).map(([name]) => name);
  if (gone.length) return `Down: ${gone.join(", ")}. Nobody can study tonight.`;
  return d.copies < 2 ? "Down: the only copy of Phoenix. Nobody can study tonight." : "Phoenix carries on, in zone b. Nobody noticed.";
}
