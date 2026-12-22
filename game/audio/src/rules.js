// rules.js — กติกาผสมเสียง: เสียงไหนได้เล่น ดังแค่ไหน และตอนนี้กำลังสู้หนักแค่ไหน ไม่แตะ DOM (รับเวลามาจากข้างนอก)
(function (root) {
  const K = root.AldriaAudioKit = root.AldriaAudioKit || {}, S = K.sfx || require('./sfx.js'), G = K.songs || require('./songs.js'), D = K.dsp || require('./dsp.js'), { clamp } = D;

  // ค่ากลางของแต่ละกลุ่ม: lv ความดัง dB, gap ห่างกันอย่างน้อยกี่วิ (เสียงเดียวกัน), max ดังพร้อมกันกี่เสียง, pr ความสำคัญ (ตัวสำคัญแย่งที่ตัวไม่สำคัญได้), room งบความดังของทั้งกลุ่ม, rev ก้อง, heat ทำให้เพลงเข้มขึ้นเท่าไร
  const GROUP = {
    swing: { lv: -21, gap: .05, max: 4, pr: 1, room: 1.3, rev: .05, heat: .012 }, cast: { lv: -18.5, gap: .08, max: 5, pr: 2, room: 1.6, rev: .16, heat: .02 },
    hit: { lv: -17, gap: 0, max: 10, pr: 2, room: 1.9, rev: .08, heat: .05 }, foe: { lv: -18, gap: .015, max: 6, pr: 2, room: 1.7, rev: .12, heat: .04 },
    player: { lv: -13.5, gap: .08, max: 4, pr: 4, room: 2, rev: .08, heat: .06 }, drop: { lv: -18, gap: .06, max: 5, pr: 3, room: 1.8, rev: .18, heat: 0 }, warn: { lv: -18, gap: .1, max: 4, pr: 4, room: 1.6, rev: .06, heat: .06 },
    boss: { lv: -12, gap: .4, max: 2, pr: 5, room: 2, rev: .26, heat: .5, n: 1, duck: [-7, 1.6] }, mech: { lv: -14, gap: .3, max: 2, pr: 5, room: 2, rev: .22, heat: .15, n: 1, duck: [-4, 1] }, big: { lv: -10.5, gap: .25, max: 3, pr: 6, room: 2.4, rev: .24, heat: .1 },
    ui: { lv: -23, gap: .03, max: 4, pr: 5, room: 1.8, rev: 0, heat: 0, n: 1 }, world: { lv: -15, gap: .2, max: 3, pr: 3, room: 2, rev: .28, heat: 0, n: 1 },
  };
  Object.assign(GROUP, S.GROUPS);                               // กลุ่มเสียงที่ใบอื่นเพิ่มเข้ามา (game/audio/world)
  const VOICES = 26;                                            // เพดานเสียงเอฟเฟกต์พร้อมกันทั้งเกม
  const sound = name => { const k = S.ALIAS[name] || name, d = S.SFX[k]; return d ? Object.assign({ name: k, n: 1, key: 0 }, GROUP[d.g], d) : null; };
  const TABLE = Object.fromEntries(Object.keys(S.SFX).map(k => [k, sound(k)]));

  // ประตูคัดเสียง: ทุกกลุ่มมี "งบความดัง" ที่คืนเองใน ~0.13 วิ ตีโดนพร้อมกัน 40 ตัวจึงฟังเป็นก้อนใหญ่ขึ้นนิดเดียว ไม่ใช่ดังขึ้น 40 เท่า
  // และถ้ารัวต่อเนื่องหลายวินาที ความล้าของหู (tire) จะค่อยๆ หรี่ลงอีกราว 5 dB
  class Gate {
    constructor(rand = Math.random) { this.rand = rand; this.last = {}; this.pool = {}; this.voices = []; this.id = 0; this.stat = { ask: 0, play: 0 }; }
    energy(k, now, tau = .13) { const p = this.pool[k]; return p ? p.e * Math.exp(-(now - p.t) / tau) : 0; }
    spend(k, now, e, tau) { this.pool[k] = { e: this.energy(k, now, tau) + e, t: now }; }
    // คืน null = ไม่ต้องเล่น หรือ { id, name, variant, gain, rate, delay, stop: [id ที่ต้องหยุด] }
    ask(name, now, vol = 1, len = .4) {
      const d = TABLE[S.ALIAS[name] || name]; if (!d || !(vol > 0)) return null; this.stat.ask++; const L = this.last[d.name] || (this.last[d.name] = { t: -9, v: -1 }); if (now - L.t < d.gap) return null;
      const busy = this.energy(d.g, now), room = Math.min(d.room - busy, 1.25 - this.energy(d.name, now) * .8); if (room <= .06) return null; const fit = Math.min(1, Math.sqrt(room) / vol); if (fit < .22) return null;
      this.voices = this.voices.filter(v => v.end > now); const stop = [], cut = v => { stop.push(v.id); this.voices = this.voices.filter(x => x !== v); }, old = l => l.reduce((a, b) => b.pr < a.pr || b.pr === a.pr && b.t < a.t ? b : a);
      const same = this.voices.filter(v => v.g === d.g); if (same.length >= d.max) { const v = same.reduce((a, b) => b.t < a.t ? b : a); if (now - v.t < .06) return null; cut(v); } if (this.voices.length >= VOICES) { const v = old(this.voices); if (v.pr > d.pr) return null; cut(v); }
      const tire = d.pr < 4 ? 1 / Math.sqrt(1 + Math.max(0, this.energy('~' + d.g, now, 2) - 4) / 12) : 1, a = fit * vol; this.spend(d.g, now, a * a, .13); this.spend(d.name, now, a * a, .13); this.spend('~' + d.g, now, a * a, 2);
      let variant = Math.floor(this.rand() * d.n); if (d.n > 1 && variant === L.v) variant = (variant + 1) % d.n; L.t = now; L.v = variant; this.stat.play++;
      const id = ++this.id, delay = busy > .5 && d.g === 'hit' ? this.rand() * .035 : 0; this.voices.push({ id, g: d.g, pr: d.pr, t: now, end: now + len + delay });
      return { id, name: d.name, variant, gain: a * tire, rate: d.key || d.dur || d.g === 'big' || d.g === 'ui' ? 1 : 1 + (this.rand() * 2 - 1) * (d.g === 'boss' || d.g === 'mech' ? .02 : .06), delay, stop };
    }
  }

  // ความร้อนของการต่อสู้ 0-1 นับจากเสียงที่เกมเรียก ใช้แทนเมื่อเกมไม่ได้ส่ง intensity มา: ตีราว 3 ครั้งต่อวิ = เกือบเต็ม, หยุดตี ~10 วิ = กลับมาสงบ
  class Heat {
    constructor() { this.h = 0; this.t = 0; this.hit = -99; }
    at(now) { const dt = Math.max(0, now - this.t), idle = clamp(now - this.hit - 2.5, 0, dt); this.h *= Math.exp(-(dt - idle) / 7 - idle / 3); this.t = now; return Math.min(1, this.h); }
    add(name, now, vol = 1) { const d = TABLE[S.ALIAS[name] || name]; if (!d || !d.heat) return; this.at(now); this.h = Math.min(1.25, this.h + d.heat * Math.min(1, vol)); this.hit = now; }
  }
  const FLOOR = { town: .4, boss1: .45, boss2: .45 }, intensityOf = (song, heat) => { const g = G.SONGS[song] || {}, f = FLOOR[song] != null ? FLOOR[song] : g.floor != null ? g.floor : .08; return song === 'town' || g.calm ? f : f + (1 - f) * heat; };

  // ชื่อในข้อมูลเกม -> ชื่อเสียง
  const WEAPON = { one: ['ดาบ', 'ขวาน', 'กระบอง', 'หอก', 'ประชิดมือเดียว'], two: ['ดาบใหญ่', 'ขวานยักษ์', 'ค้อนยักษ์', 'หอกยาว', 'เคียวใหญ่', 'ไม้พลอง', 'ประชิดสองมือ'], dual: ['ดาบคู่', 'มีดคู่', 'เคียวคู่', 'สนับมือ', 'กรงเล็บ', 'คาทาร์', 'ถือคู่'], shot: ['ธนู', 'หน้าไม้', 'ดาวยักษ์', 'ยิง/ขว้าง'], gun: ['ปืนพกคู่', 'ลูกซอง'], cast: ['คทา', 'ออร์บ', 'คัมภีร์', 'ตะเกียง', 'กระดิ่งวิญญาณ', 'เครื่องดนตรี', 'คบเพลิง', 'ร่าย'], line: ['แส้', 'ด้ายเหล็ก', 'ไม้เชิดหุ่น', 'เส้น'] };
  const WMAP = Object.fromEntries(Object.entries(WEAPON).flatMap(([k, l]) => l.map(t => [t, k]))), ELEM = { กายภาพ: 'steel', ไม่มีธาตุ: 'steel', น้ำ: 'ice', ศักดิ์สิทธิ์: 'light', วิญญาณ: 'dark', ความมืด: 'dark' }; S.EL.forEach(([k, th]) => { ELEM[th] = k; });
  const weapon = t => WMAP[t] || 'one', element = e => typeof e === 'number' ? (S.EL[e] || S.EL[6])[0] : ELEM[String(e || '').split('/')[0]] || 'steel';
  const swingOf = t => 'atk_' + weapon(t), hitOf = (t, e) => e == null || e === 'กายภาพ' || e === '-' || e === 6 ? 'hit_' + (weapon(t) === 'gun' ? 'shot' : weapon(t)) : 'hit_' + element(e);
  const RARITY = ['drop_common', 'drop_rare', 'drop_epic', 'drop_legend', 'drop_set'], RNAME = ['ธรรมดา', 'หายาก', 'อีพิค', 'ตำนาน', 'ชิ้นส่วนเซ็ตบอส'], dropOf = r => RARITY[typeof r === 'number' ? r : RNAME.indexOf(r)] || RARITY[0], bossSong = d => G.BOSS_SONG[d] || 'boss2';

  const X = { GROUP, TABLE, VOICES, WEAPON, sound, Gate, Heat, intensityOf, weapon, element, swingOf, hitOf, dropOf, bossSong };
  K.rules = X; if (typeof module !== 'undefined' && module.exports) module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
