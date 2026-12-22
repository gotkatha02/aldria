// 57_legends.js — legendary powers and boss sets in the fight. The damage they add is already in the numbers of the build
// sheet (design/planner/engine.js, MODELS), so this file does the rest of what the words on the item promise — shields,
// second lives, stuns, webs, thrown-back blows, a second charge — and shows the ones that go off every few hits.
'use strict';
(function () {
  const S = () => G.sys, FIT = new Map(), fits = (n, g) => { let q = FIT.get(n); if (!q) FIT.set(n, q = new Set(G.PWR.get(n).fits)); return q.has(g); };      // the uniques of the open world join the list later
  let clock = 0; const COOL = new WeakMap(), cool = p => COOL.get(p.pl) || (COOL.set(p.pl, {}), COOL.get(p.pl));      // waits run on from floor to floor
  const ready = (p, k) => !(cool(p)[k] > clock), rest = (p, k, s) => { cool(p)[k] = clock + s; };

  // what is worn, read again whenever the hero's numbers are: { power: its numbers, set: name, full: three pieces }
  const worn = p => {
    if (p.lgOf === p.st) return p.lg; const L = { any: false }, eq = p.pl.inv && p.pl.inv.equip;
    if (eq && S()) { for (const k of S().SLOTS) { const w = eq[k] && eq[k].pow, q = w && G.PWR.get(w[0]); if (q && !(L[w[0]] && L[w[0]].tier >= w[1])) { L[w[0]] = Object.assign({ tier: w[1] }, q.tiers[w[1]].params); L.any = true; } } const set = S().setOf(eq); if (set) { L.set = set[0]; L.full = set[1] >= 3; L.any = true; } }
    p.lgOf = p.st; return (p.lg = L);
  };
  G.legends = p => worn(p);

  // ------------------------------------------------------------------ pictures: small, and never more than a few a second
  const show = f => { const m = G.fxMute; G.fxMute = false; try { f(); } finally { G.fxMute = m; } };
  const cry = (W, p, text, col) => { if (W.t - (p.lgSay == null ? -9 : p.lgSay) < 1.4) return; p.lgSay = W.t; G.floatText(W, p.x, p.z, p.h + 30, text, col, 17); };
  const sky = (W, e, col) => { G.bolt(W, [[e.x + 40, e.z, 620], [e.x - 14, e.z, 400], [e.x + 16, e.z, 210], [e.x, e.z, e.h * 0.4]], col, 0.28); G.burst(W, e.x, e.z, 26, col, 12, 260); };
  const blast = (W, e, r, col) => { G.ring(W, e.x, e.z, r, col, 0.4, 10); G.burst(W, e.x, e.z, 40, col, 14, 280); };

  // ------------------------------------------------------------------ the hero is hit
  const hurt = G.hurtPlayer;
  G.hurtPlayer = (W, raw, o) => {
    const p = W.player, L = p && !p.dead && !W.over ? worn(p) : null; if (!L || !L.any) return hurt(W, raw, o); o = o || {};
    const blow = !o.dot && raw > 0 && !(p.iframe > 0), wall = L['แสงเหนือ'] && ready(p, 'แสงเหนือ') ? ['แสงเหนือ', L['แสงเหนือ'].cd, '#9fe8ff'] : L.set === 'เซ็ตราชสีห์ดาวตก' && ready(p, 'ราชสีห์') ? ['ราชสีห์', 20, '#ffd34e'] : null;
    if (blow && wall) { rest(p, wall[0], wall[1]); show(() => { G.ring(W, p.x, p.z, 96, wall[2], 0.45, 10); G.burst(W, p.x, p.z, 60, wall[2], 12, 220); }); G.floatText(W, p.x, p.z, p.h + 26, 'กันไว้ได้!', wall[2], 20); G.sfx('block'); if (W.stat) W.stat.dodged++; G.log(W, 'shield', wall[0] + ' กันการโจมตี'); return; }
    // a life in reserve goes in as the shrine's and the ninja's do: hurt() takes the first it finds
    const lives = [['ผู้พิทักษ์กองไฟ', 1 / p.maxHp, 'ไฟยังไม่มอด!', '#ffb050'], ['แมวผี', L['แมวผี'] && L['แมวผี'].x, 'ชีวิตที่สอง!', '#c8a0ff']].filter(q => L[q[0]] && ready(p, q[0])).map(([name, revive, text, col]) => ({ name, revive, text, col, lg: true, t0: W.t, until: W.t + 1e6, m: 1 })), was = p.hp;
    if (lives.length) p.buffs = p.buffs.concat(lives); hurt(W, raw, o);
    for (const b of lives) if (!p.buffs.includes(b)) { rest(p, b.name, L[b.name].cd || 540); show(() => blast(W, p, 170, b.col)); G.floatText(W, p.x, p.z, p.h + 54, b.text, b.col, 22); G.log(W, 'heal', b.name + ' รับแทนความตาย'); } if (lives.length) p.buffs = p.buffs.filter(b => !b.lg); if (p.dead) return;
    const lost = was - p.hp;
    if (L['วุ้นสไลม์'] && lost > 0 && !o.dot && W.rng() < 0.1) { G.shieldPlayer(W, 'วุ้นสไลม์', p.maxHp * L['วุ้นสไลม์'].x, 8); show(() => G.burst(W, p.x, p.z, 60, '#8fe0a0', 12, 180)); }
    if (L['เนื้อหนาม'] && blow && o.from && o.from.st && !o.from.dead) { G.hitEnemy(W, o.from, raw * L['เนื้อหนาม'].x, { el: 'กายภาพ', gem: 'เนื้อหนาม', noCrit: true, dotTick: true }); (o.from.dots = o.from.dots || {})['เลือดไหล'] = 4; }
    if (L['ดีบุกเด็กฝึก'] && p.hp < p.maxHp * 0.3 && ready(p, 'ดีบุกเด็กฝึก')) { rest(p, 'ดีบุกเด็กฝึก', 60); G.shieldPlayer(W, 'ดีบุกเด็กฝึก', p.maxHp * L['ดีบุกเด็กฝึก'].x, 10); show(() => G.ring(W, p.x, p.z, 90, '#dfe6ee', 0.5, 9)); }
    if (L['เต่าโบราณ'] && p.hp < p.maxHp * 0.4 && ready(p, 'เต่าโบราณ')) { rest(p, 'เต่าโบราณ', L['เต่าโบราณ'].cd || 60); p.shell = clock + 3; show(() => { G.ring(W, p.x, p.z, 100, '#8fd08a', 0.6, 12); G.burst(W, p.x, p.z, 40, '#8fd08a', 14, 200); }); G.floatText(W, p.x, p.z, p.h + 40, 'หดในกระดอง!', '#a8e8a0', 20); G.sfx('block'); }
  };
  // in the shell, or rooted like the haunted bark (the sheet counts two fifths of the bark all the time; the rest is for standing still)
  const taken = G.takenNow;
  G.takenNow = (W, p, ...a) => { const L = p.pl ? worn(p) : null; let m = taken(W, p, ...a); if (!L || !L.any) return m; if (L['เต่าโบราณ'] && p.shell > clock) m *= 0.4; const b = L['เปลือกไม้ผี']; if (b && p.still >= 3) m *= (1 - b.x) / (1 - b.x * 0.4); return m; };
  const heal = G.healPlayer; G.healPlayer = (W, v, quiet) => { const p = W.player, L = p && worn(p)['วิญญาณพงไพร']; return heal(W, L ? v * (1 + L.h) : v, quiet); };

  // ------------------------------------------------------------------ the hero hits
  const CHANCE = { 'เห็ดพราย': 0.08, 'มังกรไพร': 0.05, 'สปอร์ติดปลายศร': 0.1 }, NTH = { 'หมีดำ': 4, 'พายุสายฟ้า': 5, 'โม่ทองคำ': 6, 'ใบกังหันยังหมุนอยู่': 6, 'ยิงสลุตต้อนรับ': 5, 'ก้องใต้ท้องเมฆ': 4, 'เซ็ตหมูป่าตะกละ': 7, 'เซ็ตคางคกมือปืนทอง': 6, 'เซ็ตกระทิงลาวา': 8 };
  const nth = (p, k) => { const c = p.lgN = p.lgN || {}; c[k] = (c[k] || 0) + 1; if (c[k] < NTH[k]) return false; c[k] = 0; return true; };
  const DO = {
    'หมีดำ'(W, p) { G.ring(W, p.x, p.z, 170, '#d9ae7c', 0.35, 12); G.shake(W, 2); p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.03); },
    'พายุสายฟ้า'(W, p, e) { sky(W, e, '#ffe34a'); G.sfxAt(W, 'hit_bolt', e); G.control(W, e, 'มึน', 0.5); },
    'โม่ทองคำ'(W, p, e) { blast(W, e, 120, '#ffd23a'); },
    'ใบกังหันยังหมุนอยู่'(W, p, e) { for (let i = 0; i < 3; i++) G.slashArc(W, e.x, e.z, e.h * 0.4, i * 2.1, 120, '#e8f4ff', 0.3, 0.3); G.ring(W, e.x, e.z, 130, '#bfe6ff', 0.35, 8); }, 'ยิงสลุตต้อนรับ'(W, p, e) { blast(W, e, 130, '#ffc9a0'); G.shake(W, 3); }, 'ก้องใต้ท้องเมฆ'(W, p, e) { blast(W, e, 120, '#8fd8ff'); G.ring(W, e.x, e.z, 190, '#8fd8ff', 0.55, 6); }, 'สปอร์ติดปลายศร'(W, p, e) { blast(W, e, 130, '#7ff0c8'); },
    'เห็ดพราย'(W, p, e) { blast(W, e, 130, '#a8e06a'); }, 'มังกรไพร'(W, p, e) { G.fx(W, { kind: 'cone', x: p.x, z: p.z, ang: G.angTo(p, e), half: 0.45, len: 330, col: '#ff8a3a', life: 0.4 }); G.burst(W, e.x, e.z, 50, '#ff8a3a', 14, 300); },
    'เซ็ตหมูป่าตะกละ'(W, p, e) { G.slashArc(W, e.x, e.z, e.h * 0.4, 0, 90, '#ffb0a0', 0.24, 0.5); G.slashArc(W, e.x, e.z, e.h * 0.4, Math.PI, 90, '#ffb0a0', 0.24, 0.5); G.floatText(W, e.x, e.z, e.h + 18, 'งับ!', '#ffb0a0', 19); (e.dots = e.dots || {})['เลือดไหล'] = 4; },
    'เซ็ตคางคกมือปืนทอง'(W, p, e) { for (let i = -2; i < 3; i++) G.bolt(W, [[p.x, p.z, 80], [(p.x + e.x) / 2 + i * 26, (p.z + e.z) / 2, 150], [e.x, e.z, e.h * 0.5]], '#ffd23a', 0.2); G.burst(W, e.x, e.z, 50, '#ffd23a', 16, 300); },
    'เซ็ตจิ้งจอกในหมอก'(W, p, e) { blast(W, e, 150, '#e0a8ff'); G.fx(W, { kind: 'puff', x: e.x, z: e.z, life: 0.6 }); },
    'เซ็ตกระทิงลาวา'(W, p, e) { const a = G.angTo(p, e); G.beam(W, p.x, p.z, 50, a, 420, 120, '#ff7a2a', 0.35); blast(W, e, 110, '#ff7a2a'); (e.dots = e.dots || {})['เผา'] = 3; },
    'เซ็ตนายอำเภอหลับใหล'(W, p) { friend(W, p, 'หมีรองนายอำเภอ', 'รองนายอำเภอมาแล้ว!', '#ffd8a0'); },
  };
  // a helper of a boss set: walks, swings and draws the monsters for ten seconds; what it deals is in the hero's own numbers
  let ID = 0; function friend(W, p, look, text, col) {
    if (W.allies.filter(a => a.lg && !a.dead).length >= 3) return; const a = W.rng() * G.TAU, q = G.freeSpot(W, p.x + Math.cos(a) * 80, p.z + Math.sin(a) * 80, 20, p), b = G.bodyOf(look);
    W.allies.push({ id: 'g' + ++ID, ally: true, spirit: true, lg: true, team: 'p', gem: { element: 'กายภาพ', name: look, s: { every: 0.9 } }, x: q.x, z: q.z, r: b.r, h: b.h, look, face: 1, dir: 0, vx: 0, vz: 0, hp: p.maxHp * 0.15, maxHp: p.maxHp * 0.15, life: 10, full: 10, dps: 0, every: 0.9, atkT: 0.4, iframe: 0.5, born: W.t, slot: a, st: {}, flash: 0, anim: G.spiritAnim ? G.spiritAnim(W, look) : null });
    G.fx(W, { kind: 'puff', x: q.x, z: q.z, life: 0.5 }); cry(W, p, text, col); G.sfx('summon');
  }
  const strike = G.hitEnemy;
  G.hitEnemy = (W, e, dmg, o) => {
    const p = W.player, L = p && !p.dead && o && o.gem && !o.dotTick && !o.reaction && !o.raw ? worn(p) : null, d = strike(W, e, dmg, o); if (!L || !L.any || !(d > 0)) return d;
    const g = G.GEM.get(o.gem), own = g && g.role !== 'summon' && !o.clone; if (!g) return d;
    show(() => {
      if (own && !e.dead) {
        if (L['แมงมุมไหม'] && W.rng() < 0.1) { G.slow(e, 0.4, 2); G.ring(W, e.x, e.z, e.r + 26, '#f4f0ff', 0.45, 5); } if (L['นักทอฝัน'] && W.rng() < 0.08) G.control(W, e, 'มึน', 0.5);
        if (L['เกล็ดหิมะ'] && fits('เกล็ดหิมะ', g.name)) G.slow(e, 0.2, 2); if (L['หนาวถึงกระดูก']) G.slow(e, 0.15, 3); if (L['รากไม่ยอมปล่อย'] && fits('รากไม่ยอมปล่อย', g.name) && W.rng() < 0.25 && G.control(W, e, 'ตรึง', 3) > 0) G.ring(W, e.x, e.z, e.r + 30, '#8fb060', 0.6, 8); if (L['งูเขียว'] && W.rng() < 0.08) (e.dots = e.dots || {})['พิษ'] = 4; if (L['ถ่านกองไฟ'] && fits('ถ่านกองไฟ', g.name)) (e.dots = e.dots || {})['เผา'] = 3;
      }
      // one use counts once, however many it strikes
      if (W.t - (p.lgT == null ? -9 : p.lgT) < 0.07 && p.lgG === g.name) return; p.lgT = W.t; p.lgG = g.name; const set = L.full && L.set;
      if (own) { for (const k in NTH) if (L[k] && fits(k, g.name) && nth(p, k)) DO[k](W, p, e); for (const k in CHANCE) if (L[k] && fits(k, g.name) && W.rng() < CHANCE[k]) DO[k](W, p, e); }
      if (set && own && NTH[set] && nth(p, set)) DO[set](W, p, e); if (set === 'เซ็ตจิ้งจอกในหมอก' && own && W.rng() < 0.08) DO[set](W, p, e); if (set === 'เซ็ตนายอำเภอหลับใหล' && W.rng() < 0.05) DO[set](W, p, e);
    }); return d;
  };
  const kill = G.killEnemy;
  G.killEnemy = (W, e, o) => {
    const was = e.dead, r = kill(W, e, o), p = W.player; if (was || !e.dead || !p || p.dead || e.minion) return r; const L = worn(p); if (!L.any) return r;
    if (L['ผู้ฝึกเหยี่ยว'] && o && o.gem && (G.GEM.get(o.gem) || {}).role === 'summon') p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.01); if (L.full && L.set === 'เซ็ตอัศวินงูเชิดหุ่น' && o && o.gem) show(() => friend(W, p, 'หุ่นงูน้อย', 'หุ่นงูลุกขึ้นช่วย!', '#a8e8a0')); return r;
  };

  // สองฝัก: a cooldown skill keeps a second use, filled again while the first one lies ready
  const cast = G.cast; const bank = (p, n) => { const B = p.lgB = p.lgB || {}; return B[n] || (B[n] = { n: 1, left: 0 }); }, twice = (p, g) => worn(p)['สองฝัก'] && fits('สองฝัก', g.name);
  G.cast = (W, p, g, tgt, manual) => { const r = cast(W, p, g, tgt, manual); if (r && twice(p, g) && p.cds[g.name] > 0.8) { const q = bank(p, g.name); if (q.n > 0) { q.n = 0; q.left = p.cds[g.name]; p.cds[g.name] = 0.45; } } return r; };
  G.stockOf = (p, g) => (twice(p, g) ? bank(p, g.name).n + (p.cds[g.name] > 0 ? 0 : 1) : 0);

  // ------------------------------------------------------------------ each step
  const step = G.updatePlayer;
  G.updatePlayer = (W, dt, inp) => {
    const r = step(W, dt, inp), p = W.player; clock += dt; if (!p || p.dead) return r; const L = worn(p); if (!L.any) return r;
    p.still = Math.abs(p.vx || 0) + Math.abs(p.vz || 0) > 6 ? 0 : (p.still || 0) + dt; if (L['เปลือกไม้ผี'] && p.still >= 3) { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.006 * dt); if (p.still - dt < 3 && !W.safe) show(() => { G.ring(W, p.x, p.z, 80, '#a8c890', 0.6, 8); cry(W, p, 'หยั่งราก', '#c8e8a8'); }); }
    if (L['สองฝัก']) for (const g of p.actives) if (twice(p, g)) { const q = bank(p, g.name); if (!q.n && !(p.cds[g.name] > 0) && (q.left -= dt) <= 0) q.n = 1; }
    if (L.full && L.set === 'เซ็ตราชสีห์ดาวตก' && !W.safe && W.kind !== 'town' && (p.lgStar = (p.lgStar == null ? 2 : p.lgStar) - dt) <= 0) { const e = G.nearestEnemy(W, p.x, p.z, 620); p.lgStar = e ? 4 : 0.3; if (e) show(() => { sky(W, e, '#ffd34e'); blast(W, e, 150, '#ffd34e'); G.shake(W, 3); }); }
    return r;
  };

  // cooldowns that run faster: the sheet counts the extra casts but not their energy, so each one costs that much less
  const numbers = G.liveNumbers; G.liveNumbers = (pl, st) => { const q = numbers(pl, st); if (st.haste) for (const n in q.kit) { const k = q.kit[n]; if (k.g.cooldown_s && k.g.role !== 'spam' && k.g.role !== 'channel') { k.cost /= st.haste; k.hpCost /= st.haste; } } return q; };
  // walking speed and fire resistance that the sheet of the planner does not know
  const stats = G.statsOf;
  G.statsOf = (pl, over) => {
    const s = stats(pl, over), eq = Object.assign({}, pl.inv ? pl.inv.equip : {}, over || {}), P = {}; let fast = 0; for (const k in eq) { const w = eq[k] && eq[k].pow, q = w && G.PWR.get(w[0]); if (!q || P[w[0]]) continue; P[w[0]] = q.tiers[w[1]].params; for (const m of (q.sim && q.sim.mods) || []) if (m[0] === 'cdr') fast += P[w[0]][m[1]]; }
    if (P['ผู้เดินตามลม']) s.move += P['ผู้เดินตามลม'].mv; if (P['เมฆราตรี']) s.move += 0.05; if (fast) { s.haste = 1 + fast; s.cdr = 1 - (1 - s.cdr) / s.haste; } if (P['ช่างตีเหล็ก']) { s.def = Object.assign({}, s.def, { res_el: Object.assign({}, s.def.res_el) }); s.def.res_el['ไฟ'] = (s.def.res_el['ไฟ'] || 0) + 0.15; } return s;
  };
})();
