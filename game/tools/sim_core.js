// sim_core.js — the game's own fight code running in Node without a screen (used by sim_fight.js and the tests):
// same files, same numbers, seeded, about a thousand times faster than playing.
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const nop = () => {};
global.window = global;
global.addEventListener = nop;
const node = () => ({ getContext: () => null, addEventListener: nop, style: {}, classList: { add: nop, remove: nop, toggle: nop }, append: nop, querySelector: () => null });
global.document = { createElement: node, getElementById: node, querySelector: () => null, querySelectorAll: () => [], body: node() };
if (!global.requestAnimationFrame) global.requestAnimationFrame = nop;
require(path.join(ROOT, 'design/planner/data.js'));
global.AldriaEngine = require(path.join(ROOT, 'design/planner/engine.js'));
const load = f => require(path.join(ROOT, 'game/src', f + '.js'));
['00_util', '05_loadouts', '06_mondata', '07_ninja', '10_rules', '20_items', '40_art'].forEach(load);
const G = global.G;
['50_world', '51_status', '52_player', '53_support', '54_monsters', '55_allies', '56_floor', '57_events', '57_legends'].forEach(load);
G.UI = null; G.sfx = nop; G.Vfx = { ok: false }; G.VIEW.h = 720;
load('70_main'); load('80_bot');
// pictures cost time and change nothing
for (const k of ['burst', 'elemBurst', 'ring', 'slashArc', 'beam', 'bolt', 'shake', 'floatText', 'dmgNumber', 'gemVfx', 'rxVfx']) G[k] = nop;
const push = G.fx; G.fx = (W, f) => (f.kind === 'spark' ? f : push(W, f));
const ANIM = { info: n => ({ dur: n === 'attack3' ? 0.9 : 0.6, hits: [n === 'attack3' ? 0.42 : 0.29] }), play: nop, playFit: nop, locomote: nop, update: nop, anim: 'idle' };

// a hero of a sin at a level with a ninja kit (or null: the recommended build), wearing what suits that build
G.simHero = (sin, L, kit, seed) => {
  const pl = G.blankHero(sin, 'wolf8k'); pl.level = L; pl.cleared = 7; pl.kit = kit || null;
  G.rng = G.makeRng((seed || 1) * 7919);
  G.autoBuild(pl);
  G.typicalGear(pl, G.E.dungeonForLevel(L));
  return pl;
};
G.simWorld = (pl, o) => {
  const no = o.dungeon || G.E.dungeonForLevel(pl.level), dif = o.dif || { hp: 1, dmg: 1, elite_mods: 1, drop: 1, seals: 1 };
  G.pl = pl; const run = { pl, dungeon: no, dif, difIndex: 0, seed: o.seed || 7, stats: o.stats || G.statsOf(pl), anim: ANIM, floor: o.floor || 1, hpCarry: 1, totals: {} };
  G.run = run;
  if (o.floor) return (G.W = G.startFloor(run, o.floor));
  const W = G.newWorld({ dungeon: no, floor: 0, kind: 'sim', length: 2400, seed: o.seed || 7 });
  W.run = run; W.pl = pl; W.dif = dif; W.monLevel = pl.level; G.makePlayer(W, pl, run.stats, ANIM); W.player.x = 700; G.W = W;
  return W;
};
G.simRun = (W, secs, o) => {
  o = o || {}; const n = Math.round(secs * 60), p = W.player; G.botOn = !!o.bot; G.botSkill = o.skill; G.botReact = o.react;
  for (let i = 0; i < n; i++) {
    if (o.bot) G._readInput(); else { G.input.mx = G.input.mz = 0; }
    G.tickFight(1 / 60); W.nums.length = 0;
    if (W.over || (o.until && o.until(W))) break;
    if (p.num.pools.chakra.on && p.ch < 10) W.stat.chakra.dry += 1 / 60;
  }
  G.botOn = false; return W;
};
// ------------------------------------------------------------------ the three fights a build is measured with
const HUMAN = { bot: true, skill: 0.6, react: 0.35 };                 // reacts late and misses four warnings in ten

const single = (pl, st, seed) => {
  const W = G.simWorld(pl, { seed, stats: st }), p = W.player, L = pl.level;
  const d = G.spawnMon(W, 'หุ่นไล่กาคาวบอย', L, { x: p.x + 100, z: p.z, kind: 'elite' });
  Object.assign(d, { hp: 1e15, maxHp: 1e15, speed: 0, skills: [], atkT: 1e9, mon: null, heavy: true });
  G.simRun(W, 60); return { v: W.dealt / 60, W };
};
const waves = (pl, st, seed) => {
  const W = G.simWorld(pl, { seed, stats: st }), p = W.player, mons = G.MON.monsters.filter(m => m.dungeon === W.dungeon && m.kind === 'normal'); let k = 0;
  const wave = () => { k++; for (let i = 0; i < 9; i++) { const m = mons[i % mons.length], s = i % 2 ? 1 : -1; G.spawnMon(W, m.name, pl.level, { x: G.clamp(p.x + s * (300 + W.rng() * 220), 60, W.length - 60), z: 20 + W.rng() * (G.VIEW.band - 40) }); } };
  wave();
  G.simRun(W, 150, Object.assign({ until: () => { if (!G.enemies(W).length) { if (k >= 3) return true; wave(); } return false; } }, HUMAN));
  return { v: W.t, lost: (W.dmgTaken || 0) / p.maxHp, dead: p.dead, W };
};
const boss = (pl, st, seed) => {
  const W = G.simWorld(pl, { seed, stats: st, floor: 4 }), p = W.player;
  G.simRun(W, 240, HUMAN);
  return { v: W.boss ? W.boss.fightT || W.t : W.t, win: !!(W.over && W.over.win), left: W.boss ? W.boss.hp / W.boss.maxHp : 0, lost: (W.dmgTaken || 0) / p.maxHp, W };
};
G.simFights = { single, waves, boss };
module.exports = G;
