// pack.js: ย่อเซฟเป็นข้อความที่ก้อปได้ และตรวจว่าไม่ขาดไม่เพี้ยน  ไม่แตะ DOM
//   AldriaSaves.pack(ข้อมูล) -> 'ALDRIASAVE1:<crc>:<base64>'     AldriaSaves.unpack(ข้อความ) -> ข้อมูล (เสียหายจะ throw ข้อความไทย)
(function (root) {
  'use strict';
  const TAG = 'ALDRIASAVE1:', MAX = 48e6;                 // เพดานหลังคลาย กันข้อความที่ตั้งใจทำให้บวม

  const TABLE = new Int32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
  function crc(s) {                                        // ของข้อความ (อ่านทีละรหัสอักษร 16 บิต) คืนเลขฐาน 36
    let c = -1; for (let i = 0; i < s.length; i++) { const x = s.charCodeAt(i); c = TABLE[(c ^ x) & 255] ^ (c >>> 8); c = TABLE[(c ^ (x >> 8)) & 255] ^ (c >>> 8); }
    return ((c ^ -1) >>> 0).toString(36);
  }

  // LZ77 แบบง่าย: [จำนวนตัวตรง][ตัวตรง][ความยาวที่ซ้ำ][ถอยหลังกี่ไบต์] วนไป  ความยาวที่ซ้ำ 0 = จบ
  function squeeze(b) {
    const out = [], head = new Int32Array(65536).fill(-1), prev = new Int32Array(b.length), num = n => { while (n > 127) { out.push(n & 127 | 128); n = Math.floor(n / 128); } out.push(n); };
    const at = i => (Math.imul(b[i] | b[i + 1] << 8 | b[i + 2] << 16 | b[i + 3] << 24, 0x9E3779B1) >>> 16), add = i => { if (i + 4 <= b.length) { const h = at(i); prev[i] = head[h]; head[h] = i; } };
    let i = 0, from = 0;
    while (i + 4 <= b.length) {
      let best = 0, dist = 0;
      for (let p = head[at(i)], n = 0; p >= 0 && n < 24; p = prev[p], n++) { let k = 0; while (i + k < b.length && b[p + k] === b[i + k]) k++; if (k > best) { best = k; dist = i - p; } }
      if (best < 5) { add(i++); continue; }
      num(i - from); for (let k = from; k < i; k++) out.push(b[k]); num(best); num(dist); for (let k = 0; k < best; k++) add(i + k); i = from = i + best;
    }
    num(b.length - from); for (let k = from; k < b.length; k++) out.push(b[k]); num(0); return Uint8Array.from(out);
  }
  function expand(b) {
    let out = new Uint8Array(Math.max(1024, b.length * 8)), n = 0, i = 0; const bad = () => { throw new Error('ข้อความเซฟเสียหาย'); };
    const num = () => { let v = 0, m = 1, x; do { if (i >= b.length || m > 1e12) bad(); x = b[i++]; v += (x & 127) * m; m *= 128; } while (x > 127); return v; };
    const room = k => { if (n + k > MAX) bad(); if (n + k > out.length) { const q = new Uint8Array(Math.max(out.length * 2, n + k)); q.set(out); out = q; } };
    for (;;) {
      const lit = num(); if (i + lit > b.length) bad(); room(lit); out.set(b.subarray(i, i + lit), n); n += lit; i += lit;
      const len = num(); if (!len) return out.subarray(0, n); const d = num(); if (!d || d > n) bad(); room(len); for (let k = 0; k < len; k++, n++) out[n] = out[n - d];
    }
  }
  const to64 = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); };
  const from64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));

  function pack(data) { const s = JSON.stringify(data); return TAG + crc(s) + ':' + to64(squeeze(new TextEncoder().encode(s))); }
  function unpack(text) {
    const t = String(text == null ? '' : text).replace(/[\s\u200b\ufeff]+/g, ''), m = /^ALDRIASAVE(\d+):([0-9a-z]+):([A-Za-z0-9+/=]+)$/.exec(t);      // แชทชอบตัดบรรทัดให้
    if (!m) throw new Error(/^ALDRIA1:/.test(t) ? 'นี่คือโค้ดบิ้ว ไม่ใช่เซฟ' : /^ALDRIASAVE/.test(t) ? 'ข้อความเซฟมาไม่ครบ ก้อปใหม่ทั้งก้อน' : 'ไม่ใช่เซฟของ Aldria');
    if (m[1] !== '1') throw new Error('เซฟนี้มาจากเกมรุ่นใหม่กว่า อัปเดตเกมก่อน');
    let s; try { s = new TextDecoder('utf-8', { fatal: true }).decode(expand(from64(m[3]))); } catch (e) { throw new Error('ข้อความเซฟมาไม่ครบ ก้อปใหม่ทั้งก้อน'); }
    if (crc(s) !== m[2]) throw new Error('ข้อความเซฟมาไม่ครบ ก้อปใหม่ทั้งก้อน'); return JSON.parse(s);
  }
  const api = { crc, pack, unpack };
  root.AldriaSaves = Object.assign(root.AldriaSaves || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
