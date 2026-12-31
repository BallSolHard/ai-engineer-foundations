// Phoenix's weekly report: the page that every parent opens on a Sunday evening.
//
// Making one report takes about a tenth of a second, and one copy of Phoenix can only make 4 at a time.
// Everybody else waits in a line. You don't need to change this file.

import { createServer } from "node:http";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { mayComeIn } from "./limit.ts";
import { luck } from "./luck.ts";

export const AT_ONCE = 4;
export const MS_EACH = 100;

export async function startReports() {
  const next = luck(7);
  let beingMade = 0;
  const line: (() => void)[] = [];

  const server = createServer(async (_request, response) => {
    if (!mayComeIn(beingMade, line.length)) {
      response.writeHead(503, { "retry-after": "60" });
      return response.end("It's very busy. Please try again in a minute.");
    }
    if (beingMade >= AT_ONCE) await new Promise<void>((yourTurn) => line.push(yourTurn));
    else beingMade++;

    // Some reports are quick to make, and some are slow. On average, it's MS_EACH.
    await new Promise((done) => setTimeout(done, -Math.log(1 - next()) * MS_EACH));

    // Look closely: Phoenix makes the report even if that parent closed the page a while ago.
    response.end("Here's your weekly report");
    const nextPerson = line.shift();
    if (nextPerson) nextPerson();
    else beingMade--;
  });

  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/report`, stop: () => { server.closeAllConnections(); server.close(); } };
}
