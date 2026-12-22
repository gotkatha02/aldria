// node game/mobs/test.js [ดัน...]: ทุกตัว ทุกท่า ทุกสกิล ทุกเฟส ปั้นได้ ชื่อตรงกับ monsters.json ไม่เกินจำนวนรูปทรง สูงตาม h และเฟรมเดิมได้ภาพเดิม
const fs = require('fs'), path = require('path'), at = (...p) => path.join(__dirname, ...p); for (const f of ['model', 'render']) require(at('../heroes/src', f + '.js')); require('./src/kit.js');
const A = globalThis.AldriaMobs, H = globalThis.AldriaHeroes, DATA = JSON.parse(fs.readFileSync(at('../../design/monsters/monsters.json'), 'utf8')), want = process.argv.slice(2).map(Number), M = new H.Model(); let bad = 0, n = 0; const fail = (...a) => { bad++; if (bad < 30) console.log('  ผิด:', ...a); };
for (let d = 1; d <= 7; d++) if (!want.length || want.includes(d)) for (let i = 1; i <= 6; i++) {
  const f = at('d' + d, i + '.js'); if (!fs.existsSync(f)) continue; const had = new Set(Object.keys(A.kinds)); require(f); const name = Object.keys(A.kinds).find(k => !had.has(k)), k = A.kinds[name], data = DATA.monsters.find(m => m.name === name && m.dungeon === d); if (!data) { fail('ดัน', d, 'ไฟล์', i, 'ชื่อไม่ตรงกับ monsters.json:', name); continue; }
  const h = A.measure(name, {}).height; let most = 0; if (Math.abs(h / k.h - 1) > 0.15) fail(name, 'สูงจริง', Math.round(h), 'แต่ตั้ง h ไว้', k.h);
  for (const [clip, skills] of [['idle', [null]], ['walk', [null]], ['hurt', [null]], ['die', [null]], ['windup', [null, ...data.skills.map(q => q.key)]], ['attack', [null, ...data.skills.map(q => q.key)]]]) for (const skill of skills) for (let phase = 1; phase <= (data.kind === 'boss' ? k.phases || 3 : 1); phase++) for (let u = 0; u < 1.001; u += 0.1) {
    const s = { clip, u, skill, phase, hp: 1.2 - phase * 0.3 }, shot = () => { A.model(M, name, s, 1); return M.b.slice(0, M.n * 32).join(); }, a = shot(); n++; most = Math.max(most, M.n); if (/NaN|Infinity/.test(a)) fail(name, clip, skill, u.toFixed(1), 'ตัวเลขเสีย'); if (M.n > 319) fail(name, clip, 'รูปทรงเกิน 319'); if (a !== shot()) fail(name, clip, 'เฟรมเดิมได้ภาพไม่เหมือนเดิม (ห้ามใช้เวลาจริงหรือสุ่ม)');
  }
  console.log('ดัน ' + d + ' | ' + name + ' | สูง ' + Math.round(h) + ' | รูปทรงมากสุด ' + most);
}
console.log(bad ? 'ไม่ผ่าน ' + bad + ' ข้อ' : 'ผ่านทั้งหมด ' + n + ' เฟรม'); process.exit(bad ? 1 : 0);
