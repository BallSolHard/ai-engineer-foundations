// What counts as a finished first day. "npm run check first-day" uses this.

import { existsSync, readFileSync } from "node:fs";
import { git, readGit } from "./git.ts";

export type Item = { part: string; name: string; done: boolean; hint: string };
export type Person = { name: string; role: string; about: string };

const here = (name: string) => new URL(name, import.meta.url);

export function readTeam(): { people: Person[]; problem: string } {
  try {
    return { people: JSON.parse(readFileSync(here("team.json"), "utf8")), problem: "" };
  } catch {
    return { people: [], problem: "company/team.json has a mistake in it. Look for a missing quotation mark or comma. git diff company/team.json shows what you changed." };
  }
}

// Your name, once you've put it on the team page.
export function you(people: Person[]): Person | undefined {
  const last = people.at(-1);
  return last && last.name && last.name.toUpperCase() !== "YOUR NAME" && people.length > 3 ? last : undefined;
}

// The line under "Hello", on Phoenix's page.
function sentence() {
  const found = readFileSync(here("../phoenix/public/index.html"), "utf8").match(/<p id="welcome">([\s\S]*?)<\/p>/);
  return { missing: !found, text: found?.[1].trim() ?? "" };
}

// Has Ben told Phoenix about his biology? Phoenix writes down everything that a learner sends it.
async function benSaidSo(): Promise<boolean> {
  const file = here("../phoenix/phoenix.db");
  if (!existsSync(file)) return false;
  try {
    const { DatabaseSync } = await import("node:sqlite");
    const db = new DatabaseSync(decodeURIComponent(file.pathname), { readOnly: true });
    const found = db.prepare("SELECT COUNT(*) AS n FROM save_requests WHERE learner_id = 2 AND topic LIKE '%hotosynth%'").get()!.n;
    db.close();
    return Number(found) > 0;
  } catch {
    return false;
  }
}

export async function firstDay(): Promise<Item[]> {
  const words = (value: string) => value.trim().split(/\s+/).filter(Boolean).length;
  const items: Item[] = [];
  const add = (part: string, name: string, done: boolean, hint: string) => items.push({ part, name, done, hint });

  const team = readTeam();
  const me = you(team.people);
  const wrote = Boolean(me && me.about.trim().length > 14 && !me.about.startsWith("WHAT YOU DID"));
  add("Join the team", "Your name's on the team page", wrote, team.problem || (me ? "Write one sentence about what you did before this." : "Open company/team.json. The last one's yours. Change the words between the quotation marks."));

  add("Meet Phoenix", "You've used it the way Ben would", await benSaidSo(), 'In the top folder, type npm start. Open http://localhost:3000, choose Ben, and tell Phoenix, "I studied photosynthesis for 25 minutes."');

  const now = sentence();
  add("Make your first change", "Phoenix tells a new learner what to do first", !now.missing && now.text !== "Ready." && words(now.text) >= 4, now.missing
    ? 'We can\'t find the line any more. It should still start with <p id="welcome"> and end with </p>. git diff shows what you changed.'
    : "In phoenix/public/index.html, change the word Ready. Say what they can do, in one short sentence. Then save it, and reload the page.");

  let savedOnMain = false;
  const changeOnMain = Boolean(now.text) && git("show", "main:phoenix/public/index.html").includes(`<p id="welcome">${now.text}`);
  try {
    savedOnMain = Boolean(me) && JSON.parse(git("show", "main:company/team.json")).at(-1).name === me!.name;
  } catch {
    // It isn't on main yet.
  }
  const pushed = readGit().pushed.some((name) => /first-day/i.test(name));
  add("Send it in", "Your first pull request at StudyTech AI is merged", wrote && savedOnMain && changeOnMain, pushed
    ? "Merge the pull request on GitHub. Then type git switch main, and git pull."
    : "Commit it, push it, open a pull request and merge it. Then type git switch main, and git pull.");
  return items;
}
