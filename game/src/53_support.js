// 53_support.js — skills that deal no damage themselves, working for real in a fight: buffs, curses, shields, heals,
// stealth, substitution, auras; and the two energy bars. A gem with a ninja school is paid with chakra, every other
// gem with SP; the blood keystone and the blood rune pay either of them with HP.
// The planner counts these as averages. A fight switches them on and off instead, and keeps the average the same:
// a buff worth R on the sheet with uptime u multiplies damage by 1 + (R - 1) / u while it lasts, and everything is
// divided by R, so using it on cooldown gives the sheet's number and forgetting it gives less.
// The ninja nodes of the skill tree work the same way: averages on the sheet, the real thing in a fight (last part).
'use strict';
(function () {
  const N = G.NINJA, CH = N.chakra, SP = N.sp;
  const spMax = L => SP.base + SP.per_level * L;
  const LIVE = new Set(['buff', 'curse', 'shield', 'heal', 'util', 'move', 'control']);
  const one = (m, k) => (m && m.has(k) ? m.get(k) : 1);
  G.isSupport = g => !!g && !g.damage && LIVE.has(g.role);

  // ------------------------------------------------------------------ the numbers of one fight (once per run and level-up)
  G.liveNumbers = (pl, st) => {
    const E = G.E, cfg = st.cfg, L = pl.level, r = st.rep.r, M = r.M, kit = {};
    const gems = cfg.gems.map(n => G.GEM.get(n)).filter(Boolean), clones = gems.some(g => g.s.clones);
    const live = gems.filter(g => g.name !== st.main && G.isSupport(g)), liveNames = new Set(live.map(g => g.name));
    // the chakra bar first, then the SP bar: SP bonuses of items, tree and runes belong to that one only
    const auras = gems.filter(g => g.role === 'aura'), nt = Object.keys(M.nt).length ? M.nt : null, one1 = nt && nt.one_bar;
    const held = key => (M.blood ? 0 : auras.reduce((a, g) => a + (M.hpcost.has(g.name) ? 0 : g[key] || 0), 0));
    const ch = bar(E.chakraFull(M), held('chakra_reserve'), E.chakraOwn(M, L)), spm = spMax(L) * (1 + Math.max(0, M.sp || 0));
    let sp = bar(spm, spm * held('reserve') / 100, spm * SP.regen_share * (1 + (M.regen || 0)));
    // ถังเดียวพอ: one bar in % of the two old ones, every skill pays from it
    const pc = { sp: 100 / spm, chakra: 100 / ch.max }, slow1 = N.tree.one_bar_regen;
    if (one1) sp = bar(100 * one1, sp.reserve * pc.sp + ch.reserve * pc.chakra, slow1 * (sp.regen * pc.sp + ch.regen * pc.chakra));
    sp.on = true; ch.on = !one1 && gems.some(g => g.school);   // the SP bar is always there, the chakra bar comes with the first ninja gem
    let K0 = 1 / M.live[0];
    for (const g of gems) {
      const lv = Math.max(1, E.gemLevelAt(g, L)), eff = one(M.eff, g.name) * one(M.aura_eff, g.name);
      const blood = M.blood || M.hpcost.has(g.name), pool = g.school ? 'chakra' : 'sp', c = g.sp_cost;
      // rune prices raise both kinds of cost; "less SP" of items and tree helps SP gems only. A main skill pays SP by the second
      const use = c ? (c.L1 + (c.L20 - c.L1) * (lv - 1) / 19) * one(M.costm, g.name) * Math.max(0.5, 1 - M.cost) : 0, spend = r.spend[g.name];
      const base = pool === 'chakra' ? (g.chakra || 0) * one(M.costm, g.name)
        : g.role !== 'spam' && g.role !== 'channel' ? use : spend ? spend / E.C.MAXSP * spMax(L) : use / (g.role === 'spam' ? g.time_s || 1 : 1);
      // paid with HP: chakra by share of HP (ninja.json), SP by the text of the keystone (1 SP = 1 HP) or of the rune
      const k = kit[g.name] = { g, pool: one1 ? 'sp' : pool, cd: Math.max(0.8, (g.cooldown_s || 4) * one(M.cdm, g.name) * (1 - st.cdr)), dur: g.duration_s || 6, cost: blood || (one1 && /spam|channel/.test(g.role)) ? 0 : one1 ? base * pc[pool] : base,
        hpCost: !blood ? 0 : pool === 'chakra' ? base * CH.hp_pct_per_chakra / 100 : base * bloodRate(cfg, g, M) / Math.max(1, st.maxHp), m: 1, fx: {} };
      for (const f of g.effects || []) k.fx[f.label] = (f.L1 + (f.L20 - f.L1) * (lv - 1) / 19) / 100 * eff;
      if (liveNames.has(g.name) && (g.role === 'buff' || g.role === 'curse')) {
        const q = E.evaluate(Object.assign({}, cfg, { mute: [g.name] }));
        const R = q ? Math.max(1, Math.sqrt((r.st_u / q.st_u) * (r.pk_u / q.pk_u))) : 1;
        const up = Math.max(0.15, Math.min(1, (k.dur + (g.time_s || 0.3)) / k.cd));
        k.m = 1 + (R - 1) / up; K0 /= R;
      }
      // rules like "twice as strong below 30% HP" sit in the sheet as averages: take the average out, the hit puts it back
      let avg = (g.savg && g.savg[0]) || 1;
      for (const sp in E.C.CLONE_BONUS) if (clones && g.s.sp.includes(sp)) avg *= 1 + E.C.CLONE_BONUS[sp] * M.clone_k;
      if (g.s.sp.includes('bonus_status') && gems.some(o => o !== g && ((o.dot && want(g).includes(o.dot.status)) || (o.cc || []).some(c => want(g).includes(c))))) avg *= 1.5;
      k.avg = avg; k.boost = M.boost.has(g.name) ? M.boost.get(g.name)[0] : 1;
    }
    const keep = cfg.gems.filter(n => !liveNames.has(n)), pair = st.set && Object.assign({}, cfg, { items: Object.assign({}, cfg.items, { set: [st.set[0], st.set[2]] }) });      // two pieces of a boss set already defend
    const def = E.fullDefence(Object.assign({}, pair || cfg, { gems: keep }), L, E.defence(pair || cfg, L)); for (const k of ['mdef', 'flee', 'hit']) if (st.def[k] != null) def[k] = st.def[k];
    def.def_ *= st.gear.def; def.max_hp *= st.gear.hp;
    const av = (lab) => auras.reduce((a, g) => a + (kit[g.name].fx[lab] || 0), 0);
    wrapAllies();
    return { kit, K0, def, dps: st.dps, nt, one: one1 ? { sp: pc.sp, chakra: slow1 * pc.chakra } : null, spMax: spm, pools: { sp, chakra: ch }, basic: st.dps * 1.25 * M.selfm[0] / Math.max(1e-9, r.st_u),
      max: (one1 ? sp : ch).max, reserve: (one1 ? sp : ch).reserve, usable: (one1 ? sp : ch).usable, regen: (one1 ? sp : ch).regen, auras, move: av('ความเร็วเคลื่อนที่ %'), thorns: av('สะท้อนดาเมจประชิด %'), slowNear: av('ศัตรูรอบตัวช้าลง %'),
      procs: auras.filter(g => (st.frac[g.name] || 0) > 0.001) };
  };
  const want = g => ({ 'ระเบิดพิษ': ['พิษ'], 'ผลิบานโลหิต': ['เลือดไหล'], 'ผลึกระเบิด': ['ช้าลง', 'แช่แข็ง'] }[g.name] || []);
  const bar = (max, reserve, regen) => { reserve = Math.min(reserve, max * 0.9); return { max, reserve, usable: max - reserve, regen, on: false }; };
  const bloodRate = (cfg, g, M) => { if (M.blood) return 1; const q = ((cfg.runes || {})[g.name] || []).find(x => x[0] === 'รูนเลือด'), t = q && G.E.RUNE.get(q[0]).tiers[q[1]]; return (t && t.params.hp) || 2; };
  G.costOf = (p, g) => { const k = p.num.kit[g.name]; return k ? Math.min(k.cost, p.num.pools[k.pool].usable) : 0; };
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

  // ------------------------------------------------------------------ energy: p.sp and p.ch
  const KEY = { sp: 'sp', chakra: 'ch' }, NAME = G.ENERGY = { sp: 'SP', chakra: 'จักระ' };
  G.poolOf = (g, p) => (g.school && !(p && p.num.one) ? 'chakra' : 'sp');
  const nameOf = (p, pool) => (p.num.one ? 'พลังรวม' : NAME[pool]);
  G.energyNow = (p, pool) => p[KEY[pool]];
  G.canPay = (p, g) => p[KEY[G.poolOf(g, p)]] >= G.costOf(p, g) - 0.01;
  // with one bar for both, a gain counts as the same share of it (chakra a little less), and p.ch just mirrors it
  const fill = (p, v) => { p.sp = Math.min(p.num.pools.sp.usable, p.sp + v); if (p.num.one) p.ch = p.sp; };
  G.gainChakra = (p, v) => { if (p.num.one) fill(p, v * p.num.one.chakra); else p.ch = Math.min(p.num.usable, p.ch + v); };
  G.gainSP = (p, v) => fill(p, p.num.one ? v * p.num.one.sp : v);
  G.payFor = (W, p, g) => {
    const k = p.num.kit[g.name], c = G.costOf(p, g), pool = G.poolOf(g, p);
    if (!G.canPay(p, g)) return false;
    p[KEY[pool]] = Math.max(0, p[KEY[pool]] - c); if (p.num.one) p.ch = p.sp; if (W.stat) statOf(W, pool).spent += c;
    if (k && k.hpCost > 0) p.hp = Math.max(1, p.hp - p.maxHp * k.hpCost);
    return true;
  };

  const statOf = (W, pool) => W.stat[pool] || (W.stat[pool] = { spent: 0, dry: 0 });
  // for the screen: the bars to draw (SP always, chakra with the first ninja gem) and what a skill costs, in words
  G.energyBars = p => ['sp', 'chakra'].filter(k => p.num.pools[k].on).map(k => {
    const q = p.num.pools[k];
    return { key: k, name: nameOf(p, k), now: p[KEY[k]], max: q.max, usable: q.usable, reserve: q.reserve, regen: q.regen, flash: p[k + 'Flash'] == null ? -9 : p[k + 'Flash'] };
  });
  G.costText = (g, L) => {
    if (g.school) return g.chakra_reserve ? 'จองจักระ ' + g.chakra_reserve : g.chakra ? 'จักระ ' + g.chakra : 'ไม่เสียจักระ';
    if (g.reserve) return 'จอง SP ' + g.reserve + '%';
    const c = g.sp_cost; if (!c) return 'HP ' + g.hp_cost + '%';
    const per = g.role === 'channel' ? ' ต่อวิ' : '';
    return 'SP ' + (L ? Math.round(c.L1 + (c.L20 - c.L1) * (Math.max(1, G.E.gemLevelAt(g, L)) - 1) / 19) : c.L1 + '→' + c.L20) + per;
  };
  G.costNow = (p, g) => { const k = p.num.kit[g.name], c = Math.round(G.costOf(p, g)); return k && k.hpCost > 0 ? { pool: 'hp', cost: Math.max(1, Math.round(k.hpCost * p.maxHp)), text: 'HP' } : { pool: G.poolOf(g, p), cost: c, text: c ? nameOf(p, G.poolOf(g, p)) + ' ' + c : '' }; };

  // the main skill of a normal gem is paid too, by the second, and leaves enough for a skill about to be ready; without
  // SP the same swing lands as a plain hit (100% ATK every 0.8 s). A ninja main skill is free and fills the chakra bar.
  const useGem = G.useGem;
  G.useGem = (W, p, g, tgt, dmg, isMain) => {
    if (isMain && !g.school && p.num.kit[g.name]) {
      const k = p.num.kit[g.name], iv = G.mainInterval(p, g), c = k.cost * iv; let keep = 0;
      if (c > 0 && p.auto) for (const s of p.actives) if ((!s.school || p.num.one) && !(p.cds[s.name] > 1)) keep = Math.max(keep, G.costOf(p, s));
      if (c > 0 && p.sp - c < Math.min(keep, p.num.pools.sp.usable * 0.5)) { dmg = Math.min(dmg, p.num.basic * iv); const s = statOf(W, 'sp'); s.dry += iv; }
      else { p.sp -= c; if (p.num.one) p.ch = p.sp; statOf(W, 'sp').spent += c; if (k.hpCost > 0) p.hp = Math.max(1, p.hp - p.maxHp * k.hpCost * iv); }
    }
    if (isMain && nodes(p).bottomless2) G.gainChakra(p, CH.main_attack_per_s * G.mainInterval(p, g) * (nodes(p).bottomless2 - 1));      // ถังไม่มีก้น: the swing itself gave 1x
    return useGem(W, p, g, tgt, dmg * nextUse(W, p, g, isMain), isMain);
  };
  // says which bar ran out
  const cast = G.cast;
  G.cast = (W, p, g, tgt, manual) => {
    const pool = G.poolOf(g, p), idle = !(p.cds[g.name] > 0) && !(p.gcd > 0) && !(p.silence > 0);
    if (manual && idle && !G.canPay(p, g) && !(g.s.sp.includes('needs_minion') && !W.helpers.length && !W.allies.some(a => !a.dead))) {
      G.floatText(W, p.x, p.z, p.h + 18, nameOf(p, pool) + 'ไม่พอ', '#7ac8ff', 16); p[pool + 'Flash'] = W.t; if (pool === 'chakra') p.chFlash = W.t;
      return false;
    }
    const done = cast(W, p, g, tgt, manual);
    if (done && pool === 'sp') { const l = W.log[W.log.length - 1]; if (l && l.kind === 'cast') l.text = l.text.replace('จักระ', 'SP'); }
    return done;
  };
  // the auto-player picks the most useful skill it can pay for, and saves each bar for its own urgent skill
  G.autoCast = (W, p) => {
    let best = null; const save = { sp: 0, chakra: 0 };
    for (const g of p.actives) {
      const wait = p.cds[g.name]; if (wait > (g.ult ? 5 : 0)) continue;
      const c = G.wantCast(W, p, g), k = p.num.kit[g.name], pool = G.poolOf(g, p);
      if (k.fx['ฟื้น SP % ทันที'] != null) c.s = p.sp < p.num.pools.sp.usable * 0.45 && G.nearestEnemy(W, p.x, p.z, 620) ? 78 : 0;
      if (c.s <= 0) continue;
      const cost = G.costOf(p, g);
      if (wait > 0 || !G.canPay(p, g)) { if (c.s >= 80) save[pool] = Math.max(save[pool], cost); continue; }   // worth waiting for
      if (!best || c.s > best.s) best = { s: c.s, g, tgt: c.tgt, cost, pool };
    }
    if (!best) return;
    const hold = save[best.pool], slack = p.num.pools[best.pool].max * 0.22;
    if (hold && best.s < 80 && G.energyNow(p, best.pool) - best.cost < hold - slack) return;
    G.cast(W, p, best.g, best.tgt, false);
  };

  // ------------------------------------------------------------------ heals and shields
  G.healPlayer = (W, amount, quiet) => {
    const p = W.player; if (!p || p.dead || amount <= 0) return;
    const v = Math.min(amount, p.maxHp - p.hp); p.hp += v; if (W.stat) W.stat.heal += v;
    if (!quiet) W.nums.push({ x: p.x, z: p.z, y: p.h * 0.95, t: 0, life: 0.9, v: Math.max(v, 0), kind: 'heal', key: p, col: '#8aff9a', vy: 60 });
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
    if (has('ฟื้น SP % ทันที')) G.gainSP(p, p.num.spMax * f['ฟื้น SP % ทันที']);
    if (has('ฟื้น SP เร็วขึ้น %')) { fx.spRegen = f['ฟื้น SP เร็วขึ้น %']; keep = true; }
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
      if (g.name === 'ผนึกวิชา' && tgt && nodes(p).seal) list.push(...nearestTo(W, tgt, 280, nodes(p).seal));      // ยันต์สองแผ่น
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
    let K = p.num.K0, less = 1, def = 1, move = 1 + p.num.move, regen = 0, leech = 0, spr = 1, stealth = false;
    for (const b of p.buffs) {
      if (b.at && G.dd(p.x, p.z, b.at.x, b.at.z) > b.at.r) continue;
      K *= b.m; if (b.less) less *= 1 - b.less; if (b.def) def *= 1 + b.def; if (b.move) move *= 1 + b.move;
      if (b.regen) regen += b.regen; if (b.leech) leech += b.leech; if (b.drain) regen -= b.drain; if (b.spRegen) spr += b.spRegen;
      if (b.stealth) stealth = true;
    }
    p.K = K; p.lessK = less; p.defK = def; p.moveK = move; p.stealth = stealth; p.leechX = leech;
    if (regen > 0) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * regen * dt); else if (regen < 0) p.hp = Math.max(1, p.hp + p.maxHp * regen * dt);
    if (p.sp == null) p.sp = p.num.pools.sp.usable;
    if (!p.num.one) G.gainChakra(p, p.num.regen * dt); fill(p, p.num.pools.sp.regen * spr * dt);
    if (p.num.slowNear > 0) for (const e of G.enemiesIn(W, e => G.inCircle(e, p.x, p.z, 260))) if (!(e.st.slow > 0.2)) G.slow(e, p.num.slowNear, 0.5);
  };
  G.breakStealth = p => { if (!p.stealth) return; p.buffs = p.buffs.filter(b => !(b.stealth && !b.at && b.name === 'ซ่อนตัว')); };
  // the hero's damage on this monster beside the skill itself: buffs that are on, curses it carries, cracked armour
  G.heroMult = (W, e) => {
    const p = W.player; if (!p || !p.num) return 1;
    let m = p.K == null ? 1 : p.K;
    if (e.curses) for (const n in e.curses) { const c = e.curses[n]; if (c.until > W.t) m *= c.m; else delete e.curses[n]; }
    const t = nodes(p);
    if (t.lowhp && e.hp < e.maxHp * 0.3) m *= 1 + t.lowhp;
    if (e.dream && W.t >= e.dream.from && W.t < e.dream.to) m *= 1 + t.dream;
    if (t.held) m *= e.st.stun > 0 || e.st.freeze > 0 || e.st.root > 0 || e.st.silence > 0 ? 1 + t.held : 1 - t.held2;
    return m * G.vuln(e);
  };
  G.takenNow = (W, p, mL, magic, el, from) => {
    const d = p.defK === 1 ? p.num.def : Object.assign({}, p.num.def, { def_: p.num.def.def_ * p.defK });
    let m = (magic ? G.E.takenMagic(d, mL, el) : G.E.takenPhys(d, mL)) * (d.less == null ? 1 : d.less) * p.lessK;
    for (const b of p.buffs) if (b.lessOthers && from && from.id !== b.duel) m *= 1 - b.lessOthers;
    return m;
  };

  // ------------------------------------------------------------------ the ninja nodes of the skill tree (design/build)
  const NONE = {}, WINDOW = N.tree.window_s;
  const nodes = p => (p && p.num && p.num.nt) || NONE;
  const live = p => p.nj || (p.nj = { opened: -99, dash: -99, sp: -99, chakra: -99, hid: false, roll: false });
  const nearestTo = (W, e, r, n, skip) => G.enemiesIn(W, q => q !== e && !(skip && skip.has(q.id)) && G.inCircle(q, e.x, e.z, r)).sort((a, b) => G.dd(a.x, a.z, e.x, e.z) - G.dd(b.x, b.z, e.x, e.z)).slice(0, n);
  const count = (W, k) => { if (W.stat) { const q = W.stat.node = W.stat.node || {}; q[k] = (q[k] || 0) + 1; } };          // how often each effect happens (tests, sim_nodes.js)
  const say = (W, p, text, col) => { if (W.t - (p.sayT || -9) < 1.5) return; p.sayT = W.t; G.floatText(W, p.x, p.z, p.h + 34, text, col || '#d8c4ff', 15); };

  // a skill that is stronger the next time only: out of hiding or unhurt for 4 s, after a dash, after the other kind of skill
  function nextUse(W, p, g, isMain) {
    const t = nodes(p); if (t === NONE) return 1;
    const j = live(p), k = p.num.kit[g.name], mine = g.school ? 'chakra' : 'sp', other = g.school ? 'sp' : 'chakra'; let m = 1;
    if (!isMain && k) {
      m = 1 / k.boost; count(W, 'uses');
      if (t.unseen && ((p.stealth && !j.hid) || W.t - Math.max(p.lastHurt, j.opened) >= N.tree.unhit_s)) { m *= 1 + t.unseen; count(W, p.stealth && !j.hid ? 'shadow' : 'calm'); j.opened = W.t; j.hid = p.stealth; say(W, p, 'มาแล้วไม่บอก!'); }
      if (t.afterdodge && g.school === 'กระบวนท่า' && W.t - j.dash <= WINDOW) { m *= 1 + t.afterdodge; count(W, 'dash'); j.dash = -99; say(W, p, 'เท้าเบาแต่เตะหนัก!', '#ffd9a0'); }
      const x = t['weave_' + mine];
      if (x && W.t - j[other] <= WINDOW) { m *= 1 + x; count(W, 'weave'); j[other] = -99; }
    }
    if (t.kill_stealth2 && g.school === 'ลอบสังหาร' && p.buffs.some(b => b.name === 'เหลือแค่เงา')) m *= 1 + t.kill_stealth2;
    j[mine] = W.t; if (g.role === 'move') j.dash = W.t;
    return m;
  }
  const castSupport = G.castSupport;
  G.castSupport = (W, p, g, tgt) => { const r = castSupport(W, p, g, tgt); if (nodes(p) !== NONE) { live(p)[g.school ? 'chakra' : 'sp'] = W.t; if (g.role === 'move') live(p).dash = W.t; } return r; };

  const updatePlayer = G.updatePlayer;
  G.updatePlayer = (W, dt, inp) => {
    const p = W.player, t = nodes(p); if (t === NONE) return updatePlayer(W, dt, inp);
    const j = live(p), cd = p.dodgeCd;
    if (p.dodgeT > 0 && !j.roll) j.dash = W.t;                       // a skill that carries the hero began
    const r = updatePlayer(W, dt, inp);
    if (p.dodgeCd > cd) { j.dash = W.t; if (t.clone_swap) swap(W, p); }       // the dodge button
    j.roll = p.dodgeT > 0; if (!p.stealth) j.hid = false; if (j.shade && W.t >= j.shade.until) { j.shade.dead = true; j.shade = null; }
    return r;
  };
  // ใครตัวจริง: the hero and the nearest clone change places, and whoever was after the hero now faces the clone
  const swap = (W, p) => {
    const a = W.allies.filter(a => a.clone && !a.dead && !a.rush).sort((a, b) => G.dd(a.x, a.z, p.x, p.z) - G.dd(b.x, b.z, p.x, p.z))[0]; if (!a) return;
    [p.x, a.x] = [a.x, p.x]; [p.z, a.z] = [a.z, p.z]; a.tgt = null;
    for (const e of W.ents) if (e.tg === p && !e.boss) { e.tg = a; e.tgT = 1.2; }
    for (const q of [p, a]) G.burst(W, q.x, q.z, 60, '#e6dcf4', 9, 130, 0.45);
    count(W, 'swap');
  };

  // hits and kills
  const hitEnemy = G.hitEnemy;
  G.hitEnemy = (W, e, dmg, o) => {
    const p = W.player, t = nodes(p); if (t === NONE) return hitEnemy(W, e, dmg, o);
    if (o && o.reaction) { dmg *= 1 + (t.rx || 0); if (W.rxHit) W.rxHit.add(e.id); }
    const alive = !e.dead, d = hitEnemy(W, e, dmg, o);
    if (alive && e.dead && !e.minion) killed(W, p, o, t);
    return d;
  };
  const killed = (W, p, o, t) => {
    const g = o && o.gem && G.GEM.get(o.gem), own = t.chakra_kill_own && g && g.school === 'ลอบสังหาร' ? t.chakra_kill_own : 0, v = (t.chakra_kill || 0) + own;
    if (v) { G.gainChakra(p, v); if (own) say(W, p, 'คืนจักระ +' + v, '#7ac8ff'); count(W, 'kills'); }
    if (t.kill_stealth && !p.dead) { count(W, 'hide');
      p.buffs = p.buffs.filter(b => b.name !== 'เหลือแค่เงา'); p.buffs.push({ name: 'เหลือแค่เงา', t0: W.t, until: W.t + t.kill_stealth, m: 1, stealth: true });
      p.stealth = true; const j = live(p); j.hid = false; if (j.shade) j.shade.dead = true;
      // what is left behind: monsters that had their eyes on the hero go for it and strike the air
      j.shade = { id: 'shade', ally: true, shade: true, x: p.x, z: p.z, vx: 0, vz: 0, r: p.r, h: p.h, face: p.face, dir: p.dir, hp: 1, maxHp: 1, dead: false, iframe: 1e9, st: {}, until: W.t + t.kill_stealth };
      G.fx(W, { kind: 'puff', x: p.x, z: p.z, life: 0.5 });
    }
  };

  // cracked armour, control, marks and reactions (51_status.js)
  const sunder = G.sunder, vuln = G.vuln, control = G.control, markEl = G.markEl;
  G.sunder = (W, e) => { sunder(W, e); const t = nodes(W.player); if (t.sunder) { e.st.sunder += t.sunder2; e.sunderX = t.sunder; } };
  G.vuln = e => vuln(e) + (e.st.sunder > 0 && e.sunderX ? e.sunderX : 0);
  G.control = (W, e, status, secs, o) => {
    const t = nodes(W.player), s = control(W, e, status, secs * (1 + (t.control || 0)) * (e.boss && t.boss_control ? t.boss_control / N.control.boss_share : 1), o);
    if (s > 0 && t.dream && !(e.dream && e.dream.from > W.t + s)) e.dream = { from: W.t + s, to: W.t + s + t.dream2 };
    return s;
  };
  G.markEl = (W, e, rx) => {
    const t = nodes(W.player), K = N.marks; if (!(t.rx_mark || t.rx_rest || t.rx_spread)) return markEl(W, e, rx);
    const was = [K.seconds, K.cooldown_s]; let r; K.seconds += t.rx_mark || 0; K.cooldown_s += t.rx_rest || 0; W.rxHit = new Set([e.id]);
    try { r = markEl(W, e, rx); } finally { [K.seconds, K.cooldown_s] = was; }
    const hit = W.rxHit; W.rxHit = null;
    // ลามไปข้างบ้าน: one more enemy nearby that the reaction itself did not reach
    if (r && t.rx_spread) for (const q of nearestTo(W, e, 340, t.rx_spread, hit)) {
      G.bolt(W, [[e.x, e.z, e.h * 0.5], [q.x, q.z, q.h * 0.5]], G.RX_COL[r.pair[0]], 0.25); count(W, 'spread');
      G.hitEnemy(W, q, (W.player.dps || 0) * r.dps_s, { el: r.element, gem: r.name, noCrit: true, reaction: true, fromX: e.x });
      if (r.status === 'ตาบอด') G.blind(q, r.value / 100, r.seconds); else if (r.status && !q.dead) G.control(W, q, r.status, r.seconds, { cut: true });
    }
    return r;
  };

  // more clones that stay longer and take more, and the shadow a hidden hero leaves (55_allies.js is loaded after this file)
  const wrapAllies = () => {
    const spawn = G.spawnClones; if (!spawn || spawn.nodes) return;
    G.spawnClones = (W, p, g) => {
      const t = nodes(p), C = N.clones; if (!t.clones && !t.clone_life) return spawn(W, p, g);
      const was = [C.max, C.hp_share, g.s.n, g.duration_s], n = t.clones || 0;
      C.max += n; C.hp_share *= 1 + (t.clone_life2 || 0); g.s.n = (g.s.n || 3) + n; g.duration_s = (g.duration_s || C.seconds) + (t.clone_life || 0);
      try { spawn(W, p, g); } finally { [C.max, C.hp_share, g.s.n, g.duration_s] = was; }
    };
    G.spawnClones.nodes = true;
    const monTarget = G.monTarget;
    G.monTarget = (W, e, dt) => { const r = monTarget(W, e, dt), q = !r && W.player && W.player.nj && W.player.nj.shade; if (q) { e.tg = q; e.tgT = 0.5; } return r || q || null; };
  };
})();
