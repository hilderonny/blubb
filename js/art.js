// Alle Zeichnungen: Tiere, Pelikan, Strandkulisse, Aquarium. Reines Canvas, keine Bilddateien.
const T = Math.PI * 2;

export const TIERS = [
  { name: 'Perle',       r: 14,  col: '#ffd9d6', line: '#b9708a' },
  { name: 'Seeigel',     r: 19,  col: '#5353b8', line: '#26265e' },
  { name: 'Krabbe',      r: 26,  col: '#f2473a', line: '#8c1724' },
  { name: 'Clownfisch',  r: 32,  col: '#ff8b1f', line: '#96380a' },
  { name: 'Qualle',      r: 40,  col: '#ff8cc3', line: '#a52f74' },
  { name: 'Kugelfisch',  r: 48,  col: '#ffd035', line: '#a3620c' },
  { name: 'Oktopus',     r: 58,  col: '#9a4bd8', line: '#471a78' },
  { name: 'Schildkröte', r: 69,  col: '#62bf4c', line: '#1d5a2e' },
  { name: 'Robbe',       r: 81,  col: '#d3dce4', line: '#55657a' },
  { name: 'Hai',         r: 95,  col: '#5b8fb9', line: '#1f4566' },
  { name: 'Wal',         r: 111, col: '#2c62d6', line: '#122c74' },
];

// Position von Augen und Mund je Tier (Einheitskreis)
const FACE = [
  { x: .34, y: .05, e: .15, m: 'smile', dark: 1 },
  { x: .3,  y: .0,  e: .24, m: 'smile' },
  { x: .3,  y: -.12, e: .25, m: 'smile' },
  { x: .33, y: -.08, e: .24, m: 'smile' },
  { x: .32, y: -.08, e: .15, m: 'smile', dark: 1 },
  { x: .46, y: -.12, e: .23, m: 'kiss' },
  { x: .28, y: -.02, e: .2,  m: 'smile' },
  { x: .22, y: .04, e: .14, m: 'smile' },
  { x: .36, y: -.14, e: .14, m: 'none', dark: 1 },
  { x: .42, y: -.16, e: .14, m: 'teeth' },
  { x: .56, y: -.04, e: .11, m: 'wide' },
];

export const mix = (a, b, t) => {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const lite = (c, t) => mix(c, '#ffffff', t), dim = (c, t) => mix(c, '#0b1f4a', t);

function ell(c, x, y, rx, ry, rot, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, T); c.fillStyle = fill; c.fill();
}
const dot = (c, x, y, r, fill) => ell(c, x, y, r, r, 0, fill);
function path(c, d, fill, stroke, lw) {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
}
const mirror = (c, f) => { f(); c.save(); c.scale(-1, 1); f(); c.restore(); };
export function canvas(w, h) {
  const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h)); return k;
}

// ---------- Tiere (Einheitskreis, Radius 1) ----------
function spikes(c, n, r0, r1, w, fill, line) {
  for (let i = 0; i < n; i++) {
    c.save(); c.rotate(i / n * T);
    path(c, `M${-w} ${-r0} L0 ${-r1} L${w} ${-r0}Z`, fill, line, .04); c.restore();
  }
}
function drawAnimal(c, t) {
  const { col, line } = TIERS[t], L = .05;
  // Teile, die hinter dem Körper hervorschauen
  if (t === 1) spikes(c, 18, .8, 1.13, .13, '#7a78e0', line);
  if (t === 2) mirror(c, () => {
    for (const a of [.2, .5, .8]) path(c, `M.8 ${a - .1} Q1.05 ${a - .1} 1.08 ${a + .12}`, 0, line, .12);
    path(c, 'M.55 -.62 C.5 -1 .75 -1.2 .95 -1.08 L.8 -.88 L1.08 -.92 C1.15 -.65 .9 -.45 .7 -.5Z', lite(col, .12), line, L);
  });
  if (t === 3) {
    path(c, 'M-.42 -.85 Q-.2 -1.22 .1 -1.12 Q.4 -1.1 .42 -.85Z', '#ffa647', line, L);
    mirror(c, () => path(c, 'M.88 -.05 Q1.24 -.16 1.18 .16 Q1.2 .46 .85 .4Z', '#ffa647', line, L));
  }
  if (t === 5) {
    spikes(c, 20, .9, 1.1, .08, '#ffe58a', line);
    mirror(c, () => path(c, 'M.9 .02 Q1.26 -.12 1.17 .16 Q1.24 .42 .88 .36Z', '#ff9f2e', line, .035));
  }
  if (t === 7) mirror(c, () => {
    path(c, 'M.6 -.6 Q1.02 -1.05 1.1 -.66 Q1.08 -.4 .8 -.36Z', '#8fdc6a', line, .035);
    path(c, 'M.62 .62 Q1 1.02 1.06 .68 Q1.04 .46 .8 .42Z', '#8fdc6a', line, .035);
  });
  if (t === 8) mirror(c, () => path(c, 'M.8 .28 Q1.2 .36 1.08 .74 Q.96 .9 .68 .68Z', '#aebdca', line, .03));
  if (t === 9) {
    path(c, 'M-.26 -.88 Q.02 -1.02 .1 -1.2 Q.34 -1.02 .3 -.86Z', '#4a7ba4', line, .03);
    mirror(c, () => path(c, 'M.84 .2 Q1.2 .4 1.1 .78 Q.92 .74 .72 .62Z', '#4a7ba4', line, .03));
  }
  if (t === 10) mirror(c, () => path(c, 'M.86 .24 Q1.2 .36 1.12 .76 Q.94 .78 .7 .66Z', '#2351b8', line, .025));

  // Körper
  c.save(); c.beginPath(); c.arc(0, 0, t === 1 ? .9 : 1, 0, T); c.clip();
  const g = c.createLinearGradient(0, -1, 0, 1);
  g.addColorStop(0, lite(col, .2)); g.addColorStop(.55, col); g.addColorStop(1, dim(col, .16));
  c.fillStyle = g; c.fillRect(-1.2, -1.2, 2.4, 2.4);

  if (t === 0) {
    const p = c.createRadialGradient(-.3, -.4, .1, 0, 0, 1.05);
    p.addColorStop(0, '#fffdf6'); p.addColorStop(.45, '#ffe3dc'); p.addColorStop(.75, '#f7c3dc'); p.addColorStop(1, '#bfc7f2');
    c.fillStyle = p; c.fillRect(-1, -1, 2, 2);
  }
  if (t === 1) for (let i = 0; i < 9; i++) for (const r of [.5, .74])
    dot(c, Math.sin(i / 9 * T + r) * r, -Math.cos(i / 9 * T + r) * r, .05, '#a3a1f5');
  if (t === 2) {
    ell(c, 0, .95, .8, .42, 0, '#ffb08a');
    for (const [x, y, r] of [[-.55, -.55, .09], [-.34, -.74, .06], [.5, -.62, .08], [.68, -.36, .05], [0, -.72, .07]]) dot(c, x, y, r, '#ff8a70');
  }
  if (t === 3) {
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1);
      path(c, 'M.72 -1.1 Q.5 0 .72 1.1 L1.02 1.1 Q.82 0 1.02 -1.1Z', '#fffaf0', '#4a1d0c', .06); c.restore();
    }
    path(c, 'M-.6 -.74 Q0 -.38 .6 -.74 L.6 -1.1 L-.6 -1.1Z', '#fffaf0', '#4a1d0c', .06);
    ell(c, 0, 1, .42, .3, 0, '#ffb45e');
  }
  if (t === 4) {
    c.fillStyle = '#e05fa6'; c.fillRect(-1, .4, 2, .7);
    for (let i = -4; i <= 4; i++) path(c, `M${i * .22} .4 q.1 .15 0 .3 t0 .4`, 0, i % 2 ? '#ffb7dc' : '#ffd6ec', .1);
    path(c, 'M-1.1 -1.1 H1.1 V.4 Q.92 .66 .74 .46 Q.56 .68 .37 .48 Q.18 .7 0 .5 Q-.18 .7 -.37 .48 Q-.56 .68 -.74 .46 Q-.92 .66 -1.1 .4Z', g, line, .035);
    for (const [x, y, r] of [[-.5, -.5, .13], [-.16, -.72, .09], [.3, -.62, .15], [.66, -.36, .09], [-.76, -.16, .08]]) dot(c, x, y, r, '#ffc4e2');
  }
  if (t === 5) {
    path(c, 'M-1.1 .14 Q-.5 .42 0 .3 Q.5 .42 1.1 .14 V1.1 H-1.1Z', '#fff6d6');
    for (const [x, y, r] of [[-.4, -.66, .12], [0, -.78, .1], [.38, -.62, .13], [.72, -.4, .08], [-.74, -.36, .09], [-.04, -.5, .07]]) dot(c, x, y, r, '#f39a1d');
  }
  if (t === 6) {
    for (const [x, y, r] of [[-.42, -.62, .1], [-.18, -.78, .06], [.4, -.6, .12], [.62, -.36, .07], [-.68, -.34, .07]]) dot(c, x, y, r, '#c084f0');
    for (const [x, y, r] of [[-.82, .52, .3], [.82, .52, .3], [-.44, .76, .32], [.44, .76, .32], [0, .86, .32]]) {
      dot(c, x, y, r + .03, line); dot(c, x, y, r, '#ae62e8');
      c.save(); c.translate(x, y);
      path(c, `M${r * .55} 0 A${r * .55} ${r * .55} 0 1 1 0 ${-r * .55} A${r * .28} ${r * .28} 0 0 1 ${r * .05} ${r * .05}`, 0, '#7d33bd', .045);
      for (let i = 0; i < 5; i++) dot(c, Math.cos(2.2 + i * .55) * r * .8, Math.sin(2.2 + i * .55) * r * .8, .032, '#f3d3ff');
      c.restore();
    }
  }
  if (t === 7) {
    c.fillStyle = '#3c8f4a'; c.fillRect(-1, -1, 2, 2);
    for (let i = 0; i < 9; i++) {
      c.save(); c.rotate((i + .5) / 9 * T);
      path(c, 'M-.27 -.95 L.27 -.95 L.2 -.64 L-.2 -.64Z', i % 2 ? '#7bc957' : '#5fb552', '#246a37', .045); c.restore();
    }
    dot(c, 0, .06, .6, '#246a37'); dot(c, 0, .06, .55, '#a5e579');
    ell(c, 0, .42, .34, .16, 0, '#c6f29c');
    for (const [x, y, r] of [[-.12, -.34, .05], [.1, -.38, .04], [.02, -.26, .035]]) dot(c, x, y, r, '#7cc757');
  }
  if (t === 8) {
    ell(c, 0, .98, .78, .5, 0, '#f4f7f9');
    for (const [x, y, r] of [[-.4, -.68, .1], [-.12, -.8, .06], [.36, -.7, .08], [.64, -.5, .1], [-.7, -.42, .07], [.14, -.62, .05]]) dot(c, x, y, r, '#a9b7c5');
    mirror(c, () => { for (const y of [.14, .24, .34]) path(c, `M.3 ${y} Q.6 ${y - .06} .82 ${y * 1.3 - .06}`, 0, '#7f90a3', .018); });
    mirror(c, () => ell(c, .15, .2, .19, .16, 0, '#ffffff'));
    path(c, 'M-.12 .02 Q0 -.05 .12 .02 Q.08 .14 0 .15 Q-.08 .14 -.12 .02Z', '#26303f');
    path(c, 'M0 .15 V.24 M-.13 .3 Q-.05 .36 0 .25 Q.05 .36 .13 .3', 0, '#26303f', .03);
  }
  if (t === 9) {
    path(c, 'M-1.1 .1 Q-.6 -.02 -.5 .06 Q0 -.12 .5 .06 Q.6 -.02 1.1 .1 V1.1 H-1.1Z', '#f3f8fb');
    mirror(c, () => { for (const x of [.7, .78, .86]) path(c, `M${x} .16 Q${x - .06} .3 ${x - .01} .44`, 0, '#8fb0c9', .026); });
    mirror(c, () => ell(c, .07, -.12, .022, .035, .3, '#1f4566'));
    path(c, 'M-.3 -.7 Q0 -.58 .3 -.7', 0, '#7fabcd', .04);
  }
  if (t === 10) {
    path(c, 'M-1.1 .2 Q-.6 .42 0 .4 Q.6 .42 1.1 .2 V1.1 H-1.1Z', '#d7e9ff');
    for (let i = -3; i <= 3; i++) path(c, `M${i * .19} .56 Q${i * .17} .8 ${i * .12} 1`, 0, '#9dbdf0', .026);
    for (const [x, y, r] of [[-.4, -.6, .05], [-.28, -.7, .035], [-.5, -.48, .03], [.44, -.56, .045], [.56, -.44, .03], [.3, -.7, .03]]) dot(c, x, y, r, '#8fb8ff');
    ell(c, 0, -.82, .12, .04, 0, '#122c74');
  }
  c.restore();
  c.beginPath(); c.arc(0, 0, t === 1 ? .9 : .985, 0, T); c.strokeStyle = line; c.lineWidth = t < 4 ? .07 : .04; c.stroke();
}

// Licht und Schatten drehen sich nicht mit, dadurch wirken die Tiere plastisch.
function drawShade(c, t) {
  const R = t === 1 ? .9 : 1;
  c.save(); c.beginPath(); c.arc(0, 0, R, 0, T); c.clip();
  let g = c.createRadialGradient(-.32, -.42, .1, -.1, -.14, 1.18);
  g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(.45, 'rgba(255,255,255,0)');
  g.addColorStop(.72, 'rgba(10,30,90,.06)'); g.addColorStop(1, 'rgba(10,30,90,.44)');
  c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
  c.beginPath(); c.arc(0, 0, R * .92, .35, 1.75); c.strokeStyle = 'rgba(150,250,255,.42)'; c.lineWidth = .06; c.lineCap = 'round'; c.stroke();
  ell(c, -.46, -.62, .23, .1, -.66, 'rgba(255,255,255,.85)'); dot(c, -.72, -.32, .05, 'rgba(255,255,255,.75)');
  c.restore();
}

export function makeSprites(scale) {
  return TIERS.map(({ r }, t) => {
    const px = r * scale, pad = 1.28, size = px * pad * 2;
    return [drawAnimal, drawShade].map(f => {
      const k = canvas(size, size), c = k.getContext('2d');
      c.translate(k.width / 2, k.height / 2); c.scale(px, px); f(c, t); return k;
    });
  });
}

// mood: 0 normal, 1 fröhlich, 2 ängstlich; blink 0..1; look = Blickrichtung im gedrehten System
export function drawFace(c, t, mood, blink, lx, ly) {
  const f = FACE[t], ink = '#1c1730';
  if (t !== 8 && t !== 9) mirror(c, () => ell(c, f.x + f.e * .95, f.y + f.e * 1.35, f.e * .5, f.e * .32, 0, 'rgba(255,70,110,.35)'));
  for (const s of [-1, 1]) {
    const x = f.x * s, e = f.e;
    if (blink > .5 || mood === 1 && f.dark) {
      c.beginPath(); c.arc(x, f.y + e * .35, e * .75, Math.PI * 1.12, Math.PI * 1.88);
      c.strokeStyle = t === 1 || t === 6 || t === 10 ? '#fff' : ink; c.lineWidth = e * .32; c.lineCap = 'round'; c.stroke(); continue;
    }
    if (f.dark) {
      ell(c, x, f.y, e * .85, e, 0, ink); dot(c, x - e * .25 + lx * e * .15, f.y - e * .36, e * .34, '#fff'); dot(c, x + e * .28, f.y + e * .4, e * .15, '#fff');
    } else {
      ell(c, x, f.y, e, e * 1.08, 0, ink); ell(c, x, f.y, e * .86, e * .94, 0, '#fff');
      const px = x + lx * e * .3, py = f.y + ly * e * .3, q = mood === 2 ? .38 : .58;
      dot(c, px, py, e * q, ink); dot(c, px - e * .18, py - e * .22, e * .2, '#fff');
    }
  }
  if (t === 9 && mood !== 2) mirror(c, () => path(c, 'M.3 -.36 L.54 -.3', 0, '#1f4566', .05));
  const my = f.y + f.e * 1.35;
  c.strokeStyle = t === 1 || t === 6 ? '#fff' : ink; c.lineCap = 'round'; c.lineWidth = .05;
  if (f.m === 'none') return;
  if (f.m === 'teeth') {
    c.save(); const p = new Path2D(mood === 2 ? 'M-.3 .4 Q0 .2 .3 .4 Q0 .5 -.3 .4Z' : 'M-.46 .16 Q0 .3 .46 .16 Q.36 .62 0 .64 Q-.36 .62 -.46 .16Z');
    c.fillStyle = '#7c1f34'; c.fill(p); c.clip(p); ell(c, 0, .66, .24, .16, 0, '#ff7d8c');
    for (let i = -4; i <= 4; i++) path(c, `M${i * .11 - .055} .1 L${i * .11 + .055} .1 L${i * .11 + .055} .24 L${i * .11} .34 L${i * .11 - .055} .24Z`, '#fff');
    c.restore(); c.lineWidth = .03; c.stroke(p); return;
  }
  if (mood === 2) { ell(c, 0, my + .06, .07, .09, 0, ink); return; }
  if (mood === 1) {
    const w = f.m === 'wide' ? .34 : .17, y = f.m === 'wide' ? .14 : my - .03;
    path(c, `M${-w} ${y} Q0 ${y + .06} ${w} ${y} Q${w * .8} ${y + w * 1.35} 0 ${y + w * 1.4} Q${-w * .8} ${y + w * 1.35} ${-w} ${y}Z`, '#7c1f34', ink, .03);
    ell(c, 0, y + w * 1.05, w * .5, w * .26, 0, '#ff7d8c'); return;
  }
  if (f.m === 'kiss') { ell(c, 0, .1, .14, .1, 0, '#d9551f'); ell(c, 0, .1, .07, .045, 0, '#6d1d14'); return; }
  if (f.m === 'wide') { path(c, 'M-.4 .14 Q0 .36 .4 .14', 0, '#0d2057', .045); return; }
  c.beginPath(); c.arc(0, my - .08, .13, .35, Math.PI - .35); c.stroke();
}

export function icon(t, size, face = true) {
  const k = canvas(size, size), c = k.getContext('2d'), r = size / 2 / 1.24;
  c.translate(size / 2, size / 2 + size * .01); c.scale(r, r);
  drawAnimal(c, t); if (face) drawFace(c, t, 0, 0, 0, 0); drawShade(c, t); return k;
}

// ---------- Pelikan, Füße bei (0,0) ----------
export function drawPelican(c, time, dir, worry, hold) {
  const ink = '#24405c', flap = Math.sin(time * 9) * .55;
  c.save(); c.scale(dir, 1); c.lineJoin = c.lineCap = 'round';
  const wing = (a, fill) => {
    c.save(); c.translate(-2, -38); c.rotate(a);
    path(c, 'M8 4 C-2 -14 -24 -30 -50 -32 C-46 -26 -48 -24 -54 -22 C-48 -18 -48 -15 -52 -12 C-44 -9 -42 -6 -44 -2 C-30 6 -10 12 8 4Z', '#2f4a68', ink, 1.6);
    path(c, 'M8 4 C-2 -12 -18 -24 -34 -26 C-32 -14 -34 -8 -34 -1 C-22 6 -8 10 8 4Z', fill); c.restore();
  };
  wing(flap + .5, '#cfe0ea');
  path(c, 'M-20 -34 L-42 -26 L-36 -22 L-40 -16 L-16 -20Z', '#e6eff4', ink, 1.6);
  for (const x of [-7, 7]) {
    path(c, `M${x} -14 L${hold ? x * .8 : x - 5} -3`, 0, '#f08a24', 3.4);
    path(c, hold ? `M${x * .8} -4 q-7 2 -8 8 M${x * .8} -4 q0 4 0 9 M${x * .8} -4 q7 2 8 8` : `M${x - 5} -3 l-7 2 M${x - 5} -3 l-3 5`, 0, '#f08a24', 2.8);
  }
  path(c, 'M-24 -30 C-20 -46 10 -46 20 -36 C28 -28 18 -11 0 -11 C-14 -11 -26 -18 -24 -30Z', '#fff', ink, 1.6);
  path(c, 'M-20 -22 C-10 -14 10 -14 20 -26 C18 -14 8 -12 0 -12 C-10 -12 -18 -16 -20 -22Z', '#cfe0ea');
  path(c, 'M14 -34 C28 -40 18 -50 26 -57', 0, ink, 13.4); path(c, 'M12 -33 C28 -40 18 -50 26 -57', 0, '#fff', 10.4);
  dot(c, 28, -57, 9.8, ink); dot(c, 28, -57, 8.8, '#fff');
  path(c, 'M22 -65 q-7 -5 -11 -2 q5 1 6 5', '#ffd35a', ink, 1.2);
  path(c, 'M34 -55 C40 -36 58 -34 76 -45 L36 -57Z', '#ffc23d', ink, 1.6);
  path(c, 'M35 -61 C46 -58 62 -52 78 -46 Q76 -42 72 -44 C58 -50 46 -53 35 -53Z', '#ff7a3c', ink, 1.6);
  dot(c, 30, -59, worry ? 3.6 : 2.7, ink); dot(c, 29.2, -60, worry ? 1.5 : 1, '#fff');
  if (worry) path(c, 'M24 -66 l8 -2', 0, ink, 2);
  wing(flap, '#ffffff'); c.restore();
}

// ---------- Kulissen ----------
export const WORLDS = [
  { name: 'Lagune am Tag', sky: ['#2aa9e0', '#8fdcee', '#fff2c9'], orb: '#fff8d6', sea: ['#48d3d0', '#118fb4'], hill: '#4fae8a', sand: ['#ffe9ae', '#efb163'],
    water: ['#5fe3d8', '#0c7fb0'], cloud: '#ffffff', leaf: ['#2f9e57', '#16693f'], trunk: '#a8683a', reef: ['#ff6f61', '#ffb238', '#e2558f'], glow: '#ffffff' },
  { name: 'Abendrot', sky: ['#e8445f', '#ff8f5a', '#ffe08c'], orb: '#fff0b0', sea: ['#ffab7d', '#a63d6b'], hill: '#9c4468', sand: ['#ffcf94', '#cc7446'],
    water: ['#5cd8cd', '#0d6796'], cloud: '#ffc2a6', leaf: ['#3f6f52', '#23473f'], trunk: '#6e3a35', reef: ['#ff5f57', '#ffa52e', '#c9437f'], glow: '#ffe9b8' },
  { name: 'Mondnacht', sky: ['#081a44', '#174783', '#4f9bbd'], orb: '#fdf6d8', sea: ['#3b8fb8', '#0a2f63'], hill: '#123a66', sand: ['#9fb6cc', '#4c6690'],
    water: ['#46d6da', '#0a4487'], cloud: '#3d74a6', leaf: ['#1d5a62', '#0d3548'], trunk: '#2b3b5c', reef: ['#f0608f', '#f7b04a', '#8e6cf0'], glow: '#9ff7ff', night: 1 },
];
let seed = 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const vgrad = (c, y0, y1, cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; };

export function drawSky(c, w, h, W) {
  seed = 77; const hz = h * .5, u = Math.max(w, h * .6) / 1000;
  c.fillStyle = vgrad(c, 0, hz, W.sky); c.fillRect(0, 0, w, hz + 1);
  if (W.night) for (let i = 0; i < 130; i++) { c.globalAlpha = .3 + rnd() * .7; dot(c, rnd() * w, rnd() * hz * .85, (.6 + rnd() * 1.5), '#fff'); } c.globalAlpha = 1;
  const ox = w * .78, oy = W.night ? h * .16 : W === WORLDS[1] ? hz - 40 * u : h * .19, or = 62 * u;
  for (const [k, a] of [[4.2, .1], [2.7, .16], [1.7, .25]]) { c.globalAlpha = a; dot(c, ox, oy, or * k, W.orb); } c.globalAlpha = 1;
  dot(c, ox, oy, or, W.orb);
  if (W.night) for (const [x, y, r] of [[-.3, -.2, .2], [.25, .3, .26], [.3, -.4, .12]]) dot(c, ox + x * or, oy + y * or, r * or, '#e8dcb4');
  // Inseln
  const isle = (x, s, col) => { c.save(); c.translate(x, hz); c.scale(s, s); path(c, 'M-260 2 C-200 -20 -180 -92 -112 -98 C-70 -102 -52 -48 -14 -54 C30 -60 52 -30 96 -28 C150 -24 190 -6 240 2Z', col); c.restore(); };
  isle(w * .1, u * 1.25, mix(W.hill, W.sky[2], .55)); isle(w * .94, u * .9, mix(W.hill, W.sky[2], .3));
  // Meer
  c.fillStyle = vgrad(c, hz, h * .86, W.sea); c.fillRect(0, hz, w, h - hz);
  for (let i = 0; i < 6; i++) {
    const y = hz + (h * .3) * (i / 6) ** 1.5 + 5, a = 4 + i * 3; c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, y + Math.sin(x / (50 + i * 22) + i * 2.1) * a * .5);
    c.lineTo(w, h); c.globalAlpha = .13; c.fillStyle = W.sea[1]; c.fill();
  }
  c.globalAlpha = .75; for (let i = 0; i < 34; i++) { const k = rnd(), y = hz + 3 + k * h * .2; ell(c, ox + (rnd() - .5) * or * (1.4 + k * 3), y, (8 + rnd() * 26) * u, 1.3 + k * 2, 0, W.orb); } c.globalAlpha = 1;
  // Segelboot
  c.save(); c.translate(w * .2, hz + 14 * u); c.scale(u * 1.1, u * 1.1);
  path(c, 'M-3 -8 V-74 Q34 -46 38 -8Z', W.night ? '#c8dcec' : '#fff'); path(c, 'M-8 -8 V-64 Q-30 -36 -34 -8Z', '#ff5a4d'); path(c, 'M-42 -4 H46 Q36 14 24 14 H-24 Q-36 14 -42 -4Z', mix(W.trunk, '#ffffff', .1)); c.restore();
}

function palm(c, x, y, s, lean, W) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const tx = lean * 120, ty = -430;
  path(c, `M-20 0 Q${lean * 10 - 10} -240 ${tx - 9} ${ty} L${tx + 9} ${ty} Q${lean * 10 + 24} -240 24 0Z`, W.trunk);
  for (let i = 1; i < 13; i++) { const k = i / 13, q = 2 * k * (1 - k) * lean * 14 + k * k * tx; path(c, `M${q - 17 + k * 8} ${ty * (2 * k * (1 - k) * .56 + k * k)} q14 9 ${34 - k * 16} -2`, 0, dim(W.trunk, .35), 3.5); }
  c.translate(tx, ty);
  for (const [a, l, d] of [[-2.9, 200, 1], [-.25, 205, 1], [-2.35, 180, 1], [-.85, 185, 1], [2.75, 165, 0], [.35, 170, 0], [-1.6, 150, 0], [-3.4, 190, 0], [.05, 215, 0]]) {
    c.save(); const flip = Math.cos(a) < 0 ? -1 : 1; c.scale(flip, 1); c.rotate(flip < 0 ? Math.PI - a : a);
    let p = `M0 0 Q${l * .5} ${-l * .3} ${l} ${l * .22} `;
    for (let i = 7; i > 0; i--) { const k = i / 7.4; p += `L${l * k - 4} ${l * (.2 * k * k + .13 * Math.sin(k * 3))} L${l * k - 16} ${l * (-.28 * k * (1 - k) * 2 + .16 * k * k) + 5} `; }
    path(c, p + 'Z', W.leaf[d ? 0 : 1]); path(c, `M0 0 Q${l * .5} ${-l * .3} ${l} ${l * .22}`, 0, lite(W.leaf[0], .25), 2.6); c.restore();
  }
  for (const [a, b] of [[-14, 10], [10, 14], [0, 24]]) { dot(c, a, b, 13, dim(W.trunk, .3)); dot(c, a - 3, b - 4, 5, lite(W.trunk, .2)); }
  c.restore();
}

// g: { s Maßstab, x linke Innenkante, y Wasserlinie, W Breite, H Tiefe, rim Glasrand über Wasser }
export function drawLand(c, w, h, W, g) {
  seed = 5; const base = g.y + (g.H + 26) * g.s, shore = Math.min(h * .74, base - 70 * g.s), u = Math.max(.55, Math.min(w, h) / 900);
  const curve = off => { c.beginPath(); c.moveTo(0, shore + off + 26 * u); c.bezierCurveTo(w * .25, shore + off - 34 * u, w * .6, shore + off + 50 * u, w, shore + off - 8 * u); c.lineTo(w, h); c.lineTo(0, h); };
  curve(-20 * u); c.fillStyle = mix(W.sea[0], '#ffffff', .3); c.globalAlpha = .6; c.fill(); c.globalAlpha = 1;
  curve(-7 * u); c.fillStyle = W.night ? '#8ff3f5' : '#ffffff'; c.fill();
  curve(0); c.fillStyle = mix(W.sand[1], W.sea[1], .22); c.fill();
  curve(16 * u); c.fillStyle = vgrad(c, shore, h, W.sand); c.fill();
  for (let i = 0; i < 150; i++) { c.globalAlpha = .3; ell(c, rnd() * w, shore + 60 * u + rnd() * (h - shore), 1 + rnd() * 2.4, 1, 0, rnd() > .5 ? '#fff' : dim(W.sand[1], .3)); } c.globalAlpha = 1;
  const gl = g.x - 16 * g.s, gr = g.x + (g.W + 16) * g.s;
  if (w > 620) {
    const ps = Math.min(1.25, h / 760); palm(c, Math.max(-10, gl * .16), h * .9, ps, .55, W); palm(c, Math.min(w + 20, gr + (w - gr) * .9), h * .84, ps * .86, -.6, W);
    if (gl > 200) { // Sonnenschirm
      c.save(); c.translate(gl * .63, h * .93); c.scale(ps * .8, ps * .8); ell(c, 40, 4, 120, 16, 0, 'rgba(60,40,60,.22)');
      path(c, 'M0 0 L-26 -200', 0, '#fff', 9); c.translate(-26, -200); c.rotate(-.13);
      path(c, 'M-150 26 C-130 -74 130 -74 150 26 Q125 8 100 26 Q75 8 50 26 Q25 8 0 26 Q-25 8 -50 26 Q-75 8 -100 26 Q-125 8 -150 26Z', '#fff8ea');
      path(c, 'M-150 26 C-130 -34 -80 -50 0 -50 C-60 -36 -92 -10 -100 26 Q-125 8 -150 26Z M-50 26 C-46 -14 -24 -42 0 -50 C24 -42 46 -14 50 26 Q25 8 0 26 Q-25 8 -50 26Z M150 26 C130 -34 80 -50 0 -50 C60 -36 92 -10 100 26 Q125 8 150 26Z', '#ff5a4d'); c.restore();
    }
  } else palm(c, w + 34, h * .52, .62, -.5, W);
  // Seestern und Muschel
  const deco = (x, y, s, f) => { c.save(); c.translate(x, y); c.scale(s, s); f(); c.restore(); };
  const star = () => { let p = ''; for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 25, a = i / 10 * T; p += (i ? 'L' : 'M') + Math.sin(a) * r + ' ' + -Math.cos(a) * r; } ell(c, 3, 8, 24, 14, 0, 'rgba(60,40,60,.2)'); path(c, p + 'Z', '#ff7a55', '#ff7a55', 7); for (let i = 0; i < 5; i++) dot(c, Math.sin(i / 5 * T) * 13, -Math.cos(i / 5 * T) * 13, 2.2, '#ffd2a8'); };
  const shell = () => { ell(c, 2, 12, 24, 8, 0, 'rgba(60,40,60,.2)'); path(c, 'M-22 0 C-22 -30 22 -30 22 0 L6 15 H-6Z', '#fff0e6', '#d98f86', 2); for (const x of [-12, -5, 5, 12]) path(c, `M${x * .3} 13 L${x * 1.2} -${20 - Math.abs(x) * .4}`, 0, '#eeb0a4', 2); };
  deco(w * .07, h * .965, u * .9, star); deco(w * .93, h * .955, u * .9, shell);
  if (w > 900) deco(gr + (w - gr) * .3, h * .93, u * 1.1, star);

  // Holzpodest und Schatten
  const s = g.s, X = g.x, by = g.y + g.H * s;
  ell(c, X + g.W * s / 2, by + 48 * s, (g.W / 2 + 34) * s, 13 * s, 0, 'rgba(50,30,50,.3)');
  const plank = (x, y, pw, ph, col) => { c.beginPath(); c.roundRect(x, y, pw, ph, 5 * s); c.fillStyle = col; c.fill(); };
  const wood = W.night ? '#6b6f96' : W === WORLDS[1] ? '#b9694a' : '#c98a4e';
  plank(X + 18 * s, by + 30 * s, 44 * s, 18 * s, dim(wood, .45)); plank(X + (g.W - 62) * s, by + 30 * s, 44 * s, 18 * s, dim(wood, .45));
  plank(X - 20 * s, by + 13 * s, (g.W + 40) * s, 22 * s, wood); plank(X - 20 * s, by + 13 * s, (g.W + 40) * s, 7 * s, lite(wood, .28));
  for (const k of [.12, .4, .71]) path(c, `M${X + g.W * k * s} ${by + 26 * s} h${54 * s}`, 0, dim(wood, .25), 1.5 * s);
  // Glasrückwand
  c.beginPath(); c.roundRect(X - 9 * s, g.y - g.rim * s, (g.W + 18) * s, (g.H + g.rim + 13) * s, [8 * s, 8 * s, 20 * s, 20 * s]); c.fillStyle = 'rgba(255,255,255,.24)'; c.fill();
}

// Boden, Korallen und Felsen im Becken
export function drawReef(c, W, g) {
  const s = g.s; c.save(); c.scale(s, s);
  const far = mix(W.water[1], W.water[0], .28), H = g.H;
  c.globalAlpha = .55;
  path(c, `M0 ${H} V${H - 150} C40 ${H - 190} 70 ${H - 130} 96 ${H - 90} C130 ${H - 60} 170 ${H - 74} 200 ${H - 52} C250 ${H - 60} 262 ${H - 160} 306 ${H - 172} C340 ${H - 176} 350 ${H - 130} 360 ${H - 140} V${H}Z`, far); c.globalAlpha = 1;
  const branch = (x, y, k, col) => { c.save(); c.translate(x, y); c.scale(k, k); path(c, 'M0 0 V-40 M0 -20 Q-22 -26 -22 -58 M0 -30 Q20 -36 22 -70 M0 -40 Q-4 -60 -4 -84 M-22 -44 Q-36 -48 -38 -66 M22 -54 Q36 -56 38 -78', 0, col, 11); c.restore(); };
  c.globalAlpha = .5; branch(44, H - 6, 1.25, W.reef[0]); branch(318, H - 6, 1.05, W.reef[2]);
  for (const [x, r] of [[96, 26], [124, 17], [262, 30], [236, 16]]) { dot(c, x, H - 4, r, W.reef[1]); for (let i = 0; i < 6; i++) dot(c, x + Math.cos(i + x) * r * .6, H - 8 - Math.abs(Math.sin(i * 1.7)) * r * .7, 2, '#fff3cf'); }
  c.globalAlpha = 1; c.restore();
}

export function drawGlass(c, g) {
  const s = g.s, w = g.W, t = -g.rim, b = g.H; c.save(); c.translate(g.pad, g.pad); c.scale(s, s); c.translate(0, g.rim);
  // Sandschicht am Boden
  c.beginPath(); c.roundRect(-4, b - 1, w + 8, 12, [0, 0, 14, 14]); c.fillStyle = '#ffdf9a'; c.fill(); c.fillStyle = '#fff1c8'; c.fillRect(-3, b - 1, w + 6, 3);
  c.beginPath(); c.roundRect(-7, t, w + 14, b - t + 13, [6, 6, 18, 18]); c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = 6; c.stroke();
  c.strokeStyle = 'rgba(14,70,110,.5)'; c.lineWidth = 1.4; c.beginPath(); c.roundRect(-10.6, t - 3, w + 21.2, b - t + 19.6, [8, 8, 21, 21]); c.stroke();
  c.beginPath(); c.roundRect(-14, t - 6, w + 28, 11, 6); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); c.stroke();
  c.save(); c.beginPath(); c.rect(0, t + 6, w, b - t - 6); c.clip();
  path(c, `M14 ${t} H52 L4 ${b * .62} H-34Z`, 'rgba(255,255,255,.13)'); path(c, `M64 ${t} H74 L26 ${b * .62} H16Z`, 'rgba(255,255,255,.13)');
  path(c, `M${w - 14} ${b * .5} V${b - 30}`, 0, 'rgba(255,255,255,.28)', 5); path(c, `M${w - 14} ${b * .43} v8`, 0, 'rgba(255,255,255,.28)', 5);
  c.restore(); c.restore();
}

export function cloud(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.beginPath();
  for (const [a, b, r] of [[-62, 0, 28], [-26, -20, 38], [22, -28, 44], [62, -6, 32], [0, 4, 30]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, T); }
  c.roundRect(-88, -4, 182, 32, 16); c.fill(); c.restore();
}

// App-Icon
export function drawAppIcon(size, safe) {
  const k = canvas(size, size), c = k.getContext('2d'); c.scale(size / 512, size / 512);
  c.fillStyle = vgrad(c, 0, 512, ['#ffe9a8', '#ffcf7a']); c.fillRect(0, 0, 512, 512);
  path(c, 'M0 150 Q64 96 128 140 T256 140 T384 140 T512 140 V512 H0Z', vgrad(c, 120, 512, ['#55e0d6', '#0a78ac']));
  path(c, 'M0 150 Q64 96 128 140 T256 140 T384 140 T512 140', 0, '#fff', 14);
  for (const [x, y, r] of [[70, 230, 16], [440, 220, 22], [462, 290, 11], [58, 300, 9]]) { dot(c, x, y, r, 'rgba(255,255,255,.55)'); dot(c, x - r * .3, y - r * .3, r * .3, '#fff'); }
  const r = safe ? 150 : 182; c.translate(256, safe ? 282 : 290); ell(c, 0, r * 1.02, r * .8, r * .12, 0, 'rgba(6,50,90,.35)');
  c.scale(r, r); drawAnimal(c, 5); drawFace(c, 5, 1, 0, 0, 0); drawShade(c, 5); return k;
}
