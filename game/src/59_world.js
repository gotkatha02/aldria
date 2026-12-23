// 59_world.js — the open world in the real game: one map of game/world at a time (towns and fields), the gates between them,
// packs that sleep, wake and come back, a field boss every 15 minutes, places to use, where the hero stands in the save,
// falling and waking up in the last town, and the seven random dungeons as farms for the end of the game.
// The rules never touch the page, so they run in node too (game/world/play/test/run.js). What is seen and what is made
// ahead (signs, bubbles, the small map, pictures of the next map) is in game/world/play/src.
'use strict';
(function () {
  const A = G.lib('AldriaMaps', '../maps/src'), K = G.lib('AldriaWorld', '../world/src/build.js'); if (!A || !K) return; G.lib('AldriaGather', '../world/gather/src');
  const { T } = A, S = A.CONFIG.TILE, dd = G.dd, clamp = G.clamp;

  // ------------------------------------------------------------------ numbers to turn
  const C = G.WORLD = {
    FARM_LEVEL: 90,                    // the seven dungeons and the meteor pit open at this level; before that their gates are shut
    CAPITAL: 'z00_city', FIRST_GATE: 's',
    WAKE: 640, AMBUSH: 330,            // a pack wakes this near (walking distance); those lying in wait let the hero come closer
    LORD_GATE: 0.9,                    // seconds in the ring of a gate before it takes a hero away from a boss fight
    LORD_WAKE: 600,                    // a field boss lets those pass who keep to the edge of his ground
    SLEEP: 1300,                       // and goes home to sleep this far behind him
    BOSS_BACK: 900,                    // seconds until a field boss is back
    LORD_ROOM: 300,                    // and it comes back in sight only to a hero who stands at least this far from the middle of its ground
    AHEAD: 14, SKULL: 8,               // steps from a gate where the next map is made ready; levels above the hero that show the skull
    FADE: 0.4,                         // seconds of dark between two maps
    XP_LOSS: 0.03, XP_LOSS_FROM: 20,   // share of a level lost by falling
    REST: 5,                           // seconds without a blow before the hero may leave a field for town
    CHEST_BACK: 1800,                  // seconds until a chest is full again
    // health and blows against the tables of design/monsters (level × kind × role), used until order 60's measured ones are there.
    // An ordinary one falls to 3–5 blows, one lying in wait to 15–25, a field boss keeps one knight busy for 2–4 minutes
    HP: { normal: 1.4, elite: 0.8, miniboss: 5.5 }, ROLE_HP: { normal: 0.5, elite: 0.4, miniboss: 0.4 },      // how much of the role's own share of health counts
    HIT: { normal: [[1, 0.3], [14, 0.36], [28, 0.5], [42, 0.7], [56, 0.85], [70, 1.1], [84, 1.35], [99, 1.6]], elite: [[1, 0.8], [14, 0.9], [28, 1.1], [56, 1.4], [84, 1.7], [99, 2]], miniboss: [[1, 1.9], [14, 2.3], [42, 3.2], [70, 3.8], [99, 4.2]] },
    LORD: { cd: 0.62, rage: 0.5, haste: 1.3, hit: 1.2 },      // a field boss: how soon its skills come again, and what happens below half its health
    LORD_HIT: { 3: 0.78, 5: 0.85, 6: 0.85 },      // by zone: these three beat close fighters far more often than their neighbours do (game/qa/78/bugs.md, D1)
    XP: { normal: 1, elite: 1, miniboss: 2.4 },
  };
  // order 60 (design/world) measured health, blows, EXP, drops and prices of the whole world in real fights; numbers.js brings them
  const WD = window.AldriaWorldData && window.ALDRIA_WORLD_DATA ? window.AldriaWorldData.create(window.ALDRIA_WORLD_DATA, G.sys) : null;
  const lerpAt = (L, t) => { let a = L[0]; for (const b of L) { if (t <= b[0]) return b === a ? a[1] : a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); a = b; } return a[1]; };

  // ------------------------------------------------------------------ the 75 monsters of the roster, in the words of the fight
  const DEF = new Map(), LOOK = {}, AIR = { 'พิษ': 'พิษ', 'ไฟ': 'เผา', 'น้ำ': 'ช้าลง', 'มืด': 'คำสาป' };
  function define(d) {
    const role = G.MON.roles[d.role], twin = G.MON.monsters.find(m => m.element === d.element && !m.world), key = 'zone' + d.zone;
    const m = { world: true, name: d.name, dungeon: key, zone: d.zone, kind: d.kind, role: d.role, element: d.element, melee: d.melee !== false, note: '', level: d.lv, part: d.part, look: 'โลกเปิด', pack: role.pack,
      interval: d.kind === 'normal' ? role.interval : role.interval * 0.87, speed: role.speed, status: AIR[d.element] || null, takes_from_element: twin ? twin.takes_from_element : {},
      skills: d.skills.map(k => Object.assign({ key: k }, G.MON.skills[k])) };
    DEF.set(d.name, m); if (!G.MON.monsters.some(q => q.name === d.name)) G.MON.monsters.push(m);      // helpers a pack calls are looked up there
    return m;
  }
  for (const z in K.MOBS) for (const d of K.MOBS[z]) define(d);
  const monOf = name => DEF.get(name) || (K.mob && K.mob(name) ? define(K.mob(name)) : null);
  const known = G.monInfo; G.monInfo = name => known(name) || monOf(name) || undefined;

  // health and blow at a level: the same tables and roles as the 42 of the dungeons
  function numbers(m, kind, L) {
    if (WD && WD.mob(m.name)) return WD.mon(m.name, L); const r = G.MON.roles[m.role], k = kind in C.HP ? kind : 'miniboss', n = G.E.numbersAt({ kind, hp_mult: 1 + (r.hp - 1) * C.ROLE_HP[k], dmg_mult: r.dmg }, clamp(Math.round(L), 1, 99));
    return { hp: n.hp * C.HP[k], hit: n.hit * lerpAt(C.HIT[k], L) };
  }
  // whose picture is shown: its own (orders 50–54), or until that is drawn the nearest of the 42 by kind, role and place
  function lookOf(name) {
    const m = monOf(name), D = (window.AldriaMobs || {}).DEFS || {}; if (!m || D[name]) return name; if (LOOK[name]) return LOOK[name];
    const mates = G.MON.monsters.filter(q => q.world && q.zone === m.zone && q !== m).map(q => LOOK[q.name]), at = 1 + (m.level[0] - 1) / 14; let best = null, bs = 1e9;
    for (const q of G.MON.monsters) { if (q.world || q.kind !== m.kind || !D[q.name]) continue; const s = Math.abs(q.dungeon - at) + (q.role === m.role ? 0 : 6) + (q.element === m.element ? 0 : 0.8) + (mates.includes(q.name) ? 9 : 0); if (s < bs) { bs = s; best = q.name; } }
    return (LOOK[name] = best || name);
  }
  const spawn = G.spawnMon;      // a farm dungeon hits as hard as the last one (order 8 measured that itself), and gives less EXP since it is seven times as crowded as a field
  G.spawnMon = (W, name, L, o) => {
    const m = monOf(name); if (!m) { const k = known(name), f = k && W.run && !W.pit && W.kind !== 'dummy' && FARM[k.dungeon + ((o && o.kind) || k.kind)]; const e = spawn(W, name, L, f > 1 && !G.eg ? Object.assign({}, o, { dmgMult: ((o && o.dmgMult) || 1) * f }) : o); if (WD && f && e.xp && W.pl.level < G.MAX_LEVEL) e.xp = Math.max(1, Math.round(e.xp * WD.D.rules.xp.dungeon)); return e; } o = Object.assign({}, o); const kind = o.kind || m.kind, n = numbers(m, kind, L), dif = W.dif || { hp: 1, dmg: 1 };
    // the fight knows no table for these names and starts from 100 HP and a blow of 5 (54_monsters.js, HORDE for a pack)
    const base = W.map && !o.minion && kind === 'normal' ? 70 : 100;
    o.mon = m; o.hpMult = (o.hpMult || 1) * n.hp * dif.hp / base; o.dmgMult = (o.dmgMult || 1) * n.hit * dif.dmg / 5; if (!o.look) o.look = lookOf(name); if (!o.label) o.label = name;
    const e = spawn(W, name, L, o); if (e.xp) e.xp = WD ? WD.xp(name, L, W.pl ? W.pl.level : L) : Math.max(1, Math.round(e.xp * C.XP[kind])); if (WD && o.minion) e.hp = e.maxHp *= 0.6; return e;
  };

  // ------------------------------------------------------------------ what opens when. In the open world it goes by level alone
  // (the planner's own rules); in the dungeons-only game a boss had to fall first
  G.unlocks = pl => { const E = G.E, L = pl.level; return { slots: E.slotsAt(L), sockets: E.socketsAt(L), asc: E.ascPointsAt(L), tree: E.treePointsAt(L) }; };
  G.lockWhy = i => 'เปิดที่เลเวล ' + (i >= 5 ? 71 : 43); G.runeLockWhy = k => 'เปิดที่เลเวล ' + (k === 1 ? 15 : 57);
  const NEWS = { 15: 'ช่องรูนเพิ่ม 1 ช่อง', 29: 'แต้มแขนงบาป +2', 43: 'ช่องสกิลเพิ่ม 1 ช่อง', 57: 'ช่องรูนเพิ่ม 1 ช่อง และแต้มแขนงบาป +2', 71: 'ช่องสกิลเพิ่ม 1 ช่อง', 85: 'แต้มแขนงบาป +2' };

  // the seven dungeons as farms: monsters follow the hero's level, and hit as hard as the last dungeon's
  G.farmOpen = pl => pl.level >= C.FARM_LEVEL;
  G.monLevelFor = (no, plL, boss) => clamp(plL + (boss ? 2 : 0), 1, 99);
  const hard = (no, kind) => { let v = 0, n = 0; for (const m of G.D.monsters) if (m.dungeon === no && m.kind === kind) { v += m.dmg_mult / G.MON.roles[m.role].dmg; n++; } return n ? v / n : 0; };
  const FARM = {}; for (let i = 1; i <= 7; i++) for (const k of ['normal', 'elite', 'miniboss', 'boss']) FARM[i + k] = Math.max(1, hard(7, k) / (hard(i, k) || 1e9));
  // each dungeon gives its first reward once, in any order; pl.cleared counts how many of the seven have fallen
  const firstClear = G.firstClear;
  G.firstClear = (pl, no) => {
    const d = pl.farm = pl.farm || {}; if (pl.farmFrom == null) { pl.farmFrom = 1; for (let i = 1; i <= (pl.cleared || 0); i++) d[i] = 1; } if (d[no]) return null;
    d[no] = 1; pl.cleared = no - 1; const it = firstClear(pl, no); pl.cleared = Object.keys(d).length; return it;
  };

  // ------------------------------------------------------------------ the save: pl.world. x and y are steps from the map's corner, so a
  // map that is laid out again keeps the hero in about the same place
  const now = () => W0.now();
  const save = pl => { const w = pl.world = pl.world || {}; w.v = 1; w.map = w.map || null; w.town = w.town || C.CAPITAL; for (const k of ['seen', 'boss', 'picked']) w[k] = w[k] || {}; return w; };
  const org = map => map.org || { x: 0, y: 0 };
  const steps = (map, x, z) => [(x - org(map).x) / S, (z - org(map).y) / S], fromSteps = (map, x, y) => ({ x: org(map).x + x * S, z: org(map).y + y * S });
  const infoOf = id => K.MAPS[id] || null, townOf = z => { const q = K.ZONES.find(o => o.n === z); return q ? (q.maps.length > 1 ? q.maps[1] : q.maps[0]) : null; };
  const has = id => K.has(id) || id === C.CAPITAL;

  // ------------------------------------------------------------------ what falls: tables of the zone, weapons its people make, two things of
  // each field boss nobody else has. Thrown on the floor by the game's own dropAt
  const heroOf = pl => { const b = {}; for (const k of ['gold', 'rarity']) { const q = tonic(pl, k); if (q) b[k] = q.pct / 100; } return { weapon: G.weaponOf(pl), killed: save(pl).lords || {}, buff: b }; };
  function throwDown(W, x, z, d, L) { const roll = G.sys.rollDrop, eg = G.eg; G.sys.rollDrop = () => ({ gold: d.gold, items: d.items, tokens: {} }); G.eg = null; try { return G.dropAt(W, x, z, ['normal'], L); } finally { G.sys.rollDrop = roll; G.eg = eg; } }      // these tables hold no legendaries but a field boss's own things, so order 8's rule for drops outside its dungeons is not asked
  const rollLoot = G.rollLoot; G.rollLoot = (W, e) => { const m = WD && W.world && e.mon && WD.mob(e.mon.name); if (!m) return rollLoot(W, e); return throwDown(W, e.x, e.z, WD.drop(W.rng, m, e.L, heroOf(W.pl)), e.L); };
  { const A = window.AldriaGear; if (WD && A && A.from) { const as = it => (it && it.look ? Object.assign({}, it, { name: it.look }) : it), look = A.look, from = A.from; A.look = it => look(as(it)); A.from = S => from(Object.assign({}, S, { equip: Object.fromEntries(Object.keys(S.equip).map(k => [k, as(S.equip[k])])) })); } }      // a boss's own thing is drawn as the piece named in its look
  // draughts and charms a town sells work at once and for a while: pl.world.tonic = { key: { ...effect, name, until or n } }
  const tonic = (pl, k) => { const q = (((pl || {}).world || {}).tonic || {})[k]; return q && (q.n > 0 || q.until > now()) ? q : null; }, WORKS = ['move', 'xp', 'gold', 'rarity', 'res', 'guard', 'quiet', 'rest', 'guard_xp'];
  function sip(W, pl) { const p = W && W.player; if (!p) return; p.buffs = p.buffs.filter(b => !b.tonic); for (const k of ['move', 'rest']) { const q = tonic(pl, k); if (q) p.buffs.push({ name: q.name, tonic: true, m: 1, move: k === 'move' ? q.pct / 100 : 0, regen: k === 'rest' ? 0.012 : 0, until: W.t + (q.until - now()) / 1000 }); } }
  const takes = G.takenNow; G.takenNow = (W, p, mL, magic, el, from) => { const q = tonic(W.pl, 'res'); return takes(W, p, mL, magic, el, from) * (q && q.el === el ? 1 - q.pct / 100 : 1); };
  const ill = G.playerStatus; G.playerStatus = (W, s) => { const q = W.pl && tonic(W.pl, 'guard'); if (!q || !q.status.some(k => String(s).includes(k))) ill(W, s); };
  // a town's goods of the day: { id, item | mat | use, n, price, sold }   weapons and armour of the hero's own kind, six rarer things, the town's own two
  const today = () => Math.floor((now() + 7 * 36e5) / 864e5);
  function goods(pl, zone) {
    if (!WD) return []; const w = save(pl), day = today(), q = WD.shop(zone, day, pl.level), T = G.weaponOf(pl), line = WD.D.armour_line[T], L = []; if (!w.bought || w.bought.day !== day) w.bought = { day, ids: {} };
    q.special.forEach((s, i) => { if (s.item) L.push({ id: 's' + i, item: s.item, price: s.price, own: true }); else if (s.effect && WORKS.includes(s.effect.key)) L.push({ id: 'u' + i, use: s, name: s.name, text: s.say || '', price: s.price, own: true }); }); q.daily.forEach((s, i) => L.push({ id: 'd' + i, item: s.item, price: s.price }));
    q.plain.forEach((s, i) => { const it = s.item; if (it.slot === G.sys.SLOT.w ? it.type === T : it.slot === G.sys.SLOT.s ? G.sys.usesShield(T) : !it.type || it.type === line) L.push({ id: 'p' + i, item: it, price: s.price, plain: true }); }); q.mats.forEach(m => L.push({ id: 'm' + m.mat, mat: m.mat, n: m.n, price: m.price, plain: true })); for (const o of L) o.sold = !o.plain && !o.use && !!w.bought.ids[zone + o.id]; return L;
  }
  function buyGood(pl, zone, id) {
    const q = goods(pl, zone).find(o => o.id === id), S = pl.inv; if (!q || q.sold) return { ok: false, msg: 'ขายไปแล้ว' }; if (S.gold < q.price) return { ok: false, msg: 'ทองไม่พอ ขาดอีก ' + G.fmt(q.price - S.gold) }; S.gold -= q.price;
    if (q.item) { G.sys.put(S, q.item); if (!q.plain) pl.world.bought.ids[zone + q.id] = 1; } else if (q.mat) S.mats[q.mat] = (S.mats[q.mat] || 0) + q.n; else { const e = q.use.effect, t = pl.world.tonic = pl.world.tonic || {}; t[e.key] = Object.assign({ name: q.name }, e, { until: now() + (e.min || 0) * 6e4 }); sip(G.W && G.W.world ? G.W : null, pl); } return { ok: true, good: q };
  }

  // ------------------------------------------------------------------ the map as a place in the game: homes of the monsters, what each
  // spot is called and does
  const DO = { smithy: 'โรงตีเหล็ก', stash: 'คลังเก็บของ', gems: 'เจมกับรูน', shop: 'ร้านค้า ซื้อขาย', inn: 'พักที่โรงแรม', tree: 'ต้นไม้สกิล', training: 'ลานซ้อม', board: 'กระดานภารกิจ', comet: 'สถานีดาวหาง', ward: 'ตู้เสื้อผ้า', stable: 'คอกสัตว์' };
  const PICK = { ore: 'ขุดแร่', wood: 'ตัดไม้', herb: 'เก็บสมุนไพร', fish: 'ตกปลา', chest: 'เปิดหีบ' };
  // the capital: the map of order 34 once it has every service of a town, until then the old round town
  let city = null, fit = null; const whole = m => K.SERVICES.every(r => m.npcs.some(n => n.role === r) || m.spots.some(s => s.type === r));
  function load(id) {
    const cap = id === C.CAPITAL; let m = K.has(id) && !(cap && fit === false) ? K.load(id) : null; if (cap && fit == null && m) { fit = whole(m); if (!fit) { delete K.maps[id]; m = null; } }
    if (!m && cap) m = city || (city = oldCity()); if (m && !m.tuned) tune(m); return m;
  }
  function tune(map) {
    map.tuned = true; const I = infoOf(map.id) || {}; map.zone = map.zone == null ? I.zone || 0 : map.zone; map.lv = map.lv || I.lv || [1, 1]; map.lords = [];
    for (const m of map.monsters) { m.hx = m.x; m.hy = m.y; } map.own = map.monsters.length;
    for (const g of map.groups) { g.hx = g.x; g.hy = g.y; g.wake = g.kind === 'elite' ? C.AMBUSH : C.WAKE; if (g.field) map.lords.push(g); }
    for (const w of map.warps) { const q = infoOf(w.to); w.open = has(w.to); w.lv = w.lv || (q && q.lv) || [1, 1]; w.title = w.title || w.name || (q && q.name) || w.to; w.town = !!q && q.kind === 'town'; if (!w.open) w.sprite = 'warp_shut'; }
    for (const s of map.spots) { if (s.type === 'chest') { s.type = 'gather'; s.gather = 'chest'; } label(map, s); } if (map.id === C.CAPITAL) guide(map);      // a chest is a thing to gather: the renderer would draw a second one at the place to stand
    for (const f of W0.onLoad) f(map);
  }
  // the words on the button; gates of dungeons say when they open
  function label(map, s) {
    const pl = G.pl; if (s.type === 'dungeon') { const d = G.MON.dungeons.find(q => q.no === s.dungeon); s.title = d ? d.name : s.name; s.locked = !pl || !G.farmOpen(pl); s.label = s.locked ? s.title + ' · เปิดที่ Lv ' + C.FARM_LEVEL : 'เข้า ' + s.title; if (map.world) s.name = s.title; }
    else if (s.type === 'pit') { s.locked = !pl || !G.farmOpen(pl) || (pl.cleared || 0) < 7; s.label = !s.locked ? 'ลงหลุมดาวตก' : pl && G.farmOpen(pl) ? 'หลุมดาวตก · ปราบครบ 7 ดันก่อน' : 'หลุมดาวตก · เปิดที่ Lv ' + C.FARM_LEVEL; }
    else if (s.type === 'gather' || s.type === 'chest') { s.gather = s.gather || 'chest'; s.label = PICK[s.gather] || 'เก็บ'; s.r = Math.max(s.r || 0, 120); }
    else s.label = DO[s.type] || s.name || 'ดู';
  }
  // somebody at the south gate of the capital who shows a new knight the way
  function guide(map) {
    const g = map.warps.find(w => w.key === C.FIRST_GATE); if (!g || map.npcs.some(n => n.guide)) return; let at = null;
    for (const [x, y] of map.world ? [[-2.6, -3.4], [2.6, -3.4], [-3.4, -5], [3.4, -5], [0, -6]] : [[1.7, -5.4], [-1.7, -5.4], [0, -6]]) { const p = { x: g.x + x * S, y: g.y + y * S }; if (A.walkable(map, p.x, p.y)) { at = p; break; } } if (!at) return;
    const who = 'ทหารยามโบ เฝ้าประตูใต้'; let spot = -1; if (!map.world) { spot = map.spots.length; map.spots.push(Object.assign({ id: spot, type: 'talk', name: who, r: 1 }, at)); }      // the renderer of the old town takes a name from a spot
    map.npcs.push(Object.assign({ id: map.npcs.length, role: 'talk', guide: true, art: 'way_guide', name: who, hello: 'ทุ่งกังหันลมอยู่หลังประตูนี้เลย มอนข้างนอกยังตัวเล็ก เริ่มจากกระต่ายหูทิวลิปก่อนก็ได้', spot }, at, A.toGrid(at.x, at.y)));
  }

  // ------------------------------------------------------------------ the old round town as the capital, until order 34 brings the new one:
  // the same places, set in a wider wood with a road to each of the four gates, a comet station, a board and an inn
  function oldCity() {
    const m = A.generate({ dungeon: 'town', cleared: 0 }), D = 8, w0 = m.w, w = w0 + D * 2, N = w * w, cells = new Uint8Array(N).fill(T.THICK), kind = new Uint8Array(N), c = w >> 1, F = T.FLOOR;
    for (let v = 0; v < w0; v++) for (let u = 0; u < w0; u++) { const a = v * w0 + u, b = (v + D) * w + u + D; if (m.cells[a] === T.WALL) continue; cells[b] = m.cells[a]; kind[b] = m.kind[a]; }
    const at = (u, v) => { const q = A.toWorld(u, v); return { u, v, x: q.x, y: q.y }; }, shift = o => Object.assign(o, at(o.u + D, o.v + D)); m.props.forEach(shift); m.spots.forEach(shift); m.npcs.forEach(shift); m.dummies.forEach(shift); shift(m.spawn); for (const o of m.objects) { o.u += D; o.v += D; }
    const disc = (cu, cv, r, k, over) => { for (let v = Math.ceil(cv - r); v <= cv + r; v++) for (let u = Math.ceil(cu - r); u <= cu + r; u++) { if ((u - cu) ** 2 + (v - cv) ** 2 > r * r || u < 3 || v < 3 || u >= w - 3 || v >= w - 3) continue; const q = v * w + u; if (cells[q] === T.THICK || cells[q] === T.PILLAR || cells[q] === T.VOID) { cells[q] = F; kind[q] = k; } else if (over && cells[q] === F && kind[q] === 0) kind[q] = k; } };
    const road = P => { for (const [r, k, over] of [[2.7, 0, 0], [1.25, 1, 1]]) for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let j = 0; j <= n; j++) disc(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, r, k, over); } };
    const GATE = { s: [w - 8, w - 8], n: [8, 8], w: [9, w - 10], e: [w - 10, 9] }; road([[c + 9, c + 11], [c + 16, c + 16], GATE.s]); road([[c - 5, c - 6], [c - 7, c - 10], [c - 15, c - 17], GATE.n]); road([[c - 9, c + 7], [c - 17, c + 15], GATE.w]); road([[c + 7, c - 9], [c + 15, c - 17], GATE.e]);
    disc(c + 14, c + 23, 6.2, 0); disc(c + 24.5, c + 15, 6.6, 0); road([[c + 18, c + 18], [c + 15, c + 21]]); road([[c + 18, c + 18], [c + 21, c + 15]]); disc(c + 15.5, c + 20.5, 2.4, 1, 1); disc(c + 20.5, c + 15.5, 2.4, 1, 1);
    const build = (type, u, v, size) => { for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) cells[(v + j) * w + u + i] = T.BUILDING; m.objects.push({ type, u, v, size, n: 0 }); }; build('comet', c + 11, c + 22, 4); build('inn', c + 24, c + 11, 6); build('board', c + 17, c + 13, 2);
    // low bushes where a tall tree would hide a road behind it
    const walk = q => A.isWalk(cells[q]); for (let v = 1; v < w - 1; v++) for (let u = 1; u < w - 1; u++) { const q = v * w + u; if (cells[q] !== T.THICK) continue; for (let j = 0; j <= 5 && cells[q] === T.THICK; j++) for (let i = 0; i <= 5; i++) if (i + j && u >= i && v >= j && (walk(q - j * w - i) || cells[q - j * w - i] === T.BUILDING)) { cells[q] = T.WALL; break; } }
    m.props = m.props.filter(p => cells[Math.floor(p.v) * w + Math.floor(p.u)] !== T.BUILDING);
    const prop = (k, u, v, n) => m.props.push(Object.assign({ k, n: n || 0 }, at(u, v))); for (const [k, u, v] of [['lamp', 12.6, 15.4], ['lamp', 15.4, 12.6], ['lamp', 21.6, 24.4], ['lamp', 24.4, 21.6], ['banner', 25.2, 28.4], ['banner', 28.4, 25.2], ['flowers', 17, 21.6], ['flowers', 21.6, 17], ['bench', 17.4, 23.6], ['barrels', 30.4, 16.6], ['crates', 19.4, 12.2], ['flowers', 22.6, 16.4], ['banner', -26.4, 21.6], ['banner', -22.4, 24.8], ['banner', 21.6, -26.4], ['banner', 24.8, -22.4], ['banner', -26.6, -23.4], ['banner', -23.4, -26.6]]) prop(k, c + u, c + v);
    const put = (role, name, who, hello, su, sv, nu, nv) => { const s = Object.assign({ id: m.spots.length, type: role, name, r: 125 }, at(c + su, c + sv)); m.spots.push(s); m.npcs.push(Object.assign({ id: m.npcs.length, role, name: who, hello, spot: s.id, art: 'npc_' + role }, at(c + nu, c + nv))); };
    put('comet', 'สถานีดาวหาง', 'พนักงานสถานีดาวหาง', 'ดาวหางไปได้ทุกเมืองที่คุณเคยเดินไปถึงแล้ว', 16, 23.4, 15.4, 24.6); put('inn', 'โรงแรมดาวตก', 'ป้านวล เจ้าของโรงแรม', 'คืนนี้ห้องว่าง ผ้าห่มอุ่นๆ รออยู่', 27, 18, 28.4, 17.4); put('board', 'กระดานภารกิจ', 'เสมียนกระดาน', 'มีงานใหม่เมื่อไรจะติดไว้ตรงนี้', 18.4, 15.8, 19.6, 15.4);
    Object.assign(m, { id: C.CAPITAL, zone: 0, name: K.MAPS[C.CAPITAL].name, lv: [1, 1], w, h: w, cells, kind, city: true, org: { x: -w * A.K, y: 0 }, size: [w * 2 * A.K / S, w * 2 * A.K / S], rooms: [], at: (x, y) => { const p = { x: m.org.x + x * S, y: m.org.y + y * S }; return Object.assign(p, A.toGrid(p.x, p.y)); } });
    m.warps = Object.keys(GATE).map((k, i) => { const x = K.MAPS[C.CAPITAL].exits[k] || {}; return Object.assign({ id: i, key: k, to: x.to, at: x.at, name: x.name, lv: x.lv }, at(GATE[k][0], GATE[k][1])); });
    const st = Math.floor(m.spawn.v) * w + Math.floor(m.spawn.u), dist = new Int32Array(N).fill(-1), Q = [st]; dist[st] = 0; let n = 0; const on = new Uint8Array(N); for (let q = 0; q < N; q++) if (walk(q)) { on[q] = 1; n++; }
    for (let i = 0; i < Q.length; i++) for (const e of [Q[i] - 1, Q[i] + 1, Q[i] - w, Q[i] + w]) if (on[e] && dist[e] < 0) { dist[e] = dist[Q[i]] + 1; Q.push(e); } return Object.assign(m, { spawnCell: st, exitCell: st, walk: on, walkNoSecret: on, secretMask: new Uint8Array(N), dist, maxDist: dist.reduce((a, b) => Math.max(a, b), 0), walkable: n });
  }

  // ------------------------------------------------------------------ coming to a map
  const INWARD = { n: [0, 1], s: [0, -1], w: [1, 0], e: [-1, 0] };
  const settle = (map, x, y) => { const q = A.move(map, x, y, 0, 0, 22); return { x: q.x, z: q.y }; };
  // a few steps inside a gate, facing away from it
  function doorstep(map, key) {
    const w = map.warps.find(q => q.key === key) || map.warps[0]; if (!w) return null; const d = INWARD[(w.key || 's')[0]] || [0, -1], dir = Math.atan2(d[1], d[0]);
    for (let k = 4; k > 1.4; k -= 0.5) { const x = w.x + d[0] * S * k, y = w.y + d[1] * S * k; if (A.walkable(map, x, y)) return Object.assign(settle(map, x, y), { dir }); } return { x: w.x, z: w.y, dir };
  }
  // where to stand: { gate } comes through a gate, { spot: 'comet' } arrives there, { x, y } in steps from the save, else the map's own start
  function placeOf(map, o) {
    if (o.gate) { const q = doorstep(map, o.gate); if (q) return q; } if (o.spot) { const s = map.spots.find(q => q.type === o.spot); if (s) return Object.assign(settle(map, s.x, s.y), { dir: Math.PI / 2 }); }
    if (o.x != null) { const q = fromSteps(map, o.x, o.y), c = A.cellAt(map, q.x, q.z); if (c >= 0 && A.walkable(map, q.x, q.z) && !(map.dist && map.dist[c] < 0)) return Object.assign(settle(map, q.x, q.z), { dir: o.dir }); }
    return { x: map.spawn.x, z: map.spawn.y, dir: Math.PI / 2 };
  }
  const still = { info: () => ({ dur: 0.6, hits: [0.29] }), play() {}, playFit() {}, locomote() {}, update() {} };
  const newRun = () => ({ world: true, pl: G.pl, dungeon: 0, dif: { hp: 1, dmg: 1, elite_mods: 1 }, difIndex: 0, seed: (Date.now() & 0xffffff) >>> 0, stats: G.statsOf(G.pl), anim: G.heroFigure && window.AldriaHeroes ? G.heroFigure() : G.testAnim || still, floor: 0, hpCarry: 1, totals: { items: [] } });
  // o: { gate, spot, x, y, from, heal }   makes the map's world the current one (G.W) and tells the others
  function enter(id, o) {
    o = o || {}; const pl = G.pl, map = load(id); if (!map) return null; const w = save(pl), old = G.W && G.W.world && !G.W.gone ? G.W : null; if (old) leave(old);
    const run = G.run = (old && old.run) || newRun(); run.stats = old && old.run ? run.stats : G.statsOf(pl); run.pl = pl;
    const W = G.newWorld({ map, dungeon: map.safe ? 0 : map.dungeon, kind: map.safe ? 'town' : 'field', floor: 0, seed: (run.seed + (run.visits = (run.visits || 0) + 1) * 977) >>> 0 });
    Object.assign(W, { world: { id, zone: map.zone }, run, pl, dif: run.dif, safe: !!map.safe, look: [], fog: new A.Fog(map), exit: null, exitField: null, spots: null, feel: null, cages: [], buffs: [], place: map.name, use: () => use(W), monLevel: map.safe ? pl.level : Math.round((map.lv[0] + map.lv[1]) / 2), total: map.monsters.length, hold: 0.5 });
    const free = map.groups.filter(g => !g.field); W.asleep = free.map(g => ({ g, on: false })); W.lords = map.lords.map(g => ({ g, on: false })); if (window.AldriaGather) window.AldriaGather.enter(map); for (const s of map.spots) label(map, s); regrow(W);
    for (const q of W.lords) { const m = map.monsters[q.g.first]; if (w.boss[m.name] > now()) { q.g.dead = m.dead = true; q.g.upAt = 0; } else if (q.g.dead) raise(W, q); }
    const p = G.makePlayer(W, pl, run.stats, run.anim), at = placeOf(map, o); p.x = at.x; p.z = at.z; G.turn(p, at.dir == null ? Math.PI / 2 : at.dir); if (o.heal) p.hp = p.maxHp; else if (old) carry(old, W); else if (o.hp) p.hp = Math.max(1, p.maxHp * o.hp); p.iframe = Math.max(p.iframe, W.safe ? 0 : 1.4);
    if (W.safe) { p.auras.length = 0; W.events = []; w.town = id; } W.inGate = K.gateAt(map, p.x, p.z); W.field = A.distField(map, p.x, p.z, { max: 1700 }); G.W = W; sip(W, pl); const first = !w.seen[id]; w.seen[id] = 1; remember(W);
    if (W.safe) G.tell('town', { id }); G.tell('map', { id, zone: map.zone, town: !!map.safe, from: o.from || null, first, name: map.name, lv: map.lv }); return W;
  }
  // wounds, energy, cooldowns and what is working on the hero come along
  function carry(a, W) {
    const p = a.player, q = W.player; if (!p || p.dead) return; q.hp = Math.max(1, Math.min(q.maxHp, p.hp / p.maxHp * q.maxHp)); for (const k of ['sp', 'ch', 'auto', 'dodgeCd']) if (p[k] != null) q[k] = p[k]; q.cds = Object.assign({}, p.cds);
    const later = b => Object.assign({}, b, { until: b.until - a.t }); q.buffs = p.buffs.filter(b => b.until - a.t > 0.2).map(later); q.shields = p.shields.filter(b => b.until - a.t > 0.2).map(later); q.lastHurt = p.lastHurt - a.t;
  }
  // everybody goes home when the hero leaves
  function leave(W) {
    W.gone = true; const pl = W.pl; for (const q of W.lords) if (q.on && q.ents[0] && q.ents[0].dead) fell(W, q, q.ents[0]);      // it fell in the same breath as the hero left: it counts
    if (G.pet && G.pet.bring) G.pet.bring(W); pl.stats.kills += W.kills; pl.stats.time = (pl.stats.time || 0) + W.t; W.kills = 0;
    for (const q of W.asleep.concat(W.lords)) if (q.on) { q.on = false; if (q.ents && q.ents.some(e => !e.dead)) home(W, q); } W.map.monsters.length = W.map.own; for (const m of W.map.monsters) m.e = m.view = null; W.map.runs = [];
  }
  const remember = W => { const w = save(W.pl), q = steps(W.map, W.player.x, W.player.z); w.map = W.world.id; w.x = +q[0].toFixed(2); w.y = +q[1].toFixed(2); w.hp = +(W.player.hp / W.player.maxHp).toFixed(3); };

  // ------------------------------------------------------------------ packs: asleep where the map put them, awake near the hero, home
  // again when he is gone, and back some seconds after the last one fell — never in sight
  const V = G.VIEW, sees = (W, x, z) => { const p = W.player; return Math.abs(x - p.x) < V.w / 2 + 260 && Math.abs(z - p.z) * 0.5 < V.h / 2 + 330; };
  function home(W, q) { const g = q.g, L = W.map.monsters; for (let i = g.first; i < g.first + g.count; i++) { const m = L[i]; if (m.e && !m.e.dead) { m.e.dead = true; m.e.deadT = 99; m.e.view = null; } Object.assign(m, { x: m.hx, y: m.hy, dead: false, left: null, e: null }); } g.dead = false; g.x = g.hx; g.y = g.hy; const c = A.toGrid(g.x, g.y); g.u = c.u; g.v = c.v; q.ents = null; }
  function raise(W, q) { q.on = false; home(W, q); W.cleared = Math.max(0, (W.cleared || 0) - 1); }
  function rouse(W, q) {
    const g = q.g, p = W.player, L = W.map.monsters; q.on = true; q.ents = [];
    for (let i = g.first; i < g.first + g.count; i++) { const m = L[i]; if (m.dead) continue; const e = G.spawnMon(W, m.name, m.level, { x: m.x, z: m.y, kind: m.kind, mods: m.mods, m }); G.turn(e, G.angTo(e, p)); q.ents.push(e); if (m.kind === 'elite') G.floatText(W, e.x, e.z, e.h + 40, m.nick || m.name, '#7dc4ff', 23); if (g.field) crown(W, e); }
  }
  // a field boss has the bar at the top of the screen, uses its skills more often, and loses its temper at half its health
  function crown(W, e) { e.lord = e.field = true; e.cdMult = C.LORD.cd; e.hit *= C.LORD_HIT[W.world.zone] || 1; W.boss = e; const was = e.onHurt; e.onHurt = (w, me, d) => { if (was) was(w, me, d); if (!me.enraged && me.hp > 0 && me.hp < me.maxHp * C.LORD.rage) { me.enraged = true; me.haste = C.LORD.haste; me.hit *= C.LORD.hit; me.speed *= 1.15; G.floatText(w, me.x, me.z, me.h + 30, 'โกรธแล้ว!', '#ff8a5a', 26); G.shake(w, 8); G.sfxAt(w, 'warn', me); } }; }
  function packs(W) {
    const p = W.player, near = 1500, soft = tonic(W.pl, 'quiet'), hush = soft ? 1 - soft.pct / 100 : 1; let up = 0; for (const e of W.ents) if (e.team === 'm' && !e.dead) up++;
    for (const q of W.asleep) {
      const g = q.g, far = dd(g.x, g.y, p.x, p.z);
      if (g.dead) { if (clock >= g.upAt && !sees(W, g.hx, g.hy)) raise(W, q); continue; }
      if (!q.on) { if (far > near || far > g.wake + 260) continue; const d = G.walkDist(W, g.x, g.y) / hush; if (!(d < g.wake || (far < Math.min(460, g.wake) * hush && G.sees(W, p.x, p.z, g.x, g.y))) || (up > 90 && far > 330)) continue; rouse(W, q); up += q.ents.length; continue; }
      const left = q.ents.filter(e => !e.dead); if (!left.length) { g.dead = true; g.upAt = clock + (g.respawn || 25); q.on = false; W.cleared = (W.cleared || 0) + 1; continue; }
      if (left.every(e => dd(e.x, e.z, p.x, p.z) > C.SLEEP && W.t - (e.lastHit || -99) > 4)) { q.on = false; const gone = new Set(left); W.ents = W.ents.filter(e => !gone.has(e)); home(W, q); }
      else { const e = left[0]; g.x = e.x; g.y = e.z; const c = A.toGrid(e.x, e.z); g.u = c.u; g.v = c.v; }
    }
  }

  // ------------------------------------------------------------------ the field boss: one to a zone, alone on its own ground, back 15
  // minutes after it fell by the clock on the wall — also while the hero is somewhere else or the game is closed
  function lords(W) {
    const p = W.player, w = save(W.pl);
    for (const q of W.lords) {
      const g = q.g, m = W.map.monsters[g.first], far = dd(g.x, g.y, p.x, p.z);
      if (g.dead) {      // a hero who waits at the edge of its ground sees it come back; nobody gets it on his head
        const seen = sees(W, g.hx, g.hy); if (w.boss[m.name] > now() || (seen && dd(g.hx, g.hy, p.x, p.z) < C.LORD_ROOM)) continue; raise(W, q); if (!seen) continue;
        G.ring(W, g.hx, g.hy, 260, '#ffd34e', 0.7, 14); G.burst(W, g.hx, g.hy, 70, '#d9c2a0', 34, 380, 0.9); G.shake(W, 9); G.sfxAt(W, 'boom', { x: g.hx, z: g.hy }); continue;
      }
      if (!q.on) { if (far < 900 && G.walkDist(W, g.x, g.y) < C.LORD_WAKE) rouse(W, q); continue; }
      const e = q.ents[0]; if (!e) { home(W, q); q.on = false; continue; } if (e.dead) { fell(W, q, e); continue; } g.x = e.x; g.y = e.z; const c = A.toGrid(e.x, e.z); g.u = c.u; g.v = c.v;
      if (dd(e.x, e.z, p.x, p.z) > 1500 && W.t - (e.lastHit || -99) > 5) { q.on = false; W.ents = W.ents.filter(o => o !== e); home(W, q); W.boss = null; }
    }
  }
  function fell(W, q, e) {
    const g = q.g, w = save(W.pl), name = W.map.monsters[g.first].name; g.dead = true; q.on = false; W.boss = null; w.boss[name] = now() + (g.respawn || C.BOSS_BACK) * 1000; w.lords = w.lords || {}; w.lords[name] = (w.lords[name] || 0) + 1;
    if (!WD) G.dropAt(W, e.x, e.z, ['miniboss', 'elite', 'elite'], e.L); G.tell('fieldBoss', { name, up: false, level: e.L, times: w.lords[name] });
  }
  // the news that one is back, wherever the hero is in the world
  function watch(W) {
    const w = save(W.pl), t = now(); for (const name in w.boss) if (w.boss[name] <= t) { delete w.boss[name]; const m = monOf(name), id = m && lordMap(m.zone); if (m) G.tell('fieldBoss', { name, up: true, map: id, zone: m.zone, level: m.level[1] }); }
  }
  const lordMap = z => { const q = K.ZONES.find(o => o.n === z); return q ? q.maps[2] || q.maps[0] : null; };
  // every field boss of the world: { name, zone, map, level, up, left (seconds), times }
  function lordList(pl) { const w = save(pl), t = now(), L = []; for (const m of DEF.values()) if (m.kind === 'miniboss') { const left = Math.max(0, ((w.boss[m.name] || 0) - t) / 1000); L.push({ name: m.name, zone: m.zone, map: lordMap(m.zone), level: m.level[1], up: left <= 0, left, times: (w.lords || {})[m.name] || 0 }); } return L; }

  // ------------------------------------------------------------------ gates
  // the gate the hero stands in is told once; he must step out before it works again
  function gates(W, dt) {
    const p = W.player, g = K.gateAt(W.map, p.x, p.z); W.hold = Math.max(0, W.hold - dt); if (!g) { W.inGate = null; W.stay = 0; return; } if (W.hold > 0 || W.inGate === g || p.dead) return;
    if (W.byBot || (W.path && W.goTo && K.gateAt(W.map, W.goTo.x, W.goTo.z) !== g)) return;      // hunting by himself or on the way to somewhere else: he only passes by
    if (W.boss && !W.boss.dead && (W.stay = (W.stay || 0) + dt) < C.LORD_GATE) return;      // stepping back in a boss fight is not leaving: to flee he must stand in the ring
    W.inGate = g;
    if (!has(g.to)) { G.tell('gateShut', { to: g.to, name: g.title, lv: g.lv }); return; } W0.cross(W, g);
  }
  const warp = (W, g) => G.tell('warp', { from: W.world.id, to: g.to, gate: g.key, zone: (infoOf(g.to) || {}).zone });
  // the nearest gate that leads somewhere, with its distance in steps
  function gateNear(W) { const p = W.player; let best = null, bd = 1e9; for (const g of W.map.warps) { if (!has(g.to)) continue; const d = dd(g.x, g.y, p.x, p.z) / S; if (d < bd) { bd = d; best = g; } } return best && { gate: best, steps: bd }; }
  const tooHigh = (pl, g) => { const q = infoOf(g.to); return !!q && q.kind !== 'town' && q.lv[0] > pl.level + C.SKULL; };

  // ------------------------------------------------------------------ places to use: people, chests, things to gather
  const spotHere = G.spotHere;
  G.spotHere = W => {
    if (!W || !W.world) return spotHere(W); const p = W.player, map = W.map; if (!p || p.dead) return null; let best = null, bd = 1e9;
    for (const s of map.spots) { if (s.state || s.type === 'talk') continue; const d = dd(s.x, s.y, p.x, p.z), r = s.r || (map.safe ? 125 : 100); if (d <= r && d < bd) { bd = d; best = s; } }
    // beside a person counts too (of two who stand close together, the one with something to say comes first): their place can lie on the far side of them, where the way of a quest arrow does not end
    for (const n of map.npcs) { const own = n.role !== 'talk' && n.spot >= 0 ? map.spots.find(q => q.id === n.spot) : null; if (own ? own.state : !(n.hello || n.quester)) continue; const at = n.now || n, far = dd(at.x, at.y, p.x, p.z) + 24, d = far - ((n.mark === '!' || n.mark === '?') && !n.heard ? 90 : n.quester ? 24 : 0); if (far < 150 && d < bd) { bd = d; best = own || n.talk || (n.talk = { id: 'npc' + n.id, type: 'talk', npc: n, name: n.name || '', label: 'คุยกับ' + (n.name || 'คนนี้').split(' ')[0] }); } }
    return best;
  };
  // the person at a spot, or the one who only talks
  const whoAt = (W, s) => (s.type === 'talk' ? s.npc : W.map.npcs.find(n => n.spot === s.id)) || null;
  // does what the rules can do here and answers { type, spot, ... }; pages are opened by game/world/play/src/pages.js
  function use(W) {
    const s = G.spotHere(W); if (!s) return null; const out = { type: s.type, spot: s, npc: whoAt(W, s) };
    if (out.npc && out.npc.name) G.tell('talk', { name: out.npc.name, role: out.npc.role });
    if (s.type === 'gather' || s.type === 'chest') out.got = pick(W, s); else if (s.type === 'inn') rest(W, s); else if (s.type === 'feature') G.tell('feature', { name: s.name }); else if (s.locked) out.shut = true;
    if (G.UI && W0.onUse) W0.onUse(W, out); return out;
  }
  // ore, wood, herbs and fish come from order 59 (AldriaGather), which also says when a place rests: on the screen the hero works at
  // it with a press at the right moment or a cast of the line (friends.js), in node the work is done at once. A chest simply opens
  const wild = s => (s.gather === 'chest' ? null : window.AldriaGather);
  function pick(W, s) {
    const X = wild(s), p = W.player, r = W.rng; if (X && W0.onGather) { W0.onGather(W, s); return null; }
    if (X) { const a = X.at(s, W.pl); for (let i = 0; !a.done && i < 2e3; i++) { a.update(0.03); if (a.phase === 'bite' || a.ring < 0.02) a.press(); else if (a.phase === 'reel') { if (a.fight || a.tension > 0.7) a.release(); else a.press(); } } fresh(W, s); return a.result; }
    const w = save(W.pl), t = now(); if (WD) throwDown(W, s.x, s.y, WD.chest(r, W.world.zone || 1, W.map.lv[1], heroOf(W.pl)), W.map.lv[1]); else G.dropAt(W, s.x, s.y, Array(8).fill('normal').concat(r() < 0.35 ? ['elite'] : []), W.map.lv[1]); if (p.anim && p.anim.playFit) p.anim.playFit('cast', 0.7, {}); G.burst(W, s.x, s.y, 40, '#ffd34e', 16, 200, 0.6);
    w.picked[W.world.id + ':' + s.id] = t + C.CHEST_BACK * 1000 * (0.85 + r() * 0.3); for (const k in w.picked) if (w.picked[k] <= t) delete w.picked[k]; fresh(W, s); G.tell('spot', { type: 'chest', kind: 'wild', name: 'หีบ' }); return {};
  }
  // is there something to take here now?
  function fresh(W, s) { const X = wild(s), q = X ? X.peek(s, W.pl) : null; s.state = (q ? !q.ready : save(W.pl).picked[W.world.id + ':' + s.id] > now()) ? 'done' : null; if (q) s.label = q.kind === 'fish' ? PICK.fish : PICK[q.kind] + ' ' + q.name; }
  const regrow = W => { for (const s of W.map.spots) if (s.gather) fresh(W, s); };
  function rest(W, s) { const p = W.player, w = save(W.pl); p.hp = p.maxHp; p.sp = p.num.pools.sp.usable; p.ch = p.num.usable; for (const k in p.cds) p.cds[k] = 0; const q = steps(W.map, s.x, s.y); w.town = W.world.id; w.bed = { map: W.world.id, x: +q[0].toFixed(2), y: +q[1].toFixed(2) }; }

  // ------------------------------------------------------------------ the comet: to any town the hero has walked to, for gold by the distance
  const zoneOf = id => K.ZONES.find(z => z.maps.includes(id));
  function fare(pl, from, to) { const a = zoneOf(from), b = zoneOf(to), M = window.AldriaWorldMap; if (!a || !b) return 0; if (M && M.R) return M.R.fare(a.n, b.n); const d = Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]); return Math.round((14 + d) * (1 + pl.level / 11)); }
  function stations(pl) { const w = save(pl), here = w.map; return K.ZONES.map(z => { const id = townOf(z.n), q = infoOf(id); return { id, zone: z.n, name: z.town, land: z.name, lv: z.lv, open: has(id), seen: !!w.seen[id], here: id === here, fare: fare(pl, here, id), kind: q && q.kind }; }); }
  function ride(to) { const pl = G.pl, q = stations(pl).find(s => s.id === to); if (!q || !q.open || !q.seen || q.here) return { ok: false, msg: 'ยังไปที่นั่นไม่ได้' }; if (pl.inv.gold < q.fare) return { ok: false, msg: 'ทองไม่พอ ต้องใช้ ' + G.fmt(q.fare) }; pl.inv.gold -= q.fare; G.tell('warp', { from: pl.world.map, to, fare: q.fare, zone: q.zone, by: 'comet' }); return { ok: true, to, fare: q.fare }; }

  // ------------------------------------------------------------------ selling at a shop: gold for what is in the bag
  G.priceOf = it => WD ? WD.sell(it) : Math.max(1, Math.round((4 + it.lv * 1.1) * [1, 3, 9, 30, 40][it.rar] * (1 + (it.plus || 0) * 0.15)));
  G.sellItems = (pl, ids) => { const S = pl.inv, set = new Set(ids), out = { ok: true, n: 0, gold: 0 }; S.bag = S.bag.filter(it => { if (!set.has(it.id) || it.lock) return true; out.n++; out.gold += G.priceOf(it); return false; }); S.gold += out.gold; if (out.n) G.tell('sell', { n: out.n, gold: out.gold }); return out; };

  // ------------------------------------------------------------------ falling: he wakes in the last town he came to, a little experience poorer
  const ended = G.floorOver; G.floorOver = W => { ended(W); if (W.world && W.over && !W.over.left && !W.fell) fall(W); };
  function fall(W) {
    W.fell = true; W.endHandled = true; const pl = W.pl, w = save(pl), need = G.xpNeed(pl.level), care = tonic(pl, 'guard_xp'), lost = care || pl.level < C.XP_LOSS_FROM || pl.level >= G.MAX_LEVEL ? 0 : Math.min(pl.xp, WD ? WD.xpLost(pl.level) : Math.round(need * C.XP_LOSS)); if (care) care.n--; pl.xp -= lost; pl.stats.deaths++;
    const town = has(w.town) ? w.town : C.CAPITAL; Object.assign(W.over, { town, lost, share: lost / need, by: W.lastBlow || null }); if (G.UI && W0.onFall) W0.onFall(W); return W.over;
  }
  // where a hero without a place, or one who fell, wakes up: the bed he took in that town, or its middle
  function wakeAt(pl) { const w = save(pl), id = has(w.town) ? w.town : C.CAPITAL, b = w.bed; return b && b.map === id ? { id, x: b.x, y: b.y, heal: true } : { id, heal: true }; }
  // where to go on from a save
  function resume(pl) { const w = save(pl); if (w.map && has(w.map)) return { id: w.map, x: w.x, y: w.y, hp: w.hp }; return { id: C.CAPITAL, heal: true }; }

  // ------------------------------------------------------------------ each step of the fight (56_floor.js hands over here)
  let clock = 0, slow = 0; const floorStep = G.updateFloor;
  G.updateFloor = (W, dt) => { if (W.world) step(W, dt); else floorStep(W, dt); };
  function step(W, dt) {
    const p = W.player; if (!p || W.gone) return; clock += dt; W0.clock = clock; if (G.pet) G.pet.tick(W, dt);
    if (!W.safe) {
      if ((W.packT = (W.packT || 0) - dt) <= 0) { W.packT = 0.15; packs(W); lords(W); } G.pickUp(W, dt, p);
      if (W.cages.length) { W.cages = W.cages.filter(c => c.until > W.t); for (const c of W.cages) { const d = dd(p.x, p.z, c.x, c.z); if (d > c.r - 24 && d < c.r + 40) { const k = (c.r - 24) / d; G.walk(W, p, (c.x + (p.x - c.x) * k) - p.x, (c.z + (p.z - c.z) * k) - p.z, 22); } } }
    }
    if ((slow -= dt) <= 0) { slow = 1; watch(W); regrow(W); remember(W); const L = W.map.monsters; if (L.length > W.map.own + 12) { let j = W.map.own; for (let i = j; i < L.length; i++) if (!L[i].dead) L[j++] = L[i]; L.length = j; } }      // helpers called in a fight leave the list again
    if (!W.over) gates(W, dt);
  }
  // may he walk home from here? not in the middle of a fight
  const calm = W => W.safe || W.t - W.player.lastHurt > C.REST && !W.ents.some(e => e.team === 'm' && !e.dead && dd(e.x, e.z, W.player.x, W.player.z) < 520);

  // ------------------------------------------------------------------ told to the others: kills and deaths carry the place
  const tell = G.tell, HERE = new Set(['kill', 'death', 'loot', 'gather', 'spot', 'skill', 'talk', 'feature', 'gateShut', 'fieldBoss']); let dying = null;
  const kill = G.killEnemy; G.killEnemy = (W, e, o) => { const was = dying; dying = e; const q = W.pl && tonic(W.pl, 'xp'); if (q && e.xp && !e.dead) e.xp = Math.round(e.xp * (1 + q.pct / 100)); try { return kill(W, e, o); } finally { dying = was; } };
  G.tell = (what, d) => { const W = G.W; if (W && W.world && HERE.has(what)) { d = Object.assign({ map: W.world.id, zone: W.world.zone }, d); if (what === 'kill') { W.monLevel = d.level; if (dying && dying.m && dying.m.nick) d.nick = dying.m.nick; } } if (what === 'level' && NEWS[d.level] && G.say) G.say('เลเวล ' + d.level + ': ' + NEWS[d.level]); tell(what, d); };

  // the seam between the rules and the screen: a gate, by itself, is crossed at once (node); the page fades first
  const W0 = G.world = { C, K, crown, has, load, enter, arrival: placeOf, leave, use, whoAt, step, steps, fromSteps, infoOf, townOf, zoneOf, lookOf, monOf, numbers, gateNear, tooHigh, doorstep, stations, fare, ride, lordList, lordMap, goods, buyGood, tonic, wakeAt, resume, save, remember, calm, label, oldCity, oldTown: () => fit === false || !K.has(C.CAPITAL), regrow, clock: 0, now: () => Date.now(),
    warp, cross: (W, g) => { warp(W, g); return enter(g.to, { gate: g.at, from: W.world.id }); }, onLoad: [], onUse: null, onGather: null, onFall: null, marks: [] };
})();
