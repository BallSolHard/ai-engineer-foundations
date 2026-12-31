// Runs when you type: npm run aws:down
//
// It takes away everything that npm run aws:up made, and then it looks to see that nothing's left.
// It's terraform destroy, with a few things done in the right order around it.

import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { region, remember, run, stop, sure, top, whoAmI } from "./helper.mjs";

const folder = join(top, "infra/phoenix");
whoAmI();
const pieces = existsSync(join(folder, "terraform.tfstate")) ? run("terraform", ["state", "list"], { cwd: folder }).stdout.split("\n").filter((line) => line && !line.startsWith("data.")).length : 0;

if (!pieces) console.log("\nTerraform doesn't remember making anything, so there's nothing to destroy.");
else {
  console.log(`\nThis deletes all ${pieces} pieces of your live Phoenix, and every session that's saved in it.`);
  if (!(await sure("Shall I?"))) stop("Nothing's been deleted. It's still costing you about 7 cents an hour.");
  // First, so that a merge can't try to release Phoenix into nothing.
  for (const name of ["AWS_DEPLOY_ROLE", "PHOENIX_COPIES"]) run("gh", ["variable", "delete", name]);
  console.log("\nTaking it down. It takes about five minutes, and you don't have to watch. But don't close the terminal.\n");
  const { status } = spawnSync("terraform", ["destroy", "-input=false", "-auto-approve", "-no-color"], { cwd: folder, env: { ...process.env, AWS_REGION: region }, stdio: ["ignore", "ignore", "inherit"] });
  if (status !== 0) stop("❌ Terraform couldn't delete all of it. Run this again. It carries on from where it stopped.", "   If it stops in the same place twice, type npm run stuck 417.");
  console.log(`✅ All ${pieces} pieces are gone.\n`);
}

const left = spawnSync("bash", ["aws/leftovers.sh"], { cwd: top, stdio: "inherit" });
if (left.status === 0 && existsSync(join(top, "week-4/ship-it/live.json"))) remember("week-4/ship-it/live.json", { takenDown: true });
process.exit(left.status ?? 1);
