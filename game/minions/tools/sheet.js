// ภาพรวมไว้ตรวจด้วยตา: node game/minions/tools/sheet.js out.png [ชื่อเจม|design] [บาป]    ต้องมี playwright ใน NODE_PATH
const path = require('path'), { chromium } = require('playwright'), R = path.join(__dirname, '../..'), [out, what, sin] = process.argv.slice(2);
const files = [...['data', 'moves', 'pen', 'fx', 'boxes', 'art1', 'mobs'].map(f => `mobs/src/${f}.js`), ...['data', 'model', 'weapons', 'moves', 'render', 'hero'].map(f => `heroes/src/${f}.js`), 'minions/src/art.js', 'minions/src/minions.js'];
(async () => {
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1500, height: 900 } }); p.on('pageerror', e => console.log('ผิดพลาด', e.stack)); await p.setContent('<body style="margin:0"><canvas id=c></canvas>'); for (const f of files) await p.addScriptTag({ path: path.join(R, f) });
  await p.evaluate(async ([what, sin]) => {
    const M = AldriaMinions, cv = document.getElementById('c'), g = cv.getContext('2d'), txt = (t, x, y, s, c) => { g.font = `700 ${s || 18}px "Noto Sans Thai",sans-serif`; g.textAlign = 'center'; g.fillStyle = c || '#2b1d24'; g.fillText(t, x, y); }, put = (m, x, y, s, a) => { m.born = 9; m.face(a); m.time = 1.3; m.draw(g, x, y, s); };
    if (!what || what === 'design') {
      const L = M.GEMS.concat(M.TRAPS), w = 430, h = 268, sins = Object.keys(M.SINS), cols = 3; cv.width = cols * w; cv.height = Math.ceil(L.length / cols) * h; const bg = ['#cdb65e', '#8d9c74', '#c39a62', '#8fb0ac', '#9a90b8', '#a88288', '#7c88bd'], H = AldriaHeroes;
      for (let i = 0; i < L.length; i++) {
        const x = i % cols * w, y = (i / cols | 0) * h, n = L[i], s = n === 'หมาป่าเงา' ? 'ริษยา' : sin || sins[i % 7], set = await M.load(n, { color: s, scale: 1.4, hero: { sin: s, weapon: 'ดาบใหญ่' } }), f = y + 240, k = 1.1; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = bg[(i * 3) % 7]; g.fillRect(x, y, w, h);
        const hero = new H.Hero({ sin: s, weapon: 'ดาบใหญ่' }); hero.face(0.6, true); hero.play('ready'); hero.update(0.1); g.fillStyle = 'rgba(25,12,30,.32)'; g.beginPath(); g.ellipse(x + 52, f, 26, 12, 0, 0, 7); g.fill(); hero.draw(g, x + 52, f, k);
        const a = set.make(), c = set.make(), d = set.make(); a.update(0.5); c.update(0.5); put(a, x + 158, f, k, 0.8); put(c, x + 262, f, k, -0.8); if (d.D.blade) { d.aim = 0.2; put(d, x + 368, f, k, 0.8); } else { d.born = 9; d.face(0.8); d.play('attack'); d.update(0.16); put(d, x + 362, f, k, 0.8); }
        g.fillStyle = 'rgba(255,247,230,.92)'; g.fillRect(x, y, w, 30); txt(n + '  (หน้า · หลัง · ตี)', x + w / 2, y + 22, 17); g.restore(); g.strokeStyle = '#2b1d24'; g.lineWidth = 3; g.strokeRect(x, y, w, h);
      }
    } else {
      const set = await M.load(what, { color: sin || 'โทสะ', scale: 1.5 }), sh = set.sheets(), T = sh.atoms(), w = 170, h = 190; cv.width = 8 * w + 120; cv.height = T.length * 2 * h; g.fillStyle = '#9a90b8'; g.fillRect(0, 0, cv.width, cv.height);
      T.forEach(([a, s], r) => [1, -1].forEach((v, q) => { const t = sh.get(a, s, v, ''), y = (r * 2 + q + 1) * h - 40; txt(a + (v > 0 ? ' หน้า' : ' หลัง'), 60, y - 40, 17); for (let i = 0; i < t.n; i++) g.drawImage(t.cv, i * t.fw, 0, t.fw, t.fh, 120 + i * w + w / 2 + t.b[0] * 1.2, y + t.b[1] * 1.2 - (set.D.fly || 0) * 0.3, (t.b[2] - t.b[0]) * 1.2, (t.b[3] - t.b[1]) * 1.2); }));
    }
  }, [what, sin]); await (await p.$('#c')).screenshot({ path: out, ...(/jpg$/.test(out) ? { type: 'jpeg', quality: 88 } : {}) }); await b.close();
})();
