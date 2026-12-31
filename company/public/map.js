// How Phoenix works, drawn like the slides: black, white and one gold path, with the official AWS icons.
// Press a part to read about it, or follow one question all the way through.
import { $, all, esc, icon } from './ui.js';
import { path } from './icons.js';
import { maps } from './map-data.js';
const curl = (s) => s.replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/'/g, '’');

// Where everything sits. n: the parts, f: the frames around them, w: the arrows.
const draw = {
  laptop: { h: 800,
    f: [[40, 262, 250, 300, 'In the browser'], [340, 40, 1220, 720, 'On your laptop']],
    n: { page: ['app-window', 165, 400], server: ['server', 480, 400], agent: ['repeat', 770, 400], model: ['cpu', 770, 160, 1], tools: ['wrench', 1060, 400], rules: ['scale', 1370, 160], sessions: ['list', 1370, 400], database: ['database', 1370, 640] },
    w: { 'page-server': 'M228 400H416', 'server-agent': 'M544 400H706', 'agent-model': 'M770 340V218<', 'agent-tools': 'M834 400H996', 'tools-rules': 'M1124 400H1230V160H1306', 'tools-sessions': 'M1124 400H1306', 'sessions-database': 'M1370 516V580' } },
  one: { h: 740,
    f: [[330, 40, 1230, 660, 'N. Virginia', '#00A4A6', '2 9', 'Region'], [420, 110, 1090, 540, 'Your network: a VPC', '#A77DFF', '', 'VirtualprivatecloudVPC'], [650, 190, 820, 400, 'Public subnet', '#8FBF1F', '', 'Publicsubnet', 'rgba(143,191,31,.08)'], [780, 270, 330, 260, 'Security group', '#FF5A6E', '12 9']],
    n: { phone: ['smartphone', 140, 400], gate: ['aws:AmazonVPCInternetGateway', 420, 400], guard: ['shield', 780, 400], server: ['aws:AmazonEC2', 980, 400], disk: ['aws:AmazonElasticBlockStore', 1310, 400] },
    w: { 'phone-gate': 'M204 400H356', 'gate-guard': 'M484 400H716', 'guard-server': 'M844 400H916', 'server-disk': 'M1044 400H1246' } },
  live: { h: 880,
    f: [[330, 40, 1230, 800, 'N. Virginia', '#00A4A6', '2 9', 'Region'], [390, 110, 790, 520, 'Your network: a VPC', '#A77DFF', '', 'VirtualprivatecloudVPC'], [680, 160, 460, 205, 'Zone A', '#19B5B7', '12 9'], [680, 395, 460, 205, 'Zone B', '#19B5B7', '12 9'], [706, 212, 408, 134, '', '#8FBF1F', '', 'Publicsubnet', 'rgba(143,191,31,.08)'], [706, 447, 408, 134, '', '#8FBF1F', '', 'Publicsubnet', 'rgba(143,191,31,.08)']],
    n: { phone: ['smartphone', 140, 380], gate: ['aws:AmazonVPCInternetGateway', 390, 380], balancer: ['aws:ElasticLoadBalancing', 570, 380], one: ['aws:AWSFargate', 800, 279, 1], two: ['aws:AWSFargate', 800, 514, 1], table: ['aws:AmazonDynamoDB', 1390, 262], logs: ['aws:AmazonCloudWatch', 1390, 530], pipeline: ['git-branch', 140, 735], registry: ['aws:AmazonElasticContainerRegistry', 800, 735, 1] },
    w: { 'phone-gate': 'M204 380H326', 'gate-balancer': 'M454 380H506', 'balancer-one': 'M634 362H664V279H736', 'balancer-two': 'M634 398H664V514H736', 'one-table': 'M1118 262H1326', 'two-table': 'M1118 484H1240V290H1326', 'two-logs': 'M1118 530H1326', 'pipeline-registry': 'M204 735H736', 'registry-two': 'M800 676V588' } },
};
let stage = 'laptop', chosen = 'agent', step = -1;
const W = '#F5F5F5', G = '#D8B25C';

function scene() {
  const d = draw[stage], m = maps[stage], S = 88;
  const frame = ([x, y, w, h, name, c = 'rgba(245,245,245,.32)', dash = '', badge = '', fill = 'none']) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${c}" stroke-width="2.5" ${dash ? `stroke-dasharray="${dash}" stroke-linecap="round"` : ''}/>${badge ? `<image href="aws/${badge}.svg" x="${x}" y="${y}" width="34" height="34"/>` : ''}${name ? `<text x="${x + (badge ? 46 : 18)}" y="${y + (badge ? 25 : 32)}" fill="${c.startsWith('#') ? c : 'rgba(245,245,245,.62)'}" font-size="20" font-weight="500">${esc(name)}</text>` : ''}`;
  const wire = ([k, p]) => `<path class="wire" data-key="${k}" d="${p.replace('<', '')}" marker-end="url(#ah)" ${p.endsWith('<') ? 'marker-start="url(#ah)"' : ''}/>`;
  const node = ([k, [ic, x, y, side]]) => { const p = m.parts[k], a = ic.startsWith('aws:'), res = /InternetGateway/.test(ic);
    return `<g class="node ${a ? 'aws' : ''}" role="button" tabindex="0" data-key="${k}" aria-label="${esc(p.title)}"><rect class="hit" x="${side ? x - 52 : x - 100}" y="${y - 54}" width="${side ? 310 : 200}" height="${side ? 108 : 176}" fill="transparent"/>${a ? `${res ? `<circle cx="${x}" cy="${y}" r="50" fill="#000"/>` : ''}<image href="aws/${ic.slice(4)}.svg" x="${x - S / 2}" y="${y - S / 2}" width="${S}" height="${S}"/>` : `<rect x="${x - 50}" y="${y - 50}" width="100" height="100" fill="#000"/><g class="ln" transform="translate(${x - 42} ${y - 42}) scale(3.5)" fill="none" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">${path(ic)}</g>`}<rect class="lit" x="${x - S / 2 - 8}" y="${y - S / 2 - 8}" width="${S + 16}" height="${S + 16}" rx="${res ? 60 : 5}" fill="none"/>
      <text x="${side ? x + 64 : x}" y="${side ? y - 2 : y + 80}" text-anchor="${side ? 'start' : 'middle'}" class="nm">${esc(p.title)}</text><text x="${side ? x + 64 : x}" y="${side ? y + 28 : y + 109}" text-anchor="${side ? 'start' : 'middle'}" class="sb">${esc(p.sub)}</text></g>`; };
  return `<svg viewBox="0 0 1600 ${d.h}" role="group" aria-label="Phoenix’s parts, and how they’re connected"><defs><pattern id="dots" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="17" cy="17" r="1.3" fill="rgba(245,245,245,.13)"/></pattern>${[['ah', '#989898'], ['ahg', G]].map(([id, c]) => `<marker id="${id}" viewBox="0 0 14 14" refX="11" refY="7" markerWidth="14" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M2 1L11 7L2 13" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></marker>`).join('')}</defs><rect width="1600" height="${d.h}" fill="url(#dots)"/>${d.f.map(frame).join('')}${Object.entries(d.w).map(wire).join('')}${Object.entries(d.n).map(node).join('')}</svg>`;
}

export function drawMap(box) {
  const m = maps[stage];
  box.innerHTML = `<style>
    .dia{background:#000;border-radius:18px;overflow-x:auto;color:${W}}.dia svg{display:block;width:100%;min-width:880px;height:auto;font-family:Geist,sans-serif}
    .wire{fill:none;stroke:rgba(245,245,245,.62);stroke-width:3.2;stroke-linejoin:round;transition:stroke .25s,opacity .25s}.node{cursor:pointer;outline:0;transition:opacity .25s}.ln{stroke:${W};transition:stroke .25s}.nm,.sb{paint-order:stroke;stroke:#000;stroke-width:9px;stroke-linejoin:round}.nm{fill:${W};font-size:27px;font-weight:600;letter-spacing:-.4px}.sb{fill:rgba(245,245,245,.62);font-size:20.5px}.lit{stroke:none;stroke-width:3.5}
    .node.on .ln{stroke:${G}}.node.aws.on .lit,.node:focus-visible .lit{stroke:${G}}.wire.on{stroke:${G};stroke-width:4}.dim .node:not(.on){opacity:.3}.dim .wire:not(.on){opacity:.4}.node:not(.on):hover .nm{fill:${G}}
    .tell{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:20px 48px;align-items:start;padding-top:26px;min-height:190px}.tell h2{font-size:20px;margin-bottom:4px}.tell p{max-width:70ch}.tell .step{font-size:20px;line-height:1.45;letter-spacing:-.015em;font-weight:500}.tell dl{display:grid;gap:4px;margin-top:12px;color:var(--soft)}.tell dt,.tell dd{display:inline}.tell dt{color:var(--ink);font-weight:500}
    @media(max-width:760px){.tell{grid-template-columns:1fr}.dia{margin-inline:-18px;border-radius:0}}
  </style><div class="page"><div class="head" style="margin-bottom:14px"><div><h1>Architecture</h1><p class="lead">${esc(curl(m.says))}</p></div></div>
  <div class="tabs" role="group" aria-label="Choose a diagram">${Object.entries(maps).map(([k, x]) => `<button aria-pressed="${k === stage}" data-s="${k}">${esc(x.name)}</button>`).join('')}</div>
  <div class="dia" tabindex="0" aria-label="The diagram. Scroll sideways on a phone">${scene()}</div>
  <div class="tell"><div id="part" aria-live="polite"></div><div class="acts"><button class="btn w" id="mback" aria-label="Back">${icon('chevron-left', 17)}</button><button class="btn" id="mnext"></button></div></div></div>`;
  const light = () => {
    const on = step < 0 ? [chosen] : m.steps[step].on;
    $('.dia svg', box).classList.toggle('dim', step >= 0);
    for (const e of all('[data-key]', box)) { const lit = on.includes(e.dataset.key); e.classList.toggle('on', lit); for (const end of ['marker-start', 'marker-end']) if (e.hasAttribute(end)) e.setAttribute(end, lit ? 'url(#ahg)' : 'url(#ah)'); }
    const p = m.parts[chosen];
    $('#part', box).innerHTML = step < 0 ? `<h2>${esc(p.title)}</h2><p class="soft">${esc(curl(p.text))}</p><dl><div><dt>Where it is. </dt><dd>${esc(curl(p.where))}.</dd></div><div><dt>When it breaks, </dt><dd>${esc(curl(p.breaks))}.</dd></div></dl>` : `<p class="soft small" style="margin-bottom:4px">${step + 1} of ${m.steps.length}</p><p class="step">${esc(curl(m.steps[step].text))}</p>`;
    $('#mback', box).hidden = step < 0;
    $('#mnext', box).textContent = step < 0 ? m.walk : step === m.steps.length - 1 ? 'Finish' : 'Next';
  };
  for (const b of all('[data-s]', box)) b.onclick = () => { stage = b.dataset.s; chosen = stage === 'laptop' ? 'agent' : Object.keys(maps[stage].parts)[1]; step = -1; drawMap(box); };
  for (const n of all('.node', box)) { const pick = () => { chosen = n.dataset.key; step = -1; light(); }; n.onclick = pick; n.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } }; }
  $('#mnext', box).onclick = () => { step = step === m.steps.length - 1 ? -1 : step + 1; light(); };
  $('#mback', box).onclick = () => { step -= 1; light(); };
  light();
}
