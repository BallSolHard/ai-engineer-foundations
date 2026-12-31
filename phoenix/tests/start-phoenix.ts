// A helper for tests: it starts Phoenix with its own new database,
// so your tests can't touch the real one.

import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const here = resolve(import.meta.dirname, "..");

export async function startPhoenix() {
  const app = process.env.PHOENIX_APP ?? here;
  const port = 20000 + Math.floor(Math.random() * 10000); // a quiet range, so nothing else on your laptop has it
  const file = join(mkdtempSync(join(tmpdir(), "phoenix-")), "phoenix.db");
  const program = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", join(app, "server.ts")], {
    env: { ...process.env, PORT: String(port), HOST: "127.0.0.1", PHOENIX_DB: file, PHOENIX_TABLE: "" },
  });
  let output = "";
  program.stdout.on("data", (text) => (output += text));
  program.stderr.on("data", (text) => (output += text));

  // Ask Phoenix something, as one of the learners. Try: ask("amara", "GET", "/api/me")
  async function ask(who: string, method: string, path: string, body?: object) {
    const answer = await fetch(`http://localhost:${port}${path}`, {
      method,
      headers: { "content-type": "application/json", authorization: `pass-${who}` },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await answer.text();
    return { status: answer.status, body: text ? JSON.parse(text) : null };
  }

  // Talk to the agent, and get back what it said, and which tools it used. Try: talk("ben", "What's my streak?")
  async function talk(who: string, message: string) {
    const answer = await fetch(`http://localhost:${port}/api/agent`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `pass-${who}` },
      body: JSON.stringify({ message }),
    });
    const events = (await answer.text()).trim().split("\n").map((line) => JSON.parse(line));
    return { said: String(events.at(-1).text), used: events.filter((e) => e.type === "tool").map((e) => String(e.name)) };
  }

  for (let i = 0; ; i++) {
    if (program.exitCode !== null || i > 80) {
      program.kill();
      throw new Error(`Phoenix didn't start. It said:\n${output}`);
    }
    try { await fetch(`http://localhost:${port}/health`); break; } catch { await new Promise((r) => setTimeout(r, 100)); }
  }
  return { ask, talk, file, stop: () => program.kill(), output: () => output };
}
