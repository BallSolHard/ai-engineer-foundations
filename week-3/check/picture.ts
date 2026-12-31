// Turns a drawing into a picture. "npm run design" and "npm run draw" both use it.

import type { Drawing, Piece } from "./drawings.ts";

export const safe = (text: unknown) => String(text ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const colors: Record<string, string> = {
  CloudFront: "#8c4fff", "Route 53": "#8c4fff", WAF: "#dd344c", "Load balancer": "#8c4fff", "NAT gateway": "#8c4fff",
  Container: "#ed7100", EC2: "#ed7100", Lambda: "#ed7100", RDS: "#c925d1", Aurora: "#c925d1", DynamoDB: "#c925d1", ElastiCache: "#c925d1",
  S3: "#7aa116", SQS: "#e7157b", SNS: "#e7157b", EventBridge: "#e7157b", CloudWatch: "#e7157b", OpenSearch: "#8c4fff", Bedrock: "#01a88d",
};

type Box = { x: number; y: number; w: number; h: number; zone?: string };
const W = 140, H = 54;

// dark is a zone with no power. Its pieces go gray, and the arrows go to the ones that are left.
export function picture(d: Drawing, dark = ""): string {
  const at: Record<string, Box[]> = {};
  const put = (name: string, x: number, y: number, zone = "") => (at[name] ??= []).push({ x, y, w: W, h: H, zone });
  const inPlace = (place: string) => Object.keys(d.pieces).filter((n) => d.pieces[n].in === place);

  Object.keys(d.pieces).filter((n) => d.pieces[n].is === "Person").forEach((n, i) => put(n, 14, 250 + i * 80));
  inPlace("edge").forEach((n, i) => put(n, 14, 90 + i * 70));

  const zones = [...new Set(["a", "b", ...Object.values(d.pieces).flatMap((p) => p.zones ?? [])])].filter((z) => "abc".includes(z)).sort();
  const layers = [["public", "Public subnets"], ["app", "Private app subnets"], ["data", "Private data subnets"]];
  const tall = layers.map(([layer]) => Math.max(1, ...zones.map((z) => inPlace(layer).filter((n) => d.pieces[n].zones?.includes(z)).length)) * (H + 14) + 34);
  const vpc = { x: 190, y: 78, w: zones.length * 172 + 20 };
  let y = vpc.y + 50, shapes = "";
  layers.forEach(([layer, label], row) => {
    shapes += `<rect x="${vpc.x + 10}" y="${y}" width="${vpc.w - 20}" height="${tall[row]}" class="layer ${layer}"/><text x="${vpc.x + 18}" y="${y + 17}" class="small">${label}</text>`;
    zones.forEach((z, column) => inPlace(layer).filter((n) => d.pieces[n].zones?.includes(z)).forEach((n, i) => put(n, vpc.x + 26 + column * 172, y + 26 + i * (H + 14), z)));
    y += tall[row] + 10;
  });
  const vpcBottom = y;
  const region = inPlace("region"), rx = vpc.x + vpc.w + 24;
  // Pieces in the Region go from left to right, in the order that the arrows reach them.
  const column: Record<string, number> = {};
  const inRegion = (n: string) => region.includes(n);
  for (const n of region) if (!d.arrows.some((a) => a.to === n && inRegion(a.from))) column[n] = 0;
  for (let step = 0; step < region.length; step++) for (const a of d.arrows) if (inRegion(a.from) && inRegion(a.to) && column[a.from] !== undefined) column[a.to] ??= Math.min(2, column[a.from] + 1);
  const filled = [0, 0, 0];
  region.forEach((n) => put(n, rx + (column[n] ?? 0) * (W + 34), 128 + filled[column[n] ?? 0]++ * (H + 30)));
  const bottom = Math.max(vpcBottom, 128 + Math.max(...filled) * (H + 30), 330) + 14;
  const right = rx + 3 * (W + 34);

  shapes = `<rect x="176" y="30" width="${right - 176}" height="${bottom - 30}" class="region"/><text x="188" y="50" class="label">The Region</text>
    <rect x="${vpc.x}" y="${vpc.y - 14}" width="${vpc.w}" height="${vpcBottom - vpc.y + 18}" class="vpc"/><text x="${vpc.x + 10}" y="${vpc.y + 4}" class="label">Our network</text>
    ${zones.map((z, i) => `<text x="${vpc.x + 96 + i * 172}" y="${vpc.y + 38}" class="small" text-anchor="middle">Zone ${z}</text><rect x="${vpc.x + 20 + i * 172}" y="${vpc.y + 24}" width="152" height="${vpcBottom - vpc.y - 26}" class="zone"/>`).join("")}
    <text x="${rx}" y="112" class="label">In the Region, outside our network</text><text x="14" y="78" class="label">The edge</text>` + shapes;

  // An arrow goes between the two closest copies.
  const middle = (b: Box) => [b.x + b.w / 2, b.y + b.h / 2];
  let lines = "", steps = "";
  d.arrows.forEach((arrow, i) => {
    const up = (name: string) => (at[name] ?? []).filter((box) => !dark || box.zone !== dark);
    const pairs = up(arrow.from).flatMap((a) => up(arrow.to).map((b) => ({ a, b, far: Math.hypot(middle(a)[0] - middle(b)[0], middle(a)[1] - middle(b)[1]) })));
    const best = pairs.sort((p, q) => p.far - q.far)[0];
    if (!best) return;
    // Two pieces in one column, with something in between? Go around it.
    const around = Math.abs(best.a.x - best.b.x) < 5 && best.far > H + 60;
    const [x1, y1] = around ? [best.a.x + W + 2, middle(best.a)[1]] : edgeOf(best.a, middle(best.b));
    const [x2, y2] = around ? [best.b.x + W + 4, middle(best.b)[1]] : edgeOf(best.b, middle(best.a));
    const bend = Math.min(40, best.far / 8), dx = (y2 - y1) / best.far, dy = (x1 - x2) / best.far;
    const cx = around ? x1 + 40 : (x1 + x2) / 2 + dx * bend, cy = (y1 + y2) / 2 + (around ? 0 : dy * bend);
    const mx = (x1 + 2 * cx + x2) / 4, my = (y1 + 2 * cy + y2) / 4;
    lines += `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" class="arrow" marker-end="url(#head)"/>`;
    steps += `<circle cx="${mx}" cy="${my}" r="10" class="step"/><text x="${mx}" y="${my + 4}" class="stepText">${i + 1}</text>`;
  });

  const boxes = Object.entries(at).flatMap(([name, copies]) => copies.map((b) => {
    const piece: Piece = d.pieces[name], color = colors[piece.is] ?? "#888";
    const under = piece.is === "Person" ? "" : piece.region ? `${piece.is} · ${piece.region}` : piece.is === name ? "" : piece.is;
    return `<g${dark && b.zone === dark ? ' opacity=".15"' : ""}><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="6" fill="#111" stroke="${color}" stroke-width="2"/><rect x="${b.x}" y="${b.y}" width="6" height="${b.h}" fill="${color}"/>
      <text x="${b.x + 16}" y="${b.y + (under ? 24 : 32)}" class="name">${safe(name)}</text>${under ? `<text x="${b.x + 16}" y="${b.y + 41}" class="small">${safe(under)}</text>` : ""}</g>`;
  })).join("");

  const lost = Object.keys(d.pieces).filter((n) => !at[n]);
  return `<svg viewBox="0 0 ${right + 14} ${bottom + 12}" role="img" aria-label="${safe(d.title)}"><defs><marker id="head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#d8b25c"/></marker></defs>${shapes}${lines}${boxes}${steps}</svg>
    ${lost.length ? `<p class="bad">These have no place yet, so they aren't in the picture: ${safe(lost.join(", "))}. Check "in" and "zones".</p>` : ""}
    <ol>${d.arrows.map((a) => `<li><b>${safe(a.from)}</b> to <b>${safe(a.to)}</b>${a.carries ? `: ${safe(a.carries)}` : ""}${a.megabytes ? ` <i>(${safe(a.megabytes)} MB)</i>` : ""}${d.pieces[a.from] && d.pieces[a.to] ? "" : ` <span class="bad">No piece has that name</span>`}</li>`).join("")}</ol>
    ${Object.entries(d.pieces).filter(([, p]) => p.is === "SQS" && p.failedMessagesGoTo).map(([n, p]) => `<p>If a message keeps failing in <b>${safe(n)}</b>, it goes to <b>${safe(p.failedMessagesGoTo)}</b>.</p>`).join("")}`;
}

// Where a line from the middle of a box to a point crosses the box's edge.
function edgeOf(b: Box, [px, py]: number[]): [number, number] {
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2, dx = px - cx, dy = py - cy;
  const scale = Math.min(dx ? (b.w / 2 + 3) / Math.abs(dx) : Infinity, dy ? (b.h / 2 + 3) / Math.abs(dy) : Infinity);
  return [cx + dx * scale, cy + dy * scale];
}

export const pictureStyle = `svg{width:100%;max-width:1240px;display:block}
    .region{fill:none;stroke:#0aa;stroke-dasharray:6 4}.vpc{fill:#0b0716;stroke:#8c4fff}.zone{fill:none;stroke:#0aa;stroke-dasharray:3 4;opacity:.7}.layer{fill:#ffffff08;stroke:none}.layer.public{fill:#7aa11622}
    text{fill:#eee;font:13px system-ui,sans-serif}.label{font-weight:600;fill:#bbb}.small{font-size:11px;fill:#aaa}.name{font-weight:600}.arrow{fill:none;stroke:#d8b25c;stroke-width:1.8}.step{fill:#d8b25c}.stepText{fill:#000;font-size:11px;font-weight:700;text-anchor:middle}`;
