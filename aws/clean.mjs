// Runs when you type: npm run aws:clean   (PHX-313)
//
// It takes away everything that you made by hand: the server, the network, the role and the bucket.
// It only touches things called phoenix-by-hand. It asks you first, and it's safe to run twice.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { aws, bucketFor, byHand, region, remember, stop, sure, top, whoAmI } from "./helper.mjs";

const { Account } = whoAmI();
const bucket = bucketFor(Account);
const vpcs = aws("ec2", "describe-vpcs", "--filters", `Name=tag:Name,Values=${byHand}`).Vpcs.map((vpc) => vpc.VpcId);
const role = aws("iam", "get-role", "--role-name", byHand);
const thereIsABucket = aws("s3api", "head-bucket", "--bucket", bucket) !== undefined;
const servers = vpcs.flatMap((vpc) => aws("ec2", "describe-instances", "--filters", `Name=vpc-id,Values=${vpc}`, "Name=instance-state-name,Values=pending,running,stopping,stopped,shutting-down").Reservations.flatMap((r) => r.Instances));

const running = servers.filter((server) => server.State.Name !== "shutting-down");
const found = [
  running.length && `${running.length === 1 ? "A server" : `${running.length} servers`}`,
  vpcs.length && "The network, with everything in it",
  role && "The role",
  thereIsABucket && "The bucket, and the file in it",
].filter(Boolean);

if (!found.length) console.log(`\n✅ There's nothing called ${byHand} in ${region}, so there's nothing to take away.`);
else {
  console.log(`\nI found these, all called ${byHand}:\n${found.map((line) => `  • ${line}`).join("\n")}\n`);
  if (!(await sure("Shall I delete them?"))) stop("Nothing's been deleted.");

  if (running.length) aws("ec2", "terminate-instances", "--instance-ids", ...running.map((server) => server.InstanceId));
  if (servers.length) {
    console.log("\nWaiting for the server to go. This takes a minute or two...");
    aws("ec2", "wait", "instance-terminated", "--instance-ids", ...servers.map((server) => server.InstanceId));
    console.log("✅ The server's gone.");
  }
  for (const vpc of vpcs) {
    const inIt = `Name=vpc-id,Values=${vpc}`;
    for (const group of aws("ec2", "describe-security-groups", "--filters", inIt).SecurityGroups) if (group.GroupName !== "default") aws("ec2", "delete-security-group", "--group-id", group.GroupId);
    for (const subnet of aws("ec2", "describe-subnets", "--filters", inIt).Subnets) aws("ec2", "delete-subnet", "--subnet-id", subnet.SubnetId);
    for (const table of aws("ec2", "describe-route-tables", "--filters", inIt).RouteTables) {
      if (table.Associations.some((a) => a.Main)) continue; // AWS made that one, and it goes with the network
      for (const link of table.Associations) aws("ec2", "disassociate-route-table", "--association-id", link.RouteTableAssociationId);
      aws("ec2", "delete-route-table", "--route-table-id", table.RouteTableId);
    }
    for (const gate of aws("ec2", "describe-internet-gateways", "--filters", `Name=attachment.vpc-id,Values=${vpc}`).InternetGateways) {
      aws("ec2", "detach-internet-gateway", "--internet-gateway-id", gate.InternetGatewayId, "--vpc-id", vpc);
      aws("ec2", "delete-internet-gateway", "--internet-gateway-id", gate.InternetGatewayId);
    }
    aws("ec2", "delete-vpc", "--vpc-id", vpc);
  }
  if (vpcs.length) console.log("✅ The network's gone.");
  if (role) {
    const profile = aws("iam", "get-instance-profile", "--instance-profile-name", byHand);
    if (profile?.InstanceProfile.Roles.length) aws("iam", "remove-role-from-instance-profile", "--instance-profile-name", byHand, "--role-name", byHand);
    if (profile) aws("iam", "delete-instance-profile", "--instance-profile-name", byHand);
    for (const name of aws("iam", "list-role-policies", "--role-name", byHand).PolicyNames) aws("iam", "delete-role-policy", "--role-name", byHand, "--policy-name", name);
    for (const policy of aws("iam", "list-attached-role-policies", "--role-name", byHand).AttachedPolicies) aws("iam", "detach-role-policy", "--role-name", byHand, "--policy-arn", policy.PolicyArn);
    aws("iam", "delete-role", "--role-name", byHand);
    console.log("✅ The role's gone.");
  }
  if (thereIsABucket) {
    aws("s3api", "delete-object", "--bucket", bucket, "--key", "phoenix.tgz");
    aws("s3api", "delete-bucket", "--bucket", bucket);
    console.log("✅ The bucket's gone.");
  }
}

const proof = "week-3/by-hand/proof.json";
if (existsSync(join(top, proof)) && JSON.parse(readFileSync(join(top, proof), "utf8")).phoenixAnswered) remember(proof, { takenAway: true });
console.log("\n🎉 It's all gone, and it can't cost you anything. If you'd like to be sure, type: npm run aws:leftovers\n");
