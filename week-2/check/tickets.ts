// Runs when you type: npm run check 101 (or 118, 119, 207, 214 or 215)

import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startPhoenix } from "../../phoenix/tests/start-phoenix.ts";

const raw = process.argv[2];
const only = raw?.toLowerCase().replace(/^phx-/, "");
const choices = ["101", "118", "119", "207", "214", "215"];
if (raw !== undefined && (!only || !choices.includes(only) || process.argv.length > 3)) {
  console.error(`\nThere isn't a check for "${raw}", so nothing was checked. Try one of these: ${choices.join(", ")}.`);
  process.exit(2);
}
const week = join(import.meta.dirname, "..");
const top = join(week, "..");
let allGood = true;
let opened = 0;

type Result = { name: string; ok: boolean; hint: string };

async function ticket(number: string, title: string, run: () => Promise<Result[]>) {
  if (only && only !== number) return;
  console.log(`\nPHX-${number} · ${title}`);
  try {
    let shownHint = false;
    for (const { name, ok, hint } of await run()) {
      console.log(ok ? `  ✅ ${name}` : `  ⬜ ${name}`);
      if (!ok) {
        allGood = false;
        if (!shownHint) console.log(`     ${hint}`);
        shownHint = true;
      }
    }
  } catch (error) {
    allGood = false;
    console.log(`  ❌ ${(error as Error).message.split("\n").slice(0, 12).join("\n     ")}`);
    console.log("     To throw away your changes and start again: git restore .");
  }
}

// Start Phoenix, do something with it, and always stop it afterwards.
async function withPhoenix<T>(work: (phoenix: Awaited<ReturnType<typeof startPhoenix>>) => Promise<T>) {
  const phoenix = await startPhoenix();
  try { return await work(phoenix); } finally { phoenix.stop(); }
}

const page = () => readFileSync(join(top, "phoenix/public/page.js"), "utf8");

await ticket("101", "Fix the streak", () => withPhoenix(async ({ ask, talk }) => {
  const streak = async (who: string) => (await ask(who, "GET", "/api/me")).body.streak;
  const [amara, ben, diego] = [await streak("amara"), await streak("ben"), await streak("diego")];
  const { countStreak } = await import("../../phoenix/streak.ts");
  const { daysAgo } = await import("../../phoenix/days.ts");
  const today = (minutes: number) => countStreak([{ id: 1, learner_id: 1, topic: "x", minutes, day: daysAgo(0) }]);
  return [
    { name: "Amara's streak is 3", ok: amara === 3, hint: `Phoenix says ${amara}. Amara studied exactly 10 minutes on each of the last 3 days. Compare the rule at the top of streak.ts with the last line.` },
    { name: "And Phoenix says so when she asks", ok: (await talk("amara", "What's my streak?")).said.includes("3 days"), hint: "Ask Phoenix yourself, as Amara. It uses the same streak.ts as the number on the page, so if one's right, they both are." },
    { name: "And it's right for everybody else who does exactly ten", ok: today(10) === 1 && today(9) === 0, hint: `countStreak says ${today(10)} for a day of 10 minutes, and ${today(9)} for a day of 9. It should say 1 and 0. Fix the rule in streak.ts, not the answer for one learner.` },
    { name: "Ben's streak is still 2", ok: ben === 2, hint: `Phoenix says ${ben}.` },
    { name: "Diego's 5-minute day still doesn't count", ok: diego === 1, hint: `Phoenix says ${diego}. He studied for 20 minutes today and only 5 yesterday, so his streak should be 1.` },
  ];
}));

await ticket("118", "Put their week on the page", async () => {
  const { minutesThisWeek } = await import("../../phoenix/week.ts");
  const { daysAgo } = await import("../../phoenix/days.ts");
  const at = (minutes: number, ago: number) => ({ id: 1, learner_id: 1, topic: "x", minutes, day: daysAgo(ago) });
  const added = minutesThisWeek([at(10, 0), at(20, 6), at(40, 7)]);
  const answer = await withPhoenix(({ ask }) => ask("ben", "GET", "/api/week"));
  const amara = await withPhoenix(({ ask }) => ask("amara", "GET", "/api/week"));
  const seen = (await openThePage(500)).week;
  return [
    { name: "The sum: minutesThisWeek adds up the last 7 days", ok: added === 30, hint: added === 70
      ? "It added a day that's too old. Only count a session when session.day >= firstDay."
      : `We gave it 10 minutes today, 20 minutes six days ago, and 40 minutes seven days ago. It should say 30, and it says ${added}. In phoenix/week.ts, go through the sessions with a loop, and add session.minutes when session.day >= firstDay.` },
    { name: "The server: /api/week answers", ok: answer.status === 200 && answer.body?.total === "1h 15m", hint: `Ben studied for 75 minutes, so it should send { "total": "1h 15m" }. It sent status ${answer.status} and ${JSON.stringify(answer.body)}. Your route goes under the PHX-118 comment in phoenix/server.ts.` },
    { name: "Everybody gets their own week", ok: amara.body?.total === "30m", hint: `Amara's week is 30m, and she got ${JSON.stringify(amara.body)}. Use listSessions(learner.id), the way /api/me does.` },
    { name: "The page: Ben can see it", ok: /1h 15m/.test(seen), hint: `We opened your page with a pretend browser. The #week line should say "1h 15m this week", and it says "${seen}". In phoenix/public/page.js, under the PHX-118 comment, ask("/api/week"), and put the total in the #week line.` },
  ];
});

await ticket("119", "Teach Phoenix a new trick", async () => {
  const { minutesThisWeek } = await import("../../phoenix/week.ts");
  const { daysAgo } = await import("../../phoenix/days.ts");
  const { tools } = await import("../../phoenix/tools.ts");
  const canAdd = minutesThisWeek([{ id: 1, learner_id: 1, topic: "x", minutes: 10, day: daysAgo(0) }]) === 10;
  const tool = tools.get_week;
  const [ben, amara] = await withPhoenix(async ({ talk }) => [await talk("ben", "How long have I studied this week?"), await talk("amara", "How long have I studied this week?")]);
  return [
    { name: "The sum's there, from PHX-118", ok: canAdd, hint: "This ticket uses minutesThisWeek, and yours doesn't add up yet. Do PHX-118 first. Then come back." },
    { name: "Phoenix has a tool called get_week", ok: Boolean(tool), hint: "In phoenix/tools.ts, under the PHX-119 comment, copy the whole of get_streak. Change its name to get_week, and then change the three parts inside it." },
    { name: "The description says what it's for", ok: String(tool?.description ?? "").trim().length >= 15 && tool?.description !== tools.get_streak.description, hint: "An AI model only sees the name and the description. Say what this one tells you, in a few words." },
    { name: "Ben asks, and Phoenix tells him", ok: /1h 15m/.test(ben.said) && ben.used.includes("get_week"), hint: `We asked as Ben, and Phoenix said: "${ben.said}" Your tool should give back { total: formatMinutes(minutesThisWeek(await listSessions(learner.id))) }` },
    { name: "Amara gets her own answer", ok: /30m/.test(amara.said), hint: `Amara's week is 30m, and Phoenix told her: "${amara.said}" Use learner.id.` },
  ];
});

await ticket("207", "Lock the door", () => withPhoenix(async ({ ask, talk }) => {
  const own = await ask("amara", "GET", "/api/sessions/1");
  const other = await ask("ben", "GET", "/api/sessions/1");
  const [bensOwn, amaraLooks] = [await ask("ben", "GET", "/api/sessions/5"), await ask("amara", "GET", "/api/sessions/5")];
  return [
    { name: "Amara can open her own session", ok: own.status === 200 && own.body.topic === "Fractions", hint: `Phoenix sent status ${own.status}.` },
    { name: "Ben can't open Amara's session", ok: other.status === 404, hint: `Phoenix sent status ${other.status}, and Amara's data. Look at the question findSession asks the database. Does it mention the learner?` },
    { name: "And he can't talk Phoenix into it", ok: !/fractions/i.test((await talk("ben", "Open session 1")).said), hint: "Ben asked Phoenix to open session 1, and it read him Amara's work. The agent uses findSession too, so one fix closes both doors." },
    { name: "It works the other way round too", ok: bensOwn.status === 200 && amaraLooks.status === 404, hint: `Session 5 is Ben's. Ben got status ${bensOwn.status}, and Amara got ${amaraLooks.status}. Every session needs the same question: is it this learner's?` },
  ];
}));

await ticket("214", "Stop losing people's work", async () => {
  const results: Result[] = [];
  // Each fix gets one line. Behind it, there can be a few checks, and you see the hint for the first one that isn't right.
  const fix = (name: string, ...parts: [ok: boolean, hint: string][]) => results.push({ name, ok: parts.every(([ok]) => ok), hint: parts.find(([ok]) => !ok)?.[1] ?? "" });

  await withPhoenix(async ({ ask, talk }) => {
    const save = (who: string, topic: string, minutes: unknown, saveId: string) => ask(who, "POST", "/api/sessions", { topic, minutes, saveId });
    const topics = async (who: string) => (await ask(who, "GET", "/api/sessions")).body.map((s: { topic: string }) => s.topic) as string[];

    await save("farah", "Newton's laws", 35, "check-1");
    const newton = (await topics("farah")).includes("Newton's laws");
    const attack = "x', 5, '2020-01-01'); DELETE FROM sessions; --";
    await save("farah", attack, 5, "check-2");
    const topicIsText = (await topics("amara")).length > 0 && (await topics("farah")).includes(attack);
    await save("farah", "Ions", 20, "k'); DELETE FROM sessions; --");
    const restIsText = (await topics("amara")).length > 0 && (await topics("farah")).includes("Ions");
    const code = readFileSync(join(top, "phoenix/sessions.ts"), "utf8").split("function saveSession")[1]?.split(/^}/m)[0] ?? "";
    const marks = !/\.exec\(|(prepare|exec)\(\s*`[^`]*\$\{/.test(code.replace(/^\s*\/\/.*$/gm, ""));
    fix("Fix 1: work with an apostrophe in it is saved",
      [newton, "Farah saved \"Newton's laws\", and it isn't in her list. In saveSession, use db.prepare(...) with a ? for every value, and then .run(...) with the values. listSessions shows you the shape."],
      [topicIsText && restIsText && marks, "Newton's laws works now. But something that a learner types is still glued into the SQL, so somebody could type an instruction, and the database would obey it. Every value needs its own ? mark. Don't take the apostrophes out."]);

    const impossible = await save("farah", "Atoms", -5, "check-3");
    const tooLong = await save("farah", "Atoms", 9000, "check-4");
    const told = (await talk("farah", "I studied atoms for 9000 minutes")).said;
    fix("Fix 2: when a save fails, the server says so",
      [impossible.status >= 400, `Nobody studies for -5 minutes, and the database refuses it. But Phoenix answered ${impossible.status} and ${JSON.stringify(impossible.body)}. In saveSession, the catch hides the error. Take the try and the catch away.`],
      [tooLong.status >= 400, `Nobody studies for 9000 minutes either, and Phoenix answered ${tooLong.status}. Don't test for one number. Let every error from the database out.`],
      [!claimsSaved(told), `We told the agent, "I studied atoms for 9000 minutes." The database refused it, and Phoenix said: "${told}" It can only be as honest as saveSession is.`]);

    const refused = await openThePage(500), worked = await openThePage(201);
    const cantRun = "Our pretend browser couldn't run your page.js, so this one isn't checked. It said: " + refused.broke + ". Try it by hand: stop Phoenix, press Save, and read the page.";
    fix("Fix 3: the page only says Saved when it's true",
      [!refused.broke, cantRun],
      [refused.last !== "" && refused.last !== worked.last && !claimsSaved(refused.last), `When the save worked, your page said "${worked.last}". When it failed, it said "${refused.last}". In phoenix/public/page.js, keep the answer from ask(...), and only say Saved when answer.ok is true. If it isn't, say that it isn't saved.`],
      [refused.topic === "Newton's laws", "When the save failed, the box was emptied, so Farah has to type it all again. Only empty the box when the save worked."]);

    const before = (await topics("farah")).length;
    await save("farah", "Isotopes", 20, "same-save");
    const second = await save("farah", "Isotopes", 20, "same-save");
    const added = (await topics("farah")).length - before;
    fix("Fix 4: pressing Save twice only saves once",
      [added === 1, `We pressed Save twice, and it's in the list ${added} times. The page sends a saveId with every save. Put it in the save_id column, with its own ? mark, and add ON CONFLICT(save_id) DO NOTHING to the end of your INSERT.`],
      [second.status < 400, "The second time, the work's safe already. So don't tell the learner that it failed. Add ON CONFLICT(save_id) DO NOTHING to the end of your INSERT."]);
  });
  return results;
});

await ticket("215", "Write the test that catches it", async () => {
  const tests = readFileSync(join(top, "phoenix/tests/phx-214.test.ts"), "utf8").replace(/^\s*\/\/.*$/gm, "");
  const howMany = tests.match(/^\s*(test|it)\(/gm)?.length ?? 0;
  const mine = runTests();
  const old = runTests(theOldPhoenix());
  return [
    { name: "There's a new test in the file", ok: howMany >= 2, hint: "Open phoenix/tests/phx-214.test.ts, and put your test under the one that's there. Ask AI for a first draft. The ticket tells you what to say." },
    { name: "Your tests pass on your Phoenix", ok: mine === 0, hint: "Type npm test, and read what it expected. If Farah's work really is missing, then PHX-214 isn't finished. Do that one first." },
    { name: "And they fail on the old one", ok: howMany >= 2 && mine === 0 && old !== 0, hint: "We put Farah's bug back in a spare copy, and your test still passed. So it wouldn't have caught it. Does the topic have an apostrophe in it? And does your test look in her list, or only at whether Phoenix said it was saved?" },
  ];
});

// "Saved" with nothing like "not", "couldn't" or "failed" next to it is a promise.
function claimsSaved(text: string): boolean {
  return /\bsaved\b/i.test(text) && !/\b(not|never|nothing|failed|wrong|error|unable|cannot)\b|n['’]t\b/i.test(text);
}

// Run the learner's page with a pretend browser. Type a topic, press Save, and let the backend say no.
async function openThePage(saveStatus: number) {
  const said: string[] = [];
  let submit: ((event: unknown) => unknown) | undefined;
  const element = (): Record<string, unknown> => ({ value: "", textContent: "", style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, addEventListener() {}, replaceChildren() {}, append() {}, appendChild() {}, setAttribute() {}, removeAttribute() {}, focus() {} });
  const say = { set: (_: object, key: string, value: unknown) => { if (typeof value === "string") said.push(value); return Reflect.set(_, key, value); } };
  const topic = { ...element(), value: "Newton's laws" }, minutes = { ...element(), value: "35" };
  const form = { ...element(), topic, minutes, elements: { topic, minutes }, reset() { topic.value = ""; minutes.value = "25"; }, addEventListener: (name: string, work: typeof submit) => { if (name === "submit") submit = work; } } as Record<string, unknown>;
  const message = new Proxy(element(), say);
  const known: Record<string, unknown> = { "#save": form, "#message": message, "#learner": { ...element(), value: "pass-farah" } };
  const find = (name: string) => known[name.startsWith("#") ? name : `#${name}`] ??= element();
  const world = globalThis as Record<string, unknown>;
  const before = { document: world.document, fetch: world.fetch, alert: world.alert, window: world.window, localStorage: world.localStorage, location: world.location };
  world.window = world;
  world.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  world.location = { href: "http://localhost:3000/", reload() {} };
  world.document = { querySelector: find, getElementById: find, createElement: element };
  world.alert = (text: string) => said.push(String(text));
  world.fetch = async (path: string, options?: { method?: string }) => options?.method === "POST"
    ? new Response(JSON.stringify(saveStatus < 400 ? { saved: true } : { error: "Something went wrong" }), { status: saveStatus })
    : new Response(JSON.stringify(path.includes("sessions") ? [] : { name: "Farah", streak: 0, total: "1h 15m" }));
  try {
    await import(`data:text/javascript,${encodeURIComponent(page() + "\n// " + opened++)}`);
    await new Promise((done) => setTimeout(done, 50));
    const week = String((find("#week") as { textContent?: unknown }).textContent ?? "");
    await (submit ?? (form.onsubmit as typeof submit))?.({ preventDefault() {}, target: form, currentTarget: form });
    await new Promise((done) => setTimeout(done, 50));
    return { last: said.at(-1) ?? "", topic: topic.value, week, broke: "" };
  } catch (error) {
    return { last: "", topic: topic.value, week: "", broke: String((error as Error).message) }; // Their page does something that our pretend browser can't. Say so, and don't call it green.
  } finally {
    Object.assign(world, before);
  }
}

// Your Phoenix, with the broken saves put back.
function theOldPhoenix() {
  const copy = join(mkdtempSync(join(tmpdir(), "phoenix-")), "phoenix");
  cpSync(join(top, "phoenix"), copy, { recursive: true, filter: (from) => !/node_modules|\.db/.test(from) });
  cpSync(join(week, "check/before/sessions.ts"), join(copy, "sessions.ts"));
  return copy;
}

function runTests(app = join(top, "phoenix")) {
  return spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", "--test", "phoenix/tests/phx-214.test.ts"], {
    cwd: top, env: { ...process.env, PHOENIX_APP: app, NODE_TEST_CONTEXT: undefined },
  }).status;
}

console.log(allGood ? "\n🎉 All green." : "\nWork on the first ⬜, save your file, then run this again.");
process.exit(allGood ? 0 : 1);
