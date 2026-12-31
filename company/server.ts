// StudyTech AI's own site: the team, Phoenix, how it's built, and the handbook. Your to-do list is online.
// Start it from the top folder with: npm run company
// StudyTech AI is made up for this course, and so are the people in it.

import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { readTeam } from "./first-day.ts";
import { git } from "./git.ts";

const port = Number(process.env.PORT ?? 4000);
const types: Record<string, string> = {
  html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8",
  json: "application/json", webp: "image/webp", svg: "image/svg+xml", txt: "text/plain; charset=utf-8", woff2: "font/woff2",
};

const server = createServer((request, response) => {
  const { pathname } = new URL(request.url ?? "/", "http://localhost");
  try {
    if (pathname === "/api/live") {
      response.writeHead(200, { "content-type": types.json, "cache-control": "no-store" });
      return response.end(JSON.stringify(live()));
    }
    // One plain file name, or one folder and a file name, so nobody can ask for anything outside "public".
    const name = pathname === "/" ? "index.html" : pathname.slice(1);
    const file = new URL(`public/${name}`, import.meta.url);
    if (/^([\w-]+\/)?[\w-]+\.\w+$/.test(name) && existsSync(file)) {
      response.writeHead(200, { "content-type": types[name.split(".").pop()!] ?? "text/plain", "cache-control": "no-store" });
      return response.end(readFileSync(file));
    }
    response.writeHead(404).end();
  } catch (error) {
    console.error("Something went wrong:", error);
    response.writeHead(500).end();
  }
});

// Who's looking, and who's on the team page. It comes from your Git, and from company/team.json.
const live = () => ({ name: git("config", "user.name").split(" ")[0], team: readTeam() });

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. It's probably open in another terminal. Try http://localhost:${port}`);
    process.exit(1);
  }
  throw error;
});

server.listen(port, "127.0.0.1", () => {
  console.log(`StudyTech AI's site is at http://localhost:${port}`);
  console.log("Press Control and C to stop it.");
});
