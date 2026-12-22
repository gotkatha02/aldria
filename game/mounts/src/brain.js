// brain.js: จูงเดิน กับตอนลงแล้ววิ่งจากไป  ไม่แตะ DOM
(function (root) {
  const X = root.AldriaMounts, GAP = 92;
  // เดินตามรอยเท้าผู้เล่น จึงไม่มีทางเดินทะลุกำแพง   L.step(dt, x, y) แล้ว L.x L.y คือที่อยู่ของสัตว์
  class Lead {
    constructor(m, x, y, dir) { this.m = m; this.x = x; this.y = y; this.path = [[x, y]]; if (dir !== undefined) m.face(dir, true); }
    step(dt, x, y) {
      const P = this.path, e = P[P.length - 1]; if (Math.hypot(e[0] - x, e[1] - y) > 1200) { this.path = [[x, y]]; this.x = x; this.y = y; return this; } if (Math.hypot(e[0] - x, e[1] - y) > 8) P.push([x, y]);
      let left = Math.hypot(P[0][0] - this.x, P[0][1] - this.y); for (let i = 1; i < P.length; i++) left += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const x0 = this.x, y0 = this.y, far = left - GAP, sp = far <= 0 ? 0 : Math.min(far * 5, 620); let go = Math.min(sp * dt, Math.max(0, far));
      while (go > 0 && P.length) { const dx = P[0][0] - this.x, dy = P[0][1] - this.y, d = Math.hypot(dx, dy); if (d <= go) { this.x = P[0][0]; this.y = P[0][1]; go -= d; if (P.length > 1) P.shift(); else break; } else { this.x += dx / d * go; this.y += dy / d * go; go = 0; } }
      const vx = (this.x - x0) / dt, vy = (this.y - y0) / dt; if (Math.hypot(vx, vy) > 12) this.m.face(Math.atan2(vy, vx)); this.m.update(dt, vx, vy); return this;
    }
  }
  // ลงแล้ว: วิ่งต่อไปข้างหน้าพร้อมหดหายในฝุ่น
  class Leave { constructor(m, x, y) { this.m = m; this.x = x; this.y = y; this.t = 0; this.g0 = m.grow || 1; m.burst(10); } step(dt) { this.t += dt; const m = this.m, u = this.t / 0.42, v = 260 * (1 - 0.4 * u), c = Math.cos(m.dir), s = Math.sin(m.dir); m.grow = Math.max(0.02, this.g0 * (1 - Math.max(0, u - 0.25) / 0.75)); this.x += c * v * dt; this.y += s * v * dt; m.update(dt, c * v, s * v); return this.t < 0.42; } }
  Object.assign(X, { Lead, Leave, GAP });
})(typeof self !== 'undefined' ? self : globalThis);
