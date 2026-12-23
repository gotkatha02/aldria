// lib.js — เปิด Chrome วาดไอคอนแล้วเก็บเป็นไฟล์ภาพ (ใช้กับ sheet.js และหน้าทดลอง)   ต้องมี Google Chrome หรือ Chromium
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process'), DIR = path.resolve(__dirname, '..');
const FILES = ['pen', 'frame', 'parts_arms', 'parts_power', 'parts_life', 'gems1', 'gems2', 'gems3', 'runes', 'marks', 'index'].map(f => path.join(DIR, 'src', f + '.js')).filter(f => fs.existsSync(f));
const chrome = () => process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f => fs.existsSync(f));
// รันสคริปต์ในหน้าเปล่า คืนค่าที่สคริปต์คืน (ข้อความ เช่น dataURL หรือ JSON)
function run(body, data) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-')), f = path.join(d, 'p.html'); fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><body><script>window.DATA=${JSON.stringify(data || null).replace(/</g, '\\u003c')};window.onerror=(m,s,l,c,e)=>{document.title='ERR';document.body.textContent='ERR '+(e&&e.stack||m)};</script>${FILES.map(q => `<script>${fs.readFileSync(q, 'utf8').replace(/<\/script/g, '<\\/script')}</script>`).join('')}<script>(async()=>{try{const r=await(${body})();document.body.textContent='OK'+r}catch(e){document.body.textContent='ERR '+(e.stack||e)}})()</script>`);
  const o = execFileSync(chrome(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--run-all-compositor-stages-before-draw', '--dump-dom', '--user-data-dir=' + path.join(d, 'u'), 'file://' + f], { maxBuffer: 1 << 30, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); fs.rmSync(d, { recursive: true, force: true });
  const m = o.match(/<body>([\s\S]*?)<\/body>/), t = (m ? m[1] : o).trim(); if (!t.startsWith('OK')) throw new Error(t.slice(0, 1500)); return t.slice(2).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
const save = (out, url) => { fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); return out; };
module.exports = { run, save, DIR, FILES };
