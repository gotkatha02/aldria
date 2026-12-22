#!/usr/bin/env node
// validate.js — checks that the game's data hangs together (run after changing design data or game tables):
// every monster has a picture, every boss set points at a real boss, every recommended gem and rune exists and fits its
// weapon, every monster skill key and boss area is one the game knows, and the dungeons are complete.
// usage: node game/tools/validate.js   (exit code 1 on problems)
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
require('./headless.js'); require(path.join(ROOT, 'game/src/61_gemart.js'));
const MOBS = require(path.join(ROOT, 'game/mobs/src'));
const G = global.G, E = G.E, D = G.D;
const bad = [], note = (t) => bad.push(t);

// monsters and pictures
const DRAWN = new Set(MOBS.DATA.map(m => m.name)); for (const m of G.MON.monsters) if (!DRAWN.has(m.name)) note('no picture for monster ' + m.name);
for (const extra of ['ลูกหมูป่า', 'หมีรองนายอำเภอ', 'ทหารวิหาร']) if (!DRAWN.has(G.lookOf(extra).name)) note('no picture for helper ' + extra);
for (const no of [1, 2, 3, 4, 5, 6, 7]) {
  const ms = G.MON.monsters.filter(m => m.dungeon === no);
  for (const k of ['normal', 'elite', 'miniboss', 'boss']) if (!ms.some(m => m.kind === k)) note('dungeon ' + no + ' has no ' + k);
  if (!ms.some(m => m.role === 'ฝูง') && !ms.some(m => m.kind === 'normal')) note('dungeon ' + no + ' has nothing to summon');
  if (!G.THEMES[no]) note('dungeon ' + no + ' has no colours');
  if (!D.monsters.some(m => m.dungeon === no && m.kind === 'boss')) note('planner data has no boss for dungeon ' + no);
}
// monster skills the game implements (54_monsters.js monSkill / bossSkill)
const KNOWN = new Set(['split', 'hollow', 'charge', 'slam', 'whirl', 'swoop', 'curse', 'ink', 'screech', 'poison_pool', 'spores', 'burrow', 'fire_trail', 'shield', 'summon', 'wave', 'fan', 'thread', 'jump', 'heal', 'meteor', 'bomb']);
const AREA = [/กากบาท/, /เส้นยาว/, /กรวย/, /พัด|นัด/, /ทั้งห้อง/, /หุ่น/, /รูปเดียวกับ/, /วง/, /จุด/];
for (const m of G.MON.monsters) for (const s of m.skills) {
  if (String(s.key).startsWith('boss:')) { if (!AREA.some(r => r.test(s.area || ''))) note('boss skill area not handled: ' + m.name + ' / ' + s.name + ' (' + s.area + ')'); }
  else if (!KNOWN.has(s.key)) note('monster skill not handled: ' + m.name + ' / ' + s.key);
}
// sets point at real bosses
for (const s of D.sets) if (!G.MON.monsters.some(m => m.name === s.boss && m.kind === 'boss')) note('set ' + s.name + ' names a boss that does not exist: ' + s.boss);
// recommended loadouts
for (const [sin, list] of Object.entries(G.LOADOUTS)) {
  if (!D.sins.some(s => s.name === sin)) note('loadout for unknown sin ' + sin);
  for (const lo of list) {
    for (const g of lo.gems) {
      const gem = E.GEM.get(g);
      if (!gem) { note(sin + ' L' + lo.L + ': unknown gem ' + g); continue; }
      if (!E.gemFitsWeapon(gem, 'ดาบ', true)) note(sin + ' L' + lo.L + ': ' + g + ' does not fit a sword');
      if (gem.lvl > lo.L) note(sin + ' L' + lo.L + ': ' + g + ' needs level ' + gem.lvl);
      for (const r of lo.runes[g] || []) if (!E.runesFor(g).some(x => x.name === r)) note(sin + ' L' + lo.L + ': rune ' + r + ' does not fit ' + g);
    }
    if (lo.gems.length > E.slotsAt(lo.L)) note(sin + ' L' + lo.L + ': too many gems');
  }
}
// the two styles of every sin (the planner's sample builds): weapon, gems, runes
for (const p of D.presets) {
  const list = G.STYLES[p.title], own = G.GIFT[p.title] || []; if (!list || !list.length) { note('no level list for the style ' + p.title); continue; }
  for (const lo of list) {
    if (!lo.gems.length || lo.gems.length > E.slotsAt(lo.L)) note(p.title + ' L' + lo.L + ': wrong number of gems');
    for (const g of lo.gems) {
      const gem = E.GEM.get(g); if (!gem) { note(p.title + ': unknown gem ' + g); continue; } if (gem.lvl > lo.L && !own.includes(g)) note(p.title + ' L' + lo.L + ': ' + g + ' needs level ' + gem.lvl);
      if (!E.gemFitsWeapon(gem, p.weapon, G.sys.usesShield(p.weapon))) note(p.title + ': ' + g + ' does not fit ' + p.weapon); for (const r of lo.runes[g] || []) if (!E.runesFor(g).some(x => x.name === r)) note(p.title + ' L' + lo.L + ': rune ' + r + ' does not fit ' + g);
    }
  }
}
// gems the game can draw
for (const g of D.gems) {
  const sh = g.ctx && g.ctx.shape;
  if (sh && !['st', 'st2', 'cleave', 'circle_s', 'circle_m', 'circle_l', 'line', 'cone', 'pierce', 'spread', 'barrage', 'return', 'chain'].includes(sh)) note('gem shape not drawn: ' + g.name + ' ' + sh);
}
// affix pools are not empty for any slot
for (const k of G.sys.SLOTS) if (!E.affixPool(k, 'ดาบ').length) note('no affixes for slot ' + k);
// a full stats pass at a few levels for every sin
for (const s of D.sins) for (const L of [1, 30, 70, 99]) {
  const pl = G.testHero(s.name, L, '');
  try {
    const st = G.statsOf(pl);
    if (!(st.dps > 0) || !(st.maxHp > 0)) note(s.name + ' L' + L + ': stats are not positive');
    const sum = Object.values(st.frac).reduce((a, b) => a + b, 0);
    if (Math.abs(sum - 1) > 0.01) note(s.name + ' L' + L + ': damage shares sum to ' + sum.toFixed(3));
  } catch (e) { note(s.name + ' L' + L + ': stats failed: ' + e.message); }
}
// ninja data (design/ninja): kits, reactions, chakra
const N = G.NINJA, vfx = require('fs').readFileSync(path.join(ROOT, 'game/src/46_vfx.js'), 'utf8');
for (const g of D.gems) {
  if (!new RegExp("g\\('" + g.id.slice(1) + "'").test(vfx)) note('no effect picture for gem ' + g.id + ' ' + g.name);
  if (!G.ICONS[G.gemGlyph(g)]) note('no icon ' + G.gemGlyph(g) + ' for gem ' + g.name);
  for (const x of g.rx || []) if (!N.marks.names[x]) note(g.name + ': unknown reaction element ' + x);
  if (g.school && !N.schools.some(s => s.name === g.school)) note(g.name + ': unknown ninja school ' + g.school);
  if (!['spam', 'channel', 'aura'].includes(g.role) && !(g.chakra >= 0 && g.chakra <= N.chakra.max)) note(g.name + ': chakra cost out of range: ' + g.chakra);
}
N.reactions.forEach((r, i) => {
  if (!vfx.includes("g('r0" + (i + 1) + "'")) note('no effect picture for reaction ' + r.name);
  if (G.reactionOf(r.pair[0], r.pair[1]) !== r || G.reactionOf(r.pair[1], r.pair[0]) !== r) note('reaction not found by its pair: ' + r.name);
  for (const x of r.pair) { if (!G.ICONS[G.RX_ICON[x]] || !G.RX_COL[x]) note('no icon or colour for element ' + x); if (!D.gems.some(g => (g.rx || []).includes(x))) note('no gem brings the element ' + x); }
});
for (const k of N.kits) for (const s of D.sins) {
  const p = k.presets[s.name]; if (!p) { note('kit ' + k.name + ' has no build for ' + s.name); continue; }
  if (!(k.live[s.name] > 0)) note('kit ' + k.name + ' has no fight score for ' + s.name);
  for (const lo of p.levels) {
    if (!lo.gems.length || lo.gems.length > E.slotsAt(lo.L)) note(k.name + ' ' + s.name + ' L' + lo.L + ': wrong number of gems');
    for (const n of lo.gems) { const g = E.GEM.get(n); if (!g) note(k.name + ': unknown gem ' + n); else { if (g.lvl > lo.L) note(k.name + ' L' + lo.L + ': ' + n + ' needs level ' + g.lvl); if (!E.gemFitsWeapon(g, 'ดาบ', true)) note(k.name + ': ' + n + ' does not fit a sword'); } }
    for (const n in lo.runes) for (const r of lo.runes[n]) if (!E.runesFor(n).some(x => x.name === r)) note(k.name + ' L' + lo.L + ': rune ' + r + ' does not fit ' + n);
  }
}
// XP curve sanity
for (let L = 1; L < 99; L++) if (!(G.xpNeed(L) > 0) || G.xpNeed(L + 1) < G.xpNeed(L)) { note('xp curve not rising at ' + L); break; }

if (bad.length) { console.log(bad.length + ' problem(s):\n- ' + bad.join('\n- ')); process.exit(1); }
console.log('game data OK: ' + G.MON.monsters.length + ' monsters, ' + D.gems.length + ' gems, ' + Object.keys(G.LOADOUTS).length + ' sins x ' + G.LOADOUTS[D.sins[0].name].length + ' loadouts, ' + D.presets.length + ' styles');
