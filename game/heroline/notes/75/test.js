// test.js — ใบ 75: หมวกทุกใบบนตัวใหม่ ทุกทิศ ไม่เปิดเบราว์เซอร์   node game/heroline/notes/75/test.js
const vm = require('vm'), { worn, read } = require('../../tools/lib.js'), L = require('../../src'), H = globalThis.AldriaHeroes; globalThis.self = globalThis; for (const f of worn()) vm.runInThisContext(read(f), { filename: f });
const G = globalThis.AldriaGear, HATS = Object.entries(G.SETS).filter(([n, s]) => s.helmet), SINS = Object.keys(H.SINS); let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c && ++bad < 25) console.log('  ผิด:', t); }, fin = o => { for (let i = 0; i < o.length; i++) if (!Number.isFinite(o[i])) return false; return true; };
let most = 0, tall = [0, ''], kinds = {}; const pup = Object.create(L.Body.prototype);
HATS.forEach(([name], i) => {
  const h = L.create({ sin: SINS[i % 7] }); G.wear(h, { helmet: name }); ok(h.kit.hat && h.kit.top, 'ไม่ได้ใส่หมวก ' + name); const v = h.kit.hides; kinds[v] = (kinds[v] || 0) + 1; ok([0.5, 1, 2, 3].includes(v), 'ระดับซ่อนผม ' + name + ' ' + v); h.play('idle'); const P = L.poseOf(H, h, h.clip, 0.3, false);
  for (let k = 0; k < 12; k++) {
    const a = k * Math.PI / 6, ca = Math.cos(a), sa = Math.sin(a), box = h.kit.capRoom(P, ca, sa, 0, 0, [1e3, 1e3, -1e3, -1e3]), t = `${name} ทิศ ${k * 30}`; ok(fin(box) && box[2] > box[0] && box[2] - box[0] < 220 && box[3] - box[1] < 220, 'กรอบ ' + t + ' ' + box.map(Math.round)); const q = [...h.crowns.values()].pop(); ok(fin(q.b), 'เลขพัง ' + t); ok(q.n > 0 && q.n < H.MAX, 'จำนวนชิ้น ' + t); most = Math.max(most, q.n); if (-box[1] > tall[0]) tall = [-box[1], name];
    // หมวกต้องอยู่บนหัว: ห่างแกนหัวไม่เกิน 26 หน่วย (หัวรัศมี 15  หน้ากากข้างหัวกับวงแหวนหลังหัวอยู่ห่างกว่าหมวกปกติ) และขอบล่างลงมาถึงผม
    let lo = -999, x0 = 999, x1 = -999; for (let j = 0; j < q.n; j++) { const o = j * 32; if (q.b[o + 23] !== 1) continue; const y = -(q.b[o + 29] * 0.5 + q.b[o + 30] * 0.866) * L.CAPZ + q.y, x = q.b[o + 28] * L.CAPZ + q.x; lo = Math.max(lo, y + q.b[o + 31] * L.CAPZ); x0 = Math.min(x0, x); x1 = Math.max(x1, x); } ok(lo > -128, 'หมวกลอยเหนือหัว ' + t + ' ' + lo.toFixed(0)); ok(x0 < 26 && x1 > -26, 'หมวกเลื่อนออกข้าง ' + t);
  }
});
// ผมใต้หมวก: ทุกทรงทุกระดับยังมีหน้าม้าให้จำได้ และไม่มีปอยสูงพ้นหมวก
for (const sin of SINS) { const o = L.LOOKS && L.LOOKS[sin] || L.create({ sin }).lk; for (const hide of [0, 0.5, 1, 2]) { Object.assign(pup, { o: { style: o.style }, hide }); const R = pup.hair({ sway: 0, cape: [0, 0] }); ok(R.filter(q => Math.abs(q[2]) < 76 && q[1] > 50 && q[3] < 40).length >= 3, `หน้าม้าหาย ${sin} ระดับ ${hide}`); if (hide >= 1) ok(R.every(q => q[4] < 1.3 && q[3] < 45), `ผมทะลุหมวก ${sin} ระดับ ${hide}`); } }
// ตารางแก้รายใบ: ชื่อมีจริง ค่าอยู่ในช่วง
for (const [k, v] of Object.entries(L.CAPFIX)) { ok(G.SETS[k] && G.SETS[k].helmet, 'ไม่มีหมวก ' + k); if (v.s) ok(v.s > 1 && v.s <= 1.5, 'ขยายเกิน ' + k); if (v.eyes) ok(/^#[0-9a-f]{6}$/.test(v.glow) && v.eyes.every(e => e.length === 3), 'ตาเรือง ' + k); }
console.log(`หมวก ${HATS.length} แบบ (ระดับซ่อนผม ${Object.entries(kinds).map(q => q.join(':')).join(' ')}) ชิ้นมากสุด ${most} สูงสุด ${tall[0].toFixed(0)} ${tall[1]}`); console.log(bad ? `ไม่ผ่าน ${bad} จาก ${n}` : `ผ่านทั้งหมด ${n} ข้อ`); process.exit(bad ? 1 : 0);
