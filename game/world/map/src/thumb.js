// thumb.js — ภาพย่อของแมพจริง วาดด้วยตัววาดเดียวกับในเกม (วิธีเดียวกับ tools/shot.js โหมด over) ทำทีละแผ่นไม่ให้เกมค้าง แล้วเก็บไว้ใช้ซ้ำทั้งในหน่วยความจำและในเครื่อง
(function (root) {
  const M = root.AldriaWorldMap, W = root.AldriaWorld, A = root.AldriaMaps, mk = M.mk, S = 64, CH = 512, VER = 1, KEEP = 5, memo = new Map();
  // ลายนิ้วมือของแมพ: แก้แมพแล้วภาพเก่าใช้ไม่ได้เอง
  const mark = m => { let h = 7; const add = v => { h = Math.imul(h ^ (v | 0), 16777619); }; add(m.w); add(m.h); add(m.seed); for (const p of m.props || []) { add(p.x); add(p.y); } for (const o of m.objects || []) { add(o.x || o.u); add(o.y || o.v); } for (const k in m.land || {}) { const L = m.land[k]; if (Array.isArray(L)) for (const a of L) add((a.P || a.C || []).length); } return (h >>> 0).toString(36); };
  // ---------------- เก็บในเครื่อง   ไม่มีหรือถูกปิดก็ใช้งานได้ แค่วาดใหม่
  let db = null; const DB = () => db || (db = new Promise(ok => { try { const q = indexedDB.open('aldria_worldmap', 1); q.onupgradeneeded = () => q.result.createObjectStore('thumb'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch (e) { ok(null); } })), tx = (mode, f) => DB().then(d => d ? new Promise(ok => { try { const r = f(d.transaction('thumb', mode).objectStore('thumb')); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch (e) { ok(null); } }) : null);
  const load = async key => { const b = await tx('readonly', s => s.get(key)); if (!b) return null; try { return await createImageBitmap(b); } catch (e) { return null; } }, save = (key, id, cv) => { try { cv.toBlob(async b => { if (!b) return; const old = await tx('readonly', s => s.getAllKeys()); for (const k of old || []) if (String(k).startsWith(id + '|') && k !== key) await tx('readwrite', s => s.delete(k)); tx('readwrite', s => s.put(b, key)); }, 'image/webp', 0.9); } catch (e) { /* เก็บไม่ได้ก็ไม่เป็นไร */ } };

  class Thumb {
    constructor(map) {
      this.map = map; const [w, h] = map.size; this.x0 = map.org.x; this.y0 = map.org.y / 2; this.w = w * S; this.h = h * S / 2; this.k = (w * h < 15000 ? 16 : 12) / 64; this.cv = mk(this.w * this.k, this.h * this.k); this.g = this.cv.getContext('2d'); const set = A.ART[map.dungeon] || {}, L = set.lands || {}; this.g.fillStyle = (L.grass && L.grass.fill) || set.under || '#8fb06a'; this.g.fillRect(0, 0, this.cv.width, this.cv.height); this.n = 0; this.all = 1; this.done = false; this.key = `${map.id}|${mark(map)}|${this.k}|${VER}`;
      this.from = load(this.key).then(b => { if (b && !this.done) { this.g.drawImage(b, 0, 0, this.cv.width, this.cv.height); this.finish(true); } this.asked = true; });
    }
    finish(kept) { this.done = true; this.n = this.all; this.R = this.q = null; if (!kept) save(this.key, this.map.id, this.cv); if (this.onDone) this.onDone(); }
    get progress() { return this.done ? 1 : this.n / this.all; }
    // วาดต่ออีกไม่เกิน ms มิลลิวินาที เริ่มจากรอบตัวผู้เล่น
    step(ms, x, y) {
      if (this.done || !this.asked) return this.done; const t0 = performance.now(), { map, k, g } = this; if (!this.R) { const R = this.R = new A.MapRenderer(document.createElement('canvas')); R.auto = false; R.quality = 1; R.pr = 1; R.w = R.h = 100; R.live = false; R.s = k; R.mobs = new A.Mobs(k); R.setMap(map, new A.Fog(map)); R.s = k; R.sprites = new A.Sprites(map.dungeon, k); R.cap = 9999; R.view = { x0: this.x0, y0: this.y0, x1: this.x0 + this.w, y1: this.y0 + this.h }; this.q = []; for (let cy = Math.floor(this.y0 / CH); cy <= Math.floor((this.y0 + this.h - 1) / CH); cy++) for (let cx = Math.floor(this.x0 / CH); cx <= Math.floor((this.x0 + this.w - 1) / CH); cx++) this.q.push([cx, cy]); const px = x === undefined ? this.x0 + this.w / 2 : x, py = y === undefined ? this.y0 + this.h / 2 : y / 2; this.q.sort((a, b) => Math.hypot(a[0] * CH + 256 - px, a[1] * CH + 256 - py) - Math.hypot(b[0] * CH + 256 - px, b[1] * CH + 256 - py)); this.all = this.q.length; }
      while (this.q.length && performance.now() - t0 < ms) { const [cx, cy] = this.q.shift(); this.R.budget = 99; const c = this.R.plate(cx, cy, true); if (c) g.drawImage(c.cv, Math.round((cx * CH - this.x0) * k), Math.round((cy * CH - this.y0) * k)); this.n++; } if (!this.q.length) this.finish(); return this.done;
    }
    // โลก → จุดบนภาพ (หน่วยเดียวกับ w h)
    at(x, y) { return [x - this.x0, y / 2 - this.y0]; }
    world(X, Y) { return { x: X + this.x0, y: (Y + this.y0) * 2 }; }
  }
  // แมพโลกเปิดเท่านั้น (มี org กับ size)   จำภาพไว้ 5 แมพล่าสุด
  M.thumb = map => { if (!map || !map.org || !map.size || !A.MapRenderer) return null; const id = map.id; let t = memo.get(id); if (t && t.map !== map && t.key !== `${id}|${mark(map)}|${t.k}|${VER}`) t = null; if (t) { memo.delete(id); t.map = map; } else t = new Thumb(map); memo.set(id, t); while (memo.size > KEEP) memo.delete(memo.keys().next().value); return t; };
  // เตรียมล่วงหน้าตอนเครื่องว่าง: รูปร่างโลก และภาพย่อของแมพที่เพิ่งเดินเข้า   เรียกซ้ำได้ เรียกแมพใหม่แล้วแมพเก่าหยุดเอง
  let job = 0; const idle = root.requestIdleCallback ? f => root.requestIdleCallback(d => f(Math.min(10, d.timeRemaining())), { timeout: 900 }) : f => setTimeout(() => f(5), 60);
  M.warm = (map, at) => { const me = ++job; idle(() => { if (root.innerWidth) { const L = M.R.layout(root.innerWidth, root.innerHeight - (root.innerHeight > root.innerWidth ? 68 : 0)); M.land(L); } const t = map && M.thumb(map); if (!t) return; const go = ms => { if (me !== job || t.done) return; t.step(Math.max(3, ms), at && at.x, at && at.y); idle(go); }; t.from.then(() => idle(go)); }); };
  void W;
})(typeof self !== 'undefined' ? self : this);
