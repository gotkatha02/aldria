// lib.js — เปิดเกมจริง (ไฟล์รวม) ใน Chrome แล้วสั่งเล่นเหมือนคนเล่น ใช้ร่วมกันทุกสคริปต์ของใบ 79
//   const { open } = require('./lib.js'), g = await open({ w: 844, h: 390, touch: true, dpr: 2, slow: 1 })
//   g.js(f, a) รันในหน้า   g.until(f, วินาที, a)   g.tap(/ข้อความ/)   g.shot('ชื่อ')   g.errs = ข้อผิดพลาดบนหน้า
//   ในหน้ามี Q79: hero(...) สร้างตัวละคร  fast(k, n) เดินเวลาในเกมเร็วขึ้น k เท่า วาดภาพ 1 ใน n เฟรม
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process'), ROOT = path.resolve(__dirname, '../../../..');
let pw = null; for (const p of ['playwright', '/opt/npm-tools/node_modules/playwright']) if (!pw) try { pw = require(p); } catch (e) { /* ลองที่ถัดไป */ }
const CHROME = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(f => fs.existsSync(f));
const FILE = process.env.ALDRIA_FILE || path.join(os.tmpdir(), 'qa79', 'game.html');
function build() { fs.mkdirSync(path.dirname(FILE), { recursive: true }); execFileSync('python3', [path.join(ROOT, 'game/tools/assemble.py'), FILE], { stdio: 'pipe' }); return FILE; }

// ---------------------------------------------------------------- โค้ดที่ฝังในหน้าก่อนเกมโหลด
const INPAGE = `(() => { const Q = window.Q79 = { log: [] };
  // ตัวละครเลเวล L แนวทางที่ k ของบาป ใส่ของแบบผู้เล่นทั่วไปของเลเวลนั้น   o = { gold, seen: true = เคยไปทุกเมือง, done: [ภารกิจที่จบแล้ว], cleared, pit, at: 'z08_town' }
  Q.hero = (sin, L, k, o) => { o = o || {}; G.W = null; G.pl = null; const st = G.stylesOf(sin)[k || 0], pl = G.testHero(sin, L, st.title); pl.cleared = o.cleared || 0; pl.pitBest = o.pit || 0; pl.stats.runs = 9; pl.seen = Object.assign({}, o.seenScenes || {}); pl.inv.gold = o.gold == null ? 20000 : o.gold; const w = G.world.save(pl); if (o.seen) for (const id in G.world.K.MAPS) w.seen[id] = 1; if (o.at) w.map = o.at; if (o.cleared) { pl.farm = {}; pl.farmFrom = 1; for (let i = 1; i <= o.cleared; i++) pl.farm[i] = 1; } G.pl = pl; if (o.quests) { pl.inv.quests = o.quests; } G.save(); return pl.id; };
  Q.playing = () => !!(window.G && G.W && G.UI.cur === 'play' && !G.paused && !G.cine && document.getElementById('load').hidden && !document.getElementById('wlate') && !(G.world && G.world.moving && G.world.moving()));
  // เร่งเวลา: หนึ่งก้าวของเกมกลายเป็น k ก้าว วาดหนึ่งในทุก n เฟรม
  let k = 1, every = 1, nd = 0, tick = null, draw = null; Q.speed = () => k; Q.fast = (a, n) => { k = a || 1; every = n || 1; if (tick) return; tick = G.tickFight; draw = G.drawWorld;
    G.tickFight = dt => { tick(dt); for (let i = 1; i < k && G.W && !G.W.over && !G.paused; i++) { G._readInput(); tick(dt); } }; G.drawWorld = (...a) => { if (++nd % every === 0) draw(...a); }; };
})();`;

async function open(o) {
  o = Object.assign({ w: 844, h: 390, dpr: 2, touch: true, slow: 1, title: true, shots: path.join(os.tmpdir(), 'qa79', 'shots') }, o); if (!pw) throw new Error('ต้องมี Playwright');
  const browser = o.browser || await pw.chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--enable-precise-memory-info', '--js-flags=--expose-gc'].concat(o.args || []) });
  const ctx = o.ctx || await browser.newContext(Object.assign({ viewport: { width: o.w, height: o.h }, deviceScaleFactor: o.dpr, hasTouch: !!o.touch, isMobile: !!o.touch }, o.state ? { storageState: o.state } : null));
  const g = { browser, ctx, errs: [], warns: [], n: 0, page: null };
  g.start = async () => {
    const p = g.page = await ctx.newPage(); p.on('pageerror', e => g.errs.push('หน้า: ' + String(e.stack || e).slice(0, 600))); p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/ERR_|Failed to load resource/.test(t)) g.errs.push('console: ' + t.slice(0, 500)); else if (m.type() === 'warning' && !/GPU stall|willReadFrequently|AudioContext|swiftshader|WebGL/i.test(t)) g.warns.push(t.slice(0, 300)); }); p.on('crash', () => g.errs.push('หน้าพัง (crash)'));
    await p.addInitScript(INPAGE + (o.init || '')); if (o.slow > 1) { const c = await ctx.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: o.slow }); }
    await p.goto('file://' + (o.file || FILE)); if (o.title) { if (!(await g.until(() => window.G && G.UI && G.UI.cur === 'title', 90))) throw new Error('หน้าแรกไม่ขึ้น'); await g.until(() => window.AldriaFiles && AldriaFiles.ready ? AldriaFiles.ready() : true, 30); } return g; };
  g.js = (f, a) => g.page.evaluate(f, a); g.wait = ms => new Promise(r => setTimeout(r, ms));
  g.until = async (f, sec, a, gap) => { const t = Date.now(); for (;;) { let v = null; try { v = await g.page.evaluate(f, a); } catch (e) { if (!/navigation|context/i.test(String(e))) throw e; } if (v) return v; if (Date.now() - t > sec * 1000) return false; await g.wait(gap || 100); } };
  g.button = re => g.page.evaluateHandle(([s, fl]) => { const r = new RegExp(s, fl); const L = [...document.querySelectorAll('button,[role=button]')].filter(b => b.offsetParent && !b.disabled && r.test(b.textContent + ' ' + (b.getAttribute('aria-label') || ''))); return L.find(b => { const q = b.getBoundingClientRect(), h = document.elementFromPoint((q.left + q.right) / 2, (q.top + q.bottom) / 2); return h && b.contains(h); }) || L[0] || null; }, [re.source || re, re.flags || '']);
  g.tap = async (re, o2) => { const h = await g.button(re), e = h.asElement(); if (!e) { if (o2 && o2.maybe) return false; throw new Error('ไม่มีปุ่ม ' + re); } if (o.touch) await e.tap({ force: true, timeout: 5000 }); else await e.click({ force: true, timeout: 5000 }); return true; };
  g.shot = async (name, o2) => { fs.mkdirSync(o.shots, { recursive: true }); const f = path.join(o.shots, name + '.jpg'); await g.page.screenshot(Object.assign({ path: f, type: 'jpeg', quality: 86, scale: 'css' }, o2)); return f; };
  g.playing = sec => g.until(() => { if (G.cine) G.cine.skip(); return Q79.playing(); }, sec || 60);
  // เข้าเกมด้วยตัวละครที่สร้างไว้ ที่แมพ at
  g.enter = async (sin, L, k, q) => { const id = await g.js(([s, l, i, o3]) => { const id = Q79.hero(s, l, i, o3); G.pl = null; G.UI.title(); return id; }, [sin, L, k || 0, q || {}]); await g.wait(200); await g.js(() => { void G.continueGame(); }); if (!(await g.playing(90))) throw new Error('เข้าเกมไม่ได้'); return id; };
  g.where = () => g.js(() => { const W = G.W, p = W && W.player; if (!p) return null; const q = W.world ? G.world.steps(W.map, p.x, p.z) : [p.x, p.z]; return { map: W.world ? W.world.id : W.kind + W.floor, x: +q[0].toFixed(1), y: +q[1].toFixed(1), hp: +(p.hp / p.maxHp).toFixed(2), lv: G.pl.level, t: +W.t.toFixed(1) }; });
  g.go = async (map, o2) => { await g.js(([m, q]) => { void G.world.go(m, q || {}); }, [map, o2]); await g.wait(120); if (!(await g.playing(60))) throw new Error('ไป ' + map + ' ไม่ได้'); };
  g.close = async () => { await browser.close(); };
  await g.start(); return g;
}
module.exports = { open, build, FILE, ROOT };
