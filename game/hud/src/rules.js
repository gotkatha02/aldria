// rules.js — กติกาของหน้าจอ: ตัวเลข เวลา ที่วางปุ่ม ลูกศรทางออก เฟสบอส ป้ายอีลิท กองตัวเลขดาเมจ  ไม่แตะ DOM รันใน node ได้
(function (root) {
  const K = (root.AldriaHudKit = root.AldriaHudKit || {}), clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2;

  // ---------- ตัวเลขและเวลา ----------
  const UNIT = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e4, 'k']];
  function fmt(v) { v = +v || 0; const s = v < 0 ? '-' : '', a = Math.abs(v); for (const [n, u] of UNIT) if (a >= n) { const q = a / (u === 'k' ? 1e3 : n); return s + (q >= 100 ? Math.floor(q) : Math.floor(q * 10) / 10) + u; } return s + Math.round(a).toString().replace(/\B(?=(\d{3})+$)/g, ','); }
  const clock = t => { t = Math.max(0, Math.ceil(t - 1e-6)); const h = t / 3600 | 0, m = (t / 60 | 0) % 60, s = String(t % 60).padStart(2, '0'); return h ? h + ':' + String(m).padStart(2, '0') + ':' + s : m + ':' + s; };
  const cdText = t => t <= 0.05 ? '' : t < 1 ? t.toFixed(1) : String(Math.ceil(t));
  const frac = (a, b) => b > 0 ? clamp(a / b, 0, 1) : 0;

  // ---------- ขนาดจอและที่วางปุ่ม ----------
  // ทุกอย่างบนหน้าจอออกแบบที่จอนอน 844×390 แล้วขยายทั้งแผ่นด้วย scale เดียว ค่าที่คืนเป็นหน่วยของแผ่น (ก่อนขยาย)
  const SIZES = { small: 0.86, normal: 1, big: 1.16 }, GAP = 7;
  function layout(w, h, o) {
    o = o || {}; const touch = o.touch !== false, tall = h > w * 1.05, scale = touch ? clamp(tall ? w / 400 : Math.min(w / 844, h / 390), 0.9, 1.5) : clamp(Math.min(w / 1180, h / 660), 0.85, 2), W = w / scale, H = h / scale, z = Math.min(SIZES[o.size] || 1, touch && !tall ? Math.min(W / 740, H / 372) : 9), sa = Object.assign({ l: 0, r: 0, t: 0, b: 0 }, o.safe); for (const k in sa) sa[k] /= scale;
    const L = { scale, W, H, touch, tall, z, safe: sa, skills: [], stick: null };
    if (touch) {
      // นิ้วโป้งขวา: หลบอยู่มุม สกิล 3 ปุ่มวงใน 3 ปุ่มวงนอก  นิ้วโป้งซ้าย: พื้นที่ว่างให้แท่งเดิน
      const R = 36 * z, r = 28 * z, cx = W - sa.r - 14 - R, cy = H - sa.b - 12 - R, r1 = Math.max(R + r + GAP + 4, 82 * z), r2 = r1 + 2 * r + GAP, at = (q, a) => ({ x: cx - Math.cos(a) * q, y: cy - Math.sin(a) * q, r }), rad = d => d * Math.PI / 180;
      L.dodge = { x: cx, y: cy, r: R }; for (const d of [-3, 45, 93]) L.skills.push(at(r1, rad(d))); for (const d of [8, 45, 82]) L.skills.push(at(r2, rad(d)));
      L.stick = { x: sa.l + 92, y: H - sa.b - 84, r: 52 };
    } else {
      const r = 30 * z, R = r, step = 2 * r + 13, n = 7, x0 = W / 2 - step * (n - 1) / 2, y = H - 24 - r; for (let i = 0; i < 6; i++) L.skills.push({ x: x0 + i * step, y, r }); L.dodge = { x: x0 + 6 * step, y, r: R };
    }
    L.hero = { x: W / 2, y: H / 2 + 30, rx: 62, ry: 95 };              // ตัวละครอยู่กลางจอ ห้ามมีอะไรทับ
    return L;
  }

  // ---------- ลูกศรทางออก ----------
  // p, e = ตำแหน่งบนพื้นโลก  s = พิกเซลจอต่อหน่วยโลก  at = ตัวละครบนจอ  คืน null ถ้าทางออกเห็นอยู่แล้ว
  function exitArrow(p, e, s, at, w, h, o) {
    const dx = (e.x - p.x) * s, dy = (e.y - p.y) * 0.5 * s, X = at.x + dx, Y = at.y + dy, m = 30; if (X > m && X < w - m && Y > m && Y < h - m) return null;
    const a = Math.atan2(dy, dx), rx = (o && o.rx) || Math.min(190, w * 0.3), ry = (o && o.ry) || Math.min(112, h * 0.29); return { x: at.x + Math.cos(a) * rx, y: at.y - 20 + Math.sin(a) * ry, a, dist: Math.hypot(e.x - p.x, e.y - p.y) };
  }

  // ---------- บอสและหลุม ----------
  // marks = จุดเปลี่ยนเฟสเป็นสัดส่วน HP เช่น [0.6, 0.25]  รับ 60 หรือ 0.6 หรือ [100, 60, 25] แบบใน monsters.json ก็ได้
  const cuts = m => (m || []).map(v => Array.isArray(v) ? v[0] : v).map(v => v > 1 ? v / 100 : v).filter(v => v > 0 && v < 1).sort((a, b) => b - a);
  const phaseOf = (f, marks) => { let n = 1; for (const c of marks) if (f <= c) n++; return n; };
  // หลุมดาวตก: ฆ่าเร็วหรือช้ากว่าเวลา  บวก = นำอยู่กี่วินาที
  const pace = p => { const total = p.total || 900, used = total - p.left; return clamp(p.progress, 0, 1) * total - used; };

  // ---------- ป้ายอีลิท: ไม่ทับกัน ไม่ทับขอบจอ ----------
  function stack(list, w, h, top) {
    list.sort((a, b) => a.y - b.y); for (const p of list) { p.x = clamp(p.x, p.w / 2 + 6, Math.max(p.w / 2 + 6, w - p.w / 2 - 6)); p.y = clamp(p.y, (top || 0) + p.h, h - 6); }
    for (let i = 1; i < list.length; i++) for (let k = 0, moved = true; moved && k < 12; k++) { moved = false; const p = list[i]; for (let j = 0; j < i; j++) { const q = list[j]; if (Math.abs(p.x - q.x) < (p.w + q.w) / 2 + 2 && p.y > q.y - q.h - 2 && p.y - p.h < q.y + 2) { p.y = q.y + p.h + 3; moved = true; } } } return list;
  }

  // ---------- กองตัวเลขดาเมจ ----------
  // ตีรัวใส่ตัวเดิม (key เดียวกัน) ใน 0.14 วิ รวมเป็นตัวเลขเดียว เต็มกองแล้วทิ้งตัวเก่าสุดที่ไม่ใช่คริ
  class Numbers {
    constructor(max) { this.max = max || 48; this.a = []; this.free = []; this.t = 0; this.n = 0; }
    add(x, y, v, o) {
      o = o || {}; const kind = o.kind || 'hit', num = typeof v === 'number'; if (num && o.key != null) for (let i = this.a.length - 1; i >= 0; i--) { const q = this.a[i]; if (q.key === o.key && q.num && q.kind === kind && q.color === (o.color || '') && this.t - q.born < 0.14) { q.v += v; q.crit = q.crit || !!o.crit; q.s = this.text(q.v, kind, true); q.life = q.crit ? 1.05 : 0.8; return q; } }
      if (this.a.length >= this.max) { let i = this.a.findIndex(q => !q.crit); if (i < 0) i = 0; this.free.push(this.a[i]); this.a.splice(i, 1); }
      const q = this.free.pop() || {}, j = ((this.n++ * 0.618) % 1 - 0.5); q.x = x + j * 34; q.y = y; q.vx = j * 60; q.vy = -(o.crit ? 150 : 120); q.v = v; q.num = num; q.kind = kind; q.crit = !!o.crit; q.color = o.color || ''; q.key = o.key; q.born = this.t; q.t = 0; q.life = q.crit ? 1.05 : num ? 0.8 : 1; q.s = this.text(v, kind, num); this.a.push(q); return q;
    }
    text(v, kind, num) { return !num ? String(v) : (kind === 'heal' ? '+' : kind === 'hurt' ? '-' : '') + fmt(v); }
    step(dt) { this.t += dt; const a = this.a; let k = 0; for (let i = 0; i < a.length; i++) { const q = a[i]; q.t += dt; if (q.t >= q.life) { this.free.push(q); continue; } q.vy += 230 * dt; if (q.vy > 0) q.vy = 0; q.x += q.vx * dt; q.y += q.vy * dt; a[k++] = q; } a.length = k; return k; }
    clear() { this.free.push(...this.a); this.a.length = 0; }
  }

  // ---------- ของที่เพิ่งเก็บ ----------
  // ของชื่อเดียวกันนับรวม ทองรวมเป็นบรรทัดเดียว ของดีอยู่นานกว่า เกินแล้วทิ้งบรรทัดที่แย่สุดก่อน
  const lootLife = r => r >= 3 ? 7 : r === 2 ? 5 : 3.2;
  function addLoot(list, it, t, max) {
    const r = it.rar || 0, key = it.gold ? 'gold' : it.name + '|' + r, was = list.find(q => q.key === key); if (was && r < 3) { was.n += it.gold || it.n || 1; was.until = t + lootLife(r); return was; }
    const q = { key: r >= 3 ? key + '|' + t + '|' + list.length : key, it, r, n: it.gold || it.n || 1, until: t + lootLife(r) }; list.push(q); while (list.length > max) { let k = 0; for (let i = 1; i < list.length - 1; i++) if (list[i].r < list[k].r) k = i; list.splice(k, 1); } return q;
  }

  // ---------- ตั้งค่า ----------
  const DEFAULTS = { music: 0.6, sfx: 1, mute: false, size: 'normal', calm: false };
  function clean(s) { s = s && typeof s === 'object' ? s : {}; const v = (k) => { const n = +s[k]; return s[k] == null || !isFinite(n) ? DEFAULTS[k] : clamp(n, 0, 1); }; return { music: v('music'), sfx: v('sfx'), mute: !!s.mute, size: SIZES[s.size] ? s.size : 'normal', calm: !!s.calm }; }

  Object.assign(K, { clamp, TAU, fmt, clock, cdText, frac, SIZES, layout, exitArrow, cuts, phaseOf, pace, stack, Numbers, addLoot, lootLife, DEFAULTS, clean });
  if (typeof module !== 'undefined') module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
