// แผ่นภาพดูงาน ไม่ต้องเปิดเบราว์เซอร์: node game/weapons/tools/sheet.js <ชนิด|boss> out.png [--px=120] [--n=10] [--shadow] [--hold]   เรียงตามรายชื่อใน looks.json
const G = require('../../gear/src'), H = globalThis.AldriaHeroes, W = globalThis.AldriaWeapons, T = require('../../gear/tools/sheet.js'), arg = process.argv.slice(2).filter(a => a[0] !== '-'), opt = Object.fromEntries(process.argv.slice(2).filter(a => a[0] === '-').map(a => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v === undefined ? true : isNaN(+v) ? v : +v]));
const names = kind => Object.keys(W.LOOKS.names[kind]), item = (name, x) => Object.assign({ set: 'เหล็ก', name, rar: 2, plus: 3 }, x);
const icon = (kind, name, px, x) => T.iconPixels('weapon', item(name, Object.assign({ kind }, x)), px, { weapon: kind });
// เงาดำ 64 พิกเซล และสัดส่วนที่ต่างกัน
const shade = (kind, name) => { const r = icon(kind, name, 64), o = new Uint8Array(64 * 64); for (let i = 0; i < o.length; i++) o[i] = r.data[i * 4 + 3] > 110 ? 1 : 0; return o; };
module.exports = { names, item, icon, shade, apart: T.apart, T, G, H, W };
if (require.main === module) {
  const [kind, out, pick] = arg, px = opt.px || 120, N = opt.n || 10, L = kind === 'boss' ? Object.keys(W.boss).map(k => k.split('/')) : names(kind).map(n => [kind, n]).filter((_, i) => !pick || (i >= +pick.split('-')[0] && i <= +pick.split('-')[1])), c = opt.hold ? 190 : px + 6, s = new T.Sheet(c * N, c * Math.ceil(L.length / N), '#f4ead4');
  L.forEach(([k, n], i) => { const x = c * (i % N), y = c * Math.floor(i / N); if (opt.hold) { const h = T.make({ weapon: kind === 'boss' ? { set: n, kind: k } : item(n, { kind: k }) }, { weapon: k, clip: opt.clip || 'ready', dir: opt.dir === undefined ? 0.9 : opt.dir }); T.stand(s, T.shot(h, 1.8), x + c / 2, y + c * 0.9); } else { const r = kind === 'boss' ? T.iconPixels('weapon', { set: n, kind: k, plus: 3 }, px, { weapon: k }) : icon(k, n, px); s.put(r, x + 3, y + 3, opt.shadow ? [30, 22, 28] : null); } }); s.save(out); if (opt.list) console.log(L.map(([, n], i) => i + ' ' + n).join(' | '));
}
