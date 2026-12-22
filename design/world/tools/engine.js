// engine.js — เกมจริงบนแมพโลกเปิด รันใน node: โค้ดสู้ของ game/src ทั้งชุด + มอน 75 ตัวใน roster + ค่าพลังจาก design/world
// ภูมิประเทศใช้แมพของโซนตัวอย่าง z01 (โซนเดียวที่อยู่ใน world-base ตอนนี้) แล้วเปลี่ยนมอนเป็นของโซนที่วัด จำนวนและเวลาเกิดใหม่ตาม rules.spawn
'use strict';
const L = require('./lib.js'), path = require('path'), { ROOT, R } = L, WD = require('../world.js');
module.exports = data => {
  require(path.join(ROOT, 'design/planner/data.js')); const itemData = require(path.join(ROOT, 'game/items/data.js')); WD.addPowers(data, globalThis.ALDRIA_DATA, itemData);
  const G = require(path.join(ROOT, 'game/tools/headless.js')), A = require(path.join(ROOT, 'game/maps/src')), W = require(path.join(ROOT, 'game/world/src/build.js'));
  for (const f of ['map_f1', 'map_f2']) require(path.join(ROOT, 'game/world/zones/z01_meadow', f + '.js'));
  const wd = WD.create(data, G.sys), nop = () => {}, ANIM = { info: n => ({ dur: n === 'attack3' ? 0.9 : 0.6, hits: [n === 'attack3' ? 0.42 : 0.29] }), play: nop, playFit: nop, locomote: nop, update: nop, dodge: nop, anim: 'idle' };
  G.floatText = nop; if (G.fx) { const fx = G.fx; G.fx = (w, f) => (f.life ? f : fx(w, f)); } G.log = nop; G.gemVfx = nop;

  // มอนโลกเปิดเข้าเกมทางเดียวกับมอนเดิม: spawnMon รับ mon แล้วใส่ค่าพลังของเราทับ
  const REC = new Map(data.monsters.map(m => [m.name, { name: m.name, dungeon: 'zone' + m.zone, kind: m.kind, role: m.role, element: m.element, melee: m.melee, speed: m.speed, interval: m.interval, pack: L.MON.roles[m.role].pack, note: '', status: null, skills: m.skills.map(k => Object.assign({}, L.MON.skills[k])) }]));
  for (const m of REC.values()) G.MON.monsters.push(m);              // ให้ท่าเรียกลูกฝูงหามอนของโซนเจอ
  const spawn0 = G.spawnMon; let tune = null;
  G.spawnMon = (w, name, lv, o) => {
    const rec = REC.get(name); if (!rec) return spawn0(w, name, lv, o); o = Object.assign({}, o, { mon: rec }); const L1 = o.m ? o.m.level : lv, q = wd.mon(name, L1), e = spawn0(w, name, L1, o), k = tune || {};
    e.hp = e.maxHp = q.hp * (k.hp || 1) * (o.hpMult || 1); e.hit = q.hit * (k.dmg || 1) * (o.dmgMult || 1); e.xp = 0; e.world = true; e.monLv = L1; if (o.minion) { e.hp = e.maxHp *= 0.6; } return e;
  };
  G.rollLoot = (w, e) => { if (e.world && w.ledger) w.ledger.kill(e); };
  const use0 = G.useGem; G.useGem = (w, p, g, t, dmg, main) => { if (w.duel && t && !t.dead) { w.duel.hits++; if (!w.duel.t0) w.duel.t0 = w.t; } return use0(w, p, g, t, dmg, main); };
  const hurt0 = G.hurtPlayer; G.hurtPlayer = (w, dmg, o) => { const p = w.player, a = p ? p.hp : 0, r = hurt0(w, dmg, o); if (p && w.ledger) { const lost = Math.max(0, a - p.hp) / p.maxHp; w.ledger.lost += lost; if (lost > w.ledger.blow) w.ledger.blow = lost; } return r; };

  const HUMAN = { skill: 0.7, react: 0.3 };       // บอตเห็นวงเตือน 7 ใน 10 ครั้ง และช้า 0.3 วิ แบบคนเล่น
  const runOf = pl => ({ pl, dungeon: 1, dif: { hp: 1, dmg: 1, elite_mods: 1 }, difIndex: 0, seed: 7, stats: G.statsOf(pl), anim: ANIM, floor: 1, hpCarry: 1, totals: {} });
  const HERO = { weapon: 'ดาบ' }, LOOT = 48;
  // ---------------- ตัวละคร
  function newHero(style, seed) { const p = G.D.presets.find(q => q.title === style); G.rng = G.makeRng(seed); const pl = G.blankHero(p.sin, p.title); G.starterGear(pl, G.weaponOf(pl)); G.autoBuild(pl); pl.lords = {}; return pl; }
  const setLevel = (pl, lv) => { pl.level = lv; pl.cleared = wd.unlocks(pl.lords, lv); G.sys.setPlayer(pl.inv, { lv }); G.autoBuild(pl); };
  // เก็บเฉพาะชิ้นที่ดีกว่าที่ใส่อยู่ ที่เหลือย่อย แล้วตีบวกของที่ใส่เท่าที่จ่ายไหว
  function takeLoot(pl, items) {
    const S = pl.inv, sys = G.sys; for (const it of items) { const x = sys.put(S, it), w = S.equip[x.slot]; const quick = !w || x.lv * (1 + 0.12 * x.rar) > w.lv * (1 + 0.12 * w.rar) * 0.86, mine = x.slot !== sys.SLOT.w || x.type === G.weaponOf(pl); if (quick && mine) { const c = G.compareItem(pl, x); if (c.ok && c.score > 0.004) sys.equip(S, x.id); } }
    const rest = S.bag.filter(x => !x.lock).map(x => x.id); if (rest.length) sys.salvage(S, rest);
  }
  function forge(pl, keep) { const S = pl.inv, sys = G.sys; for (let n = 0; n < 12; n++) { let did = false; for (const s of sys.SLOTS) { const it = S.equip[s]; if (!it || it.plus >= (s === sys.SLOT.w ? 5 : 3) || it.plus >= sys.C.MAX_PLUS[it.rar]) continue; const c = sys.costs.upgrade(it); if (sys.missing(S, c).length || S.gold - (c.gold || 0) < keep) continue; const r = sys.upgrade(S, it.id, it.aff.length ? 0 : undefined); if (r.ok) did = true; } if (!did) break; } }
  // ผู้เล่นทั่วไปของเลเวลหนึ่ง: ใส่ของที่ทุ่งดรอปให้ใน 6 เลเวลหลังสุด (ใช้ตอนวัดค่า)
  function fieldHero(style, lv, seed) {
    const pl = newHero(style, seed || 11); for (const m of data.monsters) if (m.kind === 'miniboss' && m.lv[1] < lv) pl.lords[m.name] = 1; const r = WD.seeded(style + lv), from = Math.max(1, lv - 6); G.sys.setPlayer(pl.inv, { lv }); pl.level = lv; setLevel(pl, lv);
    if (lv > 5) { const t = G.weaponOf(pl), line = G.sys.D.armourLine[t]; takeLoot(pl, G.sys.SLOTS.filter(s => s !== G.sys.SLOT.s || G.sys.usesShield(t)).map(s => wd.roll(r, L.zoneOf(lv - 4).n, 'normal', lv - 4, { weapon: t }, s)).map(it => Object.assign(it, it.slot === G.sys.SLOT.w ? { type: t } : it.type ? { type: line } : {}))); }      // ซื้อครบช่องจากร้านในเมืองก่อนออกทุ่ง
    if (lv > 1) for (let i = 0; i < LOOT; i++) { const q = Math.round(from + (lv - from) * i / LOOT); takeLoot(pl, [wd.roll(r, L.zoneOf(q).n, i % 3 ? 'elite' : 'normal', q, { weapon: G.weaponOf(pl), killed: pl.lords })]); }
    const last = data.uniques.filter(u => u.lv < lv && u.lv > lv - 16 && (u.slot !== 'อาวุธ' || u.type === G.weaponOf(pl))).pop(); if (last) takeLoot(pl, [wd.unique(last.name)]);
    pl.inv.gold += 1e9; for (const k in pl.inv.mats) pl.inv.mats[k] += k === 'crystal' || k === 'core' ? 0 : 400; if (lv > 3) forge(pl, 1e9 - 150 * lv * 10); pl.inv.gold = 0; setLevel(pl, lv); return pl;
  }

  // ---------------- แมพ
  const MAPS = {};
  function fieldMap(id) {
    if (MAPS[id]) return MAPS[id]; const I = L.W.MAPS[id], z = data.zones.find(q => q.zone === I.zone), f = id.slice(4), [o, fn] = W.plans['z01_' + f], M = new W.WorldMap('z01_' + f, o); const sp = M.spawn.bind(M); M.spawn = () => M; M.boss = () => M; fn(M);
    const here = data.monsters.filter(m => m.zone === I.zone && m.at.includes(id)), N = here.filter(m => m.kind === 'normal').map(m => m.name), E = here.filter(m => m.kind === 'elite').map(m => m.name); sp({ box: [12, 12, 158, 130] }, N, { count: R.spawn.normal }); sp({ box: [12, 12, 158, 130] }, E, { count: R.spawn.elite, pack: 1 });
    const map = M.done(); map.dungeon = 'zone' + I.zone; void z; const rng = L.W && WD.seeded(id); map.monsters.forEach(m => { const q = wd.mob(m.name).lv, lo = Math.max(q[0], I.lv[0]), hi = Math.max(lo, Math.min(q[1], I.lv[1])); m.level = lo + Math.floor(rng() * (hi - lo + 1)); m.home = [m.x, m.y]; }); map.made = map.monsters.length; return MAPS[id] = map;
  }
  function openMap(pl, id, seed) {
    const map = fieldMap(id); map.monsters.length = map.made; for (const m of map.monsters) { m.dead = false; m.left = null; m.e = null; m.view = null; m.x = m.home[0]; m.y = m.home[1]; } for (const g of map.groups) g.dead = false;
    const w = G.newWorld({ map, dungeon: map.dungeon, seed, floor: 1, kind: 'field' }), run = runOf(pl); w.run = run; w.pl = pl; w.dif = run.dif; w.look = []; w.fog = { update: () => false, sees: () => true, open: nop, last: -1 }; w.exit = null; w.asleep = map.groups.map(g => ({ g, on: false, home: [g.x, g.y] })); w.total = map.monsters.length; w.spots = null; w.cages = []; w.monLevel = pl.level;
    G.pl = pl; G.run = run; G.W = w; G.makePlayer(w, pl, run.stats, ANIM); w.field = A.distField(map, w.player.x, w.player.z, { max: 1700 }); return w;
  }
  const revive = w => { for (const q of w.asleep) { if (!q.g.dead) continue; if (!q.until) { q.until = w.t + (q.g.kind === 'elite' ? R.spawn.elite_respawn : R.spawn.respawn); continue; } if (w.t < q.until || G.dd(q.home[0], q.home[1], w.player.x, w.player.z) < 1000) continue; q.until = 0; q.on = false; q.g.dead = false; w.cleared--; q.g.x = q.home[0]; q.g.y = q.home[1]; const c = A.toGrid(q.g.x, q.g.y); q.g.u = c.u; q.g.v = c.v; for (let i = q.g.first; i < q.g.first + q.g.count; i++) { const m = w.map.monsters[i]; m.dead = false; m.left = null; m.x = m.home[0]; m.y = m.home[1]; } } };
  // เล่นทุ่งต่อไป secs วินาที เก็บผลลง ledger   ตายแล้วเสียเวลาเดินกลับจากเมือง 45 วิ
  const ledger = () => ({ kills: 0, elites: 0, xp: 0, gold: 0, lost: 0, blow: 0, deaths: 0, items: [], parts: 0, t: 0, by: {} });
  function play(w, secs, o) {
    o = o || {}; const p = w.player, pl = w.pl, led = w.ledger = ledger(), r = w.lootRng || (w.lootRng = WD.seeded('loot' + (o.seed || 1))); HERO.weapon = G.weaponOf(pl); HERO.killed = pl.lords;
    led.kill = e => { const m = wd.mob(e.look) || wd.mob(e.name); if (!m || e.minion) return; led.kills++; if (m.kind === 'elite') led.elites++; led.xp += wd.xp(m, e.monLv, pl.level); const d = wd.drop(r, m, e.monLv, HERO); led.gold += d.gold; led.items.push(...d.items); led.parts += Object.keys(d.parts).length; };
    G.W = w; G.pl = pl; G.run = w.run; G.botOn = true; G.botSkill = HUMAN.skill; G.botReact = HUMAN.react; const n = Math.round(secs * 60);
    for (let i = 0; i < n; i++) { G._readInput(); G.tickFight(1 / 60); w.nums.length = 0; w.loot.length = 0; if (i % 60 === 0) revive(w);
      if (p.dead) { led.deaths++; for (const [k] of Object.entries(w.hurtBy || {}).sort((a, b) => b[1] - a[1]).slice(0, 1)) led.by[k] = (led.by[k] || 0) + 1; led.dead = true; led.t = (i + 1) / 60; break; } }
    G.botOn = false; if (!led.dead) led.t = secs; return led;
  }

  // ---------------- สู้ตัวต่อตัวกลางทุ่งโล่ง: นับที นับเวลา นับ HP ที่เสีย
  function duel(pl, name, lv, o) {
    o = o || {}; let w; const lord = wd.mob(name).kind === 'miniboss';
    // เจ้าถิ่นสู้บนลานของมันในแมพจริง ผู้เล่นถอยไปพักหรืออ้อมหลบได้ ตัวอื่นสู้กลางที่โล่ง
    if (lord) { w = openMap(pl, 'z' + String(wd.mob(name).zone).padStart(2, '0') + '_f2', o.seed || 5); w.asleep = []; const q = w.map.at(30, 112); w.player.x = q.x + 330; w.player.z = q.y; w.field = A.distField(w.map, w.player.x, w.player.z, { max: 1700 }); w.lair = q; }
    else { const run = runOf(pl); w = G.newWorld({ dungeon: 1, floor: 0, kind: 'sim', length: 2400, seed: o.seed || 5 }); w.run = run; w.pl = pl; w.dif = run.dif; w.monLevel = lv; G.pl = pl; G.run = run; G.W = w; G.makePlayer(w, pl, run.stats, ANIM); w.player.x = 900; }
    const p = w.player; w.ledger = ledger(); w.ledger.kill = nop; w.duel = { hits: 0, t0: 0 };
    G.botOn = true; G.botSkill = o.skill == null ? HUMAN.skill : o.skill; G.botReact = HUMAN.react; const out = [], reps = o.reps || 1; for (let i = 0; i < 240; i++) { G._readInput(); G.tickFight(1 / 60); }
    for (let k = 0; k < reps; k++) {
      const start = w.t; if (o.full) p.hp = p.maxHp; for (const q of w.ents) if (q.team === 'm') q.dead = true; w.ents = w.ents.filter(q => q.team !== 'm'); tune = { hp: o.hp || 1, dmg: o.dmg || 1 }; const a = w.rng() * 6.283, at = lord ? { x: w.lair.x, z: w.lair.y } : { x: G.clamp(p.x + Math.cos(a) * 330, 60, 2340), z: G.clamp(p.z + Math.sin(a) * 200, 20, 270) }; if (lord && k) { p.x = w.lair.x + 330; p.z = w.lair.y; } const e = G.spawnMon(w, name, lv, Object.assign(at, { kind: wd.mob(name).kind })); if (lord) w.boss = e; e.target = true; w.duel = { hits: 0, t0: 0 }; w.ledger.lost = 0; w.ledger.blow = 0; const cap = o.cap || 60; e.atkT = Math.min(e.atkT, 1);
      for (let i = 0; !e.dead && !p.dead && w.t - start < cap && i < cap * 90; i++) { G._readInput(); G.tickFight(1 / 60); w.nums.length = 0; w.loot.length = 0; }
      tune = null; out.push({ hits: w.duel.hits, secs: w.t - (w.duel.t0 || start), lost: w.ledger.lost, blow: w.ledger.blow, dead: p.dead, left: Math.max(0, e.hp / e.maxHp) }); if (p.dead) { if (!o.full) break; p.dead = false; w.over = null; p.hp = p.maxHp; p.stun = 0; }
    }
    G.botOn = false; return out;
  }
  return { G, wd, A, STYLES: G.D.presets.map(p => p.title), newHero, setLevel, takeLoot, forge, fieldHero, openMap, play, duel, HUMAN };
};
