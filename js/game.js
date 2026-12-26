import { TIERS, WORLDS, mix, makeSprites, drawFace, icon, drawPelican, drawSky, drawLand, drawReef, drawGlass, cloud, canvas } from './art.js';
import { Physics, W, H } from './physics.js';
import { sfx, unlock, apply, sleep, opts } from './sound.js';

const $ = id => document.getElementById(id), T = Math.PI * 2, KEY = 'blubb-v1', RIM = 50;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const cv = $('stage'), ctx = cv.getContext('2d');
const PTS = t => (t + 1) * (t + 2) / 2, COST = { wave: 6, net: 8, grow: 12 }, STEPS = [0, 1500, 4000];
const HELP = { net: 'Tippe ein Tier an, das der Kescher herausholt.', grow: 'Tippe ein Tier an, das eine Stufe wachsen soll.' };

// ---------- Speicherstand ----------
const S = { best: 0, pearls: 12, seen: [0, 1, 2], games: 0, run: null, tip: false };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); if (S.opts) Object.assign(opts, S.opts); } catch {}
function save() {
  S.opts = { ...opts };
  S.run = R.on && !R.over ? { score: R.score, cur: R.cur, next: R.next, quest: R.quest, top: R.top, merges: R.merges, bodies: phys.bodies.map(b => [b.t, +b.x.toFixed(1), +b.y.toFixed(1), +b.a.toFixed(2)]) } : null;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
}

// ---------- Zustand ----------
const phys = new Physics();
let g, dpr, vw, vh, sprites, caches = [], world = 0, prev = 0, fade = 1, time = 0, last = 0;
let parts = [], floats = [], rings = [];
const wave = new Float32Array(41), wv = new Float32Array(41);
const R = { on: false, over: false, paused: false, score: 0, shown: 0, cur: 0, next: 0, wait: 0, combo: 0, comboT: 0, danger: 0, mode: null, shake: 0, quest: null, top: 0, merges: 0 };
const pel = { x: W / 2, tx: W / 2, dir: 1, y: 0 };

const pick = () => { let r = Math.random(), i = 0; for (const p of [.32, .28, .2, .13, .07]) { if ((r -= p) < 0) return i; i++; } return 0; };
function newQuest() {
  const max = clamp(Math.max(...S.seen), 3, 8), t = Math.floor(rand(2, max + 1)), need = t < 4 ? 3 : t < 6 ? 2 : 1;
  return { t, need, got: 0, pay: 2 + t };
}

// ---------- Layout ----------
function resize() {
  vw = innerWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2.5);
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  const wide = matchMedia('(min-aspect-ratio: 11/10) and (min-width: 700px)').matches;
  const top = wide ? 10 : $('top').getBoundingClientRect().bottom, bot = wide ? vh - 12 : $('bottom').getBoundingClientRect().top - 4;
  const up = wide ? 200 : 180, down = 50, s = Math.max(.3, Math.min((bot - top) / (up + H + down), (vw - 14) / (W + 30), 1.7));
  const used = (up + H + down) * s;
  g = { s, W, H, rim: RIM, x: (vw - W * s) / 2, y: top + (bot - top - used) * .6 + up * s, pad: 22 * s };
  document.body.style.setProperty('--tank', (W + 60) * s + 'px'); document.body.style.setProperty('--wy', g.y + 'px');
  sprites = makeSprites(s * dpr); caches = [];
  g.glass = canvas((W * s + g.pad * 2) * dpr, ((H + RIM) * s + g.pad * 2) * dpr); const c = g.glass.getContext('2d'); c.scale(dpr, dpr); drawGlass(c, g);
}
function cache(i) {
  if (caches[i]) return caches[i];
  const mk = (w, h, f) => { const k = canvas(w * dpr, h * dpr), c = k.getContext('2d'); c.scale(dpr, dpr); f(c); return k; }, P = WORLDS[i];
  return caches[i] = { sky: mk(vw, vh, c => drawSky(c, vw, vh, P)), land: mk(vw, vh, c => drawLand(c, vw, vh, P, g)), reef: mk(W * g.s, H * g.s, c => drawReef(c, P, g)) };
}
function setWorld(i, quiet) {
  if (i === world) return; cache(i); prev = world; world = i; fade = quiet ? 1 : 0;
  if (!quiet) { toast(WORLDS[i].name, 'Du hast eine neue Tageszeit erreicht.'); sfx.star(); }
}

// ---------- Effekte ----------
function splash(x, k) {
  const i = clamp(Math.round(x / W * 40), 1, 39); for (let d = -2; d <= 2; d++) if (wv[i + d] !== undefined) wv[i + d] += (3 - Math.abs(d)) * k * 90;
  if (calm.matches) return;
  for (let n = 0; n < 6 + k * 10; n++) parts.push({ k: 'drop', x: x + rand(-10, 10), y: -2, vx: rand(-90, 90), vy: rand(-240, -80) * (.6 + k), r: rand(1.5, 3.6), life: .9 });
}
function bubbles(x, y, r, n) { for (let i = 0; i < n && parts.length < 260; i++) { const a = rand(0, T), q = Math.sqrt(Math.random()) * r; parts.push({ k: 'bub', x: x + Math.cos(a) * q, y: y + Math.sin(a) * q, vx: Math.cos(a) * rand(10, 60), vy: Math.sin(a) * rand(10, 60), r: rand(1.5, 5.5), life: rand(1, 3) }); } }
function burst(x, y, r, col) {
  rings.push({ x, y, r, t: 0, col });
  if (!calm.matches) for (let i = 0; i < 10; i++) { const a = i / 10 * T + rand(-.2, .2), v = rand(110, 210) + r; parts.push({ k: 'bit', x: x + Math.cos(a) * r * .7, y: y + Math.sin(a) * r * .7, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(2.5, 5) + r * .02, life: .55, col }); }
  bubbles(x, y, r, 5 + r / 9);
}
const float = (x, y, txt, big) => { if (big) floats = floats.filter(f => !f.big); floats.push({ x, y, txt, t: 0, big }); };
const buzz = ms => { try { if (opts.sound) navigator.vibrate?.(ms); } catch {} };

// ---------- Regeln ----------
phys.onHit = (p, q, v) => { if (p.age < 1.5 && v > 350) bubbles(p.x, p.y + p.r * .6, p.r * .5, 2); };
phys.onMerge = (p, q) => {
  const x = (p.x + q.x) / 2, y = (p.y + q.y) / 2, t = p.t + 1;
  R.combo = R.comboT > 0 ? R.combo + 1 : 1; R.comboT = 1.1; R.merges++;
  const mult = Math.min(R.combo, 6);
  if (t >= TIERS.length) {
    score(500, x, y); burst(x, y, 110, '#ffd84a'); burst(x, y, 60, '#ffffff'); sfx.star(); pearls(20); toast('Zwei Wale vereint!', 'Das gibt 500 Punkte und 20 Perlen.');
  } else {
    const b = phys.add({ t, x: clamp(x, TIERS[t].r * .72, W - TIERS[t].r * .72), y, vx: (p.vx + q.vx) * .3, vy: Math.min((p.vy + q.vy) * .3, 0) - 40, a: (p.a + q.a) / 2, w: (p.w + q.w) / 2, R: TIERS[t].r, r: TIERS[t].r * .7, wet: true });
    b.happy = 1.3; b.sv = 6; burst(x, y, TIERS[t].r, TIERS[t].col); score(PTS(t) * mult, x, y - TIERS[t].r * .4); discover(t); quest(t);
  }
  if (R.combo > 2) { float(x, y - 30, `${R.combo}er-Kette`, true); pearls(R.combo - 2); }
  sfx.merge(p.t, R.combo - 1); if (t > 4) { R.shake = Math.max(R.shake, t * .5); buzz(12 + t * 3); }
};
function score(n, x, y) {
  R.score += n; float(x, y, '+' + n); if (R.score > S.best) S.best = R.score;
  const i = STEPS.findLastIndex(v => R.score >= v); if (i > world) setWorld(i);
}
function pearls(n) { S.pearls += n; ui(); const e = $('pearls'); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
function discover(t) {
  R.top = Math.max(R.top, t); if (S.seen.includes(t)) return ui();
  S.seen.push(t); drawChain(); if (t > 3) { pearls(t); toast(`${TIERS[t].name} entdeckt!`, `Dafür bekommst du ${t} Perlen.`, t); setTimeout(sfx.star, 250); }
}
function quest(t) {
  const q = R.quest; if (!q || q.t !== t) return; q.got++;
  if (q.got >= q.need) { pearls(q.pay); toast('Auftrag erfüllt!', `Du bekommst ${q.pay} Perlen.`, q.t); R.quest = newQuest(); }
  ui();
}
function start(run) {
  phys.bodies.length = 0; parts = []; floats = []; rings = [];
  Object.assign(R, { on: true, over: false, paused: false, score: 0, shown: 0, cur: pick(), next: pick(), wait: .3, combo: 0, comboT: 0, danger: 0, mode: null, top: 0, merges: 0, quest: newQuest() });
  if (run) { const { bodies, ...rest } = run; Object.assign(R, rest); R.shown = R.score; for (const [t, x, y, a] of bodies) phys.add({ t, x, y, a, R: TIERS[t].r, r: TIERS[t].r, wet: true, age: 1 }); }
  setWorld(STEPS.findLastIndex(v => R.score >= v), true); show(null); ui(); save();
}
function drop() {
  if (!R.on || R.over || R.paused || R.wait > 0 || R.mode) return;
  const r = TIERS[R.cur].r;
  phys.add({ t: R.cur, x: clamp(pel.x, r + .5, W - r - .5) + rand(-.4, .4), y: holdY(), vy: 160, R: r, r, w: rand(-1, 1) });
  R.cur = R.next; R.next = pick(); R.wait = .5; S.tip = true; sfx.drop(); ui();
}
const holdY = () => -106 + TIERS[R.cur].r + pel.y;
function gameOver() {
  R.over = true; R.mode = null; R.shown = R.score; $('score').textContent = R.score.toLocaleString('de-DE'); ui(); S.games++; sfx.over(); buzz([60, 40, 90]);
  const record = R.score > 0 && R.score >= S.best; let i = 0;
  const popAll = () => {
    const b = phys.bodies[0];
    if (b) { phys.remove(b); burst(b.x, b.y, b.r, TIERS[b.t].col); if (i++ % 2 === 0) sfx.pop(); return setTimeout(popAll, Math.max(25, 80 - i * 2)); }
    $('o-score').textContent = R.score.toLocaleString('de-DE'); $('o-rec').textContent = record ? 'Das ist dein neuer Rekord!' : `Dein Rekord liegt bei ${S.best.toLocaleString('de-DE')}.`;
    $('o-pic').replaceChildren(icon(R.top, 260)); $('o-top').textContent = `Größtes Tier: ${TIERS[R.top].name}, nach ${R.merges} Verschmelzungen`; show('over');
  };
  save(); setTimeout(popAll, 900);
}
function power(k) {
  if (!R.on || R.over || R.paused) return;
  if (R.mode === k) { R.mode = null; return ui(); }
  if (S.pearls < COST[k] || !phys.bodies.length) { sfx.no(); toast(phys.bodies.length ? 'Zu wenig Perlen' : 'Das Becken ist noch leer', phys.bodies.length ? 'Perlen gibt es für Aufträge, Ketten und neue Tiere.' : 'Lass erst ein paar Tiere fallen.'); return; }
  if (k === 'wave') {
    S.pearls -= COST.wave; R.mode = null; sfx.wave(); R.shake = 9; buzz(120);
    for (let n = 0; n < 5; n++) setTimeout(() => { const s = n % 2 ? 1 : -1; for (const b of phys.bodies) { b.vx += s * rand(180, 380); b.vy -= rand(120, 330) * clamp((b.y + 40) / 200, 0, 1); b.w += rand(-5, 5); b.happy = .5; } for (let i = 0; i < 41; i++) wv[i] += s * (i - 20) * 14; }, n * 190);
  } else R.mode = k;
  ui();
}
function useOn(b) {
  const k = R.mode; if (!b) { R.mode = null; return ui(); }
  if (k === 'grow' && b.t === TIERS.length - 1) { sfx.no(); return; }
  S.pearls -= COST[k]; R.mode = null; phys.remove(b); burst(b.x, b.y, b.r, k === 'net' ? '#ffffff' : '#ffd84a');
  if (k === 'net') sfx.pop(); else { const t = b.t + 1; phys.add({ t, x: b.x, y: b.y, a: b.a, R: TIERS[t].r, r: b.r, wet: true, happy: 1.3, sv: 6 }); sfx.star(); discover(t); quest(t); }
  ui(); save();
}

// ---------- Oberfläche ----------
let toastT;
function toast(a, b, t) {
  const e = $('toast'); $('t-a').textContent = a; $('t-b').textContent = b; $('t-pic').replaceChildren(...(t === undefined ? [] : [icon(t, 120)]));
  e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600);
}
function put(el, t) { if (el.dataset.t !== String(t)) { el.dataset.t = t; el.replaceChildren(icon(t, 128)); } }
function ui() {
  $('best').textContent = S.best.toLocaleString('de-DE'); $('pearl-n').textContent = S.pearls;
  put($('next'), R.next); const q = R.quest;
  if (q) { put($('q-pic'), q.t); $('q-txt').textContent = `${TIERS[q.t].name} ${q.got}/${q.need}`; $('q-pay').textContent = '+' + q.pay; $('quest').setAttribute('aria-label', `Auftrag: ${q.need} mal ${TIERS[q.t].name} erschaffen, ${q.got} geschafft, Belohnung ${q.pay} Perlen`); }
  for (const k in COST) { $(k).classList.toggle('poor', S.pearls < COST[k]); $(k).setAttribute('aria-pressed', R.mode === k); }
  $('hint').textContent = R.mode ? HELP[R.mode] : ''; $('hint').classList.toggle('on', !!R.mode);
}
function drawChain() {
  $('chain').replaceChildren(...TIERS.map((a, i) => { const s = document.createElement('span'), ok = S.seen.includes(i); s.append(icon(i, 96, ok)); s.className = ok ? '' : 'dark'; s.title = ok ? a.name : 'Noch nicht entdeckt'; return s; }));
  $('album-grid').replaceChildren(...TIERS.map((a, i) => { const s = document.createElement('figure'), n = document.createElement('figcaption'), ok = S.seen.includes(i); n.textContent = ok ? a.name : 'Unentdeckt'; s.append(icon(i, 160, ok), n); s.className = ok ? '' : 'dark'; return s; }));
}
let opened = null;
function show(id) {
  opened = id; for (const d of document.querySelectorAll('.sheet')) d.hidden = d.id !== id;
  document.body.classList.toggle('modal', !!id); document.body.classList.toggle('title', id === 'home');
  for (const e of [$('top'), $('bottom')]) e.inert = !!id;
  if (id) $('toast').classList.remove('on');
  if (id) $(id).querySelector('.go, button')?.focus({ preventScroll: true, focusVisible: false }); else cv.focus({ preventScroll: true });
}
function pause(on) { if (!R.on || R.over) return; R.paused = on; show(on ? 'menu' : null); if (on) save(); }
function toggles() { for (const k of ['sound', 'music']) for (const b of document.querySelectorAll(`[data-t=${k}]`)) b.setAttribute('aria-checked', opts[k]); }

let back = null; const on = (id, f) => $(id).addEventListener('click', () => { unlock(); f(); });
on('play', () => S.run ? start(S.run) : start()); on('fresh', () => start());
on('pause', () => pause(true)); on('resume', () => pause(false)); on('restart', () => start()); on('again', () => start());
for (const b of document.querySelectorAll('[data-album]')) b.addEventListener('click', () => { back = opened; show('album'); });
on('album-x', () => show(back));
for (const k in COST) on(k, () => power(k));
for (const b of document.querySelectorAll('.sw')) b.addEventListener('click', () => { opts[b.dataset.t] = !opts[b.dataset.t]; unlock(); apply(); toggles(); save(); });

const toW = e => [(e.clientX - g.x) / g.s, (e.clientY - g.y) / g.s];
let held = false;
cv.addEventListener('pointerdown', e => {
  unlock(); if (!R.on || R.over || R.paused) return; const [x, y] = toW(e);
  if (R.mode) { let hit = null, d = 14; for (const b of phys.bodies) { const q = Math.hypot(b.x - x, b.y - y) - b.r; if (q < d) { d = q; hit = b; } } return useOn(hit); }
  held = true; pel.tx = x; try { cv.setPointerCapture(e.pointerId); } catch {}
});
cv.addEventListener('pointermove', e => { if (R.on && !R.mode && (held || e.pointerType === 'mouse')) pel.tx = toW(e)[0]; });
cv.addEventListener('pointerup', () => { if (held) { held = false; pel.x = clampX(pel.tx); drop(); } });
cv.addEventListener('pointercancel', () => held = false);
const keys = {};
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (opened === 'album') return show(back); if (opened === 'menu') return pause(false); if (R.mode) { R.mode = null; return ui(); } return pause(true); }
  if (opened || e.target.closest('button')) return; keys[e.key] = 1;
  if ([' ', 'ArrowDown', 'Enter'].includes(e.key) && !e.repeat) { e.preventDefault(); unlock(); drop(); }
  if (e.key.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => delete keys[e.key]);
addEventListener('blur', () => { for (const k in keys) delete keys[k]; });
document.addEventListener('visibilitychange', () => { sleep(document.hidden); if (document.hidden) { if (opened === null) pause(true); save(); } });
addEventListener('pagehide', save); setInterval(() => { if (R.on && !R.paused) save(); }, 4000);
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 60); });
const clampX = x => { const r = TIERS[R.cur].r; return clamp(x, r + 1, W - r - 1); };

// ---------- Simulation ----------
function tick(dt) {
  time += dt; fade = Math.min(1, fade + dt / 1.6);
  if (!R.paused) phys.update(dt);
  for (const b of phys.bodies) {
    if (!b.wet && b.y > 0) { b.wet = true; const k = clamp(b.r / 45, .2, 1); splash(b.x, k); bubbles(b.x, b.y + 8, b.r, 8); sfx.splash(k); b.vy *= .62; }
    b.happy = Math.max(0, (b.happy || 0) - dt);
  }
  for (let i = 0; i < 41; i++) { const l = wave[Math.max(0, i - 1)], r = wave[Math.min(40, i + 1)]; wv[i] += ((l + r - 2 * wave[i]) * 260 - wave[i] * 26 - wv[i] * 1.9) * dt; }
  for (let i = 0; i < 41; i++) wave[i] = clamp(wave[i] + wv[i] * dt, -16, 16);
  parts = parts.filter(p => {
    p.life -= dt; if (p.k === 'bub') { p.vx *= .94; p.vy += (-90 - p.r * 9 - p.vy) * dt * 4; p.x += Math.sin(time * 7 + p.r * 9) * .3; if (p.y < 0) p.life = 0; }
    else if (p.k === 'drop') { p.vy += 700 * dt; if (p.vy > 0 && p.y > 0) p.life = 0; } else { p.vx *= .93; p.vy *= .93; }
    p.x += p.vx * dt; p.y += p.vy * dt; if (p.k !== 'bit') p.x = clamp(p.x, 2, W - 2); return p.life > 0;
  });
  floats = floats.filter(f => (f.t += dt) < 1.1); rings = rings.filter(r => (r.t += dt) < .5);
  if (Math.random() < dt * 1.6) parts.push({ k: 'bub', x: rand(8, W - 8), y: H - 4, vx: 0, vy: 0, r: rand(1.5, 4), life: 8 });
  R.shake *= Math.exp(-dt * 6); R.comboT -= dt;
  pel.y = Math.sin(time * 2.6) * 2.5;
  if (!R.on || R.over) { pel.tx = W / 2 + Math.sin(time * .7) * 90; }
  if (keys.ArrowLeft) pel.tx = pel.x - 26; if (keys.ArrowRight) pel.tx = pel.x + 26;
  if (R.paused) return;
  pel.tx = clampX(pel.tx); const dx = pel.tx - pel.x; pel.x += dx * (1 - Math.exp(-dt * 17));
  if (pel.x < W * .36) pel.dir = 1; else if (pel.x > W * .64) pel.dir = -1; else if (Math.abs(dx) > 14) pel.dir = Math.sign(dx);
  if (!R.on || R.over) return;
  R.wait -= dt;
  let danger = false; for (const b of phys.bodies) { if (b.age > .9 && b.touch && b.y - b.r < -3) { b.out += dt; danger = true; if (b.out > 2.6) { gameOver(); return; } } else b.out = Math.max(0, b.out - dt * 2); }
  R.danger = clamp(R.danger + (danger ? dt * 2.5 : -dt * 2.5), 0, 1);
  if (R.shown !== R.score) { R.shown += Math.max(1, Math.ceil((R.score - R.shown) * .15)); if (R.shown > R.score) R.shown = R.score; }
  const s = R.shown.toLocaleString('de-DE'); if ($('score').textContent !== s) $('score').textContent = s;
}

// ---------- Zeichnen ----------
const waveY = x => { const f = clamp(x / W * 40, 0, 39.99), i = f | 0; return wave[i] + (wave[i + 1] - wave[i]) * (f - i) + Math.sin(x * .035 + time * 1.9) * 1.6 + Math.sin(x * .06 - time * 1.3); };
function animal(b, x, y, mood) {
  const [art, shade] = sprites[b.t], k = b.r / TIERS[b.t].r, d = art.width / dpr / g.s * k, q = clamp(b.sq, -.2, .2) + (calm.matches ? 0 : Math.sin(time * 2 + b.seed) * .006);
  ctx.save(); ctx.translate(x, y + b.r * q * .6); ctx.scale(1 + q, 1 - q);
  ctx.save(); ctx.rotate(b.a); ctx.drawImage(art, -d / 2, -d / 2, d, d); ctx.scale(b.r, b.r);
  const ang = Math.atan2(pel.y - 90 - y, pel.x - x) - b.a; drawFace(ctx, b.t, mood, (time * .9 + b.seed) % 4 < .13 ? 1 : 0, Math.cos(ang), Math.sin(ang)); ctx.restore();
  ctx.drawImage(shade, -d / 2, -d / 2, d, d); ctx.restore();
}
function draw() {
  const { s, x: gx, y: gy } = g, A = cache(world), B = fade < 1 ? cache(prev) : null, P = WORLDS[world], Q = WORLDS[prev], e = fade * fade * (3 - 2 * fade), mc = (a, b) => B ? mix(b, a, e) : a;
  const layer = k => { if (B) ctx.drawImage(B[k], 0, 0, vw, vh); ctx.globalAlpha = B ? e : 1; ctx.drawImage(A[k], 0, 0, vw, vh); ctx.globalAlpha = 1; };
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); layer('sky');
  const cc = mc(P.cloud, Q.cloud); ctx.globalAlpha = .9;
  [[.1, .17, .8], [.55, .1, .6], [.86, .27, .95], [.33, .33, .5]].forEach(([x, y, k], i) => { const span = vw + 260; cloud(ctx, (x * span + time * (5 + i * 2)) % span - 130, vh * y, k * clamp(vw / 1000, .5, 1), cc); });
  ctx.globalAlpha = 1; layer('land');

  const sh = calm.matches ? 0 : R.shake; ctx.translate(gx + Math.sin(time * 61) * sh, gy + Math.cos(time * 53) * sh * .6); ctx.scale(s, s);
  // Wasser
  const surf = off => { ctx.beginPath(); ctx.moveTo(-5, waveY(0) + off); for (let x = 0; x <= W; x += 9) ctx.lineTo(x, waveY(x) + off); ctx.lineTo(W + 5, waveY(W) + off); };
  surf(0); ctx.lineTo(W + 5, H + 4); ctx.lineTo(-5, H + 4); ctx.closePath();
  const wg = ctx.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, mc(P.water[0], Q.water[0])); wg.addColorStop(1, mc(P.water[1], Q.water[1])); ctx.fillStyle = wg; ctx.fill();
  ctx.save(); ctx.clip();
  const rg = ctx.createLinearGradient(0, 0, 0, H * .95); rg.addColorStop(0, 'rgba(255,255,255,.3)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = rg;
  for (let i = 0; i < 5; i++) { const x = i * 88 - 30 + Math.sin(time * .4 + i * 2) * 16, w = 20 + Math.sin(time * .7 + i) * 8; ctx.beginPath(); ctx.moveTo(x + 40, -10); ctx.lineTo(x + 40 + w, -10); ctx.lineTo(x + w * 2 - 30, H); ctx.lineTo(x - 40, H); ctx.fill(); }
  if (B) ctx.drawImage(B.reef, 0, 0, W, H); ctx.globalAlpha = B ? e : 1; ctx.drawImage(A.reef, 0, 0, W, H); ctx.globalAlpha = 1;
  ctx.lineCap = 'round'; for (const [x, h, c] of [[150, 120, '#2fae7a'], [163, 90, '#5fcf7d'], [205, 140, '#2fae7a'], [218, 84, '#5fcf7d'], [16, 170, '#2fae7a'], [345, 190, '#5fcf7d']]) {
    ctx.beginPath(); ctx.moveTo(x, H); for (let k = 1; k <= 8; k++) ctx.lineTo(x + Math.sin(time * 1.1 + k * .7 + x) * k * 1.5, H - h * k / 8); ctx.strokeStyle = c; ctx.globalAlpha = .55; ctx.lineWidth = 7; ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.restore();

  // Ziellinie
  const live = R.on && !R.over, showHeld = !R.over && (R.wait <= .22 || !R.on);
  if (live && !R.mode && showHeld) {
    const r = TIERS[R.cur].r; let end = H - r; for (const b of phys.bodies) { const d = Math.abs(b.x - pel.x), q = b.r + r; if (d < q) end = Math.min(end, b.y - Math.sqrt(q * q - d * d)); }
    ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let y = holdY() + r + 12 + (time * 26) % 15; y < end; y += 15) { ctx.beginPath(); ctx.arc(pel.x, y, 2.1, 0, T); ctx.fill(); }
    if (end > 0) { ctx.beginPath(); ctx.arc(pel.x, end, r, 0, T); ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  // Tiere
  for (const b of phys.bodies) {
    animal(b, b.x, b.y, b.happy > 0 ? 1 : b.out > .3 || b.vy > 420 || R.over ? 2 : 0);
    if (R.mode) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 1.5, 0, T); ctx.setLineDash([7, 6]); ctx.lineDashOffset = -time * 24; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]); }
  }
  // Wasseroberfläche davor
  ctx.lineWidth = 9; surf(4.5); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.stroke(); ctx.lineWidth = 3; surf(0); ctx.strokeStyle = '#ffffff'; ctx.stroke();
  if (R.danger > 0) { surf(0); ctx.globalAlpha = R.danger * (.65 + Math.sin(time * 11) * .35); ctx.lineWidth = 5; ctx.strokeStyle = '#ff3b3b'; ctx.stroke(); ctx.globalAlpha = 1; }
  for (const p of parts) {
    ctx.globalAlpha = Math.min(1, p.life * 2.5); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, T);
    if (p.k === 'bub') { ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1; ctx.stroke(); } else { ctx.fillStyle = p.col || '#dffcff'; ctx.fill(); }
  }
  for (const r of rings) { const k = r.t / .5; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * (.8 + k * .8), 0, T); ctx.strokeStyle = r.col; ctx.lineWidth = 9 * (1 - k) + .5; ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.drawImage(g.glass, -g.pad / s, -RIM - g.pad / s, g.glass.width / dpr / s, g.glass.height / dpr / s);
  // Pelikan mit Tier (auf dem Startbild steht dort der Titel)
  if (R.on && showHeld) { const r = TIERS[R.cur].r, k = R.on ? clamp((.22 - R.wait) / .2, .1, 1) : 1; animal({ t: R.cur, r: r * k, a: Math.sin(time * 2.6) * .07, sq: 0, seed: 1 }, pel.x, holdY() - r + r * k, R.danger > .5 ? 2 : 0); }
  if (R.on) { ctx.save(); ctx.translate(pel.x, -106 + pel.y); ctx.scale(.94, .94); drawPelican(ctx, time, pel.dir, R.danger > .5 || R.over, showHeld); ctx.restore(); }
  // Punkte
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const f of floats) { const k = f.t / 1.1, z = Math.min(1, f.t * 9); ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); ctx.font = `800 ${(f.big ? 32 : 23) * z}px Grandstander, sans-serif`; const x = clamp(f.x, f.big ? 84 : 40, W - (f.big ? 84 : 40)), y = Math.max(f.y - k * 44 - (f.big ? 24 : 0), -70); ctx.lineWidth = 6; ctx.strokeStyle = '#0d3a56'; ctx.strokeText(f.txt, x, y); ctx.fillStyle = f.big ? '#ffd84a' : '#fff'; ctx.fillText(f.txt, x, y); }
  ctx.globalAlpha = 1;
}
function frame(t) {
  const dt = Math.min((t - last) / 1000 || .016, .05); last = t; tick(dt); draw(); requestAnimationFrame(frame);
}

// ---------- Start ----------
R.cur = 4; R.next = 2; drawChain(); toggles(); ui(); resize(); 
for (const [t, x, y] of [[8, 278, 348], [7, 70, 360], [5, 176, 230], [6, 62, 225], [3, 320, 220], [4, 250, 190], [2, 120, 130], [1, 190, 120], [0, 300, 150]]) phys.add({ t, x, y, R: TIERS[t].r, r: TIERS[t].r, wet: true });
for (let i = 0; i < 900; i++) phys.step(1 / 300);
for (const b of phys.bodies) b.a = rand(-.2, .2);
if (S.run) { $('play').textContent = 'Weiterspielen'; $('fresh').hidden = false; }
$('h-best').textContent = S.best ? `Dein Rekord: ${S.best.toLocaleString('de-DE')} Punkte` : ''; show('home');
document.fonts?.ready.then(resize); requestAnimationFrame(frame);
