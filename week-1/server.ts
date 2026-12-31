// The backend: it waits for requests and answers them.

import { createServer } from "node:http";
import type { ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import { findDelivery, describeDelivery } from "./rules.ts";

const port = Number(process.env.PORT ?? 3000);

const server = createServer((request, response) => {
  const address = new URL(request.url ?? "/", "http://localhost");
  console.log(request.method, address.pathname + address.search);

  if (address.pathname === "/api/delivery") {
    const customer = address.searchParams.get("customer") ?? "";
    const delivery = findDelivery(customer);

    if (delivery) {
      sendJson(response, 200, { message: describeDelivery(delivery) });
    } else {
      sendJson(response, 404, { message: "We can't find a delivery for that number." });
    }
  } else if (address.pathname === "/") {
    sendFile(response, "index.html", "text/html");
  } else if (address.pathname === "/page.js") {
    sendFile(response, "page.js", "text/javascript");
  } else if (address.pathname === "/style.css") {
    sendFile(response, "style.css", "text/css");
  } else {
    sendJson(response, 404, { message: "Not found" });
  }
});

function sendJson(response: ServerResponse, status: number, data: object) {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(JSON.stringify(data));
}

function sendFile(response: ServerResponse, name: string, type: string) {
  const file = new URL(`public/${name}`, import.meta.url);
  response.writeHead(200, { "content-type": `${type}; charset=utf-8` });
  response.end(readFileSync(file));
}

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Stop the other program, or run: PORT=3001 npm start`);
    process.exit(1);
  }
  throw error;
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Brightway is running at http://localhost:${port}`);
  console.log("Press Control and C to stop it.");
});
