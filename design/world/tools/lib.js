// lib.js — อ่านข้อมูลของ design/ กับ roster และสูตรที่ใช้ร่วมกันของเครื่องมือทุกตัวในโฟลเดอร์นี้
'use strict';
const path = require('path'), fs = require('fs'), ROOT = path.resolve(__dirname, '../../..'), R = require('../src/rules.js'), ZS = require('../src/zones.js'), UQ = require('../src/uniques.js');
const json = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const MON = json('design/monsters/monsters.json'), CFG = require(path.join(ROOT, 'game/items/config.js'));
globalThis.window = globalThis; globalThis.AldriaMobs = globalThis.AldriaMobs || {}; require(path.join(ROOT, 'game/world/src/atlas.js')); require(path.join(ROOT, 'game/world/src/mobs.js')); require(path.join(ROOT, 'game/world/mobs/roster.js'));
const W = globalThis.AldriaWorld, nn = n => 'z' + String(n).padStart(2, '0'), round = (x, d) => +x.toFixed(d == null ? 4 : d), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const roster = Object.entries(W.MOBS).flatMap(([z, L]) => L.map(m => Object.assign({}, m, { zone: +z, at: m.at.split(' ').map(k => nn(z) + '_' + k) })));
const TIER_AT = [1, 35, 70], tierAt = L => (L >= 70 ? 2 : L >= 35 ? 1 : 0), TIER = ['I', 'II', 'III'];
const SLOT = { w: 'อาวุธ', h: 'หมวก', t: 'เสื้อ', b: 'กางเกง (รวมรองเท้า)', a: 'เครื่องประดับ', s: 'มือรอง: โล่' };
// เส้นตรงบนสเกลล็อกระหว่างจุดวัด
const between = (xs, ys, x, log) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) { const k = (x - xs[i - 1]) / (xs[i] - xs[i - 1]), a = ys[i - 1], b = ys[i]; return log === false ? a + (b - a) * k : Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * k); } return ys[ys.length - 1]; };
const step = (list, L) => { let v = list[0][1]; for (const [from, x] of list) if (L >= from) v = x; return v; };
// ความหายากลากเส้นระหว่างช่วง
const mixAt = (list, L) => list[0][1].map((_, i) => round(between(list.map(q => q[0]), list.map(q => q[1][i]), L, false), 2));
const goldAt = L => between([1, 10, 30, 50, 70, 90, 99], [1.6, 2.6, 4.7, 7.3, 12.4, 17.1, 18.6], L, false);
const killXp = L => (3 + 0.9 * L) * 1.4;
const xpNeed = L => Math.round(killXp(L) * 1500 * 4 / 14 * Math.min(1.08, 0.3 + 0.1 * L));      // = G.xpNeed ใน game/src/10_rules.js (เทสต์ตรวจว่าตรงกัน)

// ค่าพลังมอนโลกเปิด 1 ตัวที่เลเวลหนึ่ง: สูตรเดิม (roles × levels) × field_scale
function stats(m, L, fs) {
  const base = MON.levels[L - 1], role = MON.roles[m.role], kr = R.kind_role, n = m.kind === 'normal', K = R.kinds[m.kind], i = L - 1;
  const hp = n ? base.hp.normal * role.hp : base.hp[m.kind] * (kr.hp[m.role] || 1), dmg = n ? role.dmg : K.dmg * (kr.dmg[m.role] || 1);
  return { hp: Math.max(1, Math.round(hp * fs.hp[m.kind][i] * (fs.role_hp[m.kind][m.role] || 1))), hit: round(base.damage_unit * dmg * fs.dmg[m.kind][i], 2) };
}
const pace = m => (m.kind === 'normal' ? { interval: MON.roles[m.role].interval, speed: MON.roles[m.role].speed } : { interval: round(R.kinds[m.kind].interval * (R.kind_role.slow[m.role] || 1), 2), speed: MON.roles[m.role].speed });
// ให้หน้าที่ต่างกันเล็กน้อยรอบเป้า โดยไม่แตะตัวคูณเดิมใน roles
function roleScale() {
  const T = R.target, o = { normal: {}, elite: {}, miniboss: {} }; for (const k in MON.roles) o.normal[k] = round(T.hits[k] / T.hits['ทั่วไป'] / MON.roles[k].hp);
  for (const k in MON.roles) { const b = R.kind_role.hp[k] || 1; o.elite[k] = round((T.elite_role[k] || 1) / b); o.miniboss[k] = round((T.lord_role[k] || 1) / b); } return o;
}
const spread = (cal, key) => Array.from({ length: 99 }, (_, i) => round(between(R.anchors, key.split('.').reduce((o, k) => o[k], cal), i + 1), 4));
// ตัวคูณระหว่างจุดวัด: ลากเส้นที่ค่าหลังคูณ (HP จริง) ไม่ใช่ที่ตัวคูณ เพราะตารางเดิมกระโดดเป็นขั้นที่บางเลเวล ถ้าลากที่ตัวคูณ HP จะตกหลังขั้นนั้น
const over = (ys, base) => { const at = R.anchors.map((a, i) => ys[i] * base(MON.levels[a - 1])); return Array.from({ length: 99 }, (_, i) => round(between(R.anchors, at, i + 1) / base(MON.levels[i]), 5)); };
const fieldScale = cal => ({ hp: Object.fromEntries(['normal', 'elite', 'miniboss'].map(k => [k, over(cal.hp[k], b => b.hp[k])])), dmg: Object.fromEntries(['normal', 'elite', 'miniboss'].map(k => [k, over(cal.dmg[k], b => b.damage_unit)])), role_hp: roleScale(), xp: cal.xp ? spread(cal, 'xp') : Array(99).fill(1) });
const zoneOf = L => ZS.find(z => z.path && L >= z.path[0] && L < (z.n === 15 ? 100 : z.path[1]));      // โซนที่คนเลเวลนี้อยู่ตามทางหลัก
const mapFor = (z, L) => { const f1 = W.MAPS[nn(z.n) + '_f1']; return L <= f1.lv[1] ? nn(z.n) + '_f1' : nn(z.n) + '_f2'; };
const median = a => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; }, mean = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);

// ---------------- พลังของเจ้าถิ่น: แก้ตัวเลขด้วยเครื่องคิดของเกม แล้วคืนในรูปเดียวกับ D.powers (ใส่ในเครื่องคิดได้ทันที)
const fits = (use, g) => { const t = new Set(g.tags); return !((use.no_roles || []).includes(g.role)) && (use.all || []).every(k => t.has(k)) && (!use.any || use.any.some(k => t.has(k))) && !(use.element && !use.element.includes(g.element)); };
const pct = x => { const v = x * 100; return Math.abs(v) < 1 ? String(+v.toFixed(2)) : Math.abs(v) < 10 ? String(+v.toFixed(1)) : v.toFixed(0); }, tidy = x => (Math.abs(x) < 0.1 ? round(x, 3) : round(x, 2));
const fill = (text, P) => text.replace(/\{(\w+)\}/g, (_, k) => { const v = P.map(p => pct(p[k])); return v.every(q => q === v[0]) ? v[0] : v.join('/'); });
function powerOf(u, i, D) {
  const p = u.power, P = [0, 1, 2].map(t => Object.fromEntries(Object.entries(p.fix).map(([k, v]) => [k, v[t]])));
  const out = { id: 'W' + String(i + 1).padStart(2, '0'), name: p.name, cat: p.cat, cat_th: 'พลังเจ้าถิ่น', slots: [SLOT[u.slot]], kind: p.kind, use_on: p.use_on, text: '', tiers: [], source: '', fits: p.kind === 'tag' ? D.gems.filter(g => fits(p.use, g)).map(g => g.name) : [], generic: false, lord: true, sim: { model: p.model, use: p.use, mods: p.mods, scaled: p.solve ? [p.solve] : [], needs: null } };
  out.P = P; out.solve = p.solve; out.raw = p.text; return out;
}
// ค่าเพิ่มพลังของชิ้นนี้บนบิ้วตัวอย่างที่ใช้ได้ดีที่สุด
function solvePowers(AldriaEngine, DATA) {
  const D0 = DATA, list = UQ.map((u, i) => powerOf(u, i, D0)); for (const p of list) p.tiers = p.P.map((q, t) => ({ tier: TIER[t], params: Object.assign({}, q, p.solve ? { [p.solve]: 0 } : {}) }));
  const D = Object.assign({}, D0, { powers: D0.powers.concat(list) }), E = AldriaEngine.create(D), LV = [30, 60, 95], H = (a, b) => 2 * a * b / (a + b);
  const run = (p, t, pre, slot) => { const L = LV[t], cfg = E.cfgFromState(Object.assign({}, E.presetAt(pre, L), { sin: pre.sin, weapon: pre.weapon }), L), old = cfg.items.slots[slot] || { aff: [], pow: null }; const go = pow => { const c = Object.assign({}, cfg, { items: Object.assign({}, cfg.items, { slots: Object.assign({}, cfg.items.slots, { [slot]: { aff: old.aff, pow } }) }) }), r = E.evaluate(c); return [r.st_b, r.pk_b]; }; const a = go(null), b = go([p.name, t]); return [b[0] / a[0], b[1] / a[1], H(b[0], b[1]) / H(a[0], a[1])]; };
  list.forEach((p, i) => {
    const slot = p.slots[0], T = R.unique_value;
    for (let t = 0; t < 3; t++) {
      const cand = D.presets.filter(q => p.kind === 'fixed' || E.presetAt(q, LV[t]).gems.some(n => p.fits.includes(n))); const best = () => { let b = null; for (const q of cand) { const v = run(p, t, q, slot); if (!b || v[2] > b.v[2]) b = { v, build: q.title }; } return b; };
      let b;
      if (p.solve) { if (!cand.length) throw new Error(p.name + ': ไม่มีบิ้วตัวอย่างใช้ได้'); let lo = 0, hi = 12; for (let k = 0; k < 16; k++) { const x = (lo + hi) / 2; p.tiers[t].params[p.solve] = x; if (best().v[2] < T[t]) lo = x; else hi = x; } p.tiers[t].params[p.solve] = tidy((lo + hi) / 2); }
      b = best(); Object.assign(p.tiers[t], { single_target: round(b.v[0], 3), pack: round(b.v[1], 3), value: round(b.v[2], 3), best_build: b.build });
    }
    const Q = p.tiers.map(q => q.params); p.text = fill(p.raw, Q); p.tiers.forEach(q => { q.text = fill(p.raw, [q.params]); }); delete p.P; delete p.solve; delete p.raw; void i;
  });
  return list;
}
module.exports = { ROOT, R, ZS, UQ, MON, CFG, W, roster, nn, round, clamp, tierAt, TIER, TIER_AT, SLOT, between, step, mixAt, goldAt, killXp, xpNeed, stats, pace, fieldScale, roleScale, zoneOf, mapFor, median, mean, solvePowers, json };
