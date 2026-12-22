// เทสต์เอฟเฟกต์สกิล: node design/vfx/test/run.js
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process'), load = require('./harness.js');
const ROOT = path.join(__dirname, '../../..'), PI = Math.PI; let fail = 0;
const say = (ok, name, note = '') => { console.log((ok ? 'ผ่าน   ' : 'ไม่ผ่าน ') + name + (note ? '  (' + note + ')' : '')); if (!ok) fail++; };
const same = (a, b) => a.length === b.length && Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.byteLength), Buffer.from(b.buffer, b.byteOffset, b.byteLength)) === 0;
const SHOTS = /shoot|chain|field/, extra = f => ({ dur: f === 'field' ? 2 : 0, travel: f === 'shoot' ? 0.2 : 0 });

{ // 1 วิธีเรียกเดิม (ไม่มี angle) ต้องวาดเหมือนไฟล์ก่อนแก้ทุกจุด
  const A = load(path.join(__dirname, 'legacy_46_vfx.js.gz')), B = load(), bad = []; let n = 0;
  for (const id in B.V.gems) if (A.V.gems[id]) for (const dir of [1, -1]) {        // เจมที่เพิ่มทีหลังไม่มีในไฟล์เก่า จึงไม่มีอะไรให้เทียบ
    let ok = true; for (const h of [A, B]) { h.V.clear(h.W); h.W.player = { x: 600, z: 100, face: dir }; const f = h.V.gems[id].form, T = { x: 600 + dir * 170, z: 130 }; h.V.cast(h.W, { id: 'G' + id }, { x: 600, z: 100, tx: T.x, tz: T.z, target: T, self: false, r: 140, pts: f === 'chain' ? [[T.x, T.z], [T.x + 60, 90], [T.x + 90, 150]] : null, ...extra(f) }); }
    for (let i = 0; i < 40; i++) { A.V.step(A.W, 1 / 30); B.V.step(B.W, 1 / 30); for (const l of [0, 1]) if (!same(A.layer(l), B.layer(l))) ok = false; }
    n++; if (!ok) bad.push(id + (dir > 0 ? ' ขวา' : ' ซ้าย'));
  }
  say(!bad.length && n === 460, 'เรียกแบบเดิมได้ภาพเดิมทุกจุด', `${n} แบบ ต่าง ${bad.length} ${bad.slice(0, 5)}`);
}

const h = load(null, true), V = h.V, W = h.W; V.midLayer = true;
const cast = (id, d, o = {}) => { const a = d * PI / 4, f = V.gems[id].form, T = { x: Math.cos(a) * 200, z: Math.sin(a) * 200 }; V.clear(W); W.player = { x: 0, z: 0, face: Math.cos(a) < -0.02 ? -1 : 1 }; return V.cast(W, { id: 'G' + id }, { x: 0, z: 0, tx: T.x, tz: T.z, target: T, angle: a, from: { x: Math.cos(a) * 60, y: Math.sin(a) * 60, z: 70 }, pts: f === 'chain' ? [[T.x, T.z], [T.x + 90, T.z], [T.x, T.z + 90]] : null, ...extra(f), ...o }); };
const each = (v, f) => { for (let i = 0; i < v.length; i += 11) f(v[i] * h.UN - 640, -v[i + 1] * h.UN - 400, v[i + 6]); };

{ // 2 ครบ 240 เจม 8 ทิศ ไม่พัง ไม่มีค่าเพี้ยน ไม่ว่าง ไม่ล้นที่เก็บจุด
  const bad = []; let mx = 0, n = 0, t0 = process.hrtime.bigint();
  for (const id in V.gems) for (let d = 0; d < 8; d++) try { cast(id, d); let any = 0; for (let i = 0; i < 45; i++) { V.step(W, 1 / 30); for (const l of [0, 'mid', 1]) { const v = h.layer(l); n++; any += v.length; mx = Math.max(mx, v.length / 11); for (let k = 0; k < v.length; k += 11) if (!isFinite(v[k]) || !isFinite(v[k + 1]) || Math.abs(v[k]) > 60) { bad.push(id + ' ทิศ ' + d); break; } } } if (!any) bad.push(id + ' ว่าง ทิศ ' + d); } catch (e) { bad.push(id + ' ' + e.message); }
  say(!bad.length && Object.keys(V.gems).length === 247, '240 เจมกับภาพปฏิกิริยา 7 แบบ × 8 ทิศ วาดได้ครบ', `จุดมากสุดต่อชั้น ${mx} จาก 72000, ${(Number(process.hrtime.bigint() - t0) / 1e6 / n).toFixed(2)} ms ต่อชั้น ${[...new Set(bad)].slice(0, 5)}`);
  say(mx < 72000, 'จุดไม่ล้นที่เก็บ');
}
{ // 3 จังหวะโดน ภาพต้องไปทางที่เล็ง: จุดกลางของภาพยิง/ฟัน/พุ่งในทุกทิศ เทียบกับมุมบนจอ
  const bad = []; let n = 0;
  for (const id in V.gems) { const f = V.gems[id].form; if (!/^(shoot|beam|cone|slash|thrust|dash|fist|hook|return|iai)$/.test(f) || (V.gems[id].p || {}).sky) continue;
    for (let d = 0; d < 8; d++) { const c = cast(id, d), a = d * PI / 4; while (c.t < c.K.h + 0.02) V.step(W, 1 / 60); let x = 0, y = 0, k = 0; for (const l of ['mid', 1]) each(h.layer(l), (u, v, al) => { x += u * al; y += (v + 75) * al; k += al; }); n++; const u = Math.cos(a), w = Math.sin(a) / 2; if (!(k > 0) || (x / k * u + y / k * w) / Math.hypot(u, w) < 15) bad.push(`${id} ${f} ทิศ ${d}`); } }
  say(!bad.length, 'ภาพไปทางที่เล็งครบทุกทิศ', `${n} แบบ พลาด ${bad.length} ${bad.slice(0, 6)}`);
}
{ // 4 เล็งขึ้นจอ ภาพต้องอยู่หลังตัวละคร, เล็งลงจอ ต้องอยู่หน้า
  const cnt = (id, d) => { const c = cast(id, d), r = [0, 0]; while (c.t < c.K.h + 0.02) V.step(W, 1 / 60); ['mid', 1].forEach((l, i) => { r[i] = h.layer(l).length; }); return r; }, bad = [];
  for (const id of ['013', '021', '042', '065', '046', '060', '182', '112']) { const u = cnt(id, 6), w = cnt(id, 2); if (!(u[0] > u[1] * 3) || w[0]) bad.push(id + ' ' + u + ' / ' + w); }
  say(!bad.length, 'เล็งขึ้นอยู่หลังตัว เล็งลงอยู่หน้าตัว', bad.join(' ; '));
}
{ // 5 จุดเริ่มย้ายตามปลายอาวุธ
  const near = (len, d) => { const c = cast('042', d, { from: { x: Math.cos(d * PI / 4) * len, y: Math.sin(d * PI / 4) * len, z: 70 } }); while (c.t < c.K.hs[0] - 0.03) V.step(W, 1 / 60); let m = 1e9; for (const l of ['mid', 1]) each(h.layer(l), (x, y, al) => { if (al > 0.9) m = Math.min(m, x * Math.cos(d * PI / 4) + (y + 70) * Math.sin(d * PI / 4)); }); return m; };
  const r = [0, 2].map(d => near(130, d) - near(40, d)); say(r[0] > 60 && r[1] > 25, 'ลำแสงเริ่มจากปลายอาวุธ', 'ยาวขึ้น 90 จุดเริ่มเลื่อน ' + r.map(x => x.toFixed(0)) + ' px (ขวา, ลง)');
}
{ // 6 ใช้ 9 สกิลพร้อมกัน แล้วไฟล์เกมตรงกับต้นฉบับ
  V.clear(W); const ids = ['018', '075', '164', '175', '070', '067', '053', '220', '168']; W.player = { x: 0, z: 0, face: 1 }; ids.forEach((id, i) => { const a = i * PI / 4, T = { x: Math.cos(a) * 200, z: Math.sin(a) * 200 }; V.cast(W, { id: 'G' + id }, { x: 0, z: 0, tx: T.x, tz: T.z, target: T, angle: a, r: 200, dur: 3 }); });
  let mx = 0, t = 0; for (let i = 0; i < 60; i++) { V.step(W, 1 / 60); const s = process.hrtime.bigint(); for (const l of [0, 'mid', 1]) mx = Math.max(mx, h.layer(l).length / 11); t = Math.max(t, Number(process.hrtime.bigint() - s) / 1e6); } say(mx < 72000, '9 สกิลซ้อนกันไม่ล้น', `จุดมากสุด ${mx}, คิดภาพนานสุด ${t.toFixed(1)} ms ต่อเฟรม`);
  const f = path.join(ROOT, 'game/src/46_vfx.js'), was = fs.readFileSync(f); try { execFileSync('python3', [path.join(__dirname, '../src/build_game.py')], { cwd: path.join(__dirname, '../src'), stdio: 'pipe' }); const now = fs.readFileSync(f); say(was.equals(now), '46_vfx.js ตรงกับที่ประกอบจาก design/vfx/src'); } catch (e) { console.log('ข้าม     เทียบไฟล์ประกอบ (ไม่มี python3)'); } finally { fs.writeFileSync(f, was); }
}
console.log(fail ? `\nไม่ผ่าน ${fail} ข้อ` : '\nผ่านทั้งหมด'); process.exit(fail ? 1 : 0);
