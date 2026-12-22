// เทสต์มอนโลกเปิด โซน 1–3 แบบเดียวกับ game/mobs/test/run.js   ใช้: node game/world/mobs/set1/test/run.js [โซน]
'use strict';
const fs = require('fs'), path = require('path');
globalThis.OffscreenCanvas = class { constructor(w, h) { this.width = w; this.height = h; this.g = ctx(); } getContext() { return this.g; } transferToImageBitmap() { return this; } };
// ลำดับโหลดเดียวกับเกม: ท่า ปากกา เอฟเฟกต์ รายชื่อโลกเปิด ภาพ แล้วตัวเล่น
const G = path.join(__dirname, '../../../..'); for (const f of ['mobs/src/moves', 'mobs/src/pen', 'mobs/src/fx', 'world/src/mobs', 'world/mobs/roster', 'world/mobs/art_z01', 'world/mobs/art_z02', 'world/mobs/art_z03', 'mobs/src/mobs']) require(path.join(G, f));
const A = globalThis.AldriaMobs, W = globalThis.AldriaWorld, ZONES = [1, 2, 3], src = ZONES.flatMap(z => W.MOBS[z]);
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; if (bad < 40) console.log('  ไม่ผ่าน:', m); } };
const part = Number(process.argv[2] || 0), pick = d => !part || d === part; // ใส่เลขโซน = ตรวจแค่โซนนั้น ไม่ใส่ = ครบ 15 ตัว
const sec = (t, f) => { const b = bad; const x = f(); console.log(b === bad ? 'ผ่าน   ' : 'ไม่ผ่าน', t + (x ? ' — ' + x : '')); };
// กระดานวาดปลอม: รับทุกคำสั่ง จดว่าวาดกี่ครั้ง และจับพิกัดที่เป็น NaN
function ctx() {
  const I = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse() { return I; }, multiply() { return I; } }, S = { draws: 0, depth: 0, nan: 0 };
  return new Proxy({ S, globalAlpha: 1 }, { get: (o, k) => k in o ? o[k] : k === 'getTransform' ? () => I : (...a) => { if (a.some(x => typeof x === 'number' && !Number.isFinite(x))) S.nan++; if (k === 'save') S.depth++; if (k === 'restore') S.depth--; if (k === 'fill' || k === 'stroke' || k === 'drawImage') S.draws++; }, set: (o, k, v) => { o[k] = v; return true; } });
}
globalThis.Path2D = class { constructor(d) { if (/NaN|undefined|Infinity/.test(d)) throw new Error('เส้นเสีย ' + d.slice(0, 80)); } };
const want = src.filter(m => pick(m.zone));

(async () => {
  sec('ชื่อ ชนิด และท่าครบตาม roster.js', () => {
    ok(src.length === 15, 'ต้องมี 15 ตัว');
    for (const m of want) { const d = A.DATA.find(x => x.name === m.name), D = A.DEFS[m.name]; ok(d && d.kind === m.kind && d.dungeon === 'zone' + m.zone, 'ข้อมูล ' + m.name); ok(D, 'ไม่มีภาพ ' + m.name); if (!D || !d) continue; for (const k of m.skills) { const v = A.move(D, d, k), t = W.SKILLS[k]; ok(v && A.STYLES[v.style], `${m.name} ไม่มีท่า ${k}`); ok(v && v.tele === t[1], `${m.name} ${k} เวลาเตือนไม่ตรง`); ok(v && v.color, `${m.name} ${k} ไม่มีสี`); ok(A.move(D, d, t[0]).key === k, 'เรียกด้วยชื่อไทย'); ok(v && (!A.STYLES[v.style].fw || A.FX.WIND[A.STYLES[v.style].fw]) && A.FX.HIT[A.STYLES[v.style].fa], `${m.name} ${k} ไม่มีสัญญาณหรือรอยตี`); } ok(A.move(D, d, 'ไม่มีท่านี้') === null, 'ท่าที่ไม่มี'); if (m.kind !== 'miniboss') { const sh = new A.MobSet('zone' + m.zone, 1).sheets(D), B = (A.BOXES || {})[m.name] || {}; for (const [a, s] of sh.atoms(d)) ok(B[a + '|' + s], `${m.name} ไม่มีกรอบ ${a}|${s} รัน build_boxes.py`); } }
    for (const n of Object.keys(A.DEFS)) ok(src.some(m => m.name === n), 'ภาพเกิน ' + n);
    ok(!(A.move(A.DEFS['กัปตันเต่าเกาะปืนใหญ่'], A.DATA.find(d => d.name === 'กัปตันเต่าเกาะปืนใหญ่'), 'bomb') || {}).style.startsWith('bomb'), 'เต่าวางระเบิดแล้วต้องไม่ตาย');
    return `${want.length} ตัว ${want.reduce((a, m) => a + m.skills.length, 0)} ท่า`;
  });
  sec('มินิบอสและบอส: แต่ละสกิลมีท่าหรือสัญญาณไม่ซ้ำกันในตัวเดียว', () => { for (const m of want.filter(x => x.kind !== 'normal')) { const d = A.DATA.find(x => x.name === m.name), k = m.skills.map(s => { const v = A.move(A.DEFS[m.name], d, s); return v.style + v.color; }); ok(new Set(k).size === k.length, `${m.name} ท่าซ้ำ ${k}`); } });
  const sets = [], first = await A.load('zone1'); for (const z of ZONES) if (pick(z)) sets.push(await A.load('zone' + z));
  sec('เวลา: ง้างแล้วโดนตรงเวลาเตือน ไม่ว่าเฟรมเรตเท่าไร', () => {
    let worst = 0;
    for (const fps of [20, 60, 144]) for (const set of sets) for (const name of set.names) for (const s of ['melee', ...A.DATA.find(x => x.name === name).skills.map(x => x.key)]) {
      const m = set.make(name), mv = A.move(m.D, m.data, s), hits = []; let t = 0, end = null; m.on('hit', e => hits.push([t, e])).on('end', () => { end = t; }); m.play('windup', { skill: s }); const lim = mv.tele + mv.atk + 1;
      while (t < lim) { t += 1 / fps; m.update(1 / fps); }
      const w = mv.tele || A.STRIKE; ok(hits.length === mv.hits[0], `${name} ${s} โดน ${hits.length} ครั้ง ควร ${mv.hits[0]}`); if (hits[0]) { const e = Math.abs(hits[0][0] - w); worst = Math.max(worst, e); ok(e <= 1 / fps + 1e-6, `${name} ${s} โดนที่ ${hits[0][0]} ควร ${w}`); } ok(end !== null && (!m.busy || (mv.style === 'bomb' && m.dead)), `${name} ${s} ไม่กลับท่าพัก`);
    }
    return `คลาดมากสุด ${(worst * 1000).toFixed(0)} ms (1 เฟรมที่ 20 fps)`;
  });
  sec('คำสั่ง: dur, chain, stop, ตีซ้อนเจ็บ, ตาย, ทิศ, สถานะ', () => {
    const set = first, m = set.make(set.names[1]); let hits = 0, dead = 0; m.on('hit', () => hits++).on('dead', () => dead++);
    const run = (s, f) => { for (let i = 0; i < s * 60; i++) { m.update(1 / 60); if (f) f(); } };
    m.play('windup', { dur: 0.8 }); run(0.75); ok(hits === 0 && m.clip === 'windup', 'ง้างตาม dur'); m.play('hurt'); ok(m.clip === 'windup', 'เจ็บต้องไม่ขัดท่าง้าง'); run(0.1); ok(hits === 1, 'โดนหลังง้าง'); run(1);
    m.play('windup', { dur: 0.3, chain: false }); run(1); ok(hits === 1 && m.clip === 'windup', 'chain:false ค้างท่าง้าง'); m.stop(); ok(!m.busy, 'stop'); m.play('walk'); run(0.1); ok(m.clip === 'walk', 'เดิน'); m.play('attack', { skill: 'poison_pool' }); run(1.5); ok(hits === 2 && m.clip === 'walk', 'ตีแล้วกลับไปเดิน');
    const dirs = [[0.7, 1, 1], [2.4, -1, 1], [-2.4, -1, -1], [-0.7, 1, -1]]; for (const [a, f, v] of dirs) { m.face(a); ok(m.flip === f && m.view === v, 'ทิศ ' + a); }
    m.status(['ไหม้', 'แช่แข็ง', 'มึน', 'ไม่รู้จัก']); ok(m.fx.join() === 'burn,freeze,stun', 'สถานะ'); m.status([]); ok(!m.fx.length, 'ล้างสถานะ');
    ok(set.make(set.names[0], { size: 0.5 }).h === set.make(set.names[0]).h / 2, 'size'); ok(m.r > 5 && m.h > 20, 'r h'); m.play('die'); m.play('walk').play('windup'); run(1.5); ok(dead === 1 && m.clip === 'die', 'ตายครั้งเดียว'); let threw = 0; try { set.make('ไม่มี'); } catch (e) { threw++; } try { set.make(set.names[0]).play('windup', { skill: 'x' }); } catch (e) { threw++; } ok(threw === 2, 'ชื่อผิดต้อง throw');
  });
  sec('วาดได้ทุกท่า ทุกทิศ ทุกช่วงเวลา ไม่มีเลขเสีย', () => {
    let frames = 0; for (const x of want) { const D = A.DEFS[x.name], d = A.DATA.find(q => q.name === x.name), g = ctx(), p = new A.Pen(g); for (const s of ['melee', ...x.skills]) { const st = A.move(D, d, s).style; for (const at in A.ATOMS) for (const v of [1, -1]) for (const u of [0, 0.5, 1]) { p.begin(); const b = g.S.draws; D.draw(p, A.pose(D, at, u, st), v); frames++; ok(g.S.draws - b > 5, `${x.name} ${at} ว่าง`); for (const k of ['tip', 'top']) ok(p.marks[k], `${x.name} ไม่มีจุด ${k}`); } } ok(g.S.nan === 0 && g.S.depth === 0, `${x.name} เลขเสีย ${g.S.nan} save ค้าง ${g.S.depth}`); }
    // วาดผ่าน Mob จริงของตัวที่วาดสด รวมเอฟเฟกต์และสถานะ
    for (const set of sets) for (const nm of set.names) { const m = set.make(nm); const g = ctx(); m.status(['ไหม้', 'แข็ง', 'พิษ', 'มึน', 'ช้า', 'หลับ', 'คำสาป', 'เลือดไหล', 'ตรึง', 'ตาบอด']); for (const s of ['melee', ...m.data.skills.map(q => q.key), 'die']) { m.play(s); for (let i = 0; i < 90; i++) { m.phase(1 + i % 3).hp(1 - i / 90); m.update(1 / 15); m.draw(g, 0, 0, 1); frames++; } } ok(g.S.nan === 0 && g.S.depth === 0, `${nm} draw ${g.S.nan} ${g.S.depth}`); }
    return `${frames.toLocaleString('en-US')} ภาพ`;
  });
  sec('เจ้าถิ่นหน้าตาเปลี่ยนเมื่อเลือดต่ำกว่าครึ่ง', () => { for (const x of want.filter(m => m.kind === 'miniboss')) { const count = (ph, hp) => { const g = ctx(), p = new A.Pen(g), P = A.pose(A.DEFS[x.name], 'idle', 0.3, ''); p.begin(); P.phase = ph; P.hp = hp; A.CLOCK = 5; A.DEFS[x.name].draw(p, P, 1); A.CLOCK = undefined; return g.S.draws; }; const a = count(1, 1); ok(a !== count(1, 0.4), x.name + ' ไม่เปลี่ยนตาม hp'); ok(a !== count(2, 1), x.name + ' ไม่เปลี่ยนตาม phase'); ok(a < 520, x.name + ' วาดหนักไป ' + a); } });
  console.log(`\nตรวจ ${n.toLocaleString('en-US')} จุด ไม่ผ่าน ${bad}`); process.exit(bad ? 1 : 0);
})();
