// tools/page.js — เปิดระบบโลกใน Chrome แบบไม่มีหน้าจอ ใช้ร่วมกันทุกเครื่องมือ   ต้องมี playwright (NODE_PATH) และ Chrome (ตัวแปร CHROME)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..');
const has = f => fs.existsSync(path.join(R, f)), zones = () => fs.readdirSync(path.join(R, 'world/zones')).filter(d => /^z\d\d/.test(d)).sort();
// ลำดับไฟล์: ระบบแมพเดิม แล้วระบบโลก แล้วโซน (ภาพก่อน แมพทีหลัง)
const core = [...['config', 'grid', 'layouts', 'data', 'town', 'gen', 'nav', 'spots', 'pit'].map(f => `maps/src/${f}.js`), ...['kit', 'common', 'spots', 'looks', 'mobs', 'town'].map(f => `maps/art/${f}.js`), ...['render', 'minimap'].map(f => `maps/view/${f}.js`), 'world/src/atlas.js', 'world/src/mobs.js', 'world/src/build.js', ...['brush', 'nature', 'homes', 'props', 'folk'].map(f => `world/art/${f}.js`), ...['ground', 'zone'].map(f => `world/view/${f}.js`), 'world/art/base.js', ...['moves', 'pen', 'fx'].map(f => `mobs/src/${f}.js`), 'world/mobs/roster.js'];
const mobArt = only => (has('world/mobs') ? fs.readdirSync(path.join(R, 'world/mobs')) : []).filter(f => /^art_z\d\d.*\.js$/.test(f) && (!only || only.some(z => f.includes(z.slice(0, 3))))).sort().map(f => 'world/mobs/' + f).concat('mobs/src/mobs.js');
const files = only => core.concat(mobArt(only), zones().filter(z => !only || only.includes(z)).flatMap(z => { const L = fs.readdirSync(path.join(R, 'world/zones', z)).filter(f => /\.js$/.test(f)).sort((a, b) => (/^map/.test(a) - /^map/.test(b)) || (a < b ? -1 : 1)); return L.map(f => `world/zones/${z}/${f}`); })).filter(has);
async function open(o) {
  o = o || {}; let pw; try { pw = require('playwright'); } catch (e) { try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (e2) { throw new Error('ไม่พบ playwright: ตั้ง NODE_PATH ให้ชี้โฟลเดอร์ node_modules ที่มี playwright หรือ npm i -g playwright'); } } const { chromium } = pw, b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu'] }), p = await b.newPage({ viewport: { width: o.w || 1280, height: o.h || 720 } }), err = []; p.on('pageerror', e => err.push(e.stack || String(e))); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  await p.setContent('<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#222}</style><canvas id="c"></canvas>'); for (const f of files(o.zones)) { await p.addScriptTag({ content: fs.readFileSync(path.join(R, f), 'utf8') + `\n//# sourceURL=${f}` }); if (err.length) break; }
  return { b, p, err, close: () => b.close() };
}
// โฟลเดอร์โซนของแมพหรือชุดภาพนี้ (z05_town, zone5) โหลดเฉพาะโซนนั้น โซนอื่นพังก็ไม่กระทบ   ไม่รู้จัก = โหลดทุกโซน
const zoneOf = id => { const m = /^z(\d\d)/.exec(id || '') || /^zone(\d+)$/.exec(id || ''), k = m && 'z' + m[1].padStart(2, '0'), L = k ? zones().filter(z => z.startsWith(k)) : []; return L.length ? L : null; };
module.exports = { open, files, zones, zoneOf, R };
