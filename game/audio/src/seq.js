// seq.js — อ่านโน้ตที่เขียนเป็นข้อความใน songs.js แล้วแตกเป็นรายการ "เล่นอะไร เมื่อไร ดังแค่ไหน" ไม่แตะ DOM
(function (root) {
  const K = root.AldriaAudioKit || {}, D = K.dsp || require('./dsp.js'), { rng, clamp } = D;
  const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, acc = s => s === '#' ? 1 : s === 'b' ? -1 : 0;
  // ชนิดคอร์ด: [ตัวสาม, ตัวห้า, ตัวเสริม] นับเป็นครึ่งเสียงจากราก ("5" ไม่มีตัวสาม ใช้ตัวห้าแทน)
  const QUAL = { '': [4, 7], m: [3, 7], 5: [7, 7], 7: [4, 7, 10], m7: [3, 7, 10], maj7: [4, 7, 11], sus4: [5, 7], sus2: [2, 7], dim: [3, 6], aug: [4, 8], 6: [4, 7, 9], m6: [3, 7, 9], add9: [4, 7, 14], m9: [3, 7, 14] };

  function chord(t) { const m = /^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/.exec(t); if (!m || !(m[3] in QUAL)) throw new Error('คอร์ดอ่านไม่ออก: ' + t); const r = (PC[m[1].toLowerCase()] + acc(m[2]) + 12) % 12; return { name: t, root: r, q: QUAL[m[3]], low: m[4] ? (PC[m[4].toLowerCase()] + acc(m[5]) + 12) % 12 : r }; }
  // 'Am . F,G' = ห้องละคอร์ด  . = ค้างคอร์ดเดิม  , = แบ่งห้อง
  function chords(str, bar) { const o = []; let last; str.trim().split(/\s+/).forEach((b, i) => { const q = b.split(','), L = bar / q.length; q.forEach((t, k) => { if (t === '.') { o[o.length - 1].n += L; return; } last = chord(t); o.push({ s: i * bar + k * L, n: L, c: last }); }); }); o.bars = str.trim().split(/\s+/).length; return o; }
  // 'a4:6 b3 /e4:8! -:4 | ...'  :ความยาวเป็นช่อง (ไม่ใส่ = เท่าตัวก่อน)  / = รูดมาจากโน้ตก่อน  ! = เน้น  - = เงียบ
  function melody(str, bar, where) {
    const o = []; let s = 0, n = bar / 4, prev = null, b = 0;
    for (const t of str.trim().split(/\s+/)) {
      if (t === '|') { b++; if (s !== b * bar) throw new Error(`${where}: ห้องที่ ${b} ยาว ${s - (b - 1) * bar} ช่อง ควรเป็น ${bar}`); continue; }
      const m = /^(\/?)(?:([a-g])([#b]?)(\d)|-)(?::([\d.]+))?(!?)$/.exec(t); if (!m) throw new Error(`${where}: อ่านโน้ตไม่ออก "${t}"`); if (m[5]) n = +m[5];
      if (m[2]) { const k = 12 * (+m[4] + 1) + PC[m[2]] + acc(m[3]); o.push({ s, n, m: k, v: m[6] ? 1 : .84, sl: m[1] && prev != null ? prev : null }); prev = k; } s += n;
    } if (s % bar) throw new Error(`${where}: ห้องสุดท้ายยาวไม่ครบ (${s % bar}/${bar})`); o.len = s; return o;
  }
  // ลายจังหวะ: 1 ตัวอักษร = 1 ช่อง  | คั่นห้องให้อ่านง่าย  (024) = หลายเสียงพร้อมกัน
  function pattern(str) { const o = []; for (const m of str.replace(/[|\s]/g, '').matchAll(/\(([^)]*)\)|(.)/g)) o.push(m[1] != null ? m[1] : m[2]); return o; }
  // ตัวเลขในลาย = เสียงของคอร์ด: 0 ราก 1 สาม 2 ห้า 3-5 สูงขึ้นหนึ่งช่วงคู่แปด 6 ราก+2 9 สาม+2  7 8 = ตัวเสริม (ไม่มีให้ใช้ราก)
  function tone(c, d, lo) { const up = pc => lo + ((pc - lo) % 12 + 12) % 12, r = up(c.root), [t, f, x] = c.q; switch (d) { case '0': return up(c.low); case '1': return r + t; case '2': return r + f; case '3': return r + 12; case '4': return r + 12 + t; case '5': return r + 12 + f; case '6': return r + 24; case '9': return r + 24 + t; case '7': return r + (x == null ? 12 : x % 12); case '8': return r + (x == null ? 12 : x % 12 + 12); } throw new Error('ลายใช้เลขไม่รู้จัก: ' + d); }
  // เลือกเสียงคอร์ดของเครื่องลากให้ขยับจากคอร์ดก่อนน้อยที่สุด
  function voicing(c, k, lo, hi, prev) {
    const pcs = new Set([c.root, (c.root + c.q[0]) % 12, (c.root + c.q[1]) % 12]); if (k > 3 && c.q[2] != null) pcs.add((c.root + c.q[2]) % 12); const all = []; for (let m = lo; m <= hi; m++) if (pcs.has(m % 12)) all.push(m);
    let best = null, bs = 1e9; for (let i = 0; i + k <= all.length; i++) { const v = all.slice(i, i + k), d = prev ? v.reduce((a, m, j) => a + Math.abs(m - prev[j]), 0) : Math.abs(v[0] + v[k - 1] - lo - hi); if (d < bs) { bs = d; best = v; } } return best || all;
  }
  const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
  function step(m, d, key) { const S = SCALE[key[1]], r = PC[key[0][0].toLowerCase()] + acc(key[0][1]), x = ((m - r) % 12 + 12) % 12; let i = S.findIndex(v => v >= x); if (i < 0) i = 7; const off = x - (i < 7 ? S[i] : 12), j = i + d, o = Math.floor(j / 7); return m - x + S[j - o * 7] + o * 12 + off; }   // เลื่อนตามขั้นของบันไดเสียง

  // เสียงประสานใต้ทำนอง: เสียงของคอร์ดที่อยู่ต่ำกว่าราวคู่สาม ถ้าทำนองเป็นโน้ตผ่านให้ลดสองขั้นของบันไดเสียง
  function under(m, c, key) { const pcs = [c.root, (c.root + c.q[0]) % 12, (c.root + c.q[1]) % 12, c.q[2] == null ? -1 : (c.root + c.q[2]) % 12]; if (!pcs.includes(m % 12)) return step(m, -2, key); for (const d of [4, 3, 5, 6, 7, 8, 9]) if (pcs.includes((m - d) % 12)) return m - d; return m - 12; }

  // แปลงเพลงเป็นรายการโน้ตของหนึ่งรอบ
  function compile(S) {
    const T = { id: S.id, name: S.name, bar: S.bar, beat: S.beat, spb: 60 / S.bpm / S.beat, tracks: [], parts: [], song: S }, P = {}; let at = 0;
    for (const k in S.ch) { const c = chords(S.ch[k], S.bar); P[k] = { c, len: c.bars * S.bar }; }
    S.form.forEach((f, i) => { if (!P[f]) throw new Error(S.id + ': ไม่มีท่อน ' + f); T.parts.push({ k: f, s: at, n: P[f].len, i }); at += P[f].len; }); T.steps = at; T.sec = at * T.spb;
    S.tr.forEach(([ins, o], ti) => {
      const kind = ['arp', 'bass', 'pad', 'mel', 'drm', 'bed'].find(k => k in o), notes = [], r = rng(ti * 7919 + 13), src = o[kind], pick = k => typeof src === 'string' || typeof src === 'number' ? src : src[k] !== undefined ? src[k] : src['*'], where = S.id + '/' + ins;
      if (kind === 'bed') notes.push({ s: 0, n: 1e9, m: 60, v: 1 });
      let prev = null; for (const p of kind === 'bed' ? [] : T.parts) {
        const v = pick(p.k); if (v == null || v === '') continue; const { c, len } = P[p.k], at = s => { let q = c[0]; for (const x of c) { if (x.s <= s) q = x; else break; } return q.c; };
        if (kind === 'mel') { const M = melody(v, S.bar, where + '/' + p.k); if (M.len !== len) throw new Error(`${where}/${p.k}: ยาว ${M.len / S.bar} ห้อง ควรเป็น ${len / S.bar}`); for (const q of M) { if (q.s + (o.dl || 0) >= len) continue; const tr = m => (o.har ? under(m, at(q.s), S.key) : m) + (o.tp || 0); notes.push({ s: p.s + q.s + (o.dl || 0), n: q.n, m: tr(q.m), v: q.v, sl: q.sl == null ? null : tr(q.sl) }); } }
        else if (kind === 'pad') { for (const q of c) { prev = voicing(q.c, v, o.lo, o.hi, prev); for (const m of prev) notes.push({ s: p.s + q.s, n: q.n, m, v: .8 }); } }
        else { const L = pattern(v); if (L.length % S.bar || len % L.length) throw new Error(`${where}/${p.k}: ลายยาว ${L.length} ช่อง ไม่ลงห้อง (${S.bar} ช่อง ${len / S.bar} ห้อง)`);
          const cut = s => { let e = len; for (const x of c) if (x.s > s) { e = x.s; break; } return e - s; };                 // เหลือกี่ช่องก่อนเปลี่ยนคอร์ด เสียงค้างต้องหยุดก่อน ไม่งั้นกัดกัน
          for (let s = 0; s < len; s++) { let ch = L[s % L.length]; if (kind === 'bass' && (ch === '.' || ch === '') && s % S.bar && c.some(x => x.s === s)) ch = '0'; if (ch === '.' || ch === '') continue; const strong = s % S.bar === 0 ? 1 : s % S.beat === 0 ? .88 : .74;
            if (kind === 'drm') { notes.push({ s: p.s + s, n: 1, m: 60, v: ch === 'X' ? 1 : ch === 'o' ? .42 : .7 }); continue; }
            let n = 1; while (s + n < len && L[(s + n) % L.length] === '.' && n < (o.hold || S.bar)) n++; n = Math.min(kind === 'bass' ? n : Math.max(n, o.ring || 0), cut(s)); [...ch].forEach((d, i) => notes.push({ s: p.s + s, n, m: tone(at(s), d, o.lo) + (o.tp || 0), v: strong * (i ? .85 : 1), dt: i * (o.strum || 0) })); } }
      }
      const hum = kind === 'drm' ? .004 : kind === 'pad' ? 0 : .007; for (const q of notes) { q.p = (T.parts.find(p => q.s < p.s + p.n) || T.parts[0]).i; q.dt = (q.dt || 0) + (kind === 'bed' ? 0 : r() * hum); q.v *= 1 - r() * .12; q.k = kind === 'drm' ? 1 + (r() - .5) * .035 : 1; }
      notes.sort((a, b) => a.s - b.s); T.tracks.push(Object.assign({ on: 0, off: null, v: 0, pan: 0, rev: .2, ech: 0, turn: null }, o, { ins, kind, notes }));
    }); return T;
  }
  // โน้ตของแทร็กหนึ่งในช่วงช่อง [a, b) นับต่อเนื่องข้ามรอบ จึงไม่มีรอยต่อ
  function* events(T, tr, a, b) { for (let L = Math.floor(a / T.steps); L * T.steps < b; L++) { if (tr.turn && L % tr.turn[1] !== tr.turn[0]) continue; if (tr.kind === 'bed') { if (L === 0 && a <= 0) yield { t: 0, q: tr.notes[0], L }; continue; } for (const q of tr.notes) { const t = L * T.steps + q.s; if (t >= b) break; if (t >= a) yield { t, q, L }; } } }
  // ความดังของแทร็กที่ความเข้ม I: ดังขึ้นช่วง on ถึง on+0.15 และเบาลงช่วง off ถึง off+0.15
  const ramp = (x, a) => { const u = clamp((x - a) / .15, 0, 1); return u * u * (3 - 2 * u); };
  const layer = (tr, I) => (tr.on > 0 ? ramp(I, tr.on) : 1) * (tr.off == null ? 1 : 1 - ramp(I, tr.off));

  // ตอนเดินสำรวจ ทำนองหลักเล่นท่อนเว้นท่อน (รอบถัดไปสลับกัน) หูได้พัก เพราะดันหนึ่งรอบเปิดเพลงเดิม 10-18 นาที พอสู้แล้วเล่นทุกท่อน
  const resting = (tr, ev, I) => I < .3 && tr.kind === 'mel' && !tr.on && (ev.L + ev.q.p) % 2 === 1;

  const X = { chord, chords, melody, pattern, tone, voicing, step, under, compile, events, layer, resting };
  (root.AldriaAudioKit = root.AldriaAudioKit || {}).seq = X; if (typeof module !== 'undefined' && module.exports) module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
