// npm run reset puts the database back to how it was on day one.
import { rmSync } from "node:fs";

// If Phoenix is still running, it would lose the file it's using, and every save after that would fail.
const running = await fetch(`http://localhost:${process.env.PORT ?? 3000}/`, { signal: AbortSignal.timeout(500) }).then(() => true, () => false);
if (running) {
  console.log("Phoenix is still running. Go to its terminal and press Control and C. Then type npm run reset again.");
  process.exit(1);
}

for (const name of ["phoenix.db", "phoenix.db-wal", "phoenix.db-shm"]) {
  rmSync(new URL(name, import.meta.url), { force: true });
}
await import("./database.ts");
console.log("Phoenix's database is back to how it started.");
