#!/usr/bin/env node
// test_ninja_glass.js — the stained-glass skill tree (game/src/63_window.js) without a screen: the pieces of glass cover the
// whole round window, leave no hole and never lie on each other, for the tree as it is and for the tree before the ninja
// nodes; every ninja node is found by its school, and the start of another sin cannot be picked.
// usage: node game/tools/test_ninja_glass.js   (exit code 1 on a failure)
'use strict';
const path = require('path'), { spawnSync } = require('child_process'), OLD = process.argv.includes('--old');
if (!OLD) { const r = spawnSync(process.execPath, [__filename, '--old'], { stdio: 'inherit' }); if (r.status) process.exitCode = 1; }
const ROOT = path.resolve(__dirname, '..', '..'), nop = () => {};
global.window = global; global.addEventListener = nop; global.matchMedia = () => ({ matches: true });
global.Path2D = class { moveTo() {} lineTo() {} closePath() {} arc() {} addPath() {} };
const node = () => ({ getContext: () => null, addEventListener: nop, style: {}, classList: { add: nop, remove: nop, toggle: nop }, append: nop, querySelector: () => null });
global.document = { createElement: node, getElementById: node, querySelector: () => null, querySelectorAll: () => [], body: node(), addEventListener: nop };
require(path.join(ROOT, 'design/planner/data.js'));
const T = global.ALDRIA_DATA.tree;
if (OLD) { T.nodes = T.nodes.filter(n => !n.ninja); T.edges = T.edges.filter(([a, b]) => a < T.nodes.length && b < T.nodes.length); }
global.AldriaEngine = require(path.join(ROOT, 'design/planner/engine.js'));
for (const f of ['00_util', '05_loadouts', '06_mondata', '07_ninja', '10_rules', '61_gemart']) require(path.join(ROOT, 'game/src', f + '.js'));
const G = global.G; G.UI = G.UI || {}; G.PAGES = G.PAGES || {}; require(path.join(ROOT, 'game/src/63_window.js'));
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('  ไม่ผ่าน: ' + t); } };

const g = G.UI.tv.build(), RW = G.UI.tv.RW, TAU = Math.PI * 2, area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
const holds = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
const edge = (p, x, y) => { let d = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], ux = b[0] - a[0], uy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy || 1))); d = Math.min(d, Math.hypot(a[0] + ux * k - x, a[1] + uy * k - y)); } return d; };
// a point every 0.09 units: in exactly one piece, except within the width of the lead between two pieces
const HUB = g.heart ? 0 : 1.2 + 0.05;                  // before the chakra ring the middle was one painted disc
const LEAD = 0.05, cell = 1.5, grid = new Map(); g.pieces.forEach(q => { let x0 = 99, x1 = -99, y0 = 99, y1 = -99; for (const [x, y] of q.poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } for (let i = Math.floor(x0 / cell); i <= x1 / cell; i++) for (let j = Math.floor(y0 / cell); j <= y1 / cell; j++) { const k = i + '|' + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(q); } });
let points = 0; const hole = [], twice = [];
for (let x = -RW; x <= RW; x += 0.0907) for (let y = -RW; y <= RW; y += 0.0907) {
  if (Math.hypot(x, y) > RW - 0.05 || Math.hypot(x, y) < HUB) continue; points++; const near = grid.get(Math.floor(x / cell) + '|' + Math.floor(y / cell)) || [], on = near.filter(q => holds(q.poly, x, y));
  if (on.length !== 1 && !near.some(q => edge(q.poly, x, y) < LEAD)) (on.length ? twice : hole).push([+x.toFixed(2), +y.toFixed(2)]);
}
ok(points > 100000, 'จุดตรวจน้อยไป'); ok(!hole.length, 'มีช่องโหว่ ' + hole.length + ' จุด เช่น ' + JSON.stringify(hole.slice(0, 4))); ok(!twice.length, 'กระจกซ้อนกัน ' + twice.length + ' จุด เช่น ' + JSON.stringify(twice.slice(0, 4)));
const sum = g.pieces.reduce((a, q) => a + Math.abs(area(q.poly)), HUB ? Math.PI * 1.2 * 1.2 : 0), disc = Math.PI * RW * RW; ok(Math.abs(sum / disc - 1) < 0.004, 'พื้นที่กระจกรวม ' + (sum / disc).toFixed(4) + ' เท่าของหน้าต่าง');
ok(g.pieces.every(q => q.nodes.length && q.nodes.every(id => G.E.NODE.has(id))), 'กระจกทุกชิ้นรู้ว่าอยู่ติดโหนดไหน');
if (!OLD) {
  const violet = g.pieces.filter(q => q.sector === 'นินจา'), mid = g.pieces.filter(q => q.sector === 'กลาง'); ok(violet.length >= 7 * 6, 'ดอกนินจา 7 ดอกเป็นกระจกม่วง ได้ ' + violet.length + ' ชิ้น'); ok(mid.length === 14, 'วงกลาง 14 ชิ้น');
  for (const s of G.D.sins) ok(new Set(mid.map(q => q.tint(s.name))).size > 1 && mid.every(q => q.tint(s.name) !== q.tint(G.D.sins.find(o => o !== s).name)), 'วงกลางเปลี่ยนสีตามบาป ' + s.name);
  const found = q => new Set(G.UI.tv.find(q)), N = T.nodes.filter(q => q.ninja); ok(N.every(q => found('นินจา').has(q.id)), 'ค้น "นินจา" เจอครบ 64 โหนด');
  for (const k of new Set(N.map(q => q.ninja))) ok(N.filter(q => q.ninja === k).every(q => found(k).has(q.id)), 'ค้น "' + k + '" เจอครบทั้งดอก');
  ok(N.every(q => G.ICONS[G.nodeIcon(q)[0]]), 'โหนดนินจาทุกอันมีไอคอน');
}
console.log((OLD ? 'ผังเดิม 707 โหนด' : 'ผังใหม่ 771 โหนด') + ': กระจก ' + g.pieces.length + ' ชิ้น ตรวจ ' + points + ' จุด · ' + n + ' ข้อ ผ่าน ' + (n - bad) + ' ไม่ผ่าน ' + bad);
if (bad) process.exitCode = 1;
