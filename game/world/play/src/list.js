// list.js — ไฟล์ที่หลับอยู่ในหน้าเกม (AldriaFiles): โค้ดของแต่ละโซน ภาพมอน และระบบใหญ่ที่ยังไม่ต้องใช้ตอนเปิดเกม (data-nap ใน index.dev.html)
//   ไฟล์เกมที่ประกอบแล้ว: โค้ดนอนอยู่ในหน้าเป็นข้อความ ปลุกเมื่อผู้เล่นเดินเข้าใกล้หรือเมื่อจะใช้ เปิดเกมจึงเร็วเท่าเดิมไม่ว่ามีกี่โซน
//   หน้า index.dev.html: โหลดทุกไฟล์ตอนเปิด รายชื่อมาจาก world/play/files.js ที่ python3 game/tools/assemble.py เขียนให้ (ยังไม่ได้รัน = ลองชื่อมาตรฐาน)
//   AldriaFiles.need(5)      ปลุกโซน 5 ทั้งหมดเดี๋ยวนี้        need('map')   ปลุกระบบแผนที่โลก
//   AldriaFiles.step(5)      ปลุกทีละไฟล์ คืน false เมื่อครบ       AldriaFiles.text(5)   [[ชื่อไฟล์, โค้ด], ...]
//   โค้ดที่หลับอยู่ถูกบีบไว้ท้ายหน้า หลังคำสั่งเปิดเกม หน้าแรกจึงขึ้นก่อนเบราว์เซอร์อ่านไฟล์จบ (เน็ตช้าเห็นผลมาก) และไฟล์เกมเล็กลง
//   ปลุกได้เมื่อ ready() จริง คือไฟล์มาครบทั้งหน้าแล้ว   รอด้วย await AldriaFiles.when()
(function () {
  const F = window.ALDRIA_WORLD_FILES || {}, awake = new Set(); let L = null;
  const guess = { mobs: W => W.ZONES.filter(z => z.n).map(z => `world/mobs/art_${z.id}.js`), zones: W => W.ZONES.flatMap(z => ['art', ...(z.n ? ['map_f1', 'map_town', 'map_f2'] : ['map_city'])].map(f => `world/zones/${z.dir}/${f}.js`)) };
  // ทุกไฟล์ที่หลับอยู่ในหน้านี้ แยกตามโซน   รายชื่อ (ALDRIA_NAPS) อยู่หัวหน้า จึงรู้ว่ามีแมพไหนตั้งแต่ก่อนอ่านโค้ดถึง   แมพที่มีจริงดูจากชื่อไฟล์ map_f1.js = z05_f1
  const list = () => { if (L) return L; L = { by: {}, maps: new Set() }; for (const [k, f] of window.ALDRIA_NAPS || []) { const z = isNaN(k) ? k : +k, m = /zones\/.*\/map_(\w+)\.js$/.exec(f); (L.by[z] = L.by[z] || []).push(f); if (m) L.maps.add('z' + String(z).padStart(2, '0') + '_' + m[1]); } return L; };
  // คลายโค้ด (deflate แบบ zlib) ห่อละราว 7 ms   ทำเองแทน DecompressionStream เพราะต้องได้ผลทันที และใช้ได้ทุกเบราว์เซอร์
  function inflate(b) {
    let p = 2, hold = 0, have = 0, out = new Uint8Array(b.length * 4), n = 0, last = 0; const room = k => { if (n + k > out.length) { const o = new Uint8Array(Math.max(out.length * 2, n + k)); o.set(out); out = o; } }, bits = k => { while (have < k) { hold |= b[p++] << have; have += 8; } const v = hold & ((1 << k) - 1); hold >>>= k; have -= k; return v; };
    const table = L => { const count = new Uint16Array(16), at = new Uint16Array(16), sym = new Uint16Array(L.length); for (const l of L) count[l]++; count[0] = 0; for (let i = 1; i < 16; i++) at[i] = at[i - 1] + count[i - 1]; L.forEach((l, i) => { if (l) sym[at[l]++] = i; }); return [count, sym]; };
    const read = ([count, sym]) => { let code = 0, first = 0, at = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const c = count[l]; if (code - c < first) return sym[at + code - first]; at += c; first = (first + c) << 1; code <<= 1; } throw new Error('ไฟล์เกมไม่ครบ'); };
    const LB = [], LX = [], DB = [], DX = []; for (let i = 0, v = 3; i < 28; i++) { LX[i] = i < 8 ? 0 : (i >> 2) - 1; LB[i] = v; v += 1 << LX[i]; } LB[28] = 258; LX[28] = 0; for (let i = 0, v = 1; i < 30; i++) { DX[i] = i < 4 ? 0 : (i >> 1) - 1; DB[i] = v; v += 1 << DX[i]; }
    while (!last) {
      last = bits(1); const kind = bits(2); let T, D; if (!kind) { hold = have = 0; const k = b[p] | b[p + 1] << 8; p += 4; room(k); out.set(b.subarray(p, p + k), n); p += k; n += k; continue; }
      if (kind === 1) { const L = Array(288).fill(8, 0, 144).fill(9, 144, 256).fill(7, 256, 280).fill(8, 280); T = table(L); D = table(Array(30).fill(5)); } else { const a = bits(5) + 257, d = bits(5) + 1, c = bits(4) + 4, H = Array(19).fill(0), L = []; for (let i = 0; i < c; i++) H[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3); const Q = table(H); while (L.length < a + d) { const s = read(Q); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; let k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (k--) L.push(v); } } T = table(L.slice(0, a)); D = table(L.slice(a)); }
      for (;;) { const s = read(T); if (s < 256) { room(1); out[n++] = s; } else if (s === 256) break; else { const k = LB[s - 257] + bits(LX[s - 257]), q = read(D), d = DB[q] + bits(DX[q]); room(k); for (let i = 0; i < k; i++, n++) out[n] = out[n - d]; } }
    } return out.subarray(0, n);
  }
  // เปิดห่อของโซนหรือระบบเมื่อมีคนขอครั้งแรก   ในห่อ: ชื่อไฟล์ \0 โค้ด \0 ชื่อไฟล์ \0 โค้ด ...
  const texts = new Map(), open = k => { const s = document.querySelector(`script[data-nap="${k}"]`); if (!s) return; const t = atob(s.textContent), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); s.remove(); const T = new TextDecoder().decode(inflate(b)).split('\0'); for (let i = 0; i < T.length; i += 2) texts.set(T[i], T[i + 1]); };
  const code = (z, f) => { if (!texts.has(f)) open(z); return texts.get(f) || ''; }, ready = () => !window.ALDRIA_NAPS || document.readyState !== 'loading';
  const wake = (z, f) => { awake.add(f); const e = document.createElement('script'); e.textContent = code(z, f); document.head.append(e); e.remove(); const M = window.AldriaMobs; if (/mobs\/art_/.test(f) && M) for (const n in M.DEFS) M.DEFS[n].name = n; };      // ภาพมอนที่ตื่นทีหลังยังไม่มีใครติดชื่อให้
  window.AldriaFiles = {
    write(k) { for (const f of F[k] || guess[k](window.AldriaWorld)) document.write(`<script src="${f}"><\/script>`); },
    ready, inflate, when: () => new Promise(r => { if (ready()) r(); else document.addEventListener('DOMContentLoaded', () => r(), { once: true }); }),
    has: id => list().maps.has(id), awake: z => !(list().by[z] || []).some(f => !awake.has(f)),
    step(z) { const f = ready() && (list().by[z] || []).find(f => !awake.has(f)); if (!f) return false; try { wake(z, f); } catch (e) { console.error(f, e); } return true; },
    need(z) { while (this.step(z)); }, text: z => (ready() ? list().by[z] || [] : []).map(f => [f, code(z, f)]),
  };
})();
