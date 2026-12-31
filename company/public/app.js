import { $, all, cap, esc, face, icon, obj, pic, pics, ring, sheet, toast } from './ui.js';
import { blocks, byId, classroom, days, goals, guides, openWeeks, sample, skills, staff, tickets, todos, videos, words, code } from './data.js';
import { day, email, hello, invite, signin } from './join.js';
import { drawMap } from './map.js';
import * as ai from './ai.js';

// ── What we know about the person who's looking ───────────────
const empty = { name: '', last: '', photo: '', place: '', now: '', title: '', jobs: [], strengths: [], why: [], whyText: '', goal: '', pc: 'mac', joined: false, accepted: false, signed: false, done: [], seen: [], notes: {}, started: '', d: 0, clear: false, read: -1, said: [], extra: [], step: 0, side: 'student' };
const KEY = 'academy-app-v4';
let S = structuredClone(empty);
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* First time here. */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* A big photo might not fit. Nothing else depends on it. */ } };
window.claude?.hot?.snapshot?.(() => S);

// In the course repo, the same code runs on your laptop, but only as StudyTech AI's own site.
const local = Boolean(window.local), site = Boolean(window.site); // site: on the open web, where nobody can write back
let git = { team: { people: [], problem: '' } };
const readGit = async () => { try { git = await (await fetch('/api/live')).json(); } catch { /* It's been stopped. It carries on when you start it again. */ } };

const canOpen = (n) => days[n].week <= openWeeks, last = days.findLastIndex((_, n) => canOpen(n));
const week = () => S.signed ? 6 : days[S.d].week;
const proven = () => S.done.filter((id) => tickets.some((t) => t.id === id && t.id !== 'setup'));
const me = () => ({ ...S, name: [S.name, S.last].filter(Boolean).join(' ') || 'You' });
const go = (to) => { if (location.hash === `#${to}`) show(); else location.hash = to; };
const main = $('main');

// The whole program is one list. It's in groups, and each group's a few steps: something to answer, watch, build or do.
const stepsOf = (n) => { const d = days[n]; return [...(d.warm.length ? [{ kind: 'warm', key: `${n}:w`, n }] : []), ...d.items.map((it, i) => ({ key: `${n}:${i}`, n, i, ...(it.do ? { kind: 'do', id: it.do } : it.v ? { kind: 'watch', about: it.n, name: it.v, rec: it.k === 'recording', guide: /steps 1/.test(it.v) ? 'aws1' : /steps 4/.test(it.v) ? 'aws2' : '' } : { kind: 'build', id: it.t ?? it.x }) }))]; };
const ok = (s) => s.kind === 'build' ? S.done.includes(s.id) : s.id === 'account' ? S.joined : s.id === 'offer' ? S.accepted : S.seen.includes(s.key);
const nextStep = (n = S.d) => stepsOf(n).find((s) => !ok(s));
const stepsIn = (w) => days.flatMap((d, n) => d.week === w ? stepsOf(n) : []);
const waiting = () => nextStep()?.id === 'offer'; // Hired, and hasn't said yes yet
const unread = () => S.d > S.read ? 1 : 0;
const linkOf = (s) => s.kind === 'build' ? `#project-${s.id}` : s.kind === 'watch' ? `#lesson-${s.n}-${s.i}` : s.id === 'offer' ? '#offer' : '#home';
const nameOf = (s) => s.kind === 'build' ? byId(s.id).title : s.kind === 'warm' ? 'Three questions, from memory' : s.kind === 'do' ? todos[s.id].title : s.name.replace(/: steps.*|\s*\(\d+ minutes\)/g, '');
const kindOf = (s) => s.kind === 'build' ? 'Build' : s.kind === 'warm' ? 'Warm up' : s.kind === 'do' ? todos[s.id].kind : s.guide ? 'Set up' : s.rec ? 'Watch, and do it too' : 'Watch';
const thumb = (s, done = false) => s.kind === 'watch' && !s.guide ? pic(s.name, done) : obj(s.kind === 'build' || s.kind === 'do' ? s.id : s.kind === 'warm' ? 'warm' : s.guide, done);

// Where are they? The first group with something left in it. Finished one just now? Then it's a good place to stop.
let rest = -1;
const place = () => { const n = days.findIndex((_, i) => canOpen(i) && nextStep(i)); S.clear = n < 0; S.d = n < 0 ? last : n; };
const change = (fn) => { const was = S.d; fn(); place(); rest = S.d > was && nextStep()?.kind !== 'do' ? was : -1; quiz = 0; shown = false; save(); };

// ── The preview's own button, in the corner ───────────────────
const dayAt = (w, label) => days.findIndex((d) => d.week === w && d.label === label);
const moments = { day1: ['The first lesson', 1], hired: ['The job offer', dayAt(1, 'First day')], week2: ['Week 2', dayAt(2, 'Day 3')], week4: ['Going live, Week 4', dayAt(4, 'Day 4')], done4: ['Weeks 1 to 4 done', last + 1] };
function jump(k) {
  if (!S.joined) S = { ...S, ...structuredClone(sample), ...(S.name ? { name: S.name, last: S.last, photo: S.photo } : {}), joined: true };
  const at = moments[k][1]; S.seen = []; S.done = []; S.started = ''; S.signed = false; S.accepted = !['day1', 'hired'].includes(k); rest = -1;
  for (let n = 0; n < at; n++) for (const s of stepsOf(n)) (s.kind === 'build' ? S.done : S.seen).push(s.kind === 'build' ? s.id : s.key);
  if (k === 'week2') S.seen.push(`${at}:w`, `${at}:0`);
  place(); S.moment = k; S.side = 'student'; S.read = S.d - 1; opened.clear();
  save(); go('home');
}
let menu = false;
const peeking = !local && (!site || new URLSearchParams(location.search).has('preview')); // Online, our own button only shows if you add ?preview to the address
function peek() {
  const box = $('#peek'); if (!box) return; if (!peeking) return box.remove();
  const item = (attr, on, name) => `<button ${attr} aria-pressed="${on}">${name}${icon('check', 16)}</button>`;
  box.innerHTML = `${menu ? `<div class="menu"><p>See it as</p>${item('data-side="student"', S.side === 'student', 'A student')}${item('data-side="team"', S.side === 'team', 'Our team')}<p>Jump to</p>${item('data-j="new"', !S.joined, 'The invite')}${Object.entries(moments).map(([k, [v]]) => item(`data-j="${k}"`, S.joined && S.side === 'student' && S.moment === k, v)).join('')}</div>` : ''}<div><button class="open" aria-expanded="${menu}">Preview${icon('chevrons-up-down', 15)}</button><claude-share></claude-share></div>`;
  $('.open', box).onclick = () => { menu = !menu; peek(); };
  for (const b of all('[data-side]', box)) b.onclick = () => { menu = false; S.side = b.dataset.side; save(); go(S.side === 'team' ? 'team' : S.joined ? 'home' : 'email'); };
  for (const b of all('[data-j]', box)) b.onclick = () => { menu = false; if (b.dataset.j === 'new') { S = structuredClone(empty); save(); go('email'); } else jump(b.dataset.j); };
}

// ── The menu and the top bar ──────────────────────────────────
function frame(page, crumbs = []) {
  const bare = ['email', 'invite', 'signin', 'hello', 'welcome', 'offer'].includes(page), on = page.replace(/-.*/, ''), here = { lesson: 'home', project: 'home' }[on] ?? on;
  document.body.classList.toggle('bare', bare); if (bare) return;
  const nav = (k, name, ic, n = '', c = '') => `<a class="nav ${c}" href="#${k}" ${k === here ? 'aria-current="page"' : ''}>${icon(ic, 18)}${name}${n ? `<span class="n" aria-label="${n} new">${n}</span>` : ''}</a>`;
  const all1 = Array.from({ length: openWeeks }, (_, i) => stepsIn(i + 1)).flat(), part = S.signed ? 5 / 12 : (all1.filter(ok).length / all1.length) * (openWeeks / 12);
  const company = (c) => [['people', 'Team', 'users-round'], ['product', 'Phoenix', 'bird'], ['architecture', 'Architecture', 'workflow'], ['handbook', 'Handbook', 'book-open']].map((x) => nav(...x, '', c)).join('');
  $('#side').innerHTML = S.side === 'team' ? `<a class="brand" href="#team">AI Engineer Academy</a>${nav('team', 'Students', 'users-round')}` : local ? `<a class="brand" href="#people">StudyTech AI</a>${company('')}` : `<a class="brand" href="#home">AI Engineer Academy</a>
    <a class="prog" href="#home">${ring(part)}<span>AI Engineer on AWS<small>Week ${week()} of 12</small></span></a>
    ${nav('home', 'To do', 'square-check-big')}${nav('inbox', 'Inbox', 'inbox', unread())}
    ${S.accepted ? `<h2>StudyTech AI</h2>${company('big')}` : ''}
    <h2>You</h2>${nav('profile', 'Profile', 'user-round')}<a class="nav phone" href="#more" ${['product', 'people', 'architecture', 'handbook', 'more'].includes(here) ? 'aria-current="page"' : ''}>${icon('menu', 18)}More</a>
    <div class="foot"><a class="nav" href="${skool}" target="_blank" rel="noopener">${icon('play', 18)}Videos on Skool</a></div>`;
  $('#top').innerHTML = `<nav aria-label="Where you are">${crumbs.map(([name, to], i) => `${i ? icon('chevron-right', 15) : ''}${to ? `<a href="#${to}">${esc(name)}</a>` : `<span>${esc(name)}</span>`}`).join('')}</nav>${S.side === 'student' && !local ? `<button class="btn w" id="askbtn">${icon('life-buoy', 16)}I’m stuck</button><a href="#profile" aria-label="Your profile">${face(me(), 32)}</a>` : ''}`;
  if ($('#askbtn')) $('#askbtn').onclick = stuck;
}
const skool = `https://www.skool.com/cloudengineeracademy/classroom/${classroom}`, community = 'https://www.skool.com/cloudengineeracademy';

// ── I'm stuck: three things to try, in order ──────────────────
const cmd = (c) => `<button class="cmd" data-copy="${esc(c)}"><code>${esc(c)}</code>${icon('copy', 16)}</button>`;
const copying = (box) => { for (const b of all('[data-copy]', box)) b.onclick = () => copy(b.dataset.copy, b, $('code', b) ?? b); };
function stuck() {
  const [, kind, a, b] = location.hash.match(/^#(lesson|project)-([\w-]+?)(?:-(\d+))?$/) ?? [], s = kind === 'lesson' ? stepsOf(Number(a))[days[a].warm.length ? Number(b) + 1 : Number(b)] : kind ? { kind: 'build', id: location.hash.slice(9) } : S.clear ? null : nextStep();
  const t = s?.kind === 'build' ? byId(s.id) : null, code = t && (/^\d+$/.test(t.id) || ['brightway', 'first-day'].includes(t.id)), hand = t || s?.rec || s?.guide, name = s ? nameOf(s) : 'the course';
  const post = `I’m stuck on: ${name}\nWhat I did: \nWhat I expected: \nWhat happened instead: `;
  const { box, shut } = sheet('Stuck? Try these, in order', `<style>.fix{padding:22px;display:grid;gap:26px;align-content:start;overflow-y:auto;flex:1}.fix li{display:grid;grid-template-columns:26px minmax(0,1fr);gap:4px 12px}.fix li>i{width:26px;height:26px;border-radius:50%;background:var(--tile);display:grid;place-items:center;font-style:normal;font-weight:600;font-size:13px}.fix li>div{display:grid;gap:10px;padding-top:2px}.fix p{color:var(--soft);line-height:1.5}.fix pre{margin:0;font:inherit;white-space:pre-wrap;background:var(--tile);border-radius:12px;padding:13px 15px;line-height:1.6}</style><ol class="fix">
    <li><i>1</i><div>${hand ? '<h3>Read the last thing on your screen</h3><p>Slowly, and out loud. Most of the time, it says what’s wrong, or what to type next.</p>' : '<h3>Go back to where it stopped making sense</h3><p>Watch that part again, and pause it. Then say it in your own words. The bit that you can’t say is the bit to ask about.</p>'}</div></li>
    ${code ? `<li><i>2</i><div><h3>Ask for a hint</h3><p>Type this in your terminal. It writes a message that you paste into any free AI chat. The AI helps you find it yourself, and it won’t give you the answer.</p>${cmd(`npm run stuck ${t.id}`)}</div></li>` : `<li><i>2</i><div>${hand ? '<h3>Check what you typed</h3><p>Compare it with the page, letter by letter. Look at the spaces, the capitals and the dashes. Then try it once more.</p>' : '<h3>Keep going, just a little</h3><p>Sometimes the next step’s the one that makes it click. You can come back to this.</p>'}</div></li>`}
    <li><i>3</i><div><h3>Ask in the community</h3><p>Copy this, fill in the gaps, and post it. It’s got what people need to help you.</p><pre>${esc(post)}</pre><div class="acts"><button class="btn" id="cp">Copy it ${icon('copy', 16)}</button><a class="btn w" href="${community}" target="_blank" rel="noopener">Open the community</a></div></div></li></ol>
    ${local || site ? '' : `<div style="border-top:1px solid var(--line);padding:16px 22px"><button class="btn w wide" id="mentor">${icon('sparkles', 16)}Talk to your AI mentor</button></div>`}`);
  copying(box); $('#cp', box).onclick = () => copy(post, $('#cp', box), $('pre', box));
  if ($('#mentor', box)) $('#mentor', box).onclick = () => { shut(); ask(); };
}

// ── Ask: a mentor who knows what page you're on, and won't give you the answer ──
let about = null, asked = [];
function ask() {
  const { box } = sheet('Ask your mentor', `<style>.talk{flex:1;overflow-y:auto;padding:22px;display:grid;gap:16px;align-content:start}.talk p{max-width:88%;white-space:pre-wrap}.talk .i1{justify-self:end;background:var(--tile);border-radius:14px;padding:10px 14px}.askform{padding:14px 18px 18px;border-top:1px solid var(--line);display:flex;gap:8px}.askform .btn{width:44px;min-height:44px;padding:0;border-radius:11px}</style><div class="talk" aria-live="polite"></div><form class="askform"><input class="in" aria-label="Your question" placeholder="What are you stuck on?" autocomplete="off"><button class="btn" aria-label="Send">${icon('arrow-up', 18)}</button></form>`);
  const list = $('.talk', box), draw = () => { list.innerHTML = `<p class="soft">${about ? `I can see that you’re on “${esc(about.title)}”. ` : ''}Tell me what you tried, and what happened. I’ll ask you questions until you’ve got it. I won’t give you the answer.</p>${asked.map((x) => `<p class="${x.me ? 'i1' : ''}">${esc(x.text)}</p>`).join('')}`; list.scrollTop = 1e6; };
  draw(); $('input', box).focus();
  $('form', box).onsubmit = (e) => { e.preventDefault(); const f = $('input', box), text = f.value.trim(); if (!text) return; f.value = ''; const a = { text: '…' }; asked.push({ me: true, text }, a); draw(); ai.mentor(about, text, (t) => { a.text = t; draw(); }); };
}

// ── You're in ─────────────────────────────────────────────────
function welcome() {
  main.innerHTML = `<style>.in1{width:min(560px,100% - 40px);margin:0 auto;padding:clamp(48px,11vh,110px) 0 90px}.in1 h1{font-size:38px}.in1 .lead{margin:10px 0 0}.in1 ol{margin:34px 0 30px}.in1 li{display:grid;grid-template-columns:104px 1fr auto;gap:16px;align-items:center;padding:13px 0;border-top:1px solid var(--line);font-weight:500}.in1 li span{color:var(--soft);font-weight:400}.in1 .off{color:var(--faint);font-weight:400}.in1 .off span{color:var(--faint)}</style>
  <section class="in1"><h1>You’re in, ${esc(S.name)}.</h1><p class="lead">Your whole course is one list. There’s one thing to do at a time. Do it, tick it off, and the next one’s ready.</p>
  <ol>${weekNames.slice(0, openWeeks).map((n, i) => `<li><span>Week ${i + 1}</span>${esc(n)}</li>`).join('')}<li class="off"><span>Weeks ${openWeeks + 1} to 12</span>Locked for now${icon('lock', 16)}</li></ol><button class="btn l" id="start">Show me the first one</button></section>`;
  $('#start').onclick = () => { place(); save(); go('home'); };
}

// ── To do: the one next thing, and then the whole list ────────
const who = (t) => { const [name, role = ''] = t.from.split(', '), p = staff.find((x) => x.name === name); return { name, role: name === 'Coach' ? 'Your coach' : cap(role.replace(/ at .*/, '')) || p?.role || '', photo: p?.photo ?? (name === 'Jordan' ? 'faces/jordan.webp' : '') }; };
const plain = (t) => esc(t.replace(/`|\*\*/g, ''));
const weekNames = ['Think and work like an engineer', 'How software works', 'Design it on AWS', 'Ship it, and run it', 'Where AI runs'];
let quiz = 0, shown = false; const opened = new Map(); // Which groups they've opened or closed themselves

function next(n) {
  const d = days[n], s = nextStep(n);
  const two = (left, right) => `<div class="nx"><div class="lf">${left}</div>${right ? `<div class="r">${right}</div>` : ''}</div>`;
  if (S.signed) return two(`<h2>You did it alone, for a business that you’d never seen.</h2><p>You’re signed off. Next is your first client, Nimbus. Weeks 6 to 11 are the same work, and it’s bigger.</p><div class="acts"><a class="btn l" href="#profile">See what you’ve proven</a></div>`, obj('signoff'));
  if (S.clear) return two(`<h2>That’s everything that’s open</h2><p>${proven().length} real changes, and every one’s on your profile. Weeks ${openWeeks + 1} to 12 are still locked. We’ll tell you when they open.</p><div class="acts"><a class="btn l" href="#profile">See what you’ve built</a></div>`, `<span class="obj"><span>${icon('check', 24)}</span></span>`);
  if (rest >= 0 && days[rest].week !== d.week) return two(`<h2>Week ${days[rest].week}. Done.</h2><p>That’s ${stepsIn(days[rest].week).length} things ticked off. ${doneLine(rest)}Take a proper break. Next is Week ${d.week}: <b>${esc(weekNames[d.week - 1])}</b>.</p><div class="acts"><button class="btn l" id="on">Start Week ${d.week}</button></div>`, `<span class="obj"><span>${icon('check', 24)}</span></span>`);
  if (rest >= 0) return two(`<h2>${esc(days[rest].title)}. Done.</h2><p>${doneLine(rest)}This is a good place to stop. When you come back, it’s <b>${esc(d.title)}</b>.</p><div class="acts"><button class="btn l" id="on">Keep going</button></div>`, `<span class="obj"><span>${icon('check', 24)}</span></span>`);
  if (s.id === 'offer') return two(`<p class="k">New on your list</p><h2>Open your job offer</h2><p>Priyanka read the change that you made at Brightway. StudyTech AI makes Phoenix, an AI study coach, and they want you on it.</p><div class="acts"><a class="btn l" href="#offer">Open it</a></div>`, `<span class="obj" style="background:#e9e9ec"><span class="env"><i>Dear ${esc(S.name)},</i></span></span>`);
  if (s.kind === 'do') { const t = todos[s.id]; return two(`<p class="k">New on your list</p><h2>${t.title}</h2><p>${t.why}</p><div class="acts">${t.link ? `<a class="btn l" href="${t.link}" target="_blank" rel="noopener">${t.go}</a><button class="btn w l" data-tick="${s.key}">${t.did}</button>` : `<p><b>${t.soon}</b></p>`}</div>`, obj(s.id)); }
  if (s.kind === 'warm') { const [q, a] = d.warm[quiz]; return two(`<p class="k">Three questions, from memory. This is number ${quiz + 1}</p><h2>${esc(q)}</h2>${shown ? `<p class="ans">${esc(a)}</p>` : ''}<div class="acts">${shown ? '<button class="btn l" data-q="yes">I got it</button><button class="btn w l" data-q="no">I missed it</button>' : '<button class="btn l" id="flip">Show me the answer</button>'}</div>`); }
  if (s.kind === 'watch') return two(`<p class="k">${kindOf(s)}</p><h2>${esc(nameOf(s))}</h2>${s.about ? `<p>${esc(s.about)}</p>` : ''}<div class="acts"><a class="btn l" href="${linkOf(s)}">Start</a></div>`, `<a href="${linkOf(s)}" tabindex="-1" aria-hidden="true">${thumb(s)}</a>`);
  const t = byId(s.id), p = who(t);
  return two(`<p class="k">Build</p><h2>${esc(t.title)}</h2><p>You’re building ${plain(t.building)}</p><div class="from">${face(p, 36)}<p><b>${esc(p.name)}.</b> “${esc(t.says)}”</p></div><div class="acts"><a class="btn l" href="#project-${t.id}">${S.started === t.id ? 'Carry on' : 'Start'}</a></div>`, `<a href="#project-${t.id}" tabindex="-1" aria-hidden="true">${obj(t.id)}</a>`);
}
const doneLine = (n) => { const b = days[n].items.map((x) => byId(x.t ?? '')).filter((t) => t && !t.quiet && t.id !== 'setup'); return b.length ? `${b.map((t) => esc(t.proof)).join('. ')}. It’s on your profile. ` : ''; };

function home() {
  const now = S.clear || rest >= 0 ? null : nextStep(), w = days[rest >= 0 ? rest : S.d].week, count = (l) => `${l.filter(ok).length} of ${l.length}`;
  const row = (s, k) => { const done = ok(s), at = now?.key === s.key, shut = !done && s.kind === 'build' && state(byId(s.id)) === 'lock' || s.kind === 'do' && !done && !at, tag = s.kind === 'warm' || shut ? 'span' : 'a', by = s.kind === 'watch' || s.kind === 'warm';
    return `<li class="${done ? 'did' : ''} ${at ? 'at' : ''}">${by ? `<button class="mark" data-tick="${s.key}" aria-pressed="${done}" aria-label="${esc(nameOf(s))}: done">${icon('check', 14)}</button>` : `<span class="mark ${done ? 'ok' : ''}" ${done ? 'role="img" aria-label="Done"' : 'aria-hidden="true"'}>${icon('check', 14)}</span>`}<${tag} class="go1" ${tag === 'a' ? `href="${linkOf(s)}"` : ''}><span class="thumb">${thumb(s)}</span><span class="t">${esc(nameOf(s))}<small>${kindOf(s)}</small></span></${tag}>${at ? '<span class="now">Now</span>' : ''}</li>`; };
  const group = (d, n) => { const l = stepsOf(n), all1 = l.every(ok), cur = n === S.d && !S.clear, on = opened.get(n) ?? cur, p = who({ from: d.from });
    return `<details class="gp ${all1 ? 'all' : ''}" data-n="${n}" ${on ? 'open' : ''}><summary>${all1 ? `<span class="mark ok">${icon('check', 14)}</span>` : `<span class="pt">${ring(l.filter(ok).length / l.length, 22)}</span>`}<h3>${esc(d.title)}</h3><span>${count(l)}</span>${icon('chevron-down', 17)}</summary>${cur && !waiting() ? `<div class="note">${face(p, 32)}<p><b>${esc(p.name)}.</b> ${esc(d.msg)}</p></div>` : ''}<ul>${l.map(row).join('')}</ul></details>`; };
  const weekOf = (x) => { const l = stepsIn(x), gs = days.map((d, n) => [d, n]).filter(([d]) => d.week === x).map(([d, n]) => group(d, n)).join(''), key = `w${x}`, on = opened.get(key) ?? x === w;
    return `<details class="wk" data-n="${key}" ${on ? 'open' : ''}><summary><h2>Week ${x}</h2><span class="nm">${esc(weekNames[x - 1])}</span><span>${l.every(ok) ? 'Done' : `${count(l)} done`}</span>${icon('chevron-down', 19)}</summary><div class="gs">${gs}</div></details>`; };
  const here = stepsIn(w), part = here.filter(ok).length / here.length;
  main.innerHTML = `<style>
    .hm{max-width:940px}.hm .mt{display:flex;align-items:center;gap:14px;color:var(--soft);margin-bottom:20px}.hm .mt i{flex:1;height:6px;border-radius:3px;background:var(--on);overflow:hidden}.hm .mt i::before{content:"";display:block;height:100%;width:${(part * 100).toFixed(1)}%;background:var(--ink);border-radius:3px;transition:width .5s var(--ease)}.hm h1{margin-bottom:16px}
    .nx{background:var(--tile);border-radius:20px;display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:32px;padding:16px 16px 16px 32px;align-items:center;min-height:287px}.nx .lf:only-child{grid-column:1/-1}.nx .lf{display:grid;gap:10px;padding:16px 0;align-content:center}.nx h2{font-size:28px;letter-spacing:-.035em;line-height:1.16}.nx .lf>p{color:var(--soft);font-size:16px;max-width:54ch}.nx .lf>p b{color:var(--ink)}.nx .k{font-size:14.5px!important}.nx .ans{color:var(--ink)!important;animation:up .3s var(--ease)}.nx .acts{margin-top:12px}.nx .from{display:flex;gap:12px;align-items:flex-start;margin-top:4px;max-width:54ch}.nx .from b{color:var(--ink)}.nx .from p{color:var(--soft);line-height:1.45}
    .nx .obj{background:#fff}.nx .env{width:62%;aspect-ratio:1/.72;background:#fff;border-radius:5px;box-shadow:0 14px 34px -16px rgba(0,0,0,.35);align-items:flex-start!important;justify-content:flex-start!important;padding:7%;font-size:7.4cqw!important}.env i{font-style:normal}
    .hm summary{display:flex;align-items:center;gap:12px;cursor:pointer;list-style:none}.hm summary::-webkit-details-marker{display:none}.hm summary>span{color:var(--soft)}.hm summary>.mark{color:#fff}.hm summary>.i{color:var(--faint);transition:transform .2s var(--ease)}.hm details[open]>summary>.i{transform:rotate(180deg)}
    .wks{margin-top:44px}.wk{border-top:1px solid var(--line)}.wk:last-of-type{border-bottom:1px solid var(--line)}.wk>summary{min-height:64px}.wk>summary h2{white-space:nowrap}.wk .nm{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gs{padding-bottom:26px}
    .gp>summary{min-height:50px;padding:0 0 0 2px}.gp h3{flex:1;font-size:16px}.gp.all h3{color:var(--soft);font-weight:500}.gp>summary>span:not(.mark,.pt){font-size:14px}.gp .pt{width:40px;margin-left:-9px;display:grid;place-items:center}.gp summary .mark{margin:0 0 0 -9px}
    .gp .note{display:flex;gap:12px;margin:4px 0 12px 44px;max-width:64ch}.gp .note p{color:var(--soft);line-height:1.5;padding-top:4px}.gp .note b{color:var(--ink)}
    .gp ul{margin:0 0 18px 44px}.gp li{display:flex;align-items:center;gap:10px;border-top:1px solid var(--line);padding:9px 0}.gp li:first-child{border:0}.gp li .mark{margin:0 0 0 -9px}.go1{flex:1;display:flex;align-items:center;gap:14px}.go1 .thumb{width:60px;flex:none}.go1 .pic,.go1 .obj{border-radius:8px}.go1 .t{font-weight:500;line-height:1.35}.go1 small{display:block;font-weight:400;font-size:13.5px;color:var(--soft)}a.go1:hover .t{text-decoration:underline;text-decoration-color:#c9c9cf;text-underline-offset:3px}a.go1:hover small{text-decoration:none;display:inline-block;width:100%}
    .gp .did .t{color:var(--soft);font-weight:400}.gp .did .thumb{opacity:.55}.gp .now{background:var(--ink);color:#fff;font-size:13px;font-weight:500;border-radius:8px;padding:4px 10px}.gp .at .mark::before{box-shadow:inset 0 0 0 2px var(--ink)}
    .lk{padding:22px 0 0;color:var(--soft)}.lk .h{display:flex;align-items:center;gap:12px;min-height:44px}.lk .h h2{color:var(--ink)}.lk .h .i{margin-left:auto}.lk li{display:grid;grid-template-columns:120px 1fr;gap:16px;padding:10px 0}
    @media(max-width:860px){.nx{grid-template-columns:1fr;padding:14px;gap:6px;min-height:0}.nx .r{order:-1}.nx .lf{padding:14px 8px 10px}.nx h2{font-size:23px}.nx .r .pic,.nx .r .obj{aspect-ratio:16/9;background-position-y:auto}.nx .r .pic{aspect-ratio:4/3}.wks{margin-top:32px}.wk>summary{flex-wrap:wrap;gap:0 12px;padding:14px 0;min-height:0}.wk>summary h2{flex:1}.wk .nm{order:5;flex:1 0 100%}.gp ul,.gp .note{margin-left:0}.gp li .mark,.gp summary .mark,.gp .pt{margin-left:-9px}.gp .note{margin-bottom:8px}.lk li{grid-template-columns:104px 1fr}}
  </style><div class="page hm"><h1>${S.clear || S.signed ? `Well done, ${esc(S.name)}` : rest >= 0 ? `Nice work, ${esc(S.name)}` : now.key === '1:0' ? `${esc(S.name)}, do this first` : 'Do this now'}</h1><p class="mt"><span>Week ${w}</span><i></i><span>${count(here)} done</span></p>${next(S.d)}
  ${S.extra.length ? `<section style="margin-top:44px"><h2>Your coach gave you this too</h2><ul class="rows">${S.extra.map((x) => `<li class="row"><span class="t">${esc(x.title)}<small>${esc(x.what)}</small></span></li>`).join('')}</ul></section>` : ''}
  <div class="wks">${Array.from({ length: openWeeks }, (_, i) => weekOf(i + 1)).join('')}</div>
  <section class="lk"><div class="h"><h2>Weeks ${openWeeks + 1} to 12</h2><span>Locked. Finish Weeks 1 to ${openWeeks} first.</span>${icon('lock', 18)}</div><ul>${openWeeks < 5 ? `<li><span>Week 5</span>${weekNames[4]}</li>` : ''}<li><span>Weeks 6 to 11</span>Build AI for a client</li><li><span>Week 12</span>Your final project</li></ul></section></div>`;
  const stay = (fn) => () => { const y = scrollY; fn(); home(); scrollTo(0, y); };
  if ($('#flip')) $('#flip').onclick = stay(() => { shown = true; });
  if ($('#on')) $('#on').onclick = () => { rest = -1; home(); scrollTo(0, 0); };
  for (const b of all('[data-q]')) b.onclick = stay(() => { shown = false; if (quiz === 2) change(() => S.seen.push(`${S.d}:w`)); else quiz += 1; });
  for (const b of all('[data-tick]')) b.onclick = stay(() => change(() => flip(b.dataset.tick)));
  for (const d of all('details[data-n]')) d.ontoggle = () => { const n = d.dataset.n, k = n[0] === 'w' ? n : Number(n); if (d.open !== (k === `w${w}` || k === S.d && !S.clear)) opened.set(k, d.open); else opened.delete(k); };
}
const flip = (k) => { S.seen = S.seen.includes(k) ? S.seen.filter((x) => x !== k) : [...S.seen, k]; };

// ── One lesson ────────────────────────────────────────────────
const wordsOf = {}; let read = 'read';
async function lesson(n, i) {
  const s = stepsOf(n).find((x) => x.kind === 'watch' && x.i === i); if (!s || !canOpen(n)) return go('home');
  const d = days[n], list = stepsOf(n).filter((x) => x.kind !== 'warm'), done = ok(s), video = videos[s.name];
  const w = d.week; about = { title: nameOf(s), building: '', done: '', html: '' };
  main.innerHTML = `<style>
    .ls{display:grid;grid-template-columns:minmax(0,1fr) 288px;gap:44px;width:min(1180px,100% - 64px);margin-inline:auto;padding:28px 0 110px;align-items:start}
    .post{display:block;position:relative;border-radius:18px;overflow:hidden;background:#000;aspect-ratio:16/9}.post img{display:block;width:100%;height:100%;object-fit:cover}.post .pl{position:absolute;left:5.5%;bottom:9%;height:46px;padding:0 20px 0 16px;border-radius:12px;background:#fff;color:#0a0a0a;display:flex;align-items:center;gap:9px;font-weight:500;font-size:15.5px;transition:transform .2s var(--ease)}.post .pl .i{fill:currentColor}a.post:hover .pl{transform:translateY(-2px)}.post .no{background:#2a2a2d;color:#fff;padding:0 20px}
    .ls .bar{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;margin:22px 0 26px;flex-wrap:wrap}.ls .bar>div:first-child{flex:1 1 320px}
    .txtx{max-width:68ch;font-size:17px;line-height:1.7;display:grid;gap:18px}.qn{background:var(--tile);border-radius:16px;padding:22px 24px;max-width:72ch;margin-bottom:30px}.qn p{font-size:17px;line-height:1.5;margin-top:4px}
    .ls aside{position:sticky;top:84px}.ls aside .row{padding:8px 0;border:0;gap:12px;font-size:14px}.ls aside .thumb{width:62px;border-radius:8px}.ls aside .pic,.ls aside .obj{border-radius:8px}.ls aside .row[aria-current] .t{font-weight:600}.ls aside .row .t{font-weight:400}
    @media(max-width:980px){.ls{grid-template-columns:1fr;width:auto;margin-inline:18px;padding-top:18px;gap:36px}.ls aside{position:static}.post{border-radius:14px}.post .pl{height:40px;padding:0 15px 0 12px;font-size:14px}.ls .bar .acts,.ls .bar .btn{width:100%}}
    ${docCss}
  </style><div class="ls"><article>${s.guide ? '' : video ? `<a class="post" href="${skool}?md=${video}" target="_blank" rel="noopener" aria-label="Watch ${esc(nameOf(s))} on Skool"><img src="posters/${pics[s.name].s}.webp" alt="" width="1280" height="720"><span class="pl">${icon('play', 17)}Watch on Skool</span></a>` : `<div class="post"><img src="posters/${pics[s.name].s}.webp" alt="" width="1280" height="720"><span class="pl no">This video isn’t up yet</span></div>`}
  <div class="bar"><div><h1>${esc(nameOf(s))}</h1><p class="soft" style="margin-top:4px">${s.about ? `${esc(s.about)} ` : ''}${s.rec ? 'Pause it, and type what you see.' : ''}</p></div><div class="acts">${done ? `<button class="btn w" id="seen">${icon('check', 16)}Done</button><button class="btn" id="nx">What’s next?</button>` : `<button class="btn l" id="seen">${s.rec || s.guide ? 'I’ve done it' : 'I’ve watched it'}</button>`}</div></div>
  ${code && s.name === 'Your First Codebase' ? `<div class="qn" id="code"><b>Get your own copy of the code</b><p>On GitHub, press “Use this template”, then “Create a new repository”. Choose “Private”. You only do this once.</p><a class="btn" style="margin-top:16px" href="${code}" target="_blank" rel="noopener">Open the code</a></div>` : ''}<div id="qn"></div>${s.guide ? `<div class="doc">${guides[s.guide]}</div>` : `<div class="tabs" role="group" aria-label="Lesson">${[...(site ? [] : [['read', 'Read it instead']]), ['notes', 'Your notes']].map(([k, v]) => `<button data-r="${k}">${v}</button>`).join('')}</div><div id="body"></div>`}</article>
  <aside><h2 style="margin-bottom:8px">${esc(d.title)}</h2>${list.map((x) => `<a class="row" href="${linkOf(x)}" ${x.key === s.key ? 'aria-current="true"' : ''}><span class="thumb">${thumb(x)}</span><span class="t">${esc(nameOf(x))}<small>${kindOf(x)}</small></span>${ok(x) ? icon('check', 16) : ''}</a>`).join('')}</aside></div>`;
  const body = () => {
    if (s.guide) return;
    const r = site ? 'notes' : read; for (const b of all('[data-r]')) b.setAttribute('aria-pressed', String(b.dataset.r === r));
    if (r === 'notes') { $('#body').innerHTML = `<textarea class="in" style="min-height:220px;max-width:72ch" aria-label="Your notes" placeholder="Say the main idea in one sentence, like you’re telling a friend.">${esc(S.notes[s.key] ?? '')}</textarea>`; $('#body textarea').oninput = (e) => { S.notes[s.key] = e.target.value; save(); }; return; }
    const t = wordsOf[w]?.[s.name]; $('#body').innerHTML = `<div class="txtx">${t ? t.p.map((x) => `<p>${esc(x)}</p>`).join('') : '<p class="soft">Opening…</p>'}</div>`;
    if (t?.q) $('#qn').innerHTML = `<div class="qn"><h3>Before you move on</h3><p>${esc(t.q)}</p></div>`;
    about.html = t ? t.p.join(' ').slice(0, 5000) : '';
  };
  for (const b of all('[data-r]')) b.onclick = () => { read = b.dataset.r; body(); };
  const on = () => { const x = S.clear || rest >= 0 ? null : nextStep(); go(x && x.n === n && x.key !== s.key ? linkOf(x).slice(1) : 'home'); };
  $('#seen').onclick = () => { change(() => flip(s.key)); if (done) { const y = scrollY; lesson(n, i); scrollTo(0, y); } else { $('.toast')?.remove(); on(); if (rest < 0 && !S.clear) toast(`${icon('check', 18)}<span><b>Ticked off.</b> Next: ${esc(nameOf(nextStep()))}</span>`); } };
  if ($('#nx')) $('#nx').onclick = on;
  dress(); body(); if (!s.guide && !site && !wordsOf[w]) { try { wordsOf[w] = await (await fetch(`words-${w}.json`)).json(); } catch { wordsOf[w] = {}; } if (location.hash === `#lesson-${n}-${i}`) body(); }
}

// ── One thing to build ────────────────────────────────────────
const state = (t) => S.done.includes(t.id) ? 'done' : t.week > openWeeks || t.week > 1 && !S.accepted ? 'lock' : S.started === t.id ? 'doing' : 'todo';
const stateName = { done: 'Done', doing: 'In progress', todo: 'To do', lock: 'Locked' };
const docCss = `.doc{font-size:16px;line-height:1.65}.doc h3{font-size:19px;letter-spacing:-.025em;margin:32px 0 12px}.doc>h3:first-child,.doc .pc>h3:first-child{margin-top:0}.doc p,.doc ol,.doc ul{max-width:68ch;margin:0 0 14px}.doc ol{counter-reset:s;display:grid;gap:14px}.doc ol[start]{counter-reset:s var(--from,0)}.doc ol>li{counter-increment:s;position:relative;padding-left:40px}.doc ol>li::before{content:counter(s);position:absolute;left:0;top:0;width:25px;height:25px;border-radius:50%;background:var(--tile);display:grid;place-items:center;font-size:13px;font-weight:600}.doc ul{list-style:disc;padding-left:20px}
    .doc code{background:var(--tile);padding:2px 6px;border-radius:6px;overflow-wrap:anywhere}.doc .pre{position:relative;margin:0 0 16px}.doc pre{margin:0;background:var(--tile);border-radius:14px;padding:16px 52px 16px 18px;overflow-x:auto;line-height:1.6}.doc pre code{background:none;padding:0;overflow-wrap:normal}.doc .cp{position:absolute;right:8px;top:8px;width:36px;height:36px;display:grid;place-items:center;border-radius:9px;color:var(--soft)}.doc .cp:hover{background:#e6e6ea;color:var(--ink)}.doc a{text-decoration:underline;text-underline-offset:3px}
    .doc table{border-collapse:collapse;width:100%;margin:0 0 16px;font-size:15px}.doc td,.doc th{text-align:left;padding:10px 12px 10px 0;border-top:1px solid var(--line);vertical-align:top}.doc th{border:0;font-weight:500;color:var(--soft)}.doc blockquote{background:var(--tile);border-radius:14px;padding:16px 18px;margin:0 0 16px}.doc blockquote p:last-child{margin:0}
    .doc .ck{background:#eef6f0;border-radius:12px;padding:12px 16px}.doc details{border:1px solid var(--line);border-radius:12px;padding:0 16px;margin:0 0 16px}.doc summary{cursor:pointer;min-height:46px;display:flex;align-items:center;font-weight:500}.doc details>*:last-child{margin-bottom:16px}.doc details:not([open])>summary{margin:0}
    .cmds{display:grid;gap:8px}.cmd{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:42px;padding:0 13px;border-radius:10px;background:var(--tile);width:100%}.cmd:hover{background:var(--on)}.cmd .i{color:var(--soft)}`;
const dress = () => {
  for (const ol of all('.doc ol[start]')) ol.style.setProperty('--from', ol.getAttribute('start') - 1);
  for (const pre of all('.doc pre')) { const w = document.createElement('div'); w.className = 'pre'; pre.replaceWith(w); w.append(pre); w.insertAdjacentHTML('beforeend', `<button class="cp" aria-label="Copy">${icon('copy', 17)}</button>`); $('.cp', w).onclick = () => copy(pre.textContent.trim(), $('.cp', w), pre); }
};
const pcs = { mac: 'I’ve got a Mac', win: 'I’ve got Windows' };
function project(id) {
  const t = byId(id); if (!t || t.week > openWeeks) return go('home');
  const st = state(t), done = st === 'done', p = who(t), hand = ['setup', 'setup2', 'signoff'].includes(id); about = t;
  const line = (list) => `<ol class="ln">${list.map(([a, b = '']) => `<li class="${done ? 'ok' : ''}"><span>${done ? icon('check', 13) : ''}</span><b>${a}</b>${b}</li>`).join('')}</ol>`;
  const rail = st === 'lock' ? '<p class="soft">This opens when StudyTech AI hires you, at the end of Week 1.</p>'
    : `${line(hand ? [['Follow the steps on this page'], [id === 'setup' ? 'Your screen says “YOU’RE READY”' : 'Every line’s green', id === 'setup2' ? cmd('npm run check setup') : ''], ['Press the button']] : [['Follow the steps on this page'], ['Check it, until it’s all green', id === 'brightway' ? '' : cmd(`npm run check ${id}`)], ['Send it in, and merge it', '<small>The check tells you what to type.</small>'], ['Tick it off your list', cmd('npm run done')]])}
      ${done ? '<button class="btn wide" id="nx">What’s next?</button>' : hand ? '<button class="btn wide" id="mine">I’ve done it</button>' : '<p class="soft small">It reads your Git, opens this app, and ticks off everything that you’ve merged. If it doesn’t, <button class="u" id="mine">tick it off by hand</button>.</p>'}`;
  main.innerHTML = `<style>
    .one{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:56px;width:min(1080px,100% - 64px);margin-inline:auto;padding:36px 0 110px;align-items:start}
    .one .says{display:flex;gap:14px;margin:18px 0 28px;max-width:62ch}.one .says p{color:var(--soft);font-size:16px;line-height:1.5}.one .says b{color:var(--ink)}
    .aim{display:grid;grid-template-columns:1fr 1fr;gap:0 32px;border-block:1px solid var(--line);padding:18px 0;margin-bottom:30px}.aim p{color:var(--soft);margin-top:2px}
    ${docCss}
    .rail{position:sticky;top:84px;display:grid;gap:16px}.rail .obj{border-radius:16px}.rail .card{display:grid;gap:14px}.ln li{position:relative;padding:0 0 16px 32px;line-height:1.4}.ln li:last-child{padding-bottom:2px}.ln b{font-weight:500}.ln .cmd{margin-top:8px}.ln small{display:block;color:var(--soft);font-size:13.5px}.ln li>span{position:absolute;left:0;top:1px;width:19px;height:19px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #c9c9cf;display:grid;place-items:center;color:#fff}.ln .ok>span{background:var(--ink);box-shadow:none}.ln li:not(:last-child)::after{content:"";position:absolute;left:9px;top:24px;bottom:3px;width:1px;background:var(--line)}
    @media(max-width:980px){.one{width:auto;margin-inline:18px;padding-top:22px;gap:30px;display:flex;flex-direction:column;align-items:stretch}.rail{position:static}.rail .obj{display:none}.doc table{font-size:14px}}@media(max-width:560px){.aim{grid-template-columns:1fr;gap:14px}}
  </style><div class="one"><article><h1>${esc(t.title)}</h1><div class="says">${face(p, 40)}<p><b>${esc(p.name)}</b>${p.role ? `, ${esc(p.role === 'Your coach' ? 'your coach' : p.role === 'Learner' ? 'learner' : p.role)}` : ''}<br>“${esc(t.says)}”</p></div>
  <div class="aim"><div><h3>You’re building</h3><p>${plain(cap(t.building))}</p></div><div><h3>You’re done when</h3><p>${plain(cap(t.done))}</p></div></div><div class="doc">${id === 'setup' ? `${guides.setup.intro}<h3>Now pick your computer</h3><div class="tabs" role="group" aria-label="Your computer">${Object.entries(pcs).map(([k, v]) => `<button data-pc="${k}" aria-pressed="${k === (S.pc ?? 'mac')}">${v}</button>`).join('')}</div><div class="pc">${guides.setup[S.pc ?? 'mac']}</div>${guides.setup.end}${t.html}` : t.html}</div></article>
  <aside class="rail">${obj(id)}<div class="card"><div style="display:flex;justify-content:space-between"><h3>How to finish it</h3><span class="st ${st}">${stateName[st]}</span></div>${rail}</div></aside></div>`;
  dress(); copying(main);
  for (const b of all('[data-pc]')) b.onclick = () => { const y = scrollY; S.pc = b.dataset.pc; save(); project(id); scrollTo(0, y); };
  if (st === 'todo') { S.started = id; save(); }
  if ($('#nx')) $('#nx').onclick = () => go('home');
  if ($('#mine')) $('#mine').onclick = () => { finish([id]); go('home'); };
}
// Something's been built. Tick it off, and say what it proved.
function finish(ids) {
  const fresh = ids.filter((id) => byId(id) && !S.done.includes(id)), t = byId(fresh.at(-1) ?? '');
  change(() => { S.done.push(...fresh); if (fresh.includes('brightway')) S.done = [...new Set([...S.done, 'setup', 'setup2'])]; if (fresh.includes('first-day')) S.accepted = true; if (fresh.includes('signoff')) S.signed = true; if (fresh.includes(S.started)) S.started = ''; });
  if (t) setTimeout(() => toast(`${icon('check', 18)}<span><b>${t.quiet || t.id === 'setup' ? 'Ticked off.' : esc(t.proof)}</b>${t.quiet || t.id === 'setup' ? '' : '<br><small>It’s on your profile now.</small>'}</span>`), 60);
}
async function copy(text, btn, node) { try { await navigator.clipboard.writeText(text); const i = $('.i', btn); i.outerHTML = icon('check', 17); setTimeout(() => { if ($('.i', btn)) $('.i', btn).outerHTML = icon('copy', 17); }, 1400); } catch { getSelection().selectAllChildren(node); } }

// ── Inbox ─────────────────────────────────────────────────────
let chat = '';
function inbox() {
  const got = days.slice(0, S.d + 1).map((d, n) => ({ ...d, n, p: who({ from: d.from }) })).filter((d) => d.p.name !== 'Priyanka' || S.accepted || d.week > 1);
  const people = [...new Map([...got].reverse().map((d) => [d.p.name, d])).values()];
  chat = people.some((d) => d.p.name === chat) ? chat : people[0].p.name;
  const one = people.find((d) => d.p.name === chat).p, thread = got.filter((d) => d.p.name === chat), fresh = S.read; S.read = S.d; save();
  main.innerHTML = `<style>
    .ib{display:grid;grid-template-columns:300px minmax(0,1fr);height:calc(100svh - 56px)}.ppl{border-right:1px solid var(--line);padding:20px 10px;overflow-y:auto}.ppl h1{font-size:20px;padding:0 12px 12px}.ppl button{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:11px;width:100%;line-height:1.4}.ppl button:hover{background:#f7f7f8}.ppl button[aria-pressed=true]{background:var(--tile)}.ppl button>span:last-child{flex:1}.ppl small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--soft);font-size:13.5px}.ppl b{display:flex;justify-content:space-between;align-items:center}.ppl i{width:8px;height:8px;border-radius:50%;background:var(--ink)}
    .th{display:grid;grid-template-rows:auto minmax(0,1fr) auto}.th header{display:flex;gap:12px;align-items:center;padding:14px 28px;border-bottom:1px solid var(--line);line-height:1.35}.th header small{display:block;color:var(--soft);font-size:13.5px}
    .log{overflow-y:auto;padding:28px;display:flex;flex-direction:column;gap:6px}.log>*{max-width:min(560px,86%)}.log small{color:var(--faint);font-size:13px;align-self:center;padding:14px 0 6px}.log p{background:var(--tile);border-radius:16px;padding:11px 16px;font-size:15.5px;line-height:1.5;white-space:pre-wrap;align-self:flex-start}.log .i1{align-self:flex-end;background:var(--ink);color:#fff}
    .th form,.th .no{display:flex;gap:8px;padding:14px 28px 22px}.th form .btn{width:44px;min-height:44px;padding:0;border-radius:11px}
    @media(max-width:860px){.ib{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);height:calc(100svh - 52px - 62px)}.ppl{display:flex;border:0;border-bottom:1px solid var(--line);overflow-x:auto;padding:10px 12px}.ppl h1{display:none}.ppl button{flex-direction:column;gap:4px;width:76px;flex:none;padding:8px 4px;text-align:center}.ppl small{display:none}.ppl b{font-size:13px;font-weight:500;justify-content:center;gap:5px}.th{grid-template-rows:minmax(0,1fr) auto}.th header{display:none}.log{padding:18px}body:has(.ib) #peek{display:none}.th form,.th .no{padding:10px 18px 14px}}
  </style><div class="ib"><div class="ppl" role="group" aria-label="People"><h1>Inbox</h1>${people.map((d) => `<button data-c="${esc(d.p.name)}" aria-pressed="${d.p.name === chat}">${face(d.p, 42)}<span><b>${esc(d.p.name)}${d.n > fresh ? '<i role="img" aria-label="New"></i>' : ''}</b><small>${esc(d.msg)}</small></span></button>`).join('')}</div>
  <section class="th"><header>${face(one, 38)}<span><b>${esc(one.name)}</b><small>${one.name === 'Coach' ? 'From our team, at the Academy' : `${esc(one.role)}. A made-up colleague, played by AI`}</small></span></header>
  <div class="log" id="log">${thread.map((d) => `<small>Week ${d.week}. ${esc(d.title)}</small><p>${esc(d.msg)}</p>${S.said.filter((x) => x.to === chat && x.n === d.n).map((x) => `<p class="i1">${esc(x.text)}</p>${x.back ? `<p>${esc(x.back)}</p>` : ''}`).join('')}`).join('')}</div>
  ${site ? `<p class="no soft">You can’t write back in this version yet. Stuck? Press “I’m stuck”, at the top.</p>` : `<form id="say"><input class="in" id="text" aria-label="Write to ${esc(one.name)}" placeholder="Write to ${esc(one.name === 'Coach' ? 'your coach' : one.name)}" autocomplete="off"><button class="btn" aria-label="Send">${icon('arrow-up', 18)}</button></form>`}</section></div>`;
  const log = $('#log'); log.scrollTop = 1e6;
  for (const b of all('[data-c]')) b.onclick = () => { chat = b.dataset.c; inbox(); };
  if ($('#say')) $('#say').onsubmit = async (e) => {
    e.preventDefault(); const text = $('#text').value.trim(); if (!text) return;
    const x = { to: chat, n: thread.at(-1).n, text, back: '' }, name = chat; S.said.push(x); save(); inbox(); $('#text').focus();
    const p = document.createElement('p'); p.textContent = '…'; $('#log').append(p); $('#log').scrollTop = 1e6; const put = (t) => { p.textContent = t; if ($('#log')) $('#log').scrollTop = 1e6; };
    if (name === 'Coach') { x.back = 'In the real app, this goes to our team, and they’d write back here. Nobody’s reading this one, because it’s a preview.'; put(x.back); } else x.back = await ai.colleague(one, thread.at(-1).msg, text, put);
    save();
  };
}

// ── The offer ─────────────────────────────────────────────────
const sig = await (await fetch('sig.txt')).text();
function offer() {
  main.innerHTML = `<style>.of{min-height:100svh;background:#eeeef1;padding:clamp(24px,7vh,72px) 16px 100px}.letter{background:#fff;width:min(680px,100%);margin-inline:auto;border-radius:6px;padding:clamp(28px,8vw,76px);display:grid;gap:18px;font-size:17px;line-height:1.65;box-shadow:0 30px 70px -40px rgba(0,0,0,.4);animation:up .6s var(--ease)}.letter .org{display:flex;justify-content:space-between;gap:16px;font-size:15px;margin-bottom:26px}.letter h1{margin-bottom:4px}.letter svg.sig{width:190px;height:84px;margin:2px 0 -8px -8px}.letter .fine{font-size:14px;line-height:1.5;color:var(--soft);border-top:1px solid var(--line);padding-top:16px}</style>
  <section class="of"><article class="letter"><p class="org"><b>StudyTech AI</b><span class="soft">${day(new Date())}</span></p><h1>Dear ${esc(S.name)},</h1>
  <p>I read the pull request that you opened at Brightway. You changed one line. You said who it was for, why it mattered, and how you knew that it worked.</p><p>Plenty of people change fifty lines, and can’t tell me why. You could.</p>
  <p>We’d like you to join us as an <b>engineer on Phoenix</b>. It’s an AI study coach. About 400 learners use it, most of them at the kitchen table, after a long day. It’s small, it mostly works, and some of it’s broken in ways that we don’t understand yet. That’s the job.</p>
  <p>Ask questions. Nobody here minds a question. What we mind is a surprise.</p>
  <div style="line-height:1.4"><svg class="sig" viewBox="-20 -780 2500 1250" role="img" aria-label="Signed, Priyanka"><g transform="scale(1 -1)">${sig}</g></svg><p><b>Priyanka</b><br><span class="soft">CTO, StudyTech AI</span></p></div>
  <div><button class="btn l" id="yes">${S.accepted ? 'Back to the company' : 'Say yes'}</button></div>
  <p class="fine">StudyTech AI is a simulated company, made for this program. The people in it are made up. The code, the projects and the way that you’ll work are real.</p></article></section>`;
  $('#yes').onclick = () => { const was = S.accepted; change(() => { S.accepted = true; }); go(was ? 'product' : 'people'); if (!was) toast(`${face(staff[0], 36)}<span><b>Welcome to the team, ${esc(S.name)}.</b><br><small>These are the people you’ll work with.</small></span>`); };
}

// ── StudyTech AI ──────────────────────────────────────────────
const notYet = () => { main.innerHTML = `<div class="page slim"><h1>${waiting() ? 'They’d like to hire you.' : 'You don’t work here yet.'}</h1><p class="lead" style="margin:8px 0 22px">${waiting() ? 'Priyanka’s read your pull request, and she’s written to you.' : 'StudyTech AI hires people who’ve made one real change, and can say why. Finish “Sorry we missed you”, near the end of Week 1, and their CTO will read yours.'}</p><a class="btn l" href="#${waiting() ? 'offer' : 'home'}">${waiting() ? 'Open your offer' : 'Back to your list'}</a></div>`; };
function product() {
  if (!S.accepted) return notYet();
  const said = [['Amara', 'I’ve studied three days in a row, and Phoenix says 0. I nearly gave up.', '101'], ['Farah', byId('214').says, '214'], ['Ben', byId('207').says, '207']];
  main.innerHTML = `<style>.pr figure{border:1px solid var(--line);border-radius:18px;overflow:hidden;margin:4px 0 44px}.pr img{display:block;width:100%;height:auto}.pr .g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px;margin-bottom:46px}.pr .g h3{font-size:24px;letter-spacing:-.035em;margin-bottom:2px}.pr .g p{color:var(--soft)}.pr h2{margin-bottom:6px}@media(max-width:760px){.pr .g{grid-template-columns:1fr;gap:20px}}</style>
  <div class="page pr"><div class="head"><div><h1>Phoenix</h1><p class="lead">It’s an AI study coach. A learner tells it what they studied. It saves the work, counts how many days in a row they’ve done it, and tells them what to do next. This is the product that you work on.</p></div>${local ? '<a class="btn" href="http://localhost:3000" target="_blank" rel="noopener">Open your Phoenix</a>' : ''}</div>
  <figure><img src="phoenix.webp" width="1600" height="1000" alt="Phoenix. A learner’s streak in the middle, a box to talk to it, and a list of what the agent’s doing."></figure>
  <div class="g"><div><h3>400 learners</h3><p>Mostly 14 to 18, at home, between five and ten at night. It’s free for them. Schools pay.</p></div><div><h3>One server</h3><p>If it stops, Phoenix stops. You’ll fix that in Week 4.</p></div><div><h3>Four engineers</h3><p>Sam, Mei, Kwame, and now you.</p></div></div>
  <h2>What learners have told us</h2><div class="rows">${said.map(([n, q, id]) => `<${local ? 'div class="row"' : `a class="row" href="#project-${id}"`}>${face({ name: n }, 40)}<span class="t">“${esc(q)}”<small>${n}. It’s your project “${esc(byId(id).title)}”</small></span>${local ? '' : `<span class="st ${state(byId(id))}">${stateName[state(byId(id))]}</span>`}</${local ? 'div' : 'a'}>`).join('')}</div></div>`;
}
function people() {
  if (!S.accepted) return notYet();
  const mine = git.team.people.at(-1), blank = local && (!mine || /^YOUR NAME$/i.test(mine.name));
  const you = { name: local && !blank ? mine.name : me().name, photo: S.photo, role: 'Engineer', line: local ? (blank ? 'Nothing here yet. You add yourself on your first day, in company/team.json.' : mine.about) : S.jobs[0]?.role ? `Used to be a ${S.jobs[0].role.toLowerCase()}. New here.` : 'New here.' };
  main.innerHTML = `<style>.crew{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:32px 18px}.crew .ph{aspect-ratio:1;border-radius:16px;background:var(--tile) center 22%/cover;display:grid;place-items:center;font-size:44px;font-weight:600;letter-spacing:-.04em;color:#9a9aa2;margin-bottom:12px}.crew p{color:var(--soft)}.crew p+p{margin-top:6px;font-size:14.5px;line-height:1.5}@media(max-width:900px){.crew{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 14px}}</style>
  <div class="page"><div class="head"><div><h1>Team</h1><p class="lead">The people you’ll work with, and what to go to them for. They’re made up, and their photos were made by AI.</p></div></div>${git.team.problem ? `<p class="panel" style="margin-bottom:24px">${esc(git.team.problem)}</p>` : ''}<div class="crew">${[...staff, you].map((s) => `<article><div class="ph" ${s.photo ? `style="background-image:url(${esc(s.photo)})"` : ''}>${s.photo ? '' : esc((s.name || 'Y')[0])}</div><h3>${esc(s.name)}</h3><p>${esc(s.role)}</p><p>${esc(s.line)}${s.go ? ` Go to ${s.name === 'Omar' ? 'him' : 'her'} when ${esc(s.go)}.` : ''}</p></article>`).join('')}</div></div>`;
}
const architecture = () => S.accepted ? drawMap(main) : notYet();
function handbook() {
  if (!S.accepted) return notYet();
  const how = [['Pick up a project', 'It’s the next one in the classroom.'], ['See the problem yourself', 'Before you change anything.'], ['Build it', 'The smallest change that works.'], ['Check it', 'It tells you the next thing to do.'], ['Send it in', 'Say what was wrong, and how you know it’s fixed. Then merge it.'], ['Bring it home', 'git switch main, and then git pull.']];
  const rules = [['We never lose a learner’s work quietly', 'If we couldn’t save it, we say so.'], ['Learners only see their own work', 'What Ben studied is nobody else’s business.'], ['No passwords or keys', 'Not in the code, a chat, or a screenshot.'], ['Changes go through a pull request', 'All of them.'], ['If you break something, say so straight away', 'You won’t be in trouble. Hiding it is the only thing that gets people in trouble.']];
  main.innerHTML = `<style>.hb section{margin-bottom:46px}.hb h2{font-size:20px;margin-bottom:8px}.hb dl div{display:grid;grid-template-columns:240px 1fr;gap:4px 28px;padding:12px 0;border-top:1px solid var(--line)}.hb dl div:first-child{border:0}.hb dt{font-weight:500}.hb dd{color:var(--soft)}@media(max-width:640px){.hb dl div{grid-template-columns:1fr}}</style>
  <div class="page slim hb"><h1 style="margin-bottom:28px">Handbook</h1>${[['How a change gets in', how], ['Five things we don’t bend on', rules], ['Words we use', words]].map(([h, l]) => `<section><h2>${h}</h2><dl>${l.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>`).join('')}</div>`;
}
function more() {
  main.innerHTML = `<div class="page"><h1 style="margin-bottom:14px">More</h1><div class="rows">${[...(S.accepted ? [['product', 'Phoenix', 'bird'], ['people', 'Team', 'users-round'], ['architecture', 'Architecture', 'workflow'], ['handbook', 'Handbook', 'book-open']] : [])].map(([k, v, i]) => `<a class="row" style="min-height:56px" href="#${k}">${icon(i, 20)}<span class="t">${v}</span>${icon('chevron-right', 17)}</a>`).join('')}<a class="row" style="min-height:56px" href="${skool}" target="_blank" rel="noopener">${icon('play', 20)}<span class="t">Videos on Skool</span>${icon('arrow-up-right', 17)}</a></div></div>`;
}

// ── Your profile ──────────────────────────────────────────────
export function record(ids, signed) { // The part that somebody can check
  const done = ids.map(byId).filter((t) => t && !t.quiet && t.id !== 'setup');
  return `<dl class="sk">${Object.entries(skills).map(([k, [name, what]]) => { const got = done.filter((t) => t.skill === k), all1 = tickets.filter((t) => t.skill === k && t.id !== 'setup').length; return `<div><dt>${name}<small>${what}.</small></dt><dd><span class="pips" role="img" aria-label="${got.length} of ${all1}">${Array.from({ length: all1 }, (_, i) => `<i class="${i < got.length ? 'on' : ''}"></i>`).join('')}</span>${got.length ? (signed ? 'Proved it alone' : `${got.length} of ${all1}`) : 'Not yet'}</dd></div>`; }).join('')}</dl>`;
}
export const recordCss = '.sk div{display:flex;justify-content:space-between;gap:20px;align-items:center;padding:13px 0;border-top:1px solid var(--line)}.sk div:first-child{border:0}.sk dt{font-weight:500;line-height:1.4}.sk small{display:block;font-weight:400;color:var(--soft);font-size:13.5px}.sk dd{flex:none;color:var(--soft);font-size:14px;white-space:nowrap;display:flex;gap:12px;align-items:center}.pips{display:flex;gap:3px}.pips i{width:16px;height:6px;border-radius:3px;background:#e3e3e7}.pips .on{background:var(--ink)}@media(max-width:560px){.pips{display:none}}';
let ptab = 'work';
function profile() {
  const done = S.done.map(byId).filter((t) => t && !t.quiet && t.id !== 'setup').reverse();
  main.innerHTML = `<style>${recordCss}.id1{display:flex;gap:22px;align-items:center;margin-bottom:28px}.id1 .lead{margin-top:2px}.id1>div{flex:1}.pv{display:flex;gap:12px;align-items:flex-start;color:var(--soft);margin-top:34px;max-width:66ch}.pv .i{margin-top:3px}.ab section{margin-bottom:34px}@media(max-width:560px){.id1{gap:16px;align-items:flex-start}.id1 .face{--s:64px!important}}</style>
  <div class="page slim"><div class="id1">${face(me(), 88)}<div><h1>${esc(me().name)}</h1><p class="lead">${S.signed ? 'AI engineer. Signed off by somebody who never taught them.' : S.accepted ? 'Engineer on Phoenix, at StudyTech AI' : 'AI engineer in training'}${S.place ? `<br>${esc(S.place)}` : ''}</p></div></div>
  <div class="tabs" role="group" aria-label="Profile">${[['work', `Proven work <span style="color:var(--faint);font-weight:400">${done.length}</span>`], ['skills', 'Skills'], ['about', 'About you']].map(([k, v]) => `<button data-t="${k}" aria-pressed="${k === ptab}">${v}</button>`).join('')}</div>
  ${ptab === 'work' ? (done.length ? `<div class="rows">${done.map((t) => `<a class="row" href="#project-${t.id}"><span class="thumb">${obj(t.id)}</span><span class="t">${esc(t.proof)}<small>Week ${t.week}. ${esc(t.title)}</small></span><span class="st done">${t.id === 'signoff' ? 'Marked' : 'Merged'}</span></a>`).join('')}</div>` : '<p class="soft">Nothing yet. The first thing that you’ll put here is a real change, at the end of Week 1.</p>')
    : ptab === 'skills' ? record(S.done, S.signed)
    : `<div class="ab"><section><h2>Before this</h2><ul class="rows">${S.jobs.map((j) => `<li class="row"><span class="t">${esc(j.role)}<small>${esc([j.org, j.when].filter(Boolean).join(', '))}</small><small>${esc(j.did)}</small></span></li>`).join('') || '<li class="soft">Nothing here yet.</li>'}</ul></section>${S.strengths.length ? `<section><h2>What you brought with you</h2><ul class="rows">${S.strengths.map((s) => `<li class="row"><span class="t">${esc(s.what)}<small>${esc(s.why)}</small></span></li>`).join('')}</ul></section>` : ''}<section><h2>Where you’re going</h2><p class="soft">${esc(goals[S.goal]?.[0] ?? 'You haven’t said yet')}.</p></section></div>`}
  <p class="pv small">${icon('lock', 16)}<span>${site ? 'This is saved in this browser, on this computer, and nowhere else.' : 'Only you and our team can see this. After your sign-off, we’ll ask if you’d like employers to see your work. They’ll never see what you told us you struggled with.'}</span></p></div>`;
  for (const b of all('[data-t]')) b.onclick = () => { ptab = b.dataset.t; profile(); };
}

// ── Which page? ───────────────────────────────────────────────
const pages = { home: [home, 'To do'], inbox: [inbox, 'Inbox'], product: [product, 'Phoenix'], people: [people, 'Team'], architecture: [architecture, 'Architecture'], handbook: [handbook, 'Handbook'], profile: [profile, 'Profile'], more: [more, 'More'], offer: [offer, ''], welcome: [welcome, ''] };
const joining = ['email', 'invite', 'signin', 'hello'];
function show() {
  const first = local ? 'people' : 'email';
  let page = location.hash.slice(1) || (S.joined ? local ? 'people' : 'home' : first);
  if (page.startsWith('done-')) { finish(page.slice(5).split('_')); history.replaceState(null, '', '#home'); page = 'home'; } // From "npm run done"
  if (local && !['people', 'product', 'architecture', 'handbook', 'more'].includes(page)) page = 'people';
  if (page === 'team' && !peeking) page = 'home';
  S.side = page === 'team' ? 'team' : 'student'; about = null;
  if (S.side === 'student' && !S.joined && !joining.includes(page)) page = first;
  if (page !== 'home' && !/^(lesson|project)-/.test(page)) rest = -1;
  if (page === 'inbox' && unread()) chat = ''; // Open the newest one
  const [, kind, a, b] = page.match(/^(lesson|project)-([\w-]+?)(?:-(\d+))?$/) ?? [];
  if (kind === 'lesson') { const d = days[a], it = d?.items[b]; if (!it?.v) return go('home'); frame(page, [['To do', 'home'], [it.v.replace(/: steps.*|\s*\(\d+ minutes\)/g, '')]]); lesson(Number(a), Number(b)); }
  else if (kind === 'project') { const id = page.slice(8), t = byId(id); if (!t) return go('home'); frame(page, [['To do', 'home'], [t.title]]); project(id); }
  else {
    if (!pages[page] && !joining.includes(page) && page !== 'team') page = 'home';
    if (page === 'inbox') { const n = S.read; S.read = S.d; frame(page, [['Inbox']]); S.read = n; } else frame(page, [[pages[page]?.[1] ?? 'Students']]);
    if (page === 'email') email(main, S, go); else if (page === 'invite') invite(main, S, go); else if (page === 'signin') signin(main, S, go);
    else if (page === 'hello') hello(main, S, save, go, ai);
    else pages[page][0]();
  }
  peek(); scrollTo(0, 0);
}
addEventListener('hashchange', show);
addEventListener('click', (e) => { if (menu && !e.composedPath().includes($('#peek'))) { menu = false; peek(); } });
// Ticked something off in another tab? Then this one catches up.
addEventListener('storage', (e) => { if (e.key === KEY && e.newValue && !local) { S = { ...S, ...JSON.parse(e.newValue) }; if (!/^#(hello|lesson|inbox)/.test(location.hash)) show(); } });
const start = (kept) => { if (kept?.name !== undefined) S = { ...S, ...kept }; if (S.joined) place(); show(); };
if (local) {
  S = { ...structuredClone(empty), joined: true, accepted: true }; await readGit(); S.name = git.name ?? ''; show();
  setInterval(async () => { if (document.hidden) return; const was = JSON.stringify(git.team); await readGit(); if (JSON.stringify(git.team) !== was && /^(#people)?$/.test(location.hash)) show(); }, 3000); // Look again every three seconds
} else if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start();
