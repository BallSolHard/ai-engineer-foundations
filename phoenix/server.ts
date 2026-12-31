// Phoenix's backend: it receives requests and sends back answers.

import { createServer } from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import { userInfo } from "node:os";
import { runAgent } from "./agent.ts";
import { whoHas } from "./learners.ts";
import { findSession, listSessions, saveSession } from "./sessions.ts";
import { countStreak } from "./streak.ts";
import { tools } from "./tools.ts";
import { formatMinutes, minutesThisWeek } from "./week.ts";

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "127.0.0.1"; // This computer only. A server on the internet needs 0.0.0.0, which means "anybody".

// Which Phoenix is this? On your laptop there's only one. In Week 4 there are two, and you'll want to know who answered.
const release = process.env.RELEASE ?? "local";
const copy = process.env.COPY ?? process.env.HOSTNAME ?? "1";

const pages: Record<string, [file: string, type: string]> = {
  "/": ["index.html", "text/html"],
  "/style.css": ["style.css", "text/css"],
  "/page.js": ["page.js", "text/javascript"],
  "/agent.js": ["agent.js", "text/javascript"],
  "/wing.js": ["wing.js", "text/javascript"],
  "/fonts/inter.woff2": ["fonts/inter.woff2", "font/woff2"],
  "/fonts/geist-mono.woff2": ["fonts/geist-mono.woff2", "font/woff2"],
};

const server = createServer(async (request, response) => {
  const started = Date.now();
  const { pathname } = new URL(request.url ?? "/", "http://localhost");
  const learner = whoHas(String(request.headers.authorization ?? ""));
  let problem = "";

  try {
    // The page itself. Anyone can load it.
    if (pages[pathname]) return sendFile(response, ...pages[pathname]);

    // "Are you there?" In Week 4, a load balancer asks this every ten seconds.
    if (pathname === "/health") return sendJson(response, 200, { ok: true, release, copy });

    // Everything below belongs to one learner, so first we ask: who are you?
    if (!learner) return sendJson(response, 401, { error: "Please log in" });

    if (request.method === "GET" && pathname === "/api/me") {
      const sessions = await listSessions(learner.id);
      return sendJson(response, 200, { name: learner.name, streak: countStreak(sessions) });
    }

    if (request.method === "GET" && pathname === "/api/sessions") {
      return sendJson(response, 200, await listSessions(learner.id));
    }

    if (request.method === "GET" && pathname.startsWith("/api/sessions/")) {
      const id = String(pathname.split("/").pop());
      const session = await findSession(id, learner.id);
      if (!session) return sendJson(response, 404, { error: "Session not found" });
      return sendJson(response, 200, session);
    }

    if (request.method === "POST" && pathname === "/api/sessions") {
      const body = await readJson(request);
      await saveSession(learner.id, body.topic, Number(body.minutes), body.saveId);
      return sendJson(response, 201, { saved: true });
    }

    // PHX-118: your route goes here.

    // Somebody's talking to the agent. It tells us each thing it does, and we pass it on straight away.
    if (request.method === "POST" && pathname === "/api/agent") {
      const body = await readJson(request);
      response.writeHead(200, { "content-type": "application/x-ndjson", "cache-control": "no-store" });
      problem = await runAgent(learner, String(body.message), (event) => response.write(JSON.stringify(event) + "\n"));
      return response.end();
    }

    if (request.method === "GET" && pathname === "/api/tools") {
      return sendJson(response, 200, Object.entries(tools).map(([name, tool]) => ({ name, description: tool.description, file: tool.file })));
    }

    sendJson(response, 404, { error: "Not found" });
  } catch (error) {
    problem = (error as Error).message;
    console.error("Something went wrong:", error);
    if (response.headersSent) return response.end();
    sendJson(response, 500, { saved: false, error: "Something went wrong" });
  } finally {
    // One line in the log for every request, written so that a computer can search it.
    if (pathname.startsWith("/api/")) {
      const time = new Date(Date.now() + Number(process.env.CLOCK_OFFSET ?? 0)).toISOString();
      console.log(JSON.stringify({
        time, learner: learner?.name.toLowerCase() ?? "nobody", method: request.method, path: pathname,
        status: response.statusCode, ms: Date.now() - started, ...(problem && { error: problem }), release, copy,
      }));
    }
  }
});

async function readJson(request: IncomingMessage) {
  let text = "";
  for await (const chunk of request) text += chunk;
  return JSON.parse(text || "{}");
}

function sendJson(response: ServerResponse, status: number, data: object) {
  response.writeHead(status, { "content-type": "application/json", "x-copy": copy, "x-release": release });
  response.end(JSON.stringify(data));
}

function sendFile(response: ServerResponse, name: string, type: string) {
  response.writeHead(200, { "content-type": type.startsWith("text/") ? `${type}; charset=utf-8` : type });
  response.end(readFileSync(new URL(`public/${name}`, import.meta.url)));
}

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Stop the other program, or run: PORT=3001 npm start`);
    process.exit(1);
  }
  throw error;
});

// When somebody asks Phoenix to stop, it finishes what it's doing first.
process.on("SIGTERM", () => {
  server.close(() => process.exit(0));
  server.closeIdleConnections();
});

server.listen(port, host, () => {
  if (host === "127.0.0.1") {
    console.log(`Phoenix is running at http://localhost:${port}`);
    console.log("Press Control and C to stop it.");
  } else {
    console.log(`Phoenix release ${release}, copy ${copy}, running as ${userInfo().username}, on port ${port}`);
  }
});
