// art/mobs.js — ชิ้นส่วนคนตัวเล็กหัวโต (คนในเมือง) และภาพสำรองของมอน
// มอน 42 ตัวมีชุดเดียวทั้งเกม อยู่ที่ game/mobs (AldriaMobs) ไม่มีภาพมอนในโฟลเดอร์นี้   ชื่อไฟล์คงเดิมเพราะหน้าทดลองของใบอื่นโหลดอยู่
(function (root) {
  const A = root.AldriaMaps;
  const eyes = (p, x, y, d, s, sleepy) => { if (sleepy) p.path(`M${x - d - 5} ${y}q5 4 10 0M${x + d - 5} ${y}q5 4 10 0`, null, 3); else for (const e of [-d, d]) p.ell(x + e, y, 5 * s, 6 * s, '#fff', 2.5).dot(x + e + 1.5, y + 0.5, 2.4 * s, A.LINE, 0); };
  // คนตัวเล็กหัวโต: o = { body, trim, skin, head(p), legs, back(p), front(p), arm }
  const fig = o => p => {
    if (o.back) o.back(p); if (o.robe) p.path('M-17 -44L17 -44Q24 -20 27 -1Q0 8 -27 -1Q-24 -20 -17 -44Z', o.body); else { p.path('M-14 -22L-15 -2L-3 -2L-1 -20L3 -20L6 -2L18 -2L14 -22Z', o.legs || '#4a3b4a'); p.path('M-17 -46L17 -46L18 -18Q0 -10 -18 -18Z', o.body); }
    if (o.trim) p.path('M-17 -30Q0 -23 17 -30', null, 5, o.trim); p.path('M-15 -42Q-25 -34 -23 -22', null, 11).path('M-15 -42Q-25 -34 -23 -22', null, 5, o.arm || o.body); if (o.head) p.at(0, -46, 1, o.head); if (o.front) o.front(p); p.path('M14 -42Q25 -36 24 -24', null, 11).path('M14 -42Q25 -36 24 -24', null, 5, o.arm || o.body); };
  const face = (c, more) => p => { p.dot(0, -17, 20, c); if (more) more(p); };
  const helm = (c, d, plume) => p => { if (plume) p.path('M-4 -36Q-22 -62 -34 -40Q-30 -26 -16 -28Z', plume); p.path('M-20 -4L-21 -24Q-20 -40 0 -41Q20 -40 21 -24L20 -4Q0 4 -20 -4Z', c).path('M-12 -20L18 -20L18 -13L-12 -13Z', d, 3); };
  const cowboy = c => p => p.path('M-32 -30Q0 -20 32 -32Q26 -40 16 -40Q14 -58 0 -54Q-14 -58 -16 -39Q-28 -38 -32 -30Z', c).path('M-16 -40Q0 -33 16 -41', null, 5, '#7a2d25');

  // ภาพนิ่งที่ตัววาดใช้เองเมื่อเกมไม่ได้ส่งช่อง mob หรือช่องนั้นคืน false: โหลด game/mobs ไว้ = ตัวจริงท่ายืน, ไม่ได้โหลด = ก้อนเงา
  const R0 = { normal: 26, elite: 44, miniboss: 58, boss: 110 };
  class Mobs extends A.Memo {
    make(name, gold) { const M = root.AldriaMobs; if (!M || !M.DEFS || !M.DEFS[name]) return null; if (!this.set) this.set = new M.MobSet(1, this.scale); return this.set.make(name, gold ? { elite: true } : {}); }
    // ขนาดเป็นพิกเซลโลก: r รัศมีเงา, top ความสูง
    info(name, kind) { const id = name + kind; let s = this.c.get(id); if (!s) { const v = this.make(name), r = R0[kind] || 26; this.c.set(id, s = v ? { real: true, r: v.r, top: v.h, glow: v.glow } : { r, top: r * 1.8 }); } return s; }
    // รูปแบบเดิม หน้าทดลองเสียง (game/audio) ใช้อยู่: drawImage(img, -ax, -ay, w, h)
    get(name, kind) { const id = 'get|' + name + kind; let s = this.c.get(id); if (!s) { const f = this.frame(name, kind, 1, 0); this.c.set(id, s = Object.assign({ ax: f.l, ay: f.up, w: f.l + f.r, h: f.up + f.dn, fly: 0 }, this.info(name, kind))); s.img = f.img; } return s; }
    // หนึ่งจังหวะ: face 1 ขวา -1 ซ้าย, phase -2..2
    frame(name, kind, face, phase, gold) {
      return this.take([name, kind, face, phase, gold ? 1 : 0].join('|'), () => {
        const v = this.make(name, gold || kind === 'elite'), r = R0[kind] || 26; if (v) { v.face(face > 0 ? 0.4 : 2.7); v.st.t = (phase + 2.5) / 5 * v.st.dur; v.time = (phase + 2) / 5; const w = v.r * 2.4 + 40; return A.bake(this.scale, [-w, -v.h * 1.5 - 60, w, 50], g => v.draw(g, 0, 0, 1)); }
        return A.bake(this.scale, [-r * 1.3, -r * 2.2, r * 1.3, r * 0.4], g => { const p = new A.Pen(g), q = 1 + phase * 0.02; g.scale(face / q, q); p.path(`M${-r} 0Q${-r * 1.1} ${-r * 1.8} 0 ${-r * 1.8}Q${r * 1.1} ${-r * 1.8} ${r} 0Q0 ${r * 0.3} ${-r} 0Z`, gold ? '#ffd34e' : '#5b5168'); eyes(p, r * 0.15, -r * 0.95, r * 0.3, r / 26); });
      });
    }
  }

  Object.assign(A, { figKit: { fig, face, cowboy, helm }, Mobs });
})(typeof self !== 'undefined' ? self : this);
