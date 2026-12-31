// A tiny version of what AWS does for you, running on your own laptop.
//
//   npm run cluster    two copies of your Phoenix behind a load balancer
//   npm run incident   the same thing, on a very bad evening
//
// It does three jobs that a real load balancer and Amazon ECS do between them:
//   1. It shares requests out between the copies that are healthy.
//   2. It asks every copy "are you OK?" once a second, and stops using one that doesn't answer twice in a row.
//   3. It starts a new copy whenever there are fewer than two.

import { createServer, request as httpRequest } from "node:http";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { eveningClock, makeWorld } from "../incident/world.ts";
import { startLearners } from "./learners.ts";

const root = join(import.meta.dirname, "..");
const phoenix = join(root, "../phoenix");
const incident = process.argv.includes("--incident");
const world = join(root, incident ? "incident/world" : "cluster/world");
const logFile = join(world, "logs.jsonl");
const stateFile = join(world, "state.json");

if (process.argv.includes("--fresh")) rmSync(world, { recursive: true, force: true });
if (!existsSync(world)) {
  mkdirSync(world, { recursive: true });
  if (incident) await makeWorld(world);
  else {
    // Make the database first. If two copies both try to make it at the same moment, one of them loses, and stops.
    spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", join(phoenix, "database.ts")], { env: { ...process.env, PHOENIX_DB: join(world, "phoenix.db") } });
    const { DatabaseSync } = await import("node:sqlite");
    const db = new DatabaseSync(join(world, "phoenix.db"));
    db.exec("PRAGMA journal_mode = WAL");
    db.close();
  }
}
// On the bad evening, the clock starts at 7:24pm and carries on from there.
const clock = incident ? eveningClock(logFile) : 0;

type Copy = { id: number; port: number; release: string; program: ChildProcess; healthy: boolean; misses: number };
const wanted = 2;
let copies: Copy[] = [];
let nextId = 1;
let turn = 0;
let release: string = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, "utf8")).release : incident ? "2" : "1";
const count = { answered: 0, failed: 0 };

function say(text: string) {
  const time = incident ? new Date(Date.now() + clock).toISOString().slice(11, 19) : new Date().toTimeString().slice(0, 8);
  console.log(`${time}  ${text}`);
}

function startCopy() {
  const id = nextId++;
  const port = 4100 + id;
  const program = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", join(incident ? join(world, "releases", release) : phoenix, "server.ts")], {
    env: { ...process.env, PORT: String(port), HOST: "127.0.0.1", COPY: String(id), RELEASE: release, PHOENIX_DB: join(world, "phoenix.db"), PHOENIX_TABLE: "", CLOCK_OFFSET: String(clock) },
  });
  program.stdout!.on("data", (text) => {
    // Only the lines that a computer can search go in the log.
    const lines = String(text).split("\n").filter((line) => line.startsWith("{"));
    if (lines.length) appendFileSync(logFile, lines.join("\n") + "\n");
  });
  copies.push({ id, port, release, program, healthy: false, misses: 0 });
  say(`Starting copy ${id} (release ${release})`);
}

async function checkHealth() {
  for (const copy of [...copies]) {
    let ok = false;
    try { ok = (await fetch(`http://127.0.0.1:${copy.port}/health`, { signal: AbortSignal.timeout(800) })).ok; } catch {}
    if (ok) {
      copy.misses = 0;
      if (!copy.healthy) { copy.healthy = true; say(`✅ Copy ${copy.id} is healthy. It's getting traffic now`); }
    } else {
      copy.misses++;
      if (copy.healthy && copy.misses >= 2) { copy.healthy = false; say(`❌ Copy ${copy.id} missed two health checks. No more traffic goes to it`); }
      if (copy.program.exitCode !== null || copy.program.signalCode !== null) copies = copies.filter((c) => c !== copy || copy.misses < 2);
    }
  }
  // Keep two copies of the current release running.
  const current = copies.filter((c) => c.release === release);
  if (current.length < wanted) startCopy();

  // During a release, an old copy only leaves when there are already enough healthy ones without it.
  const old = copies.find((c) => c.release !== release);
  if (old && copies.filter((c) => c.healthy && c !== old).length >= wanted) {
    copies = copies.filter((c) => c !== old);
    old.program.kill();
    say(`Copy ${old.id} (release ${old.release}) has finished, and left`);
  }
}

// The load balancer.
const balancer = createServer((request, response) => {
  const healthy = copies.filter((c) => c.healthy);
  if (healthy.length === 0) {
    count.failed++;
    response.writeHead(503, { "content-type": "application/json" }).end(JSON.stringify({ error: "No healthy copies" }));
    return;
  }
  const copy = healthy[turn++ % healthy.length];
  const onward = httpRequest({ host: "127.0.0.1", port: copy.port, path: request.url, method: request.method, headers: request.headers }, (answer) => {
    count.answered++;
    response.writeHead(answer.statusCode ?? 500, answer.headers);
    answer.pipe(response);
  });
  onward.on("error", () => {
    count.failed++;
    if (!response.headersSent) response.writeHead(502, { "content-type": "application/json" });
    response.end(JSON.stringify({ error: "That copy stopped answering" }));
  });
  request.pipe(onward);
});

// The control desk, used by npm run status, stop-copy and release.
const desk = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  const answer = (text: string) => response.end(text + "\n");
  if (url.pathname === "/status") {
    const lines = copies.map((c) => `  Copy ${c.id}   release ${c.release}   ${c.healthy ? "✅ healthy" : "❌ not ready"}`);
    return answer([`Phoenix is on release ${release}.`, ...lines, `Requests answered: ${count.answered}. Requests that got no answer: ${count.failed}.`].join("\n"));
  }
  if (url.pathname === "/stop") {
    const copy = copies.find((c) => c.id === Number(url.searchParams.get("copy")));
    if (!copy) return answer(`There's no copy ${url.searchParams.get("copy")}. Type npm run status to see the copies.`);
    copy.program.kill("SIGKILL");
    say(`💥 Somebody pulled the plug on copy ${copy.id}`);
    return answer(`Copy ${copy.id} is gone. Watch the other terminal, and keep using the page.`);
  }
  if (url.pathname === "/release") {
    const next = url.searchParams.get("to") ?? "";
    if (!incident) return answer("There's only one release here: your own Phoenix.");
    if (!["1", "2"].includes(next)) return answer(`There's no release ${next}. There's 1, and there's 2.`);
    release = next;
    writeFileSync(stateFile, JSON.stringify({ release }));
    say(`Changing to release ${release}, one copy at a time`);
    return answer(`Changing to release ${release}. Type npm run status to follow it.`);
  }
  answer("?");
});

for (const [name, server, port] of [["Phoenix", balancer, 3000], ["The control desk", desk, 3999]] as const) {
  server.on("error", (error: NodeJS.ErrnoException) => {
    console.error(error.code === "EADDRINUSE" ? `Port ${port} is already in use. Is another Phoenix still running? Press Control and C there first.` : error);
    stopEverything();
  });
  server.listen(port, "127.0.0.1");
}

function stopEverything() {
  for (const copy of copies) copy.program.kill();
  process.exit(0);
}
process.on("SIGINT", stopEverything);
process.on("SIGTERM", stopEverything);

writeFileSync(stateFile, JSON.stringify({ release }));
console.log("Phoenix: http://localhost:3000   Press Control and C to stop everything.\n");
startCopy();
startCopy();
setInterval(checkHealth, 1000);
if (incident) {
  const waiting = setInterval(() => {
    if (!copies.some((c) => c.healthy)) return;
    clearInterval(waiting);
    startLearners();
  }, 500);
  setInterval(() => {
    const healthy = copies.filter((c) => c.healthy).length;
    say(`Dashboard: ${healthy} of ${copies.length} copies healthy. ${healthy === copies.length ? "Everything is green." : ""}`);
  }, 10000);
}
