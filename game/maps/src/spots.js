// spots.js — กติกาของหีบ 3 ระดับ ศาล 6 แบบ เหตุการณ์ 8 แบบ ไม่แตะ DOM   ตัวเลขทั้งหมดอยู่ใน config.js
//   const S = new Spots(map)                       หนึ่งตัวต่อหนึ่งชั้น
//   out = S.start(spot, { x, y })                  ผู้เล่นใช้จุดนั้น (หาจุดด้วย spotAt)
//   out = S.tick(dt, { x, y, dead: [มอนที่ตาย] })     ทุกเฟรม รวมทุกจุดที่กำลังเล่นอยู่ จบเองเมื่อครบเงื่อนไข
//   out = S.done()                                 เลิกทั้งหมด (ผู้เล่นตายหรือออกจากชั้น)
// out เป็นข้อมูลล้วน มีครบทุกช่องเสมอ ดู blank()   ภาพ: ตัววาดอ่าน map.runs เอง
(function (root) {
  const node = typeof module !== 'undefined' && module.exports, from = f => node ? require(f) : root.AldriaMaps;
  const C = from('./config.js'), G = from('./grid.js'), N = from('./nav.js'), M = from('./gen.js'), DATA = from('./data.js').DATA;
  const { CONFIG, isWalk, toWorld, toGrid } = C, S = CONFIG.TILE, SP = CONFIG.SPAWN, dist = (a, b) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
  const TABLE = { chest: CONFIG.CHESTS, shrine: CONFIG.SHRINES, event: CONFIG.EVENTS };
  const blank = () => ({
    spawn: [],    // มอนที่ต้องเกิด รูปแบบเดียวกับ map.monsters (ใส่ใน map.monsters ให้แล้ว) wait = อีกกี่วิจึงขยับ, hp = HP คูณกี่เท่า, gold = ตัวทอง
    gone: [],     // มอนที่หายไปเฉยๆ ไม่ได้ของไม่ได้ XP
    buffs: [],    // บัฟที่ติดอยู่ตอนนี้ { key, name, text, left, total, set }
    hits: [],     // แรงระเบิดที่ต้องลงดาเมจ { team: 'mob' | 'player' | 'all', x, y, r, pct } pct = สัดส่วนของ HP สูงสุดของคนโดน
    pull: [],     // ดูดศัตรูในวงเข้าหาจุด { x, y, r, speed }
    allies: [],   // วิญญาณที่ลุกมาช่วย { name, level, x, y, dur }
    drops: [],    // ของที่ตก { x, y, rolls: { normal, elite, miniboss }, level, difficulty, sin } สุ่มด้วย rollDrop ของระบบไอเท็ม
    goals: [],    // มอนที่ต้องวิ่งไปจุดนี้แทนการไล่ผู้เล่น { id, x, y, speed }
    cost: [],     // สิ่งที่ผู้เล่นเสียทันที { hp } = สัดส่วนของ HP ตอนนี้ ไม่ทำให้ตาย
    say: [],      // ข้อความสั้นๆ ให้ขึ้นจอ
    ended: [],    // จุดที่เพิ่งจบ { id, type, kind, win, grade }
  });

  class Spots {
    constructor(map) { this.map = map; this.runs = map.runs = []; this.nextId = map.monsters.length; this.keep = map.monsters.length; }

    start(spot, p) {
      this.p = p; const out = blank(), def = spot && TABLE[spot.type] && TABLE[spot.type][spot.kind]; if (!def || spot.state) return out;
      if (spot.type === 'shrine') this.runs = this.map.runs = this.runs.filter(q => q.type !== 'shrine' || q.kind !== spot.kind);      // บัฟเดิมที่ยังเหลือ นับเวลาใหม่
      spot.state = 'on'; const r = this.open(spot.type, spot.kind, spot); RULES[spot.type === 'event' ? spot.kind : spot.type].start(this, r, def, p, out); return out;
    }
    // run หนึ่งอัน: หน้าจอใช้ name goal left total n need aim, ตัววาดใช้ marks (วงบนพื้น) กับ things (ของที่ตั้งอยู่)
    open(type, kind, at) { const d = TABLE[type][kind], r = { type, kind, spot: at.type ? at : null, name: d.name, goal: d.goal || d.text || '', x: at.x, y: at.y, t: 0, left: d.time || 0, total: d.time || 0, n: 0, need: 0, aim: null, mine: new Map(), marks: [], things: [], rng: G.mulberry32(G.hash('spot', this.map.seed, this.map.dungeon, this.map.floor, kind, Math.round(at.x), Math.round(at.y))) }; this.runs.push(r); return r; }
    tick(dt, p) {
      this.p = p; const out = blank(), dead = p.dead || []; for (let i = this.keep; i < this.map.monsters.length; i++) { const m = this.map.monsters[i]; if (m.wait > 0) m.wait = Math.max(0, m.wait - dt); }
      for (const r of this.runs.slice()) {
        r.t += dt; r.left -= dt; r.killed = 0; for (const m of dead) if (r.mine.delete(m.id)) { r.killed++; m.dead = true; }
        RULES[r.type === 'event' ? r.kind : r.type].tick(this, r, TABLE[r.type][r.kind], p, out, dt, dead);
      }
      for (const r of this.runs) if (r.type === 'shrine') out.buffs.push(this.buff(r)); this.sweep(); return out;
    }
    done() { const out = blank(); for (const r of this.runs.slice()) this.end(r, out, false, null, { quiet: true }); this.sweep(); return out; }

    // ---------- เครื่องมือของกติกา ----------
    buff(r) { const d = CONFIG.SHRINES[r.kind]; return { key: r.kind, name: d.name, text: d.text, left: Math.max(0, r.left), total: r.total, set: d.set }; }
    drop(x, y, rolls, out, tier) { out.drops.push({ x, y, tier, rolls: Object.assign({}, rolls), level: this.map.level, difficulty: this.map.difficulty, sin: DATA.dungeons[this.map.dungeon - 1].sin }); }
    pay(r, prize, x, y, out) { for (const k in prize || {}) for (let i = 0; i < prize[k]; i++) if (k === 'bless') this.bless(r, out); else this.drop(x, y, CONFIG.CHESTS[k].rolls, out, k); }
    // พรศาลสุ่มหนึ่งอย่างที่ยังไม่ติดตัว
    bless(r, out) { const K = Object.keys(CONFIG.SHRINES).filter(k => !this.runs.some(q => q.type === 'shrine' && q.kind === k)), k = K[Math.floor(r.rng() * K.length)]; if (k) RULES.shrine.start(this, this.open('shrine', k, this.p), CONFIG.SHRINES[k], this.p, out); }
    end(r, out, win, prize, o) {
      o = o || {}; this.runs.splice(this.runs.indexOf(r), 1); if (o.flee !== false) for (const m of r.mine.values()) { m.dead = true; out.gone.push(m); } this.pay(r, prize, o.x === undefined ? r.x : o.x, o.y === undefined ? r.y : o.y, out);
      if (r.spot) { r.spot.state = 'done'; r.spot.win = !!win; out.ended.push({ id: r.spot.id, type: r.type, kind: r.kind, win: !!win, grade: o.grade || (win ? 3 : 0) }); } if (o.say) out.say.push(o.say);
    }
    // เอามอนของเหตุการณ์ที่ตายแล้วออกจากรายชื่อ ตัวเดิมของแมพอยู่ที่เดิม เพราะ groups อ้างด้วยลำดับ
    sweep() { const L = this.map.monsters; let j = this.keep; for (let i = this.keep; i < L.length; i++) if (!L[i].dead) L[j++] = L[i]; L.length = j; }
    // จุดว่าง n จุดที่เดินถึงได้จาก (x, y) ในระยะเดิน lo-hi   gap = ห่างกันอย่างน้อย, r = ห่างกำแพง, far = ห่างผู้เล่น
    places(run, x, y, lo, hi, n, o) {
      o = o || {}; const { map } = this, w = map.w, gap = o.gap || SP.GAP, rad = (o.r || CONFIG.MON_RADIUS) / S; let got = [];
      for (let k = 0; k < 4; k++, lo *= 0.55, hi = Math.min(1500, hi * 1.45)) {      // ที่แคบ: ขยายวงหาเพิ่ม
        const D = N.distField(map, x, y, { max: hi + S }).dist, g = toGrid(x, y), R = Math.ceil(hi / S) + 1, list = [];
        for (let v = Math.max(1, Math.floor(g.v) - R); v <= Math.min(map.h - 2, Math.floor(g.v) + R); v++) for (let u = Math.max(1, Math.floor(g.u) - R); u <= Math.min(w - 2, Math.floor(g.u) + R); u++) { const c = v * w + u, d = D[c] / 5 * S; if (d < lo || d > hi || (map.secretMask[c] && !o.secret) || !M.clear(map, u + 0.5, v + 0.5, rad)) continue; const q = toWorld(u + 0.5, v + 0.5); if (o.far && dist(q, o.far) < 100) continue; list.push(q); }
        for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(run.rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
        if (o.pack && list.length) { const a = list[0]; list.sort((p, q) => dist(p, a) - dist(q, a)); }      // เกาะกลุ่มกัน
        got = []; for (const q of list) { if (got.length >= n) break; if (got.every(z => dist(z, q) >= gap)) got.push(q); } if (got.length >= n) break;
      }
      return got;
    }
    // มอนทั่วไปของดันนี้ n ตัว หนึ่งถึงสองชนิด ชอบชนิดที่มาเป็นฝูง
    roster(run, n) { const A = this.map.roster.slice().sort((a, b) => b.pack[1] - a.pack[1]), main = A[run.rng() < 0.7 ? 0 : Math.min(1, A.length - 1)], side = A[Math.floor(run.rng() * A.length)], out = []; for (let i = 0; i < n; i++) out.push(i % 4 === 3 ? side : main); return out; }
    spawn(run, kinds, spots, out, more) {
      return spots.slice(0, kinds.length).map((q, i) => { const k = kinds[i], m = Object.assign({ id: this.nextId++, name: k.name, kind: 'normal', role: k.role, level: this.map.level, x: q.x, y: q.y, group: -1, wait: SP.WAIT }, more); run.mine.set(m.id, m); this.map.monsters.push(m); out.spawn.push(m); return m; });
    }
    elite(run, q, out, extra) { const E = this.map.elite, pool = DATA.eliteMods.slice(), mods = []; for (let i = 0; i < DATA.difficulties[this.map.difficulty].eliteMods + (extra || 0) && pool.length; i++) mods.push(pool.splice(Math.floor(run.rng() * pool.length), 1)[0]); return this.spawn(run, [E], [q], out, { kind: 'elite', mods })[0]; }
    // ยืนในวงต่อเนื่องจนครบ sec วินาที (ออกแล้วค่อยๆ ลด) คืน true เมื่อครบ
    hold(o, p, r, sec, dt) { o.f = Math.max(0, Math.min(1, (o.f || 0) + (dist(o, p) <= r ? dt : -dt) / sec)); return o.f >= 1; }
  }

  const REACH = CONFIG.SPOT_REACH, near = (list, p) => list.reduce((a, b) => !a || dist(b, p) < dist(a, p) ? b : a, null), gradeOf = (d, n) => d.grades.filter(g => n >= g).length;
  const RULES = {
    // ---------- หีบ: ไม้เปิดทันที เหล็กต้องงัด ดาวตกมีผู้เฝ้า ----------
    chest: {
      start(s, r, d, p, out) { r.aim = r.spot; if (d.guards) { r.goal = 'ฆ่าผู้เฝ้า แล้วงัดหีบให้เปิด'; s.spawn(r, s.roster(r, d.guards), s.places(r, p.x, p.y, 150, 420, d.guards, { secret: r.spot.secret, far: p }), out); r.need = r.mine.size; } else r.goal = 'ยืนใกล้หีบจนเปิด'; r.marks.push({ kind: 'reach', x: r.x, y: r.y, r: REACH, f: 0, color: '#ffd34e' }); if (!d.hold) this.open(s, r, d, out); },
      tick(s, r, d, p, out, dt) { r.n += r.killed; r.aim = r.mine.size ? null : r.spot; const k = r.marks[0]; if (!r.mine.size && s.hold(k, p, REACH, d.hold, dt)) this.open(s, r, d, out); else if (r.t > 60) s.end(r, out, false, null, { say: 'หีบปิดผนึกตัวเอง' }); },
      open(s, r, d, out) { s.end(r, out, true, { [r.kind]: 1 }, { say: d.name }); },
    },
    // ---------- ศาล: บัฟที่เปลี่ยนวิธีเล่น ----------
    shrine: {
      start(s, r, d, p, out) { r.wait = []; r.used = 0; r.next = 0.4; if (r.spot) { r.spot.state = 'done'; out.ended.push({ id: r.spot.id, type: 'shrine', kind: r.kind, win: true, grade: 3 }); r.spot = null; } out.buffs.push(s.buff(r)); out.say.push(d.name); },
      tick(s, r, d, p, out, dt, dead) {
        if (r.kind === 'blast') { for (const m of dead) r.wait.push({ x: m.x, y: m.y, t: d.delay }); for (const b of r.wait) if ((b.t -= dt) <= 0) out.hits.push({ team: 'mob', x: b.x, y: b.y, r: d.r, pct: d.pct }); r.wait = r.wait.filter(b => b.t > 0); }
        if (r.kind === 'pull' && (r.next -= dt) <= 0) { r.next = d.every; out.pull.push({ x: p.x, y: p.y, r: d.r, speed: d.speed }); }
        if (r.kind === 'raise') { r.wait = r.wait.filter(t => t > r.t); for (const m of dead) if (m.kind === 'normal' && r.wait.length < d.max) { r.wait.push(r.t + d.live); out.allies.push({ name: m.name, level: m.level, x: m.x, y: m.y, dur: d.live }); } }
        if (r.kind === 'frenzy') r.left = Math.min(d.cap, d.most - r.t, r.left + dead.length * d.perKill); if (r.left <= 0) s.runs.splice(s.runs.indexOf(r), 1);
      },
    },
    // ---------- หีบต้องสาป: 3 คลื่น ----------
    cursed: {
      start(s, r, d, p, out) { r.need = d.waves.reduce((a, b) => a + b, 0); r.wave = 0; this.wave(s, r, d, p, out); out.say.push('คำสาปตื่นแล้ว'); },
      wave(s, r, d, p, out) { const want = d.waves[r.wave++], got = s.spawn(r, s.roster(r, want), s.places(r, p.x, p.y, SP.NEAR, SP.FAR * 0.8, want, { far: p }), out).length; r.need -= want - got; },
      tick(s, r, d, p, out) { r.n += r.killed; if (r.wave < d.waves.length && r.mine.size <= d.next) this.wave(s, r, d, p, out); if (r.n >= r.need) s.end(r, out, true, d.win, { say: 'คำสาปหมดฤทธิ์' }); else if (r.left <= 0) s.end(r, out, false, d.lose, { say: 'หีบแตก เหลือแค่เศษของ' }); },
    },
    // ---------- ฝูงบุก: ยิ่งฆ่ามากยิ่งได้มาก ----------
    horde: {
      start(s, r, d, p, out) { r.next = 0; r.need = d.grades[0]; out.say.push('ฝูงบุกมาแล้ว'); },
      tick(s, r, d, p, out, dt) {
        r.n += r.killed; const g = gradeOf(d, r.n); r.need = d.grades[Math.min(g, d.grades.length - 1)]; if ((r.next -= dt) <= 0 && r.mine.size + d.pack <= d.alive && r.left > 2) { r.next = d.every; s.spawn(r, s.roster(r, d.pack), s.places(r, p.x, p.y, SP.NEAR * 1.3, SP.FAR, d.pack, { pack: true, far: p }), out); }
        if (r.left <= 0) s.end(r, out, g > 0, d.prize[g - 1], { grade: g, say: g ? `ฆ่าได้ ${r.n} ตัว ระดับ ${g}` : 'ฝูงถอยไปแล้ว' });
      },
    },
    // ---------- คนติดกับ: ฆ่าผู้คุมเพื่อยื้อเชือก แล้วแก้มัด ----------
    captive: {
      start(s, r, d, p, out) { r.wave = 0; r.marks.push({ kind: 'reach', x: r.x, y: r.y, r: REACH, f: 0, color: '#8fe08a' }); this.wave(s, r, d, p, out, 60, 330); out.say.push('ช่วยด้วย! เชือกจะขาดแล้ว'); },
      wave(s, r, d, p, out, lo, hi) { const n = d.waves[r.wave++]; r.need += s.spawn(r, s.roster(r, n), s.places(r, r.x, r.y, lo, hi, n, { far: p }), out).length; },
      tick(s, r, d, p, out, dt) {
        if (!r.free) { r.n += r.killed; r.left = Math.min(r.total, r.left + r.killed * d.perKill); if (r.wave < d.waves.length && r.mine.size <= d.next) this.wave(s, r, d, p, out, 200, 460); else if (!r.mine.size) { r.free = true; r.left = r.total = d.free; r.goal = 'เข้าไปแก้มัด'; r.aim = r.marks[0]; } }
        else if (s.hold(r.marks[0], p, REACH, d.hold, dt)) return s.end(r, out, true, d.win, { say: 'ขอบคุณ! รับพรนี้ไว้นะ' }); if (r.left <= 0) s.end(r, out, false, null, { say: 'เชือกขาด กรงถูกลากหายไป' });
      },
    },
    // ---------- ตัวทอง: วิ่งหนีเป็นช่วงๆ ทิ้งทองตามทาง ----------
    golden: {
      start(s, r, d, p, out) { const k = this.look(s), q = s.places(r, r.x, r.y, d.from[0], d.from[1], 1, { far: p })[0] || r; r.mob = s.spawn(r, [k], [q], out, { gold: true, hp: d.hp })[0]; r.path = []; r.phase = 0; r.drip = 0; r.need = 1; out.say.push('ตัวทองโผล่มา ไล่เลย'); },
      look: s => s.map.roster.slice().sort((a, b) => b.pack[1] - a.pack[1])[0],
      tick(s, r, d, p, out, dt) {
        const m = r.mob; r.aim = m; if (!r.mine.size) return s.end(r, out, true, d.win, { x: m.x, y: m.y, say: 'ทองกระจาย!' }); if (r.left <= 0) return s.end(r, out, false, null, { say: 'มันมุดรูหนีไปแล้ว' }); if (m.wait > 0) return;
        r.phase += dt; const cyc = d.run + d.rest, run = r.phase % cyc < d.run; if (!run) { r.path = []; return void out.goals.push({ id: m.id, x: m.x, y: m.y, speed: 0 }); }
        while (r.path.length && dist(r.path[0], m) < 24) r.path.shift(); if (!r.path.length) r.path = this.flee(s, r, m, p); const q = r.path[0] || m; out.goals.push({ id: m.id, x: q.x, y: q.y, speed: CONFIG.PLAYER_SPEED * d.speed });
        if ((r.drip += dt) > d.trail) { r.drip = 0; s.drop(m.x, m.y, { normal: 1 }, out); }
      },
      // เลือกทางหนีที่ช่วงแรกไม่เฉียดผู้เล่น แล้วค่อยดูว่าปลายทางไกลแค่ไหน
      flee(s, r, m, p) {
        const F = N.distField(s.map, p.x, p.y, { max: 2600 }).dist, end = q => { const g = toGrid(q.x, q.y), d = F[Math.floor(g.v) * s.map.w + Math.floor(g.u)]; return Math.min(2600, d / 5 * S); }; let best = [], top = -1e9;
        for (const q of s.places(r, m.x, m.y, 380, 760, 9, { gap: 150 })) { const P = N.findPath(s.map, m.x, m.y, q.x, q.y, { radius: CONFIG.MON_RADIUS }); let a = m, near = 1e9, len = 0; for (const z of P) { const l = dist(a, z); for (let k = 40; k <= l && len + k < 420; k += 40) near = Math.min(near, dist(p, { x: a.x + (z.x - a.x) * k / l, y: a.y + (z.y - a.y) * k / l })); len += l; a = z; } const v = Math.min(near, 300) * 6 + end(q); if (P.length && v > top) { top = v; best = P; } }
        return best;
      },
    },
    // ---------- ตะเกียงดับ: วิ่งจุดไฟให้ทัน แสงเผาฝูงรอบตะเกียง ----------
    lanterns: {
      start(s, r, d, p, out) {
        const L = s.places(r, r.x, r.y, d.near[0], d.near[1], 60, { gap: 90, r: 34 }), pick = []; while (pick.length < d.count && L.length) { let b = 0, bd = -1; L.forEach((q, i) => { const k = Math.min(dist(q, r), ...pick.map(z => dist(z, q))); if (k > bd) { bd = k; b = i; } }); pick.push(L.splice(b, 1)[0]); }
        // เวลาคิดจากทางเดินจริงของแมพนั้น
        let at = p, len = 0; for (const left = pick.slice(); left.length;) { let best = null, bl = 1e9, bi = 0; left.forEach((q, i) => { let l = 0, a = at; for (const z of N.findPath(s.map, at.x, at.y, q.x, q.y)) { l += dist(a, z); a = z; } if (l < bl) { bl = l; best = q; bi = i; } }); len += bl; at = best; left.splice(bi, 1); }
        r.left = r.total = Math.max(12, Math.ceil(len / CONFIG.PLAYER_SPEED * d.slack + pick.length * d.hold + 3)); r.need = pick.length; r.dark = d.dark; r.things = pick.map(q => ({ sprite: 'lantern', x: q.x, y: q.y, m: 0, f: 0 })); r.marks = r.things.map(q => ({ kind: 'reach', x: q.x, y: q.y, r: REACH, f: 0, color: '#ffc45e' })); for (const q of pick) s.spawn(r, s.roster(r, d.pack), s.places(r, q.x, q.y, 70, 260, d.pack, { far: p }), out); out.say.push('แสงดับหมดแล้ว รีบจุดตะเกียง');
      },
      tick(s, r, d, p, out, dt) {
        r.things.forEach((q, i) => { const k = r.marks[i]; if (q.m || !s.hold(k, p, REACH, d.hold, dt)) return; q.m = 1; r.n++; k.kind = 'glow'; k.r = d.r; out.hits.push({ team: 'mob', x: q.x, y: q.y, r: d.r, pct: d.pct }); });
        const left = r.things.filter(q => !q.m); r.aim = near(left, p); r.dark = d.dark + (1 - d.dark) * r.n / r.need; if (!left.length) s.end(r, out, true, d.win, { flee: false, say: 'สว่างแล้ว' }); else if (r.left <= 0) s.end(r, out, false, null, { say: 'ความมืดกลืนไปหมด' });
      },
    },
    // ---------- ฝนดาว: หลบแล้วเก็บ ----------
    stars: {
      start(s, r, d, p, out) { r.next = 0.3; r.need = d.grades[0]; r.fall = []; out.say.push('ดาวกำลังตก!'); },
      tick(s, r, d, p, out, dt) {
        if ((r.next -= dt) <= 0 && r.left > d.stay * 0.5) { r.next = d.every; const q = s.places(r, (p.x + r.x) / 2, (p.y + r.y) / 2, 40, d.near, 1)[0]; if (q) r.fall.push({ sprite: 'meteor', x: q.x, y: q.y, z: 900, t: 0, down: false }); }
        for (const q of r.fall) { q.t += dt; if (!q.down) { q.z = Math.max(0, 900 * (1 - q.t / d.fall)); if (q.t >= d.fall) { q.down = true; q.t = 0; q.z = 0; q.sprite = 'shard'; out.hits.push({ team: 'all', x: q.x, y: q.y, r: d.r, pct: d.hurt, mob: d.pct }); } } else if (dist(q, p) < 60) { q.got = true; r.n++; } }
        r.fall = r.fall.filter(q => !q.got && !(q.down && q.t > d.stay)); r.things = r.fall; r.marks = r.fall.filter(q => !q.down).map(q => ({ kind: 'warn', x: q.x, y: q.y, r: d.r, f: q.t / d.fall })); r.aim = near(r.fall.filter(q => q.down), p);
        const g = gradeOf(d, r.n); r.need = d.grades[Math.min(g, d.grades.length - 1)]; if (r.left <= 0) s.end(r, out, g > 0, d.prize[g - 1], { grade: g, say: g ? `เก็บได้ ${r.n} ชิ้น ระดับ ${g}` : 'ดาวดับหมดแล้ว' });
      },
    },
    // ---------- ท้าดวล: อีลิทตัวต่อตัวในวงไฟ ----------
    duel: {
      start(s, r, d, p, out) { const L = s.places(r, r.x, r.y, 110, d.r * 0.8, 12, { gap: 40, r: 30 }).sort((a, b) => dist(b, p) - dist(a, p)); r.foe = s.elite(r, L[0] || r, out, d.mods); r.need = 1; r.out = 0; r.marks.push({ kind: 'ring', x: r.x, y: r.y, r: d.r, f: 0, color: '#ff6a3c' }); out.say.push('อีลิทรับคำท้า'); },
      tick(s, r, d, p, out, dt) { r.aim = r.foe; const away = dist(r, p) > d.r; r.out = away ? r.out + dt : Math.max(0, r.out - dt); r.marks[0].f = r.out / d.out; if (!r.mine.size) s.end(r, out, true, d.win, { say: 'ชนะดวล' }); else if (r.out >= d.out) s.end(r, out, false, null, { say: 'ออกจากวง ถือว่าแพ้' }); else if (r.left <= 0) s.end(r, out, false, null, { say: 'หมดเวลา มันหัวเราะแล้วหายไป' }); },
    },
    // ---------- แท่นเดิมพัน: เลือกด้วยการเดินไปยืน ----------
    wager: {
      DEALS: [['blood', 'เดิมพันเลือด', '#ff5a6a'], ['foes', 'เดิมพันศัตรู', '#ffb03c'], ['luck', 'เดิมพันดวง', '#b07bff']],
      start(s, r, d, p, out) { const L = s.places(r, r.x, r.y, d.gap * 0.6, d.gap * 1.8, 40, { gap: 40, r: 30 }), used = []; this.DEALS.forEach(([key, label, color], i) => { const a = (0.75 + i / 3), tx = r.x + G.cosT(a) * d.gap, ty = r.y + G.sinT(a) * d.gap, q = L.filter(z => used.every(o => dist(o, z) >= REACH * 1.3)).sort((m, n) => dist(m, { x: tx, y: ty }) - dist(n, { x: tx, y: ty }))[0]; if (!q) return; used.push(q); r.things.push({ sprite: 'deal', n: i, x: q.x, y: q.y, m: 0, key, label }); r.marks.push({ kind: 'reach', x: q.x, y: q.y, r: 62, f: 0, color }); }); out.say.push('เลือกได้อย่างเดียว'); },
      tick(s, r, d, p, out, dt) {
        if (!r.deal) { r.aim = near(r.things, p); r.things.forEach((q, i) => { if (!r.deal && s.hold(r.marks[i], p, 62, d.hold, dt)) this.take(s, r, d, p, out, q); }); if (!r.deal && r.left <= 0) s.end(r, out, false, null, { say: 'แท่นหลับไปแล้ว' }); return; }
        r.n += r.killed; r.aim = null; if (!r.mine.size) s.end(r, out, true, r.deal === 'foes' ? d.foesWin : d.luckLose, { say: r.deal === 'foes' ? 'เดิมพันสำเร็จ' : 'รอดมาได้' }); else if (r.left <= 0) s.end(r, out, false, null, { say: 'แพ้เดิมพัน' });
      },
      take(s, r, d, p, out, q) {
        r.deal = q.key; r.things = [q]; q.m = 1; r.marks = [];
        if (q.key === 'blood') { out.cost.push({ hp: d.blood }); return s.end(r, out, true, d.bloodWin, { say: 'แลกเลือดกับพรสองอย่าง' }); }
        if (q.key === 'luck' && r.rng() < 0.5) return s.end(r, out, true, d.luckWin, { x: q.x, y: q.y, say: 'โชคเข้าข้าง' });
        if (q.key === 'luck') { r.goal = 'โชคร้าย ฆ่าให้หมด'; r.need = s.spawn(r, s.roster(r, d.luckFoes), s.places(r, p.x, p.y, SP.NEAR * 0.8, SP.FAR * 0.8, d.luckFoes, { far: p }), out).length; r.left = r.total = d.luckTime; return; }
        r.goal = 'ล้มอีลิทให้ครบ'; r.left = r.total = d.foeTime; r.need = d.foes; for (const z of s.places(r, r.x, r.y, 130, 380, d.foes, { gap: 160, r: 30, far: p })) s.elite(r, z, out);
      },
    },
  };

  // ชนิดของจุดบนแมพ สุ่มแยกจากผัง เพื่อให้ seed เดิมได้ผังและมอนเดิม   ศาลและเหตุการณ์ไม่ซ้ำในชั้นเดียวกัน
  function nameSpots(map) {
    const rng = G.mulberry32(G.hash('kinds', map.seed, map.dungeon, map.floor)), bag = { shrine: [], event: [] }, weigh = W => { let x = rng() * Object.values(W).reduce((a, b) => a + b, 0); for (const k in W) if ((x -= W[k]) < 0) return k; return Object.keys(W)[0]; }, W = {}; for (const k in CONFIG.CHESTS) W[k] = CONFIG.CHESTS[k].weight;
    for (const s of map.spots) { if (s.type === 'chest') s.kind = weigh(s.secret ? CONFIG.SECRET_CHEST : W); else { const B = bag[s.type]; if (!B.length) B.push(...Object.keys(TABLE[s.type])); s.kind = B.splice(Math.floor(rng() * B.length), 1)[0]; } s.name = TABLE[s.type][s.kind].name; }
  }
  const api = { Spots, nameSpots }; if (node) module.exports = api; else root.AldriaMaps = Object.assign(root.AldriaMaps || {}, api);
})(typeof self !== 'undefined' ? self : this);
