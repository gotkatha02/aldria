/* world.js — ตัวอ่านตัวเลขโลกเปิด (design/world/world_data.json) ไม่แตะ DOM ใช้ได้ทั้งเบราว์เซอร์และ node
 *   const WD = AldriaWorldData.create(json, sys);          // sys = AldriaItems.create(...) ของ game/items ไม่ส่งก็ใช้ส่วนที่ไม่เกี่ยวกับไอเท็มได้
 *   WD.mon('แกะพายุ', 5)            → { hp, hit, xp, gold, interval, speed, role, kind, element, skills, lv }   ค่าพลังพร้อมใช้ ไม่ต้องคูณ HORDE อีก
 *   WD.xp(mob, monLv, playerLv)     → EXP ที่ได้จริง คิดส่วนต่างเลเวลแล้ว
 *   WD.drop(r, name, monLv, hero)   → { items, gold, parts }   r = ตัวสุ่ม 0–1   hero = { weapon, killed: {เจ้าถิ่นที่เคยชนะ} }
 *   WD.shop(zone, day, playerLv)    → ของในร้านวันนั้นพร้อมราคา   WD.sell(item) → ราคาขายคืน
 *   WD.unlocks(killed, level)       → แทนเลข cleared ในกติกาปลดช่องของเกมเดิม
 */
(function (root) {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), pick = (r, L) => L[Math.floor(r() * L.length)], count = (r, x) => Math.floor(x) + (r() < x % 1 ? 1 : 0);
  const weigh = (r, w) => { let x = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((x -= w[i]) < 0) return i; return w.length - 1; };
  const seeded = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => { h = (h + 0x6D2B79F5) | 0; let q = Math.imul(h ^ (h >>> 15), 1 | h); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; };
  const S = { w: 'อาวุธ', h: 'หมวก', t: 'เสื้อ', b: 'กางเกง (รวมรองเท้า)', a: 'เครื่องประดับ', s: 'มือรอง: โล่' };

  function create(D, sys) {
    const MOB = new Map(D.monsters.map(m => [m.name, m])), UNI = new Map(D.uniques.map(u => [u.name, u])), TYPES = D.weapon_types, SHIELD = new Set(D.shield_weapons), L99 = D.levels;
    const mobOf = q => { const m = typeof q === 'string' ? MOB.get(q) : q; if (!m) throw new Error('ไม่มีมอนชื่อ ' + q + ' ในโลกเปิด'); return m; };
    const zone = n => D.zones.find(z => z.zone === n);

    function mon(q, L) {
      const m = mobOf(q); L = clamp(Math.round(L == null ? m.lv[0] : L), 1, 99); const v = m.stats[L - 1], lv = L99[L - 1];
      return { name: m.name, kind: m.kind, role: m.role, element: m.element, melee: m.melee, skills: m.skills, lv: L, hp: v[0], hit: v[1], interval: m.interval, speed: m.speed, xp: Math.max(1, Math.round(lv.xp * m.xp_weight)), gold: lv.gold * m.gold_weight };
    }
    // ผู้เล่นสูงกว่ามอนกี่เลเวล เหลือ EXP เท่าไร
    function gapShare(gap) { const g = D.rules.xp.gap, a = D.rules.xp.above; if (gap < 0) return -gap > a.cap_from ? a.cap : 1 + Math.min(a.max, -gap * a.per_level); for (const [to, k] of g) if (gap <= to) return k; return g[g.length - 1][1]; }
    const xp = (q, mL, pL) => Math.max(1, Math.round(mon(q, mL).xp * gapShare(pL - mL)));
    const xpLost = pL => (pL >= D.rules.xp.death.from && pL < 99 ? Math.round(D.xp_need[pL - 1] * D.rules.xp.death.loss) : 0);      // ไม่ลดเลเวล: เกมหักไม่เกิน EXP ที่มีในเลเวลนั้น

    // ---------------- ของดรอป
    const rarityAt = (t, L) => { const T = t.rarity; if (L <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (L <= T[i][0]) { const k = (L - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[i][1].map((b, j) => T[i - 1][1][j] + (b - T[i - 1][1][j]) * k); } return T[T.length - 1][1]; };
    function typeFor(r, slot, z, hero) {
      const w = slot === S.w; if (!w && slot !== S.t && slot !== S.b && slot !== S.a) return null; const all = w ? TYPES : D.armour_lines, mine = w ? hero.weapon : D.armour_line[hero.weapon], own = w ? z.weapons : [z.armour], q = D.rules.drop.type;
      const k = weigh(r, [mine ? q.held : 0, own.length ? q.zone : 0, q.any]); return k === 0 ? mine : k === 1 ? pick(r, own) : pick(r, all);
    }
    // ชื่ออาวุธกับหมวกหยิบจากรายการของโซน ให้ของแต่ละโซนหน้าตาไม่ซ้ำกัน
    const named = (r, it, z) => { const L = it.slot === S.w ? z.names[it.type] : it.slot === S.h ? z.hats : null; if (L && L.length) it.name = pick(r, L); it.zone = z.zone; return it; };
    const gear = (r, z, L, rar, hero, slot) => { const s = slot || pick(r, SHIELD.has(hero.weapon) ? [S.w, S.h, S.t, S.b, S.a, S.s] : [S.w, S.h, S.t, S.b, S.a]); return named(r, sys.makeItem(r, { slot: s, type: typeFor(r, s, z, hero), lv: L, rar }), z); };
    // อุปกรณ์ 1 ชิ้นตามตารางของมอนชนิดหนึ่งในโซนนั้น (ไม่สุ่มว่าจะตกหรือไม่)
    const roll = (r, zoneNo, kind, L, hero, slot) => gear(r, zone(zoneNo), L, weigh(r, rarityAt(D.rules.drop[kind], L)), hero, slot);
    const fixedAff = (it, keys, el) => { it.aff = keys.map(k => Object.assign({ k, q: 1 }, k === 'res' ? { el: el || 'น้ำ' } : {})); return it; };
    function unique(name, L) { const u = UNI.get(name), it = sys.makeItem(() => 0.5, { slot: u.slot, type: u.type, lv: L || u.lv, rar: 3 }); it.name = u.name; it.uniq = u.id; it.zone = u.zone; it.look = u.look; it.pow = [u.power.name, sys.tierAt(it.lv)]; return fixedAff(it, u.aff, u.res); }
    function rare(z, L) { const q = z.rare_find, it = sys.makeItem(() => 0.5, { slot: S.w, type: q.type, lv: L, rar: 2 }); it.name = q.name; it.zone = z.zone; return fixedAff(it, q.aff); }
    const usable = (u, hero) => u.slot !== S.w || u.type === hero.weapon;
    function drop(r, q, L, hero) {
      const m = mobOf(q), z = zone(m.zone), t = D.rules.drop[m.kind], out = { items: [], gold: 0, parts: {} }, luck = 1 + ((hero.buff && hero.buff.rarity) || 0), sp = D.rules.gold.spread; L = clamp(Math.round(L), 1, 99);
      out.gold = count(r, mon(m, L).gold * (1 - sp + 2 * sp * r()) * (1 + ((hero.buff && hero.buff.gold) || 0))); if (r() < t.part * (1 + ((hero.buff && hero.buff.part) || 0))) out.parts[m.part] = 1; if (!sys) return out;
      for (let i = count(r, t.gear); i > 0; i--) { const w = rarityAt(t, L).map((x, j) => (j ? x * luck : x)); out.items.push(gear(r, z, L, weigh(r, w), hero)); }
      if (t.rare && r() < t.rare) out.items.push(rare(z, L));
      if (t.unique) { const own = D.uniques.filter(u => u.from === m.name), first = !(hero.killed && hero.killed[m.name]); if (first) { const fit = own.filter(u => usable(u, hero)); out.items.push(unique(pick(r, fit.length ? fit : own).name)); } else for (const u of own) if (r() < t.unique) out.items.push(unique(u.name)); }
      return out;
    }
    function chest(r, zoneNo, L, hero) { const z = zone(zoneNo), t = D.rules.drop.chest, out = { items: [], gold: Math.round(L99[L - 1].gold * t.gold), parts: {} }; if (sys) out.items.push(gear(r, z, L, weigh(r, rarityAt(t, L)), hero)); return out; }

    // ---------------- ร้าน
    const perMin = L => L99[clamp(L, 1, 99) - 1].gold_per_min, tidy = x => { const k = x < 100 ? 1 : x < 1000 ? 5 : x < 10000 ? 50 : 500; return Math.max(1, Math.round(x / k) * k); };
    const GROUP = { [S.w]: 'weapon', [S.h]: 'hat', [S.a]: 'acc', [S.s]: 'shield' }, minutes = (slot, rar) => D.rules.shop.minutes[GROUP[slot] || 'armour'][rar] || 0;
    const price = it => { const q = it.uniq ? D.rules.shop.special.weapon : it.rar >= 2 ? (it.slot === S.w ? D.rules.shop.special.weapon : D.rules.shop.special.hat * 1.5) : minutes(it.slot, it.rar); return tidy(q * perMin(it.lv)); };
    const sell = it => Math.max(1, Math.round(price(it) * D.rules.shop.sell));
    function special(z, q, L) {
      if (q.kind === 'use') return Object.assign({ price: tidy(q.minutes * perMin(L)) }, q); if (!sys) return Object.assign({ price: tidy(q.minutes * perMin(L)), lv: L }, q);
      const it = sys.makeItem(() => 0.5, { slot: q.kind === 'weapon' ? S.w : S.h, type: q.type || null, lv: L, rar: 2 }); it.name = q.name; it.zone = z.zone; fixedAff(it, q.aff, q.res); return Object.assign({}, q, { item: it, price: tidy(q.minutes * perMin(L)) });
    }
    // เมืองหลวงขายตามเลเวลผู้เล่น เมืองอื่นขายตามโซน   วันเดียวกันของเหมือนกันทุกครั้งที่เปิด
    function shop(zoneNo, day, pL) {
      const z = zone(zoneNo), R = D.rules.shop, r = seeded(zoneNo + '|' + day), base = z.lv ? z.lv[0] : clamp((pL || 1) - 2, 1, 95), lvs = R.levels.map(k => clamp(base + k, 1, 99)), near = zoneNo ? z : D.zones.find(q => q.lv && base <= q.lv[1]) || z, plain = [], daily = [];
      const put = (list, slot, type, L, rar) => { const it = sys ? named(r, sys.makeItem(r, { slot, type, lv: L, rar }), near) : { slot, type, lv: L, rar }; list.push({ item: it, price: price(it) }); };
      for (const L of lvs) { for (const t of TYPES) put(plain, S.w, t, L, 0); for (const l of D.armour_lines) for (const s of [S.t, S.b, S.a]) put(plain, s, l, L, 0); put(plain, S.h, null, L, 0); put(plain, S.s, null, L, 0); }
      for (let i = 0; i < R.rare_daily; i++) { const s = i < 2 ? S.w : pick(r, [S.h, S.t, S.b, S.a, S.s]), t = s === S.w ? (i === 0 && near.weapons.length ? pick(r, near.weapons) : pick(r, TYPES)) : s === S.h || s === S.s ? null : pick(r, D.armour_lines); put(daily, s, t, lvs[1], 1); }
      return { zone: zoneNo, day, plain, daily, special: z.shop.special.map(q => special(z, q, lvs[1])), mats: Object.entries(R.mats).map(([k, [n, min]]) => ({ mat: k, n, price: tidy(min * perMin(base)) })) };
    }
    // เลข cleared ที่กติกาเดิมใช้ปลดช่องสกิล ช่องรูน และแขนงบาป: นับจากเจ้าถิ่นที่ชนะ หรือเลเวลที่เลยมาแล้ว
    const unlocks = (killed, L) => { let n = 0; for (const u of D.unlocks) { if ((killed && killed[u.lord]) || L >= u.or_level) n = u.cleared; else break; } return n; };
    // พลังเจ้าถิ่นในรูปเดียวกับ ALDRIA_DATA.powers ต้องใส่ก่อน AldriaEngine.create กับ AldriaItems.create
    return { D, mon, xp, gapShare, xpLost, drop, roll, chest, unique, rare, shop, price, sell, unlocks, zone, mob: n => MOB.get(n) || null, seeded, perMin };
  }
  // ใส่พลังของเจ้าถิ่น 30 แบบเข้าข้อมูลเครื่องคิดกับข้อมูลไอเท็ม (เรียกครั้งเดียวก่อนสร้างระบบ)
  const addPowers = (D, ...targets) => { for (const t of targets) for (const u of D.uniques) if (!t.powers.some(p => p.name === u.power.name)) t.powers.push(typeof ((t.powers[0] || {}).tiers || [])[0] === 'string' ? Object.assign({}, u.power, { tiers: u.power.tiers.map(q => q.text) }) : u.power); };
  const api = { create, addPowers, seeded };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AldriaWorldData = api;
})(typeof window !== 'undefined' ? window : globalThis);
