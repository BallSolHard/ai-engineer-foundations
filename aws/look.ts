// Runs when you type: npm run look   (PHX-312 and PHX-313)
//
// It looks at what you've made by hand in your AWS account, and tells you what's right and what's missing.
// It only looks. It never changes anything.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const name = "phoenix-by-hand";
const region = "us-east-1";

function aws(...args: string[]): any {
  const { status, stdout, stderr, error } = spawnSync("aws", [...args, "--region", region, "--output", "json"], { encoding: "utf8", env: { ...process.env, AWS_PAGER: "" } });
  if (error) stop("The AWS CLI isn't installed. Go back to the AWS setup guide.");
  if (status !== 0) stop(/Unable to locate credentials|ExpiredToken|InvalidClientTokenId|expired|aws login|credentials/i.test(stderr) ? "You're not signed in to AWS. Type: aws login" : `AWS said no:\n   ${stderr.trim()}`);
  return stdout.trim() ? JSON.parse(stdout) : {};
}
function stop(message: string): never {
  console.log(`\n❌ ${message}\n`);
  process.exit(2);
}

let allGood = true;
function check(label: string, ok: boolean, hint: string): boolean {
  if (!allGood) return false; // One thing at a time. The rest can't be right yet.
  console.log(ok ? `  ✅ ${label}` : `  ⬜ ${label}\n     ${hint}`);
  if (!ok) allGood = false;
  return ok;
}
const everybody = (rule: any) => (rule.IpRanges ?? []).some((r: any) => r.CidrIp === "0.0.0.0/0") || (rule.Ipv6Ranges ?? []).some((r: any) => r.CidrIpv6 === "::/0");
const covers = (rule: any, port: number) => rule.IpProtocol === "-1" || (rule.FromPort <= port && port <= rule.ToPort);

console.log(`\nLooking in ${region}, for things called ${name}...\n`);

console.log("The network");
const [vpc] = aws("ec2", "describe-vpcs", "--filters", `Name=tag:Name,Values=${name}`).Vpcs ?? [];
check("You have a network of your own", Boolean(vpc), `There's no VPC called ${name} in N. Virginia. Check the name, and the Region at the top right of the console.`);
const inVpc = `Name=vpc-id,Values=${vpc?.VpcId}`;
const subnets = allGood ? aws("ec2", "describe-subnets", "--filters", inVpc).Subnets : [];
check("There's a subnet in it", subnets.length > 0, "Make one subnet in your VPC: 10.0.1.0/24, in us-east-1a.");
const gates = allGood ? aws("ec2", "describe-internet-gateways", "--filters", `Name=attachment.vpc-id,Values=${vpc?.VpcId}`).InternetGateways : [];
check("There's a gate in the wall", gates.length > 0, "Make an internet gateway, and then attach it to your VPC. Making it isn't enough.");
const tables = allGood ? aws("ec2", "describe-route-tables", "--filters", inVpc).RouteTables : [];
const tableFor = (subnetId: string) => tables.find((t: any) => t.Associations.some((a: any) => a.SubnetId === subnetId)) ?? tables.find((t: any) => t.Associations.some((a: any) => a.Main));
const isPublic = (subnetId: string) => tableFor(subnetId)?.Routes.some((r: any) => r.DestinationCidrBlock === "0.0.0.0/0" && r.GatewayId?.startsWith("igw-") && r.State === "active");
const open = subnets.find((s: any) => isPublic(s.SubnetId));
check("Your subnet's public, because its route table says so", Boolean(open), "Your subnet's route table needs a row that sends 0.0.0.0/0 to your internet gateway. And the table has to be associated with your subnet.");

const groups = allGood ? aws("ec2", "describe-security-groups", "--filters", inVpc, `Name=group-name,Values=${name}`).SecurityGroups : [];
const rules = groups[0]?.IpPermissions ?? [];
check("There's a guard at the door", groups.length > 0, `Make a security group called ${name}, in your VPC.`);
check("It lets you in, on port 3000", rules.some((r: any) => covers(r, 3000) && (r.IpRanges?.length || r.Ipv6Ranges?.length)), "Add an inbound rule: Custom TCP, port 3000, source My IP.");
check("And it isn't open to the whole world", !rules.some(everybody), "0.0.0.0/0 means everybody on the internet. Anybody with the address could save things as Amara. Change the source to My IP.");
check("Port 22 is closed", !rules.some((r: any) => covers(r, 22)), "Take the rule for port 22 away. You never need to log in to the server, so that door stays shut.");
const networkDone = allGood;

console.log(networkDone ? "\nThe server" : "\nFix that one, then type npm run look again.");
let healthy = false;
if (networkDone) {
  const servers = aws("ec2", "describe-instances", "--filters", inVpc, "Name=instance-state-name,Values=pending,running").Reservations.flatMap((r: any) => r.Instances);
  const server = servers[0];
  if (!server) {
    console.log("  There's no server in it yet. That's the next ticket, PHX-313.\n\n🎉 Your network's ready. It doesn't cost anything, so you can leave it until next time.");
  } else {
    check("It's a small one", /^t[34]g?\.(nano|micro|small)$/.test(server.InstanceType), `It's a ${server.InstanceType}. A t3.micro is plenty, and it costs about a cent an hour.`);
    check("It's in your public subnet, with a public address", server.PublicIpAddress && isPublic(server.SubnetId), "When you launch it, choose your subnet, and turn on Auto-assign public IP. You can't add that later, so launch it again.");
    check("It's behind your guard", server.SecurityGroups.some((g: any) => g.GroupName === name), `Choose the security group called ${name}. The one that the console makes for you opens port 22 to everybody.`);
    check("It has a role, so it doesn't need a key", Boolean(server.IamInstanceProfile), `Actions, Security, Modify IAM role. Choose ${name}.`);
    if (allGood) {
      try { healthy = (await fetch(`http://${server.PublicIpAddress}:3000/health`, { signal: AbortSignal.timeout(6000) })).ok; } catch {}
      check("Phoenix answers from the internet", healthy, `http://${server.PublicIpAddress}:3000 doesn't answer from here. It takes about two minutes after you launch it, so wait a bit and try again. Still nothing? Did you paste the start-up script into User data? You can't add that later, so terminate the server and launch another one. Or your own address has changed since you made the rule: edit the guard's inbound rule, and choose My IP again.`);
    }
    if (allGood) console.log(`\n🎉 Phoenix is on the internet, and you built every piece under it. Open http://${server.PublicIpAddress}:3000 on your phone.`);
  }
}

// Your proof, with nothing in it that says whose account this is. Commit it with your ticket.
const file = join(import.meta.dirname, "../week-3/by-hand/proof.json");
const old = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
if (networkDone || healthy) mkdirSync(dirname(file), { recursive: true });
if (networkDone || healthy) writeFileSync(file, JSON.stringify({ network: old.network || networkDone, phoenixAnswered: old.phoenixAnswered || healthy }, null, 2) + "\n");
process.exit(allGood ? 0 : 1);
