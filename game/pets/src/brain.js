// brain.js: ความคิดของสัตว์เลี้ยง เดินตาม หลบทาง คาบเหรียญ รอมุมปลอดภัย และตอบสนองเหตุการณ์  ไม่แตะ DOM   พิกัด x, y บนพื้นแบบเดียวกับแมพ
// p.update(dt, o)   o.hero { x, y, vx, vy, hp 0–1 }   o.map แมพปัจจุบัน   o.event ชื่อหรือรายการชื่อ: legend win low death town idle   o.at จุดที่เกิดเหตุ
//   o.loot ของบนพื้น [{ x, y หรือ z, item? }]  หยิบเฉพาะที่ไม่ใช่ไอเท็ม   o.take(ของ) ตอนงับ   o.give(รายการ) ตอนถึงผู้เล่น   o.boss { x, y } ขณะสู้บอส
(function (root) {
  const X = root.AldriaPets, REACH = 260, R = 13, CARRY = 8, LOST = 860, PATIENCE = 2.6, hyp = Math.hypot, Y = q => (q.y === undefined ? q.z : q.y), maps = () => root.AldriaMaps;
  // จังหวะเดินของแต่ละแบบ: คูณความเร็วตามช่วงก้าว f 0–1   เฉลี่ยราว 1 ทุกแบบ จึงตามทันเท่ากัน
  const BEAT = { hop: f => (f > 0.1 && f < 0.92 ? 1.22 : 0), leap: f => (f > 0.12 && f < 0.9 ? 1.28 : 0), crawl: f => 1 + 0.9 * Math.sin(f * 6.283), waddle: f => 1 + 0.3 * Math.sin(f * 12.57), drag: f => 1 + 0.45 * Math.sin(f * 12.57), stomp: f => 1 + 0.35 * Math.sin(f * 12.57), slither: f => 1 + 0.3 * Math.sin(f * 6.283) };
  const FAR = { drag: 150, crawl: 130, proud: 135, fly: 120, float: 125, trot: 105 };      // ปล่อยให้ห่างแค่ไหนก่อนเดินตาม

  class Brain {
    constructor(p, o) { this.p = p; this.rng = o.rng || Math.random; this.side = this.rng() < 0.5 ? -1 : 1; this.want = []; this.path = null; this.map = null; this.still = 0; this.habitT = p.d.habit[0] * (0.5 + this.rng()); this.spring = 26 + this.rng() * 12; this.state = 'follow'; this.jam = 0; this.lowT = 0; this.moving = false; }
    walkable(x, y) { const A = maps(); return !this.map || !A || A.walkable(this.map, x, y); }
    // โผล่ข้างผู้เล่น: ตอนเปลี่ยนแมพ หลงทาง หรือติดจริงๆ
    pop(H) { const p = this.p; let x = H.x, y = H.y; for (let i = 0; i < 12; i++) { const a = Math.PI * 0.75 * this.side + i * 0.52, r = 62, q = { x: H.x + Math.cos(a) * r, y: H.y + Math.sin(a) * r }; if (this.walkable(q.x, q.y) && (!this.map || maps().lineClear(this.map, H.x, H.y, q.x, q.y, 8))) { x = q.x; y = q.y; break; } } p.x = x; p.y = y; this.path = null; this.jam = 0; this.pops = (this.pops || 0) + 1; }
    free() { for (const l of this.want) l.pet = null; this.want = []; }
    // ส่งทุกอย่างในปากให้ผู้เล่นทันที (ออกจากชั้น เก็บตัว)  เหรียญที่จองไว้คืนพื้น
    drop(o) { this.free(); if (this.p.held.length) { const L = this.p.held; this.p.held = []; if (o && o.give) o.give(L); } }

    update(dt, o) {
      const p = this.p, H = o.hero; if (!H) return; if (o.map !== this.map) { this.map = o.map || null; this.corner = null; this.free(); if (!p.placed || this.map) this.pop(H); p.placed = true; }
      const hs = hyp(H.vx || 0, H.vy || 0), dh = hyp(H.x - p.x, H.y - p.y), was = [p.x, p.y]; this.still = hs > 12 ? 0 : this.still + dt; this.lowT -= dt;
      for (const e of [].concat(o.event || [])) this.react(e, o);
      if (H.hp !== undefined && H.hp > 0 && H.hp < 0.25 && this.lowT <= 0) this.react('low', o); if (this.still > 14 && this.state === 'follow' && !p.busy && !o.boss && p.clip !== 'nap') this.react('idle', o);
      if (this.state === 'sad') { this.moving = false; if (dh > 70) this.go(H.x, H.y, 210, dt); else if (p.clip !== 'sad') p.play('sad'); if (H.hp > 0 && this.revive) this.state = 'follow'; return; }
      if (dh > LOST) { this.free(); this.pop(H); return; }
      // หุ่นไขลาน: ลานหมดแล้วค้าง จนกว่าผู้เล่นเดินมาใกล้ (รอนานเกินไป มันแอบไขเอง)
      if (this.state === 'stuck') { this.free(); this.wait += dt; if (!p.mood) p.feel('key', 1.6); if (dh < 74 && this.wait > 0.4 || this.wait > 12 || dh > 640) { this.state = 'follow'; this.spring = 30 + this.rng() * 15; if (dh > 640) this.pop(H); p.play('habit', { mood: 'heart' }); } return; }
      if (p.busy) { this.charge(dt); this.dodge(H, hs, dt); return; }
      if (p.clip === 'nap') { if (this.still > 0.2 && dh < 170) return; p.play('idle'); }

      if (o.boss) { this.free(); if (p.held.length) this.bring(H, o, dt); else this.hide(o.boss, H, dt); }
      else { this.corner = null; if (!this.fetch(H, o, dt)) this.follow(H, hs, dh, dt); }
      this.dodge(H, hs, dt);
      const v = hyp(p.x - was[0], p.y - was[1]) / Math.max(dt, 1e-4); if (this.moving) { p.play('walk'); p.pace = Math.max(0.75, Math.min(2.4, v / 165)); if (p.d.gait === 'windup' && (this.spring -= dt) < 0 && !p.held.length && !this.want.length && !o.boss) { this.state = 'stuck'; this.wait = 0; p.play('stuck'); } }
      else { if (p.clip === 'walk') p.play('idle'); if (p.clip === 'worry' && !(H.hp < 0.25)) p.play('idle'); if (this.still > 0.7) p.view = 1; if ((this.habitT -= dt) < 0) { this.habitT = p.d.habit[0] * (0.7 + 0.8 * this.rng()); this.hit = false; p.view = 1; p.play('habit'); } }
    }

    react(e, o) {
      const p = this.p; if (this.state === 'sad' && e !== 'town') return; const at = o.at; if (at && !this.moving) p.face(Math.atan2(Y(at) - p.y, at.x - p.x)); this.last = e;
      if (e === 'legend') p.play('cheer', { mood: 'star', for: 2 }); else if (e === 'win') p.play('cheer', { mood: 'heart', for: 2.4 });
      else if (e === 'low') { this.lowT = 7; if (!p.busy && !this.moving) p.play('worry'); p.feel('alarm', 2.2); } else if (e === 'death') { this.drop(o); this.state = 'sad'; this.revive = false; p.feel('tear', 6); }
      else if (e === 'town') { this.state = 'follow'; p.play('wave', { mood: 'home', for: 2.2 }); } else if (e === 'idle') { p.play('nap'); p.feel('zzz', 5); }
    }

    // เดินไปจุดหนึ่ง: ทางตรงถ้าโล่ง ไม่โล่งหาทางอ้อม  คืน true เมื่อถึง
    go(x, y, speed, dt, near) {
      const p = this.p, A = maps(), M = this.map; let tx = x, ty = y; const d = hyp(x - p.x, y - p.y); if (d < (near || 10)) { this.moving = false; return true; }
      if (M && A) {
        if ((this.seeT = (this.seeT || 0) - dt) <= 0) { this.seeT = 0.14; this.clear = A.lineClear(M, p.x, p.y, x, y, R - 3); if (!this.clear && (!this.path || !this.path.length || hyp(this.px - x, this.py - y) > 70 || this.jam > 0.3)) { this.path = A.findPath(M, p.x, p.y, x, y, { radius: R + 1 }); this.px = x; this.py = y; } if (this.clear) this.path = null; }
        const L = this.path; if (L && L.length) { while (L.length > 1 && hyp(L[0].x - p.x, L[0].y - p.y) < 12) L.shift(); if (L.length) { tx = L[0].x; ty = L[0].y; } }
      }
      const e = hyp(tx - p.x, ty - p.y) || 1, beat = BEAT[p.d.gait], f = p.clip === 'walk' ? p.t / X.lenOf(p.d, 'walk') : 0, st = Math.min(e, speed * (beat ? beat(f) : 1) * dt), dx = (tx - p.x) / e * st, dy = (ty - p.y) / e * st, x0 = p.x, y0 = p.y; this.step(dx, dy); this.moving = true; if (st > 0.01) p.face(Math.atan2(dy, dx));
      // ติด: ขยับได้น้อยกว่าที่ตั้งใจนานเกินไป หาทางใหม่ก่อน แล้วค่อยโผล่ข้างผู้เล่น
      this.jam = hyp(p.x - x0, p.y - y0) < st * 0.3 && st > 0.2 ? this.jam + dt : Math.max(0, this.jam - dt * 2); return false;
    }
    step(dx, dy) { const p = this.p, A = maps(); if (this.map && A) { const q = A.move(this.map, p.x, p.y, dx, dy, R); p.x = q.x; p.y = q.y; return q.hit; } p.x += dx; p.y += dy; return false; }

    follow(H, hs, dh, dt) {
      if (this.jam > 1.4) { this.pop(H); return; } const g = this.p.d.gait, far = FAR[g] || 112; if (!this.moving && dh < far) return;
      const a = hs > 12 ? Math.atan2(H.vy, H.vx) : this.back || 0; if (hs > 12) this.back = a; const wave = g === 'fly' || g === 'float' ? Math.sin(this.p.time * 1.7) * 34 : 0, k = hs > 12 ? 1 : 0.55, tx = H.x - Math.cos(a) * 74 * k - Math.sin(a) * (40 * this.side + wave) * k, ty = H.y - Math.sin(a) * 74 * k + Math.cos(a) * (40 * this.side + wave) * k;
      const ok = this.walkable(tx, ty), x = ok ? tx : H.x, y = ok ? ty : H.y, d = hyp(x - this.p.x, y - this.p.y); if (dh < 66 && hs < 12) { this.moving = false; return; } this.go(x, y, Math.max(95, Math.min(hs * 1.25 + 90 + Math.max(0, d - 160), d * 2.6)), dt, ok ? 12 : 60);
    }
    // ไม่ขวางทาง: ผู้เล่นเดินเข้าหาก็ไหลออกข้าง ยืนทับกันก็ขยับออก
    dodge(H, hs, dt) {
      const p = this.p, dx = p.x - H.x, dy = p.y - H.y, d = hyp(dx, dy); if (d > 50) return; let nx = dx / (d || 1), ny = dy / (d || 1); if (d < 1) { nx = this.side; ny = 0; }
      if (hs > 12) { const vx = H.vx / hs, vy = H.vy / hs, ahead = nx * vx + ny * vy; if (ahead > 0) { const s = nx * -vy + ny * vx >= 0 ? 1 : -1; nx = -vy * s; ny = vx * s; } } this.step(nx * (50 - d) * Math.min(1, dt * 9), ny * (50 - d) * Math.min(1, dt * 9));
    }
    // กระทิง: พุ่งไปข้างหน้าจนชนกำแพงเอง
    charge(dt) { const p = this.p; if (p.d.gait !== 'trot' || p.clip !== 'habit' || !/กระทิง/.test(p.name)) return; const f = p.t / p.d.habit[1]; if (f > 0.4 && f < 0.7 && !this.hit) this.hit = this.step(Math.cos(p.dir) * 330 * dt, Math.sin(p.dir) * 330 * dt); }

    // วิ่งไปคาบ: จองเหรียญในรัศมีรอบผู้เล่น งับทีละเหรียญ แล้ววิ่งกลับ  เหรียญที่ไปไม่ถึงในเวลา คืนให้ผู้เล่นเก็บแบบเดิม
    fetch(H, o, dt) {
      const p = this.p, L = o.loot; if (!L && !p.held.length) return false; const now = p.time;
      this.want = this.want.filter(l => { if (!l.taken && now - l.petT < PATIENCE && hyp(l.x - H.x, Y(l) - H.y) < REACH * 1.5) return true; l.pet = null; l.petNo = true; return false; });
      if (L) for (const l of L) { if (this.want.length + p.held.length >= CARRY) break; if (l.item || l.taken || l.pet || l.petNo || l.t < 0) continue; if (hyp(l.x - H.x, Y(l) - H.y) > REACH) continue; if (this.map && !maps().lineClear(this.map, H.x, H.y, l.x, Y(l), 4)) { l.petNo = true; continue; } l.pet = p; l.petT = now; this.want.push(l); }
      if (this.want.length) {
        let best = null, bd = 1e9; for (const l of this.want) { const d = hyp(l.x - p.x, Y(l) - p.y); if (d < bd) { bd = d; best = l; } } this.go(best.x, Y(best), 520, dt, 8);
        for (const l of this.want.slice()) if (hyp(l.x - p.x, Y(l) - p.y) < 30) { this.want.splice(this.want.indexOf(l), 1); l.pet = null; p.held.push(l); if (o.take) o.take(l); } return true;
      }
      return p.held.length ? this.bring(H, o, dt) : false;
    }
    bring(H, o, dt) { const p = this.p; if (hyp(H.x - p.x, H.y - p.y) > 58) { if (this.jam > 1.2) this.pop(H); this.go(H.x, H.y, 560, dt, 40); return true; } this.moving = false; const L = p.held; p.held = []; if (o.give) o.give(L); this.brought = (this.brought || 0) + L.length; return true; }

    // ห้องบอส: มุมที่ไกลบอสที่สุดและเดินถึง  บอสเข้ามาใกล้ก็ย้าย
    hide(B, H, dt) {
      const p = this.p, A = maps(), M = this.map, by = Y(B); if (!M || !A) { if (hyp(B.x - p.x, by - p.y) < 380) this.go(p.x * 2 - B.x, p.y * 2 - by, 260, dt); else this.moving = false; return; }
      this.moveT = (this.moveT || 0) - dt; if (!this.corner || (this.moveT <= 0 && hyp(B.x - this.corner.x, by - this.corner.y) < 340)) {
        let best = null, bs = -1e9; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, d = A.sweep(M, H.x, H.y, H.x + Math.cos(a) * 1100, H.y + Math.sin(a) * 1100, R + 3) - 6; if (d < 40) continue; const c = { x: H.x + Math.cos(a) * d, y: H.y + Math.sin(a) * d }, s = Math.min(760, hyp(c.x - B.x, c.y - by)) - hyp(c.x - p.x, c.y - p.y) * 0.22; if (A.walkable(M, c.x, c.y) && s > bs) { bs = s; best = c; } } this.corner = best || { x: p.x, y: p.y }; this.moveT = 1;
      }
      if (this.jam > 1.4) { this.corner = { x: p.x, y: p.y }; this.jam = 0; } if (this.go(this.corner.x, this.corner.y, 380, dt, 14)) p.face(Math.atan2(by - p.y, B.x - p.x));
    }
  }
  Object.assign(X, { Brain, REACH });
})(typeof self !== 'undefined' ? self : globalThis);
