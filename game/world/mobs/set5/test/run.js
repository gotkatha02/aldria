// เทสต์มอนโลกเปิดโซน 13–15   ใช้: node game/world/mobs/set5/test/run.js [โซน]
'use strict';
const fs = require('fs'), path = require('path'), H = path.join(__dirname, '../..');
globalThis.OffscreenCanvas = class { constructor(w, h) { this.width = w; this.height = h; this.g = ctx(); } getContext() { return this.g; } transferToImageBitmap() { return this; } };
globalThis.Path2D = class { constructor(d) { if (/NaN|undefined|Infinity/.test(d)) throw new Error('เส้นเสีย ' + d.slice(0, 80)); } };
// กระดานวาดปลอม: จดจำนวนครั้งที่วาด และจับพิกัดที่เป็น NaN
function ctx() {
  const I = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse() { return I; }, multiply() { return I; } }, S = { draws: 0, depth: 0, nan: 0, log: null };
  return new Proxy({ S, globalAlpha: 1 }, { get: (o, k) => k in o ? o[k] : k === 'getTransform' ? () => I : (...a) => { if (a.some(x => typeof x === 'number' && !Number.isFinite(x))) S.nan++; if (k === 'save') S.depth++; if (k === 'restore') S.depth--; if (k === 'fill' || k === 'stroke' || k === 'drawImage') S.draws++; if (S.log) S.log.push(k + a.filter(x => typeof x === 'number').map(x => x.toFixed(1))); }, set: (o, k, v) => { if (k === 'globalAlpha' && !Number.isFinite(v)) S.nan++; o[k] = v; return true; } });
}
const M = path.join(H, '../../mobs/src'); for (const f of ['data', 'moves', 'pen', 'fx', 'boxes']) require(path.join(M, f)); const old = new Set(globalThis.AldriaMobs.DATA.map(d => d.name)), oldStyles = new Set(Object.keys(globalThis.AldriaMobs.STYLES));
const W = require(path.join(H, '../src/mobs.js')); require(path.join(H, 'roster.js')); for (const z of [13, 14, 15]) require(path.join(H, `art_z${z}.js`)); require(path.join(M, 'mobs.js'));
const A = globalThis.AldriaMobs, part = Number(process.argv[2] || 0), zones = [13, 14, 15].filter(z => !part || z === part), want = zones.flatMap(z => W.MOBS[z]);
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; if (bad < 40) console.log('  ไม่ผ่าน:', m); } }, sec = (t, f) => { const b = bad, x = f(); console.log(b === bad ? 'ผ่าน   ' : 'ไม่ผ่าน', t + (x ? ' — ' + x : '')); };
const data = m => A.DATA.find(d => d.name === m.name), keys = m => ['melee', ...m.skills], DIRS = [[0.7, 1, 1], [2.4, -1, 1], [-2.4, -1, -1], [-0.7, 1, -1]];

(async () => {
  const sets = await Promise.all(zones.map(z => A.load('zone' + z)));
  sec('ชื่อ ชนิด และท่าครบตาม roster.js', () => {
    for (const m of want) { const D = A.DEFS[m.name], d = data(m); ok(D, 'ไม่มีภาพ ' + m.name); if (!D) continue; for (const k of m.skills) { const v = A.move(D, d, k); ok(v && A.STYLES[v.style] && v.color, `${m.name} ไม่มีท่า ${k}`); ok(v && v.tele === W.SKILLS[k][1], `${m.name} ${k} เวลาเตือน`); ok(A.move(D, d, W.SKILLS[k][0]).key === k, 'เรียกด้วยชื่อไทย'); const s = v && A.STYLES[v.style]; ok(!s.fw || A.FX.WIND[s.fw], `${v.style} ไม่มีสัญญาณ ${s.fw}`); ok(A.FX.HIT[s.fa], `${v.style} ไม่มีรอยตี ${s.fa}`); } }
    ok(want.length === zones.length * 5, 'ต้องมีโซนละ 5 ตัว'); for (const s of Object.keys(A.STYLES)) ok(oldStyles.has(s) || /^z1[345]_/.test(s), 'ท่าใหม่ต้องขึ้นต้นด้วยเลขโซน ' + s); for (const k of Object.keys(A.DEFS)) ok(!old.has(k), 'ชื่อชนกับมอนเดิม ' + k);
    return `${want.length} ตัว ${want.reduce((a, m) => a + m.skills.length, 0)} ท่า`;
  });
  sec('ตัวซุ่มและเจ้าถิ่น: ทุกสกิลดูไม่ซ้ำกันในตัวเดียว', () => { for (const m of want.filter(x => x.kind !== 'normal')) { const k = m.skills.map(s => { const v = A.move(A.DEFS[m.name], data(m), s); return v.style + v.color; }); ok(new Set(k).size === k.length, `${m.name} ท่าซ้ำ ${k}`); } });
  sec('ขนาดบนแมพตามไกด์ (ตัวเอกสูง 120)', () => { const R = { normal: [80, 120], elite: [140, 172], miniboss: [175, 225] }; for (const m of want) { const h = A.DEFS[m.name].h * A.SIZE[m.kind], [a, b] = m.role === 'ฝูง' ? [45, 72] : R[m.kind]; ok(h >= a && h <= b, `${m.name} สูง ${h.toFixed(0)} ควร ${a}–${b}`); } });
  sec('เวลา: ง้างแล้วโดนตรงเวลาเตือน ไม่ว่าเฟรมเรตเท่าไร', () => {
    let worst = 0; for (const fps of [20, 60, 144]) for (const set of sets) for (const name of set.names) for (const s of keys(W.mob(name))) { const m = set.make(name), mv = A.move(m.D, m.data, s), hits = []; let t = 0, end = null; m.on('hit', e => hits.push([t, e])).on('end', () => { end = t; }); m.play('windup', { skill: s }); while (t < mv.tele + mv.atk + 1) { t += 1 / fps; m.update(1 / fps); } const w = mv.tele || A.STRIKE; ok(hits.length === mv.hits[0], `${name} ${s} โดน ${hits.length} ครั้ง ควร ${mv.hits[0]}`); if (hits[0]) { const e = Math.abs(hits[0][0] - w); worst = Math.max(worst, e); ok(e <= 1 / fps + 1e-6, `${name} ${s} โดนที่ ${hits[0][0]} ควร ${w}`); } ok(end !== null && (!m.busy || (mv.style === 'bomb' && m.dead)), `${name} ${s} ไม่กลับท่าพัก`); }
    return `คลาดมากสุด ${(worst * 1000).toFixed(0)} ms (1 เฟรมที่ 20 fps)`;
  });
  sec('ตาย: ส่ง dead ครั้งเดียว และหันได้ 4 ทิศ', () => { for (const set of sets) for (const name of set.names) { const m = set.make(name); let dead = 0; m.on('dead', () => dead++); for (const [a, f, v] of DIRS) { m.face(a); ok(m.flip === f && m.view === v, `${name} ทิศ ${a}`); } m.play('die'); m.play('walk').play('windup'); for (let i = 0; i < 180; i++) m.update(1 / 60); ok(dead === 1 && m.clip === 'die', name + ' ตายครั้งเดียว'); } });
  sec('วาดได้ทุกท่า ทุกทิศ ทุกช่วงเวลา ไม่มีเลขเสีย', () => {
    let frames = 0; for (const m of want) { const D = A.DEFS[m.name], d = data(m), g = ctx(), p = new A.Pen(g); for (const s of keys(m)) { const st = A.move(D, d, s).style; for (const at in A.ATOMS) for (const v of [1, -1]) for (let i = 0; i <= 8; i++) for (const halo of m.kind === 'miniboss' ? [null] : [null, '#ffcf4a']) { p.halo = halo; p.begin(); const b = g.S.draws; D.draw(p, A.pose(D, at, i / 8, st), v); frames++; ok(g.S.draws - b > 5, `${m.name} ${at} ว่าง`); for (const k of ['tip', 'top', 'mouth']) ok(p.marks[k] && p.marks[k].every(Number.isFinite), `${m.name} ไม่มีจุด ${k}`); if (m.kind === 'miniboss') ok(g.S.draws - b < 620, `${m.name} วาด ${g.S.draws - b} คำสั่ง มากไป`); } } ok(g.S.nan === 0 && g.S.depth === 0, `${m.name} เลขเสีย ${g.S.nan} save ค้าง ${g.S.depth}`); }
    for (const set of sets) for (const nm of set.names) for (const [a] of DIRS) { const m = set.make(nm).face(a), g = ctx(); m.status(['ไหม้', 'แข็ง', 'พิษ', 'มึน', 'ช้า', 'หลับ', 'คำสาป', 'เลือดไหล', 'ตรึง', 'ตาบอด']); for (const s of [...keys(m.data.skills ? W.mob(nm) : {}), 'hurt', 'die']) { m.play(s); for (let i = 0; i < 90; i++) { m.phase(1 + i % 3).hp(1 - i / 90); m.update(1 / 15); m.draw(g, 0, 0, 1); frames++; } } ok(g.S.nan === 0 && g.S.depth === 0, `${nm} draw ${g.S.nan} ${g.S.depth}`); }
    return `${frames.toLocaleString('en-US')} ภาพ`;
  });
  sec('เจ้าถิ่นหน้าตาเปลี่ยนเมื่อเลือดต่ำกว่าครึ่งหรือเฟส 2 และมีของขยับแม้ยืนนิ่ง', () => {
    const shot = (D, ph, hp, t, v) => { const g = ctx(), p = new A.Pen(g); A.NOW = () => t; g.S.log = []; p.begin(); D.draw(p, Object.assign(A.pose(D, 'idle', 0.3, ''), { phase: ph, hp }), v); delete A.NOW; return g.S.log.join(); };
    for (const m of want.filter(x => x.kind === 'miniboss')) { const D = A.DEFS[m.name]; for (const v of [1, -1]) { const base = shot(D, 1, 1, 1, v); ok(base !== shot(D, 1, 1, 1.4, v), `${m.name} ไม่มีของขยับ ${v}`); if (v > 0) { ok(base !== shot(D, 1, 0.4, 1, v), m.name + ' เลือดต่ำไม่เปลี่ยน'); ok(base !== shot(D, 2, 1, 1, v), m.name + ' เฟส 2 ไม่เปลี่ยน'); ok(base === shot(D, 1, 0.8, 1, v), m.name + ' เปลี่ยนเร็วไป'); } } }
  });
  sec('กรอบภาพครบทุกช่วงท่าของตัวที่อบเป็นแผ่น', () => { let c = 0; for (const set of sets) for (const nm of set.names) { const m = W.mob(nm); if (m.kind === 'miniboss') continue; for (const [a, s] of set.sheets(A.DEFS[nm]).atoms(data(m))) { const b = A.BOXES[nm] && A.BOXES[nm][a + '|' + s]; c++; ok(b && b.length === 4 && b[2] > b[0] && b[3] > b[1], `${nm} ${a}|${s} ไม่มีกรอบ ให้รัน tools/build_boxes.py`); } } return c + ' กรอบ'; });
  console.log(`\nตรวจ ${n.toLocaleString('en-US')} จุด ไม่ผ่าน ${bad}`); process.exit(bad ? 1 : 0);
})();
