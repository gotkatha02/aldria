// plug.js — เสียบระบบท้ายเกมเข้าเกมจริง  โหลดหลัง game/src/57_events.js   ใช้ได้ทั้งในเบราว์เซอร์และ node
// จุดที่เกมเรียก G.eg เองมีแค่ใน game/src/56_floor.js: ชั้นและเลเวลของดันฟาร์ม ห้องผู้เฝ้าหลุม ระยะตื่นของฝูง และของดรอป  ที่เหลือครอบฟังก์ชันเดิมไว้จากที่นี่
(function () {
  'use strict';
  const G = window.G, X = window.AldriaEndgame; if (!G || !X) return; const R = X.R, B = X.B;
  const fxOf = W => (W && W.run && W.run.eg && W.run.eg.fx) || null, GUARD = new Map(X.GUARDS.map(d => [d.name, d]));
  const near = (W, p, r) => { const a = W.rng() * G.TAU, d = Math.sqrt(W.rng()) * r; return G.freeSpot(W, p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, 14, p); };
  const el = { hail: 'น้ำ', bolt: 'ลม', meteor: 'ไฟ' }, dun = W => (W.map && W.map.dungeon) || 1, bossOf = (no, kind) => G.MON.monsters.find(m => m.dungeon === no && m.kind === kind);
  const say = t => { if (G.say) G.say(t); };
  // หน่วยดาเมจของฝูงในดันนี้ ท่าของม็อดแรงเท่ากันทุกดัน
  const unit = W => (W.egUnit = W.egUnit || G.E.unitAt(W.monLevel) * 1.2 * (W.dif ? W.dif.dmg : 1));

  const eg = G.eg = {
    X, next: null,
    // ---------------- เริ่มรอบ: เรียกจากหน้าประตู แล้ว startFloor มารับไปเติมในรอบจริง
    ask(o) { eg.next = o; },
    ready(run) { const n = eg.next; if (run.eg || !n || run.pit || run.town || n.no !== run.dungeon) return; eg.next = null; eg.attach(run, n); },
    attach(run, o) { const r = X.begin(run.pl, run, o); if (!r.ok) return r; run.difIndex = run.eg.dif; const d = G.MON.difficulty[run.difIndex]; run.dif = { hp: d.hp, dmg: d.dmg, elite_mods: d.elite_mods }; return r; },
    // ชั้นของดันฟาร์ม: ชั้นอีลิท -> ชั้นมินิบอส -> ห้องบอส   (ชั้น 1 เดิมไม่มี)  ประตูลัด = ห้องบอสเลย
    floor(run, f) { eg.ready(run); if (!run.eg || !run.eg.farm) return f; if (f < 2) f = run.eg.fx.skip ? 4 : 2; run.floor = f; return f; },
    level(run, lv, boss) { return !run.eg || !run.eg.farm || run.difIndex >= 2 ? lv : Math.min(99, Math.max(R.OPEN, run.pl.level) + (boss ? 2 : 0) + (run.difIndex ? 3 : 0)); },
    wake: W => { const f = fxOf(W); return (f && f.wake) || 0; },
    // ---------------- ผู้เฝ้าหลุม
    guard(W) { const run = W.run; return (run.guard = run.guard || X.guardian(run.pit, run.seed)); },
    // ลานของผู้เฝ้าแต่ละตัว: หอระฆัง โรงหุ่น เหมือง (ไม่มีหมอกหรือลาวาบังท่า)
    room(run, pit) { const g = eg.guard({ run }), A = window.AldriaMaps, no = [7, 5, 3][X.GUARDS.findIndex(d => d.name === g.name)], m = A.generate({ dungeon: no, floor: 'boss', seed: 'guard:' + run.seed + ':' + run.pit, level: 99, look: ['star'] }); m.pit = { tier: pit.tier, floor: 'boss' }; return m; },
    spawnGuard(W, m) { const g = eg.guard(W); m.name = g.name; const b = G.spawnMon(W, g.name, 99, { x: m.x, z: m.y, kind: 'boss', m, mon: g.def, as: X.D.BASE, hpMult: g.def.hp_k, dmgMult: g.def.dmg_k }); b.guard = g; b.element = g.def.element; b.g = {}; return b; },
    // ---------------- ของดรอป: ในดันฟาร์มตำนานใช้พลังของดันนั้น นอกดันฟาร์มไม่มีตำนานเลเวล 90 ขึ้นไป
    drops(W, r) {
      const run = W.run || {}, f = fxOf(W), rng = () => W.rng(); if (f && f.gold) r.gold = Math.round(r.gold * f.gold);
      // บอสดันฟาร์มใช้อัตราบนหน้าประตูอย่างเดียว (eg.prize) ของดรอปบอสแบบเดิมจึงเหลือแค่อีพิค
      if (run.eg && run.eg.farm) { if (W.egBossLoot) r.items = r.items.filter(it => it.rar !== 4).map(it => (X.plain(it), it)); for (const it of r.items) X.ownPower(G.sys, rng, run.dungeon, it); } else if (X.isOpen(W.pl) && !run.test) { let core = 0; for (const it of r.items) if (it.rar === 4) { const sin = G.sys.D.sets.find(s => s.name === it.set).sin; r.tokens[sin] = (r.tokens[sin] || 0) + G.sys.C.SALVAGE_SET_TOKENS; } else core += X.outside(it); r.items = r.items.filter(it => it.rar !== 4); if (core) W.pl.inv.mats.core += core; } return r;
    },
  };

  // ------------------------------------------------------------------ ตัวเลขของมอนตามม็อด และค่าปรับรายดัน (balance.js NORM)
  const spawn0 = G.spawnMon;
  G.spawnMon = (W, name, L, o) => {
    o = o || {}; const run = W.run, E = run && run.eg, f = fxOf(W); if (E && f.emods && o.mods && o.mods.length && !o.egMods) { const have = o.mods.slice(), pool = G.MON.elite_mods.map(m => m.name).filter(n => !have.includes(n)); for (let i = 0; i < f.emods && pool.length; i++) have.push(pool.splice(Math.floor(W.rng() * pool.length), 1)[0]); o = Object.assign({}, o, { mods: have, egMods: 1 }); }
    const e = spawn0(W, name, L, o); if (!E || e.dummy) return e; const k = e.kind === 'normal' ? 'N' : e.boss ? 'B' : 'E', N = E.farm && B.NORM[(e.mon && e.mon.dungeon) || run.dungeon], n = N && N[e.kind];
    const hp = (n ? n[0] : 1) * (f['hp' + k] || 1), hit = (n ? n[1] : 1) * (f.dmg || 1) * (e.boss ? f.dmgB || 1 : 1); e.hp *= hp; e.maxHp *= hp; e.hit *= hit; if (e.baseHit) e.baseHit *= hit;
    if (f.speed) e.speed *= f.speed; if (f.haste) { e.interval /= f.haste; } if (e.boss && f.enrage) e.enrageAt = f.enrage; return e;
  };
  const pdmg = G.hitEnemy; G.hitEnemy = (W, e, d, o) => { const f = fxOf(W); let k = (f && f.pdmg) || 1; if (W.egBuff && W.egBuff.until > W.t) k *= 1 + W.egBuff.v; return pdmg(W, e, k === 1 || (o && o.raw) ? d : d * k, o); };
  const hurt0 = G.hurtPlayer; G.hurtPlayer = (W, raw, o) => {
    const f = fxOf(W), p = W.player; if (!f || !p || p.dead) return hurt0(W, raw, o); const e = o && o.from, k = (f.ptaken || 1) * (f.grudge && e && e.maxHp && !e.boss && e.hp < e.maxHp * 0.5 ? 1 + f.grudge : 1), was = p.hp;
    if (f.revive && !W.run.eg.revived && !p.buffs.some(b => b.revive)) { const b = { revive: f.revive, egr: 1, name: 'ผ้าคลุมผี', t: 1e9, until: 1e9 }; p.buffs.push(b); hurt0(W, raw * k, o); if (p.buffs.includes(b)) p.buffs = p.buffs.filter(q => q !== b); else W.run.eg.revived = true; } else hurt0(W, raw * k, o);
    if (f.jinx && p.hp < was && !p.dead && e && W.rng() < f.jinx) G.playerStatus(W, 'คำสาป');
  };
  const proj0 = G.addProj; G.addProj = (W, q) => { const f = fxOf(W), r = proj0(W, q); if (f && f.spread && q.team === 'm' && q.kind === 'mon' && !q.eg && q.src && q.src.kind === 'normal') { const a = Math.atan2(q.vz, q.vx), v = Math.hypot(q.vx, q.vz); for (const s of [-0.3, 0.3]) proj0(W, Object.assign({}, q, { eg: 1, hitIds: new Set(), vx: Math.cos(a + s) * v, vz: Math.sin(a + s) * v, dmg: q.dmg * 0.8 })); } return r; };

  // ------------------------------------------------------------------ ดาวบาป: เพิ่มดาเมจกับ HP ในที่เดียว หน้าจอกับสนามจึงตรงกัน
  const stats0 = G.statsOf; G.statsOf = (pl, over) => { const s = stats0(pl, over), q = X.starPower(pl); if (!q.n) return s; s.dps *= q.dmg; s.dpsPack *= q.dmg; s.maxHp *= q.hp; s.gear = Object.assign({}, s.gear, { hp: s.gear.hp * q.hp, dmg: s.gear.dmg * q.dmg }); s.def = Object.assign({}, s.def, { max_hp: s.def.max_hp * q.hp }); s.stars = q; return s; };

  // ------------------------------------------------------------------ มอนตาย
  const kill0 = G.killEnemy; G.killEnemy = (W, e, o) => {
    const was = e.dead; kill0(W, e, o); if (was || !e.dead || !W.run || e.decoy) return; const E = W.run.eg, f = fxOf(W); if (e.guard) eg.guardDown(W, e); if (!f) return;
    if (e.kind === 'normal' && !e.minion && !e.risen) {
      const u = unit(W), roll = W.rng();
      if (f.boom && roll < f.boom) G.addWarn(W, { shape: 'circle', x: e.x, z: e.z, r: 105, tele: 1, dmg: u * 2.2, el: 'ไฟ', magic: true, col: '#ffa040' });
      if (f.lava && roll < f.lava) G.addZone(W, { team: 'm', x: e.x, z: e.z, r: 62, life: 4, tick: 0.5, dmg: u * 0.4, el: 'ไฟ', col: '#ff7a2a' });
      if (f.rot && roll < f.rot) G.addZone(W, { team: 'm', x: e.x, z: e.z, r: 85, life: 5, tick: 1, dmg: u * 0.6, el: 'พิษ', status: 'ช้าลง', col: '#8fd04a' });
      if (f.rise && roll < f.rise) G.later(W, 0.9, () => { if (W.over) return; const k = G.spawnMon(W, e.name, e.L, { x: e.x, z: e.z, kind: 'normal', minion: true, hpMult: 0.5 * 0.7, wait: 0.4 }); k.risen = true; G.ring(W, e.x, e.z, 60, '#7fe8a0', 0.4, 6); });
    }
    if (f.nova && !e.minion) { E.novaN = (E.novaN || 0) + 1; if (E.novaN >= f.nova) { E.novaN = 0; const p = W.player; if (p) { G.ring(W, p.x, p.z, 420, '#ffe27a', 0.6, 14); G.burst(W, p.x, p.z, 60, '#ffe27a', 30, 380, 0.7); G.shake(W, 8); G.sfx('boom'); for (const q of W.ents.slice()) if (q.team === 'm' && !q.dead && G.inCircle(q, p.x, p.z, 420)) G.hitEnemy(W, q, q.maxHp * (q.kind === 'normal' ? 0.4 : 0.03), { raw: true, noCrit: true, dotTick: true, el: 'แสง', gem: 'หม้อเก็บดาว' }); } } }
    if (f.eliteDust && e.kind === 'elite' && !e.minion && W.rng() < f.eliteDust) { X.open(W.pl).d[W.run.dungeon].dust++; E.dust = (E.dust || 0) + 1; G.floatText(W, e.x, e.z, e.h, 'เศษดาว +1', '#ffe27a', 20); }
    if (e.stray && f.strayCoin) { X.open(W.pl).d[e.stray].coins++; (E.coins = E.coins || {})[e.stray] = ((E.coins || {})[e.stray] || 0) + 1; G.floatText(W, e.x, e.z, e.h, 'เหรียญ' + G.dunInfo(e.stray).name + ' +1', '#ffd23a', 20); }
    if (e.boss && E.farm && !e.minion && W.kind === 'boss' && !E.loot) eg.prize(W, e);
  };
  const loot0 = G.rollLoot; G.rollLoot = (W, e) => { W.egBossLoot = !!e.boss; try { loot0(W, e); } finally { W.egBossLoot = false; } };
  // บอสดันฟาร์มล้ม: ของเฉพาะดันตกพื้นรอบตัว
  eg.prize = (W, e) => {
    const E = W.run.eg, l = E.loot = X.rollBoss(G.sys, W.pl.inv, E, () => W.rng()); E.gain = X.finish(W.pl, E, l, eg.topKey(W.pl)); let i = 0;
    for (const it of l.items) { const a = W.rng() * G.TAU, q = G.freeSpot(W, e.x + Math.cos(a) * (50 + i * 14), e.z + Math.sin(a) * (50 + i * 14), 12, e); i++; W.loot.push({ x: q.x, z: q.z, x0: e.x, z0: e.z, t: 0, item: it }); G.sfxAt(W, 'drop', q, it.rar); }
  };
  eg.guardDown = (W, e) => { if (W.run.prize) return; W.run.prize = X.beatGuard(W.pl, e.guard, W.run.seed, eg.topKey(W.pl)); };
  // ขั้นกุญแจสูงสุดที่ความยากของมันปลดแล้ว
  eg.difOpen = (pl, i) => i <= 1 || (pl.pitBest || 0) >= [0, 0, 20, 35, 50, 65][i];
  eg.topKey = pl => { let t = 1; for (let i = 2; i <= 5; i++) if (eg.difOpen(pl, R.KEY[i].dif)) t = i; return t; };

  // ------------------------------------------------------------------ ทุกก้าวของชั้น
  const every = (W, k, s, dt, fn) => { const T = W.egT = W.egT || {}; if (T[k] == null) T[k] = s * 0.6; if ((T[k] -= dt) <= 0) { T[k] = s; fn(); } };
  function tick(W, dt) {
    const p = W.player, E = W.run && W.run.eg; if (!p || p.dead || W.over || W.safe || W.kind === 'dummy') return; if (W.guardB) guardTick(W, dt); if (!E) return; const f = E.fx; if (!W.bossDead) E.t += dt;
    if (f.heal && W.egHp != null && p.hp > W.egHp && p.hp - W.egHp < p.maxHp * 0.2) p.hp = W.egHp + (p.hp - W.egHp) * f.heal; W.egHp = p.hp;
    if (!W.egSet) { W.egSet = true; setup(W, f); }
    const foe = W.boss && !W.boss.dead ? W.boss : G.nearestEnemy(W, p.x, p.z, 460), u = unit(W); if (f.move) p.egMove = f.move;
    if (foe) {
      if (f.hail) every(W, 'hail', f.hail, dt, () => { for (let i = 0; i < 2; i++) { const q = i ? near(W, p, 170) : p; G.addWarn(W, { shape: 'circle', x: q.x, z: q.z, r: 78, tele: 1.2 + i * 0.2, dmg: u * 2, magic: true, el: el.hail, status: 'แช่แข็ง', col: '#7ad0ff' }); } });
      if (f.bolt) every(W, 'bolt', f.bolt, dt, () => G.addWarn(W, { shape: 'circle', x: p.x, z: p.z, r: 66, tele: 0.9, dmg: u * 2.6, magic: true, el: el.bolt, col: '#ffe94a', shake: 3 }));
      if (f.meteor) every(W, 'meteor', f.meteor, dt, () => { for (let i = 0; i < 3; i++) { const q = i ? near(W, p, 230) : p; G.addWarn(W, { shape: 'circle', x: q.x, z: q.z, r: 95, tele: 1.1 + i * 0.25, dmg: u * 3, magic: true, el: el.meteor, col: '#ffb040', shake: 4 }); } });
    }
    if (f.grudge) for (const e of W.ents) if (e.team === 'm' && !e.dead && !e.angryEg && !e.boss && e.hp < e.maxHp * 0.5) { e.angryEg = true; e.speed *= 1.35; }
    if (f.stalker) stalker(W, dt, p, u);
    if (f.twins && W.floor === 3 && !W.egTwin && W.t > 18) { W.egTwin = true; const m = bossOf(W.run.dungeon, 'miniboss'), a = W.rng() * G.TAU, q = G.freeSpot(W, p.x + Math.cos(a) * 420, p.z + Math.sin(a) * 420, 30, p), c = G.spawnMon(W, m.name, W.monLevel, { x: q.x, z: q.z, kind: 'miniboss', wait: 0.8 }); G.floatText(W, c.x, c.z, c.h, 'แฝดของ' + m.name.split(' ')[0] + 'มาตามหาพี่!', '#ffb03c', 23); say('แฝดของมินิบอสมาแล้ว'); }
    const b = W.boss; if (b && !b.dead && W.kind === 'boss') {
      const h = b.hp / b.maxHp, S = b.egS = b.egS || {};
      for (const [k, at] of [['s1', 0.66], ['s2', 0.33]]) if (f.shade && !S[k] && h < at) { S[k] = 1; const q = near(W, b, 160), c = G.spawnMon(W, b.look, b.L, { x: q.x, z: q.z, kind: 'miniboss', minion: true, label: 'เงาของ' + b.name, size: 0.6, wait: 0.6 }); c.hp = c.maxHp = b.maxHp * 0.12; c.hit = b.baseHit * 0.6; c.boss = false; c.skills = c.skills.filter(s => !s.lethal && !/ทั้งห้อง/.test(s.area)); W.boss = b; G.floatText(W, c.x, c.z, c.h, 'เงาแยกร่าง!', '#c8a0ff', 24); }
      if (f.duo && !S.duo && h < 0.66) { S.duo = 1; const no = W.run.dungeon % 7 + 1, m = bossOf(no, 'miniboss'), q = near(W, b, 200), c = G.spawnMon(W, m.name, b.L, { x: q.x, z: q.z, kind: 'miniboss', minion: true, wait: 0.6 }); c.heavy = true; G.floatText(W, c.x, c.z, c.h, m.name + ' โดดมาช่วย!', '#ffb03c', 22); }
    }
  }
  function setup(W, f) {
    if (W.kind !== 'floor' || !W.map) return; const G0 = W.asleep.filter(q => G.dd(q.g.x, q.g.y, W.player.x, W.player.z) > 700), at = i => { const L = G0.length ? G0 : W.asleep, q = L[Math.floor(W.rng() * L.length)]; return q ? { x: q.g.x, z: q.g.y } : null; };
    const put = (name, x, z, tag) => { const id = W.map.monsters.length ? Math.max(...W.map.monsters.map(m => m.id)) + 1 : 1, q = G.freeSpot(W, x + 60, z + 40, 30, { x, z }), m = { id, name, kind: 'miniboss', role: G.monInfo(name).role, level: W.monLevel, x: q.x, y: q.z, group: W.map.groups.length, mods: [] }, g = { id: W.map.groups.length, kind: 'miniboss', x: q.x, y: q.z, first: W.map.monsters.length, count: 1 }, c = window.AldriaMaps.toGrid(q.x, q.z); g.u = c.u; g.v = c.v; m.stray = tag; W.map.monsters.push(m); W.map.groups.push(g); W.asleep.push({ g, on: false }); };
    for (let i = 0; i < Math.min(2, f.stray || 0); i++) { let no = 1 + Math.floor(W.rng() * 6); if (no >= W.run.dungeon) no++; const q = at(); if (q) put(bossOf(no, 'miniboss').name, q.x, q.z, no); }
  }
  // เงาตามตัว: เดินมาตรงๆ ช้ากว่าคุณ โดนแล้วเจ็บและมันถอยไปตั้งหลัก
  function stalker(W, dt, p, u) {
    const s = W.egSt = W.egSt || { x: p.x - 700, z: p.z - 300, rest: 4 }; if (s.rest > 0) { s.rest -= dt; if (s.rest <= 0) { const a = W.rng() * G.TAU; s.x = p.x + Math.cos(a) * 620; s.z = p.z + Math.sin(a) * 620; s.life = 14; s.zn = G.addZone(W, { team: 'm', x: s.x, z: s.z, r: 74, life: 15, tick: 99, dmg: 0, el: 'มืด', col: '#7a4ae0' }); } return; }
    const d = G.dd(s.x, s.z, p.x, p.z), v = 165 * dt; s.x += (p.x - s.x) / (d || 1) * v; s.z += (p.z - s.z) / (d || 1) * v; s.zn.x = s.x; s.zn.z = s.z; s.life -= dt; let gone = s.life <= 0;
    if (d < 70 && !(p.iframe > 0)) { G.hurtPlayer(W, p.maxHp * 0.14, { flat: true, dot: true, how: 'เงาตามตัว' }); G.burst(W, p.x, p.z, 50, '#7a4ae0', 16, 260); G.sfx('hurt_big'); gone = true; } if (gone) { s.zn.life = 0; s.rest = 7; }
  }
  const floor0 = G.updateFloor; G.updateFloor = (W, dt) => { floor0(W, dt); tick(W, dt); };
  // ลมส่งท้าย แม่เหล็กฝูง: ก้าวเพิ่มจากความเร็วที่เดินอยู่
  const mons0 = G.updateMonsters; G.updateMonsters = (W, dt) => { const p = W.player, f = fxOf(W); if (f && f.move && p && !p.dead && !(p.dodgeT > 0) && (p.vx || p.vz)) G.walk(W, p, p.vx * (f.move - 1) * dt, p.vz * (f.move - 1) * dt, 22); mons0(W, dt); };

  // ------------------------------------------------------------------ บอสผู้เฝ้าหลุม 3 ตัว: กลไกและท่าพิเศษ (ท่าวงกับกรวยธรรมดาใช้ของเกม)
  const tell = (W, e, t, c, s) => G.floatText(W, e.x, e.z, e.h + 16, t, c || '#ffe27a', s || 24), face = (e, k, T) => { if (e.view) { e.view.face(e.dir); try { e.view.play('windup', { skill: k, dur: Math.max(0.05, T) }); } catch (x) { e.view.play('windup', { dur: T }); } } };
  const cd = (e, k, s, dt, fn, first) => { const g = e.g; if (g[k] == null) g[k] = first == null ? s * 0.5 : first; if ((g[k] -= dt) <= 0 && !(e.windup > 0)) { g[k] = s; fn(); } };
  const THINK = {
    'คุณยายกวาดดาว'(W, e, dt, h, T) {
      const p = W.player, g = e.g;
      cd(e, 'stars', h < 0.33 ? 16 : 22, dt, () => { const n = T > 2 && h < 0.33 ? 7 : 5, L = g.L = []; for (let i = 0; i < n; i++) { const q = near(W, i % 2 ? p : e, 380); L.push({ x: q.x, z: q.z, zn: G.addZone(W, { team: 'a', x: q.x, z: q.z, r: 46, life: 9.2, tick: 99, col: '#ffe27a', soft: true }) }); } g.at = W.t + 9; tell(W, e, 'ดาวตกพื้นแล้ว รีบเก็บ!'); }, 7);
      if (g.L) { for (const s of g.L) if (!s.got && G.dd(s.x, s.z, p.x, p.z) < 62) { s.got = true; s.zn.life = 0; const b = W.egBuff && W.egBuff.until > W.t ? W.egBuff.v : 0; W.egBuff = { v: Math.min(0.42, b + 0.06), until: W.t + 10 }; G.floatText(W, p.x, p.z, p.h + 20, 'เก็บดาว! ตีแรง +' + Math.round(W.egBuff.v * 100) + '%', '#ffe27a', 20); G.sfx('pickup'); }
        if (W.t > g.at) { const left = g.L.filter(s => !s.got); g.L = null; if (left.length) { face(e, 'boss:กวาดหน้าลาน', 1.1); e.windup = 1.1; tell(W, e, 'กวาด!'); for (const s of left) G.addWarn(W, { shape: 'circle', x: s.x, z: s.z, r: 185, tele: 1.3, dmg: e.hit * 2.4, magic: true, el: 'แสง', src: e, col: '#ffd34e', shake: 6 }); e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.01 * left.length); } } }
      if (T > 1 && h < 0.66) cd(e, 'mop', 19, dt, () => { for (let i = 0; i < 3; i++) { const q = near(W, p, 300); G.addZone(W, { team: 'm', x: q.x, z: q.z, r: 105, life: 8, tick: 0.8, dmg: e.hit * 0.25, el: 'น้ำ', status: 'ช้าลง', col: '#8fd8ff' }); } tell(W, e, 'อย่าเพิ่งเหยียบ พื้นเปียก', '#8fd8ff', 20); });
    },
    'ทวนเข็ม ผู้เฝ้าเมื่อวาน'(W, e, dt, h, T) {
      const p = W.player, g = e.g; cd(e, 'steps', h < 0.33 ? 12 : 16, dt, () => { g.until = W.t + 6; g.n = 0; tell(W, e, 'จำได้ว่าคุณเคยยืนตรงนั้น', '#b5a0ff'); }, 6);
      if (g.until > W.t && (g.n -= dt) <= 0) { g.n = 0.7; G.addWarn(W, { shape: 'circle', x: p.x, z: p.z, r: 84, tele: 1.3, dmg: e.hit * 1.8, magic: true, el: 'มืด', src: e, col: '#9a7aff' }); }
      if (T > 1 && !g.back && h < 0.4) { g.back = { t: 6, hp: e.hp }; e.windup = 0; tell(W, e, 'ย้อนเวลา! ตีให้หลุด', '#ff9dc4', 28); face(e, 'boss:ตีระฆังชั่วโมง', 6); e.windup = 6; e.onWind = null; }
      if (g.back && g.back.t > 0) { g.back.t -= dt; if (g.back.hp - e.hp > e.maxHp * 0.03) { g.back.t = 0; e.windup = 0; if (e.view) e.view.stop(); tell(W, e, 'เวลาเดินต่อ!', '#8aff9a'); } else if (g.back.t <= 0) { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.1); tell(W, e, 'เมื่อวานกลับมา +10%', '#ff9a9a'); } }
    },
    'วาฬกลืนฟ้า'(W, e, dt, h, T) {
      const p = W.player, g = e.g; if (e.hidden) return;
      if (!(g.suck > 0)) cd(e, 'gulp', T > 2 && h < 0.33 ? 13 : 18, dt, () => { g.suck = 3; tell(W, e, 'สูดดดด…', '#8fd8ff', 28); face(e, 'boss:กลืนฟ้า', 3); e.windup = 3; }, 8);
      if (g.suck > 0) { g.suck -= dt; if (p.dodgeT > 0 && p.pull) { p.pull = null; g.free = W.t + 0.7; } else if (!(g.free > W.t)) p.pull = { x: e.x, z: e.z, v: 150 }; if (g.suck <= 0) { p.pull = null; const d = G.dd(e.x, e.z, p.x, p.z); G.ring(W, e.x, e.z, e.r + 70, '#8fd8ff', 0.4, 12); G.shake(W, 8); if (d < e.r + 70) G.hurtPlayer(W, Math.min(e.hit * 4, p.maxHp * 0.45 / Math.max(0.2, G.takenMult(p.st, 99, false))), { from: e, how: 'งับ' }); } }
      if (T > 1 && h < 0.66) cd(e, 'fish', 25, dt, () => { const sw = G.MON.monsters.find(m => m.dungeon === 4 && m.role === 'ฝูง') || G.MON.monsters.find(m => m.dungeon === 4); for (let i = 0; i < 4; i++) { const q = near(W, e, e.r + 90), k = G.spawnMon(W, sw.name, 99, { x: q.x, z: q.z, minion: true, kind: 'normal', wait: 0.4 }); k.ttl = 16; } tell(W, e, 'คายปลาดาว', '#8fd8ff', 20); });
    },
  };
  const BELOW = { 'ไล่กวาด': 0.66, 'ตีระฆังชั่วโมง': 0.66, 'ดำลงฟ้า': 0.66, 'กลืนฟ้า': 0.33 };
  function guardTick(W, dt) {
    const e = W.guardB; if (!e || e.dead || e.wait > 0) return; const p = W.player; if (!e.egInit) { e.egInit = true; for (const s of e.skills) if (BELOW[s.name]) s.below = BELOW[s.name]; } const held = e.st && (e.st.stun > 0 || e.st.freeze > 0); if (!held && p) THINK[e.guard.name](W, e, dt, e.hp / e.maxHp, e.guard.tricks);
  }
  const base = (W, e, sk) => ({ dmg: e.hit * (sk.dmg || 1), magic: sk.type === 'magic', el: e.element, src: e });
  const SKILL = {
    // เส้นหมุนรอบตัว 6 จังหวะ เดินตามเข็มไปทางเดียวกันจะพ้น
    'เข็มยาวเข็มสั้น'(W, e, sk) { const p = W.player, a0 = G.angTo(e, p), s = W.rng() < 0.5 ? 1 : -1, two = e.guard.tricks > 2 && e.hp < e.maxHp * 0.33; G.turn(e, a0); face(e, sk.key, sk.tele + 1.6); e.windup = sk.tele + 1.7; for (let i = 0; i < 6; i++) for (const k of two ? [0, Math.PI] : [0]) G.addWarn(W, Object.assign(base(W, e, sk), { shape: 'line', x: e.x, z: e.z, ang: a0 + k + s * i * 0.42, len: 900, wid: 84, tele: sk.tele + i * 0.32, col: '#b5a0ff', shake: 2 })); return true; },
    // วงแหวน: ชิดตัวหรือออกไปไกล
    'ตีระฆังชั่วโมง'(W, e, sk) { face(e, sk.key, sk.tele); e.windup = sk.tele; tell(W, e, 'เข้ามาใกล้ๆ หรือออกไปไกลๆ', '#d5c5ff', 20); G.addWarn(W, Object.assign(base(W, e, sk), { shape: 'ring', x: e.x, z: e.z, r0: e.r + 95, r: e.r + 420, tele: sk.tele, col: '#b5a0ff', shake: 8 })); return true; },
    'ดำลงฟ้า'(W, e, sk) {
      const p = W.player, T = sk.tele, x = p.x, z = p.z; face(e, sk.key, T); e.windup = T + 0.3; G.later(W, 0.4, () => { if (!e.dead) e.hidden = true; });
      G.addWarn(W, Object.assign(base(W, e, sk), { shape: 'circle', x, z, r: 215, tele: T, col: '#5aa8ff', shake: 12, onFire: () => { e.hidden = false; const q = G.freeSpot(W, x, z, 40); e.x = q.x; e.z = q.z; if (!e.dead) G.addWarn(W, Object.assign(base(W, e, sk), { shape: 'ring', x, z, r0: 225, r: 430, tele: 0.8, dmg: e.hit * 2, col: '#8fd8ff', shake: 6 })); } })); return true;
    },
    'กลืนฟ้า'(W, e, sk) {
      const p = W.player, A = window.AldriaMaps, L = []; for (let i = 0, n = 0; i < 60 && L.length < 3; i++) { const q = near(W, p, 230 + n * 6); n++; if (L.every(s => G.dd(s.x, s.z, q.x, q.z) > 240) && G.dd(q.x, q.z, e.x, e.z) > e.r + 60 && (!W.map || A.walkable(W.map, q.x, q.z))) L.push({ x: q.x, z: q.z, r: 105 }); } if (!L.length) L.push({ x: p.x, z: p.z, r: 105 });
      const T = 3.6; face(e, sk.key, T); e.windup = T; W.safeSpots = L; tell(W, e, 'กลืนฟ้า! ขึ้นเกาะดาว', '#ff4040', 28); G.sfx('star_warn'); G.addWarn(W, { shape: 'room', x: e.x, z: e.z, safe: L, tele: T, dmg: e.hit * 6, magic: true, el: e.element, src: e, lethal: true, col: '#ff2a2a', shake: 16, onFire: () => { W.safeSpots = null; } }); return true;
    },
  };
  const skill0 = G.monSkill; G.monSkill = (W, e, sk, d) => (e.guard && SKILL[sk.name] ? SKILL[sk.name](W, e, sk, d) : skill0(W, e, sk, d));
  const think0 = G.bossThink; G.bossThink = (W, e, dt, d, held) => { if (e.guard) W.guardB = e; return think0(W, e, dt, d, held); };
  const down0 = G.bossDown; G.bossDown = (W, e) => { W.guardB = null; down0(W, e); };

  // ดันแรกที่ชนะในโหมดฟาร์มไม่ข้ามลำดับเรื่อง: ปลดต่อเมื่อเป็นดันถัดไปจริงๆ
  const first0 = G.firstClear; G.firstClear = (pl, no) => (G.run && G.run.eg && G.run.eg.farm && no !== (pl.cleared || 0) + 1 ? null : first0(pl, no));
  if (G.listen) G.listen(what => { if (!G.pl) return; if (what === 'open') { X.open(G.pl); eg.back = X.giveBack(G.pl); } else if ((what === 'town' || what === 'map') && G.pl.endgame) G.pl.endgame.held = null; });
})();
