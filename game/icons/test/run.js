#!/usr/bin/env node
// run.js — เทสต์ไอคอนโดยไม่เปิดเบราว์เซอร์   node game/icons/test/run.js
//   ทุกชื่อในข้อมูลมีภาพ · ทุกภาพวาดได้ไม่พังทั้งใหญ่และเล็ก · ไม่มีสองอันที่วาดเหมือนกัน · ปิดท้ายด้วยขนาดไฟล์
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), DIR = path.resolve(__dirname, '..'), ROOT = path.resolve(DIR, '../..'), J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c && ++bad < 40) console.log('  ไม่ผ่าน:', t); return c; };
// ---------------- กระดาษปลอม: จดทุกคำสั่ง ตรวจว่าเลขไม่พัง และ save/restore ครบคู่
let log = [], depth = 0, broken = '';
global.Path2D = class { constructor(d) { this.d = d || ''; if (/NaN|undefined|Infinity/.test(this.d)) broken = 'เส้นทาง ' + this.d.slice(0, 60); } addPath(q) { this.d += q.d; } rect() {} };
const grad = () => ({ addColorStop(a, c) { if (!(a >= 0 && a <= 1) || !/^(#[0-9a-f]{6}|rgba?\([\d., ]+\))$/i.test(c)) broken = 'สีไล่ ' + a + ' ' + c; } });
const paper = () => { const alpha = []; return new Proxy({ canvas: null, globalAlpha: 1 }, {
  get(o, k) { if (k in o) return o[k]; if (k === 'createRadialGradient' || k === 'createLinearGradient') return (...a) => { if (a.some(v => !Number.isFinite(v))) broken = k; log.push(k + a); return grad(); }; if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
    return (...a) => { if (k === 'save') { depth++; alpha.push(o.globalAlpha); } if (k === 'restore') { if (--depth < 0) broken = 'restore เกิน'; else o.globalAlpha = alpha.pop(); } for (const v of a) if (typeof v === 'number' && !Number.isFinite(v)) broken = k + ' ' + a; log.push(k + a.map(v => (v && v.d !== undefined ? v.d : v)).join()); }; },
  set(o, k, v) { if (typeof v === 'number' && !Number.isFinite(v)) broken = k + ' = ' + v; if (/Style$/.test(k) && typeof v === 'string' && !/^(#[0-9a-f]{3}|#[0-9a-f]{6}|rgba?\([\d., -]+\))$/i.test(v)) broken = k + ' = ' + v; o[k] = v; if (k === 'globalAlpha' && (v < 0 || v > 1)) broken = 'ความทึบ ' + v; log.push(k + '=' + (typeof v === 'object' ? 'g' : v)); return true; },
}); };
global.document = { createElement: () => { const c = { width: 0, height: 0, style: {}, setAttribute() {}, getContext: () => c.g || (c.g = paper()) }; return c; } };
for (const f of ['pen', 'frame', 'parts_arms', 'parts_power', 'parts_life', 'gems1', 'gems2', 'gems3', 'index', 'runes', 'marks']) vm.runInThisContext(fs.readFileSync(path.join(DIR, 'src', f + '.js'), 'utf8'), { filename: f + '.js' });
const A = global.AldriaIcons, K = global.AldriaIconKit, gems = J('design/skills/skills.json').gems, runes = J('design/skills/runes.json').runes, mon = J('design/monsters/monsters.json'), nin = J('design/ninja/ninja.json'), items = J('design/items/items.json');
A.use(gems); A.useRunes(runes);

// ---------------- 1 ครบทุกชื่อในข้อมูล
for (const g of gems) ok(A.has('gem:' + g.name), 'เจมไม่มีภาพ ' + g.name); ok(A.list('gem').length === gems.length, 'เจมเกินข้อมูล ' + A.list('gem').filter(k => !gems.some(g => 'gem:' + g.name === k)));
for (const r of runes) ok(A.has('rune:' + r.name), 'รูนไม่มีภาพ ' + r.name); ok(A.list('rune').length === runes.length, 'รูนเกินข้อมูล');
const st = new Set(); for (const g of gems) for (const c of g.cc || []) st.add(c.status); for (const s of mon.player_status) for (const q of s.name === 'ผลัก ดึง' ? [s.name] : s.name.split(' ')) st.add(q); for (const m of mon.monsters) for (const s of (m.status || '').split(/[/+ ,]/)) if (s && s !== '-') st.add(s); for (const k in nin.marks.names) st.add(nin.marks.names[k]); for (const r of nin.reactions) { st.add(r.name); if (r.status) st.add(r.status); }
for (const s of ['อมตะ', 'ล่องหน', 'โล่', 'เกราะร้าว', 'ร่างแยก']) st.add(s); for (const s of st) ok(A.has('state:' + s), 'สถานะไม่มีภาพ ' + s);
const C = require(path.join(ROOT, 'game/items/config.js')); for (const k in C.MATS) { ok(A.has('mat:' + k), 'วัสดุไม่มีภาพ ' + k); ok(A.has('mat:' + C.MATS[k]), 'วัสดุไม่มีภาพ ' + C.MATS[k]); } ok(A.has('mat:gold') && A.has('mat:ทอง'), 'ทองไม่มีภาพ');
for (const s of items.boss_sets) { ok(A.has('seal:' + s.sin), 'ตราบอสไม่มีภาพ ' + s.sin); ok(A.has('seal:' + s.boss), 'ตราบอสไม่มีภาพ ' + s.boss); ok(A.has('sin:' + s.sin), 'ตราบาปไม่มีภาพ ' + s.sin); }
const old = [...fs.readFileSync(path.join(ROOT, 'game/src/61_gemart.js'), 'utf8').split('const IC = {')[1].split('const P2 = {}')[0].matchAll(/^ {4}(\w+): \{ [frs]/gm)].map(m => m[1]); ok(old.length > 50, 'อ่านชื่อรูปเดิมไม่ได้'); for (const k of old) ok(A.has('ui:' + k), 'เครื่องหมายเดิมไม่มีภาพใหม่ ' + k);
ok(!A.has('gem:ไม่มีจริง') && !A.has('อะไร:ลูกไฟ') && A.canvas('gem:ไม่มีจริง', 40) === null && A.el('rune:ไม่มีจริง', 40) === null, 'ชื่อที่ไม่มีต้องคืนค่าว่าง'); ok(A.has('ลูกไฟ'), 'ไม่ใส่ชนิด = เจม');

// ---------------- 2 กรอบตามบทบาท สีตามธาตุ
const WANT = { aura: 'aura', buff: 'buff', shield: 'shield', summon: 'summon', move: 'move', curse: 'curse', control: 'control', heal: 'heal', trap: 'trap', util: 'util', dot: 'area' };
for (const g of gems) { const s = K.shapeOf(g); ok(K.SHAPES[s] && K.SHAPE_TH[s], 'ไม่รู้จักกรอบ ' + s + ' ' + g.name); if (WANT[g.role]) ok(s === WANT[g.role], 'กรอบผิดบทบาท ' + g.name); else ok(s === (/^วง|โปรย/.test(g.shape_th) ? 'area' : 'attack'), 'กรอบผิด ' + g.name); if (g.element !== '-') ok(K.toneOf(g) === K.TONE[g.element.split('/')[0]], 'สีไม่ตรงธาตุ ' + g.name); }
ok(new Set(Object.keys(K.SHAPES).map(s => K.SHAPES[s](1))).size === 12, 'ทรงกรอบซ้ำ');

// ---------------- 3 วาดได้ทุกอัน ทุกขนาด ไม่ซ้ำกัน
const sig = new Map(); let most = [0, ''];
for (const kind of A.kinds()) for (const k of A.list(kind)) for (const px of [160, 40, 24]) {
  log = []; depth = 0; broken = ''; let e = ''; try { A.paint(paper(), k, 50, 50, px, px); } catch (x) { e = x.stack; } ok(!e, k + ' พัง ' + String(e).slice(0, 200)); ok(!broken, k + ' ' + px + ' ' + broken); ok(depth === 0, k + ' save/restore ไม่ครบ'); ok(log.length > 12, k + ' แทบไม่มีอะไร');
  if (px === 160) { const s = log.join('\n'); ok(!sig.has(kind + s), k + ' วาดเหมือน ' + sig.get(kind + s)); sig.set(kind + s, k); if (log.length > most[0]) most = [log.length, k]; log = []; A.paint(paper(), k, 50, 50, px, px); ok(log.join('\n') === s, k + ' วาดสองครั้งไม่เหมือนกัน'); }
}
// รูปวาด: ใช้ชื่อไฟล์เดียวกันสองเจมไม่ได้ (ฟังก์ชันเดียวกัน = ภาพเดียวกัน)
ok(new Set(Object.values(K.GEMS).map(v => String(v[0]))).size === 240, 'มีเจมใช้ภาพร่วมกัน'); ok(new Set(Object.values(K.RUNES).map(String)).size === 112, 'มีรูนใช้ภาพร่วมกัน');

// ---------------- 4 คำสั่งที่เกมเรียก
{ const c = A.canvas('gem:ลูกไฟ', 80), g = paper(); ok(c.width === 80 && A.canvas('gem:ลูกไฟ', 80) === c, 'canvas ต้องเก็บไว้ใช้ซ้ำ'); ok(A.draw(g, 'rune:รูนแยก', 10, 10, 40) && !A.draw(g, 'rune:x', 0, 0, 40), 'draw'); const e = A.el('state:มึน', 30); ok(e && e.style.width === '30px', 'el'); ok(A.glyph(g, 'lock', 0, 0, 20, '#fff') && A.glyph(g, 'lock', 0, 0, 20, 'rgba(8,2,12,.8)') && !A.glyph(g, 'ไม่มี', 0, 0, 20, '#fff'), 'glyph'); ok(K.hexOf('rgba(8,2,12,.8)') === null && K.hexOf('#abc')[0] === '#aabbcc' && K.hexOf('currentColor')[0].length === 7, 'สีที่เกมส่งมา'); }
{ const html = fs.readFileSync(path.join(ROOT, 'game/index.dev.html'), 'utf8'), L = [...html.matchAll(/icons\/src\/(\w+)\.js/g)].map(m => m[1]), F = fs.readdirSync(path.join(DIR, 'src')).map(f => f.replace('.js', '')); ok(F.every(f => L.includes(f)) && L.length === F.length, 'index.dev.html โหลดไฟล์ไอคอนไม่ครบ'); ok(html.indexOf('icons/src/plug.js') > html.indexOf('src/66_hud.js') && html.indexOf('icons/src/marks.js') < html.indexOf('src/61_gemart.js'), 'ลำดับโหลดผิด'); }
const size = fs.readdirSync(path.join(DIR, 'src')).reduce((s, f) => s + fs.statSync(path.join(DIR, 'src', f)).size, 0); ok(size < 3e6, 'เกิน 3 MB');
console.log(`เจม ${A.list('gem').length} รูน ${A.list('rune').length} สถานะ ${A.list('state').length} วัสดุ ${A.list('mat').length} ตราบอส ${A.list('seal').length} ตราบาป ${A.list('sin').length} เครื่องหมาย ${A.list('ui').length} · ละเอียดสุด ${most[1]} ${most[0]} คำสั่ง · โค้ด ${(size / 1024).toFixed(0)} KB ไม่มีไฟล์ภาพ`);
console.log(bad ? `ไม่ผ่าน ${bad} จาก ${n}` : `ผ่านทั้งหมด ${n} ข้อ`); process.exit(bad ? 1 : 0);
