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
const step = (W, secs) => { G.W = W; for (let i = 0; i < Math.round(secs * 60); i++) { W.player.atkT = Math.max(W.player.atkT, 1e8); G.tickFight(1 / 60); W.nums.length = 0; } };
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

part('โหนดนินจาในต้นไม้ 64 โหนด: ทุกโหนดมีผลจริงในการสู้');
{
  const T = G.D.tree.nodes, NEW = T.filter(q => q.ninja), node = name => T.find(q => q.name === name).id, small = t => T.find(q => q.ninja && q.text === t).id, seen = new Set();
  const see = id => { for (const m of G.E.NODE.get(id).mods) seen.add(m[0] + (/^(inc|more|slower)$/.test(m[0]) ? ' ' + m[1] : m[0] === 'chakra_kill' && m.length > 2 ? ' own' : m[0] === 'weave' ? ' ' + m[1] : '')); return id; };
  const hero = (kit, nodes, o) => { const h = world(kit, Object.assign({ L: 99 }, o)); nodes.forEach(see); h.pl.nodes = nodes; G.setupFight(h.W, h.p, G.statsOf(h.pl)); h.p.hp = h.p.maxHp; h.p.ch = h.p.num.usable; h.p.sp = h.p.num.pools.sp.usable; h.p.lastHurt = h.W.t; return h; };
  // the damage of one use, after `first` happened; the same dice every time
  const once = (kit, nodes, gem, first, o) => { const h = hero(kit, nodes, o), e = dummy(h.W, 90); h.W.rng = () => 0.5; if (first) first(h, e); const a = e.hp = 1e15; h.p.cds[gem] = 0; h.p.gcd = 0; h.p.ch = h.p.num.usable; h.p.sp = h.p.num.pools.sp.usable; ok(G.cast(h.W, h.p, G_(gem), e, true), gem + ': ใช้ไม่ได้'); step(h.W, 1.2); return a - e.hp; };
  const dmg = (kit, nodes, gem, o) => { const h = hero(kit, nodes, o); return G.skillDmg(h.p, G_(gem)) * h.p.num.K0; };          // K0 takes the averages of the sheet out again
  const kill = (h, gem) => { const e = dummy(h.W, 90, 0, { hp: 1, maxHp: 10, xp: 0 }); G.hitEnemy(h.W, e, 1e9, { gem }); ok(e.dead, 'ตัวทดสอบต้องตาย'); };
  ok(NEW.length === 64 && T.length === 771 && NEW.every((q, i) => q.id === 707 + i), 'โหนดใหม่ 64 โหนด id 707–770');
  // bars
  { const a = hero('bolt', []).p.num, b = hero('bolt', [small('จักระสูงสุด +4')]).p.num, c = hero('bolt', [node('ลมหายใจแรก'), node('หายใจให้ลึก')]).p.num, d = hero('bolt', [small('ฟื้นจักระ +6% ดาเมจสกิลนินจา +3%')]).p.num, e = hero('bolt', [small('SP สูงสุด +3% จักระสูงสุด +2 ดาเมจสกิลคูลดาวน์ +4%')]).p.num, f = hero('bolt', [node('วิชานินจา')]).p.num;
    near(b.max - a.max, 4, 0.01, 'โหนดเล็กจักระสูงสุด'); near(c.max - a.max, 40, 0.01, 'ลมหายใจแรก + หายใจให้ลึก'); near(c.regen / a.regen, 1.1, 0.001, 'ลมหายใจแรก: ฟื้นจักระ'); near(d.regen / a.regen, 1.06, 0.001, 'โหนดเล็กฟื้นจักระ');
    near(e.max - a.max, 2, 0.01, 'สองวิชา: จักระ'); near(e.pools.sp.max / a.pools.sp.max, 1.03, 0.001, 'สองวิชา: SP'); near(f.max - a.max, 10, 0.01, 'วิชานินจา: จักระสูงสุด');
    const h = hero('bolt', [node('ถังไม่มีก้น')]), was = h.p.ch = 10; near(h.p.num.max / a.max, 1.6, 0.001, 'ถังไม่มีก้น: ถังใหญ่ขึ้น 60%'); step(h.W, 1); near(h.p.ch, was, 0.01, 'ถังไม่มีก้น: ไม่ฟื้นเอง'); const swing = nodes => { const q = hero('bolt', nodes); dummy(q.W, 70); q.p.ch = 0; q.p.num.regen = 0; q.p.atkT = 0; for (let i = 0; i < 120; i++) { G.tickFight(1 / 60); q.W.nums.length = 0; } return q.p.ch; }; near(swing([node('ถังไม่มีก้น')]) / swing([]), 2.7, 0.1, 'ถังไม่มีก้น: ตีโดนได้ 2.7 เท่า'); const kc = hero(null, [node('ถังไม่มีก้น')], { gems: ['ฟันจันทร์เสี้ยว', 'พายุคมเงา'] }); kc.p.ch = 5; kill(kc, 'ฟันจันทร์เสี้ยว'); near(kc.p.ch, 9, 0.01, 'ถังไม่มีก้น: ฆ่าได้ 4'); }
  // damage by school
  for (const [text, kit, gem, other] of [['ดาเมจสกิลนินจา +4%', 'fist', 'หมัดสะเทือนเกราะ', null], ['ดาเมจกระบวนท่า +5%', 'fist', 'หมัดสะเทือนเกราะ', null], ['ดาเมจร่างแยก +20%', 'army', 'แยกเงาร่าง', 'เงาระเบิด'], ['SP สูงสุด +3% จักระสูงสุด +2 ดาเมจสกิลคูลดาวน์ +4%', 'illus', 'ท่าสวนกลับ', 'คลื่นดาบจันทร์']]) {
    const id = small(text), a = hero(kit, []), b = hero(kit, [id]), v = h => h.p.dps * h.p.st.frac[gem]; ok(v(b) > v(a) * 1.005, text + ': ' + gem + ' ต้องแรงขึ้น'); if (other) near(dmg(kit, [id], other) / dmg(kit, [], other), 1, 0.001, text + ': ' + other + ' ต้องเท่าเดิม'); }
  { const a = dmg('fist', [], 'หมัดสะเทือนเกราะ'), k = [node('มือเปล่าก็พอ')], o = { gems: ['หมัดรัววายุ', 'หมัดสะเทือนเกราะ', 'ฟันจันทร์เสี้ยว'] }; near(dmg('fist', k, 'หมัดสะเทือนเกราะ', o) / dmg('fist', [], 'หมัดสะเทือนเกราะ', o), 1.3, 0.001, 'มือเปล่าก็พอ: กระบวนท่า'); near(dmg('fist', k, 'ฟันจันทร์เสี้ยว', o) / dmg('fist', [], 'ฟันจันทร์เสี้ยว', o), 0.8, 0.001, 'มือเปล่าก็พอ: สกิลอื่น'); ok(a > 0, 'กระบวนท่ามีดาเมจ'); }
  // taijutsu
  { const h = hero('fist', [node('หมัดไม่เคาะประตู')]), e = dummy(h.W, 90); G.sunder(h.W, e); near(G.vuln(e), 1.09, 0.0001, 'หมัดไม่เคาะประตู: เกราะร้าว 9%'); near(e.st.sunder, N.sunder.seconds + 2, 0.01, 'หมัดไม่เคาะประตู: นานขึ้น 2 วิ'); step(h.W, N.sunder.seconds + 2.1); near(G.vuln(e), 1, 0.0001, 'เกราะร้าวหมดเวลา');
    const id = node('เท้าเบาแต่เตะหนัก'), roll = h => { h.p.dodgeCd = 0; G.updatePlayer(h.W, 1 / 60, { mx: -1, mz: 0, dodge: true, skill: -1 }); step(h.W, 0.5); h.p.x = h.W.ents[0].x - 90; }, stand = h => { step(h.W, 0.5); h.p.x = h.W.ents[0].x - 90; };
    near(once('fist', [id], 'หมัดสะเทือนเกราะ', roll) / once('fist', [id], 'หมัดสะเทือนเกราะ', stand), 1.3, 0.001, 'เท้าเบาแต่เตะหนัก: หลังหลบ'); near(once('fist', [id], 'หมัดสะเทือนเกราะ', h => { roll(h); step(h.W, 4.2); }) / once('fist', [id], 'หมัดสะเทือนเกราะ', stand), 1, 0.001, 'เท้าเบาแต่เตะหนัก: เกิน 4 วิ ไม่ได้'); }
  // genjutsu
  { const c = nodes => { const h = hero('illus', nodes), e = dummy(h.W, 200), b = dummy(h.W, 260, 0, { boss: true }); return { h, e, n: G.control(h.W, e, 'มึน', 2), b: G.control(h.W, b, 'มึน', 2), k: h.p.num.kit }; }, a = c([]), s = c([small('เวลาควบคุม +5% ดาเมจใส่ศัตรูที่โดนควบคุม +6%')]), w = c([node('ตื่นไม่เป็น')]);
    near(s.n / a.n, 1.05, 0.001, 'เวลาควบคุม +5%'); near(c([node('ยันต์สองแผ่น')]).n / a.n, 1.1, 0.001, 'ยันต์สองแผ่น: เวลาควบคุม'); near(w.b / a.b, 0.45 / 0.25, 0.001, 'ตื่นไม่เป็น: บอสโดน 45%'); near(w.n / a.n, 1, 0.001, 'ตื่นไม่เป็น: มอนธรรมดาเท่าเดิม'); near(w.k['คุกมายา'].cd / a.k['คุกมายา'].cd, 1.2, 0.001, 'ตื่นไม่เป็น: คูลดาวน์สกิลมายา');
    { const q = s.h, m1 = G.heroMult(q.W, s.e); step(q.W, 2.2); near(m1 / G.heroMult(q.W, s.e), 1.06, 0.001, 'โหนดเล็กของมายา: ศัตรูที่โดนควบคุมรับดาเมจ +6% ตัวที่ไม่โดนเท่าเดิม'); }
    { const q = w.h, m1 = G.heroMult(q.W, w.e); step(q.W, 2.1); near(m1 / G.heroMult(q.W, w.e), 1.6 / 0.9, 0.001, 'ตื่นไม่เป็น: ศัตรูที่โดนควบคุมรับดาเมจเพิ่ม ตัวที่ไม่โดนลด'); }
    const d = c([node('ฝันซ้อนฝัน')]), m0 = G.heroMult(d.h.W, d.e); step(d.h.W, 2.1); near(G.heroMult(d.h.W, d.e) / m0, 1.15, 0.001, 'ฝันซ้อนฝัน: เพิ่งหลุดจากการควบคุม'); step(d.h.W, 3); near(G.heroMult(d.h.W, d.e) / m0, 1, 0.001, 'ฝันซ้อนฝัน: เกิน 3 วิ');
    const seal = nodes => { const h = hero('illus', nodes), es = [0, 1, 2].map(i => dummy(h.W, 200 + i * 60)); G.castSupport(h.W, h.p, G_('ผนึกวิชา'), es[0]); return es.filter(e => e.curses && e.curses['ผนึกวิชา'] && e.st.silence > 0).length; }; ok(seal([]) === 1 && seal([node('ยันต์สองแผ่น')]) === 2, 'ยันต์สองแผ่น: ผนึกโดน 2 ตัว'); }
  // assassins
  { const lo = nodes => { const h = hero('bolt', nodes), e = dummy(h.W, 90, 0, { hp: 2e14 }), q = dummy(h.W, 200); return G.heroMult(h.W, e) / G.heroMult(h.W, q); }; near(lo([small('ดาเมจใส่เป้าที่ HP ต่ำกว่า 30% +5%')]) / lo([]), 1.05, 0.001, 'ดาเมจใส่เป้าที่ HP ต่ำกว่า 30%');
    const id = node('มาแล้วไม่บอก'), calm = h => step(h.W, 4.1), g = 'พายุคมเงา', o = { gems: ['ฟันจันทร์เสี้ยว', g] }, hot = h => { h.p.lastHurt = h.W.t + 4.1; step(h.W, 4.1); };
    near(once(null, [id], g, calm, o) / once(null, [id], g, hot, o), 1.35, 0.001, 'มาแล้วไม่บอก: ไม่โดนตีครบ 4 วิ'); near(once(null, [id], g, h => { hot(h); h.p.buffs.push({ name: 'x', until: h.W.t + 9, m: 1, stealth: true }); h.p.stealth = true; }, o) / once(null, [id], g, hot, o), 1.35, 0.001, 'มาแล้วไม่บอก: จากเงา');
    // the sheet spreads the bonus over every use: without the moment for it a skill must hit as if the node were not there
    near(once(null, [id], g, hot, o) / once(null, [], g, hot, o), 1, 0.002, 'มาแล้วไม่บอก: ไม่เข้าเงื่อนไขก็แรงเท่าเดิม');
    const gain = (nodes, gem) => { const h = hero(null, nodes, o); h.p.ch = 20; kill(h, gem); return h.p.ch - 20; }; { const q = hero(null, [node('เหลือแค่เงา')], o), e = dummy(q.W, 200, 0, { speed: 100 }); kill(q, g); q.p.x += 400; ok(G.monTarget(q.W, e, 1).shade && Math.abs(G.monTarget(q.W, e, 1).x - q.p.x) > 300, 'เหลือแค่เงา: มอนไปรุมเงาที่ทิ้งไว้'); step(q.W, 1.7); ok(G.monTarget(q.W, e, 1) === q.p, 'เหลือแค่เงา: หมดเวลาแล้วมอนเห็นตัวจริง'); }
    near(gain([node('เก็บงานเรียบร้อย')], g), 8, 0.01, 'เก็บงานเรียบร้อย: ฆ่าด้วยลอบสังหาร'); near(gain([node('เก็บงานเรียบร้อย')], 'ฟันจันทร์เสี้ยว'), 0, 0.01, 'เก็บงานเรียบร้อย: ฆ่าด้วยสกิลอื่น'); near(gain([node('กินจักระเป็นของว่าง')], 'ฟันจันทร์เสี้ยว'), 3, 0.01, 'กินจักระเป็นของว่าง'); near(hero(null, [node('กินจักระเป็นของว่าง')], o).p.num.kit[g].cd / hero(null, [], o).p.num.kit[g].cd, 0.92, 0.001, 'กินจักระเป็นของว่าง: คูลดาวน์สกิลนินจา');
    const h = hero(null, [node('เหลือแค่เงา')], o), was = hero(null, [], o).p.maxHp; ok(h.p.maxHp < was * 0.93, 'เหลือแค่เงา: HP ลด'); kill(h, g); ok(h.p.stealth, 'เหลือแค่เงา: ฆ่าแล้วล่องหน'); step(h.W, 1.4); ok(h.p.stealth, 'ยังล่องหนอยู่'); step(h.W, 0.3); ok(!h.p.stealth, 'เหลือแค่เงา: 1.5 วิ แล้วกลับมา');
    const hide = gem => { const k = node('เหลือแค่เงา'), f = x => once(null, [k], gem, x, { gems: ['ฟันจันทร์เสี้ยว', g, 'ท่าสวนกลับ'] }); return f(h => kill(h, g)) / f(null); }; near(hide(g), 1.25, 0.001, 'เหลือแค่เงา: สกิลลอบสังหารแรงขึ้นระหว่างล่องหน'); near(hide('ท่าสวนกลับ'), 1, 0.001, 'เหลือแค่เงา: สกิลอื่นเท่าเดิม'); }
  // clones
  { const g = G_('แยกเงาร่าง'), c = (nodes, secs) => { const h = hero('army', nodes); for (let i = 0; i < 3; i++) dummy(h.W, 160 + i * 80); G.spawnClones(h.W, h.p, g); const n = G.cloneCount(h.W), hp = h.W.allies[0].maxHp / h.p.maxHp, each = h.W.allies[0].dps; step(h.W, secs || 0.1); return { h, n, hp, each, left: G.cloneCount(h.W) }; }, a = c([]);
    const b = c([node('ร่างที่สี่')]); ok(a.n === 3 && b.n === 4, 'ร่างที่สี่: 4 ตัว'); near(b.each * b.h.p.num.K0 / a.each / a.h.p.num.K0, 1.12, 0.01, 'ร่างที่สี่: แต่ละตัวแรงขึ้น');
    const l = c([node('อยู่ต่ออีกนิด')], 10); ok(l.left === 3 && c([], 10).left === 0, 'อยู่ต่ออีกนิด: ยังอยู่หลัง 10 วิ'); near(l.hp / a.hp, 1.5, 0.001, 'อยู่ต่ออีกนิด: HP'); near(l.each / a.each, 1.12, 0.1, 'อยู่ต่ออีกนิด: แต่ละตัวแรงขึ้นและอยู่นานกว่า');
    const w = c([node('ใครตัวจริง')], 0.5); ok(w.n === 5, 'ใครตัวจริง: 5 ตัว'); near(dmg('army', [node('ใครตัวจริง')], 'พายุคมเงา', { gems: ['พายุคมเงา', 'แยกเงาร่าง', 'ปาดคอเงา'] }) / dmg('army', [], 'พายุคมเงา', { gems: ['พายุคมเงา', 'แยกเงาร่าง', 'ปาดคอเงา'] }), 0.9, 0.001, 'ใครตัวจริง: ตัวจริงเบาลง');
    const { W, p } = w.h, q = W.allies.filter(x => !x.dead).sort((x, y) => G.dd(x.x, x.z, p.x, p.z) - G.dd(y.x, y.z, p.x, p.z))[0], at = [q.x, q.z, p.x, p.z]; p.dodgeCd = 0; G.updatePlayer(W, 1 / 600, { mx: 1, mz: 0, dodge: true, skill: -1 }); ok(Math.hypot(p.x - at[0], p.z - at[1]) < 12 && Math.hypot(q.x - at[2], q.z - at[3]) < 12, 'ใครตัวจริง: กดหลบแล้วสลับที่กับร่างที่ใกล้ที่สุด'); }
  // elements
  { const rx = (nodes, ds) => { const h = hero('elem', nodes), es = (ds || [200]).map(d => dummy(h.W, d)); h.W.rng = () => 0.5; G.markEl(h.W, es[0], 'น้ำ'); const left = es[0].el['น้ำ'], D = h.p.dps, was = es.map(e => e.hp); G.markEl(h.W, es[0], 'ลม'); return { left, cd: es[0].rxCd, k: (was[0] - es[0].hp) / D / h.p.K, n: es.filter(e => e.hp < 1e15 - 1).length, held: es.filter(e => e.st.freeze > 0).length }; }, a = rx([]);
    near(rx([small('ดาเมจปฏิกิริยาธาตุ +12%')]).k / a.k, 1.12, 0.001, 'ดาเมจปฏิกิริยาธาตุ +12%'); near(rx([node('ธาตุติดมือ')]).left, 6, 0.01, 'ธาตุติดมือ: ธาตุติด 6 วิ'); near(rx([node('ธาตุติดมือ')]).k / a.k, 1.2, 0.001, 'ธาตุติดมือ: ปฏิกิริยาแรงขึ้น'); near(rx([node('ฟ้าดินไม่พัก')]).k / a.k, 1.7, 0.001, 'ฟ้าดินไม่พัก: ปฏิกิริยาแรงขึ้น'); near(rx([node('ฟ้าดินไม่พัก')]).cd, 1, 0.01, 'ฟ้าดินไม่พัก: พัก 1 วิ'); near(a.left, 4, 0.01, 'ไม่มีโหนด: ธาตุติด 4 วิ'); near(a.cd, 2, 0.01, 'ไม่มีโหนด: พัก 2 วิ');
    const sp = rx([node('ลามไปข้างบ้าน')], [200, 260, 320]); ok(rx([], [200, 260, 320]).n === 1 && sp.n === 2 && sp.held === 2, 'ลามไปข้างบ้าน: น้ำแข็งโดน 2 ตัว'); near(dmg('elem', [node('ฟ้าดินไม่พัก')], 'กระสุนวารี') / dmg('elem', [], 'กระสุนวารี'), 0.85, 0.001, 'ฟ้าดินไม่พัก: ดาเมจตรงของสกิลธาตุ'); }
  // both kinds of skill, and one bar for both
  { const g = 'พายุคมเงา', s = 'ท่าสวนกลับ', o = { gems: ['ฟันจันทร์เสี้ยว', g, s] }, use = (id, gem, before) => once(null, [id], gem, h => { if (before) G.useGem(h.W, h.p, G_(before), h.W.ents[0], 1, false); }, o);
    near(use(node('ดาบก่อนคาถา'), g, s) / use(node('ดาบก่อนคาถา'), g), 1.2, 0.001, 'ดาบก่อนคาถา'); near(use(node('คาถาก่อนดาบ'), s, g) / use(node('คาถาก่อนดาบ'), s), 1.2, 0.001, 'คาถาก่อนดาบ'); near(use(node('ดาบก่อนคาถา'), g, g) / use(node('ดาบก่อนคาถา'), g), 1, 0.001, 'ดาบก่อนคาถา: ตามหลังสกิลนินจาไม่ได้โบนัส');
    const h = hero(null, [node('ถังเดียวพอ')], o), a = hero(null, [], o), P = h.p.num.pools, bars = G.energyBars(h.p); ok(bars.length === 1 && Math.abs(bars[0].max - 160) < 0.01, 'ถังเดียวพอ: โชว์แถบเดียว จุ 160%');
    for (const [n, pool] of [[g, 'chakra'], [s, 'sp']]) { const c = G.costOf(h.p, G_(n)), v = h.p.sp; near(c, G.costOf(a.p, G_(n)) / a.p.num.pools[pool].max * 100, 0.01, 'ถังเดียวพอ: ราคา ' + n + ' เป็น % ของถังเดิม'); G.payFor(h.W, h.p, G_(n)); near(v - h.p.sp, c, 0.01, 'ถังเดียวพอ: ' + n + ' จ่ายจากถังรวม'); }
    h.p.sp = 10; step(h.W, 1); near(h.p.sp, 10 + P.sp.regen, 0.3, 'ถังเดียวพอ: ฟื้นเอง'); const v = h.p.sp; G.gainChakra(h.p, 5); ok(h.p.sp > v, 'ถังเดียวพอ: ตีโดนเติมถังรวม'); ok(h.p.num.kit['ฟันจันทร์เสี้ยว'].cost === 0 && a.p.num.kit['ฟันจันทร์เสี้ยว'].cost > 0, 'ถังเดียวพอ: สกิลหลักใช้ฟรี'); near(use(node('ถังเดียวพอ'), g, s) / use(node('ถังเดียวพอ'), g), 1.12, 0.001, 'ถังเดียวพอ: สลับสกิลแล้วแรงขึ้น'); }
  // nothing in the new part of the tree is only words
  const miss = NEW.filter(q => !q.mods.length || q.mods.some(m => !seen.has(m[0] + (/^(inc|more|slower)$/.test(m[0]) ? ' ' + m[1] : m[0] === 'chakra_kill' && m.length > 2 ? ' own' : m[0] === 'weave' ? ' ' + m[1] : '')))); ok(!miss.length, 'โหนดที่ยังไม่มีข้อตรวจผลจริง: ' + miss.map(q => q.name).join(' '));
  // the sheet knows each of them too: a number of the fight or of staying alive moves for at least one kit
  for (const q of NEW) { let moved = false; for (const k of N.kits) { const e = nodes => { const h = hero(k.key, nodes), r = h.p.st.rep.r, d = h.p.st.def; return [r.st_b, r.pk_b, d.max_hp, d.held, d.held_boss, d.aggro, h.p.num.max, h.p.num.regen].join(); }; if (e([]) !== e([q.id])) { moved = true; break; } } ok(moved, q.name + ': แผ่นบิ้วไม่ขยับในชุดไหนเลย'); }
  // the start of another sin: never picked, never walked through; an old save that has one keeps every point
  for (const s of G.D.sins) { const me = G.E.startNode(s.name); for (const t of T) if (t.kind === 'start' && t.id !== me) ok(G.E.pathTo(t.id, new Set([me])) === null, s.name + ': เดินไป' + t.name + 'ได้'); for (const t of NEW) { const way = G.E.pathTo(t.id, new Set([me])); ok(way && way.every(id => G.E.NODE.get(id).kind !== 'start'), s.name + ': ทางไป ' + t.name); } }
  { const a = G.E.startNode('โลภ'), b = G.E.startNode('ริษยา'), old = [b]; let have = new Set([a]); const ADJ = G.E.ADJ, way = (() => { const prev = new Map([[a, null]]), q = [a]; for (const u of q) for (const v of ADJ.get(u)) if (!prev.has(v) && v < 707) { prev.set(v, u); q.push(v); } const w = []; for (let x = b; x !== a; x = prev.get(x)) w.push(x); return w.reverse(); })(); void old; void have;
    const h = hero('bolt', way, { sin: 'โลภ' }); ok(h.p.st.cfg.nodes.length === way.length && G.E.connectedFrom(a, way).size === way.length + 1, 'เซฟเก่าที่เคยเดินผ่านจุดเริ่มบาปอื่น: แต้มอยู่ครบ'); }
}

part('สกิลทุกเจมใช้แล้วเกิดผลจริง');
let used = 0;
for (const g of G.D.gems) {
  try {
    const main = ['spam', 'channel'].includes(g.role), { W, p } = world(null, { sin: 'ริษยา', L: 99, gems: main ? [g.name] : ['ฟันจันทร์เสี้ยว', g.name] });
    for (let i = 0; i < 6; i++) dummy(W, 90 + (i % 3) * 50, -60 + i * 22);
    if (G.NO_USE.has(g.name) || (g.s.sp || []).includes('needs_minion')) continue; used++;
    if (g.name === 'จุดระเบิดกับดัก') { const t = G_('กับดักระเบิด'); globalThis.AldriaMinions.game.place(G, W, p, t, W.ents[0], 1000); }      // it needs a trap lying in wait
    if (main || g.role === 'aura') { p.atkT = 0; for (let i = 0; i < 180; i++) { G.tickFight(1 / 60); W.nums.length = 0; } if (main) ok((W.dmgBy || {})[g.name] > 0, g.name + ': สกิลหลักไม่ทำดาเมจ'); continue; }
    p.hp = p.maxHp * 0.4; p.sp = p.num.pools.sp.usable * 0.4 + G.costOf(p, g); p.ch = 20 + G.costOf(p, g); p.cds[g.name] = 0; const x0 = p.x, h0 = p.hp, c0 = p.ch, s0 = p.sp; ok(G.cast(W, p, g, G.nearestEnemy(W, p.x, p.z, 1e9), true), g.name + ': ใช้ไม่ได้'); step(W, g.s.clones || g.role === 'summon' ? 2 : g.dot || g.role === 'dot' ? 1.4 : 0.7);           // a burning field bites for the first time after a second
    const eff = W.dealt > 0 || p.buffs.length || p.shields.length || p.hp > h0 + p.maxHp * 0.05 || p.ch > c0 || p.sp > s0 || W.zones.length || Math.abs(p.x - x0) > 60 || W.ents.some(e => e.curses || Object.values(e.st).some(v => v > 0));
    ok(eff, g.name + ': ใช้แล้วไม่มีผล'); if (g.damage || g.dot) ok((W.dmgBy || {})[g.name] > 0, g.name + ': ไม่ทำดาเมจ');
    if (g.role === 'move') ok(Math.abs(p.x - x0) > 40, g.name + ': ตัวไม่ขยับ');
  } catch (e) { ok(false, g.name + ': ' + e.message); }
}

part('ชุดนินจากับอาวุธเริ่มต้นทุกแบบ');
for (const s of G.D.presets) for (const k of N.kits) for (const L of [1, 30]) {
  const pl = G.blankHero(s.sin, s.title), id = s.title + ' + ' + k.name + ' Lv ' + L; pl.level = L; G.starterGear(pl, s.weapon); G.autoBuild(pl); const fit = G.kitWeapons(k, pl).includes(s.weapon), got = G.setKit(pl, k.key);
  ok(fit ? !got.gift && !got.swapped && G.weaponOf(pl) === s.weapon : !!got.gift && got.gift.lv === L && G.kitWeapons(k, pl).includes(G.weaponOf(pl)), id + ': อาวุธ ' + G.weaponOf(pl));
  const st = G.statsOf(pl), W = G.simWorld(pl, { seed: 5, stats: st }); dummy(W, 90, 0, { kind: 'elite' }); W.player.auto = false; for (let i = 0; i < 180; i++) { G.tickFight(1 / 60); W.nums.length = 0; }
  ok(st.main === pl.gems[0] && (W.dmgBy || {})[st.main] > 0, id + ': สกิลหลักทำดาเมจ ' + ((W.dmgBy || {})[st.main] || 0));
}

part('ชุดนินจาทุกบาปทุกช่วงเลเวล และดาเมจจริงตรงกับแผ่นบิ้ว');
for (const k of N.kits) for (const s of G.D.sins) for (const L of [1, 15, 43, 99]) { const pl = G.simHero(s.name, L, k.key, 1), st = G.statsOf(pl); ok(st.dps > 0 && st.maxHp > 0, k.name + ' ' + s.name + ' Lv ' + L); }
const ratios = [];             // against an elite (the auto-player saves its ultimate for those) and the sheet with its energy limits
for (const s of G.D.sins) for (const L of [14, 45, 84]) { const pl = G.simHero(s.name, L, null, 11), st = G.statsOf(pl), W = G.simWorld(pl, { seed: 100, stats: st }), r = st.rep.r; dummy(W, 100, 0, { heavy: true, z: W.player.z, kind: 'elite' }); G.simRun(W, 60); const v = W.dealt / 60 / (st.dps * r.st_b / r.st_u); ratios.push(v); ok(v > 0.8 && v < 1.25, 'แนะนำ ' + s.name + ' Lv ' + L + ': สู้จริงได้ ' + v.toFixed(2) + ' เท่าของแผ่น'); }

console.log(`\n${n} ข้อ ผ่าน ${n - bad} ไม่ผ่าน ${bad} · สกิลที่ใช้จริง ${used} เจม · สู้จริงเทียบแผ่น ${Math.min(...ratios).toFixed(2)}–${Math.max(...ratios).toFixed(2)} เท่า`);
if (bad) process.exit(1);
