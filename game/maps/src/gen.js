// gen.js — ตัวสร้างแมพ ไม่แตะ DOM ใช้ได้ทั้งในเกม บนเซิร์ฟเวอร์ และใน node
//   generate({ dungeon, floor, difficulty, seed, mods, look }) -> map      floor: 1 2 3 หรือ 'boss'
//   generate({ dungeon: 'town', cleared }) -> เมือง (ดู town.js)
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const C = node ? require('./config.js') : root.AldriaMaps, G = node ? require('./grid.js') : root.AldriaMaps, L = node ? require('./layouts.js') : root.AldriaMaps, TOWN = node ? require('./town.js') : root.AldriaMaps, DATA = node ? require('./data.js').DATA : root.AldriaMaps.DATA;
  const { CONFIG, T, isWalk, toWorld, toGrid, K } = C, { hash, mulberry32, Ctx } = G;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function normMods(m) {
    m = m || {}; const o = {}, D = { groups: 1, groupSize: 1, elites: 0, mapSize: 1 };
    for (const k in D) { const v = m[k] === undefined ? D[k] : +m[k]; if (!isFinite(v)) throw new Error('mods.' + k + ' ต้องเป็นตัวเลข'); o[k] = clamp(v, CONFIG.MOD_LIMITS[k][0], CONFIG.MOD_LIMITS[k][1]); }
    o.elites = Math.round(o.elites); return o;
  }
  // หน้าตาดันฝันร้าย: รายชื่อใน CONFIG.LOOKS ซ้อนได้หลายอัน
  function normLook(l) { const L = [...new Set([].concat(l || []))]; for (const k of L) if (!CONFIG.LOOKS.includes(k)) throw new Error('ไม่รู้จัก look: ' + k); return L; }
  function difficulty(d) {
    let i = d === undefined || d === null ? 0 : typeof d === 'number' ? d : DATA.difficulties.findIndex(x => x.name === d);
    if (!DATA.difficulties[i]) throw new Error('ไม่รู้จักความยาก: ' + d); return i;
  }
  function levelFor(D, floor, diff) {
    const [a, b] = D.lv, base = floor === 'boss' ? b : Math.round(a + (b - a) * (floor - 1) / CONFIG.FLOORS);
    return diff === 0 ? base : diff === 1 ? Math.min(99, base + 3) : 99;
  }

  // มีทางออกกี่ทางรอบช่องนี้: 1 = ทางตัน, 2 = ทางผ่าน, 3 ขึ้นไป = ทางแยก (โล่งกว้างรอบตัวได้ 0)
  function mouths(x, walk, c0, R) {
    const { w } = x, S = x._mk || (x._mk = { D: new Int32Array(x.n), t: 0, q: new Int32Array(4096) }), base = (S.t += R + 4), D = S.D, q = S.q; let a = 0, b = 0; D[c0] = base; q[b++] = c0;
    while (a < b && b < 4000) { const c = q[a++], d = D[c]; if (d === base + R) { a--; break; } for (const e of [c - 1, c + 1, c - w, c + w]) if (walk[e] && D[e] < base) { D[e] = d + 1; q[b++] = e; } }
    const ring = []; for (let i = a; i < b; i++) ring.push(q[i]); let n = 0; const edge = ring.length, mark = base + R + 1, st = [];
    for (const s of ring) { if (D[s] !== base + R) continue; n++; D[s] = mark; st.push(s); while (st.length) { const c = st.pop(); for (let dv = -1; dv <= 1; dv++) for (let du = -1; du <= 1; du++) { const e = c + dv * w + du; if (D[e] === base + R) { D[e] = mark; st.push(e); } } } }
    return { n: edge > R * 3 && n === 1 ? 0 : n, area: b };
  }

  // ช่องที่เดินถึงจาก c0 ภายใน R ก้าว (ใช้หน่วยความจำก้อนเดิมซ้ำ ไม่จองใหม่ทุกกลุ่ม)
  function reach(x, walk, c0, R) {
    const { w } = x, S = x._rc || (x._rc = { D: new Int32Array(x.n), t: 0, q: new Int32Array(2048) }), base = (S.t += R + 2), D = S.D, q = S.q; let a = 0, b = 0; D[c0] = base; q[b++] = c0;
    while (a < b) { const c = q[a++], d = D[c]; if (d === base + R) break; for (let i = 0; i < 4; i++) { const e = i === 0 ? c - 1 : i === 1 ? c + 1 : i === 2 ? c - w : c + w; if (walk[e] && D[e] < base) { D[e] = d + 1; q[b++] = e; } } }
    return c => D[c] >= base;
  }

  // วงกลม (พิกัดตาราง) ไม่ทับช่องที่เดินไม่ได้
  function clear(map, u, v, r) {
    const { w, cells } = map; for (let b = Math.floor(v - r); b <= Math.floor(v + r); b++) for (let a = Math.floor(u - r); a <= Math.floor(u + r); a++) {
      if (a >= 0 && b >= 0 && a < w && b < map.h && isWalk(cells[b * w + a]) && cells[b * w + a] !== T.SECRET) continue;
      const du = u - clamp(u, a, a + 1), dv = v - clamp(v, b, b + 1); if (du * du + dv * dv < r * r) return false; }
    return true;
  }
  const HEX = (() => { const o = [], s3 = Math.sqrt(3) / 2; for (let r = -7; r <= 7; r++) for (let q = -7; q <= 7; q++) { const x = q + r / 2, y = r * s3, d = x * x + y * y; if (d < 49) o.push([x, y, d]); } return o.sort((a, b) => a[2] - b[2] || a[0] - b[0] || a[1] - b[1]); })();

  // เลือกชุดมอนของกลุ่ม ให้รวมแล้วใกล้ target โดยแต่ละชุดย่อยอยู่ในขนาดฝูงของ monsters.json
  function compose(rng, normals, target, cap) {
    const out = []; let n = 0, i = Math.floor(rng() * normals.length);
    while (n < target - 1 || !out.length) { const m = normals[i++ % normals.length], [a, b] = m.pack, room = target - n; if (a > room + 2 && out.length) { if (normals.every(z => z.pack[0] > room + 2)) break; continue; } let k = a + Math.floor(rng() * (b - a + 1)); k = clamp(k, a, Math.max(a, room + 1)); if (n + k > cap && out.length) break; out.push([m, k]); n += k; }
    return out;
  }

  function populate(map, x, E, o) {
    const { w, spawn } = map, rng = x.rng, mods = o.mods, diff = DATA.difficulties[o.diff], area = mods.mapSize * mods.mapSize;
    const total = CONFIG.MONSTERS * x.rf(0.97, 1.03) * mods.groups * mods.groupSize * area, nG = Math.max(3, Math.round(x.ri(CONFIG.GROUPS[0], CONFIG.GROUPS[1]) * mods.groups * area)), nE = Math.max(0, o.elites + mods.elites);
    const safe = CONFIG.SAFE_RADIUS / CONFIG.TILE + 2, su = spawn.u, sv = spawn.v, D = map.dist, spots = [];
    for (let v = 6; v < w - 6; v++) for (let u = 6; u < w - 6; u++) { const c = v * w + u; if (E[c] && !map.secretMask[c] && (u - su) * (u - su) + (v - sv) * (v - sv) > safe * safe) spots.push(c); }
    if (spots.length < 50) return 'พื้นที่วางมอนไม่พอ';
    const at = [], d2 = (a, b) => { const du = (a % w) - (b % w), dv = ((a / w) | 0) - ((b / w) | 0); return du * du + dv * dv; }, farthest = c => { let m = 1e9; for (const p of at) { const d = d2(p.c, c); if (d < m) m = d; } return m; };
    // มินิบอสเฝ้าทางไปห้องบอส
    if (o.miniboss) { let c = map.exitCell; for (let k = 0; k < 6; k++) { for (const e of [c - 1, c + 1, c - w, c + w]) if (D[e] >= 0 && D[e] < D[c]) { c = e; break; } } let best = -1, bd = 1e9; for (const s of spots) { const d = d2(s, c); if (d < bd) { bd = d; best = s; } } if (bd > 16) return 'ไม่มีที่ให้มินิบอส'; at.push({ c: best, kind: 'miniboss' }); }
    // อีลิทเฝ้าทางแยกหรือห้องลึก
    if (nE) {
      const far = map.maxDist, cand = x.shuffle(map.nodes.filter(n => E[n.c] && !map.secretMask[n.c] && d2(n.c, map.spawnCell) > (safe + 3) * (safe + 3) && (n.n >= 3 || (n.n === 1 && D[n.c] > far * 0.5) || (n.n !== 2 && D[n.c] > far * 0.65))));
      for (let gap = 26; gap >= 8 && at.length < nE + (o.miniboss ? 1 : 0); gap -= 6) for (const n of cand) if (at.length < nE + (o.miniboss ? 1 : 0) && farthest(n.c) > gap * gap) at.push({ c: n.c, kind: 'elite', guards: n.n >= 3 ? 'junction' : 'deep' });
      if (at.length < nE + (o.miniboss ? 1 : 0)) return 'ไม่มีทางแยกให้อีลิท';
    }
    while (at.length < nG) { let best = -1, bd = -1; for (let k = 0; k < CONFIG.SPREAD; k++) { const c = spots[Math.floor(rng() * spots.length)], d = farthest(c); if (d > bd) { bd = d; best = c; } } at.push({ c: best, kind: 'normal' }); }
    // วางตัวมอนเป็นรวงผึ้งรอบจุดกลาง
    const gap = CONFIG.MON_GAP / CONFIG.TILE, rad = CONFIG.MON_RADIUS / CONFIG.TILE, lvl = o.level; let left = total, id = 0;
    const order = at.map((_, i) => i), nodeR = 7;
    for (let gi = 0; gi < order.length; gi++) {
      const g = at[gi], share = left / (order.length - gi), size = Math.max(2, share * x.rf(0.78, 1.22)), cu = (g.c % w) + 0.5, cv = ((g.c / w) | 0) + 0.5, W = toWorld(cu, cv), gr = { id: map.groups.length, kind: g.kind, u: cu, v: cv, x: W.x, y: W.y, first: map.monsters.length, count: 0, r: 0 }; if (g.guards) gr.guards = g.guards;
      const parts = compose(rng, o.roster, size, 80), near = reach(x, map.walkNoSecret, g.c, nodeR + 4), big = g.kind !== 'normal'; let slot = big ? 7 : 0, a = x.rng(), ca = G.cosT(a), sa = G.sinT(a);
      const put = (m, kind, u, v) => { const q = toWorld(u, v), mo = { id: id++, name: m.name, kind, role: m.role, level: lvl, x: q.x, y: q.y, group: gr.id }; if (kind !== 'normal') { const p = DATA.eliteMods.slice(); mo.mods = []; for (let k = 0; k < diff.eliteMods; k++) mo.mods.push(p.splice(Math.floor(rng() * p.length), 1)[0]); } map.monsters.push(mo); gr.count++; const r = Math.sqrt((u - cu) * (u - cu) + (v - cv) * (v - cv)) * CONFIG.TILE; if (r > gr.r) gr.r = r; };
      if (g.kind === 'elite') put(o.elite(), 'elite', cu, cv); if (g.kind === 'miniboss') put(o.miniboss, 'miniboss', cu, cv);
      for (const [m, k] of parts) for (let n = 0; n < k; n++) while (slot < HEX.length) {
        const h = HEX[slot++], hu = (h[0] * ca - h[1] * sa) * gap + (rng() - 0.5) * 0.14, hv = (h[0] * sa + h[1] * ca) * gap + (rng() - 0.5) * 0.14, u = cu + hu, v = cv + hv, c = Math.floor(v) * w + Math.floor(u);
        if (!near(c) || !clear(map, u, v, rad)) continue; const q = toWorld(u, v), s = map.spawn; if ((q.x - s.x) * (q.x - s.x) + (q.y - s.y) * (q.y - s.y) < CONFIG.SAFE_RADIUS * CONFIG.SAFE_RADIUS) continue; put(m, 'normal', u, v); break;
      }
      left -= gr.count - (big ? 1 : 0); map.groups.push(gr);
    }
    return '';
  }

  // ห้องลับ: ห้องที่ซ่อนหลังผนังปลอม (ช่อง SECRET เดินทะลุได้ แต่ภาพกับหมอกบังไว้จนกว่าจะเข้าใกล้)
  function secrets(x, map, want) {
    const { w, t } = x, out = []; let E = null;
    const solid = (u, v) => x.in(u, v, x.m) && !isWalk(t[v * w + u]) && t[v * w + u] !== T.BUILDING && t[v * w + u] !== T.PILLAR;
    for (let tr = 0; tr < 900 && out.length < want; tr++) {
      const R = x.ri(6, 8), D = x.ri(5, 7), dir = x.ri(0, 3), u0 = x.ri(x.m + 1, w - x.m - 10), v0 = x.ri(x.m + 1, w - x.m - 10), W = dir < 2 ? D : R, H = dir < 2 ? R : D; let ok = true;
      for (let v = v0 - 1; ok && v <= v0 + H; v++) for (let u = u0 - 1; u <= u0 + W; u++) if (!solid(u, v)) { ok = false; break; } if (!ok) continue;
      const mid = dir < 2 ? v0 + (H >> 1) : u0 + (W >> 1), door = []; let ends = [];
      for (let j = -2; ok && j <= 2; j++) { let hit = 0; for (let s = 1; s <= 6; s++) { const u = dir === 0 ? u0 + W - 1 + s : dir === 1 ? u0 - s : mid + j, v = dir === 2 ? v0 + H - 1 + s : dir === 3 ? v0 - s : mid + j, c = v * w + u; if (!x.in(u, v)) break; if (isWalk(t[c])) { hit = s; break; } if (!solid(u, v)) break; door.push(c); } if (!hit) ok = false; ends.push(hit); }
      if (!ok || door.length > 24 || ends.some(e => e < 2)) continue;
      const save = []; const put = (c, k) => { save.push([c, t[c], x.kind[c]]); t[c] = k; }; for (const c of door) put(c, T.SECRET); for (let v = v0; v < v0 + H; v++) for (let u = u0; u < u0 + W; u++) put(v * w + u, T.FLOOR);
      E = x.erode(); const lab = x.label(E), mu = u0 + (W >> 1), mv = v0 + (H >> 1), me = lab.L[mv * w + mu];
      if (me < 0 || me !== lab.L[map.spawnCell]) { for (const [c, a, b] of save) { t[c] = a; x.kind[c] = b; } E = null; continue; }
      const r = x.room('secret', mu, mv, 3); r.secret = true; r.door = door; r.cells = save.slice(door.length).map(s => s[0]); out.push(r);
    }
    return out;
  }

  // ของประดับ (ไม่ชน) ให้ตัววาดเลือกรูปเองตามดัน: wall = ชิดกำแพง, lamp = มีแสง, floor = กลางพื้น
  function props(x, map, more) {
    const { w, cells } = map, out = [], rng = mulberry32(hash(map.seed, 'props', map.dungeon, map.floor)), lamps = [], busy = map.spots.concat(map.exits, [map.spawn], more || []);
    for (let v = 3; v < w - 3; v++) for (let u = 3; u < w - 3; u++) {
      const c = v * w + u, t = cells[c]; if (t !== T.FLOOR && t !== T.BRIDGE) continue; const r = rng();
      const up = !isWalk(cells[c - 1]), lf = !isWalk(cells[c - w]), dn = !isWalk(cells[c + 1]), rt = !isWalk(cells[c + w]);
      let k = null, du = 0.5, dv = 0.5;
      if (up || lf || dn || rt) { du = up ? 0.3 : dn ? 0.7 : 0.5; dv = lf ? 0.3 : rt ? 0.7 : 0.5; if (r < 0.2 && lamps.every(p => (p[0] - u) * (p[0] - u) + (p[1] - v) * (p[1] - v) > 90)) { k = 'lamp'; lamps.push([u, v]); } else if (r > 0.9 && t === T.FLOOR) k = 'wall'; }
      else if (r < 0.022 && t === T.FLOOR) k = 'floor';
      if (!k || busy.some(b => (b.u - u) * (b.u - u) + (b.v - v) * (b.v - v) < 9)) continue;
      const q = toWorld(u + du, v + dv); out.push({ k, u: u + du, v: v + dv, x: q.x, y: q.y, n: Math.floor(rng() * 1000) });
    }
    return out;
  }
  // ของบนพื้นตาม look สุ่มแยกอีกชุด ผัง มอน และของประดับเดิมจึงไม่ขยับ
  function lookProps(map) {
    if (!map.look.length) return; const { w, cells } = map, rng = mulberry32(hash(map.seed, 'look', map.dungeon, map.floor)), busy = map.spots.concat(map.exits, [map.spawn], map.props), near = new Set(busy.map(b => Math.floor(b.v) * w + Math.floor(b.u))), bigs = [];
    for (let v = 3; v < w - 3; v++) for (let u = 3; u < w - 3; u++) { const c = v * w + u, r = rng(), n = Math.floor(rng() * 1000); if (cells[c] !== T.FLOOR || r > 0.05 || near.has(c)) continue; const q = toWorld(u + 0.5, v + 0.5), big = r < 0.012 && [c - 1, c + 1, c - w, c + w].every(e => isWalk(cells[e])) && bigs.every(b => Math.abs(b[0] - u) + Math.abs(b[1] - v) > 6); if (big) bigs.push([u, v]); map.props.push({ k: 'look', look: map.look[n % map.look.length], big, u: u + 0.5, v: v + 0.5, x: q.x, y: q.y, n }); }
  }

  function attempt(o, seed) {
    const boss = o.floor === 'boss', D = DATA.dungeons[o.dungeon - 1], lay = L.LAYOUTS[o.dungeon], rng = mulberry32(seed), w = boss ? CONFIG.ARENA : Math.round(CONFIG.MAP * o.mods.mapSize);
    const x = new Ctx(w, w, rng, boss ? L.ARENA_BASE[o.dungeon] : lay.base), mechanics = { type: 'none' };
    if (boss) L.arena(x, o.dungeon, mechanics); else lay.make(x, typeof o.floor === 'number' ? Math.min(3, o.layoutFloor || o.floor) : 1);
    let E = x.settle(); if (!E) return 'เชื่อมห้องไม่ได้';
    let walkable = 0; for (let c = 0; c < x.n; c++) if (isWalk(x.t[c])) walkable++;
    if (!boss && (walkable < x.n * CONFIG.WALK_MIN || walkable > x.n * CONFIG.WALK_MAX)) return 'พื้นที่เดิน ' + (walkable / x.n).toFixed(2);
    const near = (p, maxR) => { let b = -1, bd = maxR * maxR + 1; const R = maxR; for (let v = p.v - R; v <= p.v + R; v++) for (let u = p.u - R; u <= p.u + R; u++) { if (u < 0 || v < 0 || u >= w || v >= w || !E[v * w + u]) continue; const d = (u - p.u) * (u - p.u) + (v - p.v) * (v - p.v); if (d < bd) { bd = d; b = v * w + u; } } return b; };
    // จุดเกิดกับทางออก: ตามผัง ถ้าผังไม่กำหนดใช้สองจุดที่ไกลกันที่สุด
    let s, e;
    if (x.hint.start) { s = near(x.hint.start, 10); e = near(x.hint.exit, 10); if (s < 0 || e < 0) return 'จุดเกิดหาย'; }
    else { const first = E.indexOf(1); x.bfs(E, [first]); s = x.last; x.bfs(E, [s]); e = x.last; if (x.chance(0.5)) [s, e] = [e, s]; }
    const pt = c => { const u = c % w, v = (c / w) | 0, q = toWorld(u + 0.5, v + 0.5); return { u: u + 0.5, v: v + 0.5, x: q.x, y: q.y }; };
    const map = { version: 1, seed: o.seed, dungeon: o.dungeon, name: D.name, floor: o.floor, difficulty: o.diff, mods: o.mods, level: o.level, w, h: w, tile: CONFIG.TILE, indoor: lay.indoor, kinds: lay.kinds,
      cells: x.t, kind: x.kind, rooms: x.rooms, objects: x.objects, lines: x.lines, spawn: pt(s), spawnCell: s, exitCell: e, exits: [], groups: [], monsters: [], spots: [], secrets: [], mechanics, walkable };
    map.exits.push(Object.assign({ to: o.exitTo || (boss ? 'town' : o.floor < CONFIG.FLOORS ? o.floor + 1 : 'boss'), locked: boss }, pt(e)));
    // ห้องที่ศูนย์กลางโดนทับหรือตัดทิ้ง: ย้ายจุดยึดไปช่องว่างใกล้สุด ถ้าไม่เหลือที่เลยก็เอาออก
    map.rooms = x.rooms = x.rooms.filter(r => { const c = near(r, r.r + 2); if (c < 0) return false; r.u = c % w; r.v = (c / w) | 0; return true; }); map.rooms.forEach((r, i) => { r.id = i; });
    if (!boss) { const q = o.dungeon === 5 ? CONFIG.SECRETS[5] : CONFIG.SECRETS.other, want = x.ri(q[0], q[1]); map.secrets = secrets(x, map, want); if (map.secrets.length < q[0]) return 'ไม่มีที่ทำห้องลับ'; E = x.erode(); }
    const mask = map.secretMask = new Uint8Array(x.n); for (const r of map.secrets) { for (const c of r.door) mask[c] = 1; for (const c of r.cells) mask[c] = 1; }
    const walk = new Uint8Array(x.n), no = new Uint8Array(x.n); for (let c = 0; c < x.n; c++) { walk[c] = isWalk(x.t[c]) ? 1 : 0; no[c] = walk[c] && !mask[c] ? 1 : 0; }
    map.walk = walk; map.walkNoSecret = no; map.dist = x.bfs(walk, [s]); map.maxDist = 0; for (const c of map.dist) if (c > map.maxDist) map.maxDist = c;
    // ขอบกำแพง: ช่องตันที่ติดพื้น (รวมมุม) กลายเป็นกำแพง ที่เหลือเป็นความว่าง
    for (let v = 1; v < w - 1; v++) for (let u = 1; u < w - 1; u++) { const c = v * w + u; if (x.t[c] === T.VOID || (o.dungeon === 2 && x.t[c] === T.THICK)) { let nb = false; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (walk[c + b * w + a] || x.t[c + b * w + a] === T.LIQUID) nb = true; if (nb) x.t[c] = T.WALL; } }
    for (let c = w + 1; c < x.n - w - 1; c++) if (x.t[c] === T.FENCE) { let nb = false; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (walk[c + b * w + a]) nb = true; if (!nb) x.t[c] = x.base; }   // รั้วที่หลงอยู่ในไร่
    map.roster = o.roster; map.elite = o.pit ? DATA.dungeons[hash(map.seed, 'elite', o.floor) % 7].elite : D.elite; map.runs = [];      // ให้เหตุการณ์ใช้เรียกมอน
    if (boss) {
      const c = near(x.hint.boss, 4), p = pt(c); map.mechanics = JSON.parse(JSON.stringify(mechanics)); const m = map.mechanics;
      for (const k of ['rocks', 'mirrors', 'pillars', 'bells']) if (m[k]) for (const q of m[k]) { const z = toWorld(q.u, q.v); q.x = z.x; q.y = z.y; }
      if (m.pillars) m.pillars.forEach((q, i) => { q.object = x.objects.indexOf(mechanics.pillars[i].object); });
      map.groups.push({ id: 0, kind: 'boss', u: p.u, v: p.v, x: p.x, y: p.y, first: 0, count: 1, r: 0 }); map.monsters.push(Object.assign({ id: 0, kind: 'boss', level: o.level, x: p.x, y: p.y, group: 0 }, { name: o.boss.name, role: o.boss.role }));
      map.props = props(x, map); return map;
    }
    // วิเคราะห์ทางแยก/ทางตันบนจุดที่เว้นระยะ 4 ช่อง
    map.nodes = []; for (let v = 6; v < w - 6; v += 4) for (let u = 6; u < w - 6; u += 4) { const c = v * w + u; if (E[c] && !mask[c]) { const m = mouths(x, no, c, 11); map.nodes.push({ c, n: m.n }); } }
    if (!map.nodes.some(n => n.n >= 3) || !map.nodes.some(n => n.n === 1)) return 'ไม่มีทางแยกหรือทางตัน';
    { const B = new Uint8Array(x.n); for (let v = 1; v < w - 1; v++) for (let u = 1; u < w - 1; u++) B[v * w + u] = walk[v * w + u] ? 0 : 1; const lab = x.label(B), rim = lab.L[2 * w + 2]; if (!lab.sizes.some((s, i) => i !== rim && s >= 12)) return 'ไม่มีทางวน'; }   // วงล้อมกำแพง = เดินวนได้
    const why = populate(map, x, E, o); if (why) return why;
    // จุดว่าง: หีบชอบทางตัน ศาลเจ้ากับเหตุการณ์กระจายตามห้อง
    const taken = [[map.spawn.u, map.spawn.v, 9], [map.exits[0].u, map.exits[0].v, 6]].concat(map.groups.map(g => [g.u, g.v, 3.5])), okAt = c => { const u = c % w, v = (c / w) | 0; return E[c] && taken.every(q => (q[0] - u - 0.5) * (q[0] - u - 0.5) + (q[1] - v - 0.5) * (q[1] - v - 0.5) > q[2] * q[2]); };
    const add = (type, c, extra) => { const p = pt(c); map.spots.push(Object.assign({ id: map.spots.length, type }, p, extra)); taken.push([p.u, p.v, 8]); };
    for (const r of map.secrets) add('chest', r.v * w + r.u, { secret: true, room: r.id });
    const ends = x.shuffle(map.nodes.filter(n => n.n === 1).map(n => n.c)), any = x.shuffle(map.nodes.map(n => n.c)), rc = x.shuffle(map.rooms.filter(r => !r.secret).map(r => r.v * w + r.u));
    for (const [type, pools] of [['chest', [ends, rc, any]], ['shrine', [rc, any]], ['event', [rc, any]]]) { let n = x.ri(CONFIG.SPOTS[type][0], CONFIG.SPOTS[type][1]); for (const p of pools) for (const c of p) { if (!n) break; if (okAt(c)) { add(type, c); n--; } } }
    nameSpots(map); map.props = props(x, map); return map;
  }

  // ชนิดของจุดบนแมพ สุ่มแยกจากผัง เพื่อให้ seed เดิมได้ผังและมอนเดิม   ศาลและเหตุการณ์ไม่ซ้ำในชั้นเดียวกัน
  function nameSpots(map) {
    const TABLE = { chest: CONFIG.CHESTS, shrine: CONFIG.SHRINES, event: CONFIG.EVENTS }, rng = mulberry32(hash('kinds', map.seed, map.dungeon, map.floor)), bag = { shrine: [], event: [] }, weigh = W => { let x = rng() * Object.values(W).reduce((a, b) => a + b, 0); for (const k in W) if ((x -= W[k]) < 0) return k; return Object.keys(W)[0]; }, W = {}; for (const k in CONFIG.CHESTS) W[k] = CONFIG.CHESTS[k].weight;
    for (const s of map.spots) { if (s.type === 'chest') s.kind = weigh(s.secret ? CONFIG.SECRET_CHEST : W); else { const B = bag[s.type]; if (!B.length) B.push(...Object.keys(TABLE[s.type])); s.kind = B.splice(Math.floor(rng() * B.length), 1)[0]; } s.name = TABLE[s.type][s.kind].name; }
  }

  // ตรวจว่าแมพเล่นได้จริง คืน '' ถ้าผ่าน
  function validate(map) {
    const { w, h, cells } = map, n = w * h, seen = new Uint8Array(n), q = new Int32Array(n); let a = 0, b = 0; const s = Math.floor(map.spawn.v) * w + Math.floor(map.spawn.u);
    if (!isWalk(cells[s])) return 'จุดเกิดอยู่ในกำแพง'; seen[s] = 1; q[b++] = s;
    while (a < b) { const c = q[a++]; for (const e of [c - 1, c + 1, c - w, c + w]) if (!seen[e] && isWalk(cells[e])) { seen[e] = 1; q[b++] = e; } }
    if (b !== map.walkable + map.secrets.reduce((z, r) => z + r.door.length + r.cells.length, 0)) return 'มีพื้นที่ที่เดินไม่ถึง';
    const ok = p => seen[Math.floor(p.v) * w + Math.floor(p.u)];
    for (const r of map.rooms) if (!ok(r)) return 'ห้อง ' + r.kind + ' เดินไม่ถึง';
    for (const g of map.groups) if (!ok(g)) return 'กลุ่ม ' + g.id + ' เดินไม่ถึง';
    for (const p of map.exits.concat(map.spots)) if (!ok(p)) return 'จุด ' + (p.type || 'ทางออก') + ' เดินไม่ถึง';
    for (const m of map.monsters) { const g = toGrid(m.x, m.y), c = Math.floor(g.v) * w + Math.floor(g.u); if (!seen[c] || cells[c] === T.SECRET || !clear(map, g.u, g.v, (CONFIG.MON_RADIUS - 1) / CONFIG.TILE)) return m.name + ' อยู่ในกำแพง'; if (map.floor !== 'boss') { const dx = m.x - map.spawn.x, dy = m.y - map.spawn.y; if (dx * dx + dy * dy < CONFIG.SAFE_RADIUS * CONFIG.SAFE_RADIUS - 1) return 'มอนใกล้จุดเกิด'; } }
    return '';
  }

  function generate(opts) {
    if (opts && opts.dungeon === 'town') { const m = TOWN.town(opts, props), why = validate(m); if (why) throw new Error('เมือง: ' + why); return m; }
    const o = Object.assign({ dungeon: 1, floor: 1, seed: 1 }, opts); if (!DATA.dungeons[o.dungeon - 1]) throw new Error('ไม่มีดัน ' + o.dungeon);
    if (o.floor !== 'boss' && !(Number.isInteger(o.floor) && o.floor >= 1 && (o.floor <= CONFIG.FLOORS || o.pit))) throw new Error('ไม่มีชั้น ' + o.floor);
    const D = DATA.dungeons[o.dungeon - 1]; o.mods = normMods(o.mods); o.look = normLook(o.look); o.diff = difficulty(o.difficulty); o.level = o.level || levelFor(D, o.floor, o.diff);
    o.roster = o.roster || D.normals; if (!o.elite) o.elite = () => D.elite; o.boss = o.boss || D.boss; if (o.miniboss === undefined) o.miniboss = o.floor === CONFIG.FLOORS ? D.miniboss : null; if (o.elites === undefined) o.elites = o.floor === 'boss' ? 0 : CONFIG.ELITES[Math.min(o.floor, 3) - 1];
    const base = hash('aldria', o.seed, o.dungeon, o.floor, o.diff, o.mods.groups * 1e4, o.mods.groupSize * 1e4, o.mods.elites, o.mods.mapSize * 1e4); let why = '';
    for (let a = 0; a < 40; a++) { const m = attempt(o, hash(base, a)); if (typeof m === 'string') { why = m; if (o.debug) o.debug(why); continue; } why = validate(m); if (!why) { m.tries = a + 1; m.look = o.look; lookProps(m); return m; } if (o.debug) o.debug(why); }
    throw new Error('สร้างแมพไม่สำเร็จ ดัน ' + o.dungeon + ' ชั้น ' + o.floor + ' seed ' + o.seed + ': ' + why);
  }
  const api = { generate, validate, mouths, clear };
  if (node) module.exports = api; else root.AldriaMaps = Object.assign(root.AldriaMaps || {}, api);
})(typeof self !== 'undefined' ? self : this);
