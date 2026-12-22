// tools/sim.js — จำลองเทียบเวลากับของที่ได้: เก็บของป่ากับตกปลา เทียบล่ามอนเลเวลเดียวกัน บนแมพจริง   node game/world/gather/tools/sim.js [รอบ 1000]
// เดินด้วยเส้นทางจริงของแมพ (AldriaMaps.findPath)  โซนที่ยังไม่มีแมพในสาขานี้ยืมผังของ z01   ผลออกเป็นตาราง และคืนตัวเลขให้เทสต์
const fs = require('fs'), path = require('path'), W0 = path.join(__dirname, '../..'), G = require('../src'), { D, C } = G;
require(path.join(W0, 'src/build.js')); const W = globalThis.AldriaWorld || require(path.join(W0, 'src/build.js')), A = require(path.join(W0, '../maps/src')); try { require(path.join(W0, 'mobs/roster.js')); } catch (e) { /* ไม่มีรายชื่อมอนก็จำลองได้ */ }
for (const z of fs.readdirSync(path.join(W0, 'zones')).sort()) for (const f of fs.readdirSync(path.join(W0, 'zones', z))) if (/^map/.test(f)) require(path.join(W0, 'zones', z, f));
const rand = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const RUN = 240 * 1.35, len = (m, a, b) => { const P = A.findPath(m, a.x, a.y, b.x, b.y); if (!P) return Math.hypot(a.x - b.x, a.y - b.y) * 1.3; let l = 0, q = a; for (const p of P) { l += Math.hypot(p.x - q.x, p.y - q.y); q = p; } return l; };
const MAPS = {}, mapOf = (z, k) => { const id = 'z' + String(z).padStart(2, '0') + '_' + k, n = W.has(id) ? id : 'z01_' + k; return MAPS[n] || (MAPS[n] = W.load(n)); };      // สร้างแมพละครั้งเดียว
const near = (L, p) => L.reduce((b, q) => Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? q : b);
// ล่ามอน: เดินไปฝูงใกล้สุด ฆ่าตัวละ 4 ที (เกณฑ์ใบ 60: 3-5) ตีวิละ 1.6 ที โดนพร้อมกัน 2 ตัว เก็บของฝูงละ 1 วิ   คืนจำนวนตัวต่อนาที
function hunt(m, mins, rng) { let t = 0, n = 0, at = m.warps[Math.floor(rng() * m.warps.length)], left = m.groups.filter(g => g.kind !== 'miniboss').map(g => ({ g, x: m.monsters[g.first].x, y: m.monsters[g.first].y })); while (t < mins * 60 && left.length) { const q = near(left, at); left = left.filter(v => v !== q); t += len(m, at, q) / RUN + Math.ceil(q.g.count / 2) * 4 / 1.6 + 1; n += q.g.count; at = q; } return n / t * 60; }
// คนตกปลา: เห็นช้า lag วิ
function fish(P, z, now, rng, lag) { const f = G.cast(P, z, { rng, now }), see = [], dt = 1 / 30; while (!f.done) { see.push(f.phase === 'bite' ? 1 : f.phase === 'reel' ? (f.fight || f.warn || f.tension > 0.75 ? 2 : 3) : 0); const s = see[Math.max(0, see.length - 1 - Math.round(lag / dt))]; if (f.phase === 'bite' && s === 1) f.press(); else if (f.phase === 'reel') { if (s !== 2 && !f.holding) f.press(); if (s === 2 && f.holding) f.release(); } f.update(dt); } return f; }
// หนึ่งเที่ยว: เข้าแมพทางประตูสุ่ม เก็บทุกจุดจากใกล้ไปไกล ตกปลาจนน้ำพัก
function trip(z, k, rng, what) {
  const m = mapOf(z, k), P = { level: D.ZONES[z].lv[0] + 3 }; G.state(P).casts = 9; let now = 1e6, t = 0, gold = 0, n = 0, at = m.warps[Math.floor(rng() * m.warps.length)], L = m.spots.filter(s => s.type === 'gather' && (!what || (what === 'fish') === (s.gather === 'fish')));
  while (L.length) {
    const s = near(L, at); L = L.filter(q => q !== s); t += len(m, at, s) / RUN; at = s;
    if (s.gather === 'fish') { for (let i = 0, k = C.SCHOOL[0] + Math.floor(rng() * 3); i < k; i++) { const f = fish(P, z, now + t, rng, 0.2 + rng() * 0.2); t += f.t + 1.4; if (f.how === 'caught') { gold += G.price(f.id); n++; } } continue; }
    const spot = Object.assign({}, s, { zone: z, map: m.id }), a = G.at(spot, P, { rng, now: now + t }), r = rng(); if (!a.ok) continue; const when = a.beat + (r < 0.55 ? 0 : r < 0.8 ? 0.16 : 0.4); while (!a.done) { if (a.t >= when) a.press(); a.update(1 / 30); } t += a.t + 0.5; gold += a.result.n * G.price(a.id); n += a.result.n;
  } return { t, gold, n };
}
function run(N) {
  const rng = rand(59), H = []; for (let i = 0; i < 60; i++) H.push(hunt(mapOf(1, i % 2 ? 'f2' : 'f1'), 12, rng)); const kpm = H.reduce((a, b) => a + b) / H.length, rows = {}, all = { t: 0, r: 0, n: 0 };
  for (let i = 0; i < N; i++) { const z = i % 15 + 1, q = trip(z, i % 2 ? 'f2' : 'f1', rng), base = G.goldPerMin(D.ZONES[z].lv[0] + 3), o = rows[z] = rows[z] || { trips: 0, t: 0, gold: 0, n: 0, base }; o.trips++; o.t += q.t; o.gold += q.gold; o.n += q.n; }
  for (const z in rows) { const o = rows[z]; o.ratio = o.gold / o.t * 60 / o.base; o.kings = 0; } const part = {}; for (const w of ['land', 'fish']) { let t = 0, r = 0; for (let i = 0; i < N / 2; i++) { const z = i % 15 + 1, q = trip(z, i % 2 ? 'f2' : 'f1', rng, w), b = G.goldPerMin(D.ZONES[z].lv[0] + 3); t += q.t; r += q.gold * 60 / b; } part[w] = r / t; }
  for (const o of Object.values(rows)) { all.t += o.t; all.r += o.gold * 60 / o.base; } return { kpm, rows, ratio: all.r / all.t, part, trips: N };
}
module.exports = { run, fish, trip, hunt, rand };
if (require.main === module) { const q = run(+process.argv[2] || 1000); console.log(`ล่ามอนได้ ${q.kpm.toFixed(1)} ตัวต่อนาที (ตั้งไว้ ${C.HUNT.killsPerMin})\nเก็บ ${q.trips} เที่ยว ได้ทองต่อเวลา ${(q.ratio * 100).toFixed(0)}% ของการล่ามอน   เฉพาะเก็บบนบก ${(q.part.land * 100).toFixed(0)}%   เฉพาะตกปลา ${(q.part.fish * 100).toFixed(0)}%\n\n| โซน | วินาทีต่อเที่ยว | ชิ้นต่อเที่ยว | ทองต่อนาที เก็บของ | ล่ามอน | เทียบ |\n|---|---|---|---|---|---|`); for (const z in q.rows) { const o = q.rows[z]; console.log(`| ${z} ${D.ZONES[z].name} | ${(o.t / o.trips).toFixed(0)} | ${(o.n / o.trips).toFixed(1)} | ${(o.gold / o.t * 60).toFixed(0)} | ${o.base.toFixed(0)} | ${(o.ratio * 100).toFixed(0)}% |`); } }
