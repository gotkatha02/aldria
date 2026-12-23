// baker.js — เตรียมแมพกับภาพไว้ก่อนผู้เล่นเดินถึง เกมจะได้ไม่สะดุด
//   ช่างอยู่ในเธรดหลังบ้าน (Web Worker) โหลดโค้ดชุดเดียวกับหน้าเกม: สร้างแมพ วาดแผ่นพื้น วาดต้นไม้ บ้าน คน และมอน แล้วส่งภาพกลับมาให้เกมวางเฉยๆ
//   เครื่องที่เปิดเธรดหลังบ้านไม่ได้ (เบราว์เซอร์เก่า หน้าที่ห้าม) ทำทีละชิ้นบนเธรดหลักแทน ภาพเหมือนกันทุกอย่าง
//   ตัววาดกลาง (game/maps/view/render.js) ไม่ถูกแก้ ไฟล์นี้แค่ส่งแผ่นที่เสร็จแล้วเข้าไปในคลังของตัววาด
(function () {
  'use strict'; const G = window.G, X = G && G.world, A = window.AldriaMaps, W = window.AldriaWorld, M = window.AldriaMobs; if (!X || typeof document === 'undefined') return;
  const CH = 512, now = () => performance.now(), frame = () => new Promise(r => { let done = 0; const go = () => { if (!done++) r(); }; requestAnimationFrame(go); setTimeout(go, 60); });
  const FEW = (navigator.hardwareConcurrency || 4) <= 2, EARLY = 26, INFLIGHT = FEW ? 1 : 2, KEEP = 3;      // เริ่มเตรียมเมื่อเหลือกี่ก้าวถึงประตู (มีช่าง) · งานที่ส่งค้างไว้พร้อมกัน · จำภาพกี่แมพ

  // ------------------------------------------------------------ ช่าง: ฟังก์ชันนี้ถูกส่งเป็นข้อความไปรันในเธรดหลังบ้าน ห้ามอ้างตัวแปรข้างนอก
  function WORKER(self) {
    const A = self.AldriaMaps, W = self.AldriaWorld, M = self.AldriaMobs, CH = 512, maps = new Map(), views = new Map(), arts = new Map(), Q = []; let busy = false, rest = 0;      // rest = พักกี่เท่าของเวลาที่เพิ่งใช้ (เครื่องที่มีแค่สองแกน ช่างต้องไม่แย่งเกม)
    const copy = c => { const o = new OffscreenCanvas(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); return o.transferToImageBitmap(); }, give = c => c.transferToImageBitmap ? c.transferToImageBitmap() : copy(c);
    const build = id => { let m = maps.get(id); if (!m && W.has(id)) { delete W.maps[id]; maps.set(id, m = W.load(id)); } if (!m) throw new Error('ไม่มีแมพ ' + id); return m; };
    // ชิ้นภาพใช้ร่วมกันทั้งโซน   sent = ชิ้นที่ส่งไปแล้ว ไม่ส่งซ้ำ
    const art = (d, s) => { const k = d + '|' + s; let a = arts.get(k); if (!a) { arts.set(k, a = { sp: new A.Sprites(d, s), sent: new Set() }); } return a; };
    function view(id, s) { const k = id + '|' + s; let r = views.get(k); if (!r) { r = new A.MapRenderer(new OffscreenCanvas(1, 1)); const m = build(id); Object.assign(r, { auto: false, s, live: false, quality: 1, zoom: s, w: 0 }); r.setMap(m, new A.Fog(m)); r.sprites = art(m.dungeon, s).sp; r.cap = 1e9; views.set(k, r); } return r; }
    function pieces(a, tr) { const L = []; for (const [k, q] of a.sp.c) { if (a.sent.has(k)) continue; a.sent.add(k); const img = copy(q.img); tr.push(img); L.push({ k, img, X: q.X, Y: q.Y, cols: q.cols, l: q.l, r: q.r, up: q.up, dn: q.dn, ax: q.ax, ay: q.ay, w: q.w, h: q.h }); } return L; }
    // ตัดฟังก์ชันที่ติดมาในของบนแมพ
    const plain = (o, d) => { if (typeof o === 'function') return undefined; if (!o || typeof o !== 'object' || ArrayBuffer.isView(o) || d > 5) return o; if (Array.isArray(o)) return typeof o[0] === 'object' || typeof o[0] === 'function' ? o.map(v => plain(v, d + 1)) : o; const r = {}; for (const k in o) if (typeof o[k] !== 'function') r[k] = plain(o[k], d + 1); return r; };
    // งานยาวเป็น generator ทำทีละนิด แผ่นพื้นที่จอรออยู่จะได้แซงได้
    const DO = {
      rest(j) { rest = j.k; return null; },
      code(j) { for (const [f, t] of j.files) try { self.importScripts(URL.createObjectURL(new Blob([t], { type: 'text/javascript' }))); } catch (e) { self.postMessage({ op: 'note', err: f + ': ' + e.message }); } return null; },
      map(j) { const { at, pen, mood, ...m } = build(j.id); return [{ map: plain(m, 0), moody: !!mood }, []]; },      // ท้องฟ้าของแมพมีฟังก์ชัน ส่งข้ามเธรดไม่ได้ ฝั่งเกมหยิบจากแปลนเอง (moodOf)
      put(j) { maps.set(j.id, j.map); for (const k of views.keys()) if (k.startsWith(j.id + '|')) views.delete(k); return null; },
      plate(j) {
        const r = view(j.id, j.s), k = j.cx + ',' + j.cy, V = { x0: j.cx * CH, y0: j.cy * CH, x1: (j.cx + 1) * CH, y1: (j.cy + 1) * CH }, f = r.make('floors', k, j.cx, j.cy), c = r.make('chunks', k, j.cx, j.cy), tr = [], a = art(r.map.dungeon, j.s);
        for (const e of r.statics(V, true, true)) if (e.t === 'cell') r.cellSprite(e.c, e.u, e.v, true); else r.binSprite(e, true);      // แบบไม่มีเงา ตัววาดใช้บังตัวละคร
        const pack = (q, top) => { const o = { x0: q.x0, y0: q.y0, lights: q.lights, waves: q.waves, lamps: q.lamps, cv: give(q.cv), top: top && q.top ? give(q.top) : null }; tr.push(o.cv); if (o.top) tr.push(o.top); return o; };
        const full = pack(c, true), floor = pack(f, false); r.chunks.delete(k); r.floors.delete(k); return [{ full, floor, art: r.map.dungeon, pieces: pieces(a, tr) }, tr];
      },
      // แผ่นแสง แอ่งน้ำ หิมะ ของแผ่นพื้นนี้ (game/world/sky/src/bake.js)
      sky(j) { const r = view(j.id, j.s), o = self.AldriaSky.bake(r, j.cx, j.cy, j.want), tr = [], k = j.cx + ',' + j.cy; r.chunks.delete(k); r.floors.delete(k); for (const n of ['lum', 'snow']) if (o[n]) tr.push(o[n] = give(o[n])); return [{ out: o }, tr]; },
      mini(j) { const mp = build(j.id), sp = art(mp.dungeon, j.s).sp, m = W.miniature(mp, 6, (k, n, z) => { const q = sp.get(k, n, z); return q ? W.hueOf(q.img, q.X, q.Y) : null; }), cv = give(m.cv); return [{ img: { cv, P: m.P, x: m.x, y: m.y } }, [cv]]; },
      // คน ประตู ของที่ขยับ ของแมพนี้
      *folk(j) {
        const r = view(j.id, j.s), m = r.map, a = art(m.dungeon, j.s), tr = [], L = [['way_guide', 0, 0], ['chest_open', 0, 0], ['warp_shut', 0, 0]]; for (const q of m.warps || []) L.push([q.sprite || 'warp', q.n || 0, 0]); for (const q of m.npcs || []) L.push([q.art || 'npc_' + q.role, q.n || 0, 0]);
        for (const q of m.objects) { const s = a.sp.set.sprites[q.type]; if (!s || s.live) L.push([q.type, q.n || 0, q.size]); }      // ตึกที่ไม่ขยับอยู่ในแผ่นพื้นแล้ว
        if (m.world) for (const q of m.props) { const s = a.sp.set.sprites[q.k]; if (s && s.live) L.push([q.k, q.n || 0, 0]); } for (const q of m.spots) if (q.type === 'dungeon') L.push(['gate', q.dungeon, 0]); if (m.dummies && m.dummies.length) L.push(['dummy', 0, 0], ['dummy', 0, 1]);
        for (const q of L) { try { a.sp.get(...q); } catch (e) { /* ชิ้นที่วาดไม่ได้ ปล่อยให้หน้าเกมรายงานเอง */ } yield; } return [{ art: m.dungeon, pieces: pieces(a, tr) }, tr];
      },
      // แผ่นภาพของมอนหนึ่งตัว ครบทุกท่า สองมุม
      *mob(j) {
        const D = M.DEFS[j.name], d = M.DATA.find(q => q.name === j.name); if (!D || !d) return [{ sheets: [] }, []]; if (!D.name) D.name = j.name; const set = new M.MobSet(1, j.s), sh = set.sheets(D), L = [], tr = [], v = d.kind === 'elite' ? 'elite' : '';
        for (const [a, s] of sh.atoms(d)) for (const w of [1, -1]) { sh.get(a, s, w, v); yield; if (a === 'hurt' || a === 'walk' || a === 'idle') sh.get(a, s, w, v + '+white'); yield; } if (v) sh.fx('ring'); for (const [k, q] of sh.c) { const cv = q.cv.transferToImageBitmap ? q.cv.transferToImageBitmap() : q.cv; tr.push(cv); L.push([k, Object.assign({}, q, { cv })]); } return [{ sheets: L }, tr];
      },
      // แผ่นเดียวกันแบบจิ๋ว ต่อเป็นภาพของแผนที่เต็มจอ
      thumb(j) { const r = view(j.id, j.s), k = j.cx + ',' + j.cy, cv = give(r.make('chunks', k, j.cx, j.cy).cv); r.chunks.delete(k); return [{ cv }, [cv]]; },
      forget(j) { for (const k of [...views.keys()]) if (!j.keep.includes(k.split('|')[0])) views.delete(k); for (const k of [...maps.keys()]) if (!j.keep.includes(k)) maps.delete(k); for (const k of [...arts.keys()]) if (!j.arts.includes(k)) arts.delete(k); return null; },
    };
    const pump = () => { if (!Q.length) { busy = false; return; } busy = true; let b = 0; for (let i = 1; i < Q.length; i++) if (Q[i].pr < Q[b].pr) b = i; const j = Q.splice(b, 1)[0], t0 = performance.now(); try { let r = j.run || DO[j.op](j); if (r && r.next) { const g = r; let q; do q = g.next(); while (!q.done && performance.now() - t0 < 22); r = q.value; if (!q.done) { j.run = g; Q.push(j); r = null; } } if (r) self.postMessage(Object.assign({ n: j.n, op: j.op, id: j.id, s: j.s }, r[0]), r[1]); } catch (e) { self.postMessage({ n: j.n, op: j.op, id: j.id, err: String((e && e.stack) || e).slice(0, 400) }); } setTimeout(pump, rest && j.pr >= 2 ? (performance.now() - t0) * rest : 0); };
    self.onmessage = e => { Q.push(e.data); if (!busy) { busy = true; setTimeout(pump, 0); } }; self.postMessage({ op: 'hello', ok: !!(A && W && A.MapRenderer) });
  }

  // โค้ดของทุกไฟล์ที่ช่างต้องใช้ ตามลำดับในหน้าเกม   ไฟล์ที่ประกอบแล้วอ่านจากแท็กสคริปต์ หน้า dev ขอจากเซิร์ฟเวอร์
  const WANT = /^(maps\/src\/|maps\/art\/(kit|common|spots|looks|mobs|town)\.|maps\/view\/render\.|mobs\/src\/|world\/(src|art|view|mobs|zones)\/|world\/play\/src\/art\.|world\/sky\/src\/(clock|bake)\.)/;      // โค้ดของโซนที่ยังหลับ ส่งตามไปทีหลัง (awake)
  async function sources() {
    const L = []; for (const s of document.querySelectorAll('script')) { const src = s.getAttribute('src'), m = src ? null : /^\/\* (\S+) \*\/\n/.exec(s.textContent.slice(0, 120)), f = src || (m && m[1]); if (!f || !WANT.test(f) || s.dataset.nap) continue; if (src && location.protocol === 'file:') throw new Error('หน้า dev ที่เปิดจากไฟล์ อ่านโค้ดส่งให้ช่างไม่ได้ ทำบนเธรดหลักแทน'); L.push([f, src ? await fetch(s.src).then(r => { if (!r.ok) throw new Error(f); return r.text(); }) : s.textContent]); } return L;
  }

  // ------------------------------------------------------------ ฝั่งเกม
  const B = X.baker = { on: false, why: 'ยังไม่เริ่ม', stats: { plates: 0, main: 0, late: 0, mobs: 0, msg: {} } }; let worker = null, R = null, seq = 0, fails = 0; const waiting = new Map();
  B.start = async () => {
    if (B.asked) return B.asked; return B.asked = (async () => {
      try {
        if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || !new OffscreenCanvas(1, 1).getContext('2d')) throw new Error('ไม่มี OffscreenCanvas'); const L = await sources(); if (L.length < 20) throw new Error('หาโค้ดไม่ครบ');
        const src = 'self.window=self;self.document={createElement:()=>new OffscreenCanvas(1,1)};const __e=[];\n' + L.map(([f, t]) => 'try{' + t + '\n}catch(e){__e.push(' + JSON.stringify(f) + '+": "+e.message)}').join('\n') + '\n(' + WORKER + ')(self);\n', url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
        worker = new Worker(url); await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('ช่างไม่ตอบ')), 9000); worker.onmessage = e => { clearTimeout(t); if (e.data.ok) ok(); else no(new Error('ช่างโหลดโค้ดไม่ครบ')); }; worker.onerror = e => { clearTimeout(t); if (e.preventDefault) e.preventDefault(); no(new Error(e.message || 'เปิดช่างไม่ได้')); }; });
        worker.onmessage = e => { const t = now(), d = e.data, a = now(); got(d); const q = B.stats.msg[d.op] || (B.stats.msg[d.op] = [0, 0, 0]); q[0]++; q[1] = Math.max(q[1], Math.round(a - t)); q[2] = Math.max(q[2], Math.round(now() - a)); }; worker.onerror = e => { if (e.preventDefault) e.preventDefault(); stop(e.message || 'ช่างหยุด'); }; B.on = true; B.why = 'ทำงานในเธรดหลังบ้าน'; B.calm(resting); URL.revokeObjectURL(url);
      } catch (e) { stop(String(e.message || e)); }
      return B.on;
    })();
  };
  // เครื่องสองแกน: ช่างพักเป็นช่วงๆ ตอนกำลังเล่น   หน้าแรกกับจอโหลดทำเต็มที่
  let resting = false; B.calm = yes => { resting = yes; if (FEW) tell('rest', { k: yes ? 0.8 : 0 }); };
  function stop(why) { taught.clear(); B.on = false; B.why = why; if (worker) { try { worker.terminate(); } catch (e) { /* ปิดไปแล้ว */ } worker = null; } for (const q of waiting.values()) q.no(new Error(why)); waiting.clear(); }
  const send = (op, o) => { if (o.id) teach(zoneOf(o.id)); const n = ++seq; worker.postMessage(Object.assign({ op, n, pr: 5 }, o)); return new Promise((ok, no) => waiting.set(n, { ok, no, op, at: now(), o })); };
  const tell = (op, o) => { if (worker) worker.postMessage(Object.assign({ op, n: ++seq, pr: -1 }, o)); };
  function got(d) { if (d.op === 'note') { console.warn('AldriaWorld baker', d.err); return; } const q = waiting.get(d.n); if (!q) return; waiting.delete(d.n); if (d.err) { console.warn('AldriaWorld baker', d.op, d.id, d.err); if (++fails > 6) stop('ช่างทำงานผิดหลายครั้ง'); q.no(new Error(d.err)); } else q.ok(d); }

  // ------------------------------------------------------------ คลัง: แมพที่เตรียมไว้หรือเพิ่งเดินออกมา   guts = ไส้ของตัววาดสำหรับแมพนั้น สลับเข้าออกได้ทันที
  const GUTS = ['map', 'fog', 'set', 'fade', 'objFade', 'fading', 'ents', 'fogCv', 'fogG', 'fogImg', 'fogA', 'fogV', 'fogBusy', 'fogT', 'bin', 'farUp', 'farX', 'occ', 'cellSp', 'cellSo', 'chunks', 'floors', 'gone'];
  const shelf = new Map(), arts = new Map(); let blank = null;
  const spriteOf = (d, s) => { const k = d + '|' + s; let a = arts.get(k); if (!a) arts.set(k, a = new A.Sprites(d, s)); return a; };
  const boxOf = id => { let b = shelf.get(id); if (!b) shelf.set(id, b = { id, guts: null, s: 0, asked: new Map(), mobs: null, at: 0 }); b.at = now(); return b; };
  function makeGuts(map) { if (!blank) blank = document.createElement('canvas'); const r = new A.MapRenderer(blank); Object.assign(r, { auto: false, s: R.s, live: R.live, quality: R.quality, zoom: R.zoom, w: 0, cap: 99 }); r.setMap(map, new A.Fog(map)); const o = {}; for (const k of GUTS) o[k] = r[k]; return o; }
  const take = () => { const o = {}; for (const k of GUTS) o[k] = R[k]; return o; };
  // เก็บไม่เกิน KEEP แมพ ที่เก่าสุดทิ้งก่อน และภาพของโซนที่ไม่ใช้แล้ว
  function tidy() {
    const cur = R.map && R.map.id, L = [...shelf.values()].filter(b => b.id !== cur && b.id !== B.next).sort((a, b) => a.at - b.at); while (L.length > KEEP - 1) { const id = L.shift().id; shelf.delete(id); if (W.has(id)) delete W.maps[id]; } const ids = [...shelf.keys()], use = new Set([R.map && R.map.dungeon + '|' + R.s]); for (const b of shelf.values()) if (b.guts) use.add(b.guts.map.dungeon + '|' + b.s);
    for (const k of [...arts.keys()]) if (!use.has(k)) arts.delete(k); tell('forget', { keep: ids.concat(cur ? [cur] : []), arts: [...use] });
  }
  // แผ่นที่จอจะเห็นเมื่อกล้องอยู่ที่ (x, y) โลก   pad = เผื่อรอบจอกี่แผ่น
  function around(x, y, pad) { const w = R.cv.width / R.s, h = R.cv.height / R.s, cx = x, cy = y * 0.5 - 30, L = [], x0 = Math.floor((cx - w / 2) / CH) - pad, x1 = Math.floor((cx + w / 2) / CH) + pad, y0 = Math.floor((cy - h / 2) / CH) - pad, y1 = Math.floor((cy + h / 2) / CH) + pad; for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) L.push([i, j, Math.hypot((i + 0.5) * CH - cx, (j + 0.5) * CH - cy)]); return L.sort((a, b) => a[2] - b[2]); }
  const inside = (map, i, j) => { if (!map.org || !map.size) return true; const x0 = map.org.x - 1300, x1 = map.org.x + map.size[0] * 64 + 1300, y0 = map.org.y / 2 - 900, y1 = map.org.y / 2 + map.size[1] * 32 + 900; return map.city || ((i + 1) * CH > x0 && i * CH < x1 && (j + 1) * CH > y0 && j * CH < y1); };

  function addPieces(d, s, L) { const a = spriteOf(d, s); for (const q of L) { const key = q.k.split('|')[0], def = a.set.sprites[key] || A.COMMON[key] || {}, o = Object.assign({}, q, { light: def.light, sway: def.sway, live: def.live, cast: def.cast, glowY: def.glowY, glowR: def.glowR, soft: false }), old = a.c.get(q.k); if (!old) a.c.set(q.k, o); else if (old.soft) { Object.assign(old, o); a.soft = a.soft.filter(z => z[0] !== old); } } }
  // ขอแผ่นหนึ่งแผ่นของแมพ id
  async function askPlate(b, i, j, pr) {
    const k = i + ',' + j, s = b.s; if (b.asked.has(k)) return b.asked.get(k).p; const e = { at: now(), done: false }; b.asked.set(k, e); e.p = send('plate', { id: b.id, s, cx: i, cy: j, pr }).then(d => { e.done = true; b.asked.delete(k); if (shelf.get(b.id) !== b || b.s !== s) return; addPieces(d.art, s, d.pieces); put(b, k, d.full, d.floor); B.stats.plates++; }, () => { e.done = true; b.asked.delete(k); }); return e.p;
  }
  B.sky = (id, s, cx, cy, want) => (B.on ? send('sky', { id, s, cx, cy, want, pr: 2 }).then(d => d.out) : null);
  B.thumb = (id, k, cx, cy) => send('thumb', { id, s: k, cx, cy, pr: 6 }).then(d => d.cv);
  function put(b, k, full, floor) { const g = R.map === (b.guts && b.guts.map) || (R.map && R.map.id === b.id) ? R : b.guts; if (!g || !g.chunks) return; g.chunks.set(k, full); g.floors.set(k, floor); }
  const lacks = (M2, k) => { const c = M2.get(k); return !c || c.soft; };

  // ------------------------------------------------------------ ภาพมอน: แผ่นท่าทั้งหมดของตัวที่จะเจอ
  let set = null; const mobAsked = new Map(); const faces = map => [...new Set(map.monsters.map(m => X.lookOf(m.name)))].filter(n => M && M.DEFS[n]);
  B.mobs = async map => { if (!M || !R) return; set = await G.loadMobs('world', R.s); for (const m of map.monsters) { const d = X.monOf(m.name); if (d && d.zone !== map.zone && F() && F().need && !F().awake(d.zone)) { teach(d.zone); F().need(d.zone); } } const L = [], names = faces(map); for (const n of names) L.push(askMob(n)); const keep = new Set(names); for (const b of shelf.values()) if (b.guts) for (const n of faces(b.guts.map)) keep.add(n); if (R.map && R.map.monsters) for (const n of faces(R.map)) keep.add(n); for (const D of [...set.sh.keys()]) if (!keep.has(D.name) && set.sh.size > 14) set.sh.delete(D); return Promise.all(L); };
  function askMob(n) {
    const D = M.DEFS[n], d = M.DATA.find(q => q.name === n), id = n + '|' + set.scale; if (!D || !d || (d.kind !== 'normal' && d.kind !== 'elite')) return null; if (!D.name) D.name = n; const sh = set.sheets(D); if (mobAsked.has(id) && (mobAsked.get(id) !== true || sh.c.size > 4)) return mobAsked.get(id) === true ? null : mobAsked.get(id); if (!B.on) return null; const S0 = set;
    const p = send('mob', { name: n, s: set.scale, pr: 3 }).then(r => { mobAsked.set(id, true); if (set !== S0) return; for (const [k, q] of r.sheets) if (!sh.c.has(k)) sh.c.set(k, q); B.stats.mobs++; }, () => mobAsked.delete(id)); mobAsked.set(id, p); return p;
  }

  // ------------------------------------------------------------ เตรียมแมพให้พร้อมเดินเข้า   o = { gate, spot, x, y } จุดที่จะไปยืน   prog(0-1)
  const F = () => window.AldriaFiles, zoneOf = id => (X.infoOf(id) || {}).zone, taught = new Set();
  // โค้ดของโซน: ส่งให้ช่างครั้งเดียว ฝั่งเกมปลุกทีละไฟล์ (คั่นเฟรมเมื่อไม่รีบ)
  const teach = z => { if (!worker || taught.has(z) || !F() || !F().text) return; taught.add(z); const files = F().text(z); if (files.length) tell('code', { files }); };
  async function rouse(b, z) { if (!F() || !F().step) return; let n = 0; while (F().step(z)) if (!b.rush || ++n % 4 === 0) await frame(); }
  async function getMap(id) {
    if (W.maps[id] && W.maps[id].tuned) return X.load(id); if (id === X.C.CAPITAL && X.oldTown()) return X.load(id); if (!B.on || !W.has(id)) return X.load(id);
    try { const d = await send('map', { id, pr: 1 }), m = d.map; m.at = (x, y) => { const p = { x: m.org.x + x * 64, y: m.org.y + y * 64 }; return Object.assign(p, A.toGrid(p.x, p.y)); }; if (!W.maps[id]) { for (const k of Object.keys(W.maps)) if (W.has(k) && !shelf.has(k) && !(R && R.map && R.map.id === k)) delete W.maps[k]; W.maps[id] = m; } m.moody = d.moody; } catch (e) { /* สร้างเองด้านล่าง */ } return X.load(id);
  }
  const moodOf = id => { const P = W.plans[id], o = P && P[0], m = {}; if (!o) return null; for (const k of ['dark', 'darkC', 'tint', 'fog', 'sky']) if (o[k] !== undefined && typeof o[k] !== 'boolean') m[k] = o[k]; return Object.keys(m).length ? m : null; };
  const place = (map, o) => { if (!o || !o.plain) return X.arrival(map, o || {}); const q = map.at ? map.at(o.x, o.y) : { x: map.org.x + o.x * 64, y: map.org.y + o.y * 64 }; return { x: q.x, z: q.y }; };      // plain = แค่ดูวิว (หน้าแรก) ไม่ต้องหาที่ยืน
  B.prepare = async (id, o, prog, lazy) => {
    R = G.stageR; const b = boxOf(id); if (b.job && !lazy) b.rush = true; if (b.job) return b.job; b.rush = !lazy;
    return b.job = (async () => {
      const step = f => { if (prog) prog(f); }, z = zoneOf(id); step(0.05); if (!lazy && B.asked && !B.on) await Promise.race([B.asked, new Promise(r => setTimeout(r, 3000))]); teach(z); const code = rouse(b, z), map = await getMap(id); await code; if (map && map.moody) { map.mood = moodOf(id); map.moody = false; } if (!map) return null; if (map.city && B.on && !b.sent) { b.sent = true; const { ents, livers, at, ...m } = map; tell('put', { id, map: Object.assign({}, m, { npcs: m.npcs.map(({ talk, now: _, ...n }) => n) }) }); } if (lazy) await frame();
      if (!b.guts || b.guts.map !== map || b.s !== R.s) { if (!(R.map === map && b.s === R.s)) { b.guts = makeGuts(map); } b.s = R.s; b.asked.clear(); } step(0.2); if (lazy) await frame();
      const to = place(map, o), L = around(to.x, to.z, 0).filter(q => inside(map, q[0], q[1])), have = () => (R.map === map ? R.chunks : b.guts.chunks); let n = 0; const more = () => step(0.2 + 0.7 * ++n / (L.length + 2));
      if (B.on) { await Promise.all(L.map(q => lacks(have(), q[0] + ',' + q[1]) ? askPlate(b, q[0], q[1], lazy ? 3 : 0).then(more) : more()).concat(send('folk', { id, s: b.s, pr: lazy ? 3.5 : 0.5 }).then(d => { addPieces(d.art, b.s, d.pieces); more(); }, () => 0))); }
      // ไม่มีช่าง หรือช่างทำแผ่นไหนไม่ได้: ทำเองทีละแผ่น คั่นเฟรม
      for (const q of L) { const k = q[0] + ',' + q[1]; if (!lacks(have(), k)) continue; if (R.map !== map) { const r = B.hand || (B.hand = new A.MapRenderer(document.createElement('canvas'))); Object.assign(r, { auto: false, s: b.s, live: false, zoom: b.s, w: 0, cap: 99 }, b.guts, { sprites: spriteOf(map.dungeon, b.s) }); r.make('chunks', k, q[0], q[1]); } B.stats.main++; more(); await frame(); }
      if (o && o.plain) { step(1); return map; } const mob = B.mobs(map); if (!lazy || b.rush) await Promise.race([mob, new Promise(r => setTimeout(r, lazy ? 200 : 2500))]); if (X.miniBase && !X.hasMini(map)) { let img = null; if (B.on) try { img = (await send('mini', { id, s: b.s, pr: lazy ? 4 : 0.6 })).img; } catch (e) { /* วาดเอง */ } X.miniBase(map, img); } step(1); return map;
    })().finally(() => { b.job = null; });
  };
  // แมพที่เตรียมภาพไว้ต้องเป็นตัวเดียวกับที่กติกาหยิบไปใช้ (ตัวสร้างแมพอาจทิ้งของเก่าไปแล้ว)
  B.hold = id => { const b = shelf.get(id), m = b && b.guts && b.guts.map; if (m && !m.city) W.maps[id] = m; };
  // พร้อมเดินเข้าเลยไหม
  B.ready = (id, o, busy) => { const b = shelf.get(id), map = W.maps[id] || (b && b.guts && b.guts.map); if (!R || !b || !map || (b.job && !busy) || !b.guts || b.guts.map !== map || b.s !== R.s) return false; const have = R.map === map ? R.chunks : b.guts.chunks; if (!have) return false; const to = place(map, o); return around(to.x, to.z, 0).filter(q => inside(map, q[0], q[1])).every(q => have.has(q[0] + ',' + q[1])); };

  // ------------------------------------------------------------ ต่อเข้าตัววาดของเกม
  B.hook = r => {
    R = r; if (r.baked33) return; r.baked33 = true; const setMap = r.setMap.bind(r), reset = r.reset.bind(r), plate = r.plate.bind(r), ahead = r.ahead.bind(r); const mine = () => r.map && r.map.id && X.has(r.map.id);
    r.setMap = (map, fog) => {
      const was = r.map; if (was && was.id && X.has(was.id) && was !== map && r.chunks) { const b = boxOf(was.id); b.guts = take(); b.s = r.s; b.asked.clear(); trim(b); }
      const b = map && map.id ? shelf.get(map.id) : null;
      if (b && b.guts && b.guts.map === map && b.s === r.s) { Object.assign(r, b.guts, { fog }); b.guts = { map }; r.old = null; r.fill = true; r.cam.set = false; r.win = { t: 0, n: 0 }; r.trial = null; r.deny = {}; r.ok = []; r.miss >>= 1; r.sprites = spriteOf(map.dungeon, r.s); r.fogBusy = true; r.fogV = -1; }
      else { setMap(map, fog); if (map && map.id && X.has(map.id)) { const q = boxOf(map.id); q.guts = { map }; q.s = r.s; q.asked.clear(); r.sprites = spriteOf(map.dungeon, r.s); } }
    };
    // เลือกความละเอียดเอง: แมพใหญ่เปลี่ยนขนาดทีต้องวาดแผ่นใหม่ทั้งรอบจอ จึงดูค่ากลางของเวลาต่อเฟรม ลดเมื่อช้าจริง เพิ่มเมื่อนิ่งนาน และไม่สลับไปมา
    const pace = r.pace.bind(r), Z = { L: [], sum: 0, from: null, good: 0, tries: 0, no: {}, hold: 0 };
    r.pace = dt => {
      if (!r.map || r.map.safe && !mine()) return pace(dt); if (!r.auto || !r.w || dt > 0.8) return; if (r.baked) { r.baked = 0; return; } if (now() < Z.hold) return; Z.L.push(dt); Z.sum += dt; if (Z.sum < 1.1 || (Z.L.length < 10 && Z.sum < 2.6)) return;
      const ms = Z.L.sort((a, b) => a - b)[Z.L.length >> 1] * 1000, q = r.quality, L = r.levels(), span = Z.sum, max = L[Math.min(q, L.length - 1)][0] > 1 ? 23 : 29, last = Z.from; Z.L = []; Z.sum = 0; Z.from = null; const to = (n, keep) => { r.setQuality(n); Z.hold = now() + 1500; Z.good = 0; Z.from = keep; };
      if (last && last.q < q && ms > last.ms * 0.92 && last.ms < 90 && L[last.q][0] <= 1) { Z.no[q] = now() + 45000; return to(last.q); }      // ลดแล้วไม่ช่วย: ตัวช้าไม่ใช่การลงสี กลับไปคมเหมือนเดิม
      if (last && last.q > q && ms > max) { Z.tries++; return to(last.q); } if (ms > max && q + 1 < L.length && !(Z.no[Math.min(L.length - 1, q + 1)] > now())) return to(Math.min(L.length - 1, q + (ms > 90 ? 3 : ms > 50 ? 2 : 1)), { q, ms });
      Z.good = ms < 19 ? Z.good + span : 0; if (q > (r.noLive ? 1 : 0) && Z.good > 10 * (1 + 3 * Z.tries)) return to(q - 1, { q, ms });
    };
    // ขนาดภาพเปลี่ยน (หมุนจอ ลดความละเอียด): คลังชิ้นภาพของขนาดใหม่ใช้ร่วมกันทั้งโซน
    r.reset = keep => { reset(keep); if (!mine()) return; const k = r.map.dungeon + '|' + r.s; if (arts.has(k)) r.sprites = arts.get(k); else arts.set(k, r.sprites); const b = shelf.get(r.map.id); if (b) { b.s = r.s; b.asked.clear(); } for (const q of shelf.values()) if (q !== b && q.guts && q.s !== r.s) shelf.delete(q.id); folkAt = -9; };
    // แผ่นที่ยังไม่มา รอช่างได้ครู่หนึ่ง นานกว่านั้นวาดเองทีละแผ่น
    let lateAt = 0; const blur = (cx, cy, full) => { if ((full || r.live) && X.hasMini && X.hasMini(r.map)) { const m = X.miniBase(r.map), q = m.P / 64, w = CH * q, S = Math.round(CH * r.s); r.g.drawImage(m.cv, cx * w - m.x * q, cy * w - m.y / 2 * q, w, w, cx * S + r.ox, cy * S + r.oy, S, S); } return null; };      // ระหว่างรอ ใช้ภาพย่อมุมจอขยายแทน: พื้นเบลอดีกว่าช่องมืด
    r.plate = (cx, cy, full) => { if (!mine() || !B.on) return plate(cx, cy, full); const k = cx + ',' + cy, hit = r.have(full ? 'chunks' : 'floors', k); if (hit) return hit; const b = boxOf(r.map.id), e = b.asked.get(k); if (!r.fresh33) { if (!e) { askPlate(b, cx, cy, 0); return blur(cx, cy, full); } if (now() - e.at < 1400 || now() - lateAt < 500) return blur(cx, cy, full); lateAt = now(); B.stats.late++; } return plate(cx, cy, full); };
    r.ahead = V => { if (!mine() || !B.on) return ahead(V); if (r.mobs && now() > (r.rest || 0) && r.mobs.sharpen()) r.rest = now() + 200; };
    const draw = r.draw.bind(r); r.draw = o => { if (M && o.mob) fitMobs(r.map); if (mine()) { if (G.W && G.W.map === r.map && X.thingsOf) { const W = G.W, under = o.ground; if (o.actors) o.actors.push(...X.thingsOf(W)); o.ground = (g, ox, oy, s) => { if (under) under(g, ox, oy, s); for (const f of X.floor) try { f(g, W, (x, y, up) => [x * s + ox, (y * 0.5 - (up || 0)) * s + oy], s); } catch (e) { console.warn(e); } }; } r.fresh33 = r.fill || !r.was || Math.abs(o.x - r.cam.x) + Math.abs(o.y * 0.5 - 30 - r.cam.y) > 900; if (r.chunks && r.chunks.size > 34) trim({ guts: r }, 28); } draw(o); };
  };
  // กรอบของมอนที่แค่ยืน เดิน หรือโดนตี พอดีตัว (ตอนง้างกับตีใช้กรอบกว้างของตัววาด)   ตัวที่ยืนหลังต้นไม้ต้องวาดผ่านแผ่นพัก กรอบเล็กจึงเร็วขึ้นหลายเท่า
  const TIGHT = new Map(), tight = v => { const k = v.name + '|' + v.size; let b = TIGHT.get(k); if (!b) { const D = v.D, B0 = (M.BOXES || {})[v.name] || {}; let x = D.w * 1.5 + 16, up = D.h + 48 + (D.fly || 0), dn = D.w * 0.75 + 16; for (const a of ['idle|', 'walk|', 'hurt|']) { const q = B0[a]; if (q) { x = Math.max(x, -q[0], q[2]); up = Math.max(up, -q[1]); dn = Math.max(dn, q[3]); } } TIGHT.set(k, b = [x * v.size + 6, up * v.size + 6, dn * v.size + 6]); } return b; };
  const fitMobs = map => { for (const m of map.monsters) { const v = m.e ? m.e.view : m.view; m.box = v && v.D && v.kind !== 'miniboss' && v.kind !== 'boss' && !v.busy && !v.dead ? tight(v) : undefined; } };
  // เหลือเฉพาะแผ่นใกล้กล้อง
  function trim(b, n) { const g = b.guts, c = R.cam, far = q => Math.max(Math.abs(q.x0 + CH / 2 - c.x), Math.abs(q.y0 + CH / 2 - c.y)); for (const M2 of [g.chunks, g.floors]) { const L = [...M2].sort((a, q) => far(a[1]) - far(q[1])); for (const [k] of L.slice(n || 14)) M2.delete(k); } }

  // ------------------------------------------------------------ เรียกทุกเฟรม: ขอแผ่นรอบจอล่วงหน้า และเตรียมแมพหลังประตูที่ใกล้ที่สุด
  let folkAt = -9, last = 0, dir = [0, 0];
  B.tick = Wd => {
    if (!R || !Wd || !Wd.world || !R.map || R.map !== Wd.map) return; const t = now(); if (t - last < 60) return; last = t; const p = Wd.player, b = boxOf(R.map.id); b.s = R.s; const v = Math.hypot(p.vx, p.vz); dir = v > 40 ? [p.vx / v, p.vz / v] : dir;
    const queue = [...waiting.values()].filter(q => q.op !== 'thumb'); if (B.on && queue.length < INFLIGHT + 1) {
      const live = queue.filter(q => q.op === 'plate').length; let room = INFLIGHT - live; const L = around(p.x + dir[0] * 300, p.z + dir[1] * 420, 1).filter(q => inside(R.map, q[0], q[1])); for (const q of L) { if (room <= 0) break; const k = q[0] + ',' + q[1]; if (!lacks(R.chunks, k) || b.asked.has(k)) continue; askPlate(b, q[0], q[1], 1); room--; }
      if (folkAt !== R.s && !queue.length) { folkAt = R.s; const s = R.s, id = R.map.id; send('folk', { id, s, pr: 4 }).then(d => addPieces(d.art, s, d.pieces), () => 0); if (Wd.map.monsters.length) B.mobs(Wd.map); }
    }
    const g = X.gateNear(Wd), id = g && g.steps < (B.on ? EARLY : X.C.AHEAD) ? g.gate.to : null; if (id !== B.next) { B.next = id; if (id) tidy(); } if (id && Wd.t > 0.9 && !shelf.get(id)?.job && !B.ready(id, { gate: g.gate.at }) && t - (B.tried || 0) > 600) { B.tried = t; B.prepare(id, { gate: g.gate.at }, null, true).catch(e => console.warn(e)); }
  };
  B.info = () => ({ on: B.on, why: B.why, stats: B.stats, waiting: waiting.size, shelf: [...shelf.values()].map(b => [b.id, b.guts && b.guts.chunks ? b.guts.chunks.size : R && R.map && R.map.id === b.id ? 'อยู่ที่นี่ ' + R.chunks.size : 0, !!b.job]), arts: [...arts].map(([k, a]) => [k, a.c.size]) });
})();
