// Small pieces that every page uses.
import { icon } from './icons.js';
export { icon };
export const $ = (q, from = document) => from.querySelector(q);
export const all = (q, from = document) => [...from.querySelectorAll(q)];
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0] ?? '').join('').toUpperCase();
export const face = ({ name = '', photo = '' }, size = 40) => photo
  ? `<span class="face" style="--s:${size}px;background-image:url(${esc(photo)})" role="img" aria-label="${esc(name)}"></span>`
  : `<span class="face" style="--s:${size}px" aria-hidden="true">${esc(initials(name) || '?')}</span>`;

// The pictures come from the lesson's own slides. Each week has one sheet of them, eight across.
export const pics = await (await fetch('pics.json')).json();
export const tick = `<span class="tick">${icon('check', 14)}</span>`;
export const pic = (name, done = false, tag = 'span') => { const [w, x, y, rows] = pics[name].t; return `<${tag} class="pic" style="background-image:url(tiles-${w}.webp);background-size:800% ${rows * 100}%;background-position:${(x / 7) * 100}% ${rows > 1 ? (y / (rows - 1)) * 100 : 0}%">${done ? tick : ''}</${tag}>`; };

// Each project has one small picture: what's different when it's done, or the real AWS part that you build.
const aws = (f) => `<img src="aws/${f}.svg" alt="">`, i = (n) => icon(n, 24), swap = (a, b) => `<s>${a}</s><s style="font-size:.62em">→</s>${b}`, code = (t) => `<span class="mono">${t}</span>`;
const objects = {
  account: i('user-round'), offer: '<span>Dear you,</span>', interview: i('calendar'), warm: '<span>?</span>', aws1: aws('AWSIdentityandAccessManagement'), aws2: aws('AWSIdentityandAccessManagement'),
  setup: i('laptop'), setup2: i('git-branch'), brightway: '<q>Sorry we missed you.</q>', 'first-day': '<q>Hello, Ben.</q>', 101: swap('0', '3'), 118: '<span>1h 15m<small>this week</small></span>', 119: i('wrench'), 207: i('lock'), 214: `${icon('check', 24)}`, 215: i('flask-conical'),
  305: aws('AWSIdentityandAccessManagement'), 312: aws('AmazonVirtualPrivateCloud'), 313: aws('AmazonEC2'), 316: '<span>10,000<small>learners</small></span>', 320: '<span>$400<small>a month, at most</small></span>', 401: aws('AmazonSimpleStorageService'), 409: `<span class="red">${icon('circle-x', 24)}</span>`, 417: aws('AWSFargate'), 420: i('rotate-ccw'), 421: aws('AmazonCloudWatch'), 430: i('lightbulb'), 431: i('globe'),
  426: i('shield'), 501: swap('20s', '3s'), 505: '<span>24 GB</span>', 512: i('plug-zap'), 509: '<span>$<small>for each answer</small></span>', 510: '<span>8 / 10</span>', signoff: '<span>2:00<small>on your own</small></span>',
};
export const obj = (id, done = false, tag = 'span') => `<${tag} class="obj"><span>${objects[id] ?? i('square-check-big')}</span>${done ? tick : ''}</${tag}>`;

let clear;
export function toast(html) {
  $('.toast')?.remove(); clearTimeout(clear);
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.innerHTML = html; document.body.append(t);
  clear = setTimeout(() => t.remove(), 5200);
}
// A panel that slides in from the right. It gives you back a function that closes it.
export function sheet(title, body, wide = 0) {
  const back = document.activeElement, bg = document.createElement('div'), box = document.createElement('section');
  bg.className = 'sheetbg'; box.className = 'sheet'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title);
  if (wide) box.style.width = `min(${wide}px,100%)`;
  box.innerHTML = `<header><h2>${esc(title)}</h2><button class="x" aria-label="Close">${icon('x', 20)}</button></header>${body}`;
  const key = (e) => { if (e.key === 'Escape') shut(); };
  const shut = () => { bg.remove(); box.remove(); removeEventListener('keydown', key); back?.focus?.({ preventScroll: true }); };
  bg.onclick = shut; document.body.append(bg, box); $('.x', box).onclick = shut; addEventListener('keydown', key); $('.x', box).focus({ preventScroll: true });
  return { box, shut };
}
export const ring = (part, size = 26) => `<svg width="${size}" height="${size}" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="10.5" fill="none" stroke="#e3e3e7" stroke-width="3"/><circle cx="13" cy="13" r="10.5" fill="none" stroke="#0b0b0c" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(part * 66).toFixed(1)} 66" transform="rotate(-90 13 13)" ${part ? '' : 'opacity="0"'}/></svg>`;
// A photo from a phone can be 5 MB. This keeps a small square one.
export async function shrink(file, size = 480) {
  const img = await createImageBitmap(file), s = Math.min(img.width, img.height), c = document.createElement('canvas');
  c.width = size; c.height = size;
  c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) * .25, s, s, 0, 0, size, size);
  return c.toDataURL('image/jpeg', .84);
}
