// headless.js — the whole game running in Node without a screen, for the tests: the real rules, maps and items, a
// seeded clock-free fight about a thousand times faster than playing. const G = require('./headless')
'use strict';
const path = require('path'), ROOT = path.resolve(__dirname, '..', '..'), nop = () => {};
global.window = global; global.addEventListener = nop; global.innerWidth = 1280; global.innerHeight = 720;
const node = () => ({ getContext: () => null, addEventListener: nop, style: {}, dataset: {}, classList: { add: nop, remove: nop, toggle: nop }, append: nop, querySelector: () => null });
global.document = { addEventListener: nop, createElement: node, getElementById: node, querySelector: () => null, querySelectorAll: () => [], body: node() };
global.requestAnimationFrame = nop;
const mem = {}; global.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; }, clear: () => { for (const k in mem) delete mem[k]; }, key: i => Object.keys(mem)[i], get length() { return Object.keys(mem).length; } };
require(path.join(ROOT, 'design/planner/data.js')); global.AldriaEngine = require(path.join(ROOT, 'design/planner/engine.js'));
const load = f => require(path.join(ROOT, 'game/src', f + '.js'));
['00_util', '05_loadouts', '06_mondata', '07_ninja', '10_rules', '20_items', '40_art', '50_world', '51_status', '52_player', '53_support', '54_monsters', '55_allies', '56_floor', '57_events', '57_legends'].forEach(load);
const G = global.G; G.UI = null; G.sfx = G.sfxAt = G.sfxHit = nop; G.song = nop; G.Vfx = { ok: false }; G.banner = G.say = nop;
for (const f of ['pack', 'old', 'build', 'saves', 'browser', 'game']) require(path.join(ROOT, 'game/saves/src', f + '.js'));
load('70_main'); load('80_bot'); G.banner = G.say = nop;
for (const k of ['burst', 'elemBurst', 'ring', 'slashArc', 'beam', 'bolt', 'shake', 'floatText', 'dmgNumber', 'gemVfx', 'rxVfx']) G[k] = nop;         // pictures cost time and change nothing
const push = G.fx; G.fx = (W, f) => (f.kind === 'spark' ? f : push(W, f));
G.rng = G.makeRng(20261222); let clock = Date.UTC(2026, 11, 22); Date.now = () => (clock += 1000);      // the same bags and floors every time
module.exports = G;
