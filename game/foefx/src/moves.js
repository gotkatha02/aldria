// moves.js — ท่าทั้ง 77 ของ monsters.json แต่ละท่าใช้วงแบบไหน มีอะไรตกลงมา โดนแล้วเป็นภาพอะไร ทิ้งอะไรไว้บนพื้น   ไม่แตะ DOM รันใน node ได้
// LOOK[key] = { omen, hit, style, el, leave, icon, mark }   ใช้ร่วมกันทั้งในเกมจริง (plug.js) และหน้าทดลอง (plan)
(function (root) {
  const A = root.AldriaFoeFx = root.AldriaFoeFx || {}, { cos, sin, PI, min, max, hypot, atan2 } = Math;
  const LOOK = {
    // สกิลทั่วไป
    split: { hit: 'split' }, slam: { hit: 'quake', icon: 'มึน' }, swoop: { hit: 'feathers', icon: 'เล็บ', mark: 1 }, curse: { hit: 'curse', icon: 'คำสาป', mark: 1 }, screech: { hit: 'mist', icon: 'ใบ้' },
    summon: { hit: 'portal', omen: 'portal' }, whirl: { hit: 'spin', icon: 'เล็บ' }, burrow: { hit: 'quake', el: 'ดิน', omen: 'burrow' }, spores: { hit: 'cloud', omen: 'glob', leave: ['spore', 4], icon: 'ช้าลง' },
    poison_pool: { hit: 'splat', omen: 'glob', leave: ['poison', 5], icon: 'พิษ' }, bomb: { hit: 'boom', icon: 'ระเบิด' }, shield: { hit: 'shieldburst', icon: 'โล่' }, charge: { hit: 'dash', icon: 'ผลัก' },
    wave: { hit: 'splash', icon: 'ช้าลง' }, hollow: { hit: 'dark', el: 'มืด', omen: 'stalk', mark: 1 }, thread: { hit: 'threads', icon: 'ดึง' }, jump: { hit: 'splash', omen: 'jump' }, heal: { hit: 'heal' },
    ink: { hit: 'inkspill', omen: 'ink', icon: 'ใบ้', mark: 1 }, fire_trail: { leave: ['fire', 4] }, fan: { hit: 'pop' }, meteor: { hit: 'star', omen: 'star' },
    // ท่าบอส 21 ท่า
    'หาวง่วง': { hit: 'gust', style: 'sleep', icon: 'หลับ' }, 'เหวี่ยงเก้าอี้โยก': { hit: 'chair', icon: 'มึน' }, 'ยิงลูกซองนอนอยู่': { hit: 'muzzle' },
    'พุ่งตะกละ': { hit: 'dash', icon: 'ผลัก' }, 'อาเจียนพิษ': { hit: 'splat', omen: 'glob', leave: ['poison', 8], el: 'พิษ', icon: 'พิษ' }, 'ทุบหน้าดิน': { hit: 'quake', icon: 'มึน' },
    'รัวปืนสองมือ': { hit: 'muzzle' }, 'ระเบิดไดนาไมต์': { hit: 'boom', omen: 'dynamite' }, 'กระโดดทับ': { hit: 'quake', omen: 'jump', el: 'ดิน' },
    'เพลงเสน่ห์': { hit: 'hearts', icon: 'หัวใจ', omen: 'song' }, 'คลื่นหมอก': { hit: 'mist', el: 'หมอก', icon: 'ช้าลง' }, 'ไฟจิ้งจอก': { hit: 'foxfire', omen: 'foxfire' },
    'ร้อยเส้นด้าย': { hit: 'portal', omen: 'puppet' }, 'ด้ายตรึง': { hit: 'threads', pin: 1, icon: 'ตรึง' }, 'ลอกสกิล': { hit: 'glass', icon: 'กระจก' },
    'พุ่งขวิดลาวา': { hit: 'dash', el: 'ไฟ', icon: 'ผลัก', leave: ['fire', 4] }, 'ลมหายใจลาวา': { hit: null }, 'กระทืบภูเขาไฟ': { hit: 'quake', el: 'ไฟ' },
    'ดาวที่ร่วงหล่น': { hit: 'starfall' }, 'ฟันแสงกากบาท': { hit: 'cross', icon: 'เล็บ' }, 'ดาวตก': { hit: 'star', omen: 'star' },
    // ม็อดและกลไก
    'mod:frozen': { hit: 'ice', el: 'น้ำแข็ง', omen: 'iceorb', icon: 'แช่แข็ง' }, 'mod:mortar': { hit: 'boom', omen: 'shell' }, 'mod:molten': { hit: 'geyser', el: 'ไฟ', omen: 'geyser' }, coinbomb: { hit: 'boom', style: 'gold', omen: 'coins' }, geyser: { hit: 'geyser', el: 'ไฟ', omen: 'geyser' },
    swing: { hit: 'claw' }, aim: { hit: null }, thrust: { hit: 'dash' },
  };
  const BOMB = { 'หุ่นสปริงระเบิด': 'confetti', 'ระฆังจิ๋วระเบิด': 'bell', 'นางพญามดทอง': 'gold' };
  const lookOf = (key, o) => { const L = LOOK[String(key).replace(/^boss:/, '')]; if (!L) return null; const r = Object.assign({}, L); if (r.hit === 'boom' && !r.style) r.style = BOMB[(o || {}).mon] || 'powder'; if (r.hit === 'splash' && o && o.el && o.el !== 'น้ำ') r.hit = 'quake'; return r; };

  // ---------- แปลคำในช่อง area ของข้อมูลเป็นรูป  ขนาดเท่ากับที่ตัวเกมใช้จริง
  const NUM = { 'วงเล็ก': 120, 'วงกลาง': 200, 'วงใหญ่': 300 };
  function area(text, o) {
    const a = String(text || ''), n = +((a.match(/(\d+)\s*(?:เส้น|วง|จุด|นัด)/) || [])[1] || 1); o = o || {};
    if (/ทั้งห้อง/.test(a)) return { shape: 'room', n: 1, bells: /ระฆัง/.test(a) }; if (/กากบาท/.test(a)) return { shape: 'cross', len: 420, wid: 90, n: 1 };
    if (/เส้นยาว/.test(a)) return { shape: 'line', len: o.boss ? 760 : 480, wid: o.boss ? 84 : 80, n: /3 เส้น/.test(a) ? 3 : 1, spread: 0.34 }; if (/กรวย/.test(a)) return { shape: 'cone', len: o.lethal ? 1500 : 460, half: o.lethal ? 1.05 : 0.75, n: 1 };
    if (/พัด|นัด/.test(a)) return { shape: 'fan', n, len: 760, wid: 36, spread: n > 6 ? 0.8 / 11 : n === 3 ? 0.26 : 0.2 }; if (/เป้าเดียว/.test(a)) return { shape: 'circle', r: 70, n: 1, mark: 1 };
    const w = Object.keys(NUM).find(k => a.includes(k)); if (w || /จุด|บ่อ/.test(a)) return { shape: 'circle', r: NUM[w] || 120, n: /ลาวาพุ่ง/.test(a) ? 1 : n, extra: /ลาวาพุ่ง/.test(a) ? 4 : 0 };
    return { shape: null, n: 0 };
  }

  // ---------- บทของท่าหนึ่งท่า สำหรับหน้าทดลอง เทสต์ และใครที่อยากเรียก fx.play()
  // c = { key, name, area, tele, el, mon, boss, lethal, x, y, r, h, tx, ty, seed, safe, pillars }  คืน [{ t, do, q }]
  function plan(c) {
    const E = [], key = String(c.key).replace(/^boss:/, ''), L = lookOf(key, c), ar = area(c.area, c), T = max(0.35, c.tele || 0), d = hypot(c.tx - c.x, c.ty - c.y) || 1, a = atan2(c.ty - c.y, c.tx - c.x), el = L.el || c.el, from = { x: c.x, y: c.y, z: c.h * 0.6 };
    const at = (t, what, q) => E.push({ t, do: what, q }), R = i => { const s = sin((c.seed || 1) * 91.7 + i * 37.3) * 9973; return s - Math.floor(s); };
    const near = (i, r) => { const b = i * 2.4 + 0.7 + R(i), q = r * (0.62 + 0.38 * R(i + 9)); return [c.tx + cos(b) * q, c.ty + sin(b) * q]; };
    const warn = (t, q, hit) => at(t, 'warn', Object.assign({ element: c.el, status: L.icon, lethal: !!c.lethal, omen: L.omen, from, er: c.r, move: key, mark: L.mark, boss: !!c.boss, hit: hit === undefined ? L.hit && { kind: L.hit, style: L.style, el, pin: L.pin } : hit, leave: L.leave && q.shape === 'circle' ? { kind: L.leave[0], dur: L.leave[1] } : null }, q));
    switch (key) {
      case 'split': at(0, 'hit', { kind: 'split', x: c.x, y: c.y, r: c.r, el }); break;
      case 'swoop': warn(0, { shape: 'circle', x: c.tx, y: c.ty, r: 70, dur: T, track: 1 }); break;
      case 'summon': for (let i = 0; i < 2; i++) { const b = i * PI + 0.6; at(0, 'warn', { shape: 'spot', x: c.x + cos(b) * (c.r + 74), y: c.y + sin(b) * (c.r + 74), r: 52, dur: T, omen: 'portal', move: key, hit: { kind: 'portal' }, harmless: 1 }); } break;
      case 'heal': at(0, 'warn', { shape: 'spot', x: c.x, y: c.y, r: 200, dur: T, omen: 'healring', move: key, hit: { kind: 'heal' }, harmless: 1 }); break;
      case 'whirl': warn(0, { shape: 'circle', x: c.x, y: c.y, r: 170, dur: T }); for (let i = 1; i < 6; i++) at(T + i * 0.5, 'hit', { kind: 'spin', x: c.x, y: c.y, r: 170, el: c.el }); break;
      case 'shield': warn(0, { shape: 'circle', x: c.x, y: c.y, r: 130, dur: T }); break;
      case 'bomb': warn(0, { shape: 'circle', x: c.x, y: c.y, r: 115, dur: T }); break;
      case 'slam': warn(0, { shape: 'circle', x: c.x, y: c.y, r: 120, dur: T }); break;
      case 'burrow': at(0.35, 'hazard', { kind: 'hole', x: c.x, y: c.y, r: c.r * 0.9 + 6, dur: T + 1 }); warn(0, { shape: 'circle', x: c.tx, y: c.ty, r: 110, dur: T }); at(T, 'hazard', { kind: 'hole', x: c.tx, y: c.ty, r: c.r * 0.9 + 6, dur: 1.4 }); break;
      case 'spores': case 'poison_pool': warn(0, { shape: 'circle', x: c.tx, y: c.ty, r: 160, dur: T }); break;
      case 'hollow': warn(0, { shape: 'circle', x: c.tx + cos(a) * 46, y: c.ty + sin(a) * 46, r: 70, dur: T }); break;
      case 'jump': warn(0, { shape: 'circle', x: c.tx, y: c.ty, r: 130, dur: T }); break;
      case 'charge': warn(0, { shape: 'line', x: c.x, y: c.y, angle: a, len: min(520, d + 80) + c.r * 0.5, wid: c.r * 2 + 30, dur: T }); break;
      case 'thread': warn(0, { shape: 'line', x: c.x, y: c.y, angle: a, len: d + 40, wid: 40, dur: T, n: ar.n > 1 ? 3 : 1, spread: 0.3 }); break;
      case 'wave': warn(0, { shape: 'line', x: c.x, y: c.y, angle: a, len: 640, wid: 72, dur: T }, null); at(T, 'shot', { x: c.x, y: c.y, z: 26, angle: a, v: 420, r: 34, kind: 'wave', el: c.el, life: 1.5, end: { kind: 'splash', r: 60, el: c.el } }); break;
      case 'fan': warn(0, { shape: 'fan', x: c.x, y: c.y, angle: a, n: 3, spread: 0.26, len: 640, wid: 36, r0: c.r, dur: T }, null); for (let i = -1; i <= 1; i++) at(T, 'shot', { x: c.x, y: c.y, z: 40, angle: a + i * 0.26, v: 420, r: 18, el: c.el, life: 1.5 }); break;
      case 'fire_trail': { const n = 8; for (let i = 0; i < n; i++) { const p = i / (n - 1), w = sin(p * PI) * 90; at(i * 0.42, 'hazard', { kind: 'fire', x: c.x + (c.tx - c.x) * p * 1.5 - sin(a) * w, y: c.y + (c.ty - c.y) * p * 1.5 + cos(a) * w, r: 60, dur: 4 }); } break; }
      case 'meteor': for (let i = 0; i < 3; i++) { const p = i ? near(i, 150) : [c.tx, c.ty]; warn(0, { shape: 'circle', x: p[0], y: p[1], r: 90, dur: T + i * 0.25 }); } break;
      case 'curse': case 'ink': warn(0, { shape: 'circle', x: c.tx, y: c.ty, r: 70, dur: T }); break;
      // บอส
      case 'หาวง่วง': warn(0, { shape: 'cone', x: c.x, y: c.y, angle: a, half: 0.75, len: 460, dur: T }); break;
      case 'ยิงลูกซองนอนอยู่': warn(0, { shape: 'fan', x: c.x, y: c.y, angle: a, n: 5, spread: 0.2, len: 760, wid: 34, r0: c.r, dur: T }); for (let i = -2; i <= 2; i++) at(T, 'shot', { x: c.x, y: c.y, z: 60, angle: a + i * 0.2, v: 520, r: 16, kind: 'bullet', life: 1.5 }); break;
      case 'รัวปืนสองมือ': warn(0, { shape: 'fan', x: c.x, y: c.y, angle: a, n: 5, spread: 0.2, len: 760, wid: 34, r0: c.r, dur: T }); for (let i = 0; i < 12; i++) { const b = a + sin(i) * 0.4; at(T + i * 0.24, 'shot', { x: c.x, y: c.y, z: 60, angle: b, v: 520, r: 16, kind: 'bullet', life: 1.5 }); at(T + i * 0.24, 'hit', { kind: 'muzzle', x: c.x + cos(b) * c.r, y: c.y + sin(b) * c.r, r: 30, angle: b, z: 60 }); } break;
      case 'เพลงเสน่ห์': warn(0, { shape: 'circle', x: c.x, y: c.y, r: c.r + 46, dur: T, omen: 'song' }, null); at(T, 'song', { x: c.x, y: c.y, r: c.r + 46, h: c.h, dur: 3, tx: c.tx, ty: c.ty }); break;
      case 'ร้อยเส้นด้าย': { const P = []; for (let i = 0; i < 5; i++) { const b = i / 5 * 2 * PI, x = c.tx + cos(b) * 230, y = c.ty + sin(b) * 230; P.push([x, y]); at(0, 'warn', { shape: 'spot', x, y, r: 46, dur: T, omen: 'portal', move: key, hit: { kind: 'portal' }, harmless: 1 }); } at(T, 'strings', { x: c.x, y: c.y, h: c.h, P, dur: 8 }); break; }
      case 'ลอกสกิล': { const S = c.copy || 'circle'; warn(0, S === 'line' ? { shape: 'line', x: c.x, y: c.y, angle: a, len: 720, wid: 90, dur: T } : S === 'cone' ? { shape: 'cone', x: c.x, y: c.y, angle: a, len: 420, half: 0.7, dur: T } : { shape: 'circle', x: c.tx, y: c.ty, r: 200, dur: T }); break; }
      case 'พุ่งขวิดลาวา': case 'พุ่งตะกละ': { const l = min(900, d + 260); warn(0, { shape: 'line', x: c.x, y: c.y, angle: a, len: l + c.r * 0.6, wid: min(190, c.r * 1.7), dur: T }); if (L.leave) for (let i = 0; i < Math.floor(l / 90); i++) at(T + 0.28, 'hazard', { kind: 'fire', x: c.x + cos(a) * (l - i * 90), y: c.y + sin(a) * (l - i * 90), r: 60, dur: 4 }); break; }
      case 'ลมหายใจลาวา': warn(0, { shape: 'cone', x: c.x, y: c.y, angle: a, half: 1.05, len: 1500, dur: T, lethal: true, breath: 1 }, null); at(0, 'safe', { list: c.safe || [], dur: T + 2 }); at(T, 'breath', { x: c.x, y: c.y, angle: a, half: 1.05, len: 1500, dur: 2 }); break;
      case 'กระทืบภูเขาไฟ': warn(0, { shape: 'circle', x: c.x, y: c.y, r: 190 + c.r * 0.6, dur: T }); for (let i = 0; i < 4; i++) { const p = near(i, 300); at(0, 'warn', { shape: 'circle', x: p[0], y: p[1], r: 95, dur: T + 0.5 + i * 0.2, omen: 'geyser', element: 'ไฟ', move: key, hit: { kind: 'geyser', el: 'ไฟ' } }); } break;
      case 'ทุบหน้าดิน': warn(0, { shape: 'circle', x: c.x, y: c.y, r: 190 + c.r * 0.6, dur: T }); break;
      case 'กระโดดทับ': warn(0, { shape: 'circle', x: c.tx, y: c.ty, r: 190, dur: T }); break;
      case 'ดาวที่ร่วงหล่น': warn(0, { shape: 'room', x: c.x, y: c.y, safe: c.safe || [], dur: T, lethal: true, bells: 1 }); at(0, 'safe', { list: (c.safe || []).map(s => Object.assign({ bell: 1 }, s)), dur: T }); break;
      case 'ฟันแสงกากบาท': warn(0, { shape: 'cross', x: c.tx, y: c.ty, angle: a, len: 420, wid: 90, dur: T }); break;
      default: {      // เส้นเดียวหรือสามเส้น และหลายวง
        if (ar.shape === 'line') warn(0, { shape: 'line', x: c.x, y: c.y, angle: a, len: 760, wid: 84, n: ar.n, spread: 0.34, dur: T });
        else if (ar.shape === 'circle') for (let i = 0; i < ar.n; i++) { const p = i ? near(i, 280) : [c.tx, c.ty]; warn(0, { shape: 'circle', x: p[0], y: p[1], r: /บ่อ/.test(c.area) ? 120 : min(/เล็ก/.test(c.area) ? 100 : 190, 130), dur: T + i * 0.12 }); }
      }
    }
    return E.sort((p, q) => p.t - q.t);
  }
  // สิ่งที่ม็อดทำกับพื้นและอากาศ  c เหมือน plan()   ขนาดและจังหวะตามตัวเกม
  function modPlan(key, c) {
    const E = [], at = (t, what, q) => E.push({ t, do: what, q }), from = { x: c.x, y: c.y, z: c.h }, R = i => { const s = sin((c.seed || 1) * 51.3 + i * 77.1) * 7919; return s - Math.floor(s); };
    const L = LOOK['mod:' + key], warn = (t, x, y, r, dur) => at(t, 'warn', { shape: 'circle', x, y, r, dur, omen: L.omen, element: L.el || c.el, status: L.icon, from, move: 'mod:' + key, hit: { kind: L.hit, el: L.el, style: L.style } });
    if (key === 'molten') { for (let i = 0; i < 7; i++) at(0, 'hazard', { kind: 'fire', x: c.x - 60 - i * 52, y: c.y + 40 * sin(i * 0.8), r: 50, dur: 3 + 0.1 * (7 - i) }); warn(1.2, c.x, c.y, 150, 1.5); }
    else if (key === 'frozen') for (let i = 0; i < 3; i++) warn(0.1, c.tx + (i - 1) * 150 * (0.6 + 0.4 * R(i)), c.ty + (R(i + 3) - 0.5) * 240, 75, 1.5);
    else if (key === 'mortar') for (let i = 0; i < 2; i++) warn(i * 1.5, c.tx + i * 90, c.ty - i * 60, 80, 1);
    else if (key === 'shock') for (const t of [0.2, 1.3]) for (let i = 0; i < 3; i++) at(t, 'shot', { x: c.x, y: c.y, z: 30, angle: R(i + t * 10) * 2 * PI, v: 300, r: 12, kind: 'spark', el: 'สายฟ้า', life: 1.2 });
    else if (key === 'summoner') for (let i = 0; i < 3; i++) { const b = i / 3 * 2 * PI + 0.5; at(0.2, 'warn', { shape: 'spot', x: c.x + cos(b) * 130, y: c.y + sin(b) * 130, r: 50, dur: 0.6, omen: 'portal', hit: { kind: 'portal' }, harmless: 1 }); }
    else if (key === 'waller') at(0.2, 'hazard', { kind: 'cage', x: c.tx, y: c.ty, r: 150, dur: 4 });
    else if (key === 'regen') at(0.4, 'hit', { kind: 'heal', x: c.x, y: c.y, r: 90 });
    else if (key === 'กินพวก') { at(0.4, 'warn', { shape: 'spot', x: c.x + 120, y: c.y + 50, r: 40, dur: 1, omen: 'bite', harmless: 1, hit: { kind: 'splat', el: 'เลือดหมู', r: 40 } }); }
    return E;
  }
  // ท่าทั้งหมดในข้อมูล: [{ no, mon, kind, role, element, key, name, area, tele, lethal, boss }]
  function all(M) {
    const S = {}, L = []; for (const k in M.skills) S[M.skills[k].key || k] = M.skills[k];
    for (const m of M.monsters) for (const s0 of m.skills || []) { const s = typeof s0 === 'string' ? S[s0] : Object.assign({}, S[s0.key], s0); L.push({ no: m.dungeon, mon: m.name, kind: m.kind, role: m.role, el: m.element, key: s.key, name: s.name, area: s.area, tele: s.tele, lethal: !!s.lethal, boss: m.kind === 'boss' }); }
    return L;
  }
  Object.assign(A, { LOOK, lookOf, area, plan, modPlan, movesOf: all });
  if (typeof module !== 'undefined' && module.exports) module.exports = A;
})(typeof self !== 'undefined' ? self : globalThis);
