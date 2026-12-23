// tools/lib.js — เปิดเบราว์เซอร์แล้ววาด   ใช้: await run([ไฟล์เพิ่ม], ฟังก์ชันในหน้าเว็บ, ค่า) -> ผล
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), read = f => fs.readFileSync(path.join(R, f), 'utf8');
const base = ['data', 'model', 'weapons', 'moves', 'render', 'hero'].map(f => `heroes/src/${f}.js`), mine = ['pen', 'sins', 'pose', 'gear', 'suit', 'suit_fix', 'cap', 'cap_fix', 'keys', 'keys_near', 'keys_two', 'keys_far', 'keys_magic', 'acts', 'body', 'head', 'hero', 'ride'].map(f => `heroline/src/${f}.js`);
// ไฟล์ชุด หมวก อาวุธตามชื่อ ตามลำดับของเกมจริง
const worn = () => [...read('index.dev.html').matchAll(/src="((?:gear|hats|weapons|items|wardrobe|heroes)\/[^"]+)"/g)].map(m => m[1]).filter(f => !/wardrobe\/src\/(ui|wardrobe)\.js|heroes\/designs/.test(f) && !base.includes(f));
async function run(extra, fn, arg, o) {
  let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); } const b = await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--disable-background-networking'] }), p = await b.newPage({ viewport: { width: 1200, height: 800 } }), err = []; p.on('pageerror', e => err.push(e.stack || String(e)));
  await p.setContent('<!doctype html><meta charset="utf-8"><body></body>'); for (const f of [...base, ...(extra || []), ...mine]) await p.addScriptTag({ content: read(f) + `\n//# sourceURL=${f}` }); let r; try { r = await p.evaluate(fn, arg); } catch (e) { err.push(e.message); } if (err.length) console.error(err.slice(0, 3).join('\n').slice(0, 1500)); await b.close(); void o; return r;
}
const save = (f, url) => { if (url) { fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log(f); } };
module.exports = { run, save, base, mine, worn, read, R };
