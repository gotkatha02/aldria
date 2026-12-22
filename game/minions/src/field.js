// field.js — AldriaMinions.field: กติกาของที่ยืนหรือวางรออยู่ในสนาม (กับดัก 3 แบบ และหุ่นรบ)  ไม่แตะ DOM ไม่รู้จักเกม
//   const F = AldriaMinions.field.create();  F.place({ gem, x, y, dmg, max });  F.step(dt, ศัตรู) -> กับดักที่ทำงานในก้าวนี้
(function (root) {
  const M = root.AldriaMinions = root.AldriaMinions || {};
  const CFG = {
    ARM: 0.35,            // วางแล้วกี่วินาทีถึงพร้อมทำงาน
    STEP: 26,             // เหยียบใกล้จุดกลางเท่านี้ (บวกรัศมีตัวศัตรู)
    LIFE: 45,             // ไม่มีใครเหยียบก็หมดอายุ
    MAX: 3,               // ข้อมูลเจมที่ไม่ได้บอกจำนวน ใช้เท่ากับดักระเบิด
    BLAST: { circle_s: 120, circle_m: 200, circle_l: 320 },
    TAUNT_R: 240, TAUNT_EVERY: 2.5, TAUNT_FOR: 2.7,           // หุ่นยั่วยุ บอสไม่หลงกล
    REST: 4, HEAL: 0.05,                                      // ไม่โดนตี 4 วิ ซ่อมตัวเอง 5% ต่อวิ เหมือนผู้เล่น
  };
  const maxOf = g => { const m = /มีได้\s*(\d+)/.exec((g && (g.desc || g.description)) || ''); return m ? +m[1] : CFG.MAX; };
  const inside = (e, x, y, r) => Math.hypot(e.x - x, e.y - y) <= r + (e.r || 0);
  class Field {
    constructor() { this.traps = []; this.next = 1; }
    of(gem) { return this.traps.filter(t => t.gem === gem && !t.sprung); }
    // เกินจำนวนแล้วอันเก่าสุดหายไป   คืน { trap, old }
    place(o) { const mine = this.of(o.gem), max = o.max || CFG.MAX; let old = null; if (mine.length >= max) { old = mine[0]; old.sprung = true; old.gone = true; } const trap = { id: this.next++, gem: o.gem, x: o.x, y: o.y, r: o.r || 120, dmg: o.dmg || 0, data: o.data, t: 0, sprung: false }; this.traps.push(trap); this.sweep(); return { trap, old }; }
    armed(t) { return !t.sprung && t.t >= CFG.ARM; }
    // ศัตรู = [{ x, y, r }]  คืนกับดักที่มีตัวเหยียบ แต่ละอันทำงานครั้งเดียว
    step(dt, foes) { const out = []; for (const t of this.traps) { if (t.sprung) continue; t.t += dt; if (t.t > CFG.LIFE) { t.sprung = t.gone = true; continue; } if (this.armed(t) && foes.some(e => inside(e, t.x, t.y, CFG.STEP))) { t.sprung = true; out.push(t); } } this.sweep(); return out; }
    // จุดระเบิดทุกอันพร้อมกัน แม้ยังไม่มีใครเหยียบ
    blow(bonus) { const L = this.traps.filter(t => !t.sprung); for (const t of L) { t.sprung = true; t.dmg *= 1 + (bonus || 0); } this.sweep(); return L; }
    // จำนวนศัตรูในวงระเบิดของกับดักที่ยังรออยู่
    caught(foes) { const s = new Set(); for (const t of this.traps) if (!t.sprung) foes.forEach((e, i) => { if (inside(e, t.x, t.y, t.r)) s.add(i); }); return s.size; }
    sweep() { this.traps = this.traps.filter(t => !t.sprung); }
  }
  // หุ่นรบ: ใครถูกยั่วยุในก้าวนี้ และซ่อมตัวเมื่อไม่โดนตี   d = { hp, maxHp, x, y, tauntT, quiet, last }
  function doll(d, dt, foes) {
    const out = { taunt: null }; if (d.last !== undefined && d.hp < d.last - 1e-9) d.quiet = 0; else d.quiet = (d.quiet || 0) + dt; if (d.quiet > CFG.REST) d.hp = Math.min(d.maxHp, d.hp + d.maxHp * CFG.HEAL * dt); d.last = d.hp;
    d.tauntT = (d.tauntT === undefined ? 0.3 : d.tauntT) - dt; if (d.tauntT <= 0) { d.tauntT = CFG.TAUNT_EVERY; out.taunt = foes.filter(e => !e.boss && inside(e, d.x, d.y, CFG.TAUNT_R)); } return out;
  }
  M.field = { CFG, Field, create: () => new Field(), maxOf, doll };
})(typeof self !== 'undefined' ? self : globalThis);
