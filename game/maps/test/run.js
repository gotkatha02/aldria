// เทสต์ระบบแมพ:  node game/maps/test/run.js [จำนวน seed ต่อดัน = 1000]
// ตรวจด้วยโค้ดของเทสต์เอง ไม่พึ่ง validate() ของตัวสร้าง
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const A = require('../src'), bot = require('./bot.js'), { CONFIG, T, DATA } = A, walk = t => t >= 1 && t <= 3;
const MON = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../design/monsters/monsters.json'), 'utf8'));
const KIND = new Map(MON.monsters.map(m => [m.name, m]));
const digest = m => crypto.createHash('md5').update(m.cells).update(m.kind).update(JSON.stringify([m.spawn, m.exits, m.monsters, m.groups, m.spots, m.objects, m.props, m.rooms])).digest('hex');

function flood(m) { const s = new Uint8Array(m.w * m.h), q = [m.spawnCell]; s[m.spawnCell] = 1; while (q.length) { const c = q.pop(); for (const e of [c - 1, c + 1, c - m.w, c + m.w]) if (!s[e] && walk(m.cells[e])) { s[e] = 1; q.push(e); } } return s; }
const cell = (m, p) => { const g = A.toGrid(p.x, p.y); return Math.floor(g.v) * m.w + Math.floor(g.u); };
function wide5(m) {      // ทุกช่องเดินได้อยู่ในสี่เหลี่ยมว่าง 5x5 และสี่เหลี่ยมพวกนั้นต่อกันถึงหมด
  const { w, h, cells } = m, n = w * h, E = new Uint8Array(n); let tot = 0, first = -1;
  for (let v = 2; v < h - 2; v++) for (let u = 2; u < w - 2; u++) { let ok = true; for (let b = -2; ok && b <= 2; b++) for (let a = -2; a <= 2; a++) if (!walk(cells[(v + b) * w + u + a])) { ok = false; break; } if (ok) { E[v * w + u] = 1; tot++; first = v * w + u; } }
  const s = new Uint8Array(n), q = [first]; s[first] = 1; let k = 0; while (q.length) { const c = q.pop(); k++; for (const e of [c - 1, c + 1, c - w, c + w]) if (E[e] && !s[e]) { s[e] = 1; q.push(e); } } if (k !== tot) return false;
  for (let c = 0; c < n; c++) if (walk(cells[c]) && cells[c] !== T.SECRET) { let ok = false; for (let b = -2; !ok && b <= 2; b++) for (let a = -2; a <= 2; a++) if (E[c + b * w + a]) { ok = true; break; } if (!ok) return false; } return true;
}
function loops(m) { const { w, h, cells } = m, s = new Uint8Array(w * h); let n = 0; for (let i = 0; i < w * h; i++) { if (s[i] || walk(cells[i])) continue; let edge = false, k = 0; const q = [i]; s[i] = 1; while (q.length) { const c = q.pop(), u = c % w, v = (c / w) | 0; k++; if (!u || !v || u === w - 1 || v === h - 1) { edge = true; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = u + a, y = v + b, e = y * w + x; if (x < 0 || y < 0 || x >= w || y >= h || s[e] || walk(cells[e])) continue; s[e] = 1; q.push(e); } } if (!edge && k >= 12) n++; } return n; }
function inWall(m, p, r) { const g = A.toGrid(p.x, p.y), R = r / CONFIG.TILE; for (let b = Math.floor(g.v - R); b <= Math.floor(g.v + R); b++) for (let a = Math.floor(g.u - R); a <= Math.floor(g.u + R); a++) { if (walk(m.cells[b * m.w + a])) continue; const du = g.u - Math.max(a, Math.min(a + 1, g.u)), dv = g.v - Math.max(b, Math.min(b + 1, g.v)); if (Math.hypot(du, dv) < R) return true; } return false; }

function check(m, d, f) {
  const bad = [], s = flood(m), D = MON.dungeons[d - 1]; let area = 0; for (const t of m.cells) if (walk(t)) area++;
  for (let c = 0; c < m.cells.length; c++) if (walk(m.cells[c]) && !s[c]) { bad.push('พื้นที่เดินไม่ถึง'); break; }
  if (!m.rooms.length || m.rooms.some(r => !s[r.v * m.w + r.u])) bad.push('ห้องเดินไม่ถึง'); if (m.groups.some(g => !s[cell(m, g)])) bad.push('กลุ่มเดินไม่ถึง'); if (m.exits.some(g => !s[cell(m, g)]) || !m.exits.length) bad.push('ทางออกเดินไม่ถึง'); if (m.spots.some(g => !s[cell(m, g)])) bad.push('จุดว่างเดินไม่ถึง');
  if (m.monsters.some(q => inWall(m, q, 16) || m.cells[cell(m, q)] === T.SECRET)) bad.push('มอนในกำแพง'); if (!wide5(m)) bad.push('ทางแคบกว่า 5 ช่อง');
  const N = m.monsters.length; if (N < 450 || N > 550) bad.push('มอน ' + N + ' ตัว'); if (m.groups.length < 35 || m.groups.length > 50) bad.push('กลุ่ม ' + m.groups.length);
  if (m.monsters.some(q => Math.hypot(q.x - m.spawn.x, q.y - m.spawn.y) < 900)) bad.push('มอนใกล้จุดเกิด'); if (area / m.cells.length < 0.3 || area / m.cells.length > 0.5) bad.push('พื้นที่เดิน ' + area);
  const by = k => m.monsters.filter(q => q.kind === k); if (by('elite').length !== [0, 3, 3][f - 1]) bad.push('จำนวนอีลิท'); if (by('miniboss').length !== (f === 3 ? 1 : 0)) bad.push('จำนวนมินิบอส');
  if (m.monsters.some(q => { const k = KIND.get(q.name); return !k || k.dungeon !== d || k.kind !== q.kind || q.level < D.lv[0] || q.level > D.lv[1]; })) bad.push('ชื่อหรือเลเวลมอน'); if (m.groups.filter(g => g.kind === 'elite').some(g => !g.guards)) bad.push('อีลิทไม่ได้เฝ้าอะไร');
  if (f === 3) { const g = m.groups.find(q => q.kind === 'miniboss'), e = m.exits[0]; if (Math.hypot(g.x - e.x, g.y - e.y) > 1100) bad.push('มินิบอสไกลทางออก'); }
  if (!loops(m)) bad.push('ไม่มีทางวน'); if (!m.nodes.some(q => q.n >= 3)) bad.push('ไม่มีทางแยก'); if (!m.nodes.some(q => q.n === 1)) bad.push('ไม่มีทางตัน'); if (d === 5 && !m.secrets.length) bad.push('ดัน 5 ไม่มีห้องลับ');
  for (const k of ['chest', 'shrine', 'event']) if (!m.spots.some(q => q.type === k)) bad.push('ไม่มีจุด ' + k); return { bad, N, area: area / m.cells.length };
}

if (!isMainThread) {
  const { d, from, to } = workerData, R = { d, errors: {}, count: 0, mon: [1e9, 0], area: [1, 0], digests: [], bot: [], near: [], same: 0, sameN: 0 };
  for (let s = from; s <= to; s++) { let t = 0, tn = 0; for (const f of [1, 2, 3]) { let m; try { m = A.generate({ dungeon: d, floor: f, seed: s }); } catch (e) { R.errors[e.message] = 1; continue; }
    const c = check(m, d, f); for (const b of c.bad) { const k = b.replace(/[\d.]+/g, '#'); (R.errors[k] = R.errors[k] || []).push(s + '/' + f); } R.count++; R.mon = [Math.min(R.mon[0], c.N), Math.max(R.mon[1], c.N)]; R.area = [Math.min(R.area[0], c.area), Math.max(R.area[1], c.area)]; const h = digest(m); R.digests.push(h); if (s % 5 === 0) { R.sameN++; if (digest(A.generate({ dungeon: d, floor: f, seed: s })) === h) R.same++; }
    const b = bot(m, 'route'), q = bot(m, 'near'); if (!b) R.errors['บอตเดินไม่ครบ'] = 1; else { t += b.total; tn += q.total; } } R.bot.push(t / 60); R.near.push(tn / 60); }
  parentPort.postMessage(R);
} else (async () => {
  const N = +process.argv[2] || 1000; let fail = 0; const ok = (name, pass, info) => { if (!pass) fail++; console.log((pass ? '  ผ่าน  ' : '  ตก    ') + name + (info ? '  ' + info : '')); }, t0 = Date.now();
  // --- ความเร็ว (วัดเดี่ยวๆ ก่อนเปิด worker) ---
  console.log('ความเร็ว'); const c0 = performance.now(); A.generate({ dungeon: 1, floor: 1, seed: 'cold' }); const cold = performance.now() - c0; for (let i = 0; i < 40; i++) A.generate({ dungeon: 1 + i % 7, floor: 1 + i % 3, seed: 'w' + i });
  const T1 = []; for (let i = 0; i < Math.min(700, N * 7); i++) { const a = performance.now(); A.generate({ dungeon: 1 + i % 7, floor: 1 + i % 3, seed: i }); T1.push(performance.now() - a); } T1.sort((a, b) => a - b);
  ok('สร้างไม่เกิน 50 ms ต่อชั้น', T1[T1.length - 1] <= 50, `กลาง ${T1[T1.length >> 1].toFixed(1)} ช้าสุด ${T1[T1.length - 1].toFixed(1)} จาก ${T1.length} ชั้น (ครั้งแรกหลังเปิดโปรแกรม ${cold.toFixed(0)} ms)`);
  // --- 1,000 seed ต่อดัน ---
  console.log(`แมพปกติ ${N} seed ต่อดัน ดันละ 3 ชั้น`); const cpu = Math.max(1, os.cpus().length), jobs = []; for (let d = 1; d <= 7; d++) for (let a = 1; a <= N; a += 250) jobs.push({ d, from: a, to: Math.min(N, a + 249) }); const res = {};
  await Promise.all(Array.from({ length: cpu }, async () => { while (jobs.length) { const j = jobs.shift(); const r = await new Promise((y, n) => { const w = new Worker(__filename, { workerData: j }); w.once('message', y); w.once('error', n); }); (res[j.d] = res[j.d] || []).push(r); } }));
  for (let d = 1; d <= 7; d++) {
    const R = res[d], sum = f => R.reduce((a, r) => a + f(r), 0), err = {}; R.forEach(r => { for (const k in r.errors) err[k] = [].concat(err[k] || [], r.errors[k]); }); const q = k => R.flatMap(r => r[k]).sort((a, b) => a - b), b = q('bot'), nr = q('near'), dg = new Set(R.flatMap(r => r.digests)), n = sum(r => r.count);
    ok(`ดัน ${d} ${DATA.dungeons[d - 1].name}`, !Object.keys(err).length && n === N * 3, `${n} ชั้น มอน ${Math.min(...R.map(r => r.mon[0]))}-${Math.max(...R.map(r => r.mon[1]))} เดินได้ ${(Math.min(...R.map(r => r.area[0])) * 100).toFixed(0)}-${(Math.max(...R.map(r => r.area[1])) * 100).toFixed(0)}% ${Object.entries(err).map(([k, v]) => k + ' ×' + v.length + ' เช่น ' + v[0]).join(', ')}`);
    ok('  seed เดิมได้แมพเดิม seed ต่างได้แมพต่าง', sum(r => r.same) === sum(r => r.sameN) && dg.size === n, `ซ้ำตรง ${sum(r => r.same)}/${sum(r => r.sameN)} ไม่ซ้ำกัน ${dg.size}/${n}`);
    ok('  บอต 3 ชั้น 10-18 นาที', b[0] >= 10 && b[b.length - 1] <= 18, `${b[0].toFixed(1)} / ${b[b.length >> 1].toFixed(1)} / ${b[b.length - 1].toFixed(1)} (ต่ำ/กลาง/สูง)  ไม่วางแผนทาง ${nr[0].toFixed(1)} / ${nr[nr.length >> 1].toFixed(1)} / ${nr[nr.length - 1].toFixed(1)}`);
  }
  // --- ห้องบอส ---
  console.log('ห้องบอส');
  for (let d = 1; d <= 7; d++) { const bad = new Set(); for (let s = 1; s <= Math.min(N, 200); s++) { const m = A.generate({ dungeon: d, floor: 'boss', seed: s }), S = flood(m), b = m.monsters[0], M = m.mechanics;
      if (m.monsters.length !== 1 || b.name !== DATA.dungeons[d - 1].boss.name) bad.add('บอส'); if (!S[cell(m, b)] || !S[m.exitCell]) bad.add('เดินไม่ถึง');
      const g = A.toGrid(b.x, b.y), run = (du, dv) => { let n = 0; while (walk(m.cells[Math.floor(g.v + dv * (n + 1)) * m.w + Math.floor(g.u + du * (n + 1))])) n++; return n; }; const mid = m.w >> 1, col = c => { let a = 0, z = 0; for (let i = 0; i < m.w; i++) if (walk(m.cells[c(i)])) { if (!a) a = i; z = i; } return (z - a + 1) * 64; };
      if (col(i => mid * m.w + i) < 2000 || col(i => i * m.w + mid) < 2000) bad.add('แคบกว่า 2,000');
      if (d === 2 && !(M.rocks.length === 4 && A.sweep(m, b.x, b.y, M.rocks[0].x, M.rocks[0].y, 60) < Math.hypot(b.x - M.rocks[0].x, b.y - M.rocks[0].y) && A.sweep(m, b.x, b.y, b.x + 9000, b.y, 60) < 9000)) bad.add('หมูป่าไม่ชน');
      if (d === 4 && M.visionRadius !== 500) bad.add('หมอก'); if (d === 7 && !(M.bells.length === 4 && M.bells.every((q, i) => A.underBell(m, q.x, q.y) === i && S[cell(m, q)]) && A.underBell(m, b.x, b.y) < 0)) bad.add('ระฆัง');
      if (d === 6) { const p = M.pillars[0], k = 1 + 130 / Math.hypot(p.x - b.x, p.y - b.y), hx = b.x + (p.x - b.x) * k, hy = b.y + (p.y - b.y) * k; if (M.pillars.length !== 4 || !A.behindCover(m, b.x, b.y, hx, hy)) bad.add('หลบหลังเสาไม่ได้'); if (A.hitPillar(m, 0) !== 1 || !A.behindCover(m, b.x, b.y, hx, hy) || A.hitPillar(m, 0) !== 0 || A.behindCover(m, b.x, b.y, hx, hy)) bad.add('เสาไม่พังใน 2 ครั้ง'); } }
    ok(`ดัน ${d} ${DATA.dungeons[d - 1].boss.name}`, !bad.size, [...bad].join(', ')); }
  // --- mods ความยาก หลุมดาวตก การเดิน ---
  console.log('mods ความยาก หลุมดาวตก');
  { const avg = (o, f) => { let a = 0; for (let s = 1; s <= 21; s++) a += f(A.generate(Object.assign({ dungeon: 1 + s % 7, floor: 2, seed: s }, o))); return a / 21; }, g = m => m.groups.length, n = m => m.monsters.length, base = [avg({}, g), avg({}, n)];
    const a = avg({ mods: { groups: 1.5 } }, g) / base[0], b = avg({ mods: { groupSize: 1.5 } }, n) / base[1], b2 = avg({ mods: { groupSize: 1.5 } }, g) / base[0], c = avg({ mods: { elites: 4 } }, m => m.monsters.filter(q => q.kind === 'elite').length), z = avg({ mods: { mapSize: 1.3 } }, m => m.w), z2 = avg({ mods: { mapSize: 1.3 } }, n) / base[1];
    ok('จำนวนกลุ่ม ×1.5', Math.abs(a - 1.5) < 0.1, a.toFixed(2)); ok('ขนาดกลุ่ม ×1.5', Math.abs(b - 1.5) < 0.12 && Math.abs(b2 - 1) < 0.05, b.toFixed(2)); ok('อีลิท +4', c === 7, c.toFixed(1)); ok('แมพ ×1.3', Math.abs(z - 156) < 1 && z2 > 1.5, `${z} ช่อง มอน ×${z2.toFixed(2)}`);
    let e = '', heavy = 0; for (let d = 1; d <= 7; d++) for (const mods of [{ groups: 3, groupSize: 2, elites: 12 }, { mapSize: 1.5, elites: 6 }, { mapSize: 0.75 }, { groups: 0.25, groupSize: 0.25 }]) for (let s = 1; s <= 5; s++) try { const m = A.generate({ dungeon: d, floor: 3, seed: s, mods }); if (m.monsters.some(q => inWall(m, q, 16))) e += ' กำแพง' + d; heavy++; } catch (q) { e += ' ' + q.message; } ok('mods สุดขอบยังสร้างได้', !e, e || heavy + ' แมพ');
    const t = A.generate({ dungeon: 2, floor: 2, seed: 5, difficulty: 'ทรมาน IV' }); ok('ความยาก: เลเวล 99 และม็อดอีลิท 4 อัน', t.level === 99 && t.monsters.filter(q => q.kind === 'elite').every(q => new Set(q.mods).size === 4)); }
  { const themes = new Set(), src = new Set(), bosses = new Set(); let bad = '', fl = []; for (let s = 1; s <= 60; s++) { const p = new A.MeteorPit({ seed: s, tier: s }); if (p.bossRoom()) bad += ' เปิดห้องบอสก่อนเต็ม'; let last = 0; while (!p.full) { const m = p.next(); if (m.dungeon === last) bad += ' ธีมซ้ำติดกัน'; last = m.dungeon; themes.add(last); const S = flood(m); if (m.groups.some(g => !S[cell(m, g)]) || !S[m.exitCell]) bad += ' เดินไม่ถึง'; if (m.level !== 99) bad += ' เลเวล'; for (const q of m.monsters) { src.add(KIND.get(q.name).dungeon); p.kill(q); } if (p.floorNo > 9) break; } fl.push(p.floorNo); const b = p.bossRoom(); bosses.add(b.dungeon); } const p = new A.MeteorPit({ seed: 9 }), q = new A.MeteorPit({ seed: 9 }); p.next();
    ok('หลุมดาวตก 60 รอบ', !bad && themes.size === 7 && src.size === 7 && bosses.size === 7 && digest(p.floor(3)) === digest(q.floor(3)), bad || `ใช้ ${Math.min(...fl)}-${Math.max(...fl)} ชั้นต่อรอบ ธีม ${themes.size} มอนจาก ${src.size} ดัน บอส ${bosses.size} แบบ`); }
  { let bad = ''; for (let d = 1; d <= 7; d++) for (let s = 1; s <= 6; s++) { const m = A.generate({ dungeon: d, floor: 1, seed: s }), fog = new A.Fog(m), e = m.exits[0]; let x = m.spawn.x, y = m.spawn.y, n = 0; const P = A.findPath(m, x, y, e.x, e.y); if (!P.length) { bad += ' ไม่มีทาง'; continue; }
      fog.update(x, y); const seen0 = fog.seen.reduce((a, b) => a + b); for (const p of P) for (let k = 0; k < 1500; k++) { const dx = p.x - x, dy = p.y - y, L = Math.hypot(dx, dy); if (L < 6) break; const q = A.move(m, x, y, dx / L * Math.min(4, L), dy / L * Math.min(4, L), CONFIG.PLAYER_RADIUS); x = q.x; y = q.y; n++; if (inWall(m, { x, y }, CONFIG.PLAYER_RADIUS - 0.5)) { bad += ' ทะลุกำแพง'; break; } fog.update(x, y); }
      if (Math.hypot(x - e.x, y - e.y) > 12) bad += ` ค้างกลางทาง ${d}/${s}`; if (fog.seen.reduce((a, b) => a + b) <= seen0 * 1.5) bad += ' หมอกไม่เปิด'; let a = 0; for (let i = 0; i < 600; i++) { a += Math.sin(i * d) * 0.6; const q = A.move(m, x, y, Math.cos(a) * 40, Math.sin(a) * 40, CONFIG.PLAYER_RADIUS); x = q.x; y = q.y; if (inWall(m, { x, y }, CONFIG.PLAYER_RADIUS - 0.5)) { bad += ' ทะลุกำแพงตอนสุ่มเดิน'; break; } } }
    ok('เดินตามเส้นทางถึงทางออก ไม่ทะลุกำแพง หมอกเปิดตามทาง', !bad, bad); }
  { const base = A.generate({ dungeon: 4, floor: 2, seed: 8 }), n = CONFIG.LOOKS.map(k => A.generate({ dungeon: 4, floor: 2, seed: 8, look: [k] })), two = A.generate({ dungeon: 4, floor: 2, seed: 8, look: ['fire', 'mist', 'fire'] }), plain = m => digest(Object.assign({}, m, { props: m.props.filter(p => p.k !== 'look') })); let err = ''; try { A.generate({ dungeon: 1, look: ['ไม่มี'] }); } catch (e) { err = e.message; }
    ok('look ฝันร้าย: เพิ่มของบนพื้น แต่ผังและมอนเท่าเดิม', n.every(m => plain(m) === digest(base) && m.props.filter(p => p.k === 'look').length > 60) && !base.look.length && A.generate({ dungeon: 4, floor: 'boss', seed: 1, look: ['ice'] }).look[0] === 'ice'); ok('look ซ้อนหลายอันได้ ชื่อผิดบอกทันที', two.look.length === 2 && new Set(two.props.filter(p => p.k === 'look').map(p => p.look)).size === 2 && /look/.test(err)); }
  const tools = { flood, cell, wide5, inWall, digest }; require('./town.js')(ok, tools); require('./spots.js')(ok, tools, N); require('./pace.js')(ok); require('./veil.js')(ok);
  { let hits = ''; for (const f of fs.readdirSync(path.join(__dirname, '../src'))) if (/\b(document|window|canvas|localStorage)\b/.test(fs.readFileSync(path.join(__dirname, '../src', f), 'utf8').replace(/\/\/.*|\/\*[\s\S]*?\*\//g, ''))) hits += ' ' + f; ok('src ไม่แตะ DOM', !hits, hits); ok('src/data.js ตรงกับ monsters.json', require('../tools/build_data.js').build() === fs.readFileSync(path.join(__dirname, '../src/data.js'), 'utf8')); }
  console.log(`\n${fail ? 'ไม่ผ่าน ' + fail + ' ข้อ' : 'ผ่านทั้งหมด'}  (${((Date.now() - t0) / 1000).toFixed(0)} วิ)`); process.exit(fail ? 1 : 0);
})();
