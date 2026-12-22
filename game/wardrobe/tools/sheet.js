// วาดแผ่นภาพรวมด้วยตัววาดสำรอง ไม่ต้องมีเบราว์เซอร์ (ต้องมี sharp):  node game/wardrobe/tools/sheet.js powers|parts|dyes|weapons ไฟล์.jpg
// ใช้ sheet(cells, { cols, w, h, k }) จากไฟล์อื่นได้  cell = { label, items, hero, clip, dir, bg }
const G = require('../../gear/src'), H = globalThis.AldriaHeroes;
let sharp; try { sharp = require('sharp'); } catch (e) { sharp = require(require('path').join(process.env.SHARP || '/opt/npm-tools/node_modules/sharp')); }
function shot(c, k) { const h = H.create(Object.assign({ sin: 'โทสะ', weapon: 'ดาบ' }, c.hero)); h.trail = false; G.wear(h, c.items); h.face(c.dir === undefined ? 1.12 : c.dir, true); h.play(c.clip || 'idle', { blend: 0 }); for (let i = 0; i < 12; i++) h.update(0.05); return H.raster(h.build(h.pose()), h.pal, k, [0, 0, 0, 0]); }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
async function sheet(cells, o, file) {
  o = Object.assign({ cols: 8, w: 170, h: 200, k: 1.9, foot: 22, base: 0.92, font: 15 }, o); const rows = Math.ceil(cells.length / o.cols), W = o.cols * o.w, Q = rows * (o.h + o.foot) + (o.title ? 50 : 0), top = o.title ? 50 : 0, layers = []; let svg = '';
  cells.forEach((c, i) => { const x = i % o.cols * o.w, y = top + (i / o.cols | 0) * (o.h + o.foot), r = shot(c, o.k), px = Math.round(x + o.w / 2 + r.x), py = Math.round(y + o.h * o.base + r.y); svg += `<rect x="${x + 2}" y="${y + 2}" width="${o.w - 4}" height="${o.h + o.foot - 4}" rx="8" fill="${c.bg || '#d8cfba'}"/><ellipse cx="${x + o.w / 2}" cy="${y + o.h * o.base}" rx="${22 * o.k}" ry="${9 * o.k}" fill="#2b1d24" opacity=".2"/><text x="${x + o.w / 2}" y="${y + o.h + o.foot - 8}" font-size="${o.font}" text-anchor="middle" font-family="Noto Sans Thai,Sarabun,Loma,sans-serif" font-weight="600" fill="#2b1d24">${esc(c.label)}</text>`; layers.push({ r, px, py }); });
  if (o.title) svg += `<text x="16" y="34" font-size="26" font-weight="700" font-family="Noto Sans Thai,Sarabun,Loma,sans-serif" fill="#2b1d24">${esc(o.title)}</text>`;
  const comp = []; for (const { r, px, py } of layers) { const L = Math.max(0, -px), T = Math.max(0, -py), w = Math.min(r.w, W - px) - L, h = Math.min(r.h, Q - py) - T; if (w < 1 || h < 1) continue; comp.push({ input: await sharp(Buffer.from(r.data.buffer), { raw: { width: r.w, height: r.h, channels: 4 } }).extract({ left: L, top: T, width: w, height: h }).png().toBuffer(), left: px + L, top: py + T }); }
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Q}"><rect width="100%" height="100%" fill="#fff7e6"/>${svg}</svg>`)).composite(comp).jpeg({ quality: 88 }).toFile(file); return [W, Q];
}
module.exports = { sheet, shot };
if (require.main === module) (async () => {
  const [, , what, file, a, b] = process.argv, iron = s => ({ set: 'เหล็ก' }), base = { top: iron(), bottom: iron() }, P = Object.keys(G.POWERS), atk = p => !!G.POWERS[p].weapon, cells = [];
  if (what === 'powers') for (const p of P) { const it = { top: iron(), bottom: iron() }, W = G.POWERS[p]; if (atk(p)) { it.accessory = { power: p }; it.weapon = { set: 'เหล็ก', power: p }; } else { it.helmet = { power: p }; it.top.power = p; it.bottom.power = p; } cells.push({ label: p, items: it, clip: atk(p) ? 'ready' : 'idle' }); }
  if (what === 'one') for (const p of P.slice(+a, +b)) for (const s of G.SLOTS) if (G.POWERS[p][s]) for (const d of s === 'accessory' || s === 'top' ? [1.12, 4.4] : [1.12]) cells.push({ label: p + ' ' + s, dir: d, items: Object.assign({}, base, { [s]: { set: s === 'accessory' || s === 'helmet' ? undefined : 'เหล็ก', power: p } }), clip: s === 'weapon' || s === 'shield' ? 'ready' : 'idle' });
  if (what === 'weapons') for (const p of P.filter(atk).slice(+a, +b)) for (const w of H.DATA.weapons) cells.push({ label: w.th, items: Object.assign({}, base, { weapon: { set: 'เหล็ก', power: p } }), hero: { weapon: w.id }, clip: 'ready' });
  if (what === 'parts') for (const n of Object.keys(G.SETS).filter(n => G.SETS[n].from)) for (const d of [1.12, 4.4]) cells.push({ label: n, dir: d, items: { helmet: n, top: n, bottom: n }, hero: { sin: 'ราคะ' } });
  if (what === 'dyes') for (const n of Object.keys(G.DYES)) cells.push({ label: n, items: Object.fromEntries(['helmet', 'top', 'bottom'].map(s => [s, { set: 'เหล็ก', plus: 5, dye: n }])) });
  const n = what === 'powers' ? { cols: 9, w: 190, h: 215, k: 1.9, title: 'พลังตำนาน 51 แบบ งอกบนชุด' } : what === 'weapons' ? { cols: 10 } : {}; console.log(cells.length, await sheet(cells, n, file));
})();
