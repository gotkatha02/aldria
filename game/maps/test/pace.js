// เทสต์ตัวเลือกระดับภาพของตัววาด ด้วยเครื่องจำลองหลายแบบ (ไม่ต้องเปิดเบราว์เซอร์)
//   เวลาต่อเฟรม = js (ms คงที่) + fill (ms ต่อล้านพิกเซล)
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function (ok) {
  const ctx = { Math, performance: { now: () => 0 } }; ctx.self = ctx; vm.createContext(ctx); for (const f of ['src/config', 'src/grid', 'src/layouts', 'src/data', 'src/town', 'src/gen', 'src/nav', 'art/kit', 'art/mobs', 'view/render', 'view/cast']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f + '.js'), 'utf8'), ctx);
  const A = ctx.AldriaMaps, { MapRenderer, mulberry32 } = A; console.log('ตัวเลือกระดับภาพ และภาพมอนที่เก็บไว้ใช้ซ้ำ');
  const run = (js, fill, w, h, pr, warm, sway = 0, busy = () => 1) => {
    const R = Object.assign(Object.create(MapRenderer.prototype), { auto: true, quality: 1, win: { t: 0, n: 0 }, trial: null, good: 0, miss: 0, deny: {}, ok: [], w, h, pr, resize() {} }), rnd = mulberry32(5), cost = q => { const [d, live] = R.levels()[q]; return js + fill * w * h * d * d / 1e6 * (live ? 1.6 : 1); }; let t = 0, last = 1, late = 0, n = 0, up = 0, fell = 0, gap = 99, rise = 0;
    while (t < 90) { const ms = Math.max(16.7, cost(R.quality) * (0.8 + rnd() * 0.4) * (t < warm ? 2.2 : 1) * (1 + sway * Math.sin(t / 8)) * busy(t)); t += ms / 1000; R.pace(ms / 1000); if (R.quality !== last) { if (R.quality > last) { if (up && t - up < 3) fell = t; } else { if (fell) gap = Math.min(gap, t - fell); up = t; rise++; } last = R.quality; n++; if (t > 60) late++; } } return { q: R.quality, d: R.levels()[R.quality][0], fps: 1000 / Math.max(16.7, cost(R.quality)), n, late, gap, rise, calm: late <= 2 && n <= 9 };
  };
  const say = r => `ระดับ ${r.q} ${r.fps.toFixed(0)} fps เปลี่ยน ${r.n} ครั้ง`;
  { const a = run(4, 2, 1920, 1080, 1, 0), b = run(14, 2, 844, 390, 3, 6); ok('เครื่องแรงได้ภาพละเอียดสุด', a.q === 0 && b.q === 0 && a.calm && b.calm, say(a)); }
  { const r = run(9, 30, 844, 390, 3, 6); ok('ช้าเพราะพิกเซลเยอะ: ลดความละเอียดจนลื่น', r.fps > 33 && r.calm, say(r)); }
  { const r = run(36, 3, 844, 390, 3, 6); ok('ช้าเพราะอย่างอื่น: ไม่ทำให้ภาพเบลอฟรี', r.d >= 1.5 && r.calm, say(r)); }
  { const r = run(25, 1, 844, 390, 3, 6); ok('ช้านิดหน่อยเพราะอย่างอื่น: ไม่สลับไปมา', r.d >= 1.5 && r.calm, say(r)); }
  { const r = run(6, 13, 844, 390, 2, 3); ok('คอมไม่มีการ์ดจอ: แลกความคมเกินจอกับความลื่น', r.fps > 45 && r.calm, say(r)); }
  { const r = run(8, 4, 1280, 720, 1, 0, 0, t => t > 10 && t < 12 || t > 40 && t < 42 ? 5 : 1); ok('คอมสะดุดชั่วคราว 2 ครั้ง: กลับไปคมสุดเองทุกครั้ง', r.q === 0 && r.n >= 5, say(r)); }
  { const r = run(8, 4, 1280, 720, 1, 0, 0, t => t % 12 > 10 ? 5 : 1); ok('คอมสะดุดทุก 12 วิ: กลับไปคมห่างออกเรื่อยๆ', r.rise <= 4, say(r) + ` เพิ่มระดับ ${r.rise} ครั้งใน 90 วิ`); }
  { const r = run(45, 60, 844, 390, 2, 6); ok('ช้ามาก: ไม่สลับไปมา', r.d <= 1 && r.calm, say(r)); }
  { const r = run(15, 65, 844, 390, 2, 8, 0.25); ok('ความเร็วเครื่องแกว่ง 25%: ลองภาพคมขึ้นไม่สำเร็จแล้วเว้นอย่างน้อย 25 วิ', r.fps > 30 && r.gap > 25, say(r) + ` ลองซ้ำเร็วสุด ${r.gap.toFixed(0)} วิ`); }
  {
    let n = 0; A.bake = () => ({ n: ++n }); const cast = new A.Cast({ map: {}, quality: 3, time: 0, real: 0.03 }), g = { drawImage() {} };
    const seen = kind => { const v = { name: kind, kind, clip: 'idle', fl: 0, fx: [], st: { t: 0, dur: 1 }, size: 1, view: 1, flip: 1, ph: 1, hpv: 1, r: 50, h: 100 }, out = []; for (const [ph, hp] of [[1, 1], [1, 1], [2, 1], [2, 0.3]]) { v.ph = ph; v.hpv = hp; const a = n; cast.mob(g, {}, v, 0, 0, 1, 1); out.push(n - a); } return out.join(''); };
    const b = seen('boss'), m = seen('normal'); ok('บอสเปลี่ยนเฟสหรือเลือดลด ได้ภาพใหม่ ลูกน้องใช้ภาพเดิม', b === '1011' && m === '1000', `อบใหม่ บอส ${b} ลูกน้อง ${m}`);
  }
};
