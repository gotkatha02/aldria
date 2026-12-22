// zones.js — กติกาเสียงของ 16 โซน: แมพไหนใช้เพลงไหน บรรยากาศมีอะไร อะไรในแมพส่งเสียง และพื้นตรงนี้เดินแล้วดังแบบไหน  ไม่แตะ DOM รันใน node ได้
(function (root) {
  const K = root.AldriaAudioKit = root.AldriaAudioKit || {}, G = K.songs || require('../../src/songs.js'); if (!K.worldSongs || !K.worldSongs.zboss_01) { require('./songs_a.js'); require('./songs_b.js'); } const LV = K.worldLevels || require('./levels.js');
  const STEP = 64, nn = n => String(n).padStart(2, '0'), clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // ---------- ลงทะเบียนเพลง: ใส่ความดังที่วัดไว้ แล้วตั้งความเข้มพื้น ----------
  // floor = ความเข้มตอนไม่ได้สู้, calm = ไม่เข้มขึ้นตามการตี, fade = เปลี่ยนเพลงกี่วิ, resume = กลับมาแล้วเล่นต่อจากเดิม
  for (const id in K.worldSongs) { const s = K.worldSongs[id], L = LV[id] || { v: [], gain: 0 }; s.gain = L.gain; s.tr.forEach((t, i) => { t[1].v = L.v[i] == null ? -12 : L.v[i]; }); Object.assign(s, s.boss ? { floor: .45, fade: .5 } : id.endsWith('town') ? { floor: .4, calm: 1, fade: 1.2, resume: 1 } : { floor: .2, fade: 1.2, resume: 1 }); G.SONGS[id] = s; }

  // ---------- โซน ----------
  // bed = เสียงพื้นทั้งแมพ [ชื่อ, ดัง 0-1], call = เสียงสุ่มเป็นครั้งคราว [ชื่อ, กี่ครั้งต่อนาที]   f2 = ทุ่งลึก (ไม่ใส่ใช้ของ f1)
  // ground / road = เสียงเท้าบนพื้นหลักและบนถนน เมื่อไม่รู้ลายพื้นจากชุดภาพ   water = น้ำของโซนนี้ดังแบบไหน
  const Z = [
    { town: { bed: [['breeze', .5]], call: [['amb_bird', 5], ['amb_flag', 4]] }, ground: 'grass', road: 'stone' },
    { town: { bed: [['breeze', .7]], call: [['amb_bird', 8]] }, f1: { bed: [['breeze', .9]], call: [['amb_bird', 13]] }, ground: 'grass', road: 'sand' },
    { town: { bed: [['leaves', .4]], call: [['amb_bird', 3], ['amb_drip', 5]] }, f1: { bed: [['leaves', .6]], call: [['amb_bird', 5], ['amb_drip', 6], ['amb_owl', 1]] }, f2: { bed: [['night', .4], ['spirit', .3]], call: [['amb_drip', 13], ['amb_owl', 2], ['amb_frog', 3]] }, ground: 'grass', road: 'sand' },
    { town: { bed: [['waves', .45]], call: [['amb_gull', 5], ['amb_boat', 4]] }, f1: { bed: [['waves', .6]], call: [['amb_gull', 6]] }, ground: 'sand', road: 'sand', water: 'waves' },
    { town: { bed: [['sand', .4]], call: [['amb_camel', 5], ['amb_flag', 3]] }, f1: { bed: [['sand', .9]], call: [['amb_camel', 1]] }, f2: { bed: [['sand', .8]], call: [['amb_rumble', 2]] }, ground: 'sand', road: 'sand' },
    { town: { bed: [['leaves', .5], ['stream', .3]], call: [['amb_knock', 4], ['amb_chime', 3]] }, f1: { bed: [['leaves', .8]], call: [['amb_bird', 4], ['amb_crow', 1]] }, f2: { bed: [['leaves', .7]], call: [['amb_knock', 2], ['amb_chime', 5], ['amb_crow', 1]] }, ground: 'grass', road: 'stone' },
    { town: { bed: [['night', .55]], call: [['amb_frog', 7], ['amb_boat', 2]] }, f1: { bed: [['night', .8]], call: [['amb_frog', 15], ['amb_owl', 1]] }, f2: { bed: [['night', .8]], call: [['amb_frog', 10], ['amb_owl', 3], ['amb_bubble', 3]] }, ground: 'grass', road: 'wood' },
    { town: { bed: [['snow', .5]], call: [['amb_icebell', 6]] }, f1: { bed: [['snow', .95]], call: [['amb_icebell', 2]] }, f2: { bed: [['snow', .8]], call: [['amb_icebell', 4], ['amb_rumble', 1]] }, ground: 'snow', road: 'snow' },
    { town: { bed: [['machine', .5]], call: [['amb_steam', 7], ['amb_clank', 5], ['amb_train', 1]] }, f1: { bed: [['sand', .4], ['machine', .3]], call: [['amb_train', 1.5], ['amb_steam', 4], ['amb_clank', 3]] }, f2: { bed: [['machine', .5]], call: [['amb_clank', 8], ['amb_steam', 5], ['amb_rumble', 1]] }, ground: 'sand', road: 'stone' },
    { town: { bed: [['jungle', .5]], call: [['amb_bird', 5], ['amb_hoot', 2]] }, f1: { bed: [['jungle', .9]], call: [['amb_bird', 7], ['amb_hoot', 4], ['amb_frog', 2]] }, f2: { bed: [['jungle', .7]], call: [['amb_hoot', 3], ['amb_drip', 7], ['amb_bird', 3]] }, ground: 'grass', road: 'sand' },
    { town: { bed: [['spirit', .5]], call: [['amb_ghost', 4], ['amb_chime', 3]] }, f1: { bed: [['spirit', .8], ['night', .3]], call: [['amb_ghost', 5], ['amb_owl', 1]] }, ground: 'grass', road: 'sand' },
    { town: { bed: [['breeze', .4]], call: [['amb_page', 5], ['amb_chime', 4]] }, f1: { bed: [['breeze', .8]], call: [['amb_bird', 3], ['amb_chime', 5]] }, f2: { bed: [['crystal', .8]], call: [['amb_chime', 10]] }, ground: 'grass', road: 'stone' },
    { town: { bed: [['sky', .5]], call: [['amb_flag', 9], ['amb_bird', 2]] }, f1: { bed: [['sky', .95]], call: [['amb_bird', 3], ['amb_flag', 2]] }, ground: 'grass', road: 'stone' },
    { town: { bed: [['deep', .7]], call: [['amb_bubble', 8], ['amb_whale', 1]] }, f1: { bed: [['deep', .9]], call: [['amb_bubble', 10], ['amb_whale', 2]] }, f2: { bed: [['deep', 1]], call: [['amb_whale', 3], ['amb_bubble', 6], ['amb_rumble', 1]] }, ground: 'sand', road: 'sand', water: 'bubbles' },
    { town: { bed: [['sand', .3], ['fire', .3]], call: [['amb_crow', 2], ['amb_flag', 3]] }, f1: { bed: [['sand', .7]], call: [['amb_crow', 4], ['amb_rumble', 3]] }, f2: { bed: [['lava', .5]], call: [['amb_rumble', 6], ['amb_crow', 1]] }, ground: 'sand', road: 'stone', water: 'lava' },
    { town: { bed: [['space', .7]], call: [['amb_star', 3], ['amb_chime', 1]] }, f1: { bed: [['space', 1]], call: [['amb_star', 4]] }, f2: { bed: [['space', 1], ['crystal', .25]], call: [['amb_star', 6]] }, ground: 'stone', road: 'stone' },
  ];

  // z05_town -> { n: 5, kind: 'town' }  z00_city = เมืองหลวง
  function where(id) { const m = /^z(\d\d)_(\w+)$/.exec(id || ''); if (!m || !Z[+m[1]]) return null; return { n: +m[1], map: m[2], kind: m[2] === 'city' || m[2] === 'town' ? 'town' : 'field' }; }
  const songOf = (id, boss) => { const w = where(id); return !w ? null : boss && w.n ? `zboss_${nn(w.n)}` : `z${nn(w.n)}_${w.kind}`; };
  // แมพถัดไปที่น่าจะเดินไป เตรียมเพลงไว้ก่อน
  const nextSong = id => { const w = where(id); return w && w.n ? `z${nn(w.n)}_${w.kind === 'town' ? 'field' : 'town'}` : null; };
  const moodOf = id => { const w = where(id); if (!w) return null; const z = Z[w.n]; return w.kind === 'town' ? z.town : z[w.map] || z.f1 || z.town; };

  // ---------- ของในแมพที่ส่งเสียง ----------
  // r = ได้ยินไกลกี่ก้าว, v = ดังสุดเท่าไร, bed = เสียงวน, call = เสียงเป็นครั้ง every วิ, sum = หลายชิ้นดังรวมกัน
  const EMIT = {
    waves: { bed: 'waves', r: 24, v: 1 }, stream: { bed: 'stream', r: 13, v: .8 }, falls: { bed: 'falls', r: 22, v: .95 }, bubbles: { bed: 'bubbles', r: 13, v: .8 }, lava: { bed: 'lava', r: 16, v: 1 }, fire: { bed: 'fire', r: 8, v: .65 }, crowd: { bed: 'crowd', r: 15, v: .9, sum: .17 }, machine: { bed: 'machine', r: 17, v: 1 }, crystal: { bed: 'crystal', r: 11, v: .6 }, gate: { bed: 'gate', r: 9, v: .75 }, comet: { bed: 'comet', r: 10, v: .7 },
    anvil: { call: 'amb_anvil', r: 16, v: .8, every: 3.4 }, mill: { call: 'amb_mill', r: 17, v: .8, every: 2.1 }, boss: { r: 40, v: 1 },
  };
  const NAME = [[/comet/, 'comet'], [/camp_?fire|bonfire|brazier|torch|hearth|oven|kiln|furnace|forge/, 'fire'], [/gear|engine|boiler|piston|steam|locomotive|train|turbine/, 'machine'], [/wind_?mill|^mill/, 'mill'], [/crystal/, 'crystal'], [/fountain/, 'stream'], [/stall|market|booth/, 'crowd']], ANIMAL = /cat|dog|chicken|duck|sheep|bird|fish|crab|frog/;
  const kindOf = s => { for (const [re, k] of NAME) if (re.test(s)) return k; return null; };
  // อ่านจากแมพของ game/world/src/build.js   ต้นเสียงชนิดเดียวกันที่ชิดกันรวมเป็นจุดเดียว
  function emitters(map) {
    const w = where(map.id), z = w ? Z[w.n] : {}, o = map.org || { x: 0, y: 0 }, L = map.land || {}, out = [], px = p => [o.x + p[0] * STEP, o.y + p[1] * STEP], seen = new Set();
    const dot = (k, x, y, gap = 7) => { if (!EMIT[k].sum) { const g = gap * STEP, key = `${k}|${Math.round(x / g)}|${Math.round(y / g)}`; if (seen.has(key)) return; seen.add(key); } out.push({ k, x, y }); }, area = (k, P, edge) => { const Q = P.map(px); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of Q) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } out.push({ k, P: Q, box: [a, b, c, d], edge }); };
    for (const q of L.waters || []) area(/lava|fire|magma/.test(q.kind) ? 'lava' : z.water && !q.wade ? z.water : 'stream', q.P);
    if (L.sea && !/cloud|star|sky|void|space/.test(L.sea)) for (const i of L.islands || []) area(/lava/.test(L.sea) ? 'lava' : z.water || 'waves', i.P || i, true);
    for (const f of L.falls || []) { const [x, y] = px([f.x, f.y]); dot('falls', x, y); }
    for (const p of map.props || []) { const k = kindOf(p.k); if (k) dot(k, p.x, p.y); }
    for (const b of map.objects || []) { const k = kindOf(b.type); if (!k) continue; const u = b.u + b.size / 2, v = b.v + b.size / 2; dot(k, (u - v) * STEP * Math.SQRT1_2, (u + v) * STEP * Math.SQRT1_2); }
    for (const p of map.npcs || []) { if (p.role === 'smithy') dot('anvil', p.x, p.y); if (!ANIMAL.test(p.art || '')) dot('crowd', p.x, p.y); } for (const p of map.warps || []) dot('gate', p.x, p.y); for (const m of map.monsters || []) if (m.field) dot('boss', m.x, m.y);
    return out;
  }
  const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), u = a[0] + dx * t, v = a[1] + dy * t; return [Math.hypot(x - u, y - v), u]; };
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  // ยืนที่ (x, y) ได้ยินอะไรบ้าง: { ชนิด: { g: 0-1, pan: -1..1 } }
  function hear(list, x, y) {
    const o = {}; for (const e of list) {
      const E = EMIT[e.k], R = E.r * STEP; let d, at = e.x;
      if (e.P) { const [a, b, c, q] = e.box; if (x < a - R || x > c + R || y < b - R || y > q + R) continue; if (!e.edge && inside(e.P, x, y)) { d = 0; at = x; } else { d = 1e9; for (let i = 0, j = e.P.length - 1; i < e.P.length; j = i++) { const s = seg(x, y, e.P[j], e.P[i]); if (s[0] < d) [d, at] = s; } } } else d = Math.hypot(x - e.x, y - e.y);
      if (d >= R) continue; const g = Math.pow(1 - d / R, 1.6), pan = clamp((at - x) / (9 * STEP), -1, 1), w = o[e.k] || (o[e.k] = { g: 0, pan: 0, s: 0, m: 0 }); if (E.sum) { const v = g * E.sum; w.s += v; w.pan += pan * v; w.g = w.s; } else if (g > w.m) { w.m = w.g = g; w.pan = pan; }
    }
    for (const k in o) { if (EMIT[k].sum) { o[k].pan /= o[k].s || 1; } o[k] = { g: Math.min(1, o[k].g) * EMIT[k].v, pan: o[k].pan * .8 }; } return o;
  }

  // ---------- พื้นใต้เท้า ----------
  const TEX = { grass: 'grass', blooms: 'grass', moss: 'grass', sand: 'sand', dirt: 'sand', ash: 'sand', snow: 'snow', rocky: 'stone', star: 'stone' }, WORD = [[/snow|frost/, 'snow'], [/plank|wood|deck|dock|pier|board/, 'wood'], [/sand|dune|beach|ash|dirt|field|soil|mud/, 'sand'], [/stone|tile|slab|cobble|brick|rock|ice|crystal|bone|metal|iron|copper|coral|marble|plaza/, 'stone'], [/grass|moss|meadow|flower|bloom|tul|leaf|lav|clover|fern/, 'grass']];
  const SURF = ['grass', 'sand', 'snow', 'stone', 'wood', 'water'];
  // lands = ตารางพื้นของชุดภาพ (AldriaMaps.ART['zone5'].lands) มีก็แม่นขึ้น ไม่มีก็เดาจากชื่อ
  function groundOf(kind, n, lands, slot) { const d = lands && lands[kind]; if (d) { if (d.step) return d.step; if (d.pave) return d.pave === 'plank' ? 'wood' : 'stone'; if (TEX[d.tex]) return TEX[d.tex]; } if (kind === 'grass' && slot === 'ground' || kind === 'road') return Z[n] ? Z[n][slot === 'road' ? 'road' : 'ground'] : 'grass'; for (const [re, s] of WORD) if (re.test(kind)) return s; return Z[n] ? Z[n][slot] : 'grass'; }
  function surfaceAt(map, x, y, lands) {
    const w = where(map.id), n = w ? w.n : 0, L = map.land; if (!L) return Z[n].ground; const o = map.org || { x: 0, y: 0 }, a = (x - o.x) / STEP, b = (y - o.y) / STEP;
    for (const d of L.decks || []) if (inside(d.P, a, b)) return groundOf(d.kind === 'deck' ? 'wood' : d.kind, n, lands, 'road'); for (const q of L.bridges || []) if (seg(a, b, q.a, q.b)[0] <= q.w / 2) return groundOf(q.kind || 'wood', n, null, 'road');
    for (const q of L.waters || []) if (q.wade && inside(q.P, a, b)) return 'water'; for (const s of L.stairs || []) if (Math.abs(a - s.x) < s.w / 2 && b > s.y - 1 && b < s.y + (s.h || 128) / 32 + 1) return groundOf(s.kind || 'stone', n, lands, 'road');
    for (let i = (L.roads || []).length - 1; i >= 0; i--) if (inside(L.roads[i].P, a, b)) return groundOf(L.roads[i].kind, n, lands, 'road'); for (let i = (L.areas || []).length - 1; i >= 0; i--) if (inside(L.areas[i].P, a, b)) return groundOf(L.areas[i].kind, n, lands, 'ground');
    return groundOf(L.base || 'grass', n, lands, 'ground');
  }

  // สัตว์ขี่ 16 ตัวของใบ 58 ใช้เสียงวิ่งแบบไหน (เรียงตามโซน)
  const RIDE = ['hoof', 'hoof', 'float', 'paw', 'hoof', 'wheel', 'hoof', 'paw', 'wheel', 'paw', 'float', 'float', 'float', 'float', 'paw', 'float'];

  const X = { ZONES: Z, EMIT, RIDE, SURF, where, songOf, nextSong, moodOf, emitters, hear, surfaceAt, groundOf }; K.worldAudio = X; if (typeof module !== 'undefined' && module.exports) module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
