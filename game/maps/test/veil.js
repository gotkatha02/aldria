// เทสต์ของที่บังตัวเอกต้องจาง (ไม่ต้องเปิดเบราว์เซอร์)
//   ต้นไม้จำลอง: สูง 360 กว้าง 340 พุ่มใบกินครึ่งบน ลำต้นอยู่กลาง
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function (ok) {
  const ctx = { Math, performance: { now: () => 0 } }; ctx.self = ctx; vm.createContext(ctx); for (const f of ['src/config', 'src/grid', 'src/layouts', 'src/data', 'src/town', 'src/gen', 'src/nav', 'art/kit', 'art/mobs', 'view/render']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f + '.js'), 'utf8'), ctx);
  const { MapRenderer } = ctx.AldriaMaps; console.log('ของที่บังตัวเอกจาง');
  const tree = { up: 360, dn: 20, l: 170, r: 170, cols: Array.from({ length: 24 }, (_, k) => k < 1 || k > 22 ? [0, 0] : [k < 6 || k > 17 ? 80 : 0, k > 10 && k < 13 ? 360 : 230]) }, bush = { up: 79, dn: 6, l: 62, r: 62, cols: Array.from({ length: 24 }, () => [0, 79]) };
  const world = L => Object.assign(Object.create(MapRenderer.prototype), { map: { world: true, w: 10, h: 10, cells: new Uint8Array(100), secrets: [] }, me: { x: 0, y: 0, u: 5, v: 5, key: 0, up: 240 }, fade: new Float32Array(100).fill(1), fading: new Set(), fog: { shut: {} }, objFade: [], live: false, near: L, binSprite: q => q.sp });
  const put = (sp, x, y, tall) => ({ sp, x, y, key: y, tall, l: sp.l, r: sp.r, up: sp.up, dn: sp.dn }), run = (R, n = 60) => { let B; while (n--) B = R.veil(1 / 60); return B; }, a = q => q.a === undefined ? 1 : q.a, seen = L => L.reduce((s, q) => s * (1 - (a(q) < 1 ? a(q) : 0)), 1);
  { const L = [45, 215, 300].map(y => put(tree, 0, y, true)); for (const q of L) run(world([q])); ok('ต้นไม้ที่พุ่มใบบังตัวจางหมด ไม่ว่าโคนต้นอยู่ใกล้หรือไกล', L.every(q => a(q) < 0.37), L.map(q => a(q).toFixed(2)).join(' ')); }
  { const L = [put(tree, 0, -40, true), put(tree, 330, 120, true), put(tree, 0, 420, true)]; run(world(L)); ok('ต้นที่อยู่ข้างหลัง ข้างๆ หรือไกลเกินบัง ไม่จาง', L.every(q => a(q) === 1), L.map(a).join(' ')); }
  { const L = [40, 90, 150, 210, 260, 310].map((y, i) => put(tree, (i % 3 - 1) * 40, y, true)); run(world(L), 120); ok('ป่าทึบซ้อน 6 ต้น ตัวเอกยังเห็นเกินครึ่ง', seen(L) > 0.55, `เห็น ${(seen(L) * 100).toFixed(0)}%`); }
  { const q = put(bush, 0, 60), r = put(bush, 0, 14); run(world([q])); run(world([r])); ok('พุ่มไม้เตี้ย: บังค่อนตัวจึงจาง', a(q) === 1 && a(r) < 0.37, `โคนห่าง 60 = ${a(q).toFixed(2)} ชิดตัว = ${a(r).toFixed(2)}`); }
  { const q = put(tree, 0, 250, true), R = world([q]); run(R); const B = R.veil(1 / 60); R.me.x = 600; run(R, 90); ok('เดินพ้นแล้วกลับมาทึบ และบอกกรอบที่ต้องวาดใหม่', a(q) === 1 && B && B.x0 === -170 && B.y0 === -110 && !R.veil(1 / 60), JSON.stringify(B)); }
};
