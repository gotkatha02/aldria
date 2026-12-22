// แผ่นภาพรวม:  node game/weapons/ranged/tools/sheet.js ธนู ออก.jpg [icon|hold|black] [จาก ถึง] [ท่า]
const V = require('./view.js'); require('../src'); const W = globalThis.AldriaWeapons;
let sharp; try { sharp = require('sharp'); } catch (e) { sharp = require('/opt/npm-tools/node_modules/sharp'); }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
async function sheet(cells, file, o) {
  o = Object.assign({ cols: 8, px: 150, foot: 20, title: '' }, o); const rows = Math.ceil(cells.length / o.cols), w = o.cols * o.px, top = o.title ? 44 : 0, h = top + rows * (o.px + o.foot), comp = []; let svg = '';
  for (let i = 0; i < cells.length; i++) { const c = cells[i], x = i % o.cols * o.px, y = top + (i / o.cols | 0) * (o.px + o.foot); svg += `<rect x="${x + 2}" y="${y + 2}" width="${o.px - 4}" height="${o.px + o.foot - 4}" rx="8" fill="${c.bg || '#d8cfba'}"/><text x="${x + o.px / 2}" y="${y + o.px + o.foot - 7}" font-size="12" text-anchor="middle" font-family="Loma,Noto Sans Thai,sans-serif" font-weight="600" fill="#2b1d24">${esc(c.label)}</text>`;
    const r = V.fit(c.r, o.px, c.max); let img = sharp(Buffer.from(r.data.buffer), { raw: { width: r.w, height: r.h, channels: 4 } }); if (r.w > o.px || r.h > o.px) img = sharp(await img.png().toBuffer()).resize(o.px, o.px, { fit: 'inside' }); const b = await img.png().toBuffer({ resolveWithObject: true }); comp.push({ input: b.data, left: x + Math.round((o.px - b.info.width) / 2), top: y + Math.round((o.px - b.info.height) / 2) }); }
  if (o.title) svg += `<text x="14" y="30" font-size="24" font-weight="700" font-family="Loma,Noto Sans Thai,sans-serif" fill="#2b1d24">${esc(o.title)}</text>`;
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#fff7e6"/>${svg}</svg>`)).composite(comp).jpeg({ quality: 88 }).toFile(file); return [w, h];
}
module.exports = { sheet };
if (require.main === module) (async () => {
  const [, , kind, file, how, a, b, clip] = process.argv; const N = Object.keys(W.LOOKS.names[kind]).slice(+a || 0, +b || 999), short = n => n.replace(new RegExp('^' + kind), '') || n;
  const tag = c => { if (c.r.max > 45) c.label += ' !' + c.r.max; return c; };
  const cells = N.filter(n => W.find(kind, n)).map(n => how === 'hold' ? { label: short(n), r: V.hold(kind, n, { clip: clip || 'ready' }), max: 2.4 } : { label: short(n) , r: V.icon(kind, n, { time: 1.3 }) }).map(tag);
  console.log(cells.length, 'shapes max', Math.max(...cells.map(c => c.r.max || 0)), await sheet(cells, file));
})();
