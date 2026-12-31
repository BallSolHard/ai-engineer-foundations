// The invite, and the setup. One question on a screen, in the order that a good first conversation goes.
import { $, all, esc, face, icon, pics, shrink } from './ui.js';
import { blocks, goals, nows, sample } from './data.js';
const local = Boolean(window.local), here = local || Boolean(window.site); // here: nothing leaves this browser

export function email(main, S, go) {
  const to = S.invited || { name: S.name || 'Riley' };
  main.innerHTML = `<style>.mail{min-height:100svh;background:#eeeef1;padding:clamp(24px,9vh,90px) 16px}.mail article{width:min(600px,100%);margin-inline:auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 30px 70px -44px rgba(0,0,0,.45)}.mail header{display:flex;gap:12px;align-items:center;padding:18px clamp(20px,6vw,40px);border-bottom:1px solid var(--line);line-height:1.4}.mail header small{display:block;color:var(--soft);font-size:13.5px}.mail .tx{padding:34px clamp(20px,6vw,40px) 42px;display:grid;gap:16px;font-size:16.5px;line-height:1.6}.mail h1{margin-bottom:4px}.mail .btn{justify-self:start;margin:8px 0}</style>
  <section class="mail"><article><header>${face({ name: 'Soleyman Shahir', photo: 'faces/soleyman.webp' }, 48)}<span><b>Soleyman, AI Engineer Academy</b><small>To ${esc(to.name)}</small></span></header>
  <div class="tx"><h1>${esc(to.name)}, you’re in.</h1><p>Welcome to AI Engineer Academy. For the next 12 weeks, this is where you’ll work.</p><p>Your whole course is one list. It always shows you the one thing to do next. When you’ve done it, you tick it off, and the next one’s ready.</p><p>First, I want to know who you are. It’s seven quick questions.</p><button class="btn l" id="open">Set up your account</button><p class="soft small">This link’s only for you.</p></div></article></section>`;
  $('#open', main).onclick = () => go('invite');
}

// The wall of pictures is made of the lessons' own slides
const wall = () => Object.values(pics).filter((p) => [2, 3, 4].includes(p.t[0])).filter((_, i) => i % 3 === 0).slice(0, 28).map((p) => { const [w, x, y, r] = p.t; return `<i style="background-image:url(tiles-${w}.webp);background-size:800% ${r * 100}%;background-position:${(x / 7) * 100}% ${(y / (r - 1)) * 100}%"></i>`; }).join('');
const door = (body) => `<style>.door{min-height:100svh;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.door .f{display:flex;flex-direction:column;padding:28px clamp(24px,5vw,56px)}.door .f>b{font-size:16px;letter-spacing:-.03em}.door .c{margin:auto 0;width:min(400px,100%);align-self:center;padding:40px 0}.door h1{font-size:32px}.door .lead{margin:8px 0 28px}.door .bs{display:grid;gap:10px}.wall{background:#000;overflow:hidden;position:relative}.wall div{position:absolute;inset:-6% -14%;display:grid;grid-template-columns:repeat(4,1fr);gap:0;align-content:center}.wall i{aspect-ratio:4/3;background-color:#000;background-repeat:no-repeat}@media(max-width:820px){.door{grid-template-columns:1fr}.wall{display:none}}</style>
  <section class="door"><div class="f"><b>AI Engineer Academy</b><div class="c">${body}</div></div><div class="wall" aria-hidden="true"><div>${wall()}</div></div></section>`;
export function invite(main, S, go) {
  main.innerHTML = door(`<h1>Let’s get you set up</h1><p class="lead">Tell us who you are, what you’ve done, and what keeps getting in your way. Then you’ll get your list.</p><div class="bs">${here ? '<button class="btn l">Start</button>' : '<button class="btn l" id="google">Continue with Google</button><button class="btn w l" id="email">Continue with email</button>'}</div>`);
  for (const b of all('.bs button', main)) b.onclick = () => go('hello');
}
export const signin = invite;

const picks = (S, key, list, many) => `<div class="pick" data-key="${key}">${list.map(([k, v]) => `<button aria-pressed="${many ? S[key].includes(k) : S[key] === k}" data-v="${k}"><span>${v}</span>${icon('check', 16)}</button>`).join('')}</div>`;
const steps = [
  { q: 'What’s your name?', why: 'And a photo, if you’re happy to. Your coach likes to know who they’re talking to.', draw: (S) => `
      <div class="two"><label class="field">First name<input id="name" autocomplete="given-name" value="${esc(S.name)}"></label><label class="field">Last name<input id="last" autocomplete="family-name" value="${esc(S.last)}"></label></div>
      <label class="drop ph" id="drop"><input type="file" id="photo" accept="image/*">${face({ name: [S.name, S.last].join(' '), photo: S.photo }, 56)}<span><b>${S.photo ? 'Change your photo' : 'Add a photo'}</b><small>One clear face, like you’d use on LinkedIn</small></span></label>`, ok: (S) => S.name.trim() },
  { q: (S) => `Good to meet you, ${esc(S.name)}. Where do you live?`, why: 'We use it for call times, and later, for jobs near you.', draw: (S) => `
      <label class="field">City and country<input id="place" autocomplete="off" placeholder="Austin, Texas" value="${esc(S.place)}"></label><p class="soft small">Your clock says ${esc(zone())}. We’ll show every call in your time.</p>`, ok: (S) => S.place.trim() },
  { q: 'What do you do right now?', why: 'There’s no wrong answer. People have come from help desks, warehouses and helicopters.', draw: (S) => `${picks(S, 'now', Object.entries(nows))}
      <label class="field">What do people call your job?<input id="title" autocomplete="off" placeholder="Help desk technician" value="${esc(S.title)}"></label>`, ok: (S) => S.now },
  { q: 'What have you done so far?', why: here ? 'Every job counts, even the ones that have nothing to do with tech. Start with the last one.' : 'Drop your CV in, and we’ll read it for you. Every job counts, even the ones that have nothing to do with tech.', draw: cvStep, ok: (S) => S.jobs.length || S.noCv },
  { q: 'What’s been getting in your way?', why: `Pick everything that’s true. ${here ? 'This stays on your computer.' : 'Only you and your coach ever see this. Employers never do.'}`, draw: (S) => `${picks(S, 'why', Object.entries(blocks).map(([k, [v]]) => [k, v]), true)}
      <div id="reply" aria-live="polite">${replies(S)}</div>
      <label class="field">Anything else? Say it in your own words<textarea id="whyText" placeholder="I’ve been trying to get into tech for two years, and…">${esc(S.whyText)}</textarea></label>`, ok: (S) => S.why.length || S.whyText.trim() },
  { q: 'Where do you want to be in 12 weeks?', why: 'It changes the projects that we give you, and who we introduce you to.', draw: (S) => picks(S, 'goal', Object.entries(goals).map(([k, [v]]) => [k, v])), ok: (S) => S.goal },
  { q: 'Who gets to see all this?', why: 'You own your profile. You can change this any day, or delete it.', draw: () => `
      <dl class="sees">${(here ? [['You', 'Everything. Right now, it’s all saved in this browser, on this computer, and nowhere else.'], ['Our team', 'Nothing yet. When the app moves online, we’ll ask you first.']] : [['You', 'Everything.'], ['Your coach and our team', 'Everything, so that they can help. That includes what’s been getting in your way.']]).concat([['Employers', '<b>Nothing at all,</b> until you’ve finished, and you say yes. Even then, never what you’ve struggled with.']]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`, ok: () => true, next: 'That’s fine. Let me in' },
];

const zone = () => { try { return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); } catch { return 'your local time'; } };
const replies = (S) => S.why.map((k) => `<p>${blocks[k][1]}</p>`).join('');
export const day = (d) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
function cvStep(S) {
  if (S.jobs.length) return `
    ${S.sampleCv ? '<p class="soft small">This is a sample CV, so you can see how it works.</p>' : ''}
    <ul class="rows">${S.jobs.map((j, i) => `<li class="row"><span class="t">${esc(j.role)}<small>${esc([j.org, j.when].filter(Boolean).join(', '))}</small><small>${esc(j.did)}</small></span><button class="txt small" data-cut="${i}" aria-label="Remove ${esc(j.role)}">Remove</button></li>`).join('')}</ul>
    ${S.strengths.length ? `<div class="panel"><h2>You’re not starting from zero</h2><ul class="str">${S.strengths.map((s) => `<li><b>${esc(s.what)}</b><span>${esc(s.why)}</span></li>`).join('')}</ul></div>` : ''}
    <button class="txt" id="again">${here ? 'Start this one again' : 'Use a different CV'}</button>`;
  if (here) return `<div class="two"><label class="field">Your last job<input id="jrole" autocomplete="off" placeholder="Shift supervisor"></label><label class="field">Where, and when<input id="jorg" autocomplete="off" placeholder="Grocery warehouse, 2018 to 2023"></label></div>
    <label class="field">What did you really do there?<textarea id="jdid" placeholder="Ran a night team of 14, and the stock system."></textarea></label><div class="acts"><button class="btn w" id="addjob">Add another job</button><button class="txt" id="nojob">I’ll do this later</button></div>`;
  return `<label class="drop big" id="drop"><input type="file" id="cv" accept=".pdf,.docx,.txt">${icon('upload', 24)}<b>Drop your CV here</b><small>PDF or Word. Or press to choose a file</small></label><p id="reading" role="status"></p>
    <details><summary>I’d rather paste it</summary><textarea class="in" id="paste" aria-label="Paste your CV or LinkedIn" placeholder="Paste your CV, or the About and Experience parts of your LinkedIn"></textarea><button class="btn w" id="read">Read this</button></details>
    <details><summary>I don’t have a CV</summary><label class="field">Tell us about the last job you had, and what you were good at<textarea id="story" placeholder="I drove a van for six years. I never missed a delivery, and I knew every shortcut in the city."></textarea></label><button class="btn w" id="tell">That’s me</button></details>
    <button class="txt" id="useSample" style="justify-self:start">Show me with a sample CV</button>`;
}

export function hello(main, S, save, go, ai) {
  main.innerHTML = `<style>
    .hello{min-height:100svh;display:grid;grid-template-rows:auto 1fr auto}.hello>header{display:flex;justify-content:space-between;align-items:center;padding:20px clamp(20px,4vw,36px)}.hello>header b{letter-spacing:-.03em;font-size:16px}
    #step{width:min(520px,100% - 40px);margin:clamp(20px,9vh,96px) auto 40px}#step h1{font-size:28px}#step .lead{margin:6px 0 26px}#body{display:grid;gap:20px}
    .dots{display:flex;gap:7px;justify-content:center;padding:18px 0 30px}.dots i{width:7px;height:7px;border-radius:4px;background:#d5d5da;transition:width .3s var(--ease),background .3s}.dots .on{width:24px;background:var(--ink)}
    .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .drop{display:flex;gap:14px;align-items:center;padding:14px;border-radius:14px;border:1px solid #dcdce1;cursor:pointer;line-height:1.4}.drop:hover,.drop.over{background:#f8f8f9;border-color:#b9b9c0}.drop:focus-within{outline:2px solid var(--ink);outline-offset:2px}.drop small{display:block;color:var(--soft);font-size:13.5px}.drop input{position:absolute;opacity:0;width:1px;height:1px}.drop.big{flex-direction:column;gap:4px;padding:44px 20px;text-align:center;border-style:dashed;border-color:#c4c4cb}.drop.big .i{margin-bottom:8px;color:var(--soft)}
    .pick{display:grid;gap:8px}.pick button{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:50px;padding:10px 16px;border-radius:12px;border:1px solid #dcdce1;font-weight:500;transition:border-color .15s,box-shadow .15s}.pick button:hover{background:#f8f8f9}.pick .i{opacity:0}.pick [aria-pressed=true]{border-color:var(--ink);box-shadow:0 0 0 1px var(--ink)}.pick [aria-pressed=true] .i{opacity:1}
    #reply:empty{display:none}#reply{display:grid;gap:10px}#reply p{background:var(--tile);border-radius:14px;padding:14px 16px;line-height:1.5;animation:up .35s var(--ease)}
    .str{display:grid;gap:12px;margin-top:12px}.str span{display:block;color:var(--soft)}#reading:empty{display:none}
    details summary{cursor:pointer;min-height:40px;display:flex;align-items:center;font-weight:500;color:var(--soft)}details summary:hover{color:var(--ink)}details .btn{margin-top:10px}
    .sees div{padding:14px 0;border-top:1px solid var(--line)}.sees div:first-child{border:0;padding-top:0}.sees dt{font-weight:600}.sees dd{color:var(--soft)}.sees dd b{color:var(--ink)}
    .go1{display:flex;gap:10px;margin-top:6px}
    @media(max-width:480px){.two{grid-template-columns:1fr}}
  </style><section class="hello"><header><b>AI Engineer Academy</b><span class="soft small" id="count"></span></header><div id="step"></div><div class="dots" aria-hidden="true">${steps.map(() => '<i></i>').join('')}</div></section>`;
  let i = Math.min(S.step ?? 0, steps.length - 1);
  const typed = () => $('#jrole', main)?.value.trim(); // A job that they've typed, and haven't added yet
  const addJob = () => S.jobs.push({ role: typed(), org: $('#jorg', main).value.trim(), when: '', did: $('#jdid', main).value.trim() });
  const check = () => { const b = $('#next', main); if (b) b.disabled = !steps[i].ok(S) && !typed(); };
  const draw = () => {
    S.step = i; save();
    const s = steps[i];
    all('.dots i', main).forEach((d, n) => d.classList.toggle('on', n === i)); $('#count', main).textContent = `${i + 1} of ${steps.length}`;
    $('#step', main).innerHTML = `<h1 tabindex="-1" style="outline:0">${typeof s.q === 'function' ? s.q(S) : s.q}</h1><p class="lead">${s.why}</p><form id="body">${s.draw(S)}<div class="go1"><button class="btn l" id="next" type="submit">${s.next ?? 'Continue'}</button><button class="btn w l" id="back" type="button">Back</button></div></form>`;
    all('#body button:not(#next)', main).forEach((b) => { b.type = 'button'; });
    check(); wire();
  };
  const wire = () => {
    $('#body', main).onsubmit = (e) => { e.preventDefault(); if (typed()) addJob(); if (!steps[i].ok(S)) return; if (i < steps.length - 1) { i += 1; draw(); scrollTo(0, 0); $('h1', main).focus({ preventScroll: true }); } else { S.joined = true; save(); go('welcome'); } };
    $('#back', main).onclick = () => { if (i) { i -= 1; draw(); } else go('invite'); };
    for (const f of all('input[id],textarea[id]', main)) if (['name', 'last', 'place', 'title', 'whyText'].includes(f.id)) f.oninput = () => { S[f.id] = f.value; save(); check(); };
    for (const b of all('.pick button', main)) b.onclick = () => {
      const key = b.parentElement.dataset.key, v = b.dataset.v;
      if (key === 'why') S.why = S.why.includes(v) ? S.why.filter((x) => x !== v) : [...S.why, v]; else S[key] = v;
      for (const o of all('button', b.parentElement)) o.setAttribute('aria-pressed', String(key === 'why' ? S.why.includes(o.dataset.v) : o === b));
      if (key === 'why') $('#reply', main).innerHTML = replies(S);
      save(); check();
    };
    for (const b of all('[data-cut]', main)) b.onclick = () => { S.jobs.splice(Number(b.dataset.cut), 1); draw(); };
    const drop = $('#drop', main), file = $('#drop input', main);
    if (drop) {
      const take = (f) => f && (file.id === 'photo' ? photo(f) : cv(f));
      file.onchange = () => take(file.files[0]);
      drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
      drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); take(e.dataTransfer.files[0]); };
    }
    if ($('#again', main)) $('#again', main).onclick = () => { S.jobs = []; S.strengths = []; S.sampleCv = false; draw(); };
    if ($('#useSample', main)) $('#useSample', main).onclick = () => { S.jobs = structuredClone(sample.jobs); S.strengths = structuredClone(sample.strengths); S.sampleCv = true; draw(); };
    if ($('#addjob', main)) { $('#jrole', main).oninput = check; $('#addjob', main).onclick = () => { if (!typed()) return $('#jrole', main).focus(); addJob(); draw(); }; }
    if ($('#nojob', main)) $('#nojob', main).onclick = () => { S.noCv = true; i += 1; draw(); };
    if ($('#read', main)) $('#read', main).onclick = () => understand($('#paste', main).value);
    if ($('#tell', main)) $('#tell', main).onclick = () => understand($('#story', main).value);
  };
  const photo = async (f) => { try { S.photo = await shrink(f); draw(); } catch { $('#drop small', main).textContent = 'We couldn’t open that one. Try a JPG or a PNG.'; } };
  const say = (t) => { const r = $('#reading', main); if (r) r.textContent = t; };
  const cv = async (f) => { say('Opening it…'); try { const text = await ai.textOf(f); if (text.trim().length < 40) throw 0; await understand(text); } catch { say('We couldn’t read that file. Try pasting the text instead.'); } };
  const understand = async (text) => {
    if (text.trim().length < 15) return say('Give us a sentence or two.');
    say('Reading it properly. Give it a few seconds…');
    const got = await ai.readCv(text);
    if (!got) { S.noCv = true; S.jobs = [{ role: S.title || 'Your work so far', org: '', when: '', did: text.trim().slice(0, 400) }]; S.strengths = []; } else Object.assign(S, got);
    S.sampleCv = false; draw();
  };
  draw();
}
