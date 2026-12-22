#!/usr/bin/env node
// make_loadouts.js — recommended skill gems and runes for a one-handed melee player (sword + shield) of every sin
// at the levels where something new opens, chosen greedily with the planner engine (same numbers as the game).
// Writes game/src/05_loadouts.js. usage: node game/tools/make_loadouts.js
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..');
global.window = global;
require(path.join(ROOT, 'design/planner/data.js'));
const E = require(path.join(ROOT, 'design/planner/engine.js')).create(global.ALDRIA_DATA);
const D = E.D;
const WEAPON = 'ดาบ';

const LEVELS = [1, 5, 10, 15, 20, 25, 28, 32, 38, 43, 50, 57, 64, 71, 78, 85, 92, 99];
const roleOk = new Set(['spam', 'burst', 'dot', 'aura', 'buff', 'curse', 'channel', 'summon', 'shield', 'heal', 'control', 'trap']);

function presetFor(sin) {
  const own = D.presets.filter(p => p.sin === sin);
  return own.find(p => E.groupOf(p.weapon) === 'ประชิดมือเดียว') || own[0];
}

function baseCfg(sin, L) {
  const p = presetFor(sin);
  const st = E.presetAt(p, L);
  return { sin, weapon: WEAPON, level: L, gems: [], runes: {}, nodes: st.nodes, asc: st.asc, notables: st.notables,
           items: E.cfgFromState(Object.assign({}, st, { sin, weapon: WEAPON, gems: [], runes: {} }), L).items, preset: p.title };
}

function score(cfg) {
  const r = E.evaluate(cfg);
  if (!r) return 0;
  return Math.sqrt(Math.max(1e-9, r.st_b) * Math.max(1e-9, r.pk_b)) * (1 - 0.5 * r.starve);
}

function bestLoadout(sin, L) {
  const cfg = baseCfg(sin, L);
  cfg.items.shield = true;
  const nSlots = E.slotsAt(L), sockets = E.socketsAt(L), ti = E.tierAt(L);
  const pool = D.gems.filter(g => E.gemFitsWeapon(g, WEAPON, true) && g.lvl <= L && roleOk.has(g.role));
  // main skill: a melee or any-weapon skill the hero swings (the rig has sword moves only)
  const mains = pool.filter(g => g.role === 'spam' && (g.req === 'melee' || g.req === 'phys' || g.req === 'any' || g.req === 'shield'));
  let best = null;
  for (const g of mains) {
    const c = Object.assign({}, cfg, { gems: [g.name], runes: {} });
    const s = score(c);
    if (!best || s > best[1]) best = [g.name, s];
  }
  const gems = [best[0]];
  while (gems.length < nSlots) {
    let pick = null;
    for (const g of pool) {
      if (gems.includes(g.name) || g.role === 'spam') continue;
      const c = Object.assign({}, cfg, { gems: gems.concat([g.name]), runes: {} });
      const s = score(c);
      if (!pick || s > pick[1]) pick = [g.name, s];
    }
    if (!pick) break;
    gems.push(pick[0]);
  }
  // runes: greedy per socket over the runes that fit each gem
  const runes = {};
  for (const g of gems) runes[g] = [];
  for (let k = 0; k < sockets; k++) {
    for (const g of gems) {
      let pick = null;
      for (const r of E.runesFor(g)) {
        if (runes[g].some(([n]) => n === r.name)) continue;
        if (r.kind === E.C.CLEAR && runes[g].some(([n]) => E.RUNE.get(n).kind === E.C.CLEAR)) continue;
        const trial = Object.assign({}, runes, { [g]: runes[g].concat([[r.name, ti]]) });
        const s = score(Object.assign({}, cfg, { gems, runes: trial }));
        if (!pick || s > pick[1]) pick = [r.name, s];
      }
      if (pick) runes[g].push([pick[0], ti]);
    }
  }
  const final = Object.assign({}, cfg, { gems, runes });
  const rep = E.report(final);
  return { L, gems, runes: Object.fromEntries(Object.entries(runes).map(([g, rs]) => [g, rs.map(r => r[0])])),
           preset: cfg.preset, dps_st: +rep.dps_st.toFixed(1), dps_pk: +rep.dps_pk.toFixed(1), hp: Math.round(rep.fdef.max_hp),
           score: rep.cmp ? +rep.cmp.score.toFixed(3) : null };
}

// ---------------------------------------------------------------- the two styles of each sin (planner sample builds)
// What a new hero of that style uses level by level. Most gems of the samples open at 28 or later, so each style owns
// one of them from the first minute (GIFT; the two summoners own more; level does not count) and fills up with the simple gems named here;
// the sample's other gems take over as they open. Ninja gems stay out: they have kits and an energy of their own.
const STYLE = {
  'อัศวินแสง ดาบมือเดียว': ['ดาบแสงพิพากษา', 'ฟันจันทร์เสี้ยว', 'ท่าสวนกลับ', 'โล่แสงศักดิ์สิทธิ์', 'ระเบิดเพลิงรอบกาย'],
  'นักบวชเวทแสง': ['ลานแสงเยียวยา', 'แสงศักดิ์สิทธิ์', 'หอกน้ำแข็ง', 'พุ่งใบไม้', 'วงน้ำแข็ง'],
  'สองมือ จันทร์เลือด': ['ดาบพายุหมุน', 'ฟาดเต็มแรง', 'ระเบิดเพลิงรอบกาย', 'ท่าสวนกลับ', 'พายุคมเงา'],
  'หอกมังกร': ['มังกรทะยาน', 'แทงสามจังหวะ', 'ระเบิดเพลิงรอบกาย', 'ฟันจันทร์เสี้ยว', 'พายุคมเงา'],
  'ถือคู่ พิษ': ['มีดพิษกระจาย', 'ฟันพิษ', 'ม่านควันพิษ', 'แทงข้างหลัง', 'ท่าสวนกลับ'],
  'ปืนพกคู่': ['ระเบิดดินปืน', 'ยิงคู่', 'ยิงกระจาย', 'ม่านควันพิษ', 'ธนูดาราพิฆาต'],
  'ธนูพราน': ['พายุศร', 'ยิงคู่', 'ห่าฝนธนู', 'ม่านควันพิษ', 'ธนูกระแทก'],
  'เวทน้ำแข็ง': ['พายุหิมะ', 'หอกน้ำแข็ง', 'วงน้ำแข็ง', 'พุ่งใบไม้', 'พรศักดิ์สิทธิ์'],
  'ซามูไรเลือด': ['จันทร์สีเลือด', 'คลื่นดาบจันทร์', 'ฟันจันทร์เสี้ยว', 'ชักดาบแสงจันทร์', 'ดาบจันทร์เต็มดวง'],
  'นายพรานกับหมาป่า': ['เรียกหมาป่า', 'ธนูพายุทะลวง', 'ห่าฝนธนู', 'ม่านควันพิษ', 'ธนูกระแทก'],
  'เวทไฟ': ['วงแหวนเพลิง', 'ลูกไฟ', 'พุ่งใบไม้', 'พรศักดิ์สิทธิ์', 'กำแพงไฟ'],
  'ยมทูตเคียว': ['ประหารใต้จันทร์', 'ฟาดเต็มแรง', 'หมุนฟาดกระเด็น', 'ท่าสวนกลับ', 'พายุคมเงา'],
  'ซัมมอนเวท': ['ไฟวิญญาณ', 'ภูตตะเกียง', 'เรียกวิญญาณ', 'ดาบเวทลอย', 'พุ่งใบไม้', 'พรศักดิ์สิทธิ์'],
  'นักเชิดหุ่น': ['สร้างหุ่นรบ', 'ระบำหุ่น', 'ระเบิดเพลิงรอบกาย', 'ม่านควันพิษ', 'กับดักเถาวัลย์'],
};
// a summoner is nothing without its summons: these two own more
const MORE = { 'ซัมมอนเวท': 4, 'นักเชิดหุ่น': 2 }, giftOf = t => STYLE[t].slice(0, MORE[t] || 1);
const roleOf = n => E.GEM.get(n).role, isMain = n => roleOf(n) === 'spam' || roleOf(n) === 'channel', AREA = /circle|cone|cleave|line|pierce|spread|barrage|chain/;
function styleLoadout(p, L) {
  const st = E.presetAt(p, L), weapon = p.weapon, shield = st.items.shield, mine = STYLE[p.title];
  const cfg = { sin: p.sin, weapon, level: L, gems: [], runes: {}, nodes: st.nodes, asc: st.asc, notables: st.notables, items: E.cfgFromState(Object.assign({}, st, { sin: p.sin, weapon, gems: [], runes: {} }), L).items, preset: p.title };
  const nSlots = E.slotsAt(L), sockets = E.socketsAt(L), ti = E.tierAt(L);
  for (const n of mine) if (!E.gemFitsWeapon(E.GEM.get(n), weapon, shield)) throw new Error(p.title + ': ' + n + ' ใช้กับ' + weapon + 'ไม่ได้');
  // the sample's gems that are open, then the simple ones; at most two main attacks (one target, a pack), one aura early
  const open = p.gems.filter(n => E.GEM.get(n).lvl <= L || giftOf(p.title).includes(n)), list = open.concat(mine.filter(n => !open.includes(n) && E.GEM.get(n).lvl <= L)), gems = [];
  const own = open.includes(p.gems[0]), mains = (own ? open : list).filter(isMain), one = own ? p.gems[0] : mains.find(n => !AREA.test(E.GEM.get(n).ctx.shape)) || mains[0], many = mains.find(n => n !== one && AREA.test(E.GEM.get(n).ctx.shape));
  gems.push(one); for (const n of list) { if (gems.length >= nSlots) break; if (gems.includes(n) || (isMain(n) && n !== many)) continue; gems.push(n); }
  const runes = {}; for (const g of gems) runes[g] = (p.gems.includes(g) ? p.runes[g] || [] : []).slice(0, sockets).map(n => [n, ti]);
  for (let k = 0; k < sockets; k++) for (const g of gems) {
    if (runes[g].length > k) continue; let pick = null;
    for (const r of E.runesFor(g)) {
      if (runes[g].some(([n]) => n === r.name) || (r.kind === E.C.CLEAR && runes[g].some(([n]) => E.RUNE.get(n).kind === E.C.CLEAR))) continue;
      const s = score(Object.assign({}, cfg, { gems, runes: Object.assign({}, runes, { [g]: runes[g].concat([[r.name, ti]]) }) })); if (!pick || s > pick[1]) pick = [r.name, s];
    }
    if (pick) runes[g].push([pick[0], ti]);
  }
  const rep = E.report(Object.assign({}, cfg, { gems, runes }));
  return { L, gems, runes: Object.fromEntries(Object.entries(runes).map(([g, rs]) => [g, rs.map(r => r[0])])), score: rep.cmp ? +rep.cmp.score.toFixed(3) : null };
}

const t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(0);
const file = path.join(ROOT, 'game/src/05_loadouts.js');
let out = {};
if (process.argv.includes('--styles')) { global.G = {}; require(file); out = global.G.LOADOUTS; }      // keep the sword list, make only the styles
else for (const s of D.sins) {
  out[s.name] = [];
  for (const L of LEVELS) {
    const r = bestLoadout(s.name, L);
    out[s.name].push(r);
    process.stderr.write(`${s.name} L${L} ${r.gems.join(',')} score ${r.score} (${secs()}s)\n`);
  }
}
const styles = {};
for (const p of D.presets) { styles[p.title] = []; for (const L of [1, 5, 10, 15, 20, 24, 28, 33, 38, 45, 57, 70, 85, 99]) styles[p.title].push(styleLoadout(p, L)); const q = styles[p.title]; process.stderr.write(`${p.title} | ${q.map(x => 'L' + x.L + ' ' + x.score).join(' ')}\n   ${[0, 3, 6, 9].map(i => q[i].gems.join(', ')).join('\n   ')}\n`); }
const js = '// 05_loadouts.js — GENERATED by game/tools/make_loadouts.js: recommended gems and runes level by level, for a sword and\n// shield of every sin (LOADOUTS) and for the two styles of each sin, the planner\'s sample builds (STYLES)\n' +
  "'use strict';\nwindow.G = window.G || {};\nG.LOADOUTS = " + JSON.stringify(out) + ';\nG.STYLES = ' + JSON.stringify(styles) + ';\n// the gems a style owns from level 1\nG.GIFT = ' + JSON.stringify(Object.fromEntries(Object.entries(STYLE).map(([k]) => [k, giftOf(k)]))) + ';\n';
fs.writeFileSync(file, js);
console.log('wrote game/src/05_loadouts.js', secs() + 's');
