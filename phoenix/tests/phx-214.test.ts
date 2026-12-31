// Your tests for PHX-214. Run them with: npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { startPhoenix } from "./start-phoenix.ts";

test("a normal session is saved", async () => {
  const phoenix = await startPhoenix();
  try {
    await phoenix.ask("ben", "POST", "/api/sessions", { topic: "Enzymes", minutes: 20, saveId: "a1" });
    const sessions = await phoenix.ask("ben", "GET", "/api/sessions");
    assert.equal(sessions.body[0].topic, "Enzymes");
  } finally {
    phoenix.stop();
  }
});

// Add your own test here. Copy the one above, and change it so it fails on the old code.
