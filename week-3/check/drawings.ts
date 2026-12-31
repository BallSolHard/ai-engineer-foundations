// The rules behind the drawings. Each one is a sentence from this week's lessons, written as code.
//
// It checks a drawing, not a real system. It can't tell whether your subnets are big enough,
// whether your policies are right, or what it costs. You check those in the other tickets.

export type Piece = { is: string; in?: string; zones?: string[]; region?: string; failedMessagesGoTo?: string };
export type Arrow = { from: string; to: string; carries?: string; megabytes?: number };
export type Drawing = { title: string; pieces: Record<string, Piece>; arrows: Arrow[] };
export type Answer = { ok: boolean; hint: string };

export const places = ["edge", "region", "public", "app", "data"];
const insideTheNetwork = ["public", "app", "data"];

// Where each service can live. If AWS never asks you for a subnet, it isn't in your network.
const belongs: Record<string, { in: string[]; why: string }> = {
  "CloudFront": { in: ["edge"], why: "CloudFront is worldwide. When you create it, AWS doesn't ask you for a subnet." },
  "Route 53": { in: ["edge"], why: "Route 53 is worldwide." },
  "WAF": { in: ["edge", "region"], why: "WAF stands in front of CloudFront, or in front of a load balancer. It's never in a subnet." },
  "S3": { in: ["region"], why: "When you make a bucket, AWS asks for a Region. It never asks for a subnet." },
  "SQS": { in: ["region"], why: "A queue lives in the Region, outside your network." },
  "SNS": { in: ["region"], why: "SNS lives in the Region, outside your network." },
  "EventBridge": { in: ["region"], why: "EventBridge lives in the Region, outside your network." },
  "DynamoDB": { in: ["region"], why: "DynamoDB lives in the Region, outside your network." },
  "Bedrock": { in: ["region"], why: "Bedrock lives in the Region, outside your network." },
  "CloudWatch": { in: ["region"], why: "CloudWatch lives in the Region, outside your network." },
  "Lambda": { in: ["region", "app"], why: "A function lives in the Region. If it needs your database, you connect it to your private app subnets." },
  "OpenSearch": { in: ["region", "data"], why: "Search holds a copy of your data, so it's either in the Region, or in your private data subnets." },
  "Load balancer": { in: ["public"], why: "Learners arrive from the internet, so their load balancer goes in the public subnets." },
  "NAT gateway": { in: ["public"], why: "A NAT gateway has to reach the internet itself, so it goes in a public subnet." },
  "Container": { in: ["app"], why: "Our own code goes in the private app subnets. Only the load balancer should talk to it." },
  "EC2": { in: ["app"], why: "Our own code goes in the private app subnets." },
  "RDS": { in: ["data"], why: "The database goes in the private data subnets, where nobody on the internet can knock." },
  "Aurora": { in: ["data"], why: "The database goes in the private data subnets, where nobody on the internet can knock." },
  "ElastiCache": { in: ["data"], why: "A cache holds real data, so it goes in the private data subnets." },
  "Person": { in: [], why: "" },
};

const yes: Answer = { ok: true, hint: "" };
const no = (hint: string): Answer => ({ ok: false, hint });
const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

const kind = (d: Drawing, name: string) => d.pieces[name]?.is;
const named = (d: Drawing, ...kinds: string[]) => Object.keys(d.pieces).filter((name) => kinds.includes(d.pieces[name].is));
const into = (d: Drawing, name: string) => d.arrows.filter((a) => a.to === name);
const outOf = (d: Drawing, name: string) => d.arrows.filter((a) => a.from === name);
const joined = (d: Drawing, from: string, to: string) => d.arrows.some((a) => a.from === from && a.to === to);

// Can you follow the arrows from one piece to another?
function leadsTo(d: Drawing, from: string, to: string, seen = new Set<string>()): boolean {
  if (from === to) return true;
  if (seen.has(from)) return false;
  seen.add(from);
  return outOf(d, from).some((a) => leadsTo(d, a.to, to, seen));
}

// Is this even a drawing? Spelling mistakes show up here first.
export function readable(d: Drawing): Answer {
  for (const [name, piece] of Object.entries(d.pieces)) {
    if (!belongs[piece.is]) return no(`${name} is "${piece.is}". Use one of these names: ${Object.keys(belongs).join(", ")}.`);
    if (piece.is === "Person") continue;
    if (!places.includes(piece.in ?? "")) return no(`${name} is in "${piece.in}". It has to be one of: ${places.join(", ")}.`);
    const zones = piece.zones ?? [];
    if (insideTheNetwork.includes(piece.in!) && zones.length === 0) return no(`${name} is inside our network, so it needs zones. For example: "zones": ["a", "b"]`);
    if (!zones.every((z) => ["a", "b", "c"].includes(z)) || new Set(zones).size !== zones.length) return no(`Look at the zones of ${name}. Use "a", "b" or "c", once each.`);
  }
  for (const arrow of d.arrows) {
    for (const end of [arrow.from, arrow.to]) if (!d.pieces[end]) return no(`There's an arrow to or from "${end}", but no piece has that name. Check the spelling.`);
  }
  return yes;
}

export function inItsPlace(d: Drawing, ...kinds: string[]): Answer {
  const wrong = Object.keys(d.pieces).find((name) => (!kinds.length || kinds.includes(kind(d, name))) && kind(d, name) !== "Person" && !belongs[kind(d, name)].in.includes(d.pieces[name].in!));
  if (!wrong) return yes;
  const { why } = belongs[kind(d, wrong)];
  return no(`${wrong} is in "${d.pieces[wrong].in}". ${why}`);
}

export function noZonesOutsideTheNetwork(d: Drawing): Answer {
  const wrong = Object.keys(d.pieces).find((name) => ["edge", "region"].includes(d.pieces[name].in ?? "") && d.pieces[name].zones?.length);
  return wrong ? no(`${wrong} isn't in a subnet anymore, so it doesn't have zones for you to choose. Take "zones" away. AWS looks after that part.`) : yes;
}

export function survivesOneBuilding(d: Drawing): Answer {
  const alone = Object.keys(d.pieces).filter((name) => insideTheNetwork.includes(d.pieces[name].in ?? "") && (d.pieces[name].zones ?? []).length < 2);
  return alone.length ? no(`If zone a goes dark, ${list(alone)} go${alone.length === 1 ? "es" : ""} with it. Draw ${alone.length === 1 ? "it" : "them"} in two zones.`) : yes;
}

export function comesInThroughTheFront(d: Drawing): Answer {
  const [person] = named(d, "Person"), [edge] = named(d, "CloudFront"), [door] = named(d, "Load balancer"), app = named(d, "Container", "EC2");
  if (!edge || !door || !app.length) return no("Keep CloudFront, the load balancer and Phoenix in the drawing. Move them, but don't take them out.");
  const first = outOf(d, person);
  if (!first.length || first.some((a) => a.to !== edge)) return no("Follow one request. CloudFront is the closest thing to the learner, so they should meet it first, and nothing else.");
  if (!joined(d, edge, door)) return no("After CloudFront, where does a request go? It needs the load balancer, to choose a copy of Phoenix.");
  if (!app.some((a) => joined(d, door, a))) return no("The load balancer should send the request to Phoenix.");
  const shortcut = app.flatMap((a) => into(d, a)).find((a) => a.from === edge || a.from === person);
  return shortcut ? no(`There's still an arrow from ${shortcut.from} straight to ${shortcut.to}. That skips the load balancer.`) : yes;
}

export function keepsWorking(d: Drawing): Answer {
  const app = named(d, "Container", "EC2");
  const reaches = (...kinds: string[]) => named(d, ...kinds).some((to) => app.some((from) => joined(d, from, to)));
  if (!reaches("RDS", "Aurora")) return no("Phoenix still has to save a session. Keep the arrow to the database.");
  return reaches("S3") ? yes : no("Phoenix still has to save notes. Keep the arrow to the bucket.");
}

// PHX-320: your own drawing of Phoenix on AWS.
export function ourPhoenix(d: Drawing): Answer {
  const [person] = named(d, "Person"), [door] = named(d, "Load balancer"), [app] = named(d, "Container"), [table] = named(d, "DynamoDB", "RDS", "Aurora"), [bucket] = named(d, "S3");
  if (!person || !door || !app || !table || !bucket) return no("It needs a learner, a load balancer, Phoenix in a container, a database, and a bucket for the notes.");
  if (into(d, app).some((a) => a.from === person)) return no(`There's an arrow from ${person} straight to ${app}. That skips the load balancer.`);
  if (!leadsTo(d, person, door) || !joined(d, door, app)) return no("Follow one save. It starts with the learner, goes to the load balancer, and then to Phoenix. Add an arrow for each step.");
  if (!joined(d, app, table)) return no(`Phoenix has to keep the session somewhere. Add an arrow to ${table}.`);
  return joined(d, app, bucket) ? yes : no(`Learners' notes are files. Add an arrow from Phoenix to ${bucket}.`);
}

// ---- Drawing 2: one thing happens, and three teams care ----

const teams = ["Text sender", "Report maker", "Teacher page"];

export function announcedOnce(d: Drawing): Answer {
  const megaphones = named(d, "SNS", "EventBridge");
  if (!megaphones.length) return no("A queue gives each message to one worker. When lots of teams care, you need something that tells all of them. Add a new piece, and look at the lesson about patterns if you're stuck.");
  const told = outOf(d, "Phoenix").filter((a) => megaphones.includes(a.to));
  if (!told.length) return no(`Phoenix should announce it, to ${megaphones[0]}. It shouldn't have to know who's listening.`);
  const direct = outOf(d, "Phoenix").find((a) => teams.some((t) => leadsTo(d, a.to, t)) && !megaphones.includes(a.to));
  return direct ? no(`Phoenix still sends it to ${direct.to} itself. If a fourth team joins, you'd have to change Phoenix.`) : yes;
}

export function everyTeamHears(d: Drawing): Answer {
  const megaphones = named(d, "SNS", "EventBridge");
  const missing = teams.filter((t) => !d.pieces[t] || !megaphones.some((m) => leadsTo(d, m, t)));
  return missing.length ? no(`Start at the announcement, and follow the arrows. ${list(missing)} never hear${missing.length === 1 ? "s" : ""} about it.`) : yes;
}

export function aQueueEach(d: Drawing): Answer {
  const mine = teams.map((t) => into(d, t).map((a) => a.from).filter((from) => kind(d, from) === "SQS"));
  const without = teams.filter((_, i) => mine[i].length !== 1);
  if (without.length) return no(`${without[0]} should read from one queue. If it breaks for an hour, its messages have to wait somewhere.`);
  if (new Set(mine.flat()).size < teams.length) return no("Two teams are sharing a queue. Each message goes to one of them, and the other one never sees it. Give each team a queue of its own.");
  const skipped = named(d, "SNS", "EventBridge").flatMap((m) => outOf(d, m)).find((a) => teams.includes(a.to));
  return skipped ? no(`${skipped.to} gets it twice: once from its queue, and once straight from ${skipped.from}. Take the second arrow away.`) : yes;
}

export function ticketNotTheBag(d: Drawing): Answer {
  const heavy = d.arrows.find((a) => (kind(d, a.to) === "SQS" || kind(d, a.from) === "SQS" || ["SNS", "EventBridge"].includes(kind(d, a.to))) && (a.megabytes ?? 0) > 1);
  if (heavy) return no(`The arrow from ${heavy.from} to ${heavy.to} carries ${heavy.megabytes} MB. A message can be 1 MB at most. Put the video somewhere else, and send a small message that says where it is.`);
  if (!into(d, "Video checker").some((a) => kind(d, a.from) === "SQS")) return no("The video checker should still get its work from a queue.");
  const stored = d.arrows.some((a) => kind(d, a.to) === "S3" && (a.megabytes ?? 0) >= 40);
  if (!stored) return no("So where's the video now? Add a bucket, and an arrow that carries the 40 MB to it.");
  const read = d.arrows.some((a) => (a.from === "Video checker" && kind(d, a.to) === "S3") || (a.to === "Video checker" && kind(d, a.from) === "S3"));
  return read ? yes : no("The video checker has the ticket, but it never collects the video. Join it to the bucket.");
}

export function nothingIsLost(d: Drawing): Answer {
  const queues = named(d, "SQS");
  const forFailures = new Set(queues.map((q) => d.pieces[q].failedMessagesGoTo?.trim()).filter(Boolean));
  const without = queues.filter((q) => !forFailures.has(q) && !d.pieces[q].failedMessagesGoTo?.trim());
  return without.length ? no(`A message fails five times in ${without[0]}. Then what? Write the name of a second queue after "failedMessagesGoTo", so that a person can look at it.`) : yes;
}

// ---- Drawing 3: the AI one ----

export function noBrowserToModel(d: Drawing): Answer {
  const [person] = named(d, "Person"), models = named(d, "Bedrock");
  const direct = d.arrows.find((a) => (a.from === person && models.includes(a.to)) || (a.to === person && models.includes(a.from)));
  return direct ? no(`There's an arrow from ${direct.from} to ${direct.to}. Anything in the browser can be read by anyone, so our key's public now. Who should ask the model instead?`) : yes;
}

export function modelIsKeptApart(d: Drawing): Answer {
  const models = named(d, "Bedrock"), app = named(d, "Container", "EC2", "Lambda");
  if (!models.length) return no("Keep the model in the drawing. The learner still needs an answer.");
  const other = d.arrows.find((a) => (models.includes(a.from) && !app.includes(a.to)) || (models.includes(a.to) && !app.includes(a.from)));
  return other ? no(`The arrow from ${other.from} to ${other.to} goes around our code. The model should only ever talk to Phoenix. Then Phoenix decides what it's allowed to see.`) : yes;
}

export function findsNotesFirst(d: Drawing): Answer {
  const step = (...kinds: string[]) => d.arrows.findIndex((a) => ["Container", "EC2", "Lambda"].includes(kind(d, a.from)) && kinds.includes(kind(d, a.to)));
  const search = step("OpenSearch"), ask = step("Bedrock");
  if (ask < 0) return no("Phoenix never asks the model. Add that arrow.");
  if (search < 0) return no("The model has never seen this learner's notes. Before Phoenix asks it, Phoenix should look for the right ones.");
  return search < ask ? yes : no("The order's wrong. Arrows happen from top to bottom, so put the search above the arrow to the model.");
}

export function staysInTheUs(d: Drawing): Answer {
  const unsaid = Object.keys(d.pieces).find((name) => ["S3", "OpenSearch", "Bedrock"].includes(kind(d, name)) && !d.pieces[name].region);
  if (unsaid) return no(`${unsaid} doesn't say which Region it's in anymore. Taking the word out doesn't move the data. Write "region": and the Region that it should be in.`);
  const away = Object.keys(d.pieces).find((name) => d.pieces[name].region && !d.pieces[name].region!.startsWith("us-"));
  return away ? no(`${away} is in ${d.pieces[away].region}. That's a copy of learners' data, outside the United States. Look at R4 in the brief.`) : yes;
}

export function everythingWrittenDown(d: Drawing): Answer {
  const logs = named(d, "CloudWatch");
  if (!logs.length) return no("A learner says, \"It told me the wrong thing on Tuesday.\" How would you find out what it said? Add a piece that is CloudWatch.");
  return logs.some((l) => into(d, l).some((a) => kind(d, a.from) === "Container")) ? yes : no("Phoenix should write down every question and every answer. Join it to CloudWatch.");
}

// ---- Eight jobs ----

const runs = ["Lambda", "Fargate", "EC2"];
const passes = ["SQS", "SQS FIFO", "SNS", "EventBridge"];
const asks = ["RDS", "Aurora", "DynamoDB", "ElastiCache", "Athena", "Redshift"];
const files = ["S3 Standard", "S3 Glacier Instant Retrieval", "S3 Glacier Deep Archive", "EBS"];
export const services = [...runs, ...passes, ...asks, ...files];

// For each job: which group it needs, and the ones in that group that can't do it.
const jobs: Record<string, { from: string[]; group: string; cannot: Record<string, string> }> = {
  "nightly-report": { from: runs, group: "something that runs code", cannot: { Lambda: "A function has to finish in 30 minutes. This takes 40." } },
  "small-photos": { from: runs, group: "something that runs code", cannot: {} },
  "three-teams": {
    from: passes, group: "something that passes a message on",
    cannot: {
      SQS: "A queue gives each message to one worker. Two of the teams would never hear about it.",
      "SQS FIFO": "A queue gives each message to one worker. Two of the teams would never hear about it.",
    },
  },
  "in-order": {
    from: passes, group: "something that passes a message on",
    cannot: {
      SQS: "An ordinary queue nearly always keeps the order. The job says every time.",
      SNS: "An ordinary SNS topic doesn't promise the order.",
      EventBridge: "EventBridge doesn't promise the order.",
    },
  },
  "new-questions": {
    from: ["RDS", "Aurora", ...asks], group: "something you can ask questions",
    cannot: {
      DynamoDB: "It's quick at the questions you planned for. Nobody knows what next week's question is.",
      ElastiCache: "A cache finds one thing, by its name. A teacher wants to ask, \"Which of my students are falling behind?\"",
      Athena: "Athena reads files, so you'd have to copy the results out first. This is about this week, while it's still changing.",
      Redshift: "It's made for years of history. This is this week's results, and there's a simpler answer.",
    },
  },
  "one-question": {
    from: asks, group: "something you can ask questions",
    cannot: {
      ElastiCache: "A cache is a copy. The job says that we can't lose it, so where's the real one?",
      Athena: "Athena takes seconds to answer. This needs milliseconds.",
      Redshift: "It's made for big questions, a few at a time. This is a tiny question, thousands of times a second.",
    },
  },
  "three-years": {
    from: asks, group: "something you can ask questions",
    cannot: {
      RDS: "That's the database the learners are using. A question about three years would slow all of them down.",
      Aurora: "That's the database the learners are using. A question about three years would slow all of them down.",
      DynamoDB: "You'd have to read the whole table, and you'd pay for every bit of it.",
      ElastiCache: "A cache keeps the things that people want right now. This is three years of history.",
    },
  },
  "seven-years": {
    from: files, group: "somewhere to store files",
    cannot: {
      "S3 Standard": "It works, and you'd pay about 23 times more than you have to. Nobody's in a hurry for these.",
      "S3 Glacier Instant Retrieval": "It works, and you'd pay about four times more than you have to, for speed that nobody asked for. Tomorrow's fine.",
      EBS: "That's a disk for one server. It costs the most of the four, and it lives in one zone.",
    },
  },
};

export type Job = { job: string; pick: string; because: string };

export function judge(name: string, answer: Job | undefined): Answer {
  const { from, group, cannot } = jobs[name];
  const pick = services.find((s) => s.toLowerCase() === answer?.pick?.trim().toLowerCase());
  if (!answer?.pick?.trim()) return no(`"${answer?.job ?? name}" Which service would you pick?`);
  if (!pick) return no(`"${answer.pick}" isn't one of the names in the ticket. Check the spelling.`);
  if (!from.includes(pick)) return no(`${pick} is good at something else. This job needs ${group}.`);
  if (cannot[pick]) return no(`${pick}? ${cannot[pick]}`);
  return answer.because?.trim().length >= 20 ? yes : no(`${pick} works. Now say why, after "because". One short sentence, with a number in it if you can.`);
}

export const jobNames = Object.keys(jobs);
