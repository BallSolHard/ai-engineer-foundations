// Runs when you type: npm run aws:stop-copy   (PHX-417)
// It stops one of the two live copies of Phoenix, so that you can see what AWS does about it.

import { aws, stop, whoAmI } from "./helper.mjs";

whoAmI();
const copies = aws("ecs", "list-tasks", "--cluster", "phoenix", "--service-name", "phoenix", "--desired-status", "RUNNING")?.taskArns ?? [];
if (!copies.length) stop("There aren't any copies running. Is Phoenix live? Type:  npm run aws:up");
if (copies.length < 2) stop("There's only one copy right now, so AWS is probably starting the other one. Wait a minute, and try again.");
aws("ecs", "stop-task", "--cluster", "phoenix", "--task", copies[0], "--reason", "Somebody pulled the plug, to see what happens");
console.log(`
💥 One copy's gone. Keep reloading Phoenix on your phone.

The other copy's still answering, and your session's still there. In about a minute, AWS starts a new one by itself.
You can watch it happen in the console: ECS, the phoenix cluster, Tasks.
`);
