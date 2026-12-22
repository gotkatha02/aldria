#!/usr/bin/env node
// test_ninja.js — checks the ninja rules in the game's own fight code (no screen): the two energy bars, element marks
// and the six reactions, control limits, shadow clones, shields, the ten new skills, every skill gem, the kits with every
// starting weapon, and that a live fight deals what the build sheet says.
// usage: node game/tools/test_ninja.js   (exit code 1 on a failure)
'use strict';
const G = require('./sim_core.js'), N = G.NINJA;
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('  ไม่ผ่าน: ' + t); } };
const near = (a, b, tol, t) => ok(Math.abs(a - b) <= tol, t + ' ได้ ' + (+a).toFixed(3) + ' ควรเป็น ' + (+b).toFixed(3));
const part = t => console.log('· ' + t);
const world = (kit, o) => {
  o = o || {}; const pl = G.simHero(o.sin || 'ราคะ', o.L || 60, kit, 3); if (o.gems) { pl.gems = o.gems; pl.runes = {}; }
  const W = G.simWorld(pl, { seed: 5 }), p = W.player; p.auto = false; p.atkT = 1e9; return { W, p, pl };
};
const dummy = (W, dx, dz, o) => Object.assign(G.spawnMon(W, 'หุ่นไล่กาคาวบอย', W.monLevel, { x: W.player.x + dx, z: G.VIEW.band / 2 + (dz || 0), kind: 'normal' }), { hp: 1e15, maxHp: 1e15, speed: 0, skills: [], atkT: 1e9, mon: null, dodge: 0 }, o || {});
const step = (W, secs) => { for (let i = 0; i < Math.round(secs * 60); i++) { W.player.atkT = Math.max(W.player.atkT, 1e8); G.tickFight(1 / 60); W.nums.length = 0; } };
const G_ = name => G.GEM.get(name);

part('จักระ');
{
  const { W, p } = world('bolt'); const g = G_('กระสุนวารี'), c = G.costOf(p, g), e = dummy(W, 200);
  ok(p.num.max >= N.chakra.max, 'แถบจักระเต็มอย่างน้อย 100'); ok(c > 0, 'กระสุนวารีมีค่าจักระ');
  p.ch = c - 1; p.cds[g.name] = 0; ok(!G.cast(W, p, g, e, true), 'จักระไม่พอต้องใช้ไม่ได้');
  p.ch = c + 1; ok(G.cast(W, p, g, e, true), 'จักระพอต้องใช้ได้'); near(p.ch, 1, 0.01, 'หักจักระตามราคา');
  ok(!G.cast(W, p, g, e, true), 'ติดคูลดาวน์ต้องใช้ซ้ำไม่ได้');
  p.ch = 10; step(W, 1); near(p.ch, 10 + p.num.regen, 0.3, 'ฟื้นจักระต่อวิ');
  const h = world('bolt'); h.p.ch = 0; dummy(h.W, 70); h.p.atkT = 0; for (let i = 0; i < 120; i++) { G.tickFight(1 / 60); h.W.nums.length = 0; } ok(h.p.ch > 2 * h.p.num.regen + 3, 'สกิลหลักตีโดนได้จักระเพิ่ม');
}

part('สองถัง: เจมปกติจ่าย SP เจมนินจาจ่ายจักระ');
{
  const RUN = (W, secs) => { for (let i = 0; i < Math.round(secs * 60); i++) { G.tickFight(1 / 60); W.nums.length = 0; } }, fill = p => { p.sp = p.num.pools.sp.usable; p.ch = p.num.pools.chakra.usable; };
  let nin = 0, sp = 0;
  for (const g of G.D.gems) {
    const ninja = !!g.school, main = ['spam', 'channel'].includes(g.role), pool = ninja ? 'chakra' : 'sp', other = ninja ? 'sp' : 'chakra', now = p => ({ sp: p.sp, chakra: p.ch }); ninja ? nin++ : sp++;
    ok(ninja ? !g.sp_cost && !g.reserve : !g.chakra && !g.chakra_reserve, g.name + ': มีราคาของอีกถังปนอยู่');
    const words = [g.desc, ...(g.special || []), ...g.effects.map(f => f.label), g.status, g.trigger, g.auto, G.costText(g), G.costText(g, 99)].join(' ');
    ok(ninja ? !/SP/.test(words) : !/จักระ/.test(words), g.name + ': คำบนการ์ดพูดถึงถังผิด: ' + words); ok(G.costText(g).length > 2, g.name + ': การ์ดไม่บอกพลังที่ใช้');
    const { W, p } = world(null, { sin: 'ริษยา', L: 99, gems: main ? [g.name] : ['ฟันจันทร์เสี้ยว', g.name] }), P = p.num.pools; ok(G.poolOf(g) === pool, g.name + ': ผิดถัง');
    ok(P.sp.on && P.chakra.on === ninja, g.name + ': แถบที่โชว์ผิด');
    if (g.role === 'aura') { ok(P[pool].reserve > 0 && P[other].reserve === 0, g.name + ': ออร่าจองผิดถัง'); continue; }
    if (main) {
      dummy(W, 90, 0, { kind: 'elite' }); p.auto = false; p.atkT = 0; W.stat.sp = { spent: 0, dry: 0 }; RUN(W, 4); const used = g.sp_cost ? W.stat.sp.spent > 0 : W.stat.sp.spent === 0;
      ok(used && W.stat.chakra.spent === 0, g.name + ': สกิลหลักจ่ายผิด SP ' + W.stat.sp.spent.toFixed(1) + ' จักระ ' + W.stat.chakra.spent); continue;
    }
    fill(p); const a = now(p), c = G.costOf(p, g); ok(G.payFor(W, p, g), g.name + ': จ่ายไม่ได้ทั้งที่เต็ม'); const b = now(p);
    ok((c > 0) === !!(g.chakra || g.sp_cost), g.name + ': ราคา ' + c); near(a[pool] - b[pool], c, 0.001, g.name + ': หักจากถังของตัวเอง'); near(b[other], a[other], 1e-9, g.name + ': อีกถังต้องไม่ลด');
    if (c > 1) { fill(p); p[ninja ? 'ch' : 'sp'] = c - 1; p.cds[g.name] = 0; ok(!G.canPay(p, g) && !G.payFor(W, p, g), g.name + ': ไม่พอต้องใช้ไม่ได้ แม้อีกถังจะเต็ม'); }
  }
  ok(nin === 46 && sp === 194, 'เจมนินจา 46 เจมปกติ 194 ได้ ' + nin + ' กับ ' + sp);
  // the SP rules of design/skills/README.md; SP bonuses never touch the chakra bar, and either bar fills by itself
  for (const L of [1, 40, 99]) { const { p } = world(null, { L, gems: ['ฟันจันทร์เสี้ยว', 'พายุคมเงา'] }); p.pl.nodes = []; p.pl.asc = null; p.pl.notables = []; for (const k in p.pl.inv.equip) p.pl.inv.equip[k] = null; const P = G.liveNumbers(p.pl, G.statsOf(p.pl)).pools; near(P.sp.max, 150 + 2.5 * L, 0.01, 'SP สูงสุด Lv ' + L); near(P.sp.regen, P.sp.max * 0.025, 0.01, 'ฟื้น SP Lv ' + L); near(P.chakra.max, N.chakra.max, 0.01, 'จักระสูงสุด Lv ' + L); near(P.chakra.regen, N.chakra.regen + N.chakra.regen_per_level * L, 0.01, 'ฟื้นจักระ Lv ' + L); }
  { const id = name => G.D.tree.nodes.find(n => n.name === name).id, pools = nodes => { const { p } = world(null, { L: 99, gems: ['ฟันจันทร์เสี้ยว', 'พายุคมเงา'] }); p.pl.nodes = nodes; return G.liveNumbers(p.pl, G.statsOf(p.pl)); }, a = pools([]), b = pools([id('ฟื้นฟูมานา')]), c = pools([id('สัญญาเลือด')]);
    ok(b.pools.sp.max > a.pools.sp.max && b.pools.sp.regen > a.pools.sp.regen * 1.2, 'โหนด SP เพิ่ม SP'); ok(b.pools.chakra.max === a.pools.chakra.max && b.pools.chakra.regen === a.pools.chakra.regen, 'โหนด SP ไม่เพิ่มจักระ');
    for (const n of ['ฟันจันทร์เสี้ยว', 'พายุคมเงา']) ok(a.kit[n].cost > 0 && c.kit[n].cost === 0 && c.kit[n].hpCost > 0, 'สัญญาเลือด: ' + n + ' จ่ายด้วย HP'); }
  for (const n of ['ท่าสวนกลับ', 'พายุคมเงา']) { const pl = G.simHero('ริษยา', 99, null, 3); pl.gems = ['ฟันจันทร์เสี้ยว', n]; pl.nodes = []; pl.runes = { [n]: ['รูนเลือด'] }; const W = G.simWorld(pl, { seed: 5 }), p = W.player, h = p.hp, s0 = p.sp, c0 = p.ch; ok(G.payFor(W, p, G_(n)) && p.hp < h && p.sp === s0 && p.ch === c0, 'รูนเลือด: ' + n + ' จ่ายด้วย HP ไม่แตะสองถัง'); }
  { const bars = gems => G.energyBars(world(null, { L: 60, gems }).p).map(b => b.key).join(); ok(bars(['ฟันจันทร์เสี้ยว', 'ท่าสวนกลับ']) === 'sp', 'ไม่มีสกิลนินจา โชว์แถบ SP อย่างเดียว'); ok(bars(['ฟันจันทร์เสี้ยว', 'พายุคมเงา']) === 'sp,chakra', 'มีสกิลนินจา 1 อัน โชว์สองแถบ'); }
}

part('ธาตุติดตัวและปฏิกิริยา 6 แบบ');
for (const r of N.reactions) for (const [a, b] of [r.pair, r.pair.slice().reverse()]) {
  const { W, p } = world('elem'), es = [0, 1, 2, 3, 4, 5, 6].map(i => dummy(W, 200 + i * 60)), e = es[0];
  ok(G.markEl(W, e, a) === null && e.el[a] > 3.9, a + ' ติดศัตรู 4 วิ'); const got = G.markEl(W, e, b);
  ok(got && got.key === r.key, a + ' + ' + b + ' = ' + r.name); ok(!e.el[a] && !e.el[b], r.name + ': ธาตุทั้งสองหายไป'); near(e.rxCd, N.marks.cooldown_s, 0.01, r.name + ': พัก 2 วิ');
  G.markEl(W, e, a); ok(G.markEl(W, e, b) === null, r.name + ': ระหว่างพักต้องไม่เกิดซ้ำ');
  step(W, (r.key === 'lava' ? r.seconds : 0) + 0.1);
  const hit = es.filter(q => q.hp < 1e15 - 1).length, D = p.dps * r.dps_s * p.K, tot = W.dmgBy[r.name];
  if (r.key === 'conduct') { ok(hit === 1 + r.chain, 'อัสนีวารีโดน ' + (1 + r.chain) + ' ตัว ได้ ' + hit); near(tot / D, 1 + r.chain, 0.3, 'อัสนีวารีดาเมจรวม'); }
  if (r.key === 'firestorm') ok(hit >= 3 && hit < es.length, 'เพลิงพายุโดนเฉพาะในวง'); if (r.key === 'lava') near((1e15 - e.hp) / D, 1, 0.15, 'ลาวาเผาครบใน 5 วิ');
  if (r.status === 'แช่แข็ง' || r.status === 'ตรึง') { const x = world('elem'), q = dummy(x.W, 200); G.markEl(x.W, q, a); G.markEl(x.W, q, b); near(q.st[G.CC_KEY[r.status]], r.seconds, 0.02, r.name + ': เวลาควบคุม'); }
  ok(es.slice(1).every(q => !q.el || !Object.keys(q.el).length), r.name + ': ปฏิกิริยาไม่ทิ้งธาตุไว้ให้ต่อกันเอง');
}
{ const { W } = world('elem'), e = dummy(W, 200); G.markEl(W, e, 'น้ำ'); step(W, 4.1); ok(!e.el['น้ำ'], 'ธาตุหมดเวลาใน 4 วิ'); }

part('การควบคุม: บอสโดน 25% ซ้ำใน 8 วิ เหลือ 60% 30% 0');
{
  const { W } = world('illus'), e = dummy(W, 200), b = dummy(W, 300, 0, { boss: true });
  [1, 0.6, 0.3, 0].forEach((k, i) => { e.st.stun = 0; near(G.control(W, e, 'มึน', 2), 2 * k, 0.001, 'มึนครั้งที่ ' + (i + 1)); });
  near(G.control(W, b, 'มึน', 2), 0.5, 0.001, 'บอสมึน'); step(W, 11); e.st.stun = 0; near(G.control(W, e, 'มึน', 2), 2, 0.001, 'พ้น 8 วิ กลับมาเต็ม');
  e.windup = 1; e.onWind = () => {}; G.control(W, e, 'ใบ้', 4, { cut: true }); ok(!(e.windup > 0), 'ใบ้ตัดท่าที่กำลังง้าง');
}

part('ร่างแยก');
{
  const { W, p } = world('army'), es = [0, 1, 2].map(i => dummy(W, 160 + i * 80)), g = G_('แยกเงาร่าง');
  G.spawnClones(W, p, g); ok(G.cloneCount(W) === N.clones.max, 'เรียกได้ 3 ตัว'); near(W.allies[0].maxHp / p.maxHp, N.clones.hp_share, 0.001, 'HP 20% ของตัวจริง');
  G.spawnClones(W, p, g); ok(G.cloneCount(W) === N.clones.max, 'เรียกซ้ำแทนชุดเดิม ไม่เกิน 3'); step(W, 2); ok(W.stat.clone.dmg > 0, 'ร่างแยกตีเอง'); ok(es.every(e => !e.el || !Object.keys(e.el).length), 'การตีของร่างแยกไม่ติดธาตุ');
  const a = W.allies.find(q => !q.dead); G.hurt(W, a, p.maxHp * 50, { from: es[0] }); ok(a.dead, 'ร่างแยกถูกทำลายได้'); step(W, 6.5); ok(G.cloneCount(W) === 0, 'หายไปใน 8 วิ');
  const m = world('army'), e = dummy(m.W, 120, 0, { atkT: 0, speed: 100, hit: 5, melee: true }); G.spawnClones(m.W, m.p, g); m.p.x -= 300; step(m.W, 3); ok(m.W.stat.clone.took > 0 || m.W.stat.clone.lost > 0, 'มอนหันไปตีร่างแยก'); void e;
  const boom = k => { const x = world('army'), t = dummy(x.W, 150); if (k) G.spawnClones(x.W, x.p, g); for (const c of x.W.allies) c.dps = 0; x.p.ch = 100; x.p.cds['เงาระเบิด'] = 0; G.cast(x.W, x.p, G_('เงาระเบิด'), t, true); step(x.W, 1.2); return [x.W.dmgBy['เงาระเบิด'], G.cloneCount(x.W)]; };
  const [d0] = boom(false), [d3, left] = boom(true); ok(left === 0, 'เงาระเบิดใช้ร่างแยกหมด'); near(d3 / d0, 1 + 3 * N.clones.boom_per_clone, 0.45, 'ร่างละ +20%');
}

part('โล่ ผนึก ประหาร สลับร่าง');
{
  const { W, p } = world('elem'); G.shieldPlayer(W, 'ทดสอบ', 100, 8); const h = p.hp; ok(G.absorb(W, 60) === 0 && p.hp === h, 'โล่รับดาเมจก่อน HP'); near(G.shieldOf(p), 40, 0.01, 'โล่เหลือ'); step(W, 8.1); ok(G.shieldOf(p) === 0, 'โล่หมดเวลา');
  const s = world('illus'), e = dummy(s.W, 180); s.p.ch = 100; s.p.cds['ผนึกวิชา'] = 0; G.cast(s.W, s.p, G_('ผนึกวิชา'), e, true); step(s.W, 0.3); ok(e.st.silence > 3, 'ผนึกวิชาใบ้ 4 วิ'); ok(G.heroMult(s.W, e) / s.p.K > 1.08, 'ผนึกแล้วรับดาเมจเพิ่ม');
  const x = world('bolt', { L: 99 }), g = G_('พิฆาตเงา'), lo = dummy(x.W, 90, 0, { hp: 2e14 }), hi = dummy(x.W, 200); near(G.ruleMult(x.W, x.p, g, lo) / G.ruleMult(x.W, x.p, g, hi), N.execute.mult, 0.001, 'พิฆาตเงาแรง 2 เท่าใต้ 30%');
  const k = world('bolt', { L: 99 }); dummy(k.W, 90, 0, { hp: 10, maxHp: 1000, minion: false }); k.p.ch = k.p.num.usable; k.p.cds[g.name] = 0; const c = G.costOf(k.p, g); G.cast(k.W, k.p, g, k.W.ents[0], true); step(k.W, 0.6); ok(k.p.ch >= k.p.num.usable - c + N.execute.refund, 'ฆ่าได้คืนจักระ 40');
  const q = world('illus', { L: 99 }); G.castSupport(q.W, q.p, G_('คาถาสลับร่าง'), null); step(q.W, 0.05); const x0 = q.p.x, h0 = q.p.hp; G.hurtPlayer(q.W, q.p.maxHp, { from: dummy(q.W, 60) }); ok(q.p.hp >= h0 && Math.abs(q.p.x - x0) > 100, 'สลับร่างหลบการโจมตีหนึ่งครั้ง');
}

part('สกิลทุกเจมใช้แล้วเกิดผลจริง');
let used = 0;
for (const g of G.D.gems) {
  try {
    const main = ['spam', 'channel'].includes(g.role), { W, p } = world(null, { sin: 'ริษยา', L: 99, gems: main ? [g.name] : ['ฟันจันทร์เสี้ยว', g.name] });
    for (let i = 0; i < 6; i++) dummy(W, 90 + (i % 3) * 50, -60 + i * 22);
    if (G.NO_USE.has(g.name) || (g.s.sp || []).includes('needs_minion')) continue; used++;
    if (main || g.role === 'aura') { p.atkT = 0; for (let i = 0; i < 180; i++) { G.tickFight(1 / 60); W.nums.length = 0; } if (main) ok((W.dmgBy || {})[g.name] > 0, g.name + ': สกิลหลักไม่ทำดาเมจ'); continue; }
    p.hp = p.maxHp * 0.4; p.sp = p.num.pools.sp.usable * 0.4 + G.costOf(p, g); p.ch = 20 + G.costOf(p, g); p.cds[g.name] = 0; const x0 = p.x, h0 = p.hp, c0 = p.ch, s0 = p.sp; ok(G.cast(W, p, g, G.nearestEnemy(W, p.x, p.z, 1e9), true), g.name + ': ใช้ไม่ได้'); step(W, g.s.clones || g.role === 'summon' ? 2 : g.dot || g.role === 'dot' ? 1.4 : 0.7);           // a burning field bites for the first time after a second
    const eff = W.dealt > 0 || p.buffs.length || p.shields.length || p.hp > h0 + p.maxHp * 0.05 || p.ch > c0 || p.sp > s0 || W.zones.length || Math.abs(p.x - x0) > 60 || W.ents.some(e => e.curses || Object.values(e.st).some(v => v > 0));
    ok(eff, g.name + ': ใช้แล้วไม่มีผล'); if (g.damage || g.dot) ok((W.dmgBy || {})[g.name] > 0, g.name + ': ไม่ทำดาเมจ');
    if (g.role === 'move') ok(Math.abs(p.x - x0) > 40, g.name + ': ตัวไม่ขยับ');
  } catch (e) { ok(false, g.name + ': ' + e.message); }
}

part('ชุดนินจากับอาวุธเริ่มต้นทุกแบบ');
for (const s of G.D.presets) for (const k of N.kits) for (const L of [1, 30]) {
  const pl = G.blankHero(s.sin, s.title), id = s.title + ' + ' + k.name + ' Lv ' + L; pl.level = L; G.starterGear(pl, s.weapon); G.autoBuild(pl); const had = pl.inv.equip[G.sys.SLOT.w].id, fit = G.kitWeapons(k).some(g => g[1].includes(s.weapon)), got = G.setKit(pl, k.key);
  ok(fit ? !got && pl.inv.equip[G.sys.SLOT.w].id === had : !!got && G.weaponOf(pl) === 'มีดคู่' && pl.inv.equip[G.sys.SLOT.w].lv === L && pl.inv.bag.some(x => x.id === had), id + ': อาวุธ ' + G.weaponOf(pl));
  const st = G.statsOf(pl), W = G.simWorld(pl, { seed: 5, stats: st }); dummy(W, 90, 0, { kind: 'elite' }); W.player.auto = false; for (let i = 0; i < 180; i++) { G.tickFight(1 / 60); W.nums.length = 0; }
  ok(pl.gems.filter(Boolean).slice(0, G.unlocks(pl).slots).every(n => G.fits(pl, n)), id + ': มีสกิลที่อาวุธใช้ไม่ได้'); ok(st.main === pl.gems[0] && (W.dmgBy || {})[st.main] > 0, id + ': สกิลหลักทำดาเมจ ' + ((W.dmgBy || {})[st.main] || 0));
}
{ // a fitting weapon in the bag is taken before the gift, the strongest first; a gem that does not fit is found out
  const pl = G.blankHero('ราคะ', 'ธนูพราน'); pl.level = 40; G.starterGear(pl, 'ธนู'); G.autoBuild(pl); const put = (type, lv) => G.sys.put(pl.inv, G.sys.makeItem(G.rng, { slot: G.sys.SLOT.w, type, lv, rar: 0 })), a = put('ดาบ', 10), b = put('ขวาน', 38); put('คทา', 40);
  const n = pl.inv.bag.length, got = G.setKit(pl, 'bolt'); ok(got.it.id === b.id && pl.inv.equip[G.sys.SLOT.w].id === b.id && pl.inv.bag.length === n, 'หยิบอาวุธที่แรงที่สุดในกระเป๋าที่ใช้ได้ ไม่แถมเพิ่ม'); ok(!G.setKit(pl, 'army'), 'อาวุธใช้ได้อยู่แล้วต้องไม่เปลี่ยน'); void a;
  G.sys.equip(pl.inv, pl.inv.bag.find(x => x.type === 'คทา').id); ok(!G.fits(pl, pl.gems[0]) && G.weaponFor(pl, [pl.gems[0]]).it.id === b.id, 'เปลี่ยนอาวุธทีหลัง: รู้ว่าสกิลหลักใช้ไม่ได้ และรู้ว่าควรถืออะไร');
}

part('ชุดนินจาทุกบาปทุกช่วงเลเวล และดาเมจจริงตรงกับแผ่นบิ้ว');
for (const k of N.kits) for (const s of G.D.sins) for (const L of [1, 15, 43, 99]) { const pl = G.simHero(s.name, L, k.key, 1), st = G.statsOf(pl); ok(st.dps > 0 && st.maxHp > 0, k.name + ' ' + s.name + ' Lv ' + L); }
const ratios = [];             // against an elite (the auto-player saves its ultimate for those) and the sheet with its energy limits
for (const s of G.D.sins) for (const L of [14, 45, 84]) { const pl = G.simHero(s.name, L, null, 11), st = G.statsOf(pl), W = G.simWorld(pl, { seed: 100, stats: st }), r = st.rep.r; dummy(W, 100, 0, { heavy: true, z: W.player.z, kind: 'elite' }); G.simRun(W, 60); const v = W.dealt / 60 / (st.dps * r.st_b / r.st_u); ratios.push(v); ok(v > 0.8 && v < 1.25, 'แนะนำ ' + s.name + ' Lv ' + L + ': สู้จริงได้ ' + v.toFixed(2) + ' เท่าของแผ่น'); }

console.log(`\n${n} ข้อ ผ่าน ${n - bad} ไม่ผ่าน ${bad} · สกิลที่ใช้จริง ${used} เจม · สู้จริงเทียบแผ่น ${Math.min(...ratios).toFixed(2)}–${Math.max(...ratios).toFixed(2)} เท่า`);
if (bad) process.exit(1);
