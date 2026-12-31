// Reads your Git, so the board and the first-day list can update themselves.
// It only looks. It never changes anything.

import { execFileSync } from "node:child_process";
import type { Ticket } from "./tickets.ts";

export type Column = "todo" | "doing" | "review" | "done";

const top = new URL("..", import.meta.url).pathname;

export function git(...args: string[]): string {
  try {
    return execFileSync("git", args, { cwd: decodeURIComponent(top), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

export function readGit() {
  const lines = (text: string) => text.split("\n").filter(Boolean);
  return {
    branch: git("branch", "--show-current"),
    local: lines(git("for-each-ref", "--format=%(refname:lstrip=2)", "refs/heads")),
    pushed: lines(git("for-each-ref", "--format=%(refname:lstrip=3)", "refs/remotes")),
    onMain: lines(git("log", "main", "--format=%s", "-n", "1000")),
  };
}

type State = ReturnType<typeof readGit>;

// GitHub writes "Merge pull request #5 from you/phx-101-streak" when you merge.
// If you choose "Squash and merge", it writes the title and the number: "PHX-101: count ten minutes (#5)".
export function isMerged(name: RegExp, state: State): boolean {
  return state.onMain.some((line) => name.test(line) && (/^Merge (pull request|branch)/.test(line) || /\(#\d+\)$/.test(line)));
}

export function columnFor(ticket: Ticket, state: State): Column {
  const names = ticket.branches ?? [ticket.id];
  const patterns = names.map((name) => new RegExp(`${name}(?!\\d)`, "i"));
  if (patterns.every((name) => isMerged(name, state))) return "done";

  // The ones that aren't finished: is anything pushed, or started?
  const open = patterns.filter((name) => !isMerged(name, state));
  if (open.some((name) => state.pushed.some((branch) => name.test(branch)))) return "review";
  if (open.some((name) => state.local.some((branch) => name.test(branch)))) return "doing";
  return open.length < patterns.length ? "doing" : "todo";
}
