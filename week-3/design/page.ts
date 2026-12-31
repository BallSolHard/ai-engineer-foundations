// Runs when you type: npm run design   (PHX-320)
// It shows your design, what it costs, and which promises it keeps. Change my-design.json, save it, and the page changes by itself.

import { statSync } from "node:fs";
import { createServer } from "node:http";
import { designFile, lights, monthlyBill, readDesign, total, zoneAGoesDark } from "../check/design.ts";
import { picture, pictureStyle, safe } from "../check/picture.ts";

const changed = () => String(statSync(designFile).mtimeMs);

function body(): string {
  try {
    const design = readDesign();
    const all = lights(design), kept = all.filter((light) => light.ok).length, next = all.find((light) => !light.ok);
    const bill = monthlyBill(design), cost = total(bill);
    return `<header><h1>${safe(design.title)}</h1><p class="score ${next ? "" : "done"}">${next ? `${kept} of ${all.length} promises kept` : "Every promise kept"}</p></header>
      <div class="side"><section><h2>What Nadia was promised</h2><ul>${all.map((light) => `<li class="${light.ok ? "ok" : light === next ? "next" : ""}">${safe(light.promise)}${light === next ? `<span>${safe(light.hint)}</span>` : ""}</li>`).join("")}</ul></section>
      <section><h2>The bill, each month</h2><table>${Object.entries(bill).map(([line, amount]) => `<tr><td>${safe(line)}</td><td>$${amount.toFixed(0)}</td></tr>`).join("")}<tr class="total ${cost < 400 ? "ok" : "bad"}"><td>Total</td><td>$${cost.toLocaleString("en-US", { maximumFractionDigits: 0 })}</td></tr></table><p class="small">Omar can sign off $400. This leaves out logs, support and tax.</p></section></div>
      <p><button type="button" id="dark" aria-pressed="false">Zone a goes dark</button> <span id="after" hidden>${safe(zoneAGoesDark(design))}</span></p>
      <div id="lit">${picture(design)}</div><div id="unlit" hidden>${picture(design, "a")}</div>`;
  } catch (error) {
    return `<h1>I can't read my-design.json yet</h1><p class="bad">${safe((error as Error).message)}</p><p>The usual cause is a missing comma, or one comma too many at the end of a list. Fix it and save. This page tries again by itself.</p>`;
  }
}

const page = () => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Your design</title><style>
  *{box-sizing:border-box}body{margin:0;padding:24px 28px;background:#000;color:#eee;font:16px/1.5 system-ui,sans-serif}
  header{display:flex;gap:20px;align-items:baseline;flex-wrap:wrap}h1{font-size:24px;margin:0}h2{font-size:15px;margin:0 0 8px;color:#bbb}.score{margin:0;color:#d8b25c;font-weight:600}.score.done{color:#8fd19e}
  .side{display:grid;grid-template-columns:3fr 2fr;gap:36px;margin:18px 0;max-width:1240px}@media(max-width:760px){.side{grid-template-columns:1fr}}
  ul{list-style:none;margin:0;padding:0}ul li{margin:5px 0;padding-left:28px;position:relative;color:#999}ul li::before{content:"○";position:absolute;left:4px}ul li.ok{color:#fff}ul li.ok::before{content:"✓";color:#8fd19e}ul li.next{color:#fff}ul li.next::before{color:#d8b25c}ul li span{display:block;color:#d8b25c;font-size:14px}
  table{border-collapse:collapse;width:100%}td{padding:3px 0;color:#bbb}td+td{text-align:right;font-variant-numeric:tabular-nums}.total td{border-top:1px solid #444;font-weight:700;font-size:20px;color:#fff;padding-top:8px}.total.bad td+td{color:#ff7b7b}.total.ok td+td{color:#8fd19e}.small{font-size:13px;color:#999}
  button{background:#222;color:#fff;border:1px solid #555;border-radius:8px;padding:8px 16px;font:inherit;cursor:pointer}button:focus-visible{outline:2px solid #d8b25c;outline-offset:2px}button[aria-pressed=true]{background:#d8b25c;color:#000;border-color:#d8b25c}#after{margin-left:10px}
  ol{max-width:900px}ol li{margin:3px 0;color:#bbb}b{color:#fff}.bad{color:#ff7b7b}[hidden]{display:none}${pictureStyle}
  </style><main>${body()}</main><script>
  const now="${changed()}";setInterval(async()=>{try{if(await(await fetch("/changed")).text()!==now)location.reload()}catch{}},1000);
  const button=document.querySelector("#dark");const show=(on)=>{document.querySelector("#lit").hidden=on;document.querySelector("#unlit").hidden=!on;button.setAttribute("aria-pressed",on);document.querySelector("#after").hidden=!on;button.textContent=on?"Bring zone a back":"Zone a goes dark"};
  if(button)button.onclick=()=>show(button.getAttribute("aria-pressed")!=="true");</script></html>`;

const server = createServer((request, response) => {
  if (request.url === "/changed") return void response.end(changed());
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  response.end(page());
});
let port = 4020;
server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code !== "EADDRINUSE" || port > 4030) throw error;
  server.listen(++port, "127.0.0.1");
});
server.on("listening", () => console.log(`\nYour design is at http://localhost:${port}\nOpen week-3/design/my-design.json in Cursor next to it. Leave this running, and stop it with Control and C.\n`));
server.listen(port, "127.0.0.1");
