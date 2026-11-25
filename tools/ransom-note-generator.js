// Ransom Note typeface generator: draws each character as a scrap cut from a magazine.
// Every image shares one canvas size and one baseline, so the app's "Keep original image sizes" mode keeps
// each scrap's own size, height and tilt.
window.RN = (() => {
const W = 560, H = 440, BASE = 300, CAP = 130;
let seed = 1;
const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = (a, b) => a + (b - a) * rnd();
const pick = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wpick = a => { let s = a.reduce((t, x) => t + x.w, 0) * rnd(); for (const x of a) { s -= x.w; if (s <= 0) return x; } return a[a.length - 1]; };

// [family, weight, italic, flags]  caps = capitals only, sym = has good symbols, wide = very wide
const FONTS = [
  ['Impact', 400, 0, 'sym'], ['Arial Black', 900, 0, 'sym'], ['Times New Roman', 700, 0, 'sym'], ['Times New Roman', 400, 1, 'sym'],
  ['Georgia', 700, 0, 'sym'], ['Georgia', 400, 1, ''], ['Bodoni MT Black', 400, 0, 'sym'], ['Bodoni MT', 700, 1, ''],
  ['Bodoni MT Poster Compressed', 400, 0, ''], ['Cooper Black', 400, 0, 'sym'], ['Rockwell Extra Bold', 400, 0, 'sym'], ['Rockwell', 400, 0, 'sym'],
  ['Franklin Gothic Heavy', 400, 0, 'sym'], ['Franklin Gothic Demi Cond', 400, 0, ''], ['Haettenschweiler', 400, 0, ''], ['Britannic Bold', 400, 0, ''],
  ['Bernard MT Condensed', 400, 0, ''], ['Elephant', 400, 0, ''], ['Broadway', 400, 0, ''], ['Gill Sans Ultra Bold', 400, 0, ''],
  ['Century Gothic', 700, 0, 'sym'], ['Eras Bold ITC', 400, 0, ''], ['Tw Cen MT Condensed Extra Bold', 400, 0, ''], ['Berlin Sans FB Demi', 700, 0, ''],
  ['Baskerville Old Face', 400, 0, ''], ['Bookman Old Style', 700, 0, 'sym'], ['Century Schoolbook', 700, 0, 'sym'], ['Modern No. 20', 400, 0, ''],
  ['Garamond', 700, 1, ''], ['Palatino Linotype', 700, 0, 'sym'], ['Goudy Old Style', 700, 0, ''], ['Californian FB', 700, 0, ''],
  ['Arial', 700, 0, 'sym'], ['Verdana', 700, 0, 'sym'], ['Trebuchet MS', 700, 1, 'sym'], ['Gill Sans MT', 700, 0, 'sym'], ['Segoe UI Black', 900, 0, 'sym'],
  ['Courier New', 700, 0, 'sym'], ['Lucida Sans Typewriter', 400, 0, 'sym'], ['Playbill', 400, 0, ''], ['Poor Richard', 400, 0, ''],
  ['Stencil', 400, 0, 'caps'], ['Algerian', 400, 0, 'caps'], ['Showcard Gothic', 400, 0, 'caps'], ['Copperplate Gothic Bold', 400, 0, 'caps'],
  ['Castellar', 400, 0, 'caps'], ['Wide Latin', 400, 0, 'wide'], ['Bauhaus 93', 400, 0, ''], ['Rockwell Condensed', 700, 0, '']
];
const SCHEMES = [
  { w: 5, tex: 'paper', bg: ['#f4f1e8', '#efe9da', '#fbfaf6', '#ece6d3'], ink: ['#111111', '#1a1a1a', '#c8102e', '#1b2a6b'] },
  { w: 3, tex: 'gloss', bg: ['#ffffff', '#f8f8f6'], ink: ['#000000', '#d4145a', '#0057b8'] },
  { w: 2, tex: 'halftone', bg: ['#111111', '#1c1c1c', '#2a2a2a'], ink: ['#ffffff', '#ffd400', '#ff3b3b'] },
  { w: 2, tex: 'halftone', bg: ['#d7192a', '#c8102e', '#e03a3e'], ink: ['#ffffff', '#111111'] },
  { w: 2, tex: 'halftone', bg: ['#ffd400', '#f7e04b', '#fbc531'], ink: ['#111111', '#c8102e'] },
  { w: 1.5, tex: 'halftone', bg: ['#1f4fa8', '#0b5cad', '#273c75'], ink: ['#ffffff', '#ffd400'] },
  { w: 1.2, tex: 'halftone', bg: ['#e84393', '#ff5fa2'], ink: ['#ffffff', '#111111'] },
  { w: 0.8, tex: 'halftone', bg: ['#2e8b57', '#20a36a'], ink: ['#ffffff', '#111111'] },
  { w: 0.8, tex: 'halftone', bg: ['#ff7f2a', '#f39c12'], ink: ['#111111', '#ffffff'] },
  { w: 1.2, tex: 'paper', bg: ['#bfe3d0', '#cfc3ea', '#bde0f6', '#f6d6c8'], ink: ['#111111', '#2d3436', '#6c1b1b'] },
  { w: 0.6, tex: 'paper', bg: ['#c9a46b', '#b8915a'], ink: ['#111111', '#ffffff'] },
  { w: 1.5, tex: 'gradient', grad: [['#0f2027', '#2c5364'], ['#ee9ca7', '#ffdde1'], ['#f7971e', '#ffd200'], ['#8e2de2', '#4a00e0'], ['#56ab2f', '#a8e063'], ['#141e30', '#243b55']] }
];
const lum = hex => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
const fontStr = (f, size) => `${f[2] ? 'italic ' : ''}${f[1]} ${size.toFixed(1)}px "${f[0]}"`;
const mc = document.createElement('canvas').getContext('2d');
const capRatio = f => { mc.font = fontStr(f, 100); return mc.measureText('H').actualBoundingBoxAscent / 100; };
const ink = (s, f, size) => { mc.font = fontStr(f, size); const m = mc.measureText(s);
  return { x0: -m.actualBoundingBoxLeft, x1: m.actualBoundingBoxRight, y0: -m.actualBoundingBoxAscent, y1: m.actualBoundingBoxDescent }; };

function paint(sc) {   // choose paper and ink for one scrap
  if (sc.tex === 'gradient') { const g = pick(sc.grad); const dark = (lum(g[0]) + lum(g[1])) / 2 < 0.55;
    return { tex: 'gradient', grad: g, ink: dark ? pick(['#ffffff', '#ffd400']) : '#111111', dark }; }
  const bg = pick(sc.bg); return { tex: sc.tex, bg, ink: pick(sc.ink), dark: lum(bg) < 0.45 };
}
function polygon(x0, y0, x1, y1, j) {   // a scissor-cut outline: jittered corners, a few small kinks on each edge
  const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => [x + R(-j, j), y + R(-j, j)]), pts = [];
  for (let i = 0; i < 4; i++) {
    const a = c[i], b = c[(i + 1) % 4], n = Math.floor(R(0, 2.6)), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    pts.push(a);
    const ts = Array.from({ length: n }, () => R(0.15, 0.85)).sort();
    for (const t of ts) { const o = R(-j, j) * 0.7; pts.push([a[0] + dx * t - dy / L * o, a[1] + dy * t + dx / L * o]); }
  }
  return pts;
}
const tracePath = (x, pts) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); };
const FILLER = 'the and of to in that it was for on are with as his they at be this from have or by one had not but what all were when we there can an your which their said if do will each about how up out them then she many some so these would other into has more her two like him see time could no make than first been its who now people my made over did down only way find use may water long little very after words called just where most know';

function draw(s, f, P, size, rot, jy, opt) {
  const t = ink(s, f, size), capH = capRatio(f) * size, p = Math.max(5, size * 0.07);
  let y0 = t.y0, y1 = t.y1;
  if (opt.headroom) y0 = Math.min(y0, -capH * R(0.9, 1.02));
  if (opt.footroom) y1 = Math.max(y1, size * R(0.18, 0.24));
  const bx0 = t.x0 - p * R(0.5, 1.7), bx1 = t.x1 + p * R(0.5, 1.7), by0 = y0 - p * R(0.5, 1.6), by1 = y1 + p * R(0.5, 1.6);
  const cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2, cs = Math.cos(rot), sn = Math.sin(rot);
  const ox = W / 2, oy = BASE + jy;   // text origin is placed so the scrap is centred horizontally, baseline near BASE
  for (const [x, y] of [[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]]) {   // must fit the canvas once rotated
    const rx = ox + (x - cx) * cs - (y - cy) * sn, ry = oy + cy + (x - cx) * sn + (y - cy) * cs;
    if (rx < 10 || rx > W - 10 || ry < 10 || ry > H - 10) return null;
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.translate(ox, oy + cy); x.rotate(rot); x.translate(-cx, -cy);
  const pts = polygon(bx0, by0, bx1, by1, Math.max(2, size * 0.018));
  // paper, with a soft shadow under it
  x.save();
  x.shadowColor = 'rgba(0,0,0,0.30)'; x.shadowBlur = 4; x.shadowOffsetX = 1.5; x.shadowOffsetY = 2.5;
  tracePath(x, pts);
  if (P.tex === 'gradient') { const g = x.createLinearGradient(bx0, by0 + R(-20, 20), bx1, by1 + R(-20, 20)); g.addColorStop(0, P.grad[0]); g.addColorStop(1, P.grad[1]); x.fillStyle = g; }
  else x.fillStyle = P.bg;
  x.fill(); x.restore();
  x.save(); tracePath(x, pts); x.clip();
  const bw = bx1 - bx0, bh = by1 - by0;
  if (P.tex === 'paper') {   // newsprint flecks and an uneven tone
    for (let i = 0, n = bw * bh / 260; i < n; i++) { x.fillStyle = `rgba(${P.dark ? '255,255,255' : '60,50,30'},${R(0.04, 0.12).toFixed(3)})`; x.fillRect(R(bx0, bx1), R(by0, by1), R(0.8, 2), R(0.8, 2)); }
    const g = x.createLinearGradient(bx0, by0, bx1, by1); g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(90,70,40,0.08)'); x.fillStyle = g; x.fillRect(bx0, by0, bw, bh);
  }
  if (P.tex === 'gloss') { const g = x.createLinearGradient(bx0, by0, bx1, by1); g.addColorStop(0, 'rgba(0,0,0,0.03)'); g.addColorStop(R(0.3, 0.6), 'rgba(255,255,255,0.0)'); g.addColorStop(1, 'rgba(0,0,0,0.07)'); x.fillStyle = g; x.fillRect(bx0, by0, bw, bh); }
  if (P.tex === 'halftone' || P.tex === 'gradient') {   // printed dot screen
    const pc = document.createElement('canvas'); pc.width = pc.height = 6; const px = pc.getContext('2d');
    px.fillStyle = P.dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.12)'; px.beginPath(); px.arc(3, 3, R(1, 1.6), 0, 7); px.fill();
    const pat = x.createPattern(pc, 'repeat'); pat.setTransform(new DOMMatrix().rotateSelf(R(10, 45))); x.fillStyle = pat; x.fillRect(bx0, by0, bw, bh);
  }
  if (opt.filler) {   // a sliver of the article's body text caught at the edge
    const fs = Math.max(7, size * R(0.07, 0.1)); x.font = `${fs}px "${pick(['Times New Roman', 'Georgia', 'Arial', 'Garamond'])}"`;
    x.fillStyle = P.dark ? 'rgba(255,255,255,0.45)' : 'rgba(20,20,20,0.5)';
    const words = FILLER.split(' '), top = rnd() < 0.5, line = () => Array.from({ length: 12 }, () => pick(words)).join(' ');
    if (top) x.fillText(line(), bx0 - R(0, 30), by0 + fs * 0.45); else x.fillText(line(), bx0 - R(0, 30), by1 + fs * 0.55);
  }
  x.font = fontStr(f, size);
  if (opt.neighbor) {   // edge of the letter next to it in the magazine
    const nb = pick([...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPRSTUVWXYZ']), m = x.measureText(nb);
    x.fillStyle = P.ink;
    if (rnd() < 0.5) x.fillText(nb, bx1 - R(2, Math.max(3, p * 0.8)) + m.actualBoundingBoxLeft, 0);
    else x.fillText(nb, bx0 + R(2, Math.max(3, p * 0.8)) - m.actualBoundingBoxRight, 0);
  }
  const fx = opt.effect;
  if (fx === 'shadow') { x.fillStyle = P.dark ? 'rgba(0,0,0,0.6)' : pick(['#c8102e', '#ffd400', '#0057b8', '#999999']); x.fillText(s, size * 0.035, size * 0.035); }
  if (fx === 'misreg') { x.globalAlpha = 0.55; x.fillStyle = '#00a0e0'; x.fillText(s, -size * 0.012, size * 0.008); x.fillStyle = '#e0007a'; x.fillText(s, size * 0.012, -size * 0.006); x.globalAlpha = 1; }
  x.fillStyle = P.ink; x.fillText(s, 0, 0);
  if (fx === 'outline') { x.lineWidth = Math.max(1.5, size * 0.02); x.strokeStyle = P.dark ? '#111111' : '#ffffff'; x.strokeText(s, 0, 0); }
  x.restore();
  // a light cut edge where the paper fibre shows
  tracePath(x, pts); x.lineWidth = 1.4; x.strokeStyle = P.dark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.10)'; x.stroke();
  return c;
}
function scrap(s, f, sc) {
  const P = paint(sc), lower = /^[a-z]+$/.test(s), small = /^[-.,:=+*]$/.test(s);
  const opt = {
    headroom: lower && rnd() < 0.3, footroom: rnd() < 0.15,
    filler: rnd() < 0.22, neighbor: s.length === 1 && rnd() < 0.22,
    effect: (r => r < 0.08 ? 'outline' : r < 0.18 ? 'shadow' : r < 0.24 ? 'misreg' : 'plain')(rnd())
  };
  const rot = R(-1, 1) * (small ? 14 : 8) * Math.PI / 180, jy = R(-0.05, 0.05) * CAP;
  let size = CAP * R(0.82, 1.22) / capRatio(f);
  for (let k = 0; k < 12; k++, size *= 0.9) { const c = draw(s, f, P, size, rot, jy, opt); if (c) return c; }
  throw new Error('scrap does not fit: ' + s);
}
const UP = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], LO = [...'abcdefghijklmnopqrstuvwxyz'], DG = [...'0123456789'];
const SYM = { '!': 'exclaim', '@': 'at', '#': 'hash', '$': 'dollar', '%': 'percent', '&': 'ampersand', '*': 'asterisk', '(': 'lparen', ')': 'rparen',
  '-': 'hyphen', '=': 'equals', '+': 'plus', ':': 'colon', ',': 'comma', '.': 'period', '/': 'slash' };
const LIGS = ['ll', 'th', 'er'];
async function scraps(seedVal = 20261123) {
  seed = seedVal;
  await Promise.all(FONTS.map(f => document.fonts.load(fontStr(f, 40)).catch(() => {})));
  const out = [];
  const add = (ch, label, n, ok) => {
    const fonts = shuffle(FONTS.filter(ok)), used = new Set();
    for (let v = 0; v < n; v++) {
      let sc; do sc = wpick(SCHEMES); while (used.has(sc) && used.size < 3); used.add(sc);
      out.push({ ch, alt: v ? v : null, label: label + (v ? `_alt${v}` : ''), canvas: scrap(ch, fonts[v], sc) });
    }
  };
  for (const c of UP) add(c, `${c}_upper`, 3, f => f[3] !== 'x');
  for (const c of LO) add(c, `${c}_lower`, 3, f => f[3] !== 'caps');
  for (const c of DG) add(c, c, 3, f => true);
  for (const c in SYM) add(c, SYM[c], 1, f => f[3] === 'sym');
  for (const l of LIGS) add(l, `lig_${l}_lower`, 2, f => f[3] !== 'caps' && f[3] !== 'wide');
  return out;
}
const toBlob = c => new Promise(r => c.toBlob(r, 'image/png'));
async function build(seedVal) {
  const list = await scraps(seedVal), entries = [];
  for (const e of list) entries.push({ ch: e.ch, alt: e.alt, blob: await toBlob(e.canvas), name: e.label + '.png', lsb: 0.012, rsb: 0.012 });
  const T = await hydrateTF({ id: uid(), name: 'Ransom Note', settings: { sizeMode: 'original' }, extras: [], entries });
  return T;
}
async function save(T) {
  const pkg = await packTypeface(T), body = JSON.stringify(pkg);
  const r = await fetch('http://localhost:8766/save?name=' + encodeURIComponent('Ransom Note.GLtypeface'), { method: 'POST', body });
  return { status: await r.text(), bytes: body.length, glyphs: pkg.glyphs.length };
}
function sheet(list, cols = 12, scale = 0.32) {   // contact sheet for checking the look
  const cw = W * scale, ch = H * scale, rows = Math.ceil(list.length / cols);
  const c = document.createElement('canvas'); c.width = cols * cw; c.height = rows * ch;
  const x = c.getContext('2d'); x.fillStyle = '#7a7f87'; x.fillRect(0, 0, c.width, c.height);
  list.forEach((e, i) => x.drawImage(e.canvas, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch));
  return c;
}
return { scraps, build, save, sheet, FONTS };
})();
