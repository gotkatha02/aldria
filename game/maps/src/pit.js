// pit.js — หลุมดาวตก: ต่อชั้นไปเรื่อยๆ จนแถบฆ่าเต็ม แล้วเปิดห้องบอส ไม่แตะ DOM
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const C = node ? require('./config.js') : root.AldriaMaps, G = node ? require('./grid.js') : root.AldriaMaps, M = node ? require('./gen.js') : root.AldriaMaps, DATA = node ? require('./data.js').DATA : root.AldriaMaps.DATA;
  const P = C.CONFIG.PIT;
  class MeteorPit {
    constructor(o) { o = o || {}; this.seed = o.seed === undefined ? 1 : o.seed; this.tier = Math.max(1, Math.min(150, o.tier || 1)); this.mods = o.mods; this.goal = P.KILL_GOAL; this.time = P.TIME; this.points = 0; this.floorNo = 0; }
    // ธีมของชั้นที่ n (ไม่ซ้ำกับชั้นก่อน) คำนวณจาก seed ล้วน จึงถามชั้นไหนก่อนก็ได้
    theme(n) { let prev = 0; for (let i = 1; i <= n; i++) { const r = G.mulberry32(G.hash('pit-theme', this.seed, this.tier, i)); let d = 1 + Math.floor(r() * (i === 1 ? 7 : 6)); if (i > 1 && d >= prev) d++; prev = d; } return prev; }
    floor(n) {
      const rng = G.mulberry32(G.hash('pit', this.seed, this.tier, n)), pool = []; DATA.dungeons.forEach(d => d.normals.forEach(m => pool.push(m))); const roster = []; for (let i = 0; i < P.KINDS; i++) roster.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
      if (!roster.some(m => m.pack[1] >= 5)) roster[0] = pool.filter(m => m.pack[1] >= 5)[Math.floor(rng() * pool.filter(m => m.pack[1] >= 5).length)];   // ต้องมีมอนฝูงอย่างน้อยหนึ่งแบบ
      const el = () => DATA.dungeons[Math.floor(rng() * 7)].elite; const m = M.generate({ dungeon: this.theme(n), floor: n, layoutFloor: 1 + (n - 1) % 3, seed: 'pit:' + this.seed + ':' + this.tier, mods: this.mods, level: 99, pit: true, roster, elite: el, elites: P.ELITES, miniboss: null, exitTo: n + 1 }); m.pit = { tier: this.tier, floor: n }; return m;
    }
    next() { return this.floor(++this.floorNo); }
    // เรียกทุกครั้งที่มอนตาย คืน true ครั้งเดียวตอนแถบเต็ม
    kill(mon) { const was = this.full; this.points = Math.min(this.goal, this.points + (P.POINTS[mon.kind] || 0)); return !was && this.full; }
    get full() { return this.points >= this.goal; }
    get progress() { return this.points / this.goal; }
    // ห้องบอส: ยังไม่มีบอสผู้เฝ้าหลุมในเอกสาร จึงสุ่มบอสกับลานจาก 7 ดัน
    bossRoom() { if (!this.full) return null; const d = 1 + Math.floor(G.mulberry32(G.hash('pit-boss', this.seed, this.tier))() * 7), m = M.generate({ dungeon: d, floor: 'boss', seed: 'pit:' + this.seed + ':' + this.tier, level: 99 }); m.pit = { tier: this.tier, floor: 'boss' }; return m; }
  }
  const api = { MeteorPit }; if (node) module.exports = api; else root.AldriaMaps = Object.assign(root.AldriaMaps || {}, api);
})(typeof self !== 'undefined' ? self : this);
