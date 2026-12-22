// 53_support.js — skills that deal no damage themselves, working for real in a fight: buffs, curses, shields, heals,
// stealth, substitution, auras; and the chakra bar that pays for every skill.
// The planner counts these as averages. A fight switches them on and off instead, and keeps the average the same:
// a buff worth R on the sheet with uptime u multiplies damage by 1 + (R - 1) / u while it lasts, and everything is
// divided by R, so using it on cooldown gives the sheet's number and forgetting it gives less.
'use strict';
(function () {
  const N = G.NINJA, CH = N.chakra;
  const LIVE = new Set(['buff', 'curse', 'shield', 'heal', 'util', 'move', 'control']);
  const one = (m, k) => (m && m.has(k) ? m.get(k) : 1);
  G.isSupport = g => !!g && !g.damage && LIVE.has(g.role);

  // ------------------------------------------------------------------ the numbers of one fight (once per run and level-up)
  G.liveNumbers = (pl, st) => {
    const E = G.E, cfg = st.cfg, L = pl.level, r = st.rep.r, M = r.M, kit = {};
    const gems = cfg.gems.map(n => G.GEM.get(n)).filter(Boolean), clones = gems.some(g => g.s.clones);
    const live = gems.filter(g => g.name !== st.main && G.isSupport(g)), liveNames = new Set(live.map(g => g.name));
    let K0 = 1;
    for (const g of gems) {
      const lv = Math.max(1, E.gemLevelAt(g, L)), eff = one(M.eff, g.name) * one(M.aura_eff, g.name);
      const blood = M.blood || M.hpcost.has(g.name), base = (g.chakra || 0) * one(M.costm, g.name) * Math.max(0.5, 1 - M.cost);
      const k = kit[g.name] = { g, cd: Math.max(0.8, (g.cooldown_s || 4) * one(M.cdm, g.name) * (1 - st.cdr)), dur: g.duration_s || 6, cost: blood ? 0 : base, hpCost: blood ? base * CH.hp_pct_per_chakra / 100 : 0, m: 1, fx: {} };
      for (const f of g.effects || []) k.fx[f.label] = (f.L1 + (f.L20 - f.L1) * (lv - 1) / 19) / 100 * eff;
      if (liveNames.has(g.name) && (g.role === 'buff' || g.role === 'curse')) {
        const q = E.evaluate(Object.assign({}, cfg, { mute: [g.name] }));
        const R = q ? Math.max(1, Math.sqrt((r.st_u / q.st_u) * (r.pk_u / q.pk_u))) : 1;
        const up = Math.max(0.15, Math.min(1, (k.dur + (g.time_s || 0.3)) / k.cd));
        k.m = 1 + (R - 1) / up; K0 /= R;
      }
      // rules like "twice as strong below 30% HP" sit in the sheet as averages: take the average out, the hit puts it back
      let avg = (g.savg && g.savg[0]) || 1;
      for (const sp in E.C.CLONE_BONUS) if (clones && g.s.sp.includes(sp)) avg *= 1 + E.C.CLONE_BONUS[sp];
      if (g.s.sp.includes('bonus_status') && gems.some(o => o !== g && ((o.dot && want(g).includes(o.dot.status)) || (o.cc || []).some(c => want(g).includes(c))))) avg *= 1.5;
      k.avg = avg;
    }
    const keep = cfg.gems.filter(n => !liveNames.has(n)), def = E.fullDefence(Object.assign({}, cfg, { gems: keep }), L, E.defence(cfg, L));
    def.def_ *= st.gear.def; def.max_hp *= st.gear.hp;
    const auras = gems.filter(g => g.role === 'aura');
    const reserve = M.blood ? 0 : auras.reduce((a, g) => a + (M.hpcost.has(g.name) ? 0 : g.chakra_reserve || 0), 0);
    const max = CH.max * (1 + Math.max(0, M.sp || 0));
    const av = (lab) => auras.reduce((a, g) => a + (kit[g.name].fx[lab] || 0), 0);
    return { kit, K0, def, dps: st.dps, max, reserve: Math.min(reserve, max * 0.6), usable: max - Math.min(reserve, max * 0.6),
      regen: (CH.regen + CH.regen_per_level * L) * (1 + (M.regen || 0)), auras, move: av('ความเร็วเคลื่อนที่ %'), thorns: av('สะท้อนดาเมจประชิด %'), slowNear: av('ศัตรูรอบตัวช้าลง %'),
      procs: auras.filter(g => (st.frac[g.name] || 0) > 0.001) };
  };
  const want = g => ({ 'ระเบิดพิษ': ['พิษ'], 'ผลิบานโลหิต': ['เลือดไหล'], 'ผลึกระเบิด': ['ช้าลง', 'แช่แข็ง'] }[g.name] || []);
  G.costOf = (p, g) => { const k = p.num.kit[g.name]; return k ? Math.min(k.cost, p.num.usable) : 0; };
  // which rules of a damage skill hold on this target right now
  G.ruleMult = (W, p, g, e) => {
    const k = p.num.kit[g.name], sp = g.s.sp; if (!k || !sp.length) return 1;
    let m = 1 / k.avg; const X = N.execute;
    if (sp.includes('execute')) m *= e.hp / e.maxHp < X.below ? X.mult : 1;
    if (sp.includes('stealth_bonus')) m *= p.stealth || Math.sign(e.x - p.x) === (e.face || 1) ? 1.5 : 1;
    if (sp.includes('vs_dark_50')) m *= /มืด|วิญญาณ/.test(e.element || '') ? 1.5 : 1;
    if (sp.includes('vs_dark_x2')) m *= /มืด|วิญญาณ/.test(e.element || '') ? 2 : 1;
    if (sp.includes('bonus_status')) m *= want(g).some(s => (e.dots && e.dots[s] > 0) || (s === 'ช้าลง' && e.st.slow > 0) || (s === 'แช่แข็ง' && e.st.freeze > 0)) ? 1.5 : 1;
    if (sp.includes('pen30')) m *= k.avg;            // always on: keep the average
    if (sp.includes('ki_finisher')) m *= k.avg;
    return m;
  };

  // ------------------------------------------------------------------ chakra
  G.gainChakra = (p, v) => { p.ch = Math.min(p.num.usable, p.ch + v); };
  G.payFor = (W, p, g) => {
    const k = p.num.kit[g.name], c = G.costOf(p, g);
    if (p.ch < c - 0.01) return false;
    p.ch -= c; if (W.stat) W.stat.chakra.spent += c;
    if (k && k.hpCost > 0) p.hp = Math.max(1, p.hp - p.maxHp * k.hpCost);
    return true;
  };

  // ------------------------------------------------------------------ heals and shields
  G.healPlayer = (W, amount, quiet) => {
    const p = W.player; if (!p || p.dead || amount <= 0) return;
    const v = Math.min(amount, p.maxHp - p.hp); p.hp += v; if (W.stat) W.stat.heal += v;
    if (!quiet) W.nums.push({ x: p.x, z: p.z, y: p.h * 0.95, t: 0, life: 0.9, text: '+' + G.fmt(Math.max(v, 0)), col: '#8aff9a', size: 20, vy: 60 });
  };
  G.shieldPlayer = (W, name, amount, secs, o) => {
    const p = W.player; p.shields = p.shields.filter(s => s.name !== name);
    p.shields.push(Object.assign({ name, hp: amount, max: amount, until: W.t + secs }, o || {}));
    G.floatText(W, p.x, p.z, p.h + 16, 'โล่ +' + G.fmt(amount), '#bfe6ff', 17); G.log(W, 'shield', 'โล่จาก' + name + ' กันได้ ' + G.fmt(amount));
  };
  G.shieldOf = p => p.shields.reduce((a, s) => a + s.hp, 0);
  const burstShield = (W, s) => {          // some shields go off when they break or run out
    const p = W.player; if (!s.boom || s.gone) return; s.gone = true;
    G.ring(W, p.x, p.z, 180, s.boom, 0.35, 9);
    for (const e of G.enemiesIn(W, e => G.inCircle(e, p.x, p.z, 180))) { G.pushEnemy(e, p.x, 1.1); G.slow(e, 0.3, 2); }
  };
  G.absorb = (W, d) => {
    const p = W.player;
    for (const s of p.shields) { if (d <= 0) break; const v = Math.min(s.hp, d); s.hp -= v; d -= v; if (W.stat) W.stat.absorb += v; if (s.hp <= 0.01) burstShield(W, s); }
    p.shields = p.shields.filter(s => s.hp > 0.01);
    return d;
  };

  // ------------------------------------------------------------------ using a support skill
  const ZONE_R = 170;
  G.castSupport = (W, p, g, tgt) => {
    const k = p.num.kit[g.name], f = k.fx, dur = k.dur, sh = g.ctx && g.ctx.shape, now = W.t;
    const fx = { name: g.name, gem: g, t0: now, until: now + dur, m: g.role === 'buff' ? k.m : 1 }; let keep = g.role === 'buff';
    const near = r => G.enemiesIn(W, e => G.inCircle(e, p.x, p.z, r));
    const has = lab => f[lab] != null;
    if (has('ลดดาเมจที่ได้รับ %')) { fx.less = f['ลดดาเมจที่ได้รับ %']; keep = true; }
    if (has('DEF %')) fx.def = f['DEF %'];
    if (has('ความเร็วเคลื่อนที่ %')) { fx.move = f['ความเร็วเคลื่อนที่ %']; keep = true; }
    if (has('ดูดเลือด % ของดาเมจ')) fx.leech = f['ดูดเลือด % ของดาเมจ'];
    if (has('เสีย HP % ต่อวิ')) fx.drain = f['เสีย HP % ต่อวิ'];
    if (has('ฟื้น HP % ตลอดเวลา')) { fx.regen = f['ฟื้น HP % ตลอดเวลา'] / dur; keep = true; }
    if (has('คลื่นกระแทกทุกการตี % ATK')) fx.wave = f['คลื่นกระแทกทุกการตี % ATK'];
    if (has('จ่าย HP ปัจจุบัน %')) p.hp = Math.max(1, p.hp * (1 - f['จ่าย HP ปัจจุบัน %']));
    if (has('ฟื้น HP %')) { G.healPlayer(W, p.maxHp * f['ฟื้น HP %']); if (g.name === 'แสงเยียวยา') G.cleanse(p); }
    if (has('โล่ดูดซับ % HP')) G.shieldPlayer(W, g.name, p.maxHp * f['โล่ดูดซับ % HP'], dur, { boom: g.name === 'เกราะน้ำแข็ง' ? '#9ae8ff' : g.name === 'โล่โลหิต' ? '#ff5a6a' : null, chill: g.name === 'เกราะน้ำแข็ง', rock: g.name === 'กำแพงศิลา' });
    if (has('ไม่เสียเลือดจากการโดนตีครั้งแรก')) { fx.sub = true; keep = true; }
    if (has('ฟื้นด้วย HP %')) { fx.revive = f['ฟื้นด้วย HP %']; keep = true; }
    if (has('ฟื้น SP % ทันที')) G.gainChakra(p, p.num.max * f['ฟื้น SP % ทันที']);
    if (has('ฟื้น SP เร็วขึ้น %')) { fx.chRegen = f['ฟื้น SP เร็วขึ้น %']; keep = true; }
    if (has('ดาเมจครั้งแรกจากเงา %')) { fx.stealth = true; p.first = { m: 1 + f['ดาเมจครั้งแรกจากเงา %'], until: now + dur }; keep = true; }
    if (g.name === 'อำพรางกาย') fx.stealth = true;
    const reg = f['ฟื้น HP % ต่อวิ'] != null ? f['ฟื้น HP % ต่อวิ'] : f['ฟื้น HP % ต่อวิ ใกล้โคม'];
    if (reg != null) {
      if (g.name === 'ส่งดวงไฟเกาะ') { fx.regen = reg; keep = true; }
      else { const r = g.name === 'วางโคมแก้ว' ? 230 : g.name === 'มหกรรมรอบกองไฟ' ? 250 : ZONE_R; fx.at = { x: p.x, z: p.z, r }; fx.regen = reg; keep = true; G.addZone(W, { team: 'a', x: p.x, z: p.z, r, life: dur, tick: 99, col: '#8aff9a', soft: true }); }
    }
    if (has('ศัตรูตีพลาด %')) {                 // ninja smoke: you are unseen inside it, they slow down and miss
      fx.at = { x: p.x, z: p.z, r: 200 }; fx.stealth = true; keep = true;
      G.addZone(W, { team: 's', x: p.x, z: p.z, r: 200, life: dur, tick: 0.4, col: '#8a78b8', soft: true, slowV: f['ศัตรูช้าลง %'], blindV: f['ศัตรูตีพลาด %'] });
    }
    if (g.role === 'curse') {
      const list = sh === 'circle_m' || sh === 'circle_l' ? near(g.name === 'ตะโกนท้าทาย' ? 260 : 320).sort((a, b) => b.maxHp - a.maxHp).slice(0, g.name === 'ตะโกนท้าทาย' ? 12 : 5) : tgt ? [tgt] : [];
      for (const e of list) { (e.curses = e.curses || {})[g.name] = { until: now + dur, m: k.m, gem: g }; G.applyStatus(W, e, g.ccv, p.x, { cut: true }); }
      if (has('ดาเมจจากศัตรูตัวอื่นลดลง %') && tgt) { fx.lessOthers = f['ดาเมจจากศัตรูตัวอื่นลดลง %']; fx.duel = tgt.id; keep = true; }
      if (list.length) G.log(W, 'curse', g.name + ' ติด ' + list.length + ' ตัว');
    }
    if (g.role === 'control') {
      if (has('ศัตรูทำดาเมจลดลง %')) for (const e of near(340)) { G.weaken(e, f['ศัตรูทำดาเมจลดลง %'], dur); G.applyStatus(W, e, g.ccv, p.x); if (!e.heavy) { e.x += (p.x - e.x) * 0.45; e.z += (p.z - e.z) * 0.45; } }
      if (g.name === 'กำแพงน้ำแข็ง') for (const e of G.enemiesIn(W, e => G.inCone(e, p.x, p.z, p.face > 0 ? 0 : Math.PI, 320, 0.8))) { G.control(W, e, 'ตรึง', 2); G.markEl(W, e, 'น้ำ'); }
      if (g.name === 'เชิดมอน' && tgt && !tgt.boss) G.control(W, tgt, 'มึน', 3);
    }
    if (g.name === 'ก้าวกระโดด') { const d = tgt && G.dd(p.x, p.z, tgt.x, tgt.z) < 220 ? -Math.sign(tgt.x - p.x) || -p.face : p.face; p.dvx = d * 380 / 0.34; p.dvz = 0; p.dodgeT = 0.34; p.iframe = Math.max(p.iframe, 0.42); }
    if (g.name === 'กำแพงศิลา') {               // the slabs rise: whoever stands close is thrown back and covered in earth
      for (const e of near(190)) { G.pushEnemy(e, p.x, 1.2); G.markEl(W, e, 'ดิน'); }
      G.shake(W, 4); G.burst(W, p.x, p.z, 10, '#c89a58', 12, 220);
    }
    if (keep) { p.buffs = p.buffs.filter(b => b.name !== g.name); p.buffs.push(fx); }
  };
  G.cleanse = p => { for (const k of ['curse', 'slow', 'silence', 'root', 'stun', 'sleep']) if (p[k] > 0) { p[k] = 0; return; } };

  // ------------------------------------------------------------------ every step: what is on the hero now
  G.tickSupport = (W, p, dt) => {
    const now = W.t;
    p.buffs = p.buffs.filter(b => b.until > now);
    for (const s of p.shields) if (s.until <= now) burstShield(W, s);
    p.shields = p.shields.filter(s => s.until > now && s.hp > 0.01);
    let K = p.num.K0, less = 1, def = 1, move = 1 + p.num.move, regen = 0, leech = 0, chr = 1, stealth = false;
    for (const b of p.buffs) {
      if (b.at && G.dd(p.x, p.z, b.at.x, b.at.z) > b.at.r) continue;
      K *= b.m; if (b.less) less *= 1 - b.less; if (b.def) def *= 1 + b.def; if (b.move) move *= 1 + b.move;
      if (b.regen) regen += b.regen; if (b.leech) leech += b.leech; if (b.drain) regen -= b.drain; if (b.chRegen) chr += b.chRegen;
      if (b.stealth) stealth = true;
    }
    p.K = K; p.lessK = less; p.defK = def; p.moveK = move; p.stealth = stealth; p.leechX = leech;
    if (regen > 0) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * regen * dt); else if (regen < 0) p.hp = Math.max(1, p.hp + p.maxHp * regen * dt);
    G.gainChakra(p, p.num.regen * chr * dt);
    if (p.num.slowNear > 0) for (const e of G.enemiesIn(W, e => G.inCircle(e, p.x, p.z, 260))) if (!(e.st.slow > 0.2)) G.slow(e, p.num.slowNear, 0.5);
  };
  G.breakStealth = p => { if (!p.stealth) return; p.buffs = p.buffs.filter(b => !(b.stealth && !b.at && b.name === 'ซ่อนตัว')); };
  // the hero's damage on this monster beside the skill itself: buffs that are on, curses it carries, cracked armour
  G.heroMult = (W, e) => {
    const p = W.player; if (!p || !p.num) return 1;
    let m = p.K == null ? 1 : p.K;
    if (e.curses) for (const n in e.curses) { const c = e.curses[n]; if (c.until > W.t) m *= c.m; else delete e.curses[n]; }
    return m * G.vuln(e);
  };
  G.takenNow = (W, p, mL, magic, el, from) => {
    const d = p.defK === 1 ? p.num.def : Object.assign({}, p.num.def, { def_: p.num.def.def_ * p.defK });
    let m = (magic ? G.E.takenMagic(d, mL, el) : G.E.takenPhys(d, mL)) * (d.less == null ? 1 : d.less) * p.lessK;
    for (const b of p.buffs) if (b.lessOthers && from && from.id !== b.duel) m *= 1 - b.lessOthers;
    return m;
  };
})();
