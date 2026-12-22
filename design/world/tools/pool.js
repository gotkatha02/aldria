// pool.js — แบ่งงานเป็น 14 โปรเซส (แบบเริ่มต้นละ 1) ผลจึงเหมือนเดิมทุกเครื่องไม่ว่ามีกี่คอร์
'use strict';
const { fork } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
module.exports = function run(mode, data, opt) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aldria-world-')), f = path.join(dir, 'data.json'); fs.writeFileSync(f, JSON.stringify(data)); const N = 14, out = Array(N); let next = 0;
  const one = () => new Promise((ok, bad) => { const i = next++; if (i >= N) { ok(); return; } const p = fork(path.join(__dirname, 'worker.js'), [mode, f, String(i), JSON.stringify(opt || {})], { stdio: ['ignore', 'ignore', 'inherit', 'ipc'] }); p.on('message', m => { out[i] = m; }); p.on('exit', c => { if (c || !out[i]) bad(new Error('งาน ' + mode + ' แบบที่ ' + i + ' พัง')); else one().then(ok, bad); }); });
  const n = Math.max(1, Math.min(N, +process.env.JOBS || os.cpus().length)); return Promise.all(Array.from({ length: n }, one)).then(() => { fs.rmSync(dir, { recursive: true, force: true }); return out; });
};
