// town.js — เมืองหลัก ผังตายตัว ไม่แตะ DOM   เรียกผ่าน generate({ dungeon: 'town', cleared: 0-7 })
// เมืองสร้างรอบหลุมที่ดาวตก: หลุมอยู่กลางลาน ประตูดัน 7 บานเรียงโค้งด้านบน ร้านและคนอยู่ซ้าย ขวา ล่าง
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const C = node ? require('./config.js') : root.AldriaMaps, G = node ? require('./grid.js') : root.AldriaMaps, DATA = node ? require('./data.js').DATA : root.AldriaMaps.DATA;
  const { CONFIG, T, isWalk, toWorld, K } = C, TOWN = CONFIG.TOWN, c = TOWN.SIZE >> 1;

  // ตำแหน่ง u, v เป็นช่องนับจาก c   at = จุดที่ผู้เล่นยืนแล้วเปิดหน้านั้นได้, npc = ที่ยืนของคน
  const PLACES = [
    { type: 'smithy', name: 'โรงตีเหล็ก', at: [0.9, 15], npc: [-0.1, 14.2], who: 'โกโร ช่างตีเหล็ก', hello: 'วางบนทั่งเลย เดี๋ยวลุงตีให้คมกว่าเดิม' },
    { type: 'stash', name: 'คลังเก็บของ', at: [10.9, 15.6], npc: [10, 14.6], who: 'เพนนี คนเฝ้าคลัง', hello: 'ฝากไว้ที่นี่ปลอดภัยกว่าสะพายไปเอง' },
    { type: 'gems', name: 'ร้านเจมและรูน', at: [-1.8, 6.6], npc: [-2.5, 5.9], who: 'มิโอะ ช่างเจียระไน', hello: 'เจมเม็ดนี้ร้องเบาๆ อยากลองฟังไหม' },
    { type: 'tree', name: 'โบสถ์กระจกสี', at: [15, 0.9], npc: [14.2, -0.1], who: 'ซิสเตอร์ลูเมน', hello: 'แสงผ่านกระจกแต่ละชิ้น คือทางที่คุณเลือกเดิน' },
    { type: 'shop', name: 'เกวียนพ่อค้า', at: [6.6, -1.8], npc: [5.9, -2.5], who: 'แจ็ค ล้อเกวียน', hello: 'ผลึกหรือตราบอสก็รับ ของแลกอยู่ในเกวียน' },
    { type: 'training', name: 'ลานซ้อม', at: [11, 8.6], npc: [11.6, 7.4], who: 'ครูฝึกบาสตง', hello: 'หุ่นพวกนี้ไม่เจ็บ ตีให้เต็มแรงได้เลย' },
  ];
  // [ชนิด, u, v, ขนาด]
  const BUILDINGS = [['crater', -2, -2, 5], ['smithy', -7, 12, 6], ['chapel', 12, -7, 6], ['stash', 4, 13, 5], ['gemstall', -6, 5, 3], ['wagon', 5, -6, 3]];
  const DUMMIES = [[16.5, 8.5, true], [14, 6.2], [14.6, 11], [17.8, 5.8], [18.2, 11.2], [13.2, 9.4]];      // ตัวแรกคือหุ่นเป้าเดียว ที่เหลือเป็นฝูง
  const DECOR = [['banner', 7.5, 3.5], ['banner', 3.5, 7.5], ['bench', 8.2, -0.5], ['bench', -0.5, 8.2], ['flowers', 9.5, 3.2], ['flowers', 3.2, 9.5], ['flowers', -7.5, 1.5], ['flowers', 1.5, -7.5], ['barrels', -0.4, 17.4], ['barrels', 10.4, 18.2], ['anvil', 0.2, 12.7], ['crates', 10.2, 13.1], ['crates', 8.6, -4.4], ['flowers', 12.7, 0.2], ['flowers', 17.4, -0.4]];

  // cleared = จำนวนบอสดันที่ปราบแล้ว (กติกาเดียวกับเกมต้นแบบ: ดันถัดไปเปิด หลุมดาวตกเปิดเมื่อครบ 7)
  function town(o, props) {
    const w = TOWN.SIZE, x = new G.Ctx(w, w, G.mulberry32(1), T.THICK), cleared = Math.max(0, Math.min(7, Math.floor(+o.cleared) || 0)), F = T.FLOOR;
    x.disc(c, c, 14.6, F, 0); x.disc(c - 2.5, c + 13.5, 7.5, F, 0); x.disc(c + 13.5, c - 2.5, 7.5, F, 0); x.disc(c + 9, c + 9, 11.6, F, 0);
    x.rect(c + 12, c + 5, c + 18, c + 11, F, 3);                                                                      // ลานซ้อม ล้อมรั้ว 3 ด้าน
    for (let i = 13; i <= 19; i++) { x.set(c + i, c + 4, T.FENCE, 0); if (i > 13) x.set(c + i, c + 12, T.FENCE, 0); } for (let i = 4; i <= 12; i++) x.set(c + 19, c + i, T.FENCE, 0);
    const pave = (a, b, d, e, k, r) => x.line(a, b, d, e, r, 0, 0, (u, v) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const q = (v + j) * w + u + i; if (x.t[q] === F && x.kind[q] === 0) x.kind[q] = k; } });
    const world = (u, v) => { const q = toWorld(u, v); return { u, v, x: q.x, y: q.y }; }, spots = [], add = s => { s.id = spots.length; spots.push(s); return s; };
    // ประตู 7 บาน เรียงโค้งจากซ้ายไปขวาด้านบนของจอ ห่างกันพอไม่ให้ป้ายทับกัน
    for (let i = 0; i < 7; i++) {
      const D = DATA.dungeons[i], dx = (i - 3) * TOWN.GATE_GAP, dy = -TOWN.GATE_R * Math.sqrt(1 - dx * dx / 1e6), u = Math.floor(c + 0.5 + (dx + dy) / (2 * K)), v = Math.floor(c + 0.5 + (dy - dx) / (2 * K));
      add(Object.assign({ type: 'dungeon', dungeon: D.no, name: D.name, sin: D.sin, color: CONFIG.SIN_COLOR[D.sin], lv: D.lv, r: TOWN.GATE_REACH, locked: D.no > cleared + 1, cleared: D.no <= cleared }, world(u + 0.5, v + 0.5))); x.disc(u, v, 3.4, F, 0); pave(c, c, u, v, 1, 1);
    }
    add(Object.assign({ type: 'pit', name: 'หลุมดาวตก', color: '#b56ae0', r: TOWN.PIT_REACH, locked: cleared < 7 }, world(c + 3.8, c + 3.8)));      // ยืนหน้าปากหลุม
    const npcs = PLACES.map((p, i) => { const s = add(Object.assign({ type: p.type, name: p.name, r: TOWN.REACH }, world(c + p.at[0], c + p.at[1]))); pave(c, c, Math.floor(s.u), Math.floor(s.v), 1, 1); return Object.assign({ id: i, name: p.who, role: p.type, hello: p.hello, spot: s.id }, world(c + p.npc[0], c + p.npc[1])); });
    x.disc(c, c, 7.4, F, 2); for (const [type, u, v, s] of BUILDINGS) { const b = x.object(type, c + u, c + v, s); if (type === 'crater') b.n = cleared; }
    // ซอกแคบที่ถูกตัดออกเป็นพุ่มเตี้ย ไม่ใช่ต้นไม้สูง และแนวป่าด้านหน้า (ล่างจอ) เป็นพุ่มเตี้ย ร้านจะได้ไม่ถูกบัง
    const was = x.t.slice(); x.settle(); const bush = []; for (let q = 0; q < x.n; q++) if (isWalk(was[q]) && !isWalk(x.t[q])) { x.t[q] = T.PILLAR; if ((q % w + (q / w | 0)) % 2 === 0) bush.push(['bush', q % w - c + 0.5, (q / w | 0) - c + 0.5]); }
    for (let v = 1; v < w - 1; v++) for (let u = 1; u < w - 1; u++) { const q = v * w + u; if (x.t[q] !== T.THICK) continue; for (let j = 0; j <= 5 && x.t[q] === T.THICK; j++) for (let i = 0; i <= 5; i++) if (i + j && u >= i && v >= j && (isWalk(x.t[q - j * w - i]) || x.t[q - j * w - i] === T.BUILDING)) { x.t[q] = T.WALL; break; } }
    const start = (c + 6) * w + c + 6, walk = new Uint8Array(x.n); let walkable = 0; for (let q = 0; q < x.n; q++) if (isWalk(x.t[q])) { walk[q] = 1; walkable++; }
    const dist = x.bfs(walk, [start]), map = { version: 1, seed: 'town', dungeon: 'town', name: TOWN.NAME, floor: 'town', safe: true, difficulty: 0, mods: {}, level: 1, w, h: w, tile: CONFIG.TILE, indoor: false, kinds: ['หญ้า', 'ทางหิน', 'ลานหิน', 'ลานทราย'],
      cells: x.t, kind: x.kind, rooms: [{ id: 0, kind: 'plaza', u: c + 6, v: c + 6, r: 7 }], objects: x.objects, lines: [], spawn: world(c + 6.5, c + 6.5), spawnCell: start, exitCell: start, exits: [], groups: [], monsters: [], spots, npcs,
      dummies: DUMMIES.map(([u, v, big]) => Object.assign({ big: !!big }, world(c + u, c + v))), secrets: [], mechanics: { type: 'none' }, walkable, walk, walkNoSecret: walk, secretMask: new Uint8Array(x.n), dist, maxDist: dist.reduce((a, b) => Math.max(a, b), 0), nodes: [], look: [], runs: [], tries: 1 };
    map.props = props({}, map, map.npcs.concat(map.dummies)).concat(DECOR.concat(bush).map(([k, u, v], n) => Object.assign({ k, n }, world(c + u, c + v)))); return map;
  }
  const api = { town }; if (node) module.exports = api; else root.AldriaMaps = Object.assign(root.AldriaMaps || {}, api);
})(typeof self !== 'undefined' ? self : this);
