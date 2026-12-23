// rules.js — กติกาท้ายเกม: ดันฟาร์ม ม็อด กุญแจ ของเฉพาะดัน กันดวงซวย เหรียญ ดาวบาป ดวงกติกา และบอสผู้เฝ้าหลุม  ไม่แตะ DOM
//   AldriaEndgame.rollKey(tier, seed) -> { tier, dif, mods, seed }      applyMods(run, mods, o) -> run (เติม run.mods run.look run.eg)
//   guardian(tier, seed) -> { name, tier, hp, dmg, tricks, def }        สถานะผู้เล่นอยู่ใน pl.endgame เป็น JSON ล้วน เรียก open(pl) หลังโหลดเซฟ
// คำสั่งที่แก้สถานะคืน { ok: true, ... } หรือ { ok: false, msg } ถ้าไม่สำเร็จไม่มีอะไรเปลี่ยน
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, D = node ? require('./data.js') : root.AldriaEndgameData, B = node ? require('./balance.js') : root.AldriaEndgameBalance;
  const R = D.R, MOD = new Map(D.MODS.map(m => [m.id, m])), TWIST = new Map(D.TWISTS.map(m => [m.id, m])), RELIC = new Map(D.RELICS.map(m => [m.id, m]));
  const no = msg => ({ ok: false, msg }), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hash = (...a) => { let h = 2166136261; for (const ch of a.join('|')) h = Math.imul(h ^ ch.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return h >>> 0; };
  const rngOf = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const pick = (r, L) => L[Math.floor(r() * L.length)], countOf = (r, x) => Math.floor(x) + (r() < x % 1 ? 1 : 0);
  const weighted = (r, W) => { let x = r() * W.reduce((a, b) => a + b, 0); for (let i = 0; i < W.length; i++) { x -= W[i]; if (x < 0) return i; } return W.length - 1; };

  // ---------------------------------------------------------------- ม็อดและกุญแจ
  const rewardOf = id => (B.REWARD[id] == null ? [0.1, 0.18, 0.3][MOD.get(id).c] : B.REWARD[id]);      // เช่น 0.18 = ของเฉพาะดัน +18%
  // ม็อดที่แตะค่าเดียวกันไม่มาด้วยกัน เช่น ถนนคนเดินกับทะเลมอน แผลหายช้ากับห้ามพัก จึงไม่มีดอกไหนซ้อนจนเล่นไม่ได้
  const clash = (a, b) => a === b || Object.keys(MOD.get(a).fx).some(k => k in MOD.get(b).fx) || (MOD.get(a).look && MOD.get(a).look === MOD.get(b).look && MOD.get(a).c + MOD.get(b).c > 2);
  function drawMod(r, tier, have) {
    const w = R.KEY[tier].w; for (let i = 0; i < 40; i++) { const c = weighted(r, w), m = pick(r, D.MODS.filter(x => x.c === c)); if (!have.some(h => clash(h, m.id))) return m.id; }
    return D.MODS.find(m => !have.some(h => clash(h, m.id))).id;
  }
  function rollKey(tier, seed) {
    tier = clamp(Math.round(tier) || 1, 1, 5); const r = rngOf(hash('key', tier, seed)), mods = []; while (mods.length < R.KEY[tier].n) mods.push(drawMod(r, tier, mods));
    return { tier, dif: R.KEY[tier].dif, mods, seed, swaps: 0 };
  }
  // เปลี่ยนม็อด 1 อัน (i) หรือสุ่มใหม่ทั้งดอก (i = null) mats = วัสดุในกระเป๋า
  const swapCost = (key, i) => (i == null ? { crystal: R.REROLL.crystal } : { powder: Math.min(R.SWAP.max, R.SWAP.powder + R.SWAP.step * (key.swaps || 0)) });
  function swapMod(key, i, mats) {
    if (i != null && !key.mods[i]) return no('ไม่มีม็อดนี้ในกุญแจ'); const cost = swapCost(key, i); for (const k in cost) if ((mats[k] || 0) < cost[k]) return no('วัสดุไม่พอ');
    for (const k in cost) mats[k] -= cost[k]; key.swaps = (key.swaps || 0) + 1; const r = rngOf(hash('swap', key.seed, key.tier, key.swaps, i)), was = key.mods.slice();
    if (i == null) { key.mods = []; while (key.mods.length < was.length) key.mods.push(drawMod(r, key.tier, key.mods)); } else { const rest = was.filter((_, j) => j !== i); key.mods[i] = drawMod(r, key.tier, rest.concat(was[i])); }
    return { ok: true, key, cost, was };
  }
  const MUL = new Set(['groups', 'groupSize', 'mapSize', 'hpN', 'hpE', 'hpB', 'dmg', 'dmgB', 'speed', 'haste', 'heal', 'gain', 'gold', 'move', 'pdmg', 'ptaken']), MIN = new Set(['enrage', 'hail', 'bolt', 'meteor', 'candle', 'nova']);
  function join(list) {
    const o = {}; for (const fx of list) for (const k in fx) o[k] = o[k] == null ? fx[k] : MUL.has(k) ? o[k] * fx[k] : MIN.has(k) ? Math.min(o[k], fx[k]) : o[k] + fx[k]; return o;
  }
  // เติมกติกาลงในรอบ: run.mods กับ run.look ให้ตัวสร้างแมพ run.eg ให้ตัวเกม   o = { farm, twists, relics, dif, daily }
  function applyMods(run, mods, o) {
    o = o || {}; mods = (mods || []).map(m => (typeof m === 'string' ? m : m.id)); for (const m of mods) if (!MOD.has(m)) throw new Error('ไม่รู้จักม็อด ' + m);
    const tw = (o.twists || []).map(t => TWIST.get(t)), re = (o.relics || []).map(t => RELIC.get(t)), base = o.farm ? [R.MAP] : [], fx = join(base.concat([...mods.map(m => MOD.get(m).fx), ...tw.map(t => t.fx), ...re.map(t => t.fx)]));
    run.mods = {}; for (const k of ['groups', 'groupSize', 'elites', 'mapSize']) if (fx[k] != null) run.mods[k] = fx[k]; if (run.mods.groups) run.mods.groups = clamp(run.mods.groups, 0.25, 3); if (run.mods.groupSize) run.mods.groupSize = clamp(run.mods.groupSize, 0.25, 3); if (run.mods.elites) run.mods.elites = Math.min(12, run.mods.elites);
    run.look = [...new Set([...mods.map(m => MOD.get(m).look), ...tw.map(t => t.look)].filter(Boolean))].slice(0, 3);
    const mod = mods.reduce((a, m) => a * (1 + rewardOf(m)), 1), dif = R.DIFF[o.dif || 0], day = o.daily ? R.DAILY : 1;
    run.eg = { farm: !!o.farm, mods, twists: tw.map(t => t.id), relics: re.map(t => t.id), fx, dif: o.dif || 0, daily: !!o.daily, reward: { mods: mod, dif, daily: day, other: fx.gain || 1, all: mod * dif * day * (fx.gain || 1) } };
    return run;
  }

  // ---------------------------------------------------------------- ดันเด่นประจำวัน และเรื่องประจำรอบ
  const dayNo = d => { const t = d instanceof Date ? d : new Date(d); return Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5); };
  // สัปดาห์ละ 7 ดันครบทุกดัน ลำดับสุ่มใหม่ทุกสัปดาห์
  function dailyOf(date) { const n = typeof date === 'number' ? date : dayNo(date), w = Math.floor(n / 7), r = rngOf(hash('daily', w)), L = [1, 2, 3, 4, 5, 6, 7]; for (let i = 6; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L[((n % 7) + 7) % 7]; }
  function twistsOf(seed, n, last) { const r = rngOf(hash('twist', seed)), out = []; while (out.length < n) { const t = pick(r, D.TWISTS).id; if (!out.includes(t) && !(out.length === 0 && t === last)) out.push(t); } return out; }

  // ---------------------------------------------------------------- สถานะผู้เล่น
  const blank = () => { const d = {}; for (let i = 1; i <= 7; i++) d[i] = { runs: 0, pity: 0, picks: 0, coins: 0, dust: 0, star: 0, best: 0 }; return { v: 1, d, keys: [], nextKey: 1, relics: [], on: [], relicPity: 0, seq: 0, last: null, guards: {}, held: null }; };
  function open(pl) {
    const s = pl.endgame, b = blank(), int = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0); if (!s || typeof s !== 'object') return (pl.endgame = b);
    for (const i in b.d) { const q = (s.d || {})[i] || {}; for (const k in b.d[i]) b.d[i][k] = int(q[k]); b.d[i].star = Math.min(R.STAR_MAX, b.d[i].star); }
    const good = k => k && R.KEY[k.tier] && Array.isArray(k.mods) && k.mods.length && k.mods.every(m => MOD.has(m)), key = k => ({ id: int(k.id), tier: k.tier, dif: R.KEY[k.tier].dif, mods: k.mods.slice(0, 4), seed: k.seed, swaps: int(k.swaps) });
    b.keys = (Array.isArray(s.keys) ? s.keys : []).filter(good).slice(0, R.KEYS_MAX).map(key); b.held = good(s.held) ? key(s.held) : null;
    b.nextKey = Math.max(int(s.nextKey), 1, ...b.keys.map(k => k.id + 1)); b.relics = [...new Set((s.relics || []).filter(x => RELIC.has(x)))]; b.on = [...new Set((s.on || []).filter(x => b.relics.includes(x)))].slice(0, slotsOf(b)); b.relicPity = int(s.relicPity); b.seq = int(s.seq); b.last = TWIST.has(s.last) ? s.last : null; b.guards = s.guards && typeof s.guards === 'object' ? s.guards : {};
    return (pl.endgame = b);
  }
  const st = pl => pl.endgame || open(pl);
  const slotsOf = s => R.RELIC.slots.filter(n => s.relics.length >= n).length;
  const isOpen = pl => (pl.level || 1) >= R.OPEN;
  function setRelic(pl, id, on) { const s = st(pl); if (!s.relics.includes(id)) return no('ยังไม่มีดวงนี้'); if (!on) { s.on = s.on.filter(x => x !== id); return { ok: true }; } if (s.on.includes(id)) return { ok: true }; if (s.on.length >= slotsOf(s)) return no('ช่องเต็ม ถอดดวงอื่นก่อน'); s.on.push(id); return { ok: true }; }
  function addKey(pl, tier, seed) { const s = st(pl), k = Object.assign({ id: s.nextKey++ }, rollKey(tier, seed)); if (s.keys.length >= R.KEYS_MAX) { const i = s.keys.reduce((b, q, j) => (q.tier < s.keys[b].tier ? j : b), 0); if (s.keys[i].tier > k.tier) return null; s.keys.splice(i, 1); } s.keys.push(k); return k; }

  // เริ่มรอบ: ใช้กุญแจ (หายไป) สุ่มเรื่องประจำรอบ แล้วเติมกติกาลงใน run   o = { no, key: id, dif, day, seed }
  function begin(pl, run, o) {
    const s = st(pl), key = o.key ? s.keys.find(k => k.id === o.key) : null; if (o.key && !key) return no('ไม่มีกุญแจดอกนี้'); if (key) s.keys = s.keys.filter(k => k !== key); s.held = key;
    const seed = o.seed == null ? hash('run', pl.created || 0, ++s.seq, run.seed) : o.seed, n = 1 + (s.on.includes('dice') ? 1 : 0), tw = o.twists || twistsOf(seed, n, s.last); s.last = tw[0] || null;
    const mods = key ? key.mods.slice() : (o.mods || []).slice(); if (tw.some(t => TWIST.get(t).freeMod)) { const r = rngOf(hash('gift', seed)), L = D.MODS.filter(m => m.c === 0 && !mods.some(h => clash(h, m.id))); if (L.length) mods.push(pick(r, L).id); }
    const dif = key ? key.dif : o.dif || 0; applyMods(run, mods, { farm: true, twists: tw, relics: o.relics || s.on, dif, daily: dailyOf(o.day == null ? new Date() : o.day) === o.no });
    Object.assign(run.eg, { no: o.no, key: key || null, seed, t: 0 }); return { ok: true, run };
  }

  // กุญแจที่ใช้อยู่จำไว้ใน held จนรอบจบหรือออกจากดัน   ปิดเกมกลางรอบแล้วเปิดใหม่ได้ดอกเดิมคืน (รอบนั้นไม่นับ)
  function giveBack(pl) { const s = st(pl), k = s.held; s.held = null; if (!k || s.keys.some(q => q.id === k.id)) return null; s.keys.push(k); return k; }

  // ---------------------------------------------------------------- ของเฉพาะดัน
  const dungeonOfPower = p => { for (const d in D.POWERS) if (D.POWERS[d].includes(p)) return +d; return 0; };
  // ตำนานที่ดรอปในดันฟาร์มใช้พลังของดันนั้นเสมอ
  function ownPower(sys, r, dungeon, it) { if (it.rar !== 3) return it; const L = D.POWERS[dungeon].filter(p => sys.powerPool(it.slot).some(q => q.name === p)); if (L.length) it.pow = [pick(r, L), it.pow ? it.pow[1] : sys.tierAt(it.lv)]; it.d = dungeon; return it; }
  // ตำนานเลเวล 90 ขึ้นไปที่ดรอปนอกดันฟาร์มกลายเป็นอีพิค แถมแก่นตำนาน 1: ของชั้นนั้นได้จากดันฟาร์มที่เดียว
  const plain = it => { if (it.rar !== 3) return 0; it.rar = 2; it.pow = null; it.aff = it.aff.slice(0, 2); return 1; };
  const outside = it => (it.lv < R.OPEN ? 0 : plain(it));
  const held = (sys, S, slot) => { const all = sys.typesFor(slot), mine = slot === sys.SLOT.w ? S.player.weapon : sys.D.armourLine[S.player.weapon]; return [all, mine]; };
  const typeFor = (sys, S, r, slot) => { const [all, mine] = held(sys, S, slot); return all.length === 1 ? null : r() < sys.C.HELD_TYPE_SHARE ? mine : pick(r, all.filter(t => t !== mine)); };
  const setOf = (sys, d) => sys.D.sets.find(s => s.sin === D.SIN[d]);
  // อัตราจริงต่อรอบ ใช้ทั้งตอนสุ่มและบนหน้าประตูดัน
  function rates(reward) { const k = reward || 1; return { set: R.RATE.set * k, legend: R.RATE.legend * k, dust: R.RATE.dust * k, coin: R.RATE.coin, key: Math.min(1, R.RATE.key * Math.sqrt(k)), pity: R.PITY, price: R.PRICE }; }
  // บอสดันฟาร์มตาย: ของเฉพาะดัน (ไม่แก้กระเป๋า)   เทียนสั้นคิดจากเวลาที่ใช้
  function rollBoss(sys, S, eg, r) {
    let k = eg.reward.all; if (eg.fx.candle) k *= eg.t <= eg.fx.candle ? 1.35 : 0.8; const q = rates(k), d = eg.no, lv = clamp(S.player.lv, 1, 99), g = eg.dif >= sys.C.GREATER_FROM, items = [];
    for (let i = countOf(r, q.set); i > 0; i--) { const slot = pick(r, sys.SET_SLOTS); items.push(sys.makeItem(r, { slot, type: typeFor(sys, S, r, slot), lv, rar: 4, set: setOf(sys, d).name, greater: g, d })); }
    for (let i = countOf(r, q.legend); i > 0; i--) { const slot = pick(r, sys.SLOTS.filter(x => x !== sys.SLOT.s || sys.usesShield(S.player.weapon))); items.push(ownPower(sys, r, d, sys.makeItem(r, { slot, type: typeFor(sys, S, r, slot), lv, rar: 3, greater: g, d }))); }
    return { items, dust: countOf(r, q.dust), coins: countOf(r, q.coin), key: r() < q.key, reward: k };
  }
  // จบรอบ: นับรอบ กันดวงซวย เหรียญ เศษดาว และกุญแจดอกใหม่   top = ขั้นกุญแจสูงสุดที่ใช้ได้ตอนนี้
  function finish(pl, eg, loot, top) {
    const s = st(pl), q = s.d[eg.no]; s.held = null; const out = { dust: loot.dust, coins: loot.coins, pick: false, key: null }; q.runs++; q.pity++; q.dust += loot.dust; q.coins += loot.coins; q.best = Math.max(q.best, eg.key ? eg.key.tier : 0);
    if (q.pity >= R.PITY) { q.pity -= R.PITY; q.picks++; out.pick = true; }
    if (loot.key) { const r = rngOf(hash('drop', eg.seed, s.nextKey)), now = eg.key ? eg.key.tier : Math.max(1, eg.dif), t = clamp(now + (r() < R.RATE.keyUp ? 1 : 0), 1, clamp(top || 1, 1, 5)); out.key = addKey(pl, t, hash(eg.seed, s.nextKey)); }
    return out;
  }
  // เลือกของเอง: ใช้สิทธิ์ครบรอบก่อน ไม่มีสิทธิ์ใช้เหรียญ   o = { kind: 'set' | 'legend', slot, type, power }
  function choose(sys, pl, d, o) {
    const s = st(pl), q = s.d[d], S = pl.inv; if (!q.picks && q.coins < R.PRICE) return no('ต้องมีสิทธิ์เลือกหรือเหรียญ ' + R.PRICE + ' เหรียญ'); const types = sys.typesFor(o.slot); if (!types || !types.includes(o.type || null)) return no('เลือกประเภทให้ตรงช่อง');
    if (o.kind === 'set' && !sys.SET_SLOTS.includes(o.slot)) return no('เซ็ตบอสมีแค่อาวุธ หมวก และเครื่องประดับ'); if (o.kind !== 'set' && !(D.POWERS[d].includes(o.power) && sys.powerPool(o.slot).some(p => p.name === o.power))) return no('พลังนี้ใส่ช่องนี้ไม่ได้');
    const it = sys.makeItem(sys.rngOf(S), { slot: o.slot, type: o.type || null, lv: clamp(pl.level, 1, 99), rar: o.kind === 'set' ? 4 : 3, set: o.kind === 'set' ? setOf(sys, d).name : undefined, greater: S.maxDiff >= sys.C.GREATER_FROM, d }); if (o.kind !== 'set') it.pow = [o.power, sys.tierAt(it.lv)];
    const free = q.picks > 0; if (free) q.picks--; else q.coins -= R.PRICE; return { ok: true, item: sys.put(S, it), free };
  }
  // ของซ้ำในกระเป๋า: ชิ้นส่วนเซ็ตช่องและประเภทเดียวกัน หรือตำนานพลังเดียวกันช่องเดียวกัน เก็บชิ้นที่ใส่อยู่ ล็อกไว้ หรือค่าดีสุดไว้ 1 ชิ้น
  function dupes(sys, pl, d) {
    const S = pl.inv, own = {}, out = [], id = it => (it.rar === 4 ? 's|' + it.set : 'p|' + it.pow[0]) + '|' + it.slot + '|' + (it.type || ''), mine = it => it && it.lv >= R.OPEN && (it.rar === 4 ? it.set === setOf(sys, d).name : it.rar === 3 && it.pow && D.POWERS[d].includes(it.pow[0]));
    for (const k of sys.SLOTS) if (mine(S.equip[k])) own[id(S.equip[k])] = 1; for (const it of S.bag) if (mine(it) && it.lock) own[id(it)] = 1;
    for (const it of S.bag.filter(x => mine(x) && !x.lock).sort((a, b) => b.plus - a.plus || (sys.itemQuality(b) || 0) - (sys.itemQuality(a) || 0))) { if (own[id(it)]) out.push(it); else own[id(it)] = 1; } return out;
  }
  const worth = L => L.reduce((a, it) => a + (it.rar === 4 ? R.DUPE.set : R.DUPE.legend), 0);
  function melt(sys, pl, d) { const L = dupes(sys, pl, d); if (!L.length) return no('ไม่มีของซ้ำของดันนี้'); const r = sys.salvage(pl.inv, L.map(x => x.id)); if (!r.ok) return r; const n = worth(L); st(pl).d[d].coins += n; return { ok: true, count: L.length, coins: n, gain: r.gain }; }

  // ---------------------------------------------------------------- ดาวบาป 7 ดวง: แหล่งพลังหลัง Lv 99
  const starCost = n => R.STAR_COST[0] + R.STAR_COST[1] * n;
  function raise(pl, d) { const q = st(pl).d[d]; if (q.star >= R.STAR_MAX) return no('ดาวเต็มขั้นแล้ว'); const c = starCost(q.star); if (q.dust < c) return no('ขาดเศษดาว ' + (c - q.dust)); q.dust -= c; q.star++; return { ok: true, star: q.star, cost: c }; }
  function starPower(pl) { const s = pl && pl.endgame; let n = 0; if (s) for (const i in s.d) n += s.d[i].star; return { n, dmg: 1 + n * R.STAR.dmg, hp: 1 + n * R.STAR.hp }; }

  // ---------------------------------------------------------------- ผู้เฝ้าหลุมดาวตก
  const PIT = { hp: 1.0096, dmg: 1.005 };
  function guardDef(g) {
    const sk = g.attacks.slice(1).map(a => ({ key: 'boss:' + a[0], card: a[1], name: a[0], cd: a[3], tele: a[2], dmg: a[4] === 'ตาย' ? 0 : a[4], lethal: a[4] === 'ตาย', area: a[5], dodge: false, status: null, type: a[7], text: a[5] + ' เตือน ' + a[2] + ' วิ' + (a[4] === 'ตาย' ? ' ท่าตาย' : ' ×' + a[4]) + (a[6] ? ' ' + a[6] : '') }));
    return { dungeon: 0, dungeon_name: 'หลุมดาวตก', sin: null, kind: 'boss', name: g.name, source: g.source, role: g.role, element: g.element, look: g.look, status: null, note: g.note, level: [99, 99], hp_k: B.GUARD[g.name] ? B.GUARD[g.name][0] : g.hpK, dmg_k: B.GUARD[g.name] ? B.GUARD[g.name][1] : g.dmgK, base: D.BASE, melee: g.melee, interval: g.interval, speed: g.speed, pack: null, skills: sk };
  }
  const DEFS = D.GUARDS.map(guardDef);
  function guardian(tier, seed) {
    tier = clamp(Math.round(tier) || 1, 1, 150); const def = DEFS[hash('guard', tier, seed) % 3];
    return { name: def.name, def, tier, level: 99, hp: Math.pow(PIT.hp, tier - 1) * def.hp_k, dmg: Math.pow(PIT.dmg, tier - 1) * def.dmg_k, tricks: 1 + (tier >= 20) + (tier >= 50) };
  }
  // ปราบผู้เฝ้า: เศษดาวครบทุกดวง กุญแจ และดวงกติกาที่ยังไม่มี (ไม่ได้ 2 ครั้งติด ครั้งที่ 3 ได้แน่)
  function beatGuard(pl, g, seed, top) {
    const s = st(pl), r = rngOf(hash('prize', g.tier, seed, s.seq++)), n = 1 + Math.floor(g.tier / 25), left = D.RELICS.filter(x => !s.relics.includes(x.id)), out = { dust: n, relic: null, key: null }; s.guards[g.name] = Math.max(s.guards[g.name] || 0, g.tier); for (const i in s.d) s.d[i].dust += n;
    if (left.length) { s.relicPity++; if (r() < R.RELIC.chance || s.relicPity >= R.RELIC.pity) { const x = pick(r, left); s.relics.push(x.id); s.relicPity = 0; out.relic = x; } }
    out.key = addKey(pl, clamp(1 + Math.floor(g.tier / 16), 1, clamp(top || 1, 1, 5)), hash('gk', seed, s.nextKey)); return out;
  }

  const api = { D, B, R, MODS: D.MODS, TWISTS: D.TWISTS, RELICS: D.RELICS, POWERS: D.POWERS, GUARDS: DEFS, mod: id => MOD.get(id), twist: id => TWIST.get(id), relic: id => RELIC.get(id), hash, rngOf, rewardOf, clash, rollKey, swapMod, swapCost, join, applyMods, dailyOf, twistsOf, blank, open, isOpen, slotsOf, setRelic, addKey, begin, giveBack,
    dungeonOfPower, ownPower, plain, outside, rates, rollBoss, finish, choose, dupes, worth, melt, starCost, raise, starPower, guardian, beatGuard };
  if (node) module.exports = api; else root.AldriaEndgame = api;
})(typeof self !== 'undefined' ? self : globalThis);
