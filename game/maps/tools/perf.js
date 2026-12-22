// วัดความลื่นของหน้าทดลองใน Chrome จริงแบบหน่วง CPU: node game/maps/tools/perf.js [หน่วงกี่เท่า] [ฉาก,ฉาก]
//   ฉาก = 1..7 | 1:fire+mist (หน้าตาฝันร้าย) | 5:boss | town | pit   ทุกฉากมีมอน 80 ตัวเดินวนอยู่บนจอ (เมืองไม่มีมอน)
//   ต้องมี Playwright กับ Chrome ในเครื่อง (ตัวเกมไม่ใช้): NODE_PATH=<ที่ติดตั้ง playwright> CHROME=<ที่อยู่ chrome>
const path = require('path'), { chromium } = require('playwright');
const [thr = 4, list = '1,2,3,4,5,6,7,town,5:boss,pit,1:fire+dark+storm,5:mist+blood+gold,6:ice+poison+spirit'] = process.argv.slice(2), page = 'file://' + path.join(__dirname, '../demo/aldria_maps.html');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  p.on('pageerror', e => { console.error(e.stack); process.exitCode = 1; }); await p.route('**/*', r => /^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()); await p.goto(page + '#d1-f1-7'); await p.waitForFunction(() => window.DEMO && DEMO.map, null, { timeout: 60000 });
  const cdp = await p.context().newCDPSession(p), slow = rate => cdp.send('Emulation.setCPUThrottlingRate', { rate }); console.log(`จอ 844x390 (dpr 2) หน่วง CPU ${thr} เท่า\n| ฉาก | มอนบนจอ | ยืนสู้ fps (p95 ms) | เดิน fps (p95 ms) | ระดับภาพ |\n|---|---|---|---|---|`);
  for (const id of list.split(',')) {
    const [d, opt = ''] = id.split(':');
    await p.evaluate(([d, opt]) => {
      DEMO.go(+d ? { d: +d, f: opt === 'boss' ? 'boss' : 1, seed: '7', look: opt && opt !== 'boss' ? opt.split('+') : [] } : { d, seed: '7', look: [] }); const A = AldriaMaps, m = DEMO.map, at = Object.assign({}, DEMO.me), free = (x, y) => { let k = 0; for (let i = 0; i < 400; i++) { const a = i * 2.4, s = Math.sqrt(i / 400) * 480; if (A.walkable(m, x + Math.cos(a) * s, y + Math.sin(a) * s)) k++; } return k; };
      if (!m.safe) { const [q] = m.rooms.map(r => A.toWorld(r.u + 0.5, r.v + 0.5)).sort((a, b) => free(b.x, b.y) - free(a.x, a.y)); at.x = q.x; at.y = q.y; DEMO.warp(at.x, at.y); }      // ลานกว้างสุดของแมพ
      const crowd = []; if (!m.safe) for (let i = 0; i < 4000 && crowd.length < 80; i++) { const a = i * 2.39996, s = 60 + Math.sqrt(i) * 14, x = at.x + Math.cos(a) * s, y = at.y + Math.sin(a) * s * 0.9; if (Math.abs(x - at.x) > 520 || Math.abs(y - at.y) > 480 || !A.walkable(m, x, y)) continue; let q = m.monsters[crowd.length + 1]; if (!q) m.monsters.push(q = { id: 900 + i, kind: 'normal', name: A.DATA.dungeons[m.dungeon - 1].normals[i % 3].name, group: -1, level: 1 }); crowd.push([q, x, y]); }
      if (!DEMO.R.raw) { DEMO.R.raw = DEMO.R.draw; DEMO.R.draw = function (o) { const t = performance.now() / 900; for (const [i, [q, x, y]] of window.CROWD.entries()) { q.x = x + Math.cos(t + i) * 26; q.y = y + Math.sin(t + i) * 26; q.hurt = 0; } this.raw(o); }; } window.CROWD = crowd; DEMO.R.auto = true; DEMO.R.setQuality(1);
    }, [d, opt]); await slow(+thr); await p.waitForTimeout(18000);
    const run = (sec, walk) => p.evaluate(([sec, walk]) => new Promise(done => {
      const A = AldriaMaps, m = DEMO.map, me = DEMO.me, F = m.exits[0] || m.spots[8], P = walk ? A.findPath(m, me.x, me.y, F.x, F.y, {}) : [], T = []; if (walk) window.CROWD.length = 0; const t0 = performance.now(); let t = t0;
      const f = () => { const n = performance.now(); T.push(n - t); let go = A.CONFIG.PLAYER_SPEED * Math.min(0.05, (n - t) / 1000); t = n; while (P.length && go > 0) { const x = P[0].x - me.x, y = P[0].y - me.y, l = Math.hypot(x, y); if (l <= go) { me.x = P[0].x; me.y = P[0].y; go -= l; P.shift(); } else { me.x += x / l * go; me.y += y / l * go; go = 0; } } if (n - t0 < sec * 1000 && (!walk || P.length)) return requestAnimationFrame(f); T.shift(); const S = T.slice().sort((a, b) => a - b); done({ fps: 1000 * T.length / T.reduce((a, b) => a + b, 0), p95: S[Math.floor(S.length * 0.95)], q: DEMO.R.quality, px: DEMO.R.cv.width + 'x' + DEMO.R.cv.height, n: m.monsters.filter(q => !q.dead && Math.abs(q.x - me.x) < 630 && Math.abs(q.y - me.y) < 580).length }); }; requestAnimationFrame(f);
    }), [sec, walk]), s = await run(4, false), w = await run(8, true); await slow(1); console.log(`| ${id} | ${s.n} | ${s.fps.toFixed(0)} (${s.p95.toFixed(0)}) | ${w.fps.toFixed(0)} (${w.p95.toFixed(0)}) | ${s.q} (${s.px}) |`);
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
