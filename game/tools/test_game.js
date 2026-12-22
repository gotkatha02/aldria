#!/usr/bin/env node
// test_game.js — the whole game without a screen, in one command: data, damage against the planner's sheet, every dungeon
// played from the first floor to the boss by the automatic player, the meteor pit, items and saves (also old ones).
//   node game/tools/test_game.js          about a minute and a half: each of the 14 styles plays one dungeon
//   node game/tools/test_game.js --all    every style in every dungeon (about 6 minutes)
'use strict';
const path = require('path'), { spawnSync } = require('child_process'), G = require('./headless.js'), ALL = process.argv.includes('--all');
let bad = 0, n = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('  ไม่ผ่าน: ' + t); } return c; }, head = t => console.log('· ' + t);
const avg = L => L.reduce((a, b) => a + b, 0) / Math.max(1, L.length);

head('ข้อมูลเกมเข้ากัน'); { const r = spawnSync(process.execPath, [path.join(__dirname, 'validate.js')], { encoding: 'utf8' }); ok(r.status === 0, r.stdout.trim()); }

head('ดาเมจจริงเทียบเครื่องคิด (เป้าเดียว 65 วิ)'); {
  const R = []; for (const p of G.D.presets) for (const L of [5, 35, 65, 99]) { const r = G.dpsCheck(p.sin, L, 65, { style: p.title }); R.push(r.ratio); ok(r.ratio >= 0.85 && r.ratio <= 1.12, `${p.sin} ${p.weapon} Lv ${L}: ${r.ratio} เท่า`); }
  const inside = R.filter(x => x >= 0.9 && x <= 1.1).length; ok(inside / R.length >= 0.9, 'อยู่ในช่วง 0.9–1.1 แค่ ' + inside + '/' + R.length); console.log(`  ${Math.min(...R)}–${Math.max(...R)} เท่า เฉลี่ย ${avg(R).toFixed(2)} อยู่ในช่วง 0.9–1.1 ${inside}/${R.length}`);
}

head('ทุกแบบเริ่มต้น × ชุดนินจา 5 ชุด: สกิลหลักต้องทำดาเมจ'); {
  let gifts = 0, swaps = 0, low = 9e9;
  const start = p => { const pl = G.blankHero(p.sin, p.title); G.starterGear(pl, G.weaponOf(pl)); G.autoBuild(pl); return pl; }, isMain = n => /spam|channel/.test((G.GEM.get(n) || {}).role);
  for (const p of G.D.presets) for (const k of G.NINJA.kits) for (const L of [1, 40]) {
    const pl = G.pl = L > 1 ? G.testHero(p.sin, L, p.title) : start(p), r = G.setKit(pl, k.key), who = `${p.sin} ${p.weapon} Lv ${L} ชุด${k.name}`; gifts += !!r.gift; swaps += !!r.swapped; const main = pl.gems.find(isMain), d = G.dpsCheck(null, 0, 14);
    ok(G.kitWeapons(k, pl).includes(G.weaponOf(pl)), who + ': ถือ' + G.weaponOf(pl) + 'ที่ใช้กับสกิลหลักไม่ได้'); ok(main && d.by[main] > 0 && d.game > 0, who + ': สกิลหลัก ' + main + ' ทำดาเมจ ' + (d.by[main] || 0)); ok(!G.statsOf(pl).stand, who + ': ต้องยืมท่าตีธรรมดา'); if (d.ratio < low) low = d.ratio;
  }
  // own weapon in the bag first, a gift only when there is none; the old weapon stays in the bag
  { const pl = G.pl = start(G.D.presets.find(p => p.weapon === 'ธนู') || G.D.presets[0]), own = G.sys.put(pl.inv, G.sys.makeItem(G.makeRng(7), { slot: G.sys.SLOT.w, type: 'มีดคู่', lv: 1, rar: 2 })), n = pl.inv.bag.length, r = G.setKit(pl, G.NINJA.kits[0].key); ok(r.swapped && r.swapped.id === own.id && pl.inv.bag.length === n, 'มีมีดคู่ในกระเป๋าแล้วต้องหยิบชิ้นนั้น'); }
  // another weapon put on later: the hero still strikes, and the skill page is told which skills are off
  for (const p of G.D.presets) for (const type of ['ธนู', 'ดาบ', 'คทา']) { const pl = G.pl = G.testHero(p.sin, 30, p.title); G.wear(pl, { slot: G.sys.SLOT.w, type, lv: 30, rar: 1 }); const st = G.statsOf(pl), d = G.dpsCheck(null, 0, 10), off = pl.gems.filter(g => g && isMain(g) && !G.fits(pl, g)); ok(d.game > 0, `${p.sin} ${p.weapon} เปลี่ยนไปถือ${type}: ตีไม่เข้า`); ok(off.every(g => st.rest.includes(g)), `${p.sin} ถือ${type}: หน้าสกิลไม่ได้เตือนเรื่อง ${off}`); }
  console.log(`  แถมอาวุธ ${gifts} ครั้ง สลับจากกระเป๋า ${swaps} ครั้ง`);
}

head('บอตเล่นครบ 7 ดัน (3 ชั้นกับบอส) แบบเก็บ 80% ของฝูง'); {
  // the automatic player makes mistakes: of all 98 runs three may end at a boss, of the 14 of the short test none
  // (a run that lost twice at the boss is counted as lost, its length says nothing)
  // the bot's luck: the short run allows 1 lost of 14, the long one 3 of 98 (asked for by order 17)
  const lost = [], done = (c, t) => (c || lost.push(t), true);
  G.botClear = 0.8; const T = {}, rows = [], ev = {}; let wins = 0, kills = 0; const ear = G.listen((what, d) => { ev[what] = (ev[what] || 0) + 1; if (what === 'clear') ok(d.dungeon >= 1 && d.sin && d.hero && d.time > 60, 'เหตุการณ์ clear ข้อมูลไม่ครบ ' + JSON.stringify(d)); if (what === 'death') ok(d.by.length > 0, 'เหตุการณ์ death ไม่บอกว่าโดนอะไร'); });
  for (let no = 1; no <= 7; no++) for (let i = 0; i < 14; i++) {
    if (!ALL && i % 7 !== no - 1) continue; const p = G.D.presets[i], d = G.dunInfo(no), lv = Math.round(d.lv[0] + (d.lv[1] - d.lv[0]) * 0.3); G.pl = G.testHero(p.sin, lv, p.title); const hero = G.pl, L = G.playRun(no, { max: 1500, retry: true }), end = L[L.length - 1], m = avg([L.reduce((a, r) => a + r.t, 0) / 60]);
    wins += end.win && end.floor === 4 ? 1 : 0; kills += L.reduce((a, r) => a + r.kills, 0);
    done(end.win && end.floor === 4, `ดัน ${no} ${p.sin} ${p.weapon} Lv ${lv}: ไม่จบ ชั้น ${end.floor} เพราะ ${end.last || JSON.stringify(end.over)}`); ok(L.every(r => r.idle < 3), `ดัน ${no} ${p.weapon}: ยืนนิ่งนานเกินไป`); if (end.win) ok(m > 6 && m < 30, `ดัน ${no} ${p.weapon}: ${m.toFixed(1)} นาที`);
    ok(hero.inv.bag.every(it => !G.sys.checkItem(it).length), `ดัน ${no}: ของในกระเป๋าผิดกติกา`); ok(hero.level > lv, `ดัน ${no}: เลเวลไม่ขึ้น`); (T[no] = T[no] || []).push(m); rows.push(L.reduce((a, r) => a + r.stuck, 0));
  }
  for (const no in T) { ok(avg(T[no]) >= 9 && avg(T[no]) <= (T[no].length < 5 ? 23 : 19), `ดัน ${no} เฉลี่ย ${avg(T[no]).toFixed(1)} นาที`); console.log(`  ดัน ${no} รอบละ ${avg(T[no]).toFixed(1)} นาที (${Math.min(...T[no]).toFixed(1)}–${Math.max(...T[no]).toFixed(1)})`); } console.log('  ติดกำแพงแล้วต้องขยับหลบ ' + rows.reduce((a, b) => a + b, 0) + ' ครั้ง ใน ' + rows.length + ' รอบ'); G.botClear = 1;
  ok(lost.length <= (ALL ? 3 : 1), 'ไม่จบ ' + lost.length + ' รอบ: ' + lost.join(' / ')); console.log('  จบ ' + wins + ' จาก ' + (ALL ? 98 : 14) + ' รอบ' + (lost.length ? ' ไม่จบ: ' + lost.join(' / ') : ''));
  G.ears.splice(G.ears.indexOf(ear), 1); ok(ev.clear === wins && Math.abs(ev.kill - kills) <= kills * 0.05 && ev.floor >= wins * 4 && ev.loot > 0 && ev.skill > 0 && ev.level > 0, 'เหตุการณ์ที่บอกใบอื่นไม่ครบ ' + JSON.stringify(ev) + ' จบ ' + wins + ' ฆ่า ' + kills);
  console.log('  เหตุการณ์ที่ใบอื่นฟังได้: ' + Object.entries(ev).map(([a, b]) => a + ' ' + b).join(' · '));
}

head('หลุมดาวตก'); { const p = G.D.presets[3]; G.pl = G.testHero(p.sin, 99, p.title); const L = G.playPit(1, {}), e = L[L.length - 1]; ok(e.win && e.guard, 'ระดับ 1 ไม่ผ่าน: ' + JSON.stringify([e.over, e.pit])); console.log(`  ระดับ 1: ${L.length} ชั้น ใช้ ${(e.pit / 60).toFixed(1)} นาที จาก 15`); }

head('เซฟ'); {
  const flat = x => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v)), same = (a, b) => flat(a) === flat(b); G.pl = G.testHero('โลภ', 40, G.stylesOf('โลภ')[0].title); for (let i = 0; i < 30; i++) for (const it of G.sys.rollDrop(G.pl.inv, { kind: 'boss', level: 40, difficulty: 0, sin: 'โลภ' }).items) G.sys.put(G.pl.inv, it);
  const was = JSON.parse(JSON.stringify(G.pl)); const again = () => { G.saves = AldriaSaves.open(localStorage, { sys: G.sys, E: G.E, gemOpen: G.gemOpen }); return G.saves.pick(); }; G.save(); G.pl = null; const back = again(); ok(same(back.inv, was.inv) && same(back.gems, was.gems) && back.level === 40, 'บันทึกแล้วเปิดใหม่ไม่เหมือนเดิม');
  // a save of the side-view prototype: every item, coin, mark and dungeon must come along
  const it = (slot, lv, rarity, aff, o) => Object.assign({ id: 'x' + slot, slot, lv, rarity, plus: 2, aff, pow: null, set: null, name: 'ของ ' + slot }, o), old = { v: 1, sin: 'ราคะ', look: 'wolf8k', level: 23, xp: 500, wtype: 'ขวาน', gems: ['ฟันจันทร์เสี้ยว', 'จันทร์สีเลือด'], runes: {}, nodes: [], asc: null, notables: [], cleared: 2, gold: 4321.6, mats: { scrap: 11, dust: 7, crystal: 3, core: 1 }, seals: { [G.D.sets[0].name]: 9 }, codex: {}, pitBest: 0, stats: { runs: 12, deaths: 2, kills: 900, bosses: 5 }, autoBuild: true,
    bag: [it('w', 20, 2, [['atk', 12], ['crit', 4]], { wtype: 'ดาบ' }), it('a', 12, 1, [['hp', 5]]), it('s', 9, 0, [])], equip: { w: it('w', 22, 3, [['atk', 14], ['crit', 5]], { wtype: 'ขวาน', pow: [G.D.powers[0].name, 1] }), h: it('h', 21, 2, [['hp', 6]]), t: it('t', 20, 1, []), b: null, a: it('a', 18, 2, [['atk', 3]]), s: null } };
  const oldSave = o => { localStorage.clear(); G.store.set('aldria_save', o); return again(); }, now = oldSave(old), S = now.inv; console.warn = () => {}; ok(now.v === 2 && now.sin === 'ราคะ' && now.level === 23 && now.cleared === 2 && now.stats.kills === 900, 'เซฟเก่า: เลเวลหรือความคืบหน้าหาย'); ok(S.gold === 4322 && S.mats.iron === 11 && S.mats.powder === 7 && S.mats.crystal === 3 && S.mats.core === 1 && S.tokens[G.D.sets[0].sin] === 9, 'เซฟเก่า: ทอง วัสดุ หรือตราไม่ครบ');
  const worn = G.sys.SLOTS.filter(s => S.equip[s]).length; ok(S.bag.length + worn === 7 && worn >= 3, 'เซฟเก่า: ของไม่ครบ ' + (S.bag.length + worn) + '/7'); ok(S.bag.concat(G.sys.SLOTS.map(s => S.equip[s]).filter(Boolean)).every(x => !G.sys.checkItem(x).length), 'เซฟเก่า: ของผิดกติกา'); ok(G.weaponOf(now) === 'ขวาน' && G.statsOf(now).dps > 0, 'เซฟเก่า: อาวุธหรือบิ้วใช้ไม่ได้'); ok(!!G.store.get('aldria_save', null), 'ไม่ได้เก็บเซฟเก่าไว้');
  const mended = oldSave(Object.assign({}, was, { inv: { gold: 'x', bag: [1, null, was.inv.bag[0]], equip: {} } })); ok(mended && mended.inv.bag.length === 1, 'เซฟเสีย: ต้องเก็บของที่ยังดีไว้');
}

console.log(`\n${n} ข้อ ${bad ? 'ไม่ผ่าน ' + bad : 'ผ่านหมด'} · ${process.uptime().toFixed(0)} วิ`); process.exit(bad ? 1 : 0);
