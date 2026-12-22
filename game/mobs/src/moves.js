// moves.js — ท่าทางของมอนเป็นตัวเลขล้วน ไม่แตะ DOM
// ท่าโจมตี 1 ท่ามี 2 โพสหลัก: w = ง้างสุด, h = ตอนโดน  ระบบเติมช่วงระหว่างให้
//   พัก -> w ช้าๆ ตลอดเวลาเตือน -> สะบัดไป h ใน 0.12 วิสุดท้าย (โดนพอดีตอนหมดเวลาเตือน) -> กลับท่าพัก
// ช่องของโพส: hF hB = มือหน้า/หลังเทียบกับไหล่ [ไปข้างหน้า, ลงล่าง], wr = มุมอาวุธ (0 ชี้ขึ้น, + ไปข้างหน้า), lean head = เอียงตัว/หัว,
//   mouth eye angry = หน้า, step = จังหวะก้าว, flap = ปีก, open = กางตัว (กลีบ เกราะ)  และช่องที่ใช้ตอนวาดสด: dx z sx sy rot alpha sink shake
(function (root) {
  const A = root.AldriaMobs = root.AldriaMobs || {};
  const REST = { hF: [7, 19], hB: [-6, 19], wr: 0.25, lean: 0, head: 0, mouth: 0, eye: 1, angry: 0, step: 0, stride: 0, flap: 0, open: 0,
    dx: 0, z: 0, sx: 1, sy: 1, rot: 0, alpha: 1, sink: 0, shake: 0, phase: 1, hp: 1 };
  const S = {
    // --- โจมตีปกติ
    melee: { w: { hF: [-13, -20], wr: -1.3, lean: -0.16, hB: [12, 4], sy: 1.04, sx: 0.97 }, h: { hF: [25, 5], wr: 2, lean: 0.24, hB: [-14, 10], dx: 9, sx: 1.05, sy: 0.95 }, fa: 'arc' },
    thrust: { w: { hF: [-17, 6], wr: 1.35, lean: -0.14, hB: [14, -2], dx: -5 }, h: { hF: [32, 0], wr: 1.6, lean: 0.28, hB: [-16, 8], dx: 12 }, fa: 'stab' },
    punch: { w: { hF: [-16, -10], hB: [10, 0], lean: -0.18, sy: 1.03 }, h: { hF: [36, 2], hB: [-14, 8], lean: 0.24, dx: 10, sx: 1.05, sy: 0.96 }, fa: 'arc' },
    bite: { w: { dx: -9, rot: -0.14, sx: 1.08, sy: 0.9, head: -0.3, mouth: 0.7, lean: -0.15 }, h: { dx: 17, rot: 0.12, sx: 1.1, sy: 0.97, head: 0.35, mouth: 1, lean: 0.25 }, fa: 'bite' },
    spit: { w: { dx: -5, rot: -0.12, sx: 1.12, sy: 0.94, head: -0.35, mouth: 0.25, lean: -0.15, hF: [14, -16], wr: 0.05 }, h: { dx: 5, rot: 0.1, sx: 0.94, sy: 1.04, head: 0.3, mouth: 1, lean: 0.18, hF: [27, -4], wr: 0.9 }, fw: 'orb', fa: 'spit' },
    // --- สกิล
    slam: { w: { hF: [8, -34], hB: [-7, -34], wr: -0.7, lean: -0.2, head: -0.15, sy: 1.12, sx: 0.93, z: 5, mouth: 0.6 }, h: { hF: [20, 15], hB: [8, 18], wr: 2.35, lean: 0.34, head: 0.1, sy: 0.8, sx: 1.18, mouth: 1 }, fw: 'ground', fa: 'quake', atk: 0.7 },
    charge: { w: { hF: [-12, 8], hB: [-15, 6], wr: 1.35, lean: 0.24, head: 0.22, dx: -13, sy: 0.88, sx: 1.08, stride: 0.5 }, h: { hF: [28, 0], hB: [-18, 4], wr: 1.57, lean: 0.42, head: 0.1, dx: 14, sx: 1.12, sy: 0.93, stride: 1.4 }, fw: 'dust', fa: 'dash', atk: 0.7, run: 1 },
    cast: { w: { hF: [15, -24], hB: [11, 0], wr: 0.05, lean: -0.1, head: -0.12, mouth: 0.4 }, h: { hF: [29, -4], hB: [-13, 8], wr: 1, lean: 0.22, dx: 5, mouth: 1 }, fw: 'orb', fa: 'spit', atk: 0.6 },
    curse: { w: { hF: [21, -16], hB: [17, -20], wr: 0.1, lean: 0.1, head: 0.14, mouth: 0.3 }, h: { hF: [31, -8], hB: [27, -10], wr: 0.7, lean: 0.26, dx: 6, mouth: 1 }, fw: 'hex', fa: 'hex', atk: 0.6 },
    sky: { w: { hF: [7, -37], hB: [-10, 6], wr: 0, lean: -0.14, head: -0.32, sy: 1.05 }, h: { hF: [27, 12], hB: [-14, 0], wr: 1.6, lean: 0.24, sy: 0.93, sx: 1.05 }, fw: 'sky', fa: 'skyfall', atk: 0.7 },
    summon: { w: { hF: [17, -30], hB: [-17, -30], wr: -0.1, lean: -0.12, head: -0.38, mouth: 1, sy: 1.06 }, h: { hF: [20, 13], hB: [-19, 13], wr: 0.7, head: 0.1, sy: 0.92, sx: 1.07, mouth: 0.7 }, fw: 'rings', fa: 'rings', atk: 0.7 },
    whirl: { w: { hF: [-20, 0], hB: [-16, 2], wr: -1.65, lean: -0.14, sy: 0.92, sx: 1.04 }, h: { hF: [30, 0], hB: [-26, 0], wr: 1.57, sy: 1.02 }, fw: 'coil', fa: 'spin', atk: 3, loop: 1, hits: [6, 0.5] },
    shield: { w: { hB: [21, -4], hF: [12, -2], wr: 0.5, lean: 0.14, sy: 0.9, sx: 1.06, head: 0.1 }, h: { hB: [35, -8], hF: [22, 6], wr: 1.5, lean: 0.32, dx: 15, sx: 1.06 }, fw: 'guard', fa: 'quake', atk: 0.6 },
    hollow: { w: { hF: [-12, -24], wr: -1.3, lean: -0.1, head: 0.15 }, h: { hF: [27, 6], wr: 2.1, lean: 0.28, dx: 14 }, fw: 'vanish', fa: 'arc', atk: 0.55 },
    jump: { w: { hF: [4, -30], hB: [-10, -26], wr: -0.7, lean: 0.12 }, h: { hF: [18, 14], hB: [-10, 12], wr: 2.4, lean: 0.3, sy: 0.76, sx: 1.2 }, fw: 'leap', fa: 'quake', atk: 0.7 },
    thread: { w: { hF: [25, -14], hB: [-24, -14], wr: 0.5, lean: -0.12, head: -0.08 }, h: { hF: [31, 2], hB: [25, 6], wr: 1.2, lean: 0.28, dx: 5 }, fw: 'strings', fa: 'threads', atk: 0.7 },
    heal: { w: { hF: [9, -34], hB: [-8, 8], wr: 0, head: -0.25 }, h: { hF: [22, 12], hB: [14, 12], wr: 1.8, lean: 0.18, sy: 0.94 }, fw: 'heal', fa: 'healed', atk: 0.8 },
    shoot: { w: { hF: [27, -2], hB: [24, 1], wr: 1.57, lean: -0.05, mouth: 0.4 }, h: { hF: [17, -9], hB: [15, -6], wr: 1.15, lean: -0.24, dx: -8, mouth: 1 }, fw: 'aim', fa: 'muzzle', atk: 0.6 },
    breath: { w: { head: -0.42, lean: -0.26, sx: 1.12, sy: 1.08, mouth: 0.35, hF: [-8, 4], hB: [-14, 2] }, h: { head: 0.2, lean: 0.32, mouth: 1, hF: [16, 16], hB: [-12, 14], dx: 4 }, fw: 'inhale', fa: 'breath', atk: 0.9 },
    bomb: { w: { sx: 1.16, sy: 1.12, mouth: 1, hF: [12, -30], hB: [-12, -30], head: -0.1 }, h: { sx: 1.5, sy: 1.4, mouth: 1 }, fw: 'fuse', fa: 'boom', atk: 0.45 },
    place: { w: { hF: [10, -32], hB: [-4, -30], wr: 0, lean: -0.12, head: -0.1, mouth: 0.6 }, h: { hF: [25, 17], hB: [18, 18], wr: 1.8, lean: 0.36, sy: 0.92, mouth: 1 }, fw: 'dynamite', fa: 'toss', atk: 0.6 },
    burrow: { w: { head: 0.3, lean: 0.2, mouth: 0.2, hF: [14, 14], wr: 1.7 }, h: { sy: 1.22, sx: 0.88, head: -0.3, mouth: 1, hF: [8, -34], hB: [-10, -28], wr: -0.2, z: 10 }, fw: 'dig', fa: 'erupt', atk: 0.8 },
    swoop: { w: { rot: -0.4, z: 26, flap: 1, mouth: 0.8, dx: -14 }, h: { rot: 0.5, z: -12, dx: 24, mouth: 1, sx: 1.08 }, fw: 'dive', fa: 'arc', atk: 0.5 },
    sing: { w: { hF: [18, -12], hB: [-16, -6], head: -0.3, lean: -0.12, mouth: 0.7, open: 0.7 }, h: { hF: [30, -14], hB: [-24, -10], head: -0.12, lean: 0.05, mouth: 1, open: 1, sy: 1.03 }, fw: 'notes', fa: 'song', atk: 3, loop: 1 },
    trail: { w: { lean: 0.2, dx: -4 }, h: { lean: 0.36, hF: [-10, 8], hB: [-16, 6], wr: -1.2, dx: 6, stride: 1.4 }, fw: 'dust', fa: 'flames', atk: 1.2, run: 1 },
    split: { w: { sx: 1.2, sy: 0.8 }, h: { sx: 1.45, sy: 0.6 }, fw: null, fa: 'splitting', atk: 0.4 },
    cross: { w: { hF: [-10, -34], wr: -0.9, hB: [10, -24], lean: -0.2, head: -0.15, sy: 1.06 }, h: { hF: [28, 8], wr: 2.2, hB: [-18, 12], lean: 0.32, dx: 10, sx: 1.06, sy: 0.94 }, fw: 'cross', fa: 'cross', atk: 0.8 },
    puppets: { w: { hF: [24, -34], hB: [-24, -34], wr: 0.2, head: -0.2, lean: -0.08, open: 1 }, h: { hF: [28, 4], hB: [-27, 4], head: 0.15, sy: 0.96 }, fw: 'strings', fa: 'rings', atk: 0.9 },
    mirror: { w: { hF: [20, -8], hB: [16, -14], head: 0.05, open: 0.6 }, h: { hF: [31, -10], hB: [-20, -6], lean: 0.2, dx: 6 }, fw: 'mirror', fa: 'hex', atk: 0.7 },
  };
  // สกิลใน monsters.json -> ท่า  (มอนแต่ละตัวแทนที่ได้ใน def.moves)
  const BY_KEY = { split: 'split', slam: 'slam', swoop: 'swoop', curse: 'curse', summon: 'summon', whirl: 'whirl', burrow: 'burrow', spores: 'breath', poison_pool: 'cast', bomb: 'bomb', shield: 'shield',
    charge: 'charge', wave: 'cast', hollow: 'hollow', thread: 'thread', jump: 'jump', heal: 'heal', ink: 'curse', fire_trail: 'trail', fan: 'spit', meteor: 'sky' };
  const BOSS = {
    'boss:หาวง่วง': ['breath', '#c9b5ff', 0.9], 'boss:เหวี่ยงเก้าอี้โยก': ['throwbig', '#c98d55', 0.7], 'boss:ยิงลูกซองนอนอยู่': ['shoot', '#ffd34e', 0.7],
    'boss:พุ่งตะกละ': ['charge', '#e8cf92', 0.9], 'boss:อาเจียนพิษ': ['breath', '#a6e04a', 0.8], 'boss:ทุบหน้าดิน': ['slam', '#e8cf92', 0.8],
    'boss:รัวปืนสองมือ': ['shoot', '#ffd34e', 3, 1, [12, 0.25]], 'boss:ระเบิดไดนาไมต์': ['place', '#ff6a3c', 0.7], 'boss:กระโดดทับ': ['jump', '#ffd34e', 0.8],
    'boss:เพลงเสน่ห์': ['sing', '#ff9dc4', 3, 1], 'boss:คลื่นหมอก': ['cast', '#8fd8ff', 0.7], 'boss:ไฟจิ้งจอก': ['sky', '#ff8ac0', 0.7],
    'boss:ร้อยเส้นด้าย': ['puppets', '#eafff2', 0.9], 'boss:ด้ายตรึง': ['thread', '#eafff2', 0.7], 'boss:ลอกสกิล': ['mirror', '#8dffb4', 0.7],
    'boss:พุ่งขวิดลาวา': ['charge', '#ff8a2e', 0.9], 'boss:ลมหายใจลาวา': ['breath', '#ff7a2e', 2, 1], 'boss:กระทืบภูเขาไฟ': ['slam', '#ff8a2e', 0.9],
    'boss:ดาวที่ร่วงหล่น': ['doom', '#fff3c4', 1.1], 'boss:ฟันแสงกากบาท': ['cross', '#ffe9a5', 0.8], 'boss:ดาวตก': ['sky', '#ffe27a', 0.8],
  };
  S.throwbig = { w: { hF: [2, -36], hB: [-10, -36], lean: -0.26, head: -0.1, sy: 1.06, mouth: 0.5, wr: 0 }, h: { hF: [33, -2], hB: [24, 0], lean: 0.36, dx: 8, mouth: 1, wr: 1.4 }, fw: 'heavy', fa: 'toss', atk: 0.7 };
  S.doom = { w: { hF: [2, -40], hB: [-30, -38], wr: 0.35, lean: -0.1, head: -0.25, sy: 1.1, sx: 0.97, z: 12, mouth: 1, open: 1 }, h: { hF: [24, 18], hB: [-8, 18], wr: 2.5, lean: 0.3, sy: 0.82, sx: 1.16, mouth: 1 }, fw: 'doom', fa: 'quake', atk: 1.1 };
  const COLOR = { melee: '#ffffff', slam: '#e8cf92', swoop: '#d9d3ff', curse: '#c07bff', summon: '#ffe27a', whirl: '#dfe9ff', burrow: '#c79a68', spores: '#c5dc6b', poison_pool: '#a6e04a', bomb: '#ff5a3c', shield: '#9fd8ff',
    charge: '#ffd9a0', wave: '#6fd6ff', hollow: '#b5a0ff', thread: '#fff6dc', jump: '#8fe6dc', heal: '#7df0a0', ink: '#7a6ad8', fire_trail: '#ff8a2e', fan: '#ff8a2e', meteor: '#ffe9a5', split: '#ffffff' };
  const STRIKE = 0.12;                                      // วินาทีที่สะบัดจากง้างไปโดน

  // ท่าของสกิล: คืน { key, style, color, atk, loop, hits, tele }
  function move(def, data, skill) {
    if (!skill || skill === 'melee') { const s = def.melee || 'melee'; return { key: 'melee', style: s, color: def.meleeColor || COLOR.melee, atk: S[s].atk || 0.42, tele: def.tele || (data.kind === 'normal' ? 0.35 : 0.5), hits: [1, 0] }; }
    const d = data.skills.find(x => x.key === skill || x.name === skill || 'boss:' + skill === x.key) || data.skills.find(x => x.card === skill);
    if (!d) return null;
    const b = BOSS[d.key], own = def.moves && def.moves[d.key], style = own || (b ? b[0] : BY_KEY[d.key]), s = S[style];
    if (!s) return null;
    return { key: d.key, name: d.name, style, color: b ? b[1] : (def.colors && def.colors[d.key]) || COLOR[d.key], atk: b ? b[2] : s.atk || 0.6, loop: b ? b[3] : s.loop, hits: (b && b[4]) || s.hits || [1, 0], tele: d.tele, lethal: Boolean(d.lethal) };
  }

  const lerp = (a, b, k) => Array.isArray(a) ? [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] : a + (b - a) * k;
  function mix(a, b, k) { const o = Object.assign({}, a); for (const c in b) o[c] = lerp(a[c], b[c], k); return o; }
  const ease = u => u * u * (3 - 2 * u), out = u => 1 - (1 - u) * (1 - u), sin = Math.sin, PI = Math.PI;
  const rest = def => Object.assign({}, REST, def.rest);
  const target = (R, k) => Object.assign({}, R, { eye: 1, angry: 1 }, k);

  // โพสของแต่ละช่วงย่อย v = 0..1   ช่วงย่อยที่อบเป็นเฟรมได้: idle walk wind strike hold recover hurt die
  const ATOMS = { idle: 8, walk: 8, wind: 6, strike: 4, hold: 6, recover: 5, hurt: 2, die: 8 };
  function pose(def, atom, v, style) { const P = pose0(def, atom, v, style); P.style = style || ''; return P; }
  function pose0(def, atom, v, style) {
    const R = rest(def), w = sin(v * 2 * PI), s = S[style];
    if (atom === 'idle') { R.sy = 1 + 0.025 * w; R.sx = 1 - 0.018 * w; R.head += 0.05 * w; R.hF = [R.hF[0], R.hF[1] - 1.5 * w]; R.hB = [R.hB[0], R.hB[1] - 1.5 * w]; R.flap = w; R.open = 0.1 + 0.1 * w; R.step = v; if (v > 0.86 && R.eye === 1) R.eye = 0; return R; }
    if (atom === 'walk') {
      R.step = v; R.stride = 1; R.flap = sin(v * 4 * PI); const g = def.gait || 'step', b = Math.abs(sin(v * 2 * PI));
      if (g === 'step') { R.z += b * 3; R.lean += 0.08; R.hF = [R.hF[0] + 6 * w, R.hF[1]]; R.hB = [R.hB[0] - 6 * w, R.hB[1]]; R.head += 0.04 * sin(v * 4 * PI); }
      else if (g === 'heavy') { R.z += b * 4; R.rot += 0.05 * w; R.hF = [R.hF[0] + 7 * w, R.hF[1]]; R.hB = [R.hB[0] - 7 * w, R.hB[1]]; }
      else if (g === 'hop') { const j = Math.max(0, sin(v * 2 * PI)); R.z += j * 13; R.sy = 1 + 0.14 * sin(v * 2 * PI); R.sx = 2 - R.sy; R.rot = 0.07 * Math.cos(v * 2 * PI); }
      else if (g === 'float') { R.z += 4 * w; R.rot = 0.1; }
      else if (g === 'crawl') { R.sx = 1 + 0.09 * w; R.sy = 1 - 0.06 * w; R.lean = 0.08 * w; }
      return R;
    }
    if (atom === 'wind') return mix(R, target(R, s.w), v);
    if (atom === 'strike') return mix(target(R, s.w), target(R, s.h), v * v);
    if (atom === 'hold') { const p = target(R, s.h); p.step = v; p.flap = w; p.lean += 0.04 * sin(v * 4 * PI); p.hF = [p.hF[0], p.hF[1] + 3 * sin(v * 4 * PI)]; p.hB = [p.hB[0], p.hB[1] - 3 * sin(v * 4 * PI)]; return p; }
    if (atom === 'recover') return mix(target(R, s.h), R, ease(Math.max(0, (v - 0.35) / 0.65)));
    if (atom === 'hurt') return Object.assign(mix(R, Object.assign({}, R, { dx: -8, rot: -0.12, lean: -0.22, head: -0.25, hF: [-4, 4], hB: [-14, 2], mouth: 1 }), 1 - v), { eye: 0, hurt: 1 });
    // ตาย
    const d = def.die || 'fall', k = out(v), P = Object.assign(R, { eye: 0, dead: 1, mouth: 0.6 });
    if (d === 'fall') { P.rot = -1.45 * ease(Math.min(1, v * 1.7)); P.hF = lerp(P.hF, [6, -26], k); P.hB = lerp(P.hB, [-14, -20], k); P.head = -0.3 * k; P.dx = -14 * k; P.z = 10 * sin(Math.min(1, v * 1.7) * PI); }
    else if (d === 'splat') { P.sy = 1 - 0.78 * k; P.sx = 1 + 0.6 * k; }
    else if (d === 'crumble') { P.sy = 1 - 0.6 * ease(v); P.sx = 1 + 0.22 * ease(v); P.lean = 0.3 * k; P.head = 0.6 * k; P.hF = [P.hF[0] + 6 * k, 26]; P.hB = [P.hB[0] - 6 * k, 26]; P.open = -k; }
    else if (d === 'burst') { P.sx = P.sy = 1 + 0.5 * k; }
    else if (d === 'drop') { P.rot = 1.2 * k; P.z = -(def.fly || 0) * ease(Math.min(1, v * 2)); P.flap = -1; P.sy = 1 - 0.25 * k; }
    else if (d === 'fade') { P.sy = 1 + 0.35 * k; P.sx = 1 - 0.35 * k; P.z += 16 * k; }
    return P;
  }

  // แปลงเวลาของท่า -> ช่วงย่อย + ค่าที่ใช้วาดสด (ต่อเนื่องไม่กระตุก)
  // st = { clip, t, dur, time, mv, solo }  solo = attack ที่เล่นโดยไม่ได้ง้างก่อน จึงมีช่วงสะบัดนำ 0.12 วิ
  function sample(def, st) {
    const u = st.dur ? Math.min(1, st.t / st.dur) : 0; let atom, v, live = {};
    const mv = st.mv, style = mv && mv.style;
    if (st.clip === 'idle' || st.clip === 'walk') { atom = st.clip; v = u; }
    else if (st.clip === 'windup') {
      const left = st.dur - st.t, sk = Math.min(STRIKE, st.dur * 0.35);
      if (left <= sk) { atom = 'strike'; v = 1 - left / sk; } else { atom = 'wind'; v = out(Math.min(1, st.t / Math.max(0.12, Math.min(0.45, (st.dur - sk) * 0.55)))); }
      const f = Math.min(1, st.t / Math.max(0.01, st.dur - sk));
      live.shake = style === 'bomb' ? 3.5 * f * f : 1.6 * f * f;
      if (style === 'burrow') { const h = def.h; live.sink = atom === 'strike' ? 1 - v : Math.min(1, f / 0.32); live.shake = 0; live.hide = live.sink * h; }
      if (style === 'hollow') live.alpha = atom === 'strike' ? 0.12 + 0.88 * v : Math.max(0.1, 1 - f / 0.35);
      if (style === 'jump') { const a = 0.26; live.crouch = f < a ? sin(f / a * PI) : 0; live.air = f < a ? 0 : sin((f - a) / (1 - a) * PI * 0.5) * (atom === 'strike' ? 1 - v * v : 1); }
    } else if (st.clip === 'attack') {
      const pre = st.solo ? STRIKE : 0;
      if (st.t < pre) { atom = 'strike'; v = st.t / pre; }
      else if (mv.loop && st.t < st.dur - 0.25) { atom = 'hold'; v = ((st.t - pre) / 0.5) % 1; }
      else { const a = mv.loop ? st.dur - 0.25 : pre; atom = 'recover'; v = Math.min(1, (st.t - a) / Math.max(0.05, st.dur - a)); }
      if (S[style].run && atom === 'recover' && v < 0.6) live.run = (st.t / 0.28) % 1;
      if (style === 'whirl' && atom === 'hold') live.spin = st.t * 13;
    } else { atom = st.clip; v = u; if (atom === 'die') live.alpha = u > 0.72 ? 1 - (u - 0.72) / 0.28 : 1; }
    if (style === 'bomb' && st.clip === 'attack' && atom !== 'strike') live.alpha = 0;   // ระเบิดไปกับตัว
    const P = pose(def, atom, v, style);
    if (live.alpha !== undefined) P.alpha *= live.alpha;
    if (live.shake) P.shake = live.shake;
    if (live.sink) P.sink = live.sink;
    if (live.crouch) { P.sy *= 1 - 0.28 * live.crouch; P.sx *= 1 + 0.18 * live.crouch; }
    if (live.air) P.z += live.air * 95;
    if (live.run !== undefined) P.step = live.run;
    P.spin = live.spin || 0;
    return { atom, v, u, P, style };
  }
  Object.assign(A, { REST, STYLES: S, ATOMS, STRIKE, move, pose, sample });
})(typeof self !== 'undefined' ? self : globalThis);
