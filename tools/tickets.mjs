// Every ticket, in one place. The check, the board and "npm run stuck" all read this list.
// It's plain JavaScript, so that it still works when somebody's Node is too old.

export const tickets = [
  { id: "setup", week: 1, title: "Get your machine ready", minutes: 30, check: "tools/setup.mjs", page: "week-1/tickets/get-your-machine-ready.md", files: [] },
  { id: "brightway", week: 1, title: "Sorry we missed you", minutes: 20, check: "week-1/check.ts", page: "week-1/tickets/sorry-we-missed-you.md", files: ["week-1/rules.ts"], branch: "missed-delivery-message", message: "Tell customers what to do after a missed delivery" },
  { id: "first-day", week: 1, title: "Your first day: make Phoenix say hello", minutes: 25, check: "company/check.ts", page: "week-1/tickets/first-day.md", files: ["phoenix/public/index.html", "company/team.json"], branch: "first-day", message: "Tell new learners what to do first, and join the team" },

  { id: "101", week: 2, title: "Fix the streak", minutes: 15, check: "week-2/check/tickets.ts", files: ["phoenix/streak.ts"], message: "Count exactly ten minutes as a day" },
  { id: "118", week: 2, title: "Put their week on the page", minutes: 25, check: "week-2/check/tickets.ts", files: ["phoenix/week.ts", "phoenix/server.ts", "phoenix/public/page.js"], message: "Show learners their week" },
  { id: "119", week: 2, title: "Teach Phoenix a new trick", minutes: 15, needs: "118", check: "week-2/check/tickets.ts", files: ["phoenix/tools.ts", "phoenix/week.ts"], message: "Give Phoenix a tool for the week" },
  { id: "207", week: 2, title: "Lock the door", minutes: 15, check: "week-2/check/tickets.ts", files: ["phoenix/sessions.ts"], message: "Learners can only open their own sessions" },
  { id: "214", week: 2, title: "Stop losing people's work", minutes: 30, check: "week-2/check/tickets.ts", files: ["phoenix/sessions.ts", "phoenix/public/page.js"], message: "Never say Saved when it isn't" },
  { id: "215", week: 2, title: "Write the test that catches it", minutes: 15, needs: "214", check: "week-2/check/tickets.ts", files: ["phoenix/tests/phx-214.test.ts", "phoenix/tests/start-phoenix.ts"], message: "Test that work with an apostrophe is saved" },

  { id: "305", week: 3, title: "Write the permissions", minutes: 20, check: "week-3/check/check.ts", files: ["week-3/iam/phoenix-api-policy.json", "week-3/iam/study-agent-policy.json"], message: "Give Phoenix and the agent only what they need" },
  { id: "312", week: 3, title: "Build a network by hand", minutes: 30, aws: true, check: "week-3/check/check.ts", files: [], message: "Build a network by hand" },
  { id: "313", week: 3, title: "Put Phoenix on a real server", minutes: 30, aws: true, needs: "312", check: "week-3/check/check.ts", files: [], message: "Put Phoenix on a server, and lose it" },
  { id: "316", week: 3, title: "Make it fast for 10,000 learners", minutes: 20, check: "week-3/check/check.ts", files: ["phoenix/database.ts", "phoenix/sessions.ts"], message: "Find one learner's sessions without reading everybody's" },
  { id: "320", week: 3, title: "Fix the AI's design", minutes: 30, check: "week-3/check/check.ts", files: ["week-3/design/my-design.json", "week-3/design/brief.md"], message: "A design that keeps every promise, for less than 400 dollars" },

  { id: "401", week: 4, title: "Build a bucket with code", minutes: 25, aws: true, check: "week-4/check/check.ts", files: ["infra/bucket/main.tf"], message: "A bucket, written down" },
  { id: "409", week: 4, title: "Make the pipeline say no", minutes: 30, needs: "101", check: "week-4/check/check.ts", files: ["phoenix/tests/streak.test.ts", "phoenix/tests/phx-214.test.ts", ".github/workflows/phoenix.yml"], message: "Test the streak, and make the release wait" },
  { id: "417", week: 4, title: "Take Phoenix live", minutes: 30, aws: true, check: "week-4/check/check.ts", files: ["phoenix/server.ts", "phoenix/tools.ts", "phoenix/store.ts", "phoenix/Dockerfile"], message: "Keep sessions outside Phoenix, and don't run as root" },
  { id: "420", week: 4, title: "Get learners saving again", minutes: 25, check: "week-4/check/check.ts", files: ["week-4/incident/restore.ts"], message: "Bring back only what was lost" },
  { id: "421", week: 4, title: "Build the alarm that should've rung", minutes: 15, check: "week-4/check/check.ts", files: ["week-4/incident/alarm.ts"], message: "Wake somebody up when learners can't save" },
  { id: "430", week: 4, title: "Build what a learner asked for", minutes: 30, check: "week-4/check/check.ts", files: ["phoenix/tools.ts", "phoenix/tests/phx-430.test.ts", "week-4/ship-it/requests.md"], message: "A new tool that a learner asked for" },
  { id: "431", week: 4, title: "Put your own feature live", minutes: 25, aws: true, needs: "430", check: "week-4/check/check.ts", files: [], message: "My own feature, live" },

];

// For anybody who wants more. None of these is needed for the next week.
export const harder = [
  { id: "214-harder", week: 2, title: "The answer got lost", check: "week-2/check/harder.ts" },
  { id: "320-harder", week: 3, title: "Everybody saves at eight o'clock", check: "week-3/check/harder.ts" },
];

export const isNumber = (id) => /^\d+$/.test(id);
export const nameOf = (ticket) => (isNumber(ticket.id) ? `PHX-${ticket.id}` : ticket.title);
export const pageOf = (ticket) => ticket.page ?? `week-${ticket.week}/tickets/PHX-${ticket.id}.md`;
export const branchOf = (ticket) => ticket.branch ?? `phx-${ticket.id}`;
export const find = (typed) => tickets.find((ticket) => ticket.id === String(typed ?? "").toLowerCase().replace(/^phx-/, ""));
