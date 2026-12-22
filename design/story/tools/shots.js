// tools/shots.js — ถ่ายภาพเจ้าถิ่น บอส และหน้าคนจากโค้ดภาพของเกม ลง demo/img/*.webp   รันซ้ำเมื่อใบอื่นแก้ภาพ
//   node design/story/tools/shots.js [mobs|faces]        ต้องมี playwright (NODE_PATH) และ Chrome (ตัวแปร CHROME) แบบเดียวกับ game/world/tools
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), GAME = path.join(R, '../../game'), OUT = path.join(R, 'demo/img'), N = require('./names.json'), Q = require('../quests.json'), only = process.argv[2];
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const seq = (a, L) => L.map(f => a.replace('*', f)), two = n => String(n).padStart(2, '0');
const MOBS = [...seq('mobs/src/*.js', ['moves', 'pen', 'fx', 'data', 'boxes', 'art1', 'art2', 'art3', 'art4', 'art5', 'art6', 'art7']), 'world/src/atlas.js', 'world/src/mobs.js', 'world/mobs/roster.js', ...Array.from({ length: 15 }, (_, i) => `world/mobs/art_z${two(i + 1)}.js`), 'mobs/src/mobs.js'];
const FOLK = [...seq('maps/src/*.js', ['config', 'grid', 'layouts', 'data', 'town', 'gen', 'nav', 'spots', 'pit']), ...seq('maps/art/*.js', ['kit', 'common', 'spots', 'looks', 'mobs', 'town']), 'maps/view/render.js', 'maps/view/minimap.js', 'world/src/atlas.js', 'world/src/mobs.js', 'world/src/build.js', ...seq('world/art/*.js', ['brush', 'nature', 'homes', 'props', 'folk']), 'world/view/ground.js', 'world/view/zone.js', 'world/art/base.js', ...seq('mobs/src/*.js', ['moves', 'pen', 'fx']), 'world/mobs/roster.js', ...seq('world/quests/src/*.js', ['data', 'rules', 'icons', 'faces'])];
const save = (name, url) => { const b = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(path.join(OUT, name + '.webp'), b); return b.length; };

(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }), err = [];
  const page = async (list, extra) => { const p = await b.newPage(); p.on('pageerror', e => err.push(String(e).slice(0, 200))); await p.setContent('<body></body>'); for (const f of list) await p.addScriptTag({ content: fs.readFileSync(path.join(GAME, f), 'utf8') + '\n//# sourceURL=' + f }); for (const f of extra || []) await p.addScriptTag({ content: fs.readFileSync(path.join(R, f), 'utf8') }); return p; };
  let size = 0, n = 0;
  if (only !== 'faces') {
    const p = await page(MOBS), jobs = N.mobs.filter(m => m.kind === 'miniboss').map(m => ['g' + two(m.zone), 'zone' + m.zone, m.name, { h: 380, w: 460 }]);
    // บอสตัวละสามท่า: ยืน ง้าง ล้ม
    for (const s of N.bosses) jobs.push([`b${s.no}_a`, s.no, s.name, { h: 620, w: 640 }], [`b${s.no}_b`, s.no, s.name, { h: 620, w: 640, play: 'windup', arg: { dur: 1, chain: false }, t: 0.8, phase: 2, hp: 0.5 }], [`b${s.no}_c`, s.no, s.name, { h: 620, w: 640, play: 'die', t: 0.34, phase: 3, hp: 0 }]);
    for (const j of jobs) {
      const url = await p.evaluate(async ([key, name, o]) => {
        const S = 2.4, set = await AldriaMobs.load(key, { scale: S * 1.1 }), m = set.make(name, {}); if (o.phase) m.phase(o.phase).hp(o.hp); m.face(1.05); m.play('idle'); for (let i = 0; i < 20; i++) m.update(1 / 60); if (o.play) m.play(o.play, o.arg); const k = Math.round((o.t || 0.6) * 60); for (let i = 0; i < k; i++) m.update(1 / 60);
        const W = 2400, H = 1600, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); m.draw(g, W / 2, H * 0.8, S); const d = g.getImageData(0, 0, W, H).data; let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        const w = x1 - x0 + 5, h = y1 - y0 + 5, r = Math.min(1, o.h / h, o.w / w), q = document.createElement('canvas'); q.width = Math.round(w * r); q.height = Math.round(h * r); const t = q.getContext('2d'); t.imageSmoothingQuality = 'high'; t.drawImage(c, x0 - 2, y0 - 2, w, h, 0, 0, q.width, q.height); return q.toDataURL('image/webp', 0.8);
      }, j.slice(1)); size += save(j[0], url); n++;
    }
  }
  if (only !== 'mobs') {
    const p = await page(FOLK, ['src/data.js', 'src/story.js']), used = new Set(); await p.evaluate(() => AldriaStory.faces());
    for (const z in Q.zones) for (const q of Q.zones[z].quests) for (const w of [q.who, ...q.offer.concat(q.end).map(l => l[0]), ...q.steps.flatMap(s => [s.who, ...(s.say || []).map(l => l[0])])]) if (w) used.add(`z${two(z)}.${w}`);
    const same = {}; for (const id of [...used].sort()) { const url = await p.evaluate(id => { const c = AldriaQuests.portrait(id, 144); return c ? c.toDataURL('image/webp', 0.8) : ''; }, id); if (!url) { err.push('ไม่มีหน้าของ ' + id); continue; } if (!same[url]) { same[url] = 'f_' + id.replace('.', '_'); size += save(same[url], url); n++; } same['@' + id] = same[url]; }
    fs.writeFileSync(path.join(OUT, 'faces.json'), JSON.stringify(Object.fromEntries(Object.entries(same).filter(([k]) => k[0] === '@').map(([k, v]) => [k.slice(1), v])), null, 1) + '\n');
  }
  await b.close(); console.log(`${n} ภาพ ${(size / 1024).toFixed(0)} KB`); if (err.length) { console.error(err.slice(0, 5).join('\n')); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
