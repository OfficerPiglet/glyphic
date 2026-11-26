// Ransom Note typeface generator: draws each character as a scrap cut from a magazine.
// Run it in the app page (served over http) with internet access: (0, eval)(source); await RN.make();
// It saves through a small local helper that writes builtin/ransom-note.js.
// After regenerating, raise v for 'builtin-ransom-note' in BUILTINS in glyphic.html.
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

// Open-licensed fonts only (SIL Open Font License or Apache 2.0, loaded from Google Fonts while generating).
// The typeface ships as pictures of letters, never as font files.
// [family, weight, italic, flags]  sym = has a full, good-looking set of symbols, wide = very wide.
// Fonts whose lowercase is drawn as capitals are found automatically and used for capitals only.
const FONTS = [
  ['Anton', 400, 0, 'sym'], ['Archivo Black', 400, 0, 'sym'], ['Alfa Slab One', 400, 0, 'sym'], ['Abril Fatface', 400, 0, 'sym'],
  ['Playfair Display', 900, 0, 'sym'], ['Playfair Display', 700, 1, 'sym'], ['Bodoni Moda', 800, 0, 'sym'], ['Bodoni Moda', 700, 1, ''],
  ['DM Serif Display', 400, 0, ''], ['DM Serif Display', 400, 1, ''], ['Ultra', 400, 0, ''], ['Bowlby One', 400, 0, ''],
  ['Shrikhand', 400, 0, ''], ['Titan One', 400, 0, ''], ['Chango', 400, 0, 'wide'], ['Righteous', 400, 0, ''],
  ['Bungee', 400, 0, ''], ['Black Ops One', 400, 0, ''], ['Bebas Neue', 400, 0, ''], ['Staatliches', 400, 0, ''],
  ['Rubik Mono One', 400, 0, 'wide'], ['Luckiest Guy', 400, 0, ''], ['Holtwood One SC', 400, 0, 'wide'], ['Oswald', 700, 0, 'sym'],
  ['Fjalla One', 400, 0, ''], ['Teko', 600, 0, ''], ['Big Shoulders Display', 900, 0, ''], ['Passion One', 700, 0, ''],
  ['Squada One', 400, 0, ''], ['Roboto Slab', 900, 0, 'sym'], ['Merriweather', 900, 0, 'sym'], ['Merriweather', 700, 1, ''],
  ['Libre Baskerville', 700, 0, 'sym'], ['Libre Baskerville', 400, 1, ''], ['EB Garamond', 700, 1, ''], ['Cormorant Garamond', 700, 0, ''],
  ['Lora', 700, 1, ''], ['Old Standard TT', 700, 0, ''], ['Bitter', 800, 0, 'sym'], ['Zilla Slab', 700, 0, 'sym'],
  ['Fraunces', 900, 0, ''], ['Bree Serif', 400, 0, ''], ['Patua One', 400, 0, ''], ['Bevan', 400, 0, ''],
  ['Rye', 400, 0, ''], ['Limelight', 400, 0, ''], ['Gravitas One', 400, 0, 'wide'], ['Courier Prime', 700, 0, 'sym'],
  ['Special Elite', 400, 0, ''], ['Space Mono', 700, 0, 'sym'], ['Montserrat', 900, 0, 'sym'], ['Poppins', 900, 0, 'sym'],
  ['Work Sans', 800, 1, ''], ['Rubik', 900, 0, 'sym'], ['Chivo', 900, 0, 'sym'], ['Libre Franklin', 900, 0, 'sym'],
  ['Barlow Condensed', 800, 1, ''], ['Racing Sans One', 400, 0, ''], ['Graduate', 400, 0, ''], ['Stardos Stencil', 700, 0, '']
];
let USE = FONTS;   // the fonts that actually loaded
async function loadFonts() {
  const fams = {};
  for (const [f, w, i] of FONTS) (fams[f] = fams[f] || new Set()).add(`${i},${w}`);
  await Promise.all(Object.entries(fams).map(([f, set]) => new Promise(res => {
    const t = [...set].sort(), plain = t.length === 1 && t[0] === '0,400';
    const spec = plain ? '' : ':ital,wght@' + t.join(';');
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${f.replace(/ /g, '+')}${spec}&display=block`;
    l.onload = l.onerror = res; document.head.append(l);
  })));
  await Promise.all(FONTS.map(f => document.fonts.load(fontStr(f, 40), 'AaBb12@&').catch(() => {})));
  const probe = 'AaBbGgQq0123@&%';
  USE = FONTS.filter(f => {   // keep only fonts that really loaded (their width differs from the fallback)
    const w = font => { mc.font = font; return mc.measureText(probe).width; };
    const st = `${f[2] ? 'italic ' : ''}${f[1]} 40px`;
    return w(`${st} "${f[0]}", monospace`) !== w(`${st} monospace`) || w(`${st} "${f[0]}", serif`) !== w(`${st} serif`);
  }).map(f => {   // lowercase drawn as capitals → capitals only
    mc.font = fontStr(f, 100);
    const xh = mc.measureText('x').actualBoundingBoxAscent, XH = mc.measureText('X').actualBoundingBoxAscent;
    return xh > XH * 0.88 ? [f[0], f[1], f[2], (f[3] ? f[3] + ' ' : '') + 'caps'] : f;
  });
  return { loaded: USE.length, of: FONTS.length, missing: FONTS.filter(f => !USE.some(u => u[0] === f[0] && u[1] === f[1] && u[2] === f[2])).map(f => f[0]),
    capsOnly: USE.filter(f => / ?caps$/.test(f[3])).map(f => f[0]) };
}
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
    const fs = Math.max(7, size * R(0.07, 0.1)); x.font = `${fs}px "${pick(['Libre Baskerville', 'Merriweather', 'Roboto Slab', 'Libre Franklin'])}", serif`;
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
const has = (f, flag) => (f[3] || '').split(' ').includes(flag);
async function scraps(seedVal = 20261123) {
  seed = seedVal;
  const out = [];
  const add = (ch, label, n, ok) => {
    const fonts = shuffle(USE.filter(ok)), used = new Set();
    for (let v = 0; v < n; v++) {
      let sc; do sc = wpick(SCHEMES); while (used.has(sc) && used.size < 3); used.add(sc);
      out.push({ ch, alt: v ? v : null, label: label + (v ? `_alt${v}` : ''), font: fonts[v], canvas: scrap(ch, fonts[v], sc) });
    }
  };
  // typewriter l and I have slab feet and read as the digit 1
  const clear = (ch, f) => !(/[lI]/.test(ch) && /^(Courier Prime|Space Mono|Special Elite)$/.test(f[0]));
  for (const c of UP) add(c, `${c}_upper`, 3, f => clear(c, f));
  for (const c of LO) add(c, `${c}_lower`, 3, f => !has(f, 'caps') && clear(c, f));
  for (const c of DG) add(c, c, 3, f => true);
  for (const c in SYM) add(c, SYM[c], 1, f => has(f, 'sym'));
  for (const l of LIGS) add(l, `lig_${l}_lower`, 2, f => !has(f, 'caps') && !has(f, 'wide') && clear(l, f));
  return out;
}
// Encoding a canvas with toBlob is throttled to about one per second in a hidden browser tab;
// toDataURL is synchronous, so both the generator and the app's import use it while building.
function fastToBlob() {
  const orig = HTMLCanvasElement.prototype.toBlob;
  HTMLCanvasElement.prototype.toBlob = function (cb, type, q) { const u = this.toDataURL(type, q); setTimeout(() => cb(dataURLBlob(u)), 0); };
  return () => { HTMLCanvasElement.prototype.toBlob = orig; };
}
function dataURLBlob(u) {
  const [head, b64] = u.split(','), type = head.match(/data:([^;]+)/)[1], bin = atob(b64), a = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return new Blob([a], { type });
}
async function toWebP(blob, quality = 0.9) {   // smaller files; keeps transparency
  const bmp = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
  c.getContext('2d').drawImage(bmp, 0, 0);
  const u = c.toDataURL('image/webp', quality);
  if (!u.startsWith('data:image/webp')) throw new Error('This browser cannot encode WebP');
  return dataURLBlob(u);
}
const toURL = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
// Build the typeface with the app's own importer (it trims and measures every scrap),
// convert the images to WebP, and save it as the app's built-in typeface.
const BUILTIN_ID = 'builtin-ransom-note';
async function make(seedVal) {
  const restore = fastToBlob(), log = {};
  try {
    log.fonts = await loadFonts();
    const list = await scraps(seedVal);
    log.fontsUsed = [...new Set(list.map(e => e.font[0]))].sort();
    const glyphs = list.map(e => ({ ch: e.ch, alt: e.alt, name: e.label + '.png', scale: 1, baseline: 0, lsb: 0.012, rsb: 0.012, optimized: false, data: e.canvas.toDataURL('image/png') }));
    const raw = { format: 'glyphic-typeface', version: 1, id: BUILTIN_ID, name: 'Ransom Note', extras: [], glyphs,
      settings: { sizeMode: 'original', xh: 0.68, asc: 1.0, desc: 0.28, bgMode: 'auto', keyMethod: 'flood', tol: 40, kernText: '' } };
    const ok = window.confirm; window.confirm = () => true;
    try { await GlyphicApp.importTypefaceFile(new File([JSON.stringify(raw)], 'Ransom Note.GLtypeface')); } finally { window.confirm = ok; }
    const T = GlyphicApp.TF.get(BUILTIN_ID); if (!T) throw new Error('import failed');
    let png = 0, webp = 0;
    for (const g of [...Object.values(T.glyphs), ...Object.values(T.alts).flat()]) { png += g.blob.size; g.blob = await toWebP(g.blob); webp += g.blob.size; }
    const pkg = await GlyphicApp.packTypeface(T); pkg.id = BUILTIN_ID; pkg.name = 'Ransom Note';
    // saved as a script so the app can load it even when opened straight from a file
    const body = '// Built-in typeface for Glyphic, made by tools/ransom-note-generator.js.\n'
      + '// It is a script (not a data file) so it also loads when the app is opened straight from a file.\n'
      + `(window.GlyphicBuiltins = window.GlyphicBuiltins || {})['${BUILTIN_ID}'] = ${JSON.stringify(pkg)};\n`;
    const r = await fetch('http://localhost:8766/save?name=ransom-note.js', { method: 'POST', body });
    Object.assign(log, { saved: await r.text(), glyphs: pkg.glyphs.length, pngBytes: png, webpBytes: webp, fileBytes: body.length });
    window._rnSheet = list;
  } finally { restore(); }
  return log;
}
function sheet(list, cols = 12, scale = 0.32) {   // contact sheet for checking the look
  const cw = W * scale, ch = H * scale, rows = Math.ceil(list.length / cols);
  const c = document.createElement('canvas'); c.width = cols * cw; c.height = rows * ch;
  const x = c.getContext('2d'); x.fillStyle = '#7a7f87'; x.fillRect(0, 0, c.width, c.height);
  list.forEach((e, i) => x.drawImage(e.canvas, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch));
  return c;
}
return { loadFonts, scraps, make, sheet, FONTS };
})();
