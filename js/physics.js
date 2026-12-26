// Kleine Kreisphysik (positionsbasiert, viele kleine Schritte): stabil beim Stapeln, mit Rollen und Reibung.
export const W = 360, H = 430;
const G = 1500, SUB = 1 / 300, MU = .35, REST = .16;

export class Physics {
  constructor() { this.bodies = []; this.acc = 0; this.onMerge = () => {}; this.onHit = () => {}; }
  add(o) {
    const b = { x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, t: 0, R: 10, r: 10, age: 0, out: 0, sq: 0, sv: 0, mood: 0, wet: false, seed: Math.random() * 100, ...o };
    this.bodies.push(b); return b;
  }
  remove(b) { const i = this.bodies.indexOf(b); if (i >= 0) this.bodies.splice(i, 1); b.dead = true; }
  update(dt) {
    this.acc = Math.min(this.acc + dt, .05);
    while (this.acc >= SUB) { this.step(SUB); this.acc -= SUB; }
  }
  step(h) {
    const B = this.bodies, C = [];
    for (const b of B) {
      b.age += h; if (b.r < b.R) b.r = Math.min(b.R, b.r + b.R * h * 2);
      b.vy += G * h; const k = b.y > 0 ? .9992 : 1; b.vx *= k; b.vy *= k; b.w *= .998;
      b.px = b.x; b.py = b.y; b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h; b.m = b.r * b.r;
    }
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < B.length; i++) {
        const p = B[i];
        for (let j = i + 1; j < B.length; j++) {
          const q = B[j], dx = q.x - p.x, dy = q.y - p.y, R = p.r + q.r, d2 = dx * dx + dy * dy;
          if (d2 >= R * R) continue;
          const d = Math.sqrt(d2) || .01, nx = dx / d, ny = dy / d, c = Math.min((R - d) * .85, 1.2), s = 1 / (p.m + q.m);
          p.x -= nx * c * q.m * s; p.y -= ny * c * q.m * s; q.x += nx * c * p.m * s; q.y += ny * c * p.m * s;
          if (!it) C.push([p, q, nx, ny, c]);
        }
        if (p.x < p.r) { if (!it) C.push([p, null, -1, 0, p.r - p.x]); p.x = p.r; }
        if (p.x > W - p.r) { if (!it) C.push([p, null, 1, 0, p.x - W + p.r]); p.x = W - p.r; }
        if (p.y > H - p.r) { if (!it) C.push([p, null, 0, 1, p.y - H + p.r]); p.y = H - p.r; }
      }
    }
    for (const b of B) { b.ox = b.vx; b.oy = b.vy; b.vx = (b.x - b.px) / h; b.vy = (b.y - b.py) / h; b.touch = false;
      // Wachsende Tiere schieben Nachbarn weg, schleudern sie aber nicht aus dem Becken
      const v = Math.hypot(b.vx, b.vy), max = Math.max(Math.hypot(b.ox, b.oy), 130); if (v > max) { b.vx *= max / v; b.vy *= max / v; }
    }
    let merges;
    for (const [p, q, nx, ny, pen] of C) {
      p.touch = true; if (q) q.touch = true;
      const ip = 1 / p.m, iq = q ? 1 / q.m : 0, qx = q ? q.vx : 0, qy = q ? q.vy : 0;
      // Rückprall
      const pre = (p.ox - (q ? q.ox : 0)) * nx + (p.oy - (q ? q.oy : 0)) * ny;
      if (pre > 60) {
        const j = pre * REST / (ip + iq); p.vx -= nx * j * ip; p.vy -= ny * j * ip; if (q) { q.vx += nx * j * iq; q.vy += ny * j * iq; }
        if (pre > 110) { this.onHit(p, q, pre); const k = Math.min(pre / 900, .5); p.sv += k * 7; if (q) q.sv += k * 5; }
      }
      // Reibung mit Rollen
      const tx = -ny, ty = nx, vt = (p.vx - qx) * tx + (p.vy - qy) * ty + p.w * p.r + (q ? q.w * q.r : 0);
      const max = MU * Math.max(pen / h, 2) / (ip + iq), jt = Math.max(-max, Math.min(max, vt / (3 * (ip + iq))));
      p.vx -= tx * jt * ip; p.vy -= ty * jt * ip; p.w -= 2 * jt * ip / p.r;
      if (q) { q.vx += tx * jt * iq; q.vy += ty * jt * iq; q.w -= 2 * jt * iq / q.r; if (p.t === q.t && !p.dead && !q.dead && p.age > .06 && q.age > .06) (merges ??= []).push([p, q]); }
    }
    for (const b of B) {
      const v = Math.hypot(b.vx, b.vy); if (v > 1500) { b.vx *= 1500 / v; b.vy *= 1500 / v; }
      b.sv += (-b.sq * 420 - b.sv * 16) * h; b.sq += b.sv * h;
    }
    if (merges) for (const [p, q] of merges) if (!p.dead && !q.dead) { this.remove(p); this.remove(q); this.onMerge(p, q); }
  }
}
