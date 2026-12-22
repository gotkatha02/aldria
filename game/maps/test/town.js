// เทสต์เมือง: ผังตายตัว ทุกจุดเดินถึงและมี type ครบ
const A = require('../src'), { CONFIG, DATA } = A, walk = t => t >= 1 && t <= 3;
module.exports = function (ok, tools) {
  console.log('เมือง'); const { flood, cell, wide5, inWall, digest } = tools, m = A.generate({ dungeon: 'town', cleared: 3 }), S = flood(m), by = t => m.spots.filter(s => s.type === t);
  ok('ผังตายตัว seed ไหนก็เหมือนกัน', digest(m) === digest(A.generate({ dungeon: 'town', cleared: 3, seed: 'อื่น' })));
  ok('ปลอดภัย: ไม่มีมอน ไม่มีทางออกอื่น', !m.monsters.length && !m.groups.length && !m.exits.length && m.safe === true);
  const pages = ['smithy', 'stash', 'gems', 'tree', 'shop', 'training', 'pit']; ok('มีครบทุกหน้า อย่างละจุด', pages.every(t => by(t).length === 1) && by('dungeon').length === 7, m.spots.map(s => s.type).join(' '));
  ok('ประตู 7 บาน สีไม่ซ้ำ ชื่อตรงกับดัน', new Set(by('dungeon').map(s => s.color)).size === 7 && by('dungeon').every((s, i) => s.dungeon === i + 1 && s.name === DATA.dungeons[i].name && s.sin === DATA.dungeons[i].sin));
  const open = c => A.generate({ dungeon: 'town', cleared: c }).spots.filter(s => !s.locked && (s.type === 'dungeon' || s.type === 'pit')).map(s => s.dungeon || 'pit').join('');
  ok('ปลดประตูตามบอสที่ปราบแล้ว หลุมเปิดหลังครบ 7', open(0) === '1' && open(3) === '1234' && open(6) === '1234567' && open(7) === '1234567pit', [0, 3, 6, 7].map(open).join(' / '));
  ok('ไม่ส่ง cleared มา = เปิดแค่ดัน 1', A.generate({ dungeon: 'town' }).spots.filter(s => s.type === 'dungeon' && !s.locked).length === 1);
  ok('ทุกจุดและทุกคนเดินถึง ไม่จมกำแพง', m.spots.every(s => S[cell(m, s)]) && m.npcs.every(n => S[cell(m, n)] && !inWall(m, n, CONFIG.PLAYER_RADIUS)) && m.dummies.every(d => S[cell(m, d)]));
  ok('คนในเมือง 5-6 คน มีชื่อ คำทัก และจุดของตัวเอง', m.npcs.length >= 5 && m.npcs.length <= 6 && m.npcs.every(n => n.name && n.hello && m.spots[n.spot]) && new Set(m.npcs.map(n => n.spot)).size === m.npcs.length);
  let far = 0, bad = ''; for (const s of m.spots) { const P = A.findPath(m, m.spawn.x, m.spawn.y, s.x, s.y); let x = m.spawn.x, y = m.spawn.y, L = 0; for (const p of P) { L += Math.hypot(p.x - x, p.y - y); x = p.x; y = p.y; } if (Math.hypot(s.x - x, s.y - y) > s.r) bad += ' ' + s.type; far = Math.max(far, L / CONFIG.PLAYER_SPEED); }
  ok('เดินจากจุดเกิดถึงทุกจุดไม่เกิน 7 วิ', !bad && far <= 7, bad || `ไกลสุด ${far.toFixed(1)} วิ`);
  ok('ยืนที่จุดไหน spotAt บอกจุดนั้น ยืนที่จุดเกิดไม่ได้อะไร', m.spots.every(s => A.spotAt(m, s.x, s.y) === s) && !A.spotAt(m, m.spawn.x, m.spawn.y));
  ok('ทางกว้าง 5 ช่องและต่อถึงกันหมด', wide5(m) && !m.cells.some((t, c) => walk(t) && !S[c])); ok('หมอกเปิดหมดตั้งแต่แรก', new A.Fog(m).seen.every(v => v === 1));
};
