// demo/fight.js — การต่อสู้จำลองของหน้าทดลอง (ตัวเลขสมมติ เกมจริงใช้ของตัวเอง)
// ดูไฟล์นี้เป็นตัวอย่าง: ใช้ผลของ Spots แต่ละช่องยังไง (apply) และสั่งท่าของมอนจริง (AldriaMobs) กับอัศวิน (AldriaHeroes) ยังไง
(function (root) {
  const A = root.AldriaMaps, C = A.CONFIG, hyp = Math.hypot, LIFE = { normal: 2, elite: 45, miniboss: 90, boss: 260 }, TOUCH = { normal: 5, elite: 9, miniboss: 12, boss: 15 }, REACH = 150;
  class Fight {
    // ui = { say(ข้อความ), loot(ของที่ตก), down() }   make(ชื่อ, เรืองทอง) = ตัวมอนจาก AldriaMobs
    constructor(map, spots, ui, make) { this.map = map; this.spots = spots; this.ui = ui; this.make = make; this.awake = new Set(); this.goals = new Map(); this.dead = []; this.gone = []; this.fx = []; this.allies = []; this.buffs = []; this.hp = 100; this.atk = 0; this.hurtT = 9; this.safeT = 0; this.dodgeCd = 0; this.dash = null; this.field = null; this.fieldT = 0; this.kills = 0; }
    set() { const s = { move: 1, attackSpeed: 1, area: 1, size: 1 }; for (const b of this.buffs) for (const k in b.set) s[k] = typeof b.set[k] === 'number' && s[k] !== undefined && k !== 'dodgeCd' ? s[k] * b.set[k] : b.set[k]; return s; }
    // ---- ผลจาก start / tick / done ----
    apply(out, p) {
      for (const m of out.spawn) this.awake.add(m); for (const m of out.gone) { this.awake.delete(m); this.pop(m.x, m.y, '#cbb8e6'); } this.buffs = out.buffs; this.goals.clear(); for (const g of out.goals) this.goals.set(g.id, g);
      for (const h of out.hits) { this.fx.push({ k: 'boom', x: h.x, y: h.y, r: h.r, t: 0, d: 0.42, c: h.player ? '#ff6ad0' : '#ff9a3c' }); if (h.player && hyp(p.x - h.x, p.y - h.y) < h.r + 10 && !this.dash) this.hurt(h.player * 100); for (const m of this.awake) if (hyp(m.x - h.x, m.y - h.y) < h.r + 16) this.strike(m, (m.kind === 'normal' ? h.mob : h.big) * this.life(m)); }
      for (const q of out.pull) { this.fx.push({ k: 'pull', x: q.x, y: q.y, r: q.r, t: 0, d: 0.5, c: '#b07bff' }); for (const m of this.awake) { const d = hyp(m.x - q.x, m.y - q.y); if (d < q.r && d > 50) m.drag = { x: (q.x - m.x) / d * q.speed, y: (q.y - m.y) / d * q.speed, t: Math.min(0.5, (d - 46) / q.speed) }; } }
      for (const a of out.allies) this.allies.push({ name: a.name, x: a.x, y: a.y, left: a.dur, atk: 0.4 }); for (const d of out.drops) this.ui.loot(d); for (const c of out.cost) if (c.hp) this.hurt(this.hp * c.hp, true); for (const s of out.say) this.ui.say(s);
    }
    life(m) { return LIFE[m.kind] * (m.hp || 1); }
    strike(m, n) {
      if (m.dead || m.wait > 0) return; m.hurt = (m.hurt || 0) + n; if (m.hurt < this.life(m) - 1e-6) { if (m.view) m.view.hp(1 - m.hurt / this.life(m)).play('hurt'); return; }
      m.dead = true; this.awake.delete(m); this.dead.push(m); this.kills++; this.pop(m.x, m.y, m.gold ? '#ffd34e' : '#f3ead8'); if (m.view && this.gone.length < 40) { m.view.play('die'); this.gone.push(m); }      // ซากเล่นท่าตายให้จบ
    }
    hurt(n, quiet) { this.hp = Math.max(quiet ? 1 : 0, this.hp - n); this.hurtT = 0; if (this.hp <= 0) { this.hp = 100; this.ui.down(); } }
    pop(x, y, c) { if (this.fx.length < 50) this.fx.push({ k: 'pop', x, y, t: 0, d: 0.32, c }); }
    // หลบ: พุ่งไปทาง (dx, dy)  บัฟสายลมทำให้ฟันตัวที่ผ่าน
    dodge(p, dx, dy) { const s = this.set(); if (this.dodgeCd > 0 || s.noDodge || this.dash) return false; const l = hyp(dx, dy) || 1; this.dash = { x: dx / l, y: dy / l, t: 0.2, hit: s.dodgeHit || 0, seen: new Set() }; this.dodgeCd = s.dodgeCd || 0.8; return true; }
    near(p) { const r = REACH * this.set().area; return [...this.awake].filter(m => !m.dead && !(m.wait > 0) && hyp(m.x - p.x, m.y - p.y) < r).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y)); }
    // เรียกจาก hero.on('hit'): อาวุธโดนพอดีในภาพ
    slash(p) { for (const m of this.near(p).slice(0, 7)) this.strike(m, 1); }
    // ตัวมอนในภาพ สร้างเมื่อต้องใช้   มอนตีโดนตามจังหวะ hit ของท่า
    view(m, p) { if (!m.view && (m.view = this.make(m.name, m.kind === 'elite' || m.gold))) m.view.on('hit', () => { if (!m.dead && hyp(m.x - p.x, m.y - p.y) < 90 + m.view.r && !this.dash && this.safeT <= 0) { this.safeT = 0.45; this.hurt(TOUCH[m.kind]); } }); return m.view; }
    // คืนตำแหน่งผู้เล่นใหม่
    step(dt, p, vx, vy) {
      const { map } = this, s = this.set(); this.dodgeCd -= dt; this.safeT -= dt; this.hurtT += dt; if (this.hurtT > 4 && !s.noRegen) this.hp = Math.min(100, this.hp + dt * 12); this.gone = this.gone.filter(m => !m.view.st.done);
      if (this.dash) { const d = this.dash; vx = d.x * 1150; vy = d.y * 1150; if ((d.t -= dt) <= 0) this.dash = null; if (d.hit) { this.fx.push({ k: 'streak', x: p.x, y: p.y, t: 0, d: 0.25, c: '#5fe0c0' }); for (const m of this.awake) if (!d.seen.has(m) && hyp(m.x - p.x, m.y - p.y) < 80) { d.seen.add(m); this.strike(m, d.hit * 2); } } } else { vx *= s.move; vy *= s.move; }
      const q = A.move(map, p.x, p.y, vx * dt, vy * dt, C.PLAYER_RADIUS); if (map.safe) return q;
      for (const g of map.groups) if (!g.up && hyp(g.x - q.x, g.y - q.y) < 640) { g.up = true; for (let i = g.first; i < g.first + g.count; i++) if (!map.monsters[i].dead) this.awake.add(map.monsters[i]); }
      if ((this.fieldT -= dt) <= 0) { this.fieldT = 0.25; this.field = A.distField(map, q.x, q.y, { max: 1500 }); }      // ทั้งฝูงใช้แผนที่ระยะเดียวกัน
      const crowd = [...this.awake]; for (const m of crowd) {
        if (m.wait > 0) continue; const v = this.view(m, p), g = this.goals.get(m.id), d = hyp(q.x - m.x, q.y - m.y) || 1; let sp = m.kind === 'normal' ? 165 : 150, dx = 0, dy = 0; if (v && v.busy && v.clip !== 'hurt') continue;
        if (m.drag) { const k = A.move(map, m.x, m.y, m.drag.x * dt, m.drag.y * dt, 16); m.x = k.x; m.y = k.y; if ((m.drag.t -= dt) <= 0) m.drag = null; continue; }
        if (g) { const e = hyp(g.x - m.x, g.y - m.y) || 1; sp = Math.min(g.speed, e / dt); dx = (g.x - m.x) / e; dy = (g.y - m.y) / e; m.face = dx < 0 ? -1 : 1; }
        else if (d > 1500) { this.awake.delete(m); for (const z of map.groups) if (z.id === m.group) z.up = false; continue; }
        else if (d < 46 + (m.kind === 'normal' ? 0 : 26)) { m.cd = (m.cd === undefined ? Math.random() : m.cd) - dt; if (v) { v.face(Math.atan2(q.y - m.y, q.x - m.x)); if (m.cd <= 0) { m.cd = 1.2 + Math.random(); v.play('windup', { dur: 0.5 }); } else v.play('idle'); } this.push(m, crowd, dt); continue; }
        else { const f = d < 260 && A.lineClear(map, m.x, m.y, q.x, q.y, 14) ? { x: (q.x - m.x) / d, y: (q.y - m.y) / d } : A.flowDir(map, this.field, m.x, m.y); if (!f) continue; dx = f.x; dy = f.y; }
        const k = A.move(map, m.x, m.y, dx * sp * dt, dy * sp * dt, 16); if (v) { v.play(sp > 20 ? 'walk' : 'idle'); if (sp > 20) v.face(Math.atan2(dy, dx)); } m.x = k.x; m.y = k.y; if (!g) this.push(m, crowd, dt);
      }
      // ตีเองเมื่อมีศัตรูใกล้   swing บอกหน้าทดลองให้อัศวินเล่นท่า แล้วลงดาเมจตอนท่าโดนจริงใน slash()
      if ((this.atk -= dt * s.attackSpeed) <= 0 && !this.dash) { const t = this.near(q)[0]; if (t) { this.atk = 0.42; this.swing = { a: Math.atan2(t.y - q.y, t.x - q.x), dur: 0.42 / s.attackSpeed }; } }
      for (const a of this.allies) { a.view = a.view || this.make(a.name, false); a.left -= dt; let b = null, bd = 420; for (const m of this.awake) { const d = hyp(m.x - a.x, m.y - a.y); if (d < bd && !(m.wait > 0)) { bd = d; b = m; } } const tx = b ? b.x : q.x, ty = b ? b.y : q.y, d = hyp(tx - a.x, ty - a.y) || 1; if (a.view) a.view.face(Math.atan2(ty - a.y, tx - a.x)); if (d > (b ? 42 : 90)) { const k = A.move(map, a.x, a.y, (tx - a.x) / d * 230 * dt, (ty - a.y) / d * 230 * dt, 14); a.x = k.x; a.y = k.y; if (a.view) a.view.play('walk'); } else if (b && (a.atk -= dt) <= 0) { a.atk = 0.5; if (a.view) a.view.play('attack'); this.strike(b, 1); } } this.allies = this.allies.filter(a => a.left > 0);
      for (const f of this.fx) f.t += dt; this.fx = this.fx.filter(f => f.t < f.d); return q;
    }
    push(m, crowd, dt) { for (const o of crowd) { if (o === m) continue; const dx = m.x - o.x, dy = m.y - o.y; if (dx > 34 || dx < -34 || dy > 34 || dy < -34) continue; const d = hyp(dx, dy) || 1; if (d < 34) { const k = A.move(this.map, m.x, m.y, dx / d * 90 * dt, dy / d * 90 * dt, 16); m.x = k.x; m.y = k.y; } } }
    takeDead() { const d = this.dead; this.dead = []; return d; }
    // ช่อง ground ของตัววาด: วงบนพื้น
    ground(g, ox, oy, s) {
      const ring = (f, r, a, w, c) => { g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w * s; g.beginPath(); g.ellipse(f.x * s + ox, f.y * 0.5 * s + oy, r * s, r * 0.5 * s, 0, 0, 7); }; for (const f of this.fx) { const q = f.t / f.d; if (f.k === 'boom') { const r = f.r * (0.4 + q * 0.6); ring(f, r, 0.5 * (1 - q), 7, '#fff3cf'); g.fillStyle = f.c; g.fill(); g.globalAlpha = 1 - q; g.stroke(); } if (f.k === 'pull') for (let i = 0; i < 3; i++) { ring(f, f.r * Math.max(0.05, 1 - q - i * 0.16), 1 - q * 0.6, 6, f.c); g.stroke(); } } g.globalAlpha = 1;
    }
    // ช่อง actors ของตัววาด: ซาก วิญญาณ และละออง เรียงหน้าหลังกับกำแพง
    actors(dt) {
      const L = []; for (const m of this.gone) L.push({ x: m.x, y: m.y, w: m.view.r * 12, h: m.view.h * 1.8 + 40, draw(g, x, y, s) { m.view.update(dt); m.view.draw(g, x, y, s); } }); for (const a of this.allies) if (a.view) L.push({ x: a.x, y: a.y, w: A.ROOM.normal[0] * 2, h: A.ROOM.normal[1], draw(g, x, y, s) { a.view.update(dt); g.globalAlpha = 0.6; a.view.draw(g, x, y, s); g.globalAlpha = 1; } });
      for (const f of this.fx) { const q = f.t / f.d; if (f.k === 'pop') L.push({ x: f.x, y: f.y, w: 90, h: 80, draw(g, x, y, s) { g.fillStyle = f.c; for (let i = 0; i < 6; i++) { const a = i * 1.05; g.globalAlpha = 1 - q; g.beginPath(); g.arc(x + Math.cos(a) * 34 * q * s, y - 26 * s + Math.sin(a) * 24 * q * s, 7 * (1 - q) * s, 0, 7); g.fill(); } g.globalAlpha = 1; } }); if (f.k === 'streak') L.push({ x: f.x, y: f.y, w: 70, h: 90, draw(g, x, y, s) { g.fillStyle = f.c; g.globalAlpha = 0.6 * (1 - q); g.beginPath(); g.ellipse(x, y - 34 * s, 30 * s * (1 - q), 44 * s * (1 - q * 0.5), 0, 0, 7); g.fill(); g.globalAlpha = 1; } }); }
      return L;
    }
  }
  A.DemoFight = Fight;
})(typeof self !== 'undefined' ? self : this);
