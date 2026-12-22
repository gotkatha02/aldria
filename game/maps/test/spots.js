// เทสต์กติกาหีบ 3 ระดับ ศาล 6 แบบ เหตุการณ์ 8 แบบ ด้วยบอตที่เล่นจริงบนแมพจริง
const A = require('../src'), { CONFIG, T, DATA } = A, walk = t => t >= 1 && t <= 3, hyp = Math.hypot;
const CH = Object.keys(CONFIG.CHESTS), SH = Object.keys(CONFIG.SHRINES), EV = Object.keys(CONFIG.EVENTS), dt = 1 / 30;
const SHAPE = ['spawn', 'gone', 'buffs', 'hits', 'pull', 'allies', 'drops', 'goals', 'say', 'ended'];

// เล่นจุดหนึ่งจนจบ  how: 'win' = ทำตามเป้า, 'idle' = ยืนเฉยๆ ที่จุดเริ่ม   คืนบันทึกผลทั้งหมด
function play(m, spot, how, watch, pick) {
  const S = new A.Spots(m), p = { x: spot.x + 30, y: spot.y + 20, dead: [] }, log = { t: 0, max: 0, kills: 0 }; for (const k of SHAPE) log[k] = [];
  const mobs = new Map(); let path = [], aim = null, hitT = 0; const see = out => { for (const k of SHAPE) { if (!Array.isArray(out[k])) throw new Error('ผลไม่มี ' + k); log[k].push(...out[k]); } for (const q of out.spawn) mobs.set(q.id, q); for (const q of out.gone) mobs.delete(q.id); if (watch) watch(S, out, p, mobs); };
  const first = S.start(spot, p); see(first); log.first = first;
  while (S.runs.length && log.t < 200) {
    const run = S.runs[0]; log.t += dt; p.dead = []; for (const q of mobs.values()) { const g = log.goalNow && log.goalNow.find(z => z.id === q.id); if (q.wait > 0) continue; if (g) { const d = hyp(g.x - q.x, g.y - q.y) || 1, s = Math.min(d, g.speed * dt), k = A.move(m, q.x, q.y, (g.x - q.x) / d * s, (g.y - q.y) / d * s, 18); q.x = k.x; q.y = k.y; } }
    if (how !== 'idle') {
      const goal = (run.kind === 'wager' && !run.deal && run.things[pick % run.things.length]) || run.aim || [...mobs.values()].sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0]; if (goal) { if (!aim || hyp(aim.x - goal.x, aim.y - goal.y) > 40 || !path.length) { path = A.findPath(m, p.x, p.y, goal.x, goal.y); aim = goal; } let step = CONFIG.PLAYER_SPEED * dt; while (path.length && step > 0) { const d = hyp(path[0].x - p.x, path[0].y - p.y); if (d <= step) { p.x = path[0].x; p.y = path[0].y; path.shift(); step -= d; } else { p.x += (path[0].x - p.x) / d * step; p.y += (path[0].y - p.y) / d * step; step = 0; } } }
      for (const q of mobs.values()) if (!(q.wait > 0) && !q.hp && !q.mods && hyp(q.x - p.x, q.y - p.y) > 90) { const d = hyp(p.x - q.x, p.y - q.y), k = A.move(m, q.x, q.y, (p.x - q.x) / d * 200 * dt, (p.y - q.y) / d * 200 * dt, 18); q.x = k.x; q.y = k.y; }      // ฝูงวิ่งเข้าหา
      if ((hitT += dt) > 0.22) { hitT = 0; const near = [...mobs.values()].filter(q => !(q.wait > 0) && hyp(q.x - p.x, q.y - p.y) < 150).sort((a, b) => a.id - b.id)[0]; if (near && ((near.life = (near.life || (near.kind === 'elite' ? 60 : near.hp ? near.hp * 4.5 : 1)) - 1) <= 0)) { near.dead = true; mobs.delete(near.id); p.dead.push(near); log.kills++; } }
    }
    const out = S.tick(dt, p); log.goalNow = out.goals; log.max = Math.max(log.max, mobs.size); see(out); if (log.ended.length && !log.done) log.done = log.t;
  }
  log.left = mobs.size; log.runs = S.runs.length; log.end = log.ended[0]; return log;
}
const spotOf = (m, type, kind) => { const s = Object.assign({}, m.spots.find(q => q.type === type && !q.secret), { kind, state: undefined }); m.spots = [s]; return s; };

module.exports = function (ok, tools, N) {
  console.log('หีบ ศาล เหตุการณ์'); const { flood, cell, inWall } = tools, floors = Math.max(2, Math.min(12, Math.round(N / 20)));
  // --- ชนิดของจุดบนแมพ ---
  { const seen = {}, n = {}; let dup = 0, miss = 0, same = true; for (let d = 1; d <= 7; d++) for (let s = 1; s <= Math.min(N, 60); s++) { const m = A.generate({ dungeon: d, floor: 1 + s % 3, seed: s }); for (const type of ['shrine', 'event']) { const k = m.spots.filter(q => q.type === type).map(q => q.kind); if (new Set(k).size !== k.length) dup++; } for (const q of m.spots) { if (!q.kind || !q.name) miss++; seen[q.kind] = (seen[q.kind] || 0) + 1; n[q.type] = (n[q.type] || 0) + 1; if (q.secret && q.kind === 'wood') miss++; } if (s === 1) same = same && JSON.stringify(m.spots) === JSON.stringify(A.generate({ dungeon: d, floor: 1 + s % 3, seed: s }).spots); }
    ok('มีครบ: หีบ 3 ศาล 6 เหตุการณ์ 8', CH.length === 3 && SH.length === 6 && EV.length === 8); ok('ทุกจุดบนแมพมีชนิด ศาลและเหตุการณ์ไม่ซ้ำในชั้นเดียวกัน seed เดิมได้เหมือนเดิม', !dup && !miss && same);
    ok('ออกครบทุกแบบ', [...CH, ...SH, ...EV].every(k => seen[k]), CH.map(k => `${CONFIG.CHESTS[k].name} ${(seen[k] / n.chest * 100).toFixed(0)}%`).join(' ')); }
  // --- เล่นทุกแบบบนทุกดัน ---
  const items = { normal: 0.005, elite: 0.25, miniboss: 1 }, worth = {}; let shape = '';
  for (const [type, kinds] of [['chest', CH], ['shrine', SH], ['event', EV]]) for (const kind of kinds) {
    const def = CONFIG[{ chest: 'CHESTS', shrine: 'SHRINES', event: 'EVENTS' }[type]][kind], bad = new Set(), t = [], idle = []; let wins = 0, n = 0, gear = 0, top = 0, count = 0;
    for (let d = 1; d <= 7; d++) for (let s = 1; s <= floors; s++) {
      const mk = () => { const m = A.generate({ dungeon: d, floor: 1 + s % 3, seed: 'spot' + s, difficulty: s % 6 }); return [m, spotOf(m, type, kind)]; }; let [m, spot] = mk(); const S = flood(m), base = m.monsters.length, names = new Set(DATA.dungeons[d - 1].normals.map(q => q.name).concat(DATA.dungeons[d - 1].elite.name));
      const check = (sp, out, p) => { for (const q of out.spawn) { if (!S[cell(m, q)] || inWall(m, q, 16)) bad.add('มอนเกิดในกำแพง'); if (hyp(q.x - p.x, q.y - p.y) < 60) bad.add('มอนเกิดทับผู้เล่น'); if (!names.has(q.name) || !(q.level >= 1) || !q.kind || !q.role) bad.add('ข้อมูลมอนไม่ครบ ' + q.name); if (q.kind === 'elite' && !(q.mods && q.mods.length)) bad.add('อีลิทไม่มีม็อด'); if (m.secretMask[cell(m, q)]) bad.add('มอนเกิดในห้องลับ'); }
        for (const q of out.drops) { if (!S[cell(m, q)]) bad.add('ของตกในกำแพง'); if (!q.rolls || Object.keys(q.rolls).some(k => !items[k] || !(q.rolls[k] > 0)) || !(q.level >= 1) || !q.sin || q.difficulty === undefined) bad.add('รูปแบบของดรอป'); } for (const r of sp.runs) for (const q of r.things.concat(r.marks)) if (!isFinite(q.x) || !isFinite(q.y)) bad.add('ภาพไม่มีตำแหน่ง'); };
      const a = play(m, spot, 'win', check, s + d); n++; if (a.runs || a.t > 150) bad.add('ไม่จบ'); if (!a.end) { bad.add('ไม่บอกผลตอนจบ'); continue; } if (spot.state !== 'done') bad.add('จุดยังใช้ได้อีก'); if (a.end.win) wins++; t.push(type === 'event' ? a.done : a.t); top = Math.max(top, a.max); count += a.spawn.length;
      if (new Set(a.spawn.map(q => q.id)).size !== a.spawn.length || a.spawn.some(q => q.id < base)) bad.add('id มอนซ้ำ'); gear += a.drops.reduce((z, q) => z + Object.keys(q.rolls).reduce((y, k) => y + items[k] * q.rolls[k], 0), 0);
      const again = mk(), b = play(again[0], again[1], 'win', null, s + d); if (JSON.stringify([a.t, a.spawn.length, a.drops, a.ended]) !== JSON.stringify([b.t, b.spawn.length, b.drops, b.ended])) bad.add('เล่นซ้ำได้ผลต่างกัน');
      const lazy = mk(), c = play(lazy[0], lazy[1], 'idle'); if (c.runs) bad.add('ยืนเฉยแล้วไม่จบ'); idle.push(c.t); if (type === 'event' && c.end && c.end.win) bad.add('ยืนเฉยก็ชนะ');
      const quit = mk(), Q = new A.Spots(quit[0]); Q.start(quit[1], quit[1]); Q.tick(0.5, { x: quit[1].x, y: quit[1].y }); const z = Q.done(); if (Q.runs.length || quit[0].runs.length || SHAPE.some(k => !z[k])) bad.add('done() ไม่เก็บกวาด');
    }
    worth[kind] = gear / n; if (type !== 'chest' && type !== 'shrine' && wins < n * 0.9) bad.add(`ชนะได้แค่ ${wins}/${n}`); t.sort((a, b) => a - b); ok(`${def.name} (${kind})`, !bad.size, [...bad].join(', ') || `จบใน ${t[0].toFixed(0)}-${t[t.length - 1].toFixed(0)} วิ` + (type === 'event' ? ` ชนะ ${wins}/${n} มอน ${(count / n).toFixed(0)} พร้อมกันสูงสุด ${top}` : '') + ` ของ ${worth[kind].toFixed(2)} ชิ้น`);
  }
  { const pit = new A.MeteorPit({ seed: 4, tier: 30 }), m = pit.next(), spot = spotOf(m, 'event', 'duel'), a = play(m, spot, 'win'), R = new Set(m.roster.map(q => q.name)), c = play(m, Object.assign(spot, { kind: 'horde', state: undefined }), 'win'); ok('ในหลุมดาวตกเหตุการณ์ใช้มอนของชั้นนั้น เลเวล 99', a.spawn[0].name === m.elite.name && c.spawn.length > 50 && c.spawn.every(q => R.has(q.name) && q.level === 99)); }
  { const m = A.generate({ dungeon: 1, floor: 1, seed: 3 }), S = new A.Spots(m), L = m.spots.filter(q => q.type !== 'chest').slice(0, 4), p = { x: L[0].x, y: L[0].y }; for (const q of L) S.start(q, p); let n = 0, t = 0; while (S.runs.length && t < 200) { t += 0.1; n = Math.max(n, S.runs.length); S.tick(0.1, p); } ok('เล่นหลายจุดพร้อมกันได้ และเก็บมอนออกครบ', n >= L.length && !S.runs.length && m.monsters.length === S.keep, `${n} จุด`); }
  // --- ศาลเปลี่ยนวิธีเล่นจริง ---
  const world = kind => { const m = A.generate({ dungeon: 1, floor: 1, seed: 3 }), s = spotOf(m, 'shrine', kind), S = new A.Spots(m), p = { x: s.x, y: s.y, dead: [] }; return { m, s, S, p, a: S.start(s, p) }; }, mon = (x, y, id) => ({ id, name: 'สไลม์ฟางง่วงงุน', kind: 'normal', role: 'ฝูง', level: 5, x, y });
  { const w = world('blast'); let out = w.S.tick(0.1, Object.assign({}, w.p, { dead: [mon(w.p.x + 100, w.p.y, 900)] })), hits = out.hits.slice(); for (let i = 0; i < 10; i++) hits.push(...w.S.tick(0.1, w.p).hits); ok('ดอกไม้ไฟ: ตัวที่ตายระเบิดใส่พวกรอบตัวหลังหน่วงสั้นๆ', !out.hits.length && hits.length === 1 && hits[0].team === 'mob' && hits[0].x === w.p.x + 100 && hits[0].pct > 0); }
  { const w = world('dash'), b = w.a.buffs[0]; ok('สายลม: หลบแทบไม่มีคูลดาวน์และฟันตัวที่ผ่าน', b.set.dodgeCd < 0.3 && b.set.dodgeHit > 0); }
  { const w = world('pull'); let n = 0; for (let i = 0; i < 120; i++) n += w.S.tick(0.1, w.p).pull.length; ok('วังวน: ดูดศัตรูเข้าหาเป็นจังหวะ', n >= 3 && n <= 6, n + ' ครั้งใน 12 วิ'); }
  { const w = world('raise'); let n = 0; for (let i = 0; i < 30; i++) n += w.S.tick(0.1, Object.assign({}, w.p, { dead: [mon(w.p.x + 80, w.p.y, 900 + i)] })).allies.length; ok('ปลุกวิญญาณ: ศัตรูที่ตายลุกมาช่วย มีเพดาน', n === CONFIG.SHRINES.raise.max, n + ' ตัว'); }
  { const life = kills => { const w = world('frenzy'); let t = 0; while (w.S.runs.length && t < 300) { t += 0.1; w.S.tick(0.1, Object.assign({}, w.p, { dead: kills && Math.round(t * 10) % 5 === 0 ? [mon(w.p.x, w.p.y, 1000 + Math.round(t * 10))] : [] })); } return t; }, a = life(false), b = life(true); ok('หิวโหย: ฆ่าต่อเนื่องแล้วอยู่นานขึ้น แต่มีเพดาน', b > a * 2 && b < 200, `${a.toFixed(0)} → ${b.toFixed(0)} วิ`); }
  { const b = world('giant').a.buffs[0]; ok('ยักษ์: วงสกิลใหญ่ขึ้นแต่หลบไม่ได้', b.set.area > 1 && b.set.size > 1 && b.set.noDodge && b.set.move < 1); }
  { const w = world('pull'), again = w.S.start(w.s, w.p); ok('แตะศาลเดิมซ้ำไม่ได้ผล', !again.buffs.length && w.S.runs.length === 1); let last = 1; for (let i = 0; i < 500; i++) last = w.S.tick(0.1, w.p).buffs.length; ok('บัฟหมดเวลาแล้วหายไปเอง', last === 0); }
  // --- สมดุลของที่ได้ต่อรอบ (3 ชั้น + บอส)  มอน 1,500 ตัว อีลิท 6 มินิบอส 1 บอส 1 = ราว 11 ชิ้น ---
  { const mid = k => (CONFIG.SPOTS[k][0] + CONFIG.SPOTS[k][1]) / 2 * 3, W = CH.reduce((a, k) => a + CONFIG.CHESTS[k].weight, 0), chest = CH.reduce((a, k) => a + CONFIG.CHESTS[k].weight / W * worth[k], 0) * mid('chest'), event = EV.reduce((a, k) => a + worth[k], 0) / 8 * mid('event'), base = 1500 * items.normal + 6 * items.elite + 2, k = (chest + event) / base; ok('ของเพิ่มต่อรอบพอดี: ชนะทุกจุดไม่เกิน +65%', k <= 0.65 && k > 0.2, `หีบ +${chest.toFixed(1)} เหตุการณ์ +${event.toFixed(1)} ชิ้น จากเดิม ${base.toFixed(0)} (+${(k * 100).toFixed(0)}%) ถ้าชนะ 6 ใน 10 +${((chest + event * 0.6) / base * 100).toFixed(0)}%`); }
};
