// chrome.js — เปิดตัวเล่นจริงใน Chrome (ผ่าน Playwright) แล้วเรนเดอร์แบบออฟไลน์ด้วยเวลาเสมือน ใช้ในเทสต์และ render.js
const fs = require('fs'), path = require('path'), { execSync } = require('child_process'), SRC = path.join(__dirname, '../src'), FILES = ['dsp', 'instruments', 'sfx', 'seq', 'songs', 'rules', 'player'];
function playwright() { for (const p of ['playwright', 'playwright-core']) { try { return require(p); } catch (e) { /* ลองที่ติดตั้งแบบ global */ } try { return require(path.join(execSync('npm root -g', { encoding: 'utf8' }).trim(), p)); } catch (e) { /* ไม่มี */ } } return null; }
async function open(opts = {}) {
  const pw = playwright(); if (!pw) return null; const exe = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(f => fs.existsSync(f)); let b; try { b = await pw.chromium.launch({ executablePath: exe, args: ['--autoplay-policy=user-gesture-required', '--disable-background-networking', '--disable-sync', '--no-first-run', '--disable-component-update', ...(opts.args || [])] }); } catch (e) { try { b = await pw.chromium.launch(); } catch (e2) { return null; } }
  const c = await b.newContext(opts.context || {}), page = await c.newPage(); page.on('pageerror', e => console.log('หน้าเว็บ error:', e.message)); page.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') console.log('หน้าเว็บ:', m.text()); }); if (opts.url) await page.goto(opts.url); else { await page.goto('about:blank'); for (const f of FILES) await page.addScriptTag({ content: fs.readFileSync(path.join(SRC, f + '.js'), 'utf8') }); }
  return { b, c, page };
}
// เรนเดอร์ฉากหนึ่ง: { song, intensity, sec, calls: [[เวลา, ชื่อ, {x, vol}], ...], volume } คืน { ch: [Float32Array, Float32Array], sr, info }
async function scene(page, s) {
  const r = await page.evaluate(async s => {
    const A = window.AldriaAudio, X = A._test, sr = s.sr || 44100, off = new OfflineAudioContext(2, Math.ceil(s.sec * sr), sr); X.attach(off); if (s.volume) A.volume(s.volume); const names = [...new Set((s.calls || []).map(c => c[1]))]; await A.preload(names);
    if (s.song) { A.music(s.song, { intensity: s.intensity == null ? 'auto' : s.intensity }); while (!X.cur || X.cur.name !== s.song) await new Promise(r => setTimeout(r, 20)); await Promise.all([...X.store.values()].map(j => j.ok || j.p)); }
    const calls = (s.calls || []).slice().sort((a, b) => a[0] - b[0]), info = []; let i = 0; const step = .05, go = at => { if (at >= s.sec) return; off.suspend(at).then(() => { while (i < calls.length && calls[i][0] <= at + 1e-6) { A.sfx(calls[i][1], calls[i][2] || {}); i++; } X.tick(); const st = X.cur; info.push([+at.toFixed(2), st ? +(st.I || 0).toFixed(3) : 0, X.live.size]); go(at + step); off.resume(); }); };
    while (i < calls.length && calls[i][0] <= 0) { A.sfx(calls[i][1], calls[i][2] || {}); i++; } X.tick(); go(step); const buf = await off.startRendering(), b64 = c => { const u = new Uint8Array(c.buffer), p = []; for (let k = 0; k < u.length; k += 32768) p.push(String.fromCharCode.apply(null, u.subarray(k, k + 32768))); return btoa(p.join('')); }; return { ch: [0, 1].map(c => b64(buf.getChannelData(c).slice())), sr, info };
  }, s);
  return { ch: r.ch.map(b => { const u = Buffer.from(b, 'base64'); return new Float32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); }), sr: r.sr, info: r.info };
}
module.exports = { open, scene, FILES };
