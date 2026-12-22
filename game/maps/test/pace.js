// เทสต์ตัวเลือกระดับภาพของตัววาด ด้วยเครื่องจำลองหลายแบบ (ไม่ต้องเปิดเบราว์เซอร์)
//   เวลาต่อเฟรม = js (ms คงที่) + fill (ms ต่อล้านพิกเซล)
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function (ok) {
  const ctx = { Math }; ctx.self = ctx; vm.createContext(ctx); for (const f of ['src/config', 'src/grid', 'src/layouts', 'src/data', 'src/town', 'src/gen', 'src/nav', 'art/kit', 'art/mobs', 'view/render']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f + '.js'), 'utf8'), ctx);
  const { MapRenderer, mulberry32 } = ctx.AldriaMaps; console.log('ตัวเลือกระดับภาพ');
  const run = (js, fill, w, h, pr, warm) => {
    const R = Object.assign(Object.create(MapRenderer.prototype), { auto: true, quality: 1, win: { t: 0, n: 0 }, trial: null, good: 0, deny: {}, w, h, pr, resize() {} }), rnd = mulberry32(5), cost = q => { const [d, live] = R.levels()[q]; return js + fill * w * h * d * d / 1e6 * (live ? 1.6 : 1); }; let t = 0, last = 1, late = 0, n = 0;
    while (t < 90) { const ms = Math.max(16.7, cost(R.quality) * (0.8 + rnd() * 0.4) * (t < warm ? 2.2 : 1)); t += ms / 1000; R.pace(ms / 1000); if (R.quality !== last) { last = R.quality; n++; if (t > 60) late++; } } return { q: R.quality, d: R.levels()[R.quality][0], fps: 1000 / Math.max(16.7, cost(R.quality)), n, late, calm: late === 0 && n <= 8 };
  };
  const say = r => `ระดับ ${r.q} ${r.fps.toFixed(0)} fps เปลี่ยน ${r.n} ครั้ง`;
  { const a = run(4, 2, 1920, 1080, 1, 0), b = run(14, 2, 844, 390, 3, 6); ok('เครื่องแรงได้ภาพละเอียดสุด', a.q === 0 && b.q === 0 && a.calm && b.calm, say(a)); }
  { const r = run(9, 30, 844, 390, 3, 6); ok('ช้าเพราะพิกเซลเยอะ: ลดความละเอียดจนลื่น', r.fps > 33 && r.calm, say(r)); }
  { const r = run(36, 3, 844, 390, 3, 6); ok('ช้าเพราะอย่างอื่น: ไม่ทำให้ภาพเบลอฟรี', r.d >= 1.5 && r.calm, say(r)); }
  { const r = run(25, 1, 844, 390, 3, 6); ok('ช้านิดหน่อยเพราะอย่างอื่น: ไม่สลับไปมา', r.d >= 1.5 && r.calm, say(r)); }
  { const r = run(6, 13, 844, 390, 2, 3); ok('คอมไม่มีการ์ดจอ: แลกความคมเกินจอกับความลื่น', r.fps > 45 && r.calm, say(r)); }
  { const r = run(45, 60, 844, 390, 2, 6); ok('ช้ามาก: ไม่สลับไปมา', r.d <= 1 && r.calm, say(r)); }
};
