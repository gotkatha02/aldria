// lib.js — เปิดเกมจริงในเบราว์เซอร์แล้วกดเหมือนคน ใช้ร่วมกันทุกสคริปต์ของใบ 78
//   const Q = require('./lib'); const g = await Q.open({ w: 844, h: 390 }); await g.newGame('โทสะ'); await g.shot('เมืองหลวง'); await g.end();
//   Q.open: w h จอ · touch จอสัมผัส · slow หน่วง CPU กี่เท่า · step true = นาฬิกาเดินเมื่อสั่ง (เล่นเร็วกว่าจริง) · file ไฟล์เกม · out โฟลเดอร์ภาพ
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process'), ROOT = path.resolve(__dirname, '../../../..');
let pw = null; for (const p of ['playwright', '/opt/npm-tools/node_modules/playwright']) if (!pw) try { pw = require(p); } catch (e) { /* ลองที่ถัดไป */ }
const GAME = process.env.GAME || path.join(os.tmpdir(), 'q', 'game.html'), wait = ms => new Promise(r => setTimeout(r, ms));
const build = (to = GAME) => { fs.mkdirSync(path.dirname(to), { recursive: true }); execFileSync('python3', [path.join(ROOT, 'game/tools/assemble.py'), to]); return to; };
// นาฬิกาที่เดินเมื่อสั่ง: เฟรมละ 1/60 วิ ไม่ว่าเครื่องช้าแค่ไหน   __fast(วิ, เงื่อนไข) เล่นโดยวาดทุก 15 เฟรม
const CLOCK = `(() => { const pn = performance.now.bind(performance); window.__real = pn; let cbs = [], now = pn(); window.__cbs = () => cbs.length; window.requestAnimationFrame = f => { cbs.push(f); return cbs.length; }; window.cancelAnimationFrame = () => {}; performance.now = () => now; const D0 = Date.now.bind(Date), t0 = D0(), p0 = now; Date.now = () => Math.round(t0 + (now - p0));
  window.__step = (n, dt) => { for (let i = 0; i < (n || 1); i++) { now += (dt || 1 / 60) * 1000; const c = cbs; cbs = []; for (const f of c) f(now); } };
  window.__fast = (secs, until, every) => { const D = G.drawWorld; let k = 0; G.drawWorld = (...a) => { if (++k % (every || 15) === 0) return D(...a); }; const n = Math.round(secs * 60), f = until && (typeof until === 'function' ? until : new Function('W', 'return (' + until + ')')); let i = 0; try { for (; i < n; i++) { __step(1); if (f && f(G.W)) return i / 60; } } finally { G.drawWorld = D; } return f ? -1 : secs; };
  setInterval(() => { if (!window.__hold) __step(1); }, 16); })();`;
async function open(o = {}) {
  if (!pw) throw new Error('ไม่มี Playwright'); if (!fs.existsSync(o.file || GAME)) build(o.file || GAME);
  const chrome = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(f => fs.existsSync(f)), touch = o.touch !== false, W = o.w || 844, H = o.h || 390;
  const browser = o.browser || await pw.chromium.launch({ executablePath: chrome, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: o.dpr || (touch ? 2 : 1), hasTouch: touch, isMobile: touch, storageState: o.state }), g = { browser, ctx, errors: [], n: 0, out: o.out || path.join(os.tmpdir(), 'q', 'shots'), W, H, touch };
  if (o.step) await ctx.addInitScript(CLOCK); if (o.init) await ctx.addInitScript(o.init);
  g.js = (f, a) => g.page.evaluate(f, a); g.wait = ms => g.page.waitForTimeout(ms); g.until = async (f, sec, a) => { const t = Date.now(); while (Date.now() - t < sec * 1000) { if (await g.page.evaluate(f, a).catch(() => false)) return true; await wait(80); } return false; };
  g.shot = async (name, k) => { fs.mkdirSync(g.out, { recursive: true }); const f = path.join(g.out, (o.tag || '') + String(++g.n).padStart(3, '0') + '_' + name + '.jpg'); await g.page.screenshot(Object.assign({ path: f, type: 'jpeg', quality: 86 }, k)); return f; };
  g.load = async (first) => {
    if (g.page && !g.page.isClosed()) await g.page.close(); g.page = await ctx.newPage(); g.page.on('pageerror', e => g.errors.push(String(e.stack || e).slice(0, 600))); g.page.on('console', m => { if (m.type() === 'error' && !/ERR_|net::/.test(m.text())) g.errors.push('console ' + m.text().slice(0, 400)); });
    if (o.slow) { const c = await ctx.newCDPSession(g.page); await c.send('Emulation.setCPUThrottlingRate', { rate: o.slow }); } await g.page.goto('file://' + (o.file || GAME)); if (first !== false) await g.until(() => window.G && G.UI && G.UI.cur === 'title', 90); return g;
  };
  // ปุ่มที่เห็นจริงตามข้อความ   แตะตรงกลางปุ่ม ถ้ามีของบังอยู่บอกว่าอะไรบัง
  g.find = re => g.js(q => { const b = [...document.querySelectorAll('button,[role=button],.bt,.tap')].find(b => { const r = b.getBoundingClientRect(); return b.offsetParent && !b.disabled && r.width && new RegExp(q).test(b.textContent); }); if (!b) return null; const r = b.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y); return { x, y, w: r.width, h: r.height, text: b.textContent.trim().slice(0, 60), covered: t && !(b === t || b.contains(t) || t.contains(b)) ? (t.className || t.tagName) + '' : null }; }, re);
  g.press = async (x, y) => (touch ? g.page.touchscreen.tap(x, y) : g.page.mouse.click(x, y));
  g.tap = async re => { const b = await g.find(re); if (!b) throw new Error('ไม่มีปุ่ม ' + re); if (b.covered) g.errors.push('ปุ่ม "' + b.text + '" โดน ' + b.covered + ' บัง'); await g.press(b.x, b.y); return b; };
  g.playing = () => g.js(() => !!(G.W && G.W.world && G.UI.cur === 'play' && !G.paused));
  g.stick = async (dx, dy, ms) => { const c = await ctx.newCDPSession(g.page), X = Math.round(W * 0.16), Y = Math.round(H * 0.7), p = (x, y) => [{ x, y, id: 1 }]; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: p(X, Y) }); await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: p(X + dx * 50, Y + dy * 50) }); const t = Date.now(); while (Date.now() - t < ms) { if (!(await g.playing())) break; await wait(60); } await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await c.detach(); };
  g.skip = async sec => { const t = Date.now(); while (Date.now() - t < (sec || 60) * 1000) { if (await g.playing()) return true; if (await g.js(() => !!(window.G && G.cine))) await g.js(() => { if (G.cine && G.cine.skip) G.cine.skip(); }); await wait(250); } return false; };
  g.where = () => g.js(() => { const W = G.W, p = W.player, q = G.world.steps(W.map, p.x, p.z); return { map: W.world.id, x: +q[0].toFixed(1), y: +q[1].toFixed(1), hp: +(p.hp / p.maxHp).toFixed(2), lv: G.pl.level, gold: G.pl.inv.gold }; });
  g.end = async () => { if (!o.browser) await browser.close(); else await ctx.close(); };
  if (o.load !== false) await g.load(); return g;
}
module.exports = { open, build, wait, GAME, ROOT };
