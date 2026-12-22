// เทสต์มอนโซน 7–9 แบบเดียวกับ game/mobs/test/run.js   ใช้: node game/world/mobs/set3/test/run.js
'use strict';
const fs = require('fs'), path = require('path');
globalThis.OffscreenCanvas = class { constructor(w, h) { this.width = w; this.height = h; this.g = ctx(); } getContext() { return this.g; } transferToImageBitmap() { return this; } };
function ctx() {
  const I = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse() { return I; }, multiply() { return I; } }, S = { draws: 0, depth: 0, nan: 0 };
  return new Proxy({ S, globalAlpha: 1 }, { get: (o, k) => k in o ? o[k] : k === 'getTransform' ? () => I : (...a) => { if (a.some(x => typeof x === 'number' && !Number.isFinite(x))) S.nan++; if (k === 'save') S.depth++; if (k === 'restore') S.depth--; if (k === 'fill' || k === 'stroke' || k === 'drawImage') S.draws++; }, set: (o, k, v) => { if (typeof v === 'number' && !Number.isFinite(v)) S.nan++; o[k] = v; return true; } });
}
globalThis.Path2D = class { constructor(d) { if (/NaN|undefined|Infinity/.test(d)) throw new Error('เส้นเสีย ' + d.slice(0, 80)); } };
const { FILES, R } = require('../tools/page.js'); for (const f of FILES) require(path.join(R, f));
const A = globalThis.AldriaMobs, W = globalThis.AldriaWorld, ZONES = [7, 8, 9], want = ZONES.flatMap(z => W.MOBS[z]);
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; if (bad < 40) console.log('  ไม่ผ่าน:', m); } };
const sec = (t, f) => { const b = bad, x = f(); console.log(b === bad ? 'ผ่าน   ' : 'ไม่ผ่าน', t + (x ? ' — ' + x : '')); };
(async () => {
  sec('ชื่อและท่าครบตาม roster.js', () => {
    ok(want.length === 15, 'ต้องมี 15 ตัว'); for (const m of want) { const D = A.DEFS[m.name], d = A.DATA.find(x => x.name === m.name); ok(D, 'ไม่มีภาพ ' + m.name); if (!D) continue; ok(D.name === m.name, 'name ' + m.name); for (const k of ['melee', ...m.skills]) { const v = A.move(D, d, k); ok(v && A.STYLES[v.style] && v.color, `${m.name} ไม่มีท่า ${k}`); if (k !== 'melee' && v) ok(v.tele === W.SKILLS[k][1], `${m.name} ${k} เวลาเตือน`); } }
    for (const z of ZONES) { const s = fs.readFileSync(path.join(R, `world/mobs/art_z0${z}.js`), 'utf8'), names = [...s.matchAll(/^ {2}def\('([^']+)'/gm)].map(x => x[1]); ok(names.join() === W.MOBS[z].map(m => m.name).join(), 'ไฟล์โซน ' + z + ' ชื่อไม่ตรง ' + names); }
    return `${want.length} ตัว ${want.reduce((a, m) => a + m.skills.length, 0)} ท่า`;
  });
  sec('ตัวซุ่มและเจ้าถิ่น: แต่ละสกิลมีท่าหรือสีไม่ซ้ำกัน', () => { for (const m of want.filter(x => x.kind !== 'normal')) { const d = A.DATA.find(x => x.name === m.name), k = m.skills.map(s => { const v = A.move(A.DEFS[m.name], d, s); return v.style + v.color; }); ok(new Set(k).size === k.length, m.name + ' ท่าซ้ำ'); } });
  sec('กรอบภาพครบทุกช่วงท่าของตัวที่อบเป็นแผ่น', () => { const sh = new A.MobSet('zone7', 1).sheets(A.DEFS[want[0].name]); for (const m of want.filter(x => x.kind !== 'miniboss')) { sh.D = A.DEFS[m.name]; for (const [a, s] of sh.atoms(A.DATA.find(x => x.name === m.name))) { const b = A.BOXES[m.name] && A.BOXES[m.name][a + '|' + s]; ok(b && b.every(Number.isFinite) && b[2] > b[0] && b[3] > b[1], `${m.name} ไม่มีกรอบ ${a}|${s} ให้รัน tools/boxes.js`); } } });
  const sets = []; for (const z of ZONES) sets.push(await A.load('zone' + z));
  sec('เวลา: ง้างแล้วโดนตรงเวลาเตือน ไม่ว่าเฟรมเรตเท่าไร', () => {
    let worst = 0; for (const fps of [20, 60, 144]) for (const set of sets) for (const name of set.names) for (const s of ['melee', ...A.DATA.find(x => x.name === name).skills.map(x => x.key)]) {
      const m = set.make(name), mv = A.move(m.D, m.data, s), hits = []; let t = 0, end = null; m.on('hit', () => hits.push(t)).on('end', () => { end = t; }); m.play('windup', { skill: s }); while (t < mv.tele + mv.atk + 1) { t += 1 / fps; m.update(1 / fps); }
      const w = mv.tele || A.STRIKE; ok(hits.length === mv.hits[0], `${name} ${s} โดน ${hits.length} ครั้ง`); const e = Math.abs(hits[0] - w); worst = Math.max(worst, e); ok(e <= 1 / fps + 1e-6, `${name} ${s} โดนที่ ${hits[0]} ควร ${w}`); ok(end !== null && (!m.busy || (mv.style === 'bomb' && m.dead)), `${name} ${s} ไม่กลับท่าพัก`);
    } return `คลาดมากสุด ${(worst * 1000).toFixed(0)} ms (1 เฟรมที่ 20 fps)`;
  });
  sec('วาดได้ทุกท่า ทุกทิศ ทุกช่วงเวลา ทุกระดับเลือด ไม่มีเลขเสีย', () => {
    let frames = 0, max = 0, who = ''; for (const m of want) { const D = A.DEFS[m.name], d = A.DATA.find(q => q.name === m.name), g = ctx(), p = new A.Pen(g); for (const s of ['melee', ...m.skills]) { const st = A.move(D, d, s).style; for (const at in A.ATOMS) for (const v of [1, -1]) for (const u of [0, 0.25, 0.5, 0.75, 1]) for (const hp of m.kind === 'miniboss' ? [1, 0.5, 0.2] : [1]) { p.begin(); const b = g.S.draws, P = A.pose(D, at, u, st); P.hp = hp; P.phase = hp < 0.5 ? 2 : 1; D.draw(p, P, v); frames++; const k = g.S.draws - b; if (k > max) { max = k; who = m.name; } ok(k > 5, `${m.name} ${at} ว่าง`); for (const q of ['tip', 'top', 'mouth']) ok(p.marks[q], `${m.name} ไม่มีจุด ${q}`); } } ok(g.S.nan === 0 && g.S.depth === 0, `${m.name} เลขเสีย ${g.S.nan} save ค้าง ${g.S.depth}`); }
    for (const set of sets) for (const nm of set.names) for (const ang of [0.7, 2.4, -2.4, -0.7]) { const m = set.make(nm), g = ctx(); m.face(ang).status(['ไหม้', 'แข็ง', 'พิษ', 'มึน', 'ช้า']); for (const s of ['melee', ...m.data.skills.map(q => q.key), 'hurt', 'die']) { m.play(s); for (let i = 0; i < 45; i++) { m.phase(1 + i % 3).hp(1 - i / 45); m.update(1 / 15); m.draw(g, 0, 0, 1); frames++; } } ok(g.S.nan === 0 && g.S.depth === 0, `${nm} draw ${g.S.nan} ${g.S.depth}`); }
    return `${frames.toLocaleString('en-US')} ภาพ มากสุด ${max} คำสั่งต่อภาพ (${who})`;
  });
  sec('เจ้าถิ่นหน้าตาเปลี่ยนเมื่อเลือดต่ำกว่าครึ่ง', () => { for (const m of want.filter(x => x.kind === 'miniboss')) { const D = A.DEFS[m.name], cols = hp => { const g = ctx(), L = new Set(), p = new A.Pen(g), ink = p.ink; p.ink = function (a, f, w, l) { if (f) L.add(f); return ink.call(this, a, f, w, l); }; const P = A.pose(D, 'idle', 0.3, ''); P.hp = hp; p.begin(); D.draw(p, P, 1); return L; }, a = cols(1), b = cols(0.4); ok([...b].filter(c => !a.has(c)).length >= 3, m.name + ' หน้าตาไม่เปลี่ยน'); } });
  console.log(`\nตรวจ ${n.toLocaleString('en-US')} จุด ไม่ผ่าน ${bad}`); process.exit(bad ? 1 : 0);
})();
