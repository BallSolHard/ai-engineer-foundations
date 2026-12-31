// Everything the preview knows. The tickets are the real ones. The people are made up.
const got = await (await fetch('tickets.json')).json();
const curl = (s = '') => s.replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/'/g, '’');
export const tickets = got.tickets.map((t) => ({ ...t, title: curl(t.title), says: curl(t.says), building: curl(t.building), done: curl(t.done), from: curl(t.from), html: t.html.replace(/ \((?:about )?\d+ minutes[^)]*\)/g, '').replace(/([ (])(http:\/\/localhost:\d+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>') }));
export const weekMessages = Object.fromEntries(Object.entries(got.weeks).map(([k, w]) => [k, { ...w, title: curl(w.title), message: curl(w.message) }]));
export const videos = await (await fetch('videos.json')).json(); // Each lesson's own page on Skool. The ones that aren't in here haven't got a video yet
export const guides = window.local ? {} : await (await fetch('guides.json')).json();
export const classroom = 'b122e481'; // The course, on Skool
export const openWeeks = 4; // Everything after this week is locked. Make it 12 to open all of it
// The page on GitHub that students copy. While this is '', the button isn't shown. Turn it on once the code is public and it's a template: https://github.com/BallSolHard/ai-engineer-foundations
export const code = '';

// Things to do that aren't a lesson or a project. They turn up on the list when everything before them is done.
// To add one: give it a name here, and put { "do": "its-name" } where it belongs in days.json.
export const todos = {
  account: { title: 'Set up your account', kind: 'Do' },
  offer: { title: 'Open your job offer', kind: 'Read' },
  interview: { title: 'Book your interview', kind: 'Book', why: 'You’ve finished Weeks 1 to 4. Now talk us through what you built, what broke, and how you fixed it.', link: '', go: 'Pick a time', did: 'I’ve booked it', soon: '' }, // Off for now. Put the booking page in link, and it turns up at the end of Week 4
};
// A step that needs a link stays off the list until it's got one.
const ready = (x) => !x.do || todos[x.do].link !== '';
export const days = (await (await fetch('days.json')).json()).map((d) => ({ ...d, items: d.items.filter(ready) })).filter((d) => d.items.length || d.week > openWeeks);
// Two pieces of work that aren't tickets of their own: the second half of the laptop setup, and the sign-off.
const setup = tickets.find((t) => t.id === 'setup'), cut = setup.html.indexOf('<h3>Part 2');
const others = [
  { ...setup, id: 'setup2', title: 'Check that your laptop’s ready', says: 'You’ve got your own copy of the code now. Let’s make sure that your laptop can run it, before you change anything.', building: 'a laptop that runs the course code, and can send it to GitHub.', html: setup.html.slice(cut).replace(/<h3>.*?<\/h3>/, '<h3>Do it</h3>'), done: 'every line’s green.', quiet: true },
  { id: 'signoff', week: 5, title: 'Your sign-off', from: 'Coach', says: 'Everything you need, you’ve already done once. This time, nobody’s told you where to look.', building: 'a fix for Larkfield, a heating company that’s losing the people who call it.', done: 'somebody who’s never taught you says that it’s right.', proof: 'Did it alone, for a business they’d never seen', skill: 'problem', quiet: true, html: '<h3>How today works</h3><ol><li>You get code that you’ve never seen, for a company that you’ve never heard of. You’ve got two hours. Do it in one sitting, or in two.</li><li>Use your notes, the guides and the internet. You can ask a free AI chat to explain things. You can’t paste in code that it wrote.</li><li>Then there’s a 15-minute video call with a marker who’s never taught you. They give you one small change to make, live, while you talk.</li><li>You’re marked on what you did, and what you can explain. Never on your accent, or on being nervous.</li></ol><h3>If it isn’t a pass</h3><p>You’re told exactly which part. You practice it with your coach, and you try again. Plenty of people will need two tries.</p>' },
];
setup.html = '<h3>Your computer won’t cooperate?</h3><p>Don’t lose an evening to it. On GitHub, make your own copy of the course code. Then press <b>Code</b>, <b>Codespaces</b>, and <b>Create codespace</b>. A few minutes later, you’ve got a computer in your browser, with everything on it already. GitHub gives you some hours of it free every month, and it’s fine for Weeks 1 and 2.</p>';
setup.done = 'the guide says “YOU’RE READY”.';
export const byId = (id) => tickets.find((t) => t.id === id) ?? others.find((t) => t.id === id);

export const skills = {
  problem: ['Finds the real problem', 'Talks to people, and works out what they need before building'],
  connect: ['Connects systems and data', 'Nothing gets lost, and nothing happens twice'],
  reliable: ['Keeps it working', 'It works tomorrow too, and there’s a test to prove it'],
  safe: ['Keeps it safe', 'Only the right people see the data, and AI gets checked'],
  run: ['Runs it, and explains it', 'Puts it live, looks after it, and tells people what happened'],
  worth: ['Knows what it’s worth', 'What it costs, what it saves, and which number to trust'],
};


// What gets in people's way, and the honest answer to each one.
export const blocks = {
  proof: ['I’ve got certificates, but no experience', 'Then you don’t need another course. You need something to show. You’ll ship your first real change at the end of Week 1.'],
  finish: ['I start courses, and I don’t finish them', 'There’s only ever one thing to do next. Do it, tick it off, and stop whenever you like. Your place is kept.'],
  where: ['I don’t know what to learn first', 'You won’t have to choose. The next thing’s always at the top of your list, in the right order.'],
  code: ['I can’t code', 'Most people here couldn’t. You’ll change one line in Week 1, one feature in Week 2, and you’ll always know why.'],
  interviews: ['I get interviews, and then I freeze', 'You’ll practice out loud from Week 1, and you’ll be talking about work that you really did.'],
  time: ['I’ve got a job, or kids, or both', 'Every step’s small, so you can do one and stop. Go at your own speed. Nothing runs out, and you never have to start again.'],
};
export const goals = {
  job: ['A new job as an AI engineer', 'AI engineer'],
  up: ['Move up in the company I’m already in', 'AI lead in their own company'],
  clients: ['Clients of my own', 'AI consultant'],
  unsure: ['I’m not sure yet', 'Finding their direction'],
};
export const nows = { it: 'IT or help desk', eng: 'Engineer or developer', other: 'A job that isn’t in tech', between: 'Between jobs', study: 'Studying' };

export const sample = {
  name: 'Riley', last: 'Carter', photo: 'faces/riley.webp', place: 'Austin, Texas', now: 'it', title: 'Help desk technician',
  jobs: [
    { role: 'Help desk technician', org: 'Regional hospital group', when: '2023 to now', did: 'Looks after 900 staff and their laptops. First call when something breaks.' },
    { role: 'Shift supervisor', org: 'Grocery warehouse', when: '2018 to 2023', did: 'Ran a night team of 14, and the stock system.' },
  ],
  strengths: [
    { what: 'You stay calm when it’s broken', why: 'You’ve been the first call for 900 people. That’s what being on call is.' },
    { what: 'You find the real problem', why: 'On a help desk, what people report is hardly ever what’s wrong.' },
    { what: 'You’ve run a team', why: 'Fourteen people, at night, with nobody to ask.' },
  ],
  why: ['proof', 'time'], whyText: '', goal: 'job',
};

export const words = [['CTO', 'Short for chief technology officer. She’s in charge of everything we build. Here, that’s Priyanka.'], ['Learner', 'Somebody who studies with Phoenix. We don’t say “user”.'], ['Session', 'One piece of studying: a topic, how many minutes, and the day.'], ['Agent', 'A model, a loop and some tools. The model decides what to do next, and our code does it. Phoenix is one.'], ['Model', 'The part that reads what a learner wrote, and picks what to do. Ours is a small practice one, so it’s free, and it always gives the same answer.'], ['Tool', 'One thing that the agent’s allowed to do, like saving a session. If it isn’t in tools.ts, Phoenix can’t do it.'], ['Save', 'Keeping a session, so it’s still there tomorrow. It’s the most important thing we do.'], ['Streak', 'How many days in a row they’ve studied, counting back from today. Each day lights one feather.'], ['Pass', 'What the page sends with every request, to say who’s asking. Real apps use a proper login. Ours is a simple stand-in, so you can see how it works.'], ['Ticket', 'One piece of work. Ours start with PHX, for Phoenix. A ticket’s number never changes.'], ['Done', 'It’s merged, the check’s green, and you could explain it to the learner who asked for it.'], ['Seed data', 'The made-up learners that Phoenix starts with. npm run reset puts them back.']];

export const staff = [
  { name: 'Priyanka', photo: 'faces/priyanka.webp', role: 'CTO', line: 'She’ll ask you if it’s right, if it’ll stay right, and what happens on a bad day.', go: 'a choice is hard to undo' },
  { name: 'Nadia', photo: 'faces/nadia.webp', role: 'Head of product', line: 'She decides what gets built next. She isn’t technical, so leave the code out of it.', go: 'you’re not sure if something’s worth doing' },
  { name: 'Lena', photo: 'faces/lena.webp', role: 'Support', line: 'She answers every learner who writes in. She hears about a problem before anybody else.', go: 'you want to know what really happened to somebody' },
  { name: 'Omar', photo: 'faces/omar.webp', role: 'Finance', line: 'He likes one clear number, and he’ll ask what we get for it.', go: 'you’re about to turn on something that costs money' },
  { name: 'Sam', photo: 'faces/sam.webp', role: 'Engineer', line: 'Writes most of the backend. Quick, friendly, and usually online late.' },
  { name: 'Mei', photo: 'faces/mei.webp', role: 'Engineer', line: 'Looks after the page that learners see. Used to be a teacher.' },
  { name: 'Kwame', photo: 'faces/kwame.webp', role: 'Engineer', line: 'Knows the database better than anyone.' },
];
