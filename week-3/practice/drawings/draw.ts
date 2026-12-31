// Runs when you type: npm run draw
// It turns the files in the drawings folder into pictures. Save a file, and the picture changes by itself.

import { readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import type { Drawing } from "../../check/drawings.ts";
import { picture, pictureStyle, safe } from "../../check/picture.ts";

const folder = import.meta.dirname;
const files = ["1-where-things-live.json", "2-a-quiz-is-marked.json", "3-the-study-helper.json"];
const names = ["Drawing 1", "Drawing 2", "Drawing 3"];
function page(n: number): string {
  let body: string;
  try {
    const d = JSON.parse(readFileSync(join(folder, files[n]), "utf8")) as Drawing;
    body = `<h1>${safe(d.title)}</h1>${picture(d)}`;
  } catch (error) {
    body = `<h1>I can't read ${safe(files[n])} yet</h1><p class="bad">${safe((error as Error).message)}</p><p>The usual cause is a missing comma, or one comma too many at the end of a list. Fix it and save. This page tries again by itself.</p>`;
  }
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Drawing ${n + 1}</title><style>
    body{margin:0;padding:24px 28px;background:#000;color:#eee;font:16px/1.5 system-ui,sans-serif}nav a{color:#999;margin-right:18px;text-decoration:none}nav a.on{color:#d8b25c;font-weight:600}
    h1{font-size:24px;margin:14px 0}ol{max-width:900px}li{margin:3px 0;color:#bbb}b{color:#fff}i{color:#d8b25c}.bad{color:#ff7b7b}
    ${pictureStyle}
    </style><nav>${files.map((f, i) => `<a href="/${i + 1}" class="${i === n ? "on" : ""}">${names[i]}</a>`).join("")}</nav>${body}
    <script>const now="${changed()}";setInterval(async()=>{try{if(await(await fetch("/changed")).text()!==now)location.reload()}catch{}},1000)</script></html>`;
}

const changed = () => files.map((f) => statSync(join(folder, f)).mtimeMs).join();

const server = createServer((request, response) => {
  if (request.url === "/changed") return void response.end(changed());
  const n = Math.min(files.length, Math.max(1, Number(request.url?.slice(1)) || 1)) - 1;
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  response.end(page(n));
});

let port = 4010;
server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code !== "EADDRINUSE" || port > 4020) throw error;
  server.listen(++port, "127.0.0.1");
});
server.on("listening", () => console.log(`\nOpen this in your browser: http://localhost:${port}\nLeave this running, and use a second terminal for the checks. To stop it, press Ctrl and C.\n`));
server.listen(port, "127.0.0.1");
