// vfx_skills.js — one cartoon effect recipe per player skill (hero skills, hero gems, general gems, 12-tails gems),
// proc effects for passives and class choices, and support-gem modifiers that change the linked skill's look.
// Recipe: { id, move, queue, set, pal, stop, layers }  layer = [type, t, opts]; t = seconds from the move's hit (h: n = the n-th hit of the move chain).
// Built from work/vfx/parts/*.js by build_skills.py — edit the parts, not this file.
(function (root) {
  const R = {}, ORDER = [];
  const lay = a => Array.isArray(a) ? Object.assign({ type: a[0], t: a[1] || 0 }, a[2] || {}) : a;
  const MV = { a1: 'attack1', a2: 'attack2', a3: 'attack3', idle: 'idle', hurt: 'hurt', run: 'run', walk: 'walk' };
  // def(id, moves 'a1>a2', set '' | '_bow' | '_st' | '_dg' | '_sh' | '_2h', palette, layers, extra)
  function def(id, move, set, pal, layers, extra) {
    const mv = String(move).split('>').map(m => MV[m] || m);
    const r = Object.assign({ id, move: mv[0], queue: mv.slice(1), set: set || '', pal, layers: layers.map(lay) }, extra || {});
    if (mv[0] === 'idle' && r.hitT === undefined) r.hitT = 0.25;
    if (mv[0] === 'walk' && r.hitT === undefined) r.hitT = 0.3;
    if (mv[0] === 'run' && r.hitT === undefined) r.hitT = 0.2;
    if (R[id]) throw new Error('duplicate recipe ' + id);
    R[id] = r; ORDER.push(id); return r;
  }
  const P = (o) => o;                                   // proc marker for readability
  const HIT = (o) => Object.assign({ sel: 'near' }, o);
  const ALL = (o) => Object.assign({ sel: 'all' }, o);
  const LINE = (len, o) => Object.assign({ sel: 'line', len }, o);
  const TGT = ['t1', 't2', 't3'];
  const ST = (kind, sec) => ({ st: [kind, sec || 1.5] });
  const clone = r => Object.assign({}, r, { layers: r.layers.map(L => Object.assign({}, L)), queue: (r.queue || []).slice() });
  const from = (id, extra, more) => { const b = clone(R[id]); delete b.id; return Object.assign(b, extra || {}, { layers: b.layers.concat((more || []).map(lay)) }); };
  function defFrom(id, baseId, extra, more) { const r = from(baseId, extra, more); r.id = id; r.base = baseId; if (R[id]) throw new Error('duplicate recipe ' + id); R[id] = r; ORDER.push(id); return r; }
  // ---- Totem Legend style (owner 2026-12-03): recipes made of vfx_tl.js effects. tl() replaces a recipe and keeps its place in ORDER.
  function tl(id, move, set, pal, layers, extra) {
    const had = !!R[id], mv = String(move).split('>').map(m => MV[m] || m);
    const r = Object.assign({ id, move: mv[0], queue: mv.slice(1), set: set || '', pal, layers: layers.map(lay), tl: 1 }, extra || {});
    // a dash kicks up Totem Legend dust (ground-coloured lumps) instead of the old white cartoon puffs
    for (const L of r.layers.slice()) if (L.type === 'dash' && L.dust === undefined) {
      L.dust = false; r.layers.push({ type: 'tl', t: L.t, h: L.h, fx: 'dust', at: 'feet', n: 3, size: 26, spd: 70, dir: (L.dx || 0) >= 0 ? 3.14 : 0, spread: 0.6, life: 0.6 });
    }
    if (mv[0] === 'idle' && r.hitT === undefined) r.hitT = 0.25;
    if (mv[0] === 'walk' && r.hitT === undefined) r.hitT = 0.3;
    if (mv[0] === 'run' && r.hitT === undefined) r.hitT = 0.2;
    R[id] = r; if (!had) ORDER.push(id); return r;
  }
  const fx = (t, name, o) => ['tl', t, Object.assign({ fx: name }, o || {})];   // one Totem Legend effect layer

  // ======================= หมาป่ามิ้นต์ (mint): wind, moon and steel; scimitar moves =======================
  def(0, 'a1>a2>a3', '', 'mint', [
    ['cut', 0, { h: 1, at: 't1', ang: 35, len: 1.6, w: 40, hit: HIT({ r: 1 }) }],
    ['text', 0, { h: 1, at: 't1.head', txt: '×1', size: 120 }],
    ['cut', 0, { h: 2, at: 't1', ang: -25, len: 1.7, w: 44, hit: HIT({ r: 1 }) }],
    ['text', 0, { h: 2, at: 't1.head', txt: '×2', size: 135 }],
    ['cut', 0, { h: 3, at: 't1', ang: 70, len: 2.1, w: 56, hit: HIT({ r: 1, knock: 0.3 }) }],
    ['text', 0, { h: 3, at: 't1.head', txt: '×3', size: 155 }],
    ['speed', 0.05, { h: 3, at: 'chest', dir: -1, n: 6 }]], { proc: 1 });
  def(1, 'a2', '', 'wind', [
    ['charge', -0.3, { at: 'tip', spr: 'leaf', n: 10, life: 0.3 }],
    ['slash', 0, { at: 'swing', r: 430, a0: 200, a1: -15, th: 120, sy: 0.5 }],
    ['wave', 0.02, { kind: 'wind', len: 7.6, h: 640, speed: 3400, hit: { knock: 0.25 } }],
    ['speed', 0.02, { at: 'chest', dir: -1, n: 8 }]]);
  def(2, 'a2', '', 'night', [
    ['slash', 0, { at: 'chest', style: 'circle', r: 360, th: 90, sy: 0.38, life: 0.2, rep: [6, 0.11], each: k => ({ r: 330 + k * 40, th: 80 + k * 12, dir: k % 2 ? 1 : -1, hit: HIT({ r: 2.2 + k * 0.2 }) }) }],
    ['ring', 0.62, { at: 'feet', r: 3.4, w: 56, style: 'double', pal: 'moon' }],
    ['burst', 0.62, { at: 't1', style: 'kapow', r: 220, n: 10, pal: 'moon', debris: { spr: 'moon', n: 4 } }]], { stop: 0.1 });
  def(3, 'idle', '', 'moon', [
    ['stamp', -0.1, { at: 'top', spr: 'moon', size: 170, lift: 140, life: 1.4 }],
    ['ring', 0, { at: 'head', ground: false, r: 2.4, r0: 0.5, w: 44, style: 'wave', life: 0.6, rep: [3, 0.22] }],
    ['aura', 0.1, { kind: 'moon', r: 1.5, life: 1.8, arrows: true }]]);
  def(4, 'a1', '', 'phys', [
    ['slash', 0, { at: 'swing', r: 440, a0: 115, a1: -60, th: 120 }],
    ['cut', 0.02, { at: 't1', ang: 45, len: 2.6, w: 64, hit: HIT({ r: 1.4 }) }],
    ['cut', 0.1, { at: 't1', ang: -45, len: 2.6, w: 64, hit: HIT({ r: 1.4 }) }],
    ['burst', 0.1, { at: 't1', style: 'cross', r: 190, n: 4 }],
    ['glyph', 0.35, { at: 't1.feet', r: 1.1, style: 'square', pal: 'ember', life: 0.6 }],
    ['pillar', 0.55, { at: 't1.feet', kind: 'light', w: 230, h: 1700, pal: 'ember', life: 0.55, shake: [9, 0.2], hit: HIT({ r: 1.2, tint: 'fire' }) }]]);
  def(5, 'idle', '', 'rose', [
    ['glyph', -0.1, { at: 'feet', r: 1.6, style: 'star', life: 1.8, spin: 0.8 }],
    ['aura', 0, { kind: 'heart', r: 1.6, life: 2.2, arrows: true }]], { proc: 1, aura: 1 });
  def(6, 'a1', '', 'blood', [
    ['slash', 0, { at: 'swing', r: 430, a0: 115, a1: -65, th: 110, pal: 'phys', hit: HIT({ r: 1.4 }) }],
    ['proj', 0.08, { from: 't1', to: 'chest', spr: 'drop', size: 34, count: 4, gap: 0.06, speed: 1500, motion: 'arc', trail: 'dots', endfx: [{ type: 'burst', style: 'pop', r: 80, n: 6, pal: 'heal', debris: false }] }],
    ['heal', 0.45, { at: 'feet', n: 4 }]], { proc: 1 });
  def(7, 'a2', '', 'steel', [
    ['slash', 0, { at: 'swing', r: 440, a0: 200, a1: -15, th: 120, sy: 0.5, pal: 'phys', hit: HIT({ r: 1.4, st: ['crack', 2] }) }],
    ['debris', 0.02, { at: 't1', spr: 'shard', n: 7, size: 34, speed: 1300 }],
    ['icon', 0.05, { at: 't1.head', kind: 'dull', size: 110, life: 1.2, lift: 330 }]], { proc: 1 });
  def(9, 'hurt', '', 'heal', [
    ['flash', 0.05, { a: 0.3 }],
    ['tornado', 0.05, { from: [0, 0], to: [0, 0], h: 1300, w: 520, life: 1.1, spr: 'leaf' }],
    ['heal', 0.2, { at: 'feet', n: 9, kind: 'plus' }],
    ['text', 0.25, { at: 'head', txt: '+40%', pal: 'heal' }]], { proc: 1 });
  def(14, 'hurt>a2', '', 'gold', [
    ['burst', -0.1, { at: 'chest', style: 'spike', r: 120, n: 6, pal: 'blood', debris: false }],
    ['icon', 0, { at: 'head', kind: 'exclaim', size: 120, life: 0.5 }],
    ['slash', 0, { h: 2, at: 'swing', r: 470, a0: 200, a1: -20, th: 140, sy: 0.55, hit: HIT({ r: 1.6, knock: 0.6 }), shake: [7, 0.15] }],
    ['burst', 0.02, { h: 2, at: 't1', style: 'kapow', r: 210, n: 10 }]], { proc: 1 });
  def(15, 'a2', '', 'wind', [
    ['dash', -0.08, { dx: 3.6, dur: 0.12, hold: 0.25, back: 0.25 }],
    ['ghost', -0.04, { from: [0, 0], to: [700, 0], n: 3, life: 0.35 }],
    ['cut', 0.02, { at: 't1', ang: -8, len: 3.4, w: 38, hit: HIT({ r: 1, st: ['clock', 1.2] }) }]], { proc: 1 });
  def(17, 'a1', '', 'shadow', [
    ['charge', -0.28, { at: 'tip', spr: 'orb', n: 8, pal: 'mana', life: 0.26 }],
    ['slash', 0, { at: 'swing', r: 450, a0: 110, a1: -70, th: 130, hit: HIT({ r: 1.5 }) }],
    ['burst', 0.02, { at: 't1', style: 'spike', r: 190, n: 8, debris: { spr: 'orb', pal: 'mana', n: 4 } }]], { proc: 1 });
  def(18, 'a1', '', 'steel', [
    ['slash', 0, { at: 'swing', r: 430, a0: 115, a1: -65, th: 110, hit: HIT({ r: 1.4 }) }],
    ['slash', 0.1, { at: 'swing', dx: 0.3, r: 360, a0: 70, a1: -110, th: 90, style: 'double', pal: 'mint', hit: HIT({ r: 1.4 }) }],
    ['text', 0.12, { at: 't1.head', txt: '+30%', size: 120, pal: 'mint' }]], { proc: 1 });
  def(19, 'a3', '', 'rage', [
    ['dash', -0.42, { dx: -1.4, dur: 0.12, hold: 0.05, back: 0.2, dy: 0.3 }],
    ['icon', -0.2, { at: 'head', kind: 'crosshair', size: 120, life: 0.6 }],
    ['slash', 0, { at: 'swing', r: 480, a0: 100, a1: -95, th: 140, hit: HIT({ r: 1.6 }) }],
    ['burst', 0.02, { at: 't1', style: 'kapow', r: 260, n: 12, pal: 'gold', flash: 0.25 }],
    ['text', 0.04, { at: 't1.head', txt: '!!', pal: 'gold' }]], { proc: 1 });
  def(12, 'a2', '', 'steel', [
    ['slash', -0.06, { at: 'swing', r: 380, th: 70, life: 0.14, rep: [4, 0.12], each: k => ({ a0: k % 2 ? -60 : 130, a1: k % 2 ? 120 : -40, tilt: k * 18 - 20, hit: HIT({ r: 2.2 }) }) }],
    ['slash', 0.48, { at: 'swing', style: 'double', r: 480, a0: 140, a1: -55, th: 130, pal: 'gold', hit: HIT({ r: 2.6, knock: 0.4 }), shake: [8, 0.2] }],
    ['text', 0.5, { at: 't1.head', txt: '×5', pal: 'gold' }]], { stop: 0.08 });
  def(8, 'a3', '', 'gold', [
    ['glyph', -0.2, { at: 'feet', r: 2.6, style: 'star', life: 1.6 }],
    ['pillar', 0, { at: 'feet', kind: 'light', w: 300, h: 1900, pal: 'holy', life: 0.7 }],
    ['aura', 0.05, { kind: 'sword', r: 2.2, life: 2.2, arrows: true }],
    ['ring', 0.05, { at: 'feet', r: 6.5, w: 50, style: 'rune', life: 0.7 }],
    ['status', 0.2, { at: 'tAll', kind: 'taunt', life: 2.2 }]], { stop: 0.12 });
  def(16, 'a2>a3', '', 'night', [
    ['dash', -0.05, { dx: 7.2, dur: 0.14, hold: 0.45, back: 0.18 }],
    ['ghost', 0, { from: [0, 0], to: [1500, 0], n: 5 }],
    ['beam', 0.02, { at: [0, 520], len: 8.4, w: 70, kind: 'laser', life: 0.32, hit: ALL({ knock: 0.2 }) }],
    ['slash', 0.03, { at: 't3', r: 300, a0: 160, a1: -20, th: 80, pal: 'moon', abs: 1 }],
    ['slash', 0, { h: 2, at: 't2', style: 'moon', r: 620, a0: 30, a1: 200, th: 140, pal: 'moon', abs: 1, hit: ALL({ knock: -0.3 }), shake: [14, 0.3] }],
    ['flash', 0, { h: 2, a: 0.35, pal: 'moon' }]], { stop: 0.12 });
  def(202, 'idle', '', 'rage', [
    ['ring', 0, { at: 'head', ground: false, r: 3.2, r0: 0.4, w: 50, style: 'spike', life: 0.55, rep: [3, 0.18] }],
    ['status', 0.15, { at: 'tAll', kind: 'taunt', life: 2.2 }],
    ['icon', 0.1, { at: 'top', kind: 'shield', size: 150, life: 1.4, lift: 80 }],
    ['shake', 0, { amp: 6, dur: 0.2 }]]);
  def(203, 'a1', '', 'mint', [
    ['dash', -0.1, { dx: 1.8, dur: 0.1, hold: 0.25, back: 0.25 }],
    ['slash', 0, { at: 'swing', style: 'claw', r: 450, a0: 120, a1: -60, th: 90, hit: HIT({ r: 1.6 }) }],
    ['burst', 0.02, { at: 't1', style: 'kapow', r: 220, n: 9, pal: 'gold' }],
    ['text', 0.04, { at: 't1.head', txt: '!', pal: 'gold' }]]);
  def(204, 'a3', '', 'phys', [
    ['charge', -0.35, { at: 'tip', spr: 'shard', pal: 'steel', n: 8, life: 0.32 }],
    ['slash', 0, { at: 'swing', r: 520, a0: 95, a1: -100, th: 160, hit: HIT({ r: 1.6, st: ['crack', 2.5] }), shake: [10, 0.22] }],
    ['burst', 0.01, { at: 't1', style: 'spike', r: 240, n: 10, pal: 'steel', debris: { spr: 'shard', n: 8, size: 40 } }],
    ['status', 0.1, { at: 't1', kind: 'dull', life: 2.5 }]], { stop: 0.1 });
  def(205, 'a3', '', 'holy', [
    ['glyph', -0.3, { at: 'feet', r: 2.8, style: 'leaf', life: 1.6 }],
    ['summon', 0, { at: 'ally', kind: 'ally', size: 520, pal: 'holy', life: 1.8, ring: false }],
    ['pillar', 0, { at: 'ally.feet', kind: 'light', w: 260, h: 1800, life: 0.8 }],
    ['rain', 0.1, { at: [-500, 0], r: 2.2, spr: 'feather', size: 40, n: 8, every: 0.08, fall: 0.6, slant: 0.1, hgt: 1500, hitfx: [] }],
    ['heal', 0.3, { at: 'ally.feet', n: 6, kind: 'plus' }]], { stop: 0.08 });
  def(206, 'a1>a2>a3', '', 'phys', [
    ['slash', 0, { h: 1, at: 'swing', r: 400, a0: 115, a1: -60, th: 90, hit: HIT({ r: 1.4 }) }],
    ['slash', 0, { h: 2, at: 'swing', r: 420, a0: 200, a1: -10, th: 100, sy: 0.5, hit: HIT({ r: 1.4 }) }],
    ['slash', 0, { h: 3, at: 'swing', r: 500, a0: 95, a1: -100, th: 150, pal: 'blood', hit: HIT({ r: 1.6, st: ['bleed', 2.5], knock: 0.4 }), shake: [9, 0.2] }],
    ['debris', 0.02, { h: 3, at: 't1', spr: 'drop', pal: 'blood', n: 8, size: 30, speed: 1200 }]]);
  def(207, 'a1', '', 'shadow', [
    ['ring', -0.3, { at: 'feet', r: 1.8, w: 40, style: 'dash', life: 0.5 }],
    ['slash', 0, { at: 'swing', r: 430, a0: 115, a1: -65, th: 110, pal: 'phys', hit: HIT({ r: 1.4 }) }],
    ['ghost', 0.04, { from: 'front:-0.6', to: 'front:-0.6', n: 1, life: 0.5 }],
    ['slash', 0.12, { at: 'swing', dx: -0.25, r: 430, a0: 115, a1: -65, th: 110, hit: HIT({ r: 1.4 }) }],
    ['text', 0.14, { at: 't1.head', txt: '+40%', size: 120 }]]);

  // ======================= มอนสเตอร์ขนส้ม (mon): rage, earth, lava; axe moves =======================
  def(20, 'hurt', '', 'rage', [
    ['burst', -0.05, { at: 'chest', style: 'spike', r: 130, n: 7, pal: 'blood', debris: false }],
    ['aura', 0.05, { kind: 'rage', r: 1.5, life: 1.6 }],
    ['icon', 0.1, { at: 'head', kind: 'anger', size: 130, life: 1.2 }],
    ['text', 0.2, { at: 'head', txt: '+28%', pal: 'rage', size: 130 }]], { proc: 1 });
  def(21, 'a2', '', 'ember', [
    ['slash', 0, { at: 'swing', r: 560, a0: 165, a1: -25, th: 170, hit: HIT({ r: 2.2 }), shake: [6, 0.15] }],
    ['debris', 0.03, { at: 'front:2.4,0.2', spr: 'rock', pal: 'earth', n: 6, size: 30, speed: 1000, dir: 1.2, spread: 0.6 }],
    ['dust', 0.02, { at: 'front:1.6', n: 5 }]]);
  def(22, 'a3', '', 'earth', [
    ['charge', -0.4, { at: 'tip', spr: 'ember', pal: 'rage', n: 12, life: 0.38 }],
    ['shield', -0.4, { kind: 'stone', r: 2.2, life: 0.42 }],
    ['crack', 0, { at: 'front:1.6', len: 3, n: 6, radial: true, life: 1.4 }],
    ['ring', 0, { at: 'front:1.6', r: 4, w: 60, style: 'spike', hit: HIT({ r: 3.2, st: ['stun', 1.2], lift: 0.3 }) }],
    ['debris', 0.01, { at: 'front:1.6,0.2', spr: 'rock', n: 10, size: 40, speed: 1500, dir: 1.57, spread: 1.1 }],
    ['shake', 0, { amp: 14, dur: 0.3 }]], { stop: 0.12 });
  def(23, 'idle', '', 'earth', [
    ['dust', 0, { at: 'head', pal: 'snow', n: 4, size: 50 }],
    ['stamp', 0, { at: 'top', spr: 'horns', size: 150, lift: 40, life: 1.4 }],
    ['aura', 0.05, { kind: 'focus', r: 1.6, life: 1.8, arrows: true }]]);
  def(24, 'a3', '', 'rage', [
    ['dash', -0.18, { dx: 2.2, dur: 0.18, hold: 0.3, back: 0.3 }],
    ['speed', -0.1, { at: 'chest', dir: -1, n: 9, len: 3 }],
    ['burst', 0, { at: 't1', style: 'kapow', r: 300, n: 12, hit: HIT({ r: 1.2, knock: 1.4 }), flash: 0.2 }],
    ['dust', 0.02, { at: 't1.feet', n: 6, size: 80 }]], { stop: 0.1 });
  def(25, 'hurt', '', 'ember', [
    ['burst', -0.05, { at: 'chest', style: 'spike', r: 110, n: 6, pal: 'blood', debris: false }],
    ['orbit', 0, { at: 'chest', spr: 'ember', n: 5, r: 1.1, size: 40, speed: 6, life: 1.4 }],
    ['text', 0.1, { at: 'head', txt: '×10', pal: 'ember' }]], { proc: 1 });
  def(26, 'walk', '', 'earth', [
    ['dash', 0, { dx: 2.1, dur: 0.5, hold: 0.25, back: 0.3, lines: false }],
    ['ring', 0.45, { at: 't1.feet', r: 1.4, w: 46, style: 'spike', hit: HIT({ r: 1, st: ['down', 0.8] }) }],
    ['dust', 0.45, { at: 't1.feet', n: 5, size: 70 }]], { proc: 1 });
  def(27, 'a1', '', 'steel', [
    ['slash', 0, { at: 'swing', r: 480, a0: 110, a1: -75, th: 140, pal: 'phys', hit: HIT({ r: 1.4, st: ['down', 1.0] }) }],
    ['burst', 0.02, { at: 't1.feet', style: 'pop', r: 160, n: 7, pal: 'sand' }],
    ['text', 0.05, { at: 't1.head', txt: '15%', size: 110 }]], { proc: 1 });
  def(28, 'a3', '', 'rage', [
    ['charge', -0.4, { at: 'chest', spr: 'ember', n: 14, life: 0.4 }],
    ['pillar', 0, { at: 'feet', kind: 'fire', w: 520, h: 1500, life: 0.7 }],
    ['stamp', 0.05, { at: 'top', spr: 'crown', pal: 'gold', size: 130, lift: 90, life: 1.6 }],
    ['aura', 0.1, { kind: 'flame', r: 2, life: 2.4, arrows: true }],
    ['ring', 0, { at: 'feet', r: 4, w: 60, style: 'double' }],
    ['flash', 0, { a: 0.3 }], ['shake', 0, { amp: 10, dur: 0.3 }]], { stop: 0.12 });
  def(29, 'a2', '', 'blood', [
    ['slash', 0, { at: 'swing', r: 520, a0: 165, a1: -25, th: 150, pal: 'phys', hit: HIT({ r: 1.6 }) }],
    ['icon', 0.05, { at: 't1.head', kind: 'skull', size: 120, life: 0.8, lift: 300 }],
    ['proj', 0.2, { from: 't1', to: 'chest', spr: 'heart', size: 40, count: 3, gap: 0.07, speed: 1700, motion: 'arc', trail: 'dots', endfx: [{ type: 'burst', style: 'pop', r: 90, n: 6, pal: 'heal', debris: false }] }]], { proc: 1 });
  def(30, 'a1', '', 'wind', [
    ['slash', 0, { at: 'swing', r: 500, a0: 110, a1: -75, th: 150, pal: 'phys', hit: HIT({ r: 1.6 }) }],
    ['icon', 0.05, { at: 't1.head', kind: 'skull', size: 120, life: 0.8, lift: 300 }],
    ['aura', 0.15, { kind: 'speed', r: 1.5, life: 1.4, arrows: true }],
    ['speed', 0.15, { at: 'chest', dir: -1, n: 8 }]], { proc: 1 });
  def(31, 'a3', '', 'earth', [
    ['ring', 0, { at: 'front:1.6', r: 3, w: 56, style: 'solid', hit: HIT({ r: 2.6 }) }],
    ['crack', 0, { at: 'front:1.6', len: 2.4, n: 5, radial: true, life: 1 }],
    ['ring', 0.35, { at: 'front:1.6', r: 2, w: 40, style: 'dash', hit: HIT({ r: 2 }), shake: [7, 0.15] }],
    ['text', 0.36, { at: 'front:1.6,2.6', txt: '×2' }]], { proc: 1 });
  def(32, 'a3', '', 'rage', [
    ['ring', -0.05, { at: 'head', ground: false, r: 5, r0: 0.5, w: 60, style: 'wave', life: 0.7, rep: [3, 0.15] }],
    ['hit', 0.05, { ids: [0, 1, 2], hit: { pullBy: 1.6, st: ['weak', 2.5] } }],
    ['aura', 0.1, { kind: 'rage', r: 1.6, life: 1.6, arrows: true, pal: 'gold' }],
    ['shake', 0, { amp: 8, dur: 0.35 }]]);
  def(36, 'a3', '', 'earth', [
    ['grow', -0.4, { to: 1.45, dur: 0.3, hold: 1.4, back: 0.3 }],
    ['dust', -0.1, { at: 'feet', n: 8, size: 100 }],
    ['wave', 0, { at: 'front:1.4', kind: 'shock', len: 6, h: 380, speed: 2600, hit: { knock: 0.3 } }],
    ['crack', 0, { at: 'front:1.4', len: 5, n: 2, life: 1.2 }],
    ['shake', 0, { amp: 14, dur: 0.35 }],
    ['text', 0.2, { at: 'top', txt: '×1.5', pal: 'earth' }]], { stop: 0.12 });
  def(37, 'a3', '', 'lava', [
    ['crack', 0, { at: 'front:1.4', len: 5.5, n: 2, life: 2.6 }],
    ['nova', 0.05, { at: 'front:1.4', mode: 'line', len: 5.5, n: 9, spr: 'flame', size: 60, life: 1.6, sweep: 0.3, hit: LINE(5.5, { tint: 'fire' }) }]], { proc: 1 });
  def(39, 'a3', '', 'sand', [
    ['ring', 0, { at: 'front:1.6', r: 2.6, w: 44, style: 'dash' }],
    ['ring', 0.06, { at: 'front:1.6', r: 4.4, w: 70, style: 'solid', hit: HIT({ r: 3.6 }) }],
    ['text', 0.1, { at: 'front:1.6,2.4', txt: '+30%', pal: 'sand' }],
    ['dust', 0.02, { at: 'front:1.6', n: 8, size: 90 }]], { proc: 1 });
  def(208, 'a3', '', 'earth', [
    ['nova', 0, { at: 'front:1.5', r: 2.2, n: 12, spr: 'rock', size: 70, life: 0.7, hit: HIT({ r: 3.4, st: ['weak', 1.2] }) }],
    ['ring', 0, { at: 'front:1.5', r: 4, w: 46, style: 'wave' }],
    ['shake', 0, { amp: 12, dur: 0.3 }]]);
  def(209, 'a2>a3', '', 'sand', [
    ['dash', -0.1, { dx: 5, dur: 0.3, hold: 0.55, back: 0.3 }],
    ['speed', -0.05, { at: 'chest', dir: -1, n: 7, len: 3 }],
    ['dust', 0, { at: 'feet', n: 6, size: 80, rep: [3, 0.1] }],
    ['hit', 0.05, { ids: [0, 1, 2], hit: { knock: 0.4, st: ['stun', 0.6] } }],
    ['burst', 0.05, { at: 'tAll', style: 'pop', r: 150, n: 7 }],
    ['ring', 0, { h: 2, at: 'feet', r: 2.4, w: 50, style: 'spike', hit: HIT({ r: 2 }) }],
    ['crack', 0, { h: 2, at: 'feet', len: 1.8, n: 5, radial: true }]]);
  def(210, 'idle', '', 'lava', [
    ['orbit', 0, { at: 'chest', spr: 'fist', n: 3, r: 1.3, size: 60, speed: 4, life: 1.8 }],
    ['aura', 0, { kind: 'flame', r: 1.6, life: 1.8, arrows: true }],
    ['icon', 0.2, { at: 'top', kind: 'crack', size: 110, life: 1.2, lift: 60 }]]);
  def(211, 'a2', '', 'steel', [
    ['slash', 0, { at: 'swing', r: 600, a0: 200, a1: -20, th: 170, sy: 0.6, pal: 'phys', hit: ALL({ st: ['down', 1.5] }), shake: [9, 0.2] }],
    ['wave', 0.02, { at: 'front:1.4', kind: 'wind', len: 5, h: 300, speed: 3200, pal: 'phys' }]]);
  def(212, 'a3', '', 'earth', [
    ['wave', 0, { at: 'front:1.2', kind: 'shock', len: 7.6, h: 520, speed: 3600, hit: { lift: 0.4 } }],
    ['crack', 0, { at: 'front:1.2', len: 7.6, n: 1, life: 1.6 }],
    ['shake', 0, { amp: 12, dur: 0.3 }]]);
  def(213, 'idle', '_sh', 'steel', [
    ['shield', 0, { at: 'front:1', kind: 'hex', r: 1.6, life: 2.2 }],
    ['proj', 0.25, { from: 't1', to: 'front:1.1,1.8', spr: 'arrow', size: 40, speed: 2600, nohit: true, groundfx: false, endfx: [{ type: 'burst', style: 'spike', r: 130, n: 8 }] }],
    ['proj', 0.45, { from: 'front:1.1,1.8', to: 't1', spr: 'arrow', size: 40, speed: 2600, pal: 'gold', hit: {} }]]);

  // ======================= กิ้งก่า (lizard): bow, poison, leaf camouflage =======================
  def(40, 'a1', '_bow', 'leaf', [
    ['debris', -1.3, { at: 'chest', spr: 'leaf', n: 10, size: 40, speed: 700, grav: 300, life: 0.8 }],
    ['fade', -1.25, { to: 0.22, dur: 0.25, hold: 0.8, back: 0.15 }],
    ['icon', -1.2, { at: 'top', kind: 'eye', size: 120, life: 1.0, lift: 40 }],
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'arrow', size: 46, speed: 3600, trail: 'none', hit: {}, hitfx: [{ type: 'burst', style: 'kapow', r: 220, n: 10, pal: 'gold' }, { type: 'text', txt: '+50%', size: 110 }] }]], { proc: 1, pre: 1.0 });
  def(41, 'a2', '_bow', 'steel', [
    ['burst', -0.02, { at: 'hand_b', style: 'pop', r: 70, n: 6, debris: false }],
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'arrow', size: 40, speed: 4200, trail: 'ribbon', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 120, n: 6 }] }]]);
  def(42, 'a3', '_bow', 'leaf', [
    ['charge', -0.4, { at: 'hand_b', spr: 'leaf', n: 12, life: 0.38 }],
    ['proj', 0, { from: 'hand_b', to: 'front:9,2.2', spr: 'arrow', size: 70, speed: 4600, pierce: true, trail: 'ribbon', hit: { knock: 0.3 }, hitfx: [{ type: 'burst', style: 'spike', r: 160, n: 8 }] }],
    ['speed', 0, { at: 'chest', dir: -1, n: 8, len: 3 }],
    ['ring', 0, { at: 'hand_b', ground: false, r: 1.1, r0: 0.2, w: 30, life: 0.3 }]]);
  def(43, 'a1', 'throw', 'charm', [
    ['chain', 0, { from: 'head', ids: [0], kind: 'tether', life: 0.35, hitfx: false, hit: { pull: 420 } }],
    ['burst', 0.02, { at: 't1.head', style: 'pop', r: 110, n: 6, debris: false }],
    ['dash', 0.3, { dx: -1.4, dy: 0.7, dur: 0.25, hold: 0.4, back: 0.3, lines: false }]]);
  def(44, 'a3', '_bow', 'poison', [
    ['proj', -0.02, { from: 'hand_b', to: 'sky:1.5,7', spr: 'arrow', size: 46, speed: 4000, nohit: true, groundfx: false, trail: 'ribbon' }],
    ['glyph', 0.1, { at: 't2.feet', r: 1.8, style: 'tri', life: 1.6 }],
    ['rain', 0.25, { at: 't2.feet', r: 1.6, spr: 'arrow', size: 38, n: 6, every: 0.18, fall: 0.3, slant: 0, hgt: 1900, hit: { st: ['poison', 2] }, hitfx: [{ type: 'burst', style: 'splat', r: 100, n: 7, debris: false }] }],
    ['zone', 0.4, { at: 't2.feet', kind: 'poison', r: 1.8, life: 1.6 }]]);
  def(45, 'a2', '_bow', 'poison', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'needle', size: 40, speed: 3800, trail: 'dots', hit: { st: ['poison', 2.5] }, hitfx: [{ type: 'burst', style: 'splat', r: 130, n: 8 }] }],
    ['debris', 0.05, { at: 't1', spr: 'bubble', n: 8, size: 34, speed: 600, grav: -400, life: 0.9 }],
    ['text', 0.1, { at: 't1.head', txt: '×99', size: 130 }]], { proc: 1 });
  def(46, 'walk', '_bow', 'leaf', [
    ['fade', -0.25, { to: 0.15, dur: 0.12, hold: 1.4, back: 0.2 }],
    ['dust', -0.25, { at: 'feet', pal: 'leaf', n: 6, size: 60 }],
    ['dash', -0.1, { dx: 2, dur: 1.2, hold: 0.2, back: 0.3, lines: false, dust: false }],
    ['icon', 0, { at: 'top', kind: 'clock', size: 110, life: 1.2, lift: 40 }]], { proc: 1 });
  def(47, 'a2', '_bow', 'leaf', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'arrow', size: 42, speed: 4000, hit: { st: ['root', 1.2] }, hitfx: [{ type: 'nova', at: 't1.feet', r: 0.5, n: 7, spr: 'thorn', size: 50, life: 1.1 }] }],
    ['text', 0.02, { at: 't1.head', txt: '5', size: 140 }]], { proc: 1 });
  def(48, 'a3', '_bow', 'poison', [
    ['glyph', -0.1, { at: 't2.feet', r: 2.6, style: 'eye', life: 2.6, spin: 0.6 }],
    ['zone', 0, { at: 't2.feet', kind: 'poison', r: 2.6, life: 2.2, tick: 0.35, hit: { st: ['slow', 1], tint: 'poison' } }],
    ['status', 0.1, { at: 'tAll', kind: 'poison', life: 2.2 }],
    ['burst', 2.1, { at: 't2', style: 'kapow', r: 420, n: 14, hit: ALL({ knock: 0.5, lift: 0.5 }), flash: 0.35, debris: { spr: 'bubble', n: 10, size: 50 } }],
    ['ring', 2.1, { at: 't2.feet', r: 4, w: 70 }],
    ['shake', 2.1, { amp: 16, dur: 0.35 }]], { stop: 0.1 });
  def(49, 'idle', '_bow', 'teal', [
    ['ring', 0, { at: 'feet', r: 3.6, w: 40, style: 'dash', life: 0.8 }],
    ['summon', 0, { at: 'ally', kind: 'ally', size: 500, life: 1.6, ring: false }],
    ['fade', 0.1, { to: 0.25, dur: 0.25, hold: 1.0, back: 0.2 }],
    ['debris', 0.05, { at: 'chest', spr: 'leaf', pal: 'leaf', n: 8, size: 36, speed: 800, grav: 300 }],
    ['debris', 0.05, { at: 'ally', spr: 'leaf', pal: 'leaf', n: 8, size: 36, speed: 800, grav: 300 }]], { proc: 1 });
  def(50, 'a2', '_bow', 'poison', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'arrow', size: 40, speed: 4000, hit: {}, hitfx: [{ type: 'burst', style: 'splat', r: 220, n: 9 }] }],
    ['icon', 0.08, { at: 't1.head', kind: 'skull', size: 120, life: 0.7, lift: 300 }],
    ['proj', 0.15, { from: 't1', to: 't2', spr: 'bubble', size: 40, speed: 1500, motion: 'arc', trail: 'dots', hit: { st: ['poison', 2] }, hitfx: [{ type: 'burst', style: 'splat', r: 130, n: 7, debris: false }] }],
    ['proj', 0.15, { from: 't1', to: 't3', spr: 'bubble', size: 40, speed: 1700, motion: 'arc', trail: 'dots', hit: { st: ['poison', 2] }, hitfx: [{ type: 'burst', style: 'splat', r: 130, n: 7, debris: false }] }]], { proc: 1 });
  def(51, 'hurt', '_bow', 'leaf', [
    ['icon', -0.15, { at: 'head', kind: 'chains', size: 130, life: 0.3 }],
    ['ghost', 0.05, { from: 'feet', to: 'feet', n: 1, life: 0.7 }],
    ['dash', 0.06, { dx: 1.2, dur: 0.15, hold: 0.4, back: 0.3, lines: false }],
    ['debris', 0.06, { at: 'head', spr: 'chain', pal: 'steel', n: 6, size: 30, speed: 1200 }],
    ['burst', 0.06, { at: 'chest', style: 'pop', r: 180, n: 8, debris: false }]], { proc: 1 });
  def(52, 'a3', '_bow', 'gold', [
    ['charge', -0.4, { at: 'hand_b', spr: 'star', n: 12, life: 0.38 }],
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'spear', size: 70, speed: 5000, trail: 'ribbon', hit: { knock: 1.2 }, hitfx: [{ type: 'burst', style: 'kapow', r: 340, n: 14, flash: 0.3 }, { type: 'text', txt: '!!', size: 170 }], shakeHit: [14, 0.3] }],
    ['speed', 0, { at: 'chest', dir: -1, n: 10, len: 3.4 }]], { stop: 0.12 });
  def(54, 'a2', '_bow', 'wind', [
    ['dash', -0.3, { dx: -1.4, dur: 0.12, hold: 0.25, back: 0.3, dy: 0.2 }],
    ['ghost', -0.3, { from: [0, 0], to: [-336, 0], n: 3, life: 0.35 }],
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'arrow', size: 40, count: 2, gap: 0.08, speed: 4000, hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 120, n: 6 }] }]], { proc: 1 });
  def(55, 'a2', '_bow', 'blood', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'arrow', size: 44, speed: 4200, pal: 'steel', hit: { st: ['bleed', 2] }, hitfx: [{ type: 'burst', style: 'kapow', r: 200, n: 10, pal: 'gold' }, { type: 'debris', spr: 'drop', n: 8, size: 30, speed: 1100, pal: 'blood' }] }]], { proc: 1 });
  def(56, 'a3', '_bow', 'bolt', [
    ['charge', -0.4, { at: 'hand_b', spr: 'lightning', n: 10, life: 0.38 }],
    ['proj', 0, { from: 'hand_b', to: 'front:9,2.3', spr: 'comet', size: 120, speed: 3600, pierce: true, trail: 'ribbon', hit: { st: ['shock', 2] }, hitfx: [{ type: 'burst', style: 'spike', r: 200, n: 10 }] }],
    ['summon', 0.02, { at: 'front:2.2,1.4', kind: 'dragon', size: 560, life: 0.55, ring: false }],
    ['bolt', 0.45, { at: 'tAll', rep: [3, 0.22], hit: { st: ['shock', 1.2] } }],
    ['flash', 0.9, { a: 0.3 }],
    ['shake', 0.45, { amp: 12, dur: 0.6 }]], { stop: 0.12 });
  def(57, 'a1', '_bow', 'rage', [
    ['glyph', -0.15, { at: 't1.feet', r: 0.9, style: 'eye', life: 1.6 }],
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'arrow', size: 42, speed: 4000, pal: 'steel', hit: {}, hitfx: [{ type: 'burst', style: 'cross', r: 160, n: 4 }, { type: 'text', txt: '+20%', size: 110 }] }]], { proc: 1 });
  def(59, 'a2', '_bow', 'leaf', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'arrow', size: 40, count: 2, spread: 10, speed: 4000, hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 110, n: 6 }, { type: 'debris', spr: 'leaf', n: 6, size: 30, speed: 1000 }] }],
    ['text', 0.02, { at: 'hand_b', txt: '+1', size: 120 }]], { proc: 1 });
  def(214, 'a2', '_bow', 'leaf', [
    ['proj', 0, { from: 'hand_b', to: 'each', spr: 'arrow', size: 44, count: 3, speed: 3800, trail: 'ribbon', hit: {}, hitfx: [{ type: 'burst', style: 'flower', r: 130, n: 6 }] }]]);
  def(215, 'a1', 'throw', 'leaf', [
    ['proj', 0, { from: 'hand', to: 't2.feet', spr: 'thorn', size: 40, count: 5, spread: 30, speed: 1800, motion: 'arc', nohit: true, groundfx: false }],
    ['scatter', 0.35, { at: 't2.feet', n: 7, gapm: 0.5, spr: 'thorn', size: 44, life: 2.2 }],
    ['hit', 0.4, { ids: [1], hit: { st: ['slow', 2] } }],
    ['status', 0.4, { ids: [0, 1, 2], kind: 'poison', life: 2 }]]);
  def(216, 'a3', '_bow', 'acid', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'shell', size: 46, speed: 3200, motion: 'arc', hit: { st: ['stun', 1.2] }, hitfx: [{ type: 'burst', style: 'splat', r: 260, n: 10, hit: HIT({ r: 1.4, st: ['poison', 2] }) }, { type: 'debris', spr: 'lightning', pal: 'bolt', n: 5, size: 34 }] }]]);
  def(217, 'a1', 'throw', 'leaf', [
    ['proj', 0, { from: 'hand', to: 'front:4,0', spr: 'thorn', size: 40, count: 3, spread: 40, speed: 1600, motion: 'arc', nohit: true, groundfx: false }],
    ['scatter', 0.3, { pts: [[700, 0], [1130, 0], [1560, 0]], spr: 'thorn', size: 60, life: 1.8, pop: 0.35, popfx: { type: 'nova', r: 0.55, n: 8, spr: 'thorn', size: 60, life: 1.2 }, hit: { st: ['cage', 2] } }]]);
  def(218, 'a1', '_bow', 'rage', [
    ['proj', 0, { from: 'hand_b', to: 't2', spr: 'needle', size: 34, speed: 4200, trail: 'none', hit: { st: ['prey', 3] }, hitfx: [{ type: 'burst', style: 'pop', r: 110, n: 6, debris: false }] }],
    ['text', 0.1, { at: 't2.head', txt: '+25%', size: 110 }]]);
  def(219, 'a3', '_bow', 'acid', [
    ['proj', 0, { from: 'hand_b', to: 'front:9,2.2', spr: 'arrow', size: 64, speed: 4400, pierce: true, trail: 'dots', hit: { st: ['crack', 2] }, hitfx: [{ type: 'burst', style: 'splat', r: 150, n: 8, debris: { spr: 'drop', n: 5 } }] }]]);

  // ======================= สาวกระต่าย (rabbit): gun, potions, gold =======================
  def(60, 'idle', '', 'mint', [
    ['dash', 0, { dx: -1.1, dy: 0.7, dur: 0.24, hold: 0.06, back: 9, lines: false }],
    ['burst', 0, { at: 'feet', style: 'pop', r: 140, n: 6, debris: false }],
    ['dash', 0.3, { dx: -2.2, dy: 0.7, dur: 0.24, hold: 0.3, back: 0.35, lines: false }],
    ['burst', 0.3, { at: 'feet', style: 'pop', r: 140, n: 6, debris: false }],
    ['text', 0.35, { at: 'top', txt: '×2', size: 130 }]], { proc: 1 });
  def(61, 'a1', '_bow', 'gold', [
    ['burst', 0, { at: 'hand_b', style: 'star', r: 90, n: 6, debris: false }],
    ['proj', 0, { from: 'hand_b', to: 't3', spr: 'bullet', size: 34, speed: 5200, trail: 'none', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 110, n: 6 }] }],
    ['speed', 0.02, { at: 'front:3.5,2.2', dir: -1, n: 4, len: 4 }]]);
  def(62, 'a3', '_bow', 'gold', [
    ['status', -0.4, { ids: [1], kind: 'mark', life: 0.6 }],
    ['charge', -0.4, { at: 'hand_b', spr: 'star', n: 10, life: 0.38 }],
    ['proj', 0, { from: 'hand_b', to: 't2', spr: 'bullet', size: 44, speed: 5600, trail: 'ribbon', hit: { knock: 0.5 }, hitfx: [{ type: 'burst', style: 'kapow', r: 260, n: 12 }] }],
    ['burst', 0, { at: 'hand_b', style: 'star', r: 120, n: 8, debris: false }]]);
  def(63, 'a3', '_bow', 'fire', [
    ['proj', 0, { from: 'hand_b', to: 't2.feet', spr: 'shell', size: 70, speed: 2600, motion: 'arc', trail: 'puff', hit: {}, hitfx: [{ type: 'burst', style: 'kapow', r: 380, n: 14, hit: HIT({ r: 1.8, knock: 0.6, lift: 0.4 }), flash: 0.3 }, { type: 'ring', at: 't2.feet', r: 2.6, w: 60 }], shakeHit: [12, 0.3] }],
    ['burst', 0, { at: 'hand_b', style: 'kapow', r: 200, n: 10, pal: 'ember', debris: { spr: 'puff', pal: 'ink', n: 5, size: 60, grav: -200 } }],
    ['dash', 0.02, { dx: -1.4, dur: 0.18, hold: 0.25, back: 0.35, lines: false }]]);
  def(64, 'a1', '_bow', 'acid', [
    ['summon', -0.3, { at: 'ally', kind: 'ally', size: 520, pal: 'heal', life: 1.8, ring: false }],
    ['proj', 0, { from: 'hand_b', to: 'ally', spr: 'bullet', size: 34, speed: 2400, motion: 'arc', pal: 'heal', trail: 'dots', endfx: [{ type: 'heal', n: 5, kind: 'plus' }] }],
    ['proj', 0.15, { from: 'hand_b', to: 'ally', spr: 'bullet', size: 34, speed: 2400, motion: 'arc', pal: 'gold', trail: 'dots', endfx: [{ type: 'icon', kind: 'up', size: 120, life: 0.8 }] }],
    ['proj', 0.3, { from: 'hand_b', to: 't1', spr: 'bullet', size: 36, speed: 3600, hit: { st: ['crack', 2] }, hitfx: [{ type: 'burst', style: 'splat', r: 160, n: 8 }] }]]);
  def(65, 'a2', '_bow', 'acid', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'bullet', size: 34, speed: 3800, hit: {}, hitfx: [{ type: 'burst', style: 'splat', r: 150, n: 8 }] }],
    ['zone', 0.12, { at: 't1.feet', kind: 'acid', r: 1.4, life: 1.8, tick: 0.5, hit: { tint: 'acid' } }]], { proc: 1 });
  def(66, 'a2', '_bow', 'charm', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'bubble', size: 40, speed: 3400, hit: { st: ['sticky', 2] }, hitfx: [{ type: 'burst', style: 'splat', r: 170, n: 7, debris: false }] }],
    ['status', 0.1, { ids: [0], kind: 'slow', life: 2 }]], { proc: 1 });
  def(68, 'a3', '_bow', 'heal', [
    ['summon', 0, { at: 'front:1.4', kind: 'table', size: 420, life: 2.6, glyph: 'cog' }],
    ['zone', 0.1, { at: 'front:0.4', kind: 'water', r: 2.8, life: 2.4 }],
    ['heal', 0.3, { at: 'feet', n: 6, kind: 'plus', rep: [3, 0.6] }],
    ['summon', 0.1, { at: 'ally', kind: 'ally', size: 500, life: 2.2, ring: false }],
    ['icon', 0.3, { at: 'top', kind: 'shield', size: 120, life: 1.6, lift: 60 }]]);
  def(69, 'a2', '_bow', 'acid', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'bullet', size: 36, speed: 3800, hit: { st: ['petrify', 1.6] }, hitfx: [{ type: 'burst', style: 'splat', r: 150, n: 8 }, { type: 'debris', spr: 'rock', pal: 'steel', n: 6, size: 30 }] }]], { proc: 1 });
  def(72, 'a2', '_bow', 'gold', [
    ['burst', 0, { at: 'hand_b', style: 'kapow', r: 200, n: 10, debris: false }],
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'shell', size: 22, count: 5, spread: 24, speed: 3200, trail: 'none', hit: { knock: 0.3 }, hitfx: [{ type: 'burst', style: 'spike', r: 80, n: 5, debris: false }] }],
    ['debris', 0.05, { at: 'hand_b', spr: 'bullet', n: 1, size: 20, speed: 600, dir: 2.2, spread: 0.2 }]]);
  def(73, 'a3', '_bow', 'gold', [
    ['proj', 0, { from: 'hand_b', to: 'front:6,2', spr: 'bullet', size: 30, count: 4, spread: 36, speed: 3400, pierce: true, hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 90, n: 5, debris: false }] }],
    ['proj', 0, { from: 'hand_b', to: 'front:-6,2', spr: 'bullet', size: 30, count: 4, spread: 36, speed: 3400, nohit: true, groundfx: false }],
    ['ring', 0, { at: 'chest', ground: false, r: 1.5, r0: 0.3, w: 40, life: 0.35 }]], { proc: 1, skill: 1 });
  def(75, 'a2', '_bow', 'gold', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'bullet', size: 34, speed: 3800, pal: 'steel', hit: {}, hitfx: [{ type: 'burst', style: 'pop', r: 140, n: 7 }] }],
    ['icon', 0.06, { at: 't1.head', kind: 'skull', size: 110, life: 0.6, lift: 300 }],
    ['debris', 0.1, { at: 't1', spr: 'coin', n: 10, size: 34, speed: 1200, dir: 1.57, spread: 0.9 }],
    ['text', 0.15, { at: 't1.head', txt: '+15%', pal: 'gold' }]], { proc: 1 });
  def(76, 'a1>a2>a1>a2', '_bow', 'gold', [
    ['proj', -0.05, { from: 'hand_b', to: 'rand', spr: 'bullet', size: 30, speed: 4600, trail: 'none', rep: [14, 0.09], hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 90, n: 5, debris: false }] }],
    ['debris', -0.05, { at: 'hand_b', spr: 'shell', n: 1, size: 18, speed: 700, dir: 2.0, spread: 0.4, rep: [14, 0.09] }],
    ['speed', 0, { at: 'chest', dir: -1, n: 6, rep: [3, 0.4] }],
    ['text', 0.6, { at: 'top', txt: '×40', pal: 'gold' }]], { stop: 0.05 });
  def(77, 'a2', '_bow', 'teal', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'bullet', size: 34, speed: 3800, hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 110, n: 6 }] }],
    ['proj', 0.12, { from: 't1', to: 't2', spr: 'bullet', size: 30, speed: 2600, motion: 'bounce', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 100, n: 6 }, { type: 'text', txt: '60%', size: 100 }] }]], { proc: 1 });
  def(78, 'a2', '_bow', 'gold', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'bullet', size: 34, speed: 3800, pal: 'steel', hit: { st: ['slow', 2] }, hitfx: [{ type: 'burst', style: 'kapow', r: 200, n: 10 }, { type: 'text', txt: '!', size: 150 }] }]], { proc: 1 });
  def(79, 'a3', '_bow', 'gold', [
    ['orbit', -0.4, { at: 'hand_b', spr: 'coin', n: 5, r: 0.6, size: 30, speed: 9, life: 0.42 }],
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'coin', size: 50, speed: 4000, trail: 'ribbon', hit: { knock: 0.8 }, hitfx: [{ type: 'burst', style: 'kapow', r: 330, n: 14, flash: 0.25, debris: { spr: 'coin', n: 10, size: 34 } }] }],
    ['text', 0.04, { at: 't1.head', txt: '+200%', size: 150 }]], { proc: 1 });
  def(220, 'a1', '_bow', 'steel', [
    ['proj', 0, { from: 'hand_b', to: 't1.feet', spr: 'bullet', size: 34, speed: 4200, hit: { st: ['slow', 2.5] }, hitfx: [{ type: 'burst', style: 'spike', r: 120, n: 6 }, { type: 'dust', n: 4, size: 60 }] }]]);
  def(221, 'a2', 'throw', 'heal', [
    ['proj', 0, { from: 'hand', to: 't2.feet', spr: 'bottle', size: 60, speed: 1700, motion: 'arc', spin: 12, trail: 'dots', hit: {}, hitfx: [{ type: 'burst', style: 'splat', r: 280, n: 10, hit: HIT({ r: 1.4 }) }, { type: 'debris', spr: 'bubble', n: 8, size: 36, speed: 700, grav: -300 }] }],
    ['heal', 0.45, { at: 'feet', n: 5, kind: 'plus' }]]);
  def(222, 'a1', '_bow', 'heal', [
    ['summon', -0.25, { at: 'ally', kind: 'ally', size: 500, life: 1.8, ring: false }],
    ['icon', -0.2, { at: 'ally.head', kind: 'bubbles', size: 100, life: 0.6, lift: 120 }],
    ['proj', 0, { from: 'hand_b', to: 'ally', spr: 'drop', size: 40, speed: 2600, motion: 'arc', trail: 'dots', endfx: [{ type: 'burst', style: 'flower', r: 220, n: 8, debris: false }, { type: 'heal', n: 6, kind: 'plus' }] }]]);
  def(223, 'a1', '_bow', 'fire', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'fireball', size: 46, speed: 3600, trail: 'puff', hit: { st: ['burn', 2.5], tint: 'fire' }, hitfx: [{ type: 'burst', style: 'kapow', r: 200, n: 10 }] }],
    ['summon', 0.1, { at: 'ally', kind: 'ally', size: 500, pal: 'ember', life: 1.4, ring: false }],
    ['proj', 0.3, { from: 'hand_b', to: 'ally', spr: 'fireball', size: 36, speed: 2600, motion: 'arc', pal: 'ember', endfx: [{ type: 'aura', at: 'ally.feet', kind: 'flame', r: 0.9, life: 1.0 }] }]]);
  def(224, 'a1', '_bow', 'steel', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'bullet', size: 32, count: 3, gap: 0.09, speed: 4400, trail: 'none', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 100, n: 5, debris: false }] }],
    ['proj', 0.3, { from: 'hand_b', to: 't1', spr: 'shell', size: 44, speed: 4400, hit: { knock: 0.9 }, hitfx: [{ type: 'burst', style: 'kapow', r: 220, n: 10 }] }],
    ['burst', 0, { at: 'hand_b', style: 'star', r: 80, n: 5, debris: false, rep: [4, 0.1] }]]);
  def(225, 'a1', '_bow', 'gold', [
    ['summon', 0, { at: 'front:1.3', kind: 'turret', size: 380, life: 2.6, glyph: 'cog', act: { every: 0.35, first: 0.4, hy: 0.62, fx: { type: 'proj', to: 'rand', spr: 'bullet', size: 26, speed: 3800, trail: 'none', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 80, n: 5, debris: false }] } } }]]);

  // ======================= เพนกวินพ่อมด (penguin): staff, ice, mana, stars =======================
  def(80, 'a1', '_st', 'mana', [
    ['proj', 0, { from: 'tip', to: 't1', spr: 'star', size: 44, count: 2, gap: 0.12, speed: 3000, motion: 'wave', trail: 'dots', hit: {}, hitfx: [{ type: 'burst', style: 'star', r: 130, n: 6 }] }],
    ['text', 0.05, { at: 'top', txt: '×2' }]], { proc: 1 });
  def(81, 'a1', '_st', 'mana', [
    ['charge', -0.25, { at: 'tip', spr: 'orb', n: 6, life: 0.24 }],
    ['proj', 0, { from: 'tip', to: 't1', spr: 'orb', size: 40, count: 3, gap: 0.05, speed: 2600, motion: 'home', trail: 'ghost', hit: {}, hitfx: [{ type: 'burst', style: 'pop', r: 120, n: 6, debris: false }] }]]);
  def(82, 'a2', '_st', 'snow', [
    ['proj', 0, { from: 'tip', to: 't2', spr: 'puff', size: 70, speed: 2200, motion: 'arc', spin: 6, trail: 'dots', hit: { st: ['slow', 2], tint: 'ice' }, hitfx: [{ type: 'burst', style: 'pop', r: 320, n: 10, hit: HIT({ r: 1.8, st: ['slow', 2], tint: 'ice' }), debris: { spr: 'flake', pal: 'ice', n: 10, size: 34 } }, { type: 'ring', at: 't2.feet', r: 2.2, w: 50, pal: 'ice' }] }]]);
  def(83, 'idle', '_st', 'mana', [
    ['glyph', -0.15, { at: 'feet', r: 1.8, style: 'moon', life: 1.8 }],
    ['charge', 0, { at: 'chest', spr: 'orb', n: 10, life: 0.5, rep: [3, 0.45] }],
    ['text', 1.3, { at: 'head', txt: '+30%' }]]);
  def(84, 'a3', '_st', 'star', [
    ['glyph', -0.1, { at: 't2.feet', r: 2.6, style: 'star', life: 2.2 }],
    ['rain', 0.05, { at: 't2.feet', r: 2.2, spr: 'star', size: 70, n: 6, every: 0.28, fall: 0.42, slant: -0.4, hgt: 2100, hit: { r: 0.9 }, hitfx: [{ type: 'burst', style: 'star', r: 220, n: 10, debris: { spr: 'star', n: 4, size: 30 } }] }],
    ['shake', 0.5, { amp: 8, dur: 1.2 }]]);
  def(85, 'idle', '_st', 'star', [
    ['dash', 0, { dx: 3.4, blink: true, hold: 0.6, back: 0.001, style: 'star', spr: 'star' }],
    ['speed', 0, { at: [400, 500], dir: -1, n: 5, len: 3 }]], { proc: 1 });
  def(86, 'a1', '_st', 'mana', [
    ['proj', 0, { from: 'tip', to: 't1', spr: 'orb', size: 44, speed: 2800, trail: 'ghost', hit: { st: ['weak', 2], tint: 'mana' }, hitfx: [{ type: 'burst', style: 'spike', r: 150, n: 8 }] }],
    ['ring', 0.1, { at: 't1.feet', r: 1, w: 40, style: 'rune', life: 1 }],
    ['text', 0.12, { at: 't1.head', txt: '+12%' }]], { proc: 1 });
  def(87, 'idle', '_st', 'teal', [
    ['glyph', -0.1, { at: 'feet', r: 1.7, style: 'star', life: 1.9 }],
    ['aura', 0, { kind: 'mana', r: 1.7, life: 2.2, arrows: true }],
    ['summon', 0, { at: 'ally', kind: 'ally', size: 480, life: 2.0, ring: false }],
    ['proj', 0.3, { from: 'chest', to: 'ally', spr: 'orb', size: 30, count: 3, gap: 0.15, speed: 1400, motion: 'arc', trail: 'dots', pal: 'mana' }]], { proc: 1, aura: 1 });
  def(88, 'a3', '_st', 'shadow', [
    ['glyph', -0.2, { at: 't2.feet', r: 2.4, style: 'cog', life: 2.6 }],
    ['vortex', 0, { at: 't2.feet', r: 2.8, life: 2.2, tick: 0.3, hit: { tint: 'shadow' } }],
    ['orbit', 0, { at: 't2', spr: 'star', n: 6, r: 1.4, size: 30, speed: -7, life: 2.2, pal: 'dream' }],
    ['burst', 2.1, { at: 't2', style: 'kapow', r: 480, n: 16, hit: ALL({ knock: 1, lift: 0.6 }), flash: 0.35, debris: { spr: 'star', n: 12, size: 40 } }],
    ['ring', 2.1, { at: 't2.feet', r: 4.5, w: 80, style: 'double' }],
    ['shake', 2.1, { amp: 18, dur: 0.4 }]], { stop: 0.1 });
  defFrom(89, 84, { proc: 1 }, [
    ['meteor', 1.75, { at: 't2.feet', spr: 'star', size: 200, fall: 0.5, slant: -0.4, hgt: 2300, hit: { r: 2.4, knock: 0.8, lift: 0.5 }, hitfx: [{ type: 'burst', style: 'star', r: 460, n: 14, flash: 0.3, debris: { spr: 'star', n: 10, size: 46 } }, { type: 'ring', at: 't2.feet', r: 4.6, w: 80 }], shakeHit: [16, 0.4] }]]);
  def(91, 'a1', '_st', 'mana', [
    ['charge', -0.25, { at: 'tip', spr: 'orb', n: 8, life: 0.24 }],
    ['proj', 0, { from: 'tip', to: 'each', spr: 'orb', size: 34, count: 5, gap: 0.04, speed: 2600, motion: 'home', trail: 'ghost', hit: {}, hitfx: [{ type: 'burst', style: 'pop', r: 100, n: 5, debris: false }] }],
    ['text', 0.05, { at: 'top', txt: '×5' }]], { proc: 1 });
  def(92, 'a3', '_st', 'ice', [
    ['zone', 0, { at: 't2.feet', kind: 'frost', r: 2.6, life: 3, tick: 0.5, hit: { st: ['slow', 1] } }],
    ['rain', 0, { at: 't2.feet', r: 2.6, spr: 'flake', size: 30, n: 16, every: 0.15, fall: 0.6, slant: -0.6, hgt: 1600, hitfx: [] }],
    ['hit', 2.3, { ids: [0, 1, 2], hit: { st: ['freeze', 1.2] } }],
    ['debris', 2.3, { at: 't2', spr: 'shard', n: 8, size: 40, speed: 900 }]]);
  def(93, 'hurt', '_st', 'ice', [
    ['shield', -0.2, { kind: 'ice', r: 2.4, life: 1.4 }],
    ['proj', -0.12, { from: 't1', to: 'chest', spr: 'arrow', size: 38, speed: 3000, pal: 'steel', nohit: true, groundfx: false, endfx: [{ type: 'burst', style: 'spike', r: 120, n: 7, pal: 'ice' }] }],
    ['status', 0.1, { ids: [0], kind: 'slow', life: 2 }]], { proc: 1 });
  def(94, 'a1', '_st', 'snow', [
    ['summon', 0, { at: 'front:1.6', kind: 'snowman', size: 420, life: 2.2, glyph: 'cog' }],
    ['status', 0.15, { at: 'tAll', kind: 'taunt', life: 1.8 }],
    ['burst', 2.0, { at: 'front:1.6,1.2', style: 'pop', r: 360, n: 12, hit: HIT({ r: 2, st: ['slow', 1.5], tint: 'ice' }), debris: { spr: 'flake', pal: 'ice', n: 10, size: 36 } }]], { proc: 1, skill: 1 });
  def(95, 'hurt', '_st', 'ice', [
    ['block', 0, { life: 1.8 }],
    ['heal', 0.3, { at: 'feet', n: 6, kind: 'plus', rep: [2, 0.6] }],
    ['text', 0.2, { at: 'top', txt: '+20%', pal: 'heal' }]], { proc: 1 });
  def(96, 'a3', '_st', 'ice', [
    ['charge', -0.4, { at: 'chest', spr: 'flake', n: 12, life: 0.38 }],
    ['nova', 0, { at: 'feet', r: 2.4, n: 16, spr: 'crystal', size: 110, life: 1.0, hit: ALL({ st: ['freeze', 2] }) }],
    ['ring', 0, { at: 'feet', r: 7, w: 80, style: 'spike' }],
    ['flash', 0, { a: 0.4 }],
    ['zone', 0.3, { at: 'front:3', kind: 'ice', r: 5, life: 2.6, tick: 0.6, hit: {} }],
    ['shake', 0, { amp: 14, dur: 0.35 }]], { stop: 0.12 });
  def(99, 'a1', '_st', 'ice', [
    ['proj', 0, { from: 'tip', to: 't1', spr: 'ice', size: 46, speed: 3200, hit: { st: ['crack', 2] }, hitfx: [{ type: 'burst', style: 'spike', r: 140, n: 8, debris: { spr: 'shard', n: 5 } }] }],
    ['text', 0.1, { at: 't1.head', txt: '-3% ×5', size: 110 }]], { proc: 1 });
  def(226, 'a1', '_st', 'mana', [
    ['chain', 0, { from: 'tip', jumps: 3, kind: 'light', life: 0.4, hit: { st: ['shock', 1.2] } }],
    ['orbit', 0, { at: 'tip', spr: 'orb', n: 3, r: 0.5, size: 26, speed: 9, life: 0.5 }]]);
  def(227, 'idle', '_st', 'ice', [
    ['scatter', 0, { pts: [[-100, 0], [60, 0], [220, 0]], spr: 'flake', size: 50, life: 0.9, pop: 0.6, popfx: { type: 'burst', style: 'spike', r: 200, n: 8 }, hit: {} }],
    ['dash', 0, { dx: 4, blink: true, hold: 0.8, back: 0.001, style: 'spike', spr: 'flake' }]]);
  def(228, 'a3', '_st', 'mana', [
    ['charge', -0.35, { at: 'tip', spr: 'star', n: 10, life: 0.33 }],
    ['proj', 0, { from: 'tip', to: 'front:9,1.8', spr: 'comet', size: 110, speed: 3800, pierce: true, trail: 'ribbon', hit: { knock: 0.4 }, hitfx: [{ type: 'burst', style: 'star', r: 220, n: 10 }] }],
    ['speed', 0.02, { at: 'chest', dir: -1, n: 8, len: 3 }]]);
  def(229, 'a2', '_st', 'mana', [
    ['glyph', -0.1, { at: 't2.feet', r: 1.6, style: 'wave', life: 1.8 }],
    ['vortex', 0, { at: 't2.feet', r: 2.2, life: 1.6, tick: 0.4, hit: {} }]]);
  def(230, 'a2', '_st', 'snow', [
    ['beam', 0, { at: 'tip', len: 5.6, w: 130, kind: 'breath', life: 0.7, hit: ALL({ knock: 0.7, st: ['slow', 2], tint: 'ice' }) }],
    ['debris', 0.05, { at: 'tip', spr: 'flake', pal: 'ice', n: 10, size: 30, speed: 1800, dir: 0, spread: 0.25, grav: 0, life: 0.6 }]]);
  def(231, 'a1', '_st', 'snow', [
    ['tornado', 0, { from: 'front:1.4', to: 'front:7.4', h: 900, w: 360, life: 2.6, spr: 'flake', hit: { lift: 0.6, st: ['slow', 1] } }]]);

  // ======================= แกะน้อย (sheep): staff, holy light, healing =======================
  def(100, 'walk', '_st', 'holy', [
    ['dash', -0.3, { dx: 1.8, dur: 1.2, hold: 0.1, back: 0.3, lines: false, dust: false }],
    ['glyph', -0.3, { at: 'feet', r: 1.2, style: 'tri', life: 1.4, follow: 1 }],
    ['proj', 0, { from: 'tip', to: 't1', spr: 'orb', size: 40, speed: 2600, rep: [2, 0.4], hit: {}, hitfx: [{ type: 'burst', style: 'star', r: 120, n: 6 }] }]], { proc: 1 });
  def(101, 'a1', '_st', 'holy', [
    ['proj', 0, { from: 'tip', to: 't1', spr: 'orb', size: 50, speed: 2800, trail: 'spark', hit: { st: ['shock', 0.8] }, hitfx: [{ type: 'burst', style: 'star', r: 170, n: 8, debris: { spr: 'lightning', pal: 'bolt', n: 4, size: 30 } }] }]]);
  def(102, 'idle', '_st', 'heal', [
    ['glyph', -0.1, { at: 'feet', r: 1.3, style: 'leaf', life: 1.2 }],
    ['heal', 0, { at: 'feet', n: 8, kind: 'leaf' }],
    ['burst', 0.05, { at: 'chest', style: 'flower', r: 220, n: 6, debris: false }]]);
  def(103, 'idle', '_st', 'holy', [
    ['rain', 0, { at: 'feet', r: 1.8, spr: 'feather', size: 40, n: 8, every: 0.08, fall: 0.9, slant: 0.1, hgt: 1400, hitfx: [] }],
    ['aura', 0, { kind: 'holy', r: 1.7, life: 2.2, arrows: true }],
    ['icon', 0.2, { at: 'top', kind: 'shield', size: 120, life: 1.6, lift: 40 }]]);
  def(104, 'a3', '_st', 'heal', [
    ['ring', 0, { at: 'feet', r: 6, w: 70, style: 'wave' }],
    ['summon', -0.2, { at: 'ally', kind: 'ally', size: 500, life: 1.8, ring: false }],
    ['heal', 0.05, { at: 'feet', n: 7, kind: 'plus' }],
    ['heal', 0.05, { at: 'ally.feet', n: 7, kind: 'plus' }],
    ['burst', 0.1, { at: 'ally', style: 'flower', r: 220, n: 7, debris: false }],
    ['debris', 0.1, { at: 'ally.head', spr: 'skull', pal: 'shadow', n: 1, size: 40, speed: 600, dir: 1.57, spread: 0.3 }]]);
  def(105, 'idle', '_st', 'gold', [
    ['heal', 0, { at: 'feet', n: 6, kind: 'plus', pal: 'heal' }],
    ['shield', 0.35, { kind: 'bubble', r: 2.2, life: 1.4 }],
    ['text', 0.4, { at: 'top', txt: '15%' }]], { proc: 1 });
  def(106, 'a1', '_st', 'dream', [
    ['proj', 0, { from: 'tip', to: 't1', spr: 'orb', size: 48, speed: 2600, pal: 'holy', trail: 'spark', hit: { st: ['sleep', 2] }, hitfx: [{ type: 'burst', style: 'star', r: 160, n: 8 }] }],
    ['debris', 0.05, { at: 't1.head', spr: 'note', n: 5, size: 40, speed: 500, grav: -300, life: 1 }],
    ['text', 0.05, { at: 't1.head', txt: '4', size: 130 }]], { proc: 1 });
  def(107, 'idle', '_st', 'holy', [
    ['glyph', -0.1, { at: 'feet', r: 1.8, style: 'eye', life: 2.0 }],
    ['aura', 0, { kind: 'gem', r: 1.7, life: 2.2 }],
    ['icon', 0.1, { at: 'top', kind: 'lightmark', size: 120, life: 1.6, lift: 40 }]], { proc: 1, aura: 1 });
  def(108, 'a3', '_st', 'heal', [
    ['glyph', -0.2, { at: 'front:2', r: 4.5, style: 'leaf', life: 2.8 }],
    ['zone', 0, { at: 'front:2', kind: 'flower', r: 4.2, life: 2.8, tick: 0.5, hit: { tint: 'holy' } }],
    ['pillar', 0.1, { at: 't1.feet', kind: 'light', w: 160, h: 1500, pal: 'holy', life: 0.6, rep: [3, 0.25], each: k => ({ at: ['t1.feet', 't2.feet', 'feet'][k] }) }],
    ['heal', 0.3, { at: 'feet', n: 6, kind: 'leaf', rep: [3, 0.7] }]], { stop: 0.1 });
  def(109, 'idle', '_st', 'holy', [
    ['zone', 0, { at: [-650, 0], kind: 'flower', r: 2.6, life: 2, pal: 'heal' }],
    ['burst', 0.25, { at: 'ally', style: 'flower', r: 300, n: 9, pal: 'heal', debris: { spr: 'petal', n: 8, size: 34 } }],
    ['summon', 0.3, { at: 'ally', kind: 'ally', size: 500, life: 1.7, ring: false }],
    ['text', 0.5, { at: 'ally.head', txt: '30%', pal: 'heal' }]], { proc: 1 });
  defFrom(110, 103, { proc: 1 }, [
    ['ring', 0, { at: 'feet', r: 3.4, w: 50, style: 'rune', life: 1 }],
    ['text', 0.3, { at: 'top', txt: '+50%' }]]);
  def(111, 'a3', '_st', 'water', [
    ['rain', 0, { at: [-450, 0], r: 2.6, spr: 'drop', size: 34, n: 12, every: 0.06, fall: 0.5, slant: 0, hgt: 1500, hitfx: [{ type: 'burst', style: 'splat', r: 60, n: 5, debris: false }] }],
    ['summon', -0.2, { at: 'ally', kind: 'ally', size: 500, life: 1.8, ring: false, pal: 'heal' }],
    ['debris', 0.3, { at: 'ally.head', spr: 'skull', pal: 'shadow', n: 3, size: 34, speed: 700, dir: 1.57, spread: 0.6 }],
    ['icon', 0.3, { at: 'top', kind: 'shield', size: 110, life: 1.2, lift: 40 }]], { proc: 1 });
  def(112, 'a2', '_st', 'holy', [
    ['proj', 0, { from: 'tip', to: 'front:9,2', spr: 'spear', size: 80, speed: 4200, pierce: true, trail: 'ribbon', hit: { st: ['light', 2.5] }, hitfx: [{ type: 'burst', style: 'cross', r: 170, n: 4 }] }],
    ['speed', 0, { at: 'chest', dir: -1, n: 6 }]]);
  def(113, 'idle', '_st', 'rage', [
    ['glyph', -0.1, { at: 'feet', r: 1.7, style: 'tri', life: 2.0 }],
    ['aura', 0, { kind: 'sword', r: 1.7, life: 2.2, arrows: true }]], { proc: 1, aura: 1 });
  def(114, 'idle', '_st', 'steel', [
    ['glyph', -0.1, { at: 'feet', r: 1.7, style: 'square', life: 2.0 }],
    ['aura', 0, { kind: 'shield', r: 1.7, life: 2.2 }]], { proc: 1, aura: 1 });
  def(115, 'a2', '_st', 'holy', [
    ['proj', 0, { from: 'tip', to: 't1', spr: 'spear', size: 70, speed: 4200, trail: 'ribbon', hit: { st: ['bind', 1.4] }, hitfx: [{ type: 'burst', style: 'cross', r: 150, n: 4 }] }],
    ['link', 0.08, { from: 't1.feet', to: 't1', kind: 'chain', life: 1.2 }]], { proc: 1 });
  def(116, 'a3', '_st', 'holy', [
    ['glyph', -0.15, { at: 't2.feet', r: 3, style: 'star', life: 2.6 }],
    ['rain', 0.05, { at: 't2.feet', r: 2.4, spr: 'sword', size: 70, n: 12, every: 0.16, fall: 0.28, slant: 0, hgt: 2000, hit: { st: ['light', 3] }, hitfx: [{ type: 'burst', style: 'cross', r: 130, n: 4, debris: false }] }],
    ['flash', 0.1, { a: 0.25 }],
    ['shake', 0.2, { amp: 7, dur: 1.6 }]], { stop: 0.1 });
  def(117, 'a2', '_st', 'holy', [
    ['status', -0.3, { ids: [0], kind: 'light', life: 0.5 }],
    ['proj', 0, { from: 'tip', to: 't1', spr: 'orb', size: 40, speed: 3200, hit: {}, hitfx: [{ type: 'burst', style: 'pop', r: 120, n: 6 }] }],
    ['icon', 0.06, { at: 't1.head', kind: 'skull', size: 110, life: 0.6, lift: 300 }],
    ['burst', 0.2, { at: 't1', style: 'star', r: 420, n: 12, hit: HIT({ r: 2 }), flash: 0.25 }],
    ['ring', 0.2, { at: 't1.feet', r: 2.4, w: 60, style: 'rune' }]], { proc: 1 });
  def(118, 'hurt', '_st', 'holy', [
    ['shield', -0.1, { kind: 'hex', r: 2.2, life: 1 }],
    ['proj', -0.15, { from: 't1', to: 'chest', spr: 'orb', size: 34, speed: 2600, pal: 'shadow', nohit: true, groundfx: false }],
    ['proj', 0.05, { from: 'chest', to: 't1', spr: 'shard', size: 40, speed: 3400, hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 130, n: 7 }] }],
    ['text', 0.1, { at: 't1.head', txt: '10%' }]], { proc: 1 });
  def(119, 'a2', '_st', 'holy', [
    ['slash', 0, { at: 'swing', r: 400, a0: 170, a1: -30, th: 140, sy: 0.75, hit: HIT({ r: 1.4, st: ['light', 2] }) }],
    ['stamp', 0, { at: 'front:1.6,2.2', spr: 'axe', size: 130, life: 0.45, rot: -9 }],
    ['text', 0.05, { at: 't1.head', txt: '+40%' }]], { proc: 1, base: 112 });
  def(232, 'a1', '_st', 'heal', [
    ['summon', -0.3, { at: 'ally', kind: 'ally', size: 500, life: 1.6, ring: false }],
    ['proj', 0, { from: 'tip', to: 'ally', spr: 'heart', size: 40, speed: 5000, trail: 'ribbon', endfx: [{ type: 'burst', style: 'star', r: 220, n: 8, debris: false }, { type: 'ring', at: 'ally.feet', r: 1.2, w: 40 }, { type: 'heal', at: 'ally.feet', n: 5, kind: 'plus' }] }]]);
  def(233, 'a1', '_st', 'holy', [
    ['stamp', -0.08, { at: 't1.head', spr: 'book', size: 120, life: 0.45, lift: 60 }],
    ['burst', 0, { at: 't1.head', style: 'kapow', r: 220, n: 10, hit: HIT({ r: 1, st: ['stun', 0.8] }), debris: { spr: 'star', n: 4 } }]]);
  def(234, 'a3', '_st', 'teal', [
    ['ring', 0, { at: 'feet', r: 7, w: 60, style: 'rune', life: 0.7 }],
    ['summon', -0.2, { at: 'ally', kind: 'ally', size: 480, life: 1.6, ring: false }],
    ['debris', 0.1, { at: 'ally.head', spr: 'chain', pal: 'steel', n: 6, size: 30, speed: 1000 }],
    ['debris', 0.1, { at: 'head', spr: 'skull', pal: 'shadow', n: 2, size: 34, speed: 800, dir: 1.57, spread: 0.5 }],
    ['burst', 0.1, { at: 'chest', style: 'star', r: 200, n: 8, debris: false }],
    ['burst', 0.1, { at: 'ally', style: 'star', r: 200, n: 8, debris: false }]]);
  def(235, 'a3', '_st', 'holy', [
    ['glyph', -0.3, { at: 'ally.feet', r: 1.6, style: 'star', life: 1.8 }],
    ['summon', 0, { at: 'ally', kind: 'ally', size: 520, life: 1.8, rise: true, ring: false }],
    ['stamp', 0.1, { at: 'ally.head', spr: 'wing', size: 120, life: 1.2 }],
    ['pillar', 0, { at: 'ally.feet', kind: 'light', w: 240, h: 1800, life: 0.8 }],
    ['text', 0.4, { at: 'ally.head', txt: '40%', pal: 'heal' }]]);
  def(236, 'a2', '_st', 'holy', [
    ['proj', 0, { from: 'tip', to: 't2', spr: 'sword', size: 60, count: 3, spread: 18, speed: 3600, trail: 'ghost', pierce: true, hit: { st: ['light', 2.5] }, hitfx: [{ type: 'burst', style: 'cross', r: 120, n: 4, debris: false }] }]]);
  def(237, 'a3', '_st', 'holy', [
    ['ring', 0, { at: 'feet', ground: false, r: 5, r0: 0.4, w: 70, life: 0.5 }],
    ['ring', 0, { at: 'feet', r: 5.2, w: 60, style: 'double' }],
    ['hit', 0.05, { ids: [0, 1], hit: { knock: 1.2 } }],
    ['flash', 0, { a: 0.3 }]]);

  // ======================= ลิงน้อย (monkey): staff, fire imps, stone golem =======================
  def(120, 'hurt', '_st', 'fire', [
    ['summon', -0.3, { at: 'front:0.9,0.6', kind: 'imp', size: 300, life: 1.6, ring: false }],
    ['link', -0.1, { from: 'chest', to: 'front:0.9,1.4', kind: 'tether', life: 1.2 }],
    ['burst', -0.05, { at: 'chest', style: 'spike', r: 100, n: 6, pal: 'blood', debris: false }],
    ['text', 0.1, { at: 'front:0.9,2.4', txt: '15%' }]], { proc: 1 });
  const impShot = { type: 'proj', to: 'rand', spr: 'ember', size: 30, speed: 2400, trail: 'dots', hit: {}, hitfx: [{ type: 'burst', style: 'pop', r: 90, n: 5, debris: false }] };
  def(121, 'a1', '_st', 'fire', [
    ['summon', 0, { at: 'front:1.2,0.7', kind: 'imp', size: 300, life: 2.6, glyph: 'tri', act: { every: 0.7, first: 0.5, hy: 0.8, fx: impShot } }],
    ['summon', 0.1, { at: 'front:0.3,1.4', kind: 'imp', size: 300, life: 2.5, glyph: 'tri', act: { every: 0.7, first: 0.85, hy: 0.8, fx: impShot } }]]);
  def(122, 'a1', '_st', 'fire', [
    ['proj', 0, { from: 'tip', to: 't1', spr: 'fireball', size: 54, speed: 2800, trail: 'puff', hit: { st: ['burn', 1.5] }, hitfx: [{ type: 'burst', style: 'pop', r: 170, n: 8, debris: { spr: 'ember', n: 6 } }] }]]);
  def(123, 'a2', '_st', 'fire', [
    ['summon', -0.25, { at: 'front:1.4,0.5', kind: 'imp', size: 300, life: 0.5, ring: false }],
    ['proj', -0.02, { from: 'front:1.4,1.6', to: 't1', spr: 'imp', size: 50, speed: 3000, trail: 'puff', hit: {}, hitfx: [{ type: 'burst', style: 'kapow', r: 380, n: 14, hit: HIT({ r: 2, knock: 0.6, st: ['burn', 1.5] }), flash: 0.25, debris: { spr: 'ember', n: 10, size: 40 } }, { type: 'ring', at: 't1.feet', r: 2.4, w: 60 }], shakeHit: [10, 0.25] }]]);
  def(124, 'a1', '_st', 'fire', [
    ['proj', 0, { from: 'tip', to: 'front:8,2.6', spr: 'bird', size: 90, speed: 2600, motion: 'boomer', pierce: true, trail: 'puff', hit: { st: ['burn', 2] }, hitfx: [{ type: 'burst', style: 'spike', r: 160, n: 8 }] }]]);
  def(125, 'a1', '_st', 'fire', [
    ['summon', 0, { at: 'front:1.4,0.4', kind: 'imp', size: 560, life: 2.4, glyph: 'star', act: { every: 0.8, first: 0.6, hy: 0.9, fx: { type: 'proj', to: 'each', count: 3, spr: 'fireball', size: 40, speed: 2200, trail: 'dots', hit: { st: ['burn', 1] }, hitfx: [{ type: 'burst', style: 'pop', r: 110, n: 6, debris: false }] } } }]], { proc: 1 });
  def(126, 'a1', '_st', 'ember', [
    ['proj', 0, { from: 'tip', to: 't1', spr: 'fireball', size: 46, speed: 2800, pal: 'fire', hit: { st: ['burn', 3], tint: 'fire' }, hitfx: [{ type: 'burst', style: 'pop', r: 150, n: 7 }] }],
    ['nova', 0.08, { at: 't1.feet', r: 0.45, n: 8, spr: 'flame', size: 70, life: 1.6, pal: 'fire' }],
    ['text', 0.1, { at: 't1.head', txt: '+30%', pal: 'fire' }]], { proc: 1 });
  def(127, 'idle', '_st', 'fire', [
    ['glyph', 0, { at: 'feet', r: 0.8, style: 'tri', life: 0.6 }],
    ['scatter', 0.1, { pts: [[700, 0]], spr: 'rune', size: 60, life: 1.4, pop: 0.8, popfx: { type: 'burst', style: 'kapow', r: 300, n: 12, flash: 0.15 }, hit: { knock: 0.4, lift: 0.4 } }]], { proc: 1 });
  def(128, 'a3', '_st', 'fire', [
    ['summon', -0.35, { at: 'front:0.8,1.6', kind: 'imp', size: 280, life: 0.4, ring: false }],
    ['summon', -0.35, { at: 'front:1.4,0.6', kind: 'imp', size: 280, life: 0.4, ring: false }],
    ['proj', 0, { from: 'front:0.8,2.2', to: 't2', spr: 'imp', size: 50, speed: 2600, motion: 'arc', trail: 'puff', groundfx: false }],
    ['proj', 0, { from: 'front:1.4,1.2', to: 't2', spr: 'imp', size: 50, speed: 2400, motion: 'arc', trail: 'puff', hit: {}, hitfx: [{ type: 'burst', style: 'kapow', r: 560, n: 16, hit: ALL({ knock: 0.9, lift: 0.6, st: ['burn', 2] }), flash: 0.4, debris: { spr: 'ember', n: 14, size: 46 } }, { type: 'ring', at: 't2.feet', r: 5, w: 90, style: 'double' }, { type: 'zone', at: 't2.feet', kind: 'fire', r: 3, life: 2 }], shakeHit: [18, 0.45] }]], { stop: 0.12 });
  def(130, 'a1', '_st', 'fire', [
    ['status', -0.3, { ids: [0], kind: 'burn', life: 0.6 }],
    ['proj', 0, { from: 'tip', to: 't1', spr: 'fireball', size: 40, speed: 3000, hit: {}, hitfx: [{ type: 'burst', style: 'pop', r: 130, n: 6 }] }],
    ['icon', 0.06, { at: 't1.head', kind: 'skull', size: 110, life: 0.6, lift: 300 }],
    ['proj', 0.15, { from: 't1', to: 't2', spr: 'fireball', size: 40, speed: 1600, motion: 'bounce', trail: 'puff', hit: { st: ['burn', 2] }, hitfx: [{ type: 'burst', style: 'pop', r: 140, n: 7 }] }],
    ['proj', 0.15, { from: 't1', to: 't3', spr: 'fireball', size: 40, speed: 2000, motion: 'bounce', trail: 'puff', hit: { st: ['burn', 2] }, hitfx: [{ type: 'burst', style: 'pop', r: 140, n: 7 }] }]], { proc: 1 });
  defFrom(131, 123, { proc: 1 }, [['zone', 0.1, { at: 't1.feet', kind: 'lava', r: 2, life: 2.2, tick: 0.5, hit: { tint: 'fire' } }]]);
  def(132, 'a3', '_st', 'earth', [
    ['summon', 0, { at: 'front:1.9', kind: 'golem', size: 470, life: 3, glyph: 'square', act: { every: 1.1, first: 0.7, hy: 0, fx: { type: 'ring', at: 'front:2.9', r: 1.6, w: 60, style: 'spike', hit: HIT({ r: 1.4, st: ['stun', 0.5] }), shake: [8, 0.2] } } }],
    ['status', 0.2, { at: 'tAll', kind: 'taunt', life: 2.6 }]]);
  def(133, 'idle', '_st', 'earth', [
    ['summon', -0.2, { at: 'front:1.9', kind: 'golem', size: 450, life: 1.8, ring: false }],
    ['ring', 0.3, { at: 'front:2.9', r: 1.6, w: 50, style: 'spike', hit: HIT({ r: 1.2, st: ['root', 1.4] }) }],
    ['nova', 0.3, { at: 't1.feet', r: 0.4, n: 7, spr: 'rock', size: 50, life: 1.2 }],
    ['text', 0.35, { at: 't1.head', txt: '3' }]], { proc: 1 });
  def(134, 'hurt', '_st', 'earth', [
    ['shield', -0.2, { kind: 'stone', r: 2.3, life: 1.4 }],
    ['summon', -0.2, { at: 'front:1.9', kind: 'golem', size: 420, life: 1.4, ring: false }],
    ['shield', -0.15, { at: 'front:1.9', kind: 'stone', r: 1.6, life: 1.3 }],
    ['debris', 0.05, { at: 'chest', spr: 'rock', n: 6, size: 30, speed: 900 }]], { proc: 1 });
  def(135, 'a1', '_st', 'earth', [
    ['meteor', -0.15, { at: 't1.feet', spr: 'hammer', size: 130, fall: 0.22, slant: 0, hgt: 1600, hit: { r: 0.8, st: ['stun', 1.2] }, hitfx: [{ type: 'burst', style: 'kapow', r: 300, n: 12, debris: { spr: 'rock', n: 8, size: 40 } }, { type: 'crack', at: 't1.feet', len: 1.4, n: 5, radial: true }], shakeHit: [12, 0.25] }]], { proc: 1, skill: 1 });
  def(136, 'a3', '_st', 'earth', [
    ['crack', 0, { at: 'feet', len: 4.5, n: 7, radial: true, life: 2.6 }],
    ['nova', 0, { at: 'feet', r: 2.6, n: 12, spr: 'rock', size: 90, life: 0.6, rep: [4, 0.5], hit: ALL({ st: ['stun', 1], lift: 0.3 }) }],
    ['shake', 0, { amp: 12, dur: 2.0 }],
    ['summon', 0, { at: 'front:-1.6', kind: 'golem', size: 520, life: 2.2, ring: false }],
    ['shield', 0.1, { at: 'front:-1.6', kind: 'stone', r: 1.6, life: 2 }]], { stop: 0.12 });
  def(138, 'idle', '_st', 'earth', [
    ['summon', 0, { at: 'front:1.5', kind: 'golem', size: 340, life: 2, glyph: 'square' }],
    ['summon', 0.15, { at: 'front:-1.6', kind: 'golem', size: 340, life: 1.85, glyph: 'square' }],
    ['text', 0.3, { at: 'front:1.6,2.6', txt: '×2' }]], { proc: 1 });
  def(139, 'idle', '_st', 'earth', [
    ['summon', -0.25, { at: 'front:1.7', kind: 'golem', size: 460, life: 1.8, ring: false }],
    ['stamp', -0.05, { at: 'front:2.4,3.4', spr: 'sword', size: 180, rot: -6, life: 0.4 }],
    ['slash', 0, { at: 'front:1.6,2.6', r: 700, a0: 110, a1: -60, th: 200, abs: 1, hit: ALL({ knock: 0.5 }), shake: [12, 0.3] }],
    ['text', 0.1, { at: 't2.head', txt: '4' }]], { proc: 1 });
  def(238, 'a1', '_st', 'fire', [
    ['summon', -0.2, { at: 'front:0.9,0.6', kind: 'imp', size: 280, life: 0.3, ring: false }],
    ['proj', 0, { from: 'front:0.9,1.4', to: 't1', spr: 'imp', size: 46, speed: 2200, motion: 'zig', trail: 'ghost', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 140, n: 7 }] }],
    ['proj', 0.12, { from: 'front:0.9,1.4', to: 't2', spr: 'imp', size: 46, speed: 2200, motion: 'zig', trail: 'ghost', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 140, n: 7 }] }],
    ['icon', 0, { at: 'top', kind: 'up', size: 110, life: 1, lift: 40 }]]);
  def(239, 'idle', '_st', 'fire', [
    ['orbit', 0, { at: 'chest', spr: 'imp', n: 2, r: 1.5, size: 50, speed: 3, life: 2.2 }],
    ['shield', 0.1, { kind: 'bubble', r: 2.2, life: 2.0, pal: 'ember' }],
    ['text', 0.3, { at: 'top', txt: '30%' }]]);
  def(240, 'a3', '_st', 'fire', [
    ['flash', 0, { a: 0.3, color: '#ff5a2a' }],
    ['rain', 0, { at: 't2.feet', r: 2.4, spr: 'fireball', size: 34, n: 18, every: 0.1, fall: 0.35, slant: 0, hgt: 1900, hit: { st: ['burn', 1], r: 0.5 }, hitfx: [{ type: 'burst', style: 'pop', r: 70, n: 5, debris: false }] }],
    ['zone', 0.2, { at: 't2.feet', kind: 'fire', r: 2.6, life: 2.2 }]]);
  def(241, 'a1', '_st', 'fire', [
    ['proj', 0, { from: 'tip', to: 'each', spr: 'arrow', size: 40, count: 5, gap: 0.06, speed: 2600, motion: 'home', trail: 'puff', hit: { st: ['burn', 1] }, hitfx: [{ type: 'burst', style: 'spike', r: 110, n: 6, debris: false }] }]]);
  def(242, 'a2', '_st', 'earth', [
    ['pillar', 0, { at: 't1.feet', kind: 'rock', w: 260, h: 1200, life: 0.8, rep: [3, 0.14], each: k => ({ at: ['t1.feet', 't2.feet', 't3.feet'][k], hit: HIT({ r: 0.8, lift: 1.1 }) }) }],
    ['shake', 0, { amp: 9, dur: 0.4 }]]);
  def(243, 'a2', '_st', 'sand', [
    ['zone', 0, { at: 't2.feet', kind: 'sand', r: 2.2, life: 2.6, tick: 0.5, pullIn: true, hit: { st: ['slow', 1] } }],
    ['vortex', 0, { at: 't2.feet', r: 1.6, life: 2.4, tick: 0.6 }]]);

  // ======================= ฉลามเกราะ (shark): shield + spear, water =======================
  def(141, 'a1', '_sh', 'water', [
    ['bite', -0.05, { at: 't1', size: 1, hit: HIT({ r: 1 }) }],
    ['heal', 0.15, { at: 'feet', n: 3, kind: 'plus' }]]);
  def(142, 'a2', '_sh', 'steel', [
    ['stamp', -0.05, { at: 'front:1.9,2', spr: 'shield', size: 150, life: 0.35 }],
    ['burst', 0, { at: 't1', style: 'kapow', r: 230, n: 10, hit: HIT({ r: 1, knock: 0.5, st: ['stun', 0.6] }) }],
    ['ring', 0, { at: 't1', ground: false, r: 1.3, r0: 0.3, w: 40, life: 0.3 }]]);
  def(143, 'idle', '_sh', 'water', [
    ['shield', 0, { at: 'front:0.9', kind: 'bubble', r: 1.5, life: 2.4 }],
    ['proj', 0.3, { from: 't1', to: 'front:1,1.6', spr: 'arrow', size: 36, speed: 2600, pal: 'steel', nohit: true, groundfx: false, rep: [3, 0.35], endfx: [{ type: 'burst', style: 'splat', r: 100, n: 6, debris: false }] }],
    ['text', 0.4, { at: 'front:1,3.2', txt: '-60%' }]]);
  def(144, 'a3', '_sh', 'water', [
    ['dash', -0.12, { dx: 4.2, dur: 0.16, hold: 0.35, back: 0.35 }],
    ['thrust', 0, { at: 'hand', len: 3.2, w: 110, style: 'drill', hit: ALL({ knock: 1 }) }],
    ['speed', -0.05, { at: 'chest', dir: -1, n: 8, len: 3 }],
    ['debris', 0.02, { at: 't2', spr: 'drop', n: 8, size: 30, speed: 1200 }]]);
  def(145, 'a2', '_sh', 'steel', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'shield', size: 60, speed: 3000, spin: 14, hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 130, n: 7 }] }],
    ['proj', 0.22, { from: 't1', to: 't2', spr: 'shield', size: 60, speed: 3000, spin: 14, motion: 'arc', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 130, n: 7 }] }],
    ['proj', 0.4, { from: 't2', to: 't3', spr: 'shield', size: 60, speed: 3000, spin: 14, motion: 'arc', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 130, n: 7 }] }],
    ['proj', 0.58, { from: 't3', to: 'hand_b', spr: 'shield', size: 60, speed: 3600, spin: 14, motion: 'arc', groundfx: false }]], { proc: 1, skill: 1 });
  def(147, 'a1', '_sh', 'water', [
    ['bite', -0.05, { at: 't1', size: 1.3 }],
    ['icon', 0.05, { at: 't1.head', kind: 'skull', size: 110, life: 0.5, lift: 300 }],
    ['hit', 0.1, { ids: [0], hit: { lift: 0.2, tint: 'water' } }],
    ['heal', 0.2, { at: 'feet', n: 6, kind: 'plus' }],
    ['text', 0.25, { at: 'top', txt: '+8%', pal: 'heal' }]], { proc: 1, base: 141 });
  def(148, 'a1>a2>a3', '_sh', 'water', [
    ['dash', -0.1, { h: 1, dx: 1.3, dur: 0.1, hold: 0.1, back: 9, lines: false }],
    ['thrust', 0, { h: 1, at: 'hand', len: 2.4, w: 100, style: 'drill', hit: HIT({ r: 1.2, knock: 0.2 }) }],
    ['dash', -0.1, { h: 2, dx: 2.6, dur: 0.1, hold: 0.1, back: 9, lines: false }],
    ['thrust', 0, { h: 2, at: 'hand', len: 2.4, w: 100, style: 'drill', hit: HIT({ r: 1.2, knock: 0.2 }) }],
    ['dash', -0.1, { h: 3, dx: 3.6, dur: 0.12, hold: 0.4, back: 0.4, lines: false }],
    ['ring', 0, { h: 3, at: 'front:1.4', r: 3.6, w: 70, style: 'wave', hit: HIT({ r: 3, lift: 0.5 }) }],
    ['nova', 0, { h: 3, at: 'front:1.4', r: 1.8, n: 10, spr: 'geyser', size: 70, life: 0.8 }],
    ['shake', 0, { h: 3, amp: 14, dur: 0.35 }]], { stop: 0.12 });
  def(149, 'idle', '_sh', 'shadow', [
    ['summon', 0, { at: 'front:1.2', kind: 'shadowclone', size: 520, life: 2.2, glyph: 'tri', act: { every: 0.6, first: 0.4, hy: 0.8, fx: { type: 'cut', at: 't1', len: 1.4, w: 36, ang: 40, hit: {} } } }],
    ['summon', 0.1, { at: 'front:-1.1', kind: 'shadowclone', size: 520, life: 2.1, glyph: 'tri', act: { every: 0.6, first: 0.7, hy: 0.8, fx: { type: 'cut', at: 't1', len: 1.4, w: 36, ang: -40, hit: {} } } }]], { proc: 1 });
  def(150, 'hurt', '_sh', 'holy', [
    ['burst', -0.1, { at: 'chest', style: 'spike', r: 150, n: 8, pal: 'blood', debris: false }],
    ['icon', 0, { at: 'head', kind: 'skull', size: 120, life: 0.3 }],
    ['aura', 0.05, { kind: 'holy', r: 1.4, life: 1.6, spr: 'heart' }],
    ['text', 0.1, { at: 'top', txt: '1', size: 180 }]], { proc: 1 });
  def(152, 'a2', '_sh', 'water', [
    ['wave', 0, { at: 'front:0.8', kind: 'water', len: 6.6, h: 620, speed: 2600, hit: { knock: 0.9 } }],
    ['summon', 0, { at: 'ally', kind: 'ally', size: 480, life: 1.6, ring: false }],
    ['shield', 0.1, { at: 'ally.feet', kind: 'bubble', r: 1.4, life: 1.4 }]]);
  def(153, 'idle', '_sh', 'water', [
    ['summon', -0.1, { at: 'ally', kind: 'ally', size: 480, life: 1.8, ring: false }],
    ['shield', 0, { kind: 'bubble', r: 2.3, life: 1.6 }],
    ['shield', 0.1, { at: 'ally.feet', kind: 'bubble', r: 1.5, life: 1.5 }],
    ['debris', 0, { at: 'chest', spr: 'bubble', n: 8, size: 30, speed: 600, grav: -400, life: 1 }]], { proc: 1 });
  def(155, 'idle', '_sh', 'water', [
    ['glyph', -0.1, { at: 'feet', r: 1.7, style: 'wave', life: 2 }],
    ['aura', 0, { kind: 'water', r: 1.7, life: 2.2 }],
    ['heal', 0.4, { at: 'feet', n: 4, kind: 'plus', rep: [2, 0.7] }]], { proc: 1, aura: 1 });
  def(156, 'a3', '_sh', 'water', [
    ['glyph', -0.2, { at: 't2.feet', r: 2.6, style: 'wave', life: 0.6 }],
    ['summon', 0, { at: 't2.feet', kind: 'whale', size: 700, life: 1.0, rise: true, ring: false }],
    ['nova', 0, { at: 't2.feet', r: 1.6, n: 10, spr: 'geyser', size: 80, life: 0.8 }],
    ['hit', 0.05, { ids: [0, 1, 2], hit: { lift: 1.6 } }],
    ['vortex', 0.8, { at: 't2.feet', r: 2.6, life: 2, tick: 0.35 }],
    ['shake', 0, { amp: 16, dur: 0.4 }]], { stop: 0.12 });
  def(157, 'idle', '_sh', 'water', [
    ['summon', -0.1, { at: 'ally', kind: 'ally', size: 480, life: 1.8, ring: false, pal: 'blood' }],
    ['link', 0, { from: 'chest', to: 'ally', kind: 'chain', life: 1.6, pal: 'steel' }],
    ['shield', 0.1, { at: 'ally.feet', kind: 'hex', r: 1.4, life: 1.4 }],
    ['text', 0.2, { at: 'ally.head', txt: '-30%' }]], { proc: 1 });
  defFrom(158, 152, { proc: 1 }, [
    ['aura', 0.2, { at: 'ally.feet', kind: 'rage', r: 1, life: 1.2, arrows: true, pal: 'rage' }],
    ['text', 0.3, { at: 'ally.head', txt: '+10%' }]]);
  def(159, 'a1', '_sh', 'water', [
    ['bite', -0.05, { at: 't1', dx: 0.6, size: 1.9, hit: HIT({ r: 2 }), shake: [10, 0.25] }],
    ['text', 0.1, { at: 't1.head', txt: '+60%' }],
    ['heal', 0.15, { at: 'feet', n: 3, kind: 'plus' }]], { proc: 1, base: 141 });
  def(244, 'a2', '_sh', 'water', [
    ['slash', 0, { at: 'chest', style: 'circle', r: 470, th: 120, sy: 0.4, life: 0.3, hit: HIT({ r: 2.6 }) }],
    ['orbit', 0, { at: 'chest', spr: 'spear', n: 1, r: 1.6, size: 50, speed: 18, life: 0.35 }],
    ['debris', 0.05, { at: 'chest', spr: 'drop', n: 10, size: 28, speed: 1400 }]]);
  def(245, 'a3', '_sh', 'steel', [
    ['dash', -0.15, { dx: 2.3, dur: 0.15, hold: 0.3, back: 0.3 }],
    ['stamp', -0.05, { at: 'front:1.6,1.8', spr: 'shield', size: 170, life: 0.4 }],
    ['burst', 0, { at: 't1', style: 'kapow', r: 260, n: 11, pal: 'water', hit: HIT({ r: 1, knock: 1, st: ['stun', 0.7] }) }],
    ['debris', 0.02, { at: 't1', spr: 'drop', pal: 'water', n: 8, size: 30 }]]);
  def(246, 'a2', '_sh', 'steel', [
    ['proj', 0, { from: 'hand', to: 'front:9,2', spr: 'spear', size: 80, speed: 4000, pierce: true, trail: 'dots', hit: { knock: 0.4 }, hitfx: [{ type: 'burst', style: 'splat', r: 150, n: 7, pal: 'water' }] }]]);
  def(247, 'a1', '_sh', 'water', [
    ['thrust', -0.1, { at: 'hand', len: 2.2, w: 70, rep: [10, 0.16], each: k => ({ ang: ((k * 37) % 30) - 15, hit: HIT({ r: 1.2 }) }) }],
    ['debris', 0, { at: 't1', spr: 'drop', n: 3, size: 26, speed: 900, rep: [5, 0.3] }]]);
  def(248, 'a1', '_sh', 'water', [
    ['glyph', -0.25, { at: 't1.feet', r: 0.9, style: 'wave', life: 0.5 }],
    ['pillar', 0, { at: 't1.feet', kind: 'water', w: 260, h: 1500, life: 0.7, hit: HIT({ r: 0.8, lift: 1.2 }) }],
    ['debris', 0.05, { at: 't1.feet', spr: 'drop', n: 12, size: 34, speed: 1600, dir: 1.57, spread: 0.6 }]]);
  def(249, 'a3', '_sh', 'bolt', [
    ['bolt', 0, { at: 't1', rep: [4, 0.15], each: k => ({ at: ['t1', 'front:0.8', 't2', 'front:-1'][k], tid: k === 0 ? 0 : k === 2 ? 1 : undefined, hit: { st: ['shock', 1] } }) }],
    ['flash', 0.45, { a: 0.25 }],
    ['shake', 0, { amp: 9, dur: 0.6 }]]);

  // ======================= สาวแมว (cat): daggers, cards, luck =======================
  def(160, 'a1', '_dg', 'charm', [
    ['dash', -0.45, { dx: -1.2, dur: 0.12, hold: 0.08, back: 0.2, lines: false }],
    ['scatter', -0.4, { pts: [[-80, 0], [-200, 0]], spr: 'paw', size: 40, life: 0.9 }],
    ['cut', 0, { at: 't1', ang: 30, len: 1.8, w: 48, hit: HIT({ r: 1 }) }],
    ['burst', 0.02, { at: 't1', style: 'kapow', r: 220, n: 10, pal: 'gold' }]], { proc: 1 });
  def(161, 'a1', '_dg', 'charm', [
    ['cut', 0, { at: 't1', ang: 35, len: 1.9, w: 46, hit: HIT({ r: 1 }) }],
    ['cut', 0.09, { at: 't1', ang: -35, len: 1.9, w: 46, hit: HIT({ r: 1 }) }],
    ['burst', 0.1, { at: 't1', style: 'spike', r: 130, n: 6, debris: false }]]);
  def(162, 'a3', '_dg', 'steel', [
    ['dash', -0.3, { dx: -1.7, dy: 0.9, dur: 0.32, hold: 0.25, back: 0.3, lines: false }],
    ['proj', 0, { from: 'hand', to: 't1', spr: 'knife', size: 46, count: 3, spread: 16, speed: 3400, trail: 'ghost', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 110, n: 6, debris: false }] }]]);
  def(163, 'idle', '_dg', 'charm', [
    ['icon', 0, { at: 'top', kind: 'eye', size: 130, life: 1.4, lift: 30 }],
    ['aura', 0, { kind: 'focus', r: 1.4, life: 1.8, spr: 'paw', arrows: true }],
    ['burst', 0, { at: 'head', style: 'star', r: 120, n: 4, debris: false }]]);
  def(164, 'a2', '_dg', 'gold', [
    ['proj', 0, { from: 'hand', to: 't1', spr: 'card', size: 54, speed: 3000, spin: 16, trail: 'ghost', hit: {}, hitfx: [{ type: 'burst', style: 'star', r: 180, n: 8 }] }],
    ['orbit', 0.1, { at: 't1.head', spr: 'dice', n: 4, r: 0.8, size: 34, speed: 8, life: 0.7 }],
    ['stamp', 0.6, { at: 't1.head', spr: 'card', size: 90, lift: 140, life: 0.7 }],
    ['text', 0.65, { at: 't1.head', txt: '×2', size: 140 }]]);
  def(165, 'idle', '_dg', 'gold', [
    ['stamp', 0, { at: 'top', spr: 'dice', size: 80, lift: 120, life: 1.4 }],
    ['text', 0.8, { at: 'top', txt: '+16%', size: 130 }],
    ['aura', 0.8, { kind: 'star', r: 1.2, life: 1 }]], { proc: 1 });
  def(166, 'a2', '_dg', 'gold', [
    ['proj', 0, { from: 'hand', to: 't1', spr: 'card', size: 54, speed: 3000, spin: 16, hit: {}, hitfx: [{ type: 'burst', style: 'star', r: 160, n: 8 }] }],
    ['stamp', 0.2, { at: 't1.head', dx: -0.35, spr: 'card', size: 80, lift: 140, life: 0.8 }],
    ['stamp', 0.3, { at: 't1.head', dx: 0.35, spr: 'card', size: 80, lift: 140, life: 0.7 }],
    ['text', 0.35, { at: 't1.head', txt: '25%', size: 120 }]], { proc: 1, base: 164 });
  def(167, 'hurt', '_dg', 'charm', [
    ['burst', -0.1, { at: 'chest', style: 'spike', r: 140, n: 8, pal: 'blood', debris: false }],
    ['ghost', 0, { from: 'feet', to: 'feet', n: 1, life: 0.8, pal: 'moon' }],
    ['orbit', 0.05, { at: 'chest', spr: 'heart', n: 9, r: 1.3, size: 28, speed: 3, life: 1.3 }],
    ['text', 0.15, { at: 'top', txt: '20%', pal: 'heal' }]], { proc: 1 });
  def(168, 'a3', '_dg', 'gold', [
    ['stamp', -0.35, { at: 'top', spr: 'crown', size: 120, lift: 60, life: 1.6 }],
    ['proj', 0, { from: 'hand', to: 'rand', spr: 'card', size: 60, speed: 3200, spin: 18, trail: 'ghost', rep: [5, 0.1], hit: {}, hitfx: [{ type: 'burst', style: 'star', r: 200, n: 8 }] }],
    ['stamp', 0.6, { at: 't2.head', spr: 'card', size: 100, lift: 160, life: 0.9, rep: [3, 0.08], each: k => ({ dx: (k - 1) * 0.5 }) }],
    ['burst', 0.9, { at: 't2', style: 'kapow', r: 460, n: 16, hit: ALL({ knock: 0.8 }), flash: 0.3 }],
    ['text', 0.9, { at: 't2.head', txt: '×3', size: 180 }],
    ['shake', 0.9, { amp: 14, dur: 0.35 }]], { stop: 0.12 });
  def(169, 'a1', '_dg', 'gold', [
    ['text', -0.2, { at: 'top', txt: '7', size: 160 }],
    ['cut', 0, { at: 't1', ang: 60, len: 2.2, w: 56, hit: HIT({ r: 1 }) }],
    ['burst', 0.01, { at: 't1', style: 'kapow', r: 300, n: 7, flash: 0.2 }],
    ['text', 0.05, { at: 't1.head', txt: '+77%', size: 140 }]], { proc: 1 });
  def(170, 'a1', '_dg', 'dream', [
    ['cut', 0, { at: 't1', ang: 30, len: 1.8, w: 46, pal: 'charm', hit: HIT({ r: 1 }) }],
    ['ghost', 0.15, { from: 'front:-0.3', to: 'front:-0.3', n: 1, life: 0.55 }],
    ['cut', 0.28, { at: 't1', ang: 30, len: 1.8, w: 46, hit: HIT({ r: 1 }) }],
    ['icon', 0.2, { at: 'top', kind: 'clock', size: 110, life: 0.8, lift: 30 }]], { proc: 1 });
  def(171, 'idle', '_dg', 'gold', [
    ['summon', -0.1, { at: 'ally', kind: 'ally', size: 480, life: 1.8, ring: false }],
    ['stamp', 0, { at: 'top', spr: 'card', size: 80, lift: 90, life: 0.8 }],
    ['proj', 0.15, { from: 'top', to: 'ally.head', spr: 'card', size: 40, speed: 1800, motion: 'arc', spin: 10, endfx: [{ type: 'icon', kind: 'up', size: 110, life: 0.9 }] }],
    ['icon', 0.3, { at: 'top', kind: 'plus', size: 110, life: 0.9, lift: 40 }]], { proc: 1 });
  def(172, 'a3', '_dg', 'blood', [
    ['dash', -0.15, { dx: 2.2, dur: 0.12, hold: 0.3, back: 0.3 }],
    ['thrust', 0, { at: 'hand', len: 1.8, w: 70, style: 'needle', pal: 'charm', hit: HIT({ r: 1, st: ['bleed', 2.5] }) }],
    ['stamp', 0.02, { at: 't1', spr: 'heart', size: 110, life: 0.4 }],
    ['cut', 0.04, { at: 't1', ang: 70, len: 1.4, w: 30, pal: 'phys' }],
    ['burst', 0.08, { at: 't1', style: 'splat', r: 260, n: 10, debris: { spr: 'heart', n: 6, size: 30 } }]]);
  def(173, 'a1>a2>a3', '_dg', 'shadow', [
    ['cut', 0, { h: 1, at: 't1', ang: 30, len: 1.5, w: 36, pal: 'phys', hit: HIT({ r: 1 }) }],
    ['cut', 0, { h: 2, at: 't1', ang: -30, len: 1.5, w: 36, pal: 'phys', hit: HIT({ r: 1 }) }],
    ['proj', -0.08, { h: 3, from: 'back', to: 't1', spr: 'knife', size: 50, speed: 3600, trail: 'ghost', hit: {}, hitfx: [{ type: 'burst', style: 'kapow', r: 240, n: 10 }, { type: 'text', txt: '+60%', size: 120 }] }]], { proc: 1 });
  def(174, 'a2', '_dg', 'mint', [
    ['proj', -0.45, { from: 't1', to: 'chest', spr: 'arrow', size: 36, speed: 2600, pal: 'steel', nohit: true, groundfx: false }],
    ['dash', -0.3, { dx: -0.9, dy: 0.5, dur: 0.12, hold: 0.06, back: 0.18, lines: false }],
    ['ghost', -0.28, { from: 'feet', to: 'feet', n: 1, life: 0.4 }],
    ['cut', 0, { at: 't1', ang: -20, len: 2.2, w: 50, hit: HIT({ r: 1 }) }],
    ['text', 0.04, { at: 't1.head', txt: '100%', size: 110 }]], { proc: 1 });
  def(175, 'a1', '_dg', 'blood', [
    ['status', -0.3, { ids: [0], kind: 'bleed', life: 1.2 }],
    ['cut', 0, { at: 't1', ang: 40, len: 1.7, w: 44, pal: 'charm', hit: HIT({ r: 1 }) }],
    ['debris', 0.02, { at: 't1', spr: 'drop', n: 8, size: 30, speed: 1000 }],
    ['text', 0.04, { at: 't1.head', txt: '+15%' }]], { proc: 1 });
  def(176, 'a3', '_dg', 'shadow', [
    ['fade', -0.4, { to: 0.12, dur: 0.15, hold: 1.0, back: 0.2 }],
    ['dust', -0.4, { at: 'feet', pal: 'ink', n: 8, size: 90 }],
    ['cut', 0, { at: 't1', len: 2.2, w: 50, rep: [6, 0.1], each: k => ({ at: TGT[k % 3], ang: k * 47 % 180 - 90, hit: HIT({ r: 0.9 }) }) }],
    ['icon', 0.62, { at: 't2.head', kind: 'skull', size: 140, life: 0.8, lift: 300 }],
    ['burst', 0.62, { at: 't2', style: 'spike', r: 320, n: 12, pal: 'blood', flash: 0.2 }]], { stop: 0.1 });
  defFrom(177, 172, { proc: 1 }, [
    ['orbit', 0.2, { at: 't1', spr: 'knife', n: 5, r: 1.0, size: 40, speed: 8, life: 1.6, pal: 'moon' }],
    ['zone', 0.2, { at: 't1.feet', kind: 'wind', r: 1.2, life: 1.6, pal: 'moon', tick: 0.5, hit: {} }]]);
  def(179, 'a3>a3', '_dg', 'blood', [
    ['dash', -0.15, { dx: 2.2, dur: 0.12, hold: 0.25, back: 0.25 }],
    ['thrust', 0, { at: 'hand', len: 1.8, w: 70, pal: 'charm', hit: HIT({ r: 1, st: ['bleed', 2] }) }],
    ['stamp', 0.02, { at: 't1', spr: 'heart', size: 100, life: 0.35 }],
    ['dash', -0.15, { h: 2, dx: 2.2, dur: 0.12, hold: 0.25, back: 0.25 }],
    ['thrust', 0, { h: 2, at: 'hand', len: 1.8, w: 70, pal: 'charm', hit: HIT({ r: 1 }) }],
    ['stamp', 0.02, { h: 2, at: 't1', spr: 'heart', size: 100, life: 0.35 }],
    ['text', 0.05, { h: 2, at: 't1.head', txt: '×2' }]], { proc: 1, base: 172 });
  def(250, 'a2', '_dg', 'steel', [
    ['proj', 0, { from: 'hand', to: 't1', spr: 'knife', size: 42, count: 3, gap: 0.07, speed: 3800, trail: 'none', hit: { st: ['bleed', 2] }, hitfx: [{ type: 'burst', style: 'spike', r: 100, n: 5, debris: { spr: 'drop', pal: 'blood', n: 3 } }] }]]);
  def(251, 'a1', '_dg', 'charm', [
    ['dash', -0.12, { dx: 1.9, dur: 0.1, hold: 0.25, back: 0.25 }],
    ['thrust', 0, { at: 'hand', len: 2.2, w: 60, style: 'kick', hit: HIT({ r: 1.2, knock: 0.3 }) }],
    ['speed', -0.05, { at: 'chest', dir: -1, n: 6 }]]);
  def(252, 'a2', 'throw', 'gold', [
    ['proj', 0, { from: 'hand', to: 'front:1.7', spr: 'dice', size: 60, speed: 1500, motion: 'arc', nohit: true, groundfx: false, endfx: [{ type: 'burst', style: 'star', r: 180, n: 8, debris: false }, { type: 'text', txt: '6', size: 170 }] }],
    ['heal', 0.55, { at: 'feet', n: 7, kind: 'plus' }],
    ['aura', 0.55, { kind: 'rage', r: 1.3, life: 1, arrows: true }]]);
  def(253, 'a2', '_dg', 'gold', [
    ['proj', 0, { from: 'hand', to: 't1', spr: 'disc', size: 50, speed: 3000, hit: {}, hitfx: [{ type: 'burst', style: 'pop', r: 140, n: 7 }] }],
    ['stamp', 0.12, { at: 't1.head', spr: 'disc', size: 110, lift: 160, life: 0.9, rot: 14 }],
    ['text', 0.7, { at: 't1.head', txt: '×3', size: 170 }],
    ['burst', 0.72, { at: 't1', style: 'kapow', r: 300, n: 12, flash: 0.2 }]]);
  def(254, 'a3', '_dg', 'shadow', [
    ['dash', -0.38, { dx: -1.1, dur: 0.12, hold: 0.02, back: 9, lines: false }],
    ['dash', -0.12, { dx: 3.4, dur: 0.1, hold: 0.3, back: 0.3 }],
    ['thrust', 0, { at: 'hand', len: 1.8, w: 60, ang: 180, hit: HIT({ r: 1.4 }) }],
    ['burst', 0.02, { at: 't1', style: 'kapow', r: 230, n: 10, pal: 'gold' }],
    ['text', 0.05, { at: 't1.head', txt: '!', pal: 'gold' }]]);
  def(255, 'a2', '_dg', 'charm', [
    ['proj', 0, { from: 'chest', to: 'front:8,2', spr: 'moon', size: 170, speed: 3000, pierce: true, trail: 'ghost', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 140, n: 7 }] }]]);

  // ======================= นินจา (ninja): fists, chi, wind =======================
  def(180, 'a1>a2', '', 'chi', [
    ['burst', 0, { h: 1, at: 't1', style: 'pop', r: 130, n: 6, pal: 'phys', hit: HIT({ r: 1 }) }],
    ['proj', 0.05, { h: 1, from: 't1', to: 'chest', spr: 'orb', size: 34, speed: 1800, motion: 'arc', trail: 'dots' }],
    ['burst', 0, { h: 2, at: 't1', style: 'pop', r: 130, n: 6, pal: 'phys', hit: HIT({ r: 1 }) }],
    ['proj', 0.05, { h: 2, from: 't1', to: 'chest', spr: 'orb', size: 34, speed: 1800, motion: 'arc', trail: 'dots' }],
    ['orbit', 0.3, { h: 2, at: 'chest', spr: 'orb', n: 5, r: 1.1, size: 26, speed: 4, life: 1 }]], { proc: 1 });
  def(181, 'a1>a2>a1>a3', '', 'phys', [
    ['burst', 0, { h: 1, at: 't1', style: 'pop', r: 140, n: 6, hit: HIT({ r: 1 }) }],
    ['burst', 0, { h: 2, at: 't1', style: 'pop', r: 140, n: 6, hit: HIT({ r: 1 }) }],
    ['burst', 0, { h: 3, at: 't1', style: 'pop', r: 150, n: 6, hit: HIT({ r: 1 }) }],
    ['stamp', -0.04, { h: 4, at: 't1', spr: 'fist', size: 90, life: 0.3 }],
    ['burst', 0, { h: 4, at: 't1', style: 'kapow', r: 260, n: 10, hit: HIT({ r: 1, knock: 0.9 }) }],
    ['text', 0, { h: 4, at: 't1.head', txt: '4' }]], { proc: 1 });
  def(182, 'idle', '', 'chi', [
    ['dash', 0, { dx: 2.6, dur: 0.3, hold: 0.25, back: 0.35, dy: 0.15 }],
    ['ghost', 0.15, { from: [0, 0], to: [500, 0], n: 3, life: 0.35 }],
    ['orbit', 0.3, { at: 'chest', spr: 'orb', n: 1, r: 0.9, size: 34, speed: 6, life: 0.8 }],
    ['text', 0.35, { at: 'top', txt: '+1' }]], { proc: 1 });
  def(183, 'a2', '', 'chi', [
    ['charge', -0.25, { at: 'hand', spr: 'orb', n: 8, life: 0.24 }],
    ['wave', 0, { at: 'front:0.8', kind: 'chi', len: 5.5, h: 520, speed: 2800, hit: { knock: 0.6 } }],
    ['burst', 0, { at: 'hand', style: 'star', r: 160, n: 8, debris: false }]]);
  def(184, 'a1>a2>a1', '', 'phys', [
    ['stamp', -0.05, { at: 't1', spr: 'fist', size: 70, life: 0.16, rep: [6, 0.13], each: k => ({ dx: ((k * 37) % 5 - 2) * 0.15, dy: ((k * 53) % 5 - 2) * 0.25 }) }],
    ['burst', 0, { at: 't1', style: 'pop', r: 110, n: 5, debris: false, rep: [6, 0.13], each: k => ({ dx: ((k * 37) % 5 - 2) * 0.2, dy: ((k * 53) % 5 - 2) * 0.3, hit: HIT({ r: 1 }) }) }],
    ['speed', 0, { at: 't1', dir: -1, n: 5, len: 1.6, rep: [3, 0.25] }],
    ['orbit', 0.8, { at: 'chest', spr: 'orb', pal: 'chi', n: 2, r: 0.9, size: 30, speed: 6, life: 0.8 }]]);
  def(185, 'a3', '', 'gold', [
    ['hit', -0.45, { ids: [0], hit: { lift: 0.8 } }],
    ['cut', -0.05, { at: 't1', ang: 75, len: 1.6, w: 40, n: 3, gap: 70 }],
    ['ring', 0.05, { at: 't1.feet', r: 2.4, w: 60, style: 'spike', hit: HIT({ r: 2.2, st: ['stun', 1.2] }) }],
    ['crack', 0.05, { at: 't1.feet', len: 1.6, n: 6, radial: true }],
    ['dust', 0.05, { at: 't1.feet', n: 7, size: 90 }],
    ['shake', 0.05, { amp: 13, dur: 0.3 }]]);
  def(186, 'a3>a3', '', 'wind', [
    ['dash', -0.2, { dx: 5.4, dur: 0.22, hold: 0.25, back: 9, dy: 0.4 }],
    ['thrust', 0, { at: 'hand', len: 1.6, w: 90, style: 'kick', hit: ALL({ knock: 0.3 }) }],
    ['debris', 0, { at: 'chest', spr: 'feather', n: 8, size: 40, speed: 900, grav: 400, life: 0.9 }],
    ['dash', -0.2, { h: 2, dx: 0, dur: 0.22, hold: 0.1, back: 0.1, dy: 0.4 }],
    ['thrust', 0, { h: 2, at: 'hand', len: 1.6, w: 90, style: 'kick', ang: 180, hit: ALL({ knock: -0.3 }) }],
    ['debris', 0, { h: 2, at: 'chest', spr: 'feather', n: 8, size: 40, speed: 900, grav: 400, life: 0.9 }]]);
  def(187, 'a1>a2>a1>a2>a3', '', 'phys', [
    ['burst', 0, { h: 1, at: 't1', style: 'pop', r: 140, n: 6, hit: HIT({ r: 1 }) }],
    ['burst', 0, { h: 2, at: 't1', style: 'pop', r: 140, n: 6, hit: HIT({ r: 1 }) }],
    ['burst', 0, { h: 3, at: 't1', style: 'pop', r: 140, n: 6, hit: HIT({ r: 1 }) }],
    ['burst', 0, { h: 4, at: 't1', style: 'pop', r: 150, n: 6, hit: HIT({ r: 1 }) }],
    ['stamp', -0.04, { h: 5, at: 't1', spr: 'fist', size: 110, life: 0.3, pal: 'gold' }],
    ['burst', 0, { h: 5, at: 't1', style: 'kapow', r: 320, n: 12, pal: 'gold', hit: HIT({ r: 1, knock: 1.2 }), flash: 0.2 }],
    ['text', 0, { h: 5, at: 't1.head', txt: '5' }]], { proc: 1, base: 181 });
  def(188, 'a2', '', 'chi', [
    ['wave', 0, { at: 'front:0.8', kind: 'chi', len: 2.6, h: 420, speed: 2800, hit: { st: ['clock', 1.6] } }],
    ['burst', 1.6, { at: 't1', style: 'star', r: 260, n: 10, hit: HIT({ r: 1 }) }],
    ['text', 1.62, { at: 't1.head', txt: '40%' }]], { proc: 1, base: 183 });
  def(189, 'a1', '', 'gold', [
    ['dash', -0.5, { dx: 1.6, dur: 0.25, hold: 0.25, back: 0.3, dy: 0.15 }],
    ['cut', 0, { at: 't1', ang: 70, len: 1.8, w: 44, n: 3, gap: 80, dl: 0.03, hit: HIT({ r: 1 }) }],
    ['text', 0.03, { at: 't1.head', txt: '+50%' }]], { proc: 1 });
  def(190, 'a3', '', 'wind', [
    ['tornado', -0.35, { from: [0, 0], to: [0, 0], h: 1500, w: 620, life: 1.1, spr: 'leaf' }],
    ['dash', -0.3, { dx: 0, dy: 1.4, dur: 0.35, hold: 0, back: 0.001, lines: false }],
    ['hit', -0.25, { ids: [0, 1], hit: { pullBy: 1.4, lift: 1 } }],
    ['summon', -0.15, { at: 'front:0.6,3', kind: 'dragon', size: 640, life: 0.6, ring: false }],
    ['ring', 0.05, { at: 'front:1.4', r: 4, w: 70, style: 'spike', hit: ALL({ knock: 0.6 }) }],
    ['crack', 0.05, { at: 'front:1.4', len: 2.6, n: 7, radial: true }],
    ['shake', 0.05, { amp: 16, dur: 0.35 }]], { stop: 0.12 });
  def(192, 'a3', '', 'wind', [
    ['burst', 0, { at: 't1', style: 'kapow', r: 220, n: 9, pal: 'phys', hit: HIT({ r: 1, knock: 0.5 }) }],
    ['proj', 0.05, { from: 'hand', to: 't2', spr: 'comet', size: 90, speed: 2400, motion: 'wave', trail: 'puff', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 200, n: 8, hit: HIT({ r: 1.2 }) }] }],
    ['summon', 0.05, { at: 'front:1.4,1.2', kind: 'dragon', size: 420, life: 0.5, ring: false }]], { proc: 1 });
  def(194, 'a2', '', 'shadow', [
    ['summon', -0.1, { at: 'front:0.6', kind: 'shadowclone', size: 480, life: 0.3, ring: false }],
    ['summon', -0.1, { at: 'front:-0.4', kind: 'shadowclone', size: 480, life: 0.3, ring: false }],
    ['ghost', 0, { from: [150, 0], to: [600, 0], n: 3, life: 0.3 }],
    ['cut', 0.05, { at: 't1', len: 1.3, w: 34, rep: [10, 0.07], each: k => ({ ang: (k * 71) % 180 - 90, dx: ((k * 37) % 5 - 2) * 0.12, dy: ((k * 53) % 5 - 2) * 0.2, hit: HIT({ r: 0.8 }) }) }],
    ['burst', 0.75, { at: 't1', style: 'spike', r: 240, n: 10 }]]);
  def(195, 'idle', '', 'chi', [
    ['proj', 0, { from: 't1', to: 'chest', spr: 'fist', size: 40, speed: 2400, pal: 'steel', nohit: true, groundfx: false }],
    ['dash', 0.1, { dx: -0.6, dur: 0.1, hold: 0.1, back: 0.2, lines: false, dust: false }],
    ['ghost', 0.12, { from: 'front:0.3', to: 'front:0.3', n: 1, life: 0.4 }],
    ['ghost', 0.2, { from: 'front:-0.3', to: 'front:-0.3', n: 1, life: 0.4 }],
    ['orbit', 0.35, { at: 'chest', spr: 'orb', n: 1, r: 0.9, size: 34, speed: 6, life: 0.8 }],
    ['text', 0.35, { at: 'top', txt: '+1' }]], { proc: 1 });
  def(196, 'hurt>a3', '', 'mint', [
    ['glyph', -0.3, { at: 'feet', r: 1.4, style: 'leaf', life: 0.8 }],
    ['proj', -0.3, { from: 't1', to: 'chest', spr: 'fist', size: 40, speed: 2600, pal: 'steel', nohit: true, groundfx: false, endfx: [{ type: 'burst', style: 'ring', r: 150, n: 6 }] }],
    ['debris', 0, { at: 'chest', spr: 'feather', n: 8, size: 40, speed: 800, grav: 300 }],
    ['thrust', 0, { h: 2, at: 'hand', len: 2, w: 100, style: 'kick', hit: HIT({ r: 1.2, knock: 1 }) }],
    ['burst', 0.02, { h: 2, at: 't1', style: 'kapow', r: 280, n: 12, pal: 'gold' }],
    ['text', 0.04, { h: 2, at: 't1.head', txt: '250%' }]], { proc: 1, skill: 1 });
  def(197, 'a2', '', 'chi', [
    ['wave', 0, { at: 'front:0.8', kind: 'chi', len: 4, h: 460, speed: 2800, hit: {} }],
    ['summon', -0.1, { at: 'ally', kind: 'ally', size: 480, life: 1.6, ring: false }],
    ['heal', 0.1, { at: 'feet', n: 5, kind: 'plus' }],
    ['heal', 0.1, { at: 'ally.feet', n: 5, kind: 'plus' }]], { proc: 1, base: 183 });
  def(198, 'a3', '', 'gold', [
    ['glyph', -0.3, { at: 't2.feet', r: 3, style: 'cog', life: 2 }],
    ['meteor', -0.25, { at: 't2.feet', spr: 'palm', size: 300, fall: 0.3, slant: 0, hgt: 2200, hit: { r: 3.2, st: ['bind', 2] }, hitfx: [{ type: 'burst', style: 'kapow', r: 560, n: 16, flash: 0.35 }, { type: 'crack', at: 't2.feet', len: 3, n: 8, radial: true }, { type: 'ring', at: 't2.feet', r: 5, w: 90 }], shakeHit: [20, 0.45] }],
    ['burst', 1.4, { at: 't2', style: 'star', r: 460, n: 14, hit: ALL({ knock: 0.6, lift: 0.4 }), flash: 0.25 }],
    ['ring', 1.4, { at: 't2.feet', r: 4.5, w: 70, style: 'double' }]], { stop: 0.12 });
  def(199, 'a2', '', 'rose', [
    ['charge', -0.25, { at: 'hand', spr: 'petal', n: 10, life: 0.24 }],
    ['stamp', 0, { at: 'front:1.8,1.8', spr: 'palm', size: 150, life: 0.5 }],
    ['burst', 0.05, { at: 't1', style: 'flower', r: 380, n: 8, hit: HIT({ r: 2.2, knock: 0.8 }) }],
    ['stamp', 0.05, { at: 't1.feet', spr: 'lotus', size: 200, life: 0.8 }],
    ['text', 0.08, { at: 't1.head', txt: '+30%' }]], { proc: 1, base: 183 });
  def(201, 'a2', '', 'bolt', [
    ['summon', -0.1, { at: 'front:0.6', kind: 'shadowclone', size: 480, life: 0.3, ring: false }],
    ['bolt', 0.05, { at: 't1', from: 'front:1,2.4', segs: 5, w: 26, r: 110, branch: false, rep: [6, 0.1], each: k => ({ hit: { st: ['shock', 1.5] }, tid: 0 }) }],
    ['status', 0.1, { ids: [0], kind: 'shock', life: 2 }]], { proc: 1, base: 194 });
  def(256, 'a1>a2>a3', '', 'chi', [
    ['dash', -0.15, { h: 1, dx: 1, dur: 0.1, hold: 0.1, back: 9, lines: false }],
    ['burst', 0, { h: 1, at: 'front:1.6,2', style: 'pop', r: 160, n: 7, hit: HIT({ r: 1.4 }) }],
    ['dash', -0.15, { h: 2, dx: 2, dur: 0.1, hold: 0.1, back: 9, lines: false }],
    ['burst', 0, { h: 2, at: 'front:1.6,2', style: 'pop', r: 160, n: 7, hit: HIT({ r: 1.4 }) }],
    ['dash', -0.15, { h: 3, dx: 3, dur: 0.1, hold: 0.3, back: 0.35, lines: false }],
    ['burst', 0, { h: 3, at: 'front:1.6,2', style: 'kapow', r: 220, n: 9, hit: HIT({ r: 1.4 }) }],
    ['speed', 0, { at: 'chest', dir: -1, n: 5 }]]);
  def(257, 'a3', '', 'chi', [
    ['dash', -0.15, { dx: 6, dur: 0.14, hold: 0.4, back: 0.3 }],
    ['ghost', -0.05, { from: [0, 0], to: [1300, 0], n: 4, life: 0.4 }],
    ['cut', 0.02, { at: 'tAll', ang: 0, len: 1.8, w: 44, hit: { knock: 0.3 } }],
    ['speed', 0.02, { at: [900, 500], dir: -1, n: 8, len: 4 }]]);
  def(258, 'a3', '', 'wind', [
    ['slash', -0.05, { at: 'chest', style: 'circle', r: 320, th: 80, sy: 0.9, life: 0.3, pal: 'chi' }],
    ['tornado', 0, { from: 't1.feet', to: 't1.feet', h: 1000, w: 380, life: 0.9, spr: 'feather', hit: { lift: 1 } }],
    ['burst', 0, { at: 't1', style: 'pop', r: 160, n: 7, hit: HIT({ r: 1 }) }]]);
  def(259, 'a1', '', 'wind', [
    ['proj', 0, { from: 'hand', to: 'rand', spr: 'fist', size: 46, count: 5, gap: 0.08, speed: 3000, trail: 'puff', hit: {}, hitfx: [{ type: 'burst', style: 'pop', r: 120, n: 6, debris: false }] }]]);
  def(260, 'a1', '', 'gold', [
    ['status', -0.3, { ids: [0], kind: 'mark', life: 0.5 }],
    ['thrust', 0, { at: 'hand', len: 1.1, w: 40, style: 'needle', hit: HIT({ r: 1 }) }],
    ['burst', 0.05, { at: 't1', style: 'kapow', r: 320, n: 14, flash: 0.25 }],
    ['text', 0.08, { at: 't1.head', txt: '×2', size: 170 }]]);
  def(261, 'idle', '', 'water', [
    ['ring', 0, { at: 'feet', r: 1.8, w: 40, style: 'wave', life: 2 }],
    ['proj', 0.2, { from: 't1', to: 'chest', spr: 'fist', size: 40, speed: 2600, pal: 'steel', nohit: true, groundfx: false }],
    ['ghost', 0.32, { from: 'front:-0.4', to: 'front:-0.4', n: 1, life: 0.4 }],
    ['proj', 0.5, { from: 'chest', to: 't1', spr: 'drop', size: 50, speed: 3600, hit: { knock: 0.5 }, hitfx: [{ type: 'burst', style: 'splat', r: 200, n: 8 }] }]]);

  // ======================= เม็ดทั่วไป (general gems): any hero can use them; char = default preview hero =======================
  // ---- melee ----
  def(262, 'a2', '', 'phys', [
    ['slash', 0, { at: 'swing', r: 520, a0: 205, a1: -25, th: 150, sy: 0.45, hit: HIT({ r: 2 }) }],
    ['dust', 0.02, { at: 'front:1.8', n: 4 }]], { char: 'mint' });
  def(263, 'a3', '', 'earth', [
    ['charge', -0.4, { at: 'tip', spr: 'rock', n: 8, life: 0.38 }],
    ['burst', 0, { at: 'front:1.8,0.1', style: 'splat', flat: 1, r: 420, n: 12, pal: 'sand', hit: HIT({ r: 2.2, lift: 0.4 }), debris: { spr: 'rock', pal: 'earth', n: 10, size: 44, speed: 1600 } }],
    ['ring', 0, { at: 'front:1.8', r: 3, w: 60 }],
    ['shake', 0, { amp: 12, dur: 0.3 }]], { char: 'mint' });
  def(264, 'a2', '', 'phys', [
    ['dash', -0.15, { dx: 1.8, dur: 0.14, hold: 0.25, back: 0.3 }],
    ['burst', 0, { at: 't1', style: 'pop', r: 220, n: 8, hit: HIT({ r: 1, knock: 0.6 }) }],
    ['dust', 0, { at: 'feet', n: 5 }]], { char: 'mint' });
  def(265, 'a1', '', 'steel', [
    ['cut', 0, { at: 't1', ang: 82, len: 3.6, w: 90, hit: HIT({ r: 1, st: ['weak', 1.5] }) }],
    ['burst', 0.02, { at: 't1', style: 'kapow', r: 260, n: 10, pal: 'phys' }],
    ['flash', 0.02, { a: 0.2 }]], { char: 'mint', stop: 0.1 });
  def(266, 'a1>a2', '', 'steel', [
    ['slash', 0, { h: 1, at: 'swing', r: 380, a0: 120, a1: -50, th: 90, hit: HIT({ r: 1.4 }) }],
    ['slash', 0, { h: 2, at: 'swing', r: 380, a0: -50, a1: 130, th: 90, hit: HIT({ r: 1.4 }) }],
    ['burst', 0, { h: 2, at: 't1', style: 'cross', r: 160, n: 4 }]], { char: 'mint' });
  def(267, 'a2>a2>a2', '', 'steel', [
    ['slash', -0.1, { at: 'chest', style: 'circle', r: 380, th: 100, sy: 0.3, life: 0.22, rep: [8, 0.18], each: k => ({ dir: -1, hit: HIT({ r: 2 }) }) }],
    ['dash', 0, { dx: 2, dur: 1.2, hold: 0.1, back: 0.3, lines: false }],
    ['dust', 0, { at: 'feet', n: 3, rep: [5, 0.25] }]], { char: 'mint' });
  def(268, 'a3', '', 'sand', [
    ['crack', 0, { at: 'front:1.2', len: 6, n: 2, life: 1.4, hit: LINE(6, { st: ['weak', 1] }) }],
    ['dust', 0, { at: 'front:1.6', n: 3, rep: [5, 0.08], each: k => ({ at: 'front:' + (1.6 + k * 1.1) }) }]], { char: 'mint' });
  def(269, 'a1', '', 'fire', [
    ['slash', 0, { at: 'swing', r: 430, a0: 115, a1: -65, th: 120, hit: HIT({ r: 1.4, st: ['burn', 1.2] }) }],
    ['proj', 0.04, { from: 't1.head', to: 'each', spr: 'fireball', size: 36, count: 3, speed: 1600, motion: 'arc', trail: 'dots', hit: {}, hitfx: [{ type: 'burst', style: 'pop', r: 110, n: 6, debris: false }] }]], { char: 'mint' });
  def(270, 'a2', '', 'ice', [
    ['slash', 0, { at: 'swing', r: 430, a0: 200, a1: -15, th: 120, sy: 0.5 }],
    ['nova', 0.04, { at: 'front:1.4', mode: 'line', len: 5, n: 9, spr: 'crystal', size: 70, life: 0.9, sweep: 0.3, hit: LINE(5, { st: ['slow', 1.5], tint: 'ice' }) }]], { char: 'mint' });
  def(271, 'a1', '', 'bolt', [
    ['slash', 0, { at: 'swing', r: 430, a0: 115, a1: -65, th: 110, hit: HIT({ r: 1.4 }) }],
    ['proj', 0.03, { from: 'tip', to: 'rand', spr: 'lightning', size: 40, count: 4, gap: 0.04, speed: 3600, motion: 'zig', trail: 'none', hit: { st: ['shock', 1] }, hitfx: [{ type: 'burst', style: 'spike', r: 100, n: 6, debris: false }] }]], { char: 'mint' });
  def(272, 'a1', '_dg', 'poison', [
    ['thrust', 0, { at: 'hand', len: 1.8, w: 56, style: 'needle', hit: HIT({ r: 1.2, st: ['poison', 2] }) }],
    ['debris', 0.03, { at: 't1', spr: 'bubble', n: 6, size: 30, speed: 600, grav: -300 }]], { char: 'cat' });
  def(273, 'a1', '_dg', 'steel', [
    ['thrust', -0.06, { at: 'hand', len: 2.2, w: 60, rep: [5, 0.08], each: k => ({ ang: (k % 2 ? 6 : -6), hit: HIT({ r: 1.2 }) }) }],
    ['burst', 0.35, { at: 't1', style: 'spike', r: 150, n: 7 }]], { char: 'cat' });
  def(274, 'a2', '', 'blood', [
    ['slash', 0, { at: 'swing', r: 470, a0: 205, a1: -20, th: 130, sy: 0.55, hit: HIT({ r: 1.8, st: ['bleed', 2.5] }) }],
    ['debris', 0.03, { at: 't1', spr: 'drop', n: 10, size: 30, speed: 1100 }]], { char: 'mint' });
  // ---- bow ----
  def(275, 'a2', '_bow', 'steel', [
    ['burst', -0.02, { at: 'hand_b', style: 'spike', r: 110, n: 7, debris: false }],
    ['proj', 0, { from: 'hand_b', to: 't2', spr: 'arrow', size: 38, count: 5, spread: 34, speed: 3600, trail: 'none', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 90, n: 5, debris: false }] }]], { char: 'lizard' });
  def(276, 'a3', '_bow', 'steel', [
    ['proj', -0.02, { from: 'hand_b', to: 'sky:1.5,7', spr: 'arrow', size: 40, count: 3, spread: 10, speed: 4000, nohit: true, groundfx: false }],
    ['rain', 0.3, { at: 't2.feet', r: 2.2, spr: 'arrow', size: 36, n: 12, every: 0.12, fall: 0.28, slant: 0.15, hgt: 1900, hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 70, n: 4, debris: false }] }]], { char: 'lizard' });
  def(277, 'a2', '_bow', 'fire', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'arrow', size: 40, speed: 3800, trail: 'spark', hit: {}, hitfx: [{ type: 'burst', style: 'kapow', r: 180, n: 9, hit: HIT({ r: 1.2 }) }, { type: 'burst', at: 't1.head', style: 'pop', r: 100, n: 6, debris: false }, { type: 'debris', spr: 'ember', pal: 'gold', n: 10, size: 26, speed: 1500 }] }]], { char: 'lizard' });
  def(278, 'a2', '_bow', 'bolt', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'arrow', size: 40, speed: 3800, pal: 'steel', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 110, n: 6, pal: 'bolt' }] }],
    ['bolt', 0.15, { at: 'tAll', hit: { st: ['shock', 1.2] } }],
    ['flash', 0.15, { a: 0.25 }]], { char: 'lizard' });
  def(279, 'a2', '_bow', 'ice', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'ice', size: 46, speed: 3600, hit: {}, hitfx: [{ type: 'beam', at: 't1', len: 2.4, w: 120, kind: 'breath', life: 0.45, hit: ALL({ st: ['slow', 1.5] }) }, { type: 'debris', spr: 'shard', n: 6, size: 30 }] }]], { char: 'lizard' });
  def(280, 'a3', '_bow', 'poison', [
    ['proj', 0, { from: 'hand_b', to: 't2.feet', spr: 'arrow', size: 42, speed: 2600, motion: 'arc', trail: 'dots', hit: {}, hitfx: [{ type: 'zone', at: 't2.feet', kind: 'shadow', r: 2.2, life: 2, tick: 0.5, hit: { st: ['poison', 1] } }, { type: 'debris', spr: 'puff', n: 6, size: 70, speed: 500, grav: -200, life: 1 }] }]], { char: 'lizard' });
  def(281, 'a2', '_bow', 'wind', [
    ['proj', 0, { from: 'hand_b', to: 'front:3,2.2', spr: 'arrow', size: 48, speed: 3200, trail: 'ribbon', groundfx: false, endfx: [{ type: 'burst', style: 'star', r: 140, n: 6, debris: false }] }],
    ['proj', 0.2, { from: 'front:3,2.2', to: 'each', spr: 'arrow', size: 34, count: 4, speed: 3000, trail: 'none', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 90, n: 5, debris: false }] }]], { char: 'lizard' });
  // ---- gun ----
  def(282, 'a1', '_bow', 'ink', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'bullet', size: 32, count: 3, gap: 0.07, speed: 4600, trail: 'none', pal: 'steel', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 90, n: 5, debris: false }] }],
    ['debris', 0, { at: 'hand_b', spr: 'puff', n: 2, size: 46, speed: 300, grav: -300, life: 0.6, rep: [3, 0.07] }],
    ['debris', 0, { at: 'hand_b', spr: 'shell', pal: 'gold', n: 1, size: 18, speed: 600, dir: 2.1, spread: 0.3, rep: [3, 0.07] }]], { char: 'rabbit' });
  def(283, 'a2', '_bow', 'ink', [
    ['beam', 0, { at: 'hand_b', len: 1.6, w: 120, kind: 'breath', life: 0.3, pal: 'snow' }],
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'orb', size: 18, count: 6, spread: 30, speed: 3400, trail: 'none', pal: 'steel', hit: { knock: 0.2 }, hitfx: [{ type: 'burst', style: 'pop', r: 60, n: 4, debris: false }] }]], { char: 'rabbit' });
  def(284, 'a1', '_bow', 'fire', [
    ['proj', 0, { from: 'hand_b', to: 't2', spr: 'bullet', size: 40, speed: 3600, trail: 'puff', hit: {}, hitfx: [{ type: 'burst', style: 'kapow', r: 340, n: 12, hit: HIT({ r: 1.8, st: ['burn', 1] }) }, { type: 'ring', at: 't2.feet', r: 3, w: 50 }] }]], { char: 'rabbit' });
  def(285, 'a1', '_bow', 'ice', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'bullet', size: 38, speed: 3800, hit: { st: ['slow', 1] }, hitfx: [{ type: 'burst', style: 'spike', r: 130, n: 6 }] }],
    ['proj', 0.12, { from: 't1', to: 'front:7,3', spr: 'shard', size: 32, count: 5, spread: 80, speed: 2200, trail: 'none', groundfx: false }]], { char: 'rabbit' });
  def(286, 'a1', '_bow', 'bolt', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'bullet', size: 38, speed: 3800, pal: 'gold', hit: { st: ['shock', 1.2] }, hitfx: [{ type: 'burst', style: 'spike', r: 130, n: 7 }] }],
    ['chain', 0.1, { from: 't1', ids: [1, 2], kind: 'bolt', life: 0.35, hit: { st: ['shock', 1] } }]], { char: 'rabbit' });
  def(287, 'a3', '_bow', 'gold', [
    ['status', -0.42, { ids: [2], kind: 'mark', life: 0.5 }],
    ['link', -0.42, { from: 'hand_b', to: 't3', kind: 'sight', life: 0.42, pal: 'rage' }],
    ['beam', 0, { at: 'hand_b', len: 8.6, w: 46, kind: 'laser', life: 0.25, hit: ALL({ knock: 0.6 }) }],
    ['burst', 0, { at: 'hand_b', style: 'kapow', r: 200, n: 10, debris: false }],
    ['burst', 0.02, { at: 'tAll', style: 'spike', r: 150, n: 6, debris: false }],
    ['shake', 0, { amp: 14, dur: 0.3 }]], { char: 'rabbit', stop: 0.12 });
  // ---- throw ----
  def(288, 'a2', 'throw', 'mana', [
    ['proj', 0, { from: 'hand', to: 't2', spr: 'star', size: 40, count: 6, spread: 60, speed: 3000, spin: 20, trail: 'dots', hit: {}, hitfx: [{ type: 'burst', style: 'star', r: 90, n: 5, debris: false }] }]], { char: 'cat' });
  def(289, 'a2', '', 'shadow', [
    ['proj', 0, { from: 'hand', to: 'front:6.5,2', spr: 'sword', size: 80, speed: 2600, motion: 'boomer', spin: 18, pierce: true, trail: 'ghost', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 120, n: 6, debris: false }] }]], { char: 'mint' });
  def(290, 'a2', '_sh', 'steel', [
    ['proj', 0, { from: 'hand_b', to: 't1', spr: 'shield', size: 64, speed: 3000, spin: 12, hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 150, n: 7 }] }],
    ['proj', 0.15, { from: 't1', to: 'each', spr: 'shard', size: 34, count: 4, speed: 2400, motion: 'arc', hit: {}, hitfx: [{ type: 'burst', style: 'pop', r: 80, n: 4, debris: false }] }]], { char: 'shark' });
  def(291, 'a2', 'throw', 'fire', [
    ['proj', 0, { from: 'hand', to: 't2.feet', spr: 'bottle', size: 56, speed: 1800, motion: 'arc', spin: 12, pal: 'ember', hit: {}, hitfx: [{ type: 'burst', style: 'splat', r: 300, n: 10, hit: HIT({ r: 1.6, st: ['burn', 1.5] }) }, { type: 'zone', at: 't2.feet', kind: 'fire', r: 1.8, life: 1.8 }] }]], { char: 'cat' });
  // ---- fire magic ----
  def(292, 'a1', '_st', 'fire', [
    ['charge', -0.25, { at: 'tip', spr: 'ember', n: 8, life: 0.24 }],
    ['proj', 0, { from: 'tip', to: 't2', spr: 'fireball', size: 80, speed: 2400, trail: 'puff', hit: {}, hitfx: [{ type: 'burst', style: 'kapow', r: 360, n: 14, hit: HIT({ r: 1.8, knock: 0.4, st: ['burn', 1.5] }), flash: 0.2 }, { type: 'ring', at: 't2.feet', r: 2.6, w: 60, style: 'spike' }] }]], { char: 'monkey' });
  def(293, 'a3', '_st', 'fire', [
    ['nova', 0, { at: 'front:1.6', mode: 'line', len: 6, n: 10, spr: 'flame', size: 210, life: 2.4, sweep: 0.4, hit: LINE(6, { st: ['burn', 1.5] }) }]], { char: 'monkey' });
  def(294, 'a3', '_st', 'lava', [
    ['rain', 0, { at: 't2.feet', r: 2.4, spr: 'rock', size: 90, n: 5, every: 0.35, fall: 0.5, slant: -0.7, hgt: 2300, hit: { r: 1, knock: 0.4 }, hitfx: [{ type: 'burst', style: 'kapow', r: 260, n: 11, debris: { spr: 'rock', n: 6, size: 36 } }, { type: 'crack', len: 0.8, n: 5, radial: true, life: 0.8 }] }],
    ['shake', 0.4, { amp: 9, dur: 1.6 }]], { char: 'monkey' });
  def(295, 'a1', '_st', 'fire', [
    ['beam', -0.05, { at: 'tip', len: 3.2, w: 150, kind: 'breath', life: 1.1, hit: ALL({ st: ['burn', 1.5] }) }],
    ['debris', 0, { at: 'tip', spr: 'ember', n: 4, size: 30, speed: 1400, dir: 0, spread: 0.3, grav: -200, life: 0.5, rep: [5, 0.18] }]], { char: 'monkey' });
  // ---- ice magic ----
  def(296, 'a1', '_st', 'ice', [
    ['proj', 0, { from: 'tip', to: 'front:8,2', spr: 'ice', size: 80, speed: 3600, pierce: true, trail: 'ribbon', hit: { st: ['slow', 1] }, hitfx: [{ type: 'burst', style: 'spike', r: 140, n: 7, debris: { spr: 'shard', n: 4 } }] }]], { char: 'penguin' });
  def(297, 'a3', '_st', 'ice', [
    ['ring', 0, { at: 'feet', r: 4, w: 70, style: 'spike', hit: HIT({ r: 3.4, st: ['slow', 1.5], tint: 'ice' }) }],
    ['debris', 0, { at: 'chest', spr: 'shard', n: 14, size: 40, speed: 1800, grav: 800, life: 0.6 }]], { char: 'penguin' });
  def(298, 'a2', '_st', 'ice', [
    ['wave', 0, { at: 'front:0.8', kind: 'ice', len: 6.6, h: 600, speed: 2600, hit: { st: ['slow', 1.2] } }]], { char: 'penguin' });
  def(299, 'idle', '_st', 'snow', [
    ['orbit', 0, { at: 'chest', spr: 'flake', n: 6, r: 1.6, size: 40, speed: 4, life: 2.2 }],
    ['zone', 0, { at: 'feet', kind: 'frost', r: 3.2, life: 2.2, pal: 'ice', tick: 0.6, hit: { st: ['slow', 1] } }]], { char: 'penguin' });
  // ---- lightning ----
  def(300, 'a1', '_st', 'bolt', [
    ['chain', 0, { from: 'tip', jumps: 3, kind: 'bolt', life: 0.3, hit: { st: ['shock', 1] } }],
    ['flash', 0, { a: 0.2 }]], { char: 'penguin' });
  def(301, 'a1', '_st', 'bolt', [
    ['proj', 0, { from: 'tip', to: 'rand', spr: 'firefly', size: 34, count: 5, gap: 0.08, speed: 1500, motion: 'zig', trail: 'dots', upright: true, hit: { st: ['shock', 0.8] }, hitfx: [{ type: 'burst', style: 'spike', r: 90, n: 6, debris: false }] }]], { char: 'penguin' });
  def(302, 'a3', '_st', 'ink', [
    ['cloud', 0, { from: 'front:1.2,4.4', to: 'front:7.6,4.4', life: 2.8, every: 0.32 }]], { char: 'penguin' });
  def(303, 'a3', '_st', 'bolt', [
    ['ring', 0, { at: 't1.feet', r: 0.9, w: 30, style: 'dash', life: 0.9, rep: [3, 0], each: k => ({ at: TGT[k] + '.feet' }) }],
    ['bolt', 0.8, { at: 'tAll', hit: { st: ['shock', 1.5], lift: 0.3 }, r: 200 }],
    ['flash', 0.8, { a: 0.35 }],
    ['shake', 0.8, { amp: 12, dur: 0.3 }]], { char: 'penguin' });
  // ---- poison & earth ----
  def(304, 'a1', '_st', 'poison', [
    ['proj', 0, { from: 'tip', to: 't2', spr: 'bubble', size: 60, speed: 1400, motion: 'arc', trail: 'dots', hit: {}, hitfx: [{ type: 'zone', at: 't2.feet', kind: 'poison', r: 2, life: 2.2, tick: 0.5, hit: { st: ['poison', 1] } }] }],
    ['cloud', 0.45, { from: 't2.top', to: 't2.top', life: 2, pal: 'poison', every: 99 }]], { char: 'monkey' });
  def(305, 'a1', '_st', 'blood', [
    ['link', 0, { from: 'tip', to: 't1', kind: 'tether', life: 1.6 }],
    ['proj', 0.1, { from: 't1', to: 'chest', spr: 'drop', size: 30, speed: 1600, rep: [6, 0.22], trail: 'dots' }],
    ['status', 0, { ids: [0], kind: 'bleed', life: 1.6 }],
    ['heal', 0.6, { at: 'feet', n: 4, kind: 'plus' }]], { char: 'monkey' });
  def(306, 'a1', '_st', 'poison', [
    ['status', -0.3, { ids: [0], kind: 'poison', life: 0.5 }],
    ['icon', 0, { at: 't1.head', kind: 'skull', size: 110, life: 0.6, lift: 300 }],
    ['link', 0.1, { from: 't1', to: 't2', kind: 'vine', life: 0.5 }],
    ['link', 0.1, { from: 't1', to: 't3', kind: 'vine', life: 0.5 }],
    ['status', 0.3, { ids: [1, 2], kind: 'poison', life: 2 }],
    ['burst', 0.3, { at: 't2', style: 'splat', r: 140, n: 7, debris: false }],
    ['burst', 0.3, { at: 't3', style: 'splat', r: 140, n: 7, debris: false }]], { char: 'monkey' });
  def(307, 'a2', '_st', 'earth', [
    ['nova', 0, { at: 'front:1.2', mode: 'line', len: 6.4, n: 10, spr: 'thorn', size: 110, life: 0.9, sweep: 0.45, hit: LINE(6.4, { lift: 0.5 }) }]], { char: 'monkey' });
  // ---- summons ----
  def(308, 'a1', '_st', 'wood', [
    ['summon', 0, { at: 'front:1.5', kind: 'totem', size: 460, life: 2.4, glyph: 'square' }],
    ['status', 0.15, { at: 'tAll', kind: 'taunt', life: 2 }],
    ['link', 0.15, { from: 'front:1.5,1.6', to: 't1', kind: 'vine', life: 0.6, pal: 'leaf' }]], { char: 'monkey' });
  def(309, 'a1', '_st', 'wood', [
    ['summon', 0, { at: 'front:1.3', kind: 'ballista', size: 420, life: 2.6, glyph: 'square', act: { every: 0.6, first: 0.5, hy: 0.45, fx: { type: 'proj', to: 't1', spr: 'arrow', size: 40, speed: 3400, pal: 'steel', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 90, n: 5, debris: false }] } } }]], { char: 'monkey' });
  def(310, 'a3', '_st', 'bone', [
    ['crack', -0.1, { at: 'front:0.6', len: 1, n: 4, radial: true, pal: 'earth', life: 2 }],
    ['summon', 0, { at: 'front:0.9', kind: 'skeleton', size: 440, life: 2.4, rise: true, ring: false, act: { every: 0.7, first: 0.6, fx: { type: 'cut', at: 't1', len: 1.2, w: 34, ang: 50, hit: {} } } }],
    ['summon', 0.12, { at: 'front:1.8', kind: 'skeleton', size: 440, life: 2.3, rise: true, ring: false }],
    ['summon', 0.24, { at: 'front:-0.6', kind: 'skeleton', size: 440, life: 2.2, rise: true, ring: false }]], { char: 'monkey' });
  def(311, 'a1', '_st', 'fire', [
    ['proj', 0, { from: 'tip', to: 'each', spr: 'wisp', size: 50, count: 3, gap: 0.12, speed: 1400, motion: 'wave', trail: 'puff', upright: true, hit: { st: ['burn', 1.5] }, hitfx: [{ type: 'burst', style: 'pop', r: 140, n: 7 }] }]], { char: 'monkey' });
  def(312, 'a3', '_st', 'fire', [
    ['summon', 0, { at: 'front:1.4', kind: 'golem', size: 560, life: 2.8, glyph: 'star', pal: 'lava', act: { every: 1, first: 0.8, hy: 0.6, fx: { type: 'proj', to: 't1', spr: 'fireball', size: 50, speed: 2400, pal: 'fire', hit: {}, hitfx: [{ type: 'burst', style: 'kapow', r: 180, n: 8 }] } } }],
    ['aura', 0.2, { kind: 'flame', r: 1.4, life: 2.2, arrows: true }]], { char: 'monkey' });
  def(313, 'a1', '_st', 'steel', [
    ['summon', 0, { at: 'front:0.8,0.8', kind: 'sword', size: 400, life: 2.4, ring: false, act: { every: 0.5, first: 0.4, fx: { type: 'cut', at: 't1', len: 1.4, w: 34, ang: 30, hit: {} } } }],
    ['summon', 0.15, { at: 'front:1.5,1.2', kind: 'sword', size: 400, life: 2.3, ring: false, act: { every: 0.5, first: 0.65, fx: { type: 'cut', at: 't1', len: 1.4, w: 34, ang: -30, hit: {} } } }],
    ['summon', 0.3, { at: 'front:2.2,0.6', kind: 'sword', size: 400, life: 2.2, ring: false }]], { char: 'monkey' });
  // ---- auras (reserve mana) ----
  def(314, 'idle', '_st', 'rage', [['glyph', -0.1, { at: 'feet', r: 1.8, style: 'star', life: 2 }], ['aura', 0, { kind: 'rage', r: 1.8, life: 2.2, arrows: true }]], { char: 'sheep', aura: 1 });
  def(315, 'idle', '_st', 'steel', [['glyph', -0.1, { at: 'feet', r: 1.8, style: 'cog', life: 2 }], ['aura', 0, { kind: 'shield', r: 1.8, life: 2.2 }]], { char: 'sheep', aura: 1 });
  def(316, 'idle', '_st', 'wind', [['aura', 0, { kind: 'speed', r: 1.8, life: 2.2 }], ['speed', 0.1, { at: 'chest', dir: -1, n: 7, rep: [3, 0.5] }]], { char: 'sheep', aura: 1 });
  def(317, 'idle', '_st', 'fire', [['glyph', -0.1, { at: 'feet', r: 1.8, style: 'tri', life: 2 }], ['aura', 0, { kind: 'flame', r: 1.8, life: 2.2 }]], { char: 'sheep', aura: 1 });
  def(318, 'idle', '_st', 'ice', [['glyph', -0.1, { at: 'feet', r: 1.8, style: 'leaf', life: 2 }], ['aura', 0, { kind: 'snow', r: 1.8, life: 2.2 }]], { char: 'sheep', aura: 1 });
  def(319, 'idle', '_st', 'mana', [['glyph', -0.1, { at: 'feet', r: 1.8, style: 'moon', life: 2 }], ['aura', 0, { kind: 'mana', r: 1.8, life: 2.2, arrows: true }]], { char: 'sheep', aura: 1 });
  def(320, 'idle', '_st', 'dream', [['aura', 0, { kind: 'star', r: 1.8, life: 2.2 }], ['shield', 0.1, { kind: 'hex', r: 2.4, life: 2 }]], { char: 'sheep', aura: 1 });
  def(321, 'idle', '_st', 'mint', [['aura', 0, { kind: 'leaf', r: 1.8, life: 2.2 }], ['ghost', 0.3, { from: 'front:-0.35', to: 'front:-0.35', n: 1, life: 0.5 }], ['ghost', 0.8, { from: 'front:0.35', to: 'front:0.35', n: 1, life: 0.5 }]], { char: 'sheep', aura: 1 });
  // ---- curses: a sign on the ground under the enemies ----
  const curse = (style, pal, kind) => [
    ['proj', 0, { from: 'tip', to: 't2.feet', spr: 'rune', size: 40, speed: 2400, motion: 'arc', nohit: true, groundfx: false, pal }],
    ['glyph', 0.3, { at: 't2.feet', r: 2.6, style, life: 2, pal }],
    ['status', 0.4, { at: 'tAll', kind, life: 2 }]];
  def(322, 'a1', '_st', 'blood', curse('square', 'blood', 'crack'), { char: 'penguin' });
  def(323, 'a1', '_st', 'ice', curse('cog', 'ice', 'slow'), { char: 'penguin' });
  def(324, 'a1', '_st', 'dream', curse('star', 'dream', 'weak'), { char: 'penguin' });
  def(325, 'a1', '_st', 'steel', curse('tri', 'steel', 'dull'), { char: 'penguin' });
  // ---- movement ----
  def(326, 'a3', '', 'phys', [
    ['dash', -0.35, { dx: 2.9, dy: 1.6, dur: 0.38, hold: 0.3, back: 0.35, lines: false }],
    ['ring', 0.03, { at: 'feet', r: 2.6, w: 56, style: 'spike', hit: HIT({ r: 2, knock: 0.3 }) }],
    ['dust', 0.03, { at: 'feet', n: 8, size: 90 }],
    ['shake', 0.03, { amp: 9, dur: 0.2 }]], { char: 'ninja' });
  def(327, 'idle', '', 'mana', [
    ['dash', 0, { dx: 3, blink: true, hold: 0.7, back: 0.001, style: 'pop', spr: 'orb' }],
    ['ring', 0, { at: 'chest', ground: false, r: 1.6, r0: 0.2, w: 30, life: 0.3 }]], { char: 'ninja' });
  def(328, 'run', '', 'wind', [
    ['dash', 0, { dx: 4.2, dur: 0.22, hold: 0.4, back: 0.35 }],
    ['ghost', 0.05, { from: [0, 0], to: [800, 0], n: 3, life: 0.3 }]], { char: 'ninja' });
  def(329, 'idle', '', 'ember', [
    ['dash', 0, { dx: 3.2, blink: true, hold: 0.9, back: 0.001, style: 'kapow', spr: 'ember' }],
    ['zone', 0, { at: [0, 0], kind: 'fire', r: 1.2, life: 2 }],
    ['nova', 0, { at: [0, 0], mode: 'line', len: 3.2, n: 7, spr: 'flame', size: 50, life: 1.6, sweep: 0.15 }]], { char: 'ninja' });
  def(330, 'a2', '', 'steel', [
    ['dash', -0.2, { dx: 3.4, dur: 0.3, hold: 0.25, back: 0.3, lines: false }],
    ['slash', -0.05, { at: 'chest', style: 'circle', r: 300, th: 80, sy: 0.9, life: 0.25, rep: [2, 0.1] }],
    ['cut', 0, { at: 't1', ang: 10, len: 2, w: 44, hit: HIT({ r: 1 }) }],
    ['dust', -0.2, { at: 'feet', n: 5 }]], { char: 'ninja' });
  // ---- traps & turrets ----
  def(331, 'a1', 'throw', 'ember', [
    ['proj', 0, { from: 'hand', to: 't1.feet', spr: 'disc', size: 40, speed: 1800, motion: 'arc', nohit: true, groundfx: false }],
    ['scatter', 0.3, { pts: [[700, 0]], spr: 'disc', size: 60, life: 1.2, pop: 0.5, popfx: { type: 'burst', style: 'kapow', r: 300, n: 12, pal: 'fire' }, hit: { st: ['burn', 1.5] } }],
    ['zone', 0.85, { at: 't1.feet', kind: 'fire', r: 1.6, life: 1.8 }]], { char: 'lizard' });
  def(332, 'a1', 'throw', 'steel', [
    ['proj', 0, { from: 'hand', to: 't1.feet', spr: 'trap', size: 40, speed: 1800, motion: 'arc', nohit: true, groundfx: false }],
    ['scatter', 0.3, { pts: [[700, 0]], spr: 'trap', size: 70, life: 1.6, pop: 0.45, popfx: { type: 'bite', size: 0.7, pal: 'steel' }, hit: { st: ['bind', 2] } }]], { char: 'lizard' });
  def(333, 'a1', 'throw', 'fire', [
    ['scatter', 0, { pts: [[700, 0], [1130, 0], [1560, 0]], spr: 'mine', size: 50, life: 1.3, pop: 0.8, popfx: { type: 'burst', style: 'kapow', r: 280, n: 12, flash: 0.15 }, hit: { lift: 0.5 } }],
    ['icon', 0.5, { at: 'top', kind: 'exclaim', size: 110, life: 0.4, lift: 30 }],
    ['shake', 0.8, { amp: 12, dur: 0.3 }]], { char: 'lizard' });
  const mgShot = { type: 'proj', to: 'rand', spr: 'bullet', size: 22, speed: 4400, trail: 'none', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 60, n: 4, debris: false }] };
  def(334, 'a1', 'throw', 'steel', [
    ['summon', 0, { at: 'front:1.2', kind: 'turret', size: 380, life: 2.8, glyph: 'square', act: { every: 0.12, first: 0.4, hy: 0.62, fx: mgShot } }],
    ['summon', 0.2, { at: 'front:-0.8', kind: 'turret', size: 380, life: 2.6, glyph: 'square', act: { every: 0.12, first: 0.5, hy: 0.62, fx: mgShot } }]], { char: 'lizard' });

  // ======================= เม็ดแนว 12 หาง (12-tails gems) =======================
  def(335, 'a1', '_st', 'charm', [
    ['proj', 0, { from: 'tip', to: 't1', spr: 'heart', size: 50, speed: 2200, motion: 'wave', trail: 'dots', hit: { st: ['charm', 2.4], tint: 'charm', tintT: 2.4 }, hitfx: [{ type: 'burst', style: 'flower', r: 200, n: 6, debris: { spr: 'heart', n: 5, size: 28 } }] }],
    ['proj', 0.6, { from: 't1', to: 't2', spr: 'fist', size: 36, speed: 2400, hit: {}, hitfx: [{ type: 'burst', style: 'pop', r: 120, n: 6 }] }]], { char: 'cat' });
  def(336, 'a1', '_st', 'dream', [
    ['link', 0, { from: 'hand', to: 't1.head', kind: 'string', life: 2 }],
    ['link', 0, { from: 'hand', to: 't1', kind: 'string', life: 2 }],
    ['status', 0.05, { ids: [0], kind: 'puppet', life: 2 }],
    ['hit', 0.5, { ids: [0], hit: { pull: 980 } }],
    ['burst', 0.9, { at: 't2', style: 'pop', r: 160, n: 7, pal: 'phys', hit: HIT({ r: 0.6 }) }]], { char: 'cat' });
  def(337, 'a3', '_st', 'dream', [
    ['ring', 0, { at: 't2.feet', r: 2.6, w: 50, style: 'wave' }],
    ['orbit', 0, { at: 't2.head', spr: 'star', n: 5, r: 1.6, size: 30, speed: 5, life: 1 }],
    ['status', 0.1, { at: 'tAll', kind: 'confuse', life: 2 }]], { char: 'cat' });
  def(338, 'a2', '_st', 'ink', [
    ['proj', 0, { from: 'tip', to: 't2.feet', spr: 'puff', size: 50, speed: 2000, motion: 'arc', nohit: true, groundfx: false }],
    ['zone', 0.3, { at: 't2.feet', kind: 'shadow', r: 2.4, life: 2.4 }],
    ['debris', 0.3, { at: 't2', spr: 'puff', n: 8, size: 90, speed: 500, grav: -100, life: 1.4 }],
    ['status', 0.4, { at: 'tAll', kind: 'blind', life: 2 }]], { char: 'cat' });
  def(339, 'a1', '_st', 'dream', [
    ['link', -0.1, { from: 'chest', to: 't1', kind: 'light', life: 0.3 }],
    ['dash', 0.05, { dx: 2.9, blink: true, hold: 0.9, back: 0.001, style: 'star', spr: 'star' }],
    ['hit', 0.05, { ids: [0], hit: { snap: 0 } }],
    ['burst', 0.05, { at: 't1', style: 'star', r: 220, n: 8, debris: false }]], { char: 'cat' });
  def(340, 'a1', '_st', 'dream', [
    ['summon', 0, { at: 'front:1.5', kind: 'shadowclone', size: 520, life: 2, glyph: 'eye' }],
    ['status', 0.1, { at: 'tAll', kind: 'taunt', life: 1.8 }],
    ['burst', 1.9, { at: 'front:1.5,1.6', style: 'star', r: 360, n: 12, debris: { spr: 'star', n: 8 } }],
    ['status', 1.95, { at: 'tAll', kind: 'confuse', life: 1.6 }]], { char: 'cat' });
  def(341, 'a1', '_st', 'dream', [
    ['summon', 0, { at: 'front:1.2,0.8', kind: 'orbEye', size: 300, life: 2.6, glyph: 'moon', act: { every: 0.22, first: 0.4, hy: 0.6, fx: { type: 'proj', to: 'rand', spr: 'star', size: 24, speed: 2600, trail: 'dots', hit: {}, hitfx: [{ type: 'burst', style: 'pop', r: 70, n: 4, debris: false }] } } }]], { char: 'cat' });
  def(342, 'hurt>a1', '_st', 'ink', [
    ['proj', -0.15, { from: 't1', to: 'chest', spr: 'fist', size: 40, speed: 2600, pal: 'steel', nohit: true, groundfx: false }],
    ['icon', 0, { at: 'head', kind: 'eye', size: 110, life: 0.5 }],
    ['summon', 0, { h: 2, at: 'front:1', kind: 'shadowclone', size: 500, life: 0.9, glyph: 'eye' }],
    ['proj', 0.15, { h: 2, from: 'front:1,1.6', to: 't1', spr: 'fist', size: 50, speed: 2600, trail: 'ghost', hit: { knock: 0.5 }, hitfx: [{ type: 'burst', style: 'kapow', r: 220, n: 10 }] }]], { char: 'cat' });
  def(343, 'a1', '_st', 'shadow', [
    ['link', 0, { from: 'hand', to: 't1', kind: 'tether', life: 2 }],
    ['summon', 0.05, { at: 't1.head', kind: 'wisp', size: 260, life: 1.9, ring: false }],
    ['status', 0.05, { ids: [0], kind: 'bind', life: 1 }],
    ['status', 1, { ids: [0], kind: 'slow', life: 1 }],
    ['burst', 0.2, { at: 't1', style: 'spike', r: 120, n: 6, debris: false, rep: [4, 0.4] }]], { char: 'cat' });
  def(344, 'idle', '_st', 'shadow', [
    ['aura', 0, { kind: 'bat', r: 1.6, life: 2.4 }],
    ['status', 0, { ids: [0, 1], kind: 'confuse', life: 2.4 }],
    ['proj', 0.2, { from: 'chest', to: 't1', spr: 'bat', size: 40, count: 3, gap: 0.1, speed: 1500, motion: 'wave', trail: 'none', upright: true, hit: {}, hitfx: [{ type: 'bite', size: 0.35, pal: 'shadow' }] }],
    ['proj', 0.9, { from: 'chest', to: 't2', spr: 'bat', size: 40, count: 3, gap: 0.1, speed: 1500, motion: 'wave', trail: 'none', upright: true, hit: {}, hitfx: [{ type: 'bite', size: 0.35, pal: 'shadow' }] }]], { char: 'cat', aura: 1 });
  def(345, 'a1', '_st', 'blood', [
    ['status', -0.3, { ids: [0], kind: 'poison', life: 0.6 }],
    ['status', -0.3, { ids: [0], kind: 'burn', life: 0.6 }],
    ['status', -0.3, { ids: [0], kind: 'slow', life: 0.6 }],
    ['stamp', 0, { at: 't1', spr: 'fist', size: 120, life: 0.3 }],
    ['burst', 0.02, { at: 't1', style: 'splat', r: 360, n: 12, flash: 0.15 }],
    ['text', 0.05, { at: 't1.head', txt: '+75%', size: 150 }]], { char: 'cat' });
  def(346, 'a1', '_st', 'shadow', [
    ['glyph', -0.1, { at: 't2.feet', r: 1.6, style: 'leaf', life: 2.2 }],
    ['link', 0.05, { from: 't2.feet', to: 't2', kind: 'vine', life: 0.22, rep: [8, 0.22], each: k => ({ to: TGT[[1, 0, 2, 1, 0, 1, 2, 1][k]] }) }],
    ['cut', 0.08, { at: 't2', len: 1.6, w: 32, rep: [8, 0.22], each: k => ({ at: TGT[[1, 0, 2, 1, 0, 1, 2, 1][k]], ang: (k * 61) % 160 - 80, hit: { st: ['curse', 1] } }) }],
    ['debris', 0.1, { at: 't2', spr: 'star', pal: 'true', n: 3, size: 26, rep: [4, 0.44] }]], { char: 'cat' });
  def(347, 'a3', '_st', 'leaf', [
    ['glyph', -0.2, { at: 'front:1.8', r: 2, style: 'eye', life: 2 }],
    ['crack', 0, { at: 'front:1.3', len: 0.8, n: 5, radial: true, pal: 'earth', life: 1.6 }],
    ['summon', 0, { at: 'front:1.3', kind: 'zombie', size: 430, life: 2.2, rise: true, ring: false }],
    ['summon', 0.15, { at: 'front:2.3', kind: 'zombie', size: 430, life: 2.1, rise: true, ring: false }],
    ['debris', 0, { at: 'front:1.8', spr: 'rock', pal: 'earth', n: 8, size: 30, speed: 900 }]], { char: 'cat' });
  def(348, 'a1', 'throw', 'gold', [
    ['proj', 0, { from: 'hand', to: 'front:1.4', spr: 'coin', size: 34, speed: 1400, motion: 'arc', nohit: true, groundfx: false, endfx: [{ type: 'burst', style: 'star', r: 120, n: 6, debris: false }] }],
    ['summon', 0.35, { at: 'front:1.4', kind: 'leopard', size: 440, life: 2, glyph: 'cog' }],
    ['summon', 0.45, { at: 'front:0.4', kind: 'leopard', size: 440, life: 1.9, glyph: 'cog' }]], { char: 'rabbit' });
  def(349, 'idle', '', 'leaf', [
    ['summon', 0, { at: 'feet', kind: 'tent', size: 760, life: 2.6, ring: false }],
    ['fade', 0.05, { to: 0, dur: 0.1, hold: 2.3, back: 0.1 }],
    ['icon', 0.3, { at: 'top', kind: 'zzz', size: 140, life: 2, lift: -100 }],
    ['heal', 1.2, { at: 'feet', n: 8, kind: 'plus' }],
    ['text', 2.0, { at: 'top', txt: '100%' }]], { char: 'lizard' });
  def(350, 'idle', '', 'ember', [
    ['summon', 0, { at: 'front:1', kind: 'campfire', size: 420, life: 2.6, ring: false }],
    ['aura', 0.1, { at: 'front:1', kind: 'flame', r: 2, life: 2.4 }],
    ['heal', 0.5, { at: 'feet', n: 5, kind: 'plus', rep: [2, 0.8] }]], { char: 'lizard' });
  def(351, 'idle', '', 'gold', [
    ['summon', 0, { at: 'front:1.5', kind: 'stall', size: 520, life: 2.6, glyph: 'cog' }],
    ['debris', 0.3, { at: 'front:1.5,0.8', spr: 'coin', n: 8, size: 30, speed: 800, dir: 1.57, spread: 0.6, rep: [2, 0.8] }]], { char: 'rabbit' });
  def(352, 'a1', 'throw', 'teal', [
    ['proj', 0, { from: 'hand', to: 'front:8,2', spr: 'gem', size: 34, speed: 3600, spin: 20, pierce: true, trail: 'dots', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 120, n: 6, debris: { spr: 'shard', n: 3 } }] }],
    ['text', 0.05, { at: 'top', txt: '+40%', size: 110 }]], { char: 'rabbit' });
  def(353, 'a2', 'throw', 'dream', [
    ['proj', 0, { from: 'hand', to: 'front:1.4', spr: 'bottle', size: 46, speed: 1400, motion: 'arc', spin: 10, pal: 'mana', nohit: true, groundfx: false }],
    ['proj', 0.08, { from: 'hand', to: 'front:2.2', spr: 'bottle', size: 46, speed: 1400, motion: 'arc', spin: 10, pal: 'rose', nohit: true, groundfx: false }],
    ['proj', 0.16, { from: 'hand', to: 't1.feet', spr: 'bottle', size: 46, speed: 1400, motion: 'arc', spin: 10, pal: 'poison', hit: { st: ['poison', 2] }, hitfx: [{ type: 'burst', style: 'splat', r: 160, n: 7 }] }],
    ['scatter', 0.42, { pts: [[336, 0]], spr: 'bottle', size: 46, life: 1.5, pal: 'mana' }],
    ['scatter', 0.5, { pts: [[528, 0]], spr: 'bottle', size: 46, life: 1.4, pal: 'rose' }],
    ['text', 0.5, { at: 'front:1.8,2', txt: '?', size: 170 }]], { char: 'rabbit' });
  def(354, 'idle', '', 'rage', [
    ['stamp', 0, { at: 'top', spr: 'book', size: 120, lift: 100, life: 1.4 }],
    ['status', 0.1, { at: 'tAll', kind: 'mark', life: 0.8 }],
    ['cut', 0.6, { at: 'tAll', ang: 50, len: 2, w: 54, hit: { knock: 0.3 } }],
    ['cut', 0.66, { at: 'tAll', ang: -50, len: 2, w: 54 }],
    ['flash', 0.6, { a: 0.25 }],
    ['text', 0.62, { at: 't2.head', txt: '150%', size: 150 }]], { char: 'lizard' });
  def(355, 'a3', '_dg', 'blood', [
    ['status', -0.4, { ids: [0], kind: 'down', life: 1.6 }],
    ['dash', -0.3, { dx: 2.6, dy: 1.6, dur: 0.3, hold: 0.35, back: 0.35, lines: false }],
    ['thrust', 0, { at: 'hand', len: 1.6, w: 70, ang: -75, hit: HIT({ r: 1 }) }],
    ['thrust', 0.15, { at: 'hand', len: 1.6, w: 70, ang: -105, hit: HIT({ r: 1 }) }],
    ['burst', 0.17, { at: 't1.feet', style: 'kapow', r: 300, n: 12, flash: 0.2 }],
    ['shake', 0.17, { amp: 12, dur: 0.3 }]], { char: 'cat' });
  def(356, 'idle', '', 'teal', [
    ['summon', -0.2, { at: 'ally', kind: 'ally', size: 480, life: 0.4, ring: false }],
    ['glyph', 0, { at: 'feet', r: 2.4, style: 'wave', life: 0.6 }],
    ['dash', 0.15, { dx: 3.6, blink: true, hold: 1, back: 0.001, style: 'pop', spr: 'star' }],
    ['summon', 0.18, { at: 'front:-1.4', kind: 'ally', size: 480, life: 1, ring: false }],
    ['glyph', 0.18, { at: 'front:0', r: 2.4, style: 'wave', life: 0.8 }],
    ['debris', 0.18, { at: 'chest', spr: 'chain', pal: 'steel', n: 5, size: 28 }]], { char: 'penguin' });
  def(357, 'idle', '', 'dream', [
    ['glyph', 0, { at: 'chest', ground: false, r: 1.6, style: 'eye', life: 2.4 }],
    ['fade', 0.1, { to: 0, dur: 0.2, hold: 1.8, back: 0.2 }],
    ['orbit', 0.05, { at: 'chest', spr: 'star', n: 6, r: 1.2, size: 30, speed: -5, life: 2.2 }],
    ['text', 0.4, { at: 'top', txt: '2s' }]], { char: 'penguin' });

  // ======================= TL STYLE (owner 2026-12-03): หมาป่ามิ้นต์ — scimitar arcs (Totem Legend cat KArc), wind blades, moon, night =======================
  // fx(t, effect, opts): effects live in web/tl_fx_core.js + tl_hero_mint.js (TL units, hero ≈ 72 px). Hits stay on our layers (hit: …).
  const MINT_ARC = (h, shape, o) => fx(-(o && o.lead || 0.045), 'arc', Object.assign({ h, shape, R: 74, W: 18, dx: 28, lead: 0.045, pal: 'mint' }, o || {}));
  tl(0, 'a1>a2>a3', '', 'mint', [
    MINT_ARC(1, 'rise'),
    fx(0, 'line', { h: 1, tid: 0, pal: 'mint', len: 58, ang: -0.7, hit: HIT({ r: 1 }) }),
    ['text', 0, { h: 1, at: 't1.head', txt: '×1', size: 120 }],
    MINT_ARC(2, 'fall', { R: 78, W: 20 }),
    fx(0, 'line', { h: 2, tid: 0, pal: 'mint', len: 64, ang: 0.6, hit: HIT({ r: 1 }) }),
    ['text', 0, { h: 2, at: 't1.head', txt: '×2', size: 135 }],
    MINT_ARC(3, 'up', { R: 88, W: 26, lead: 0.05 }),
    fx(0, 'burst', { h: 3, tid: 0, pal: 'mint', R: 40, n: 10, hit: HIT({ r: 1, knock: 0.3 }) }),
    fx(0, 'line', { h: 3, tid: 0, pal: 'mint', len: 84, ang: -1.25, w: 4.5 }),
    fx(0.01, 'debris', { h: 3, at: 't1', ns: ['axo:leaf0', 'axo:leaf1'], cnt: 6, w: 13, spd: 120, up: 120, grav: 160, drag: 2.2, term: 36, life: 1.1 }),
    ['text', 0, { h: 3, at: 't1.head', txt: '×3', size: 155 }]], { proc: 1 });

  // ใบมีดวายุ: hold 1 s (wind gathers on the blade, the wind seal turns), one flat sweep, a blade of wind flies straight through the line
  tl(1, 'a2', '', 'wind', [
    fx(-0.5, 'gather', { at: 'tip', pal: 'wind', life: 0.5, n: 20, rad: 54, R1: 11 }),
    fx(-0.48, 'art', { n: 'cat:windMark', at: 'tip', w: 36, life: 0.5, pop: 0.14, s0: 0.3, spin: 5, fo: 0.12 }),
    fx(-0.4, 'whirl', { at: 'feet', im: 'axo:leaf0', n: 8, r0: 24, r1: 44, z0: 6, z1: 50, va: 9, hold: 0.4, s: 0.9 }),
    fx(-0.05, 'arc', { shape: 'flatR', R: 94, W: 26, dx: 18, lead: 0.05, pal: 'wind', z: 44 }),
    fx(0, 'fly', { n: 'dra:windS', from: 'front:0.6,1.45', to: 'front:9.5,1.45', dur: 0.32, w: 130, s0: 0.75, s1: 1.15, trail: 'star', pal: 'wind', turn: 0 }),
    fx(0, 'fly', { n: 'dra:windT', from: 'front:0.4,0.9', to: 'front:9,0.9', dur: 0.36, w: 90, s0: 0.7, s1: 1, pal: 'wind', turn: 0 }),
    fx(0.08, 'line', { tid: 0, pal: 'wind', len: 76, ang: 0.12, w: 4, hit: { knock: 0.25 } }),
    fx(0.15, 'line', { tid: 1, pal: 'wind', len: 76, ang: -0.1, w: 4, hit: { knock: 0.25 } }),
    fx(0.21, 'line', { tid: 2, pal: 'wind', len: 76, ang: 0.18, w: 4, hit: { knock: 0.25 } }),
    fx(0.06, 'debris', { at: 'front:3.2,1.2', ns: ['axo:leaf0', 'axo:leaf1', 'cat:petalW'], cnt: 9, w: 12, spd: 190, up: 70, grav: 110, drag: 2.4, term: 28, dir: 0, spread: 0.45, life: 1.3 }),
    ['speed', 0.02, { at: 'chest', dir: -1, n: 8 }]]);

  // เขี้ยวรัตติกาล: predator eyes open in the dark behind him, six night arcs spin round him (each wider, alternating planes), a crescent moon falls on the prey
  tl(2, 'a2', '', 'night', [
    fx(-0.32, 'mint.eyes', { n: 'jag:eyesT', w: 70, life: 0.62 }),
    fx(-0.3, 'gather', { at: 'tip', pal: 'night', life: 0.3, n: 14, rad: 44, img: 'core', R1: 9 }),
    fx(-0.04, 'arc', { shape: 'slashL', R: 70, W: 18, lead: 0.04, sweep: 0.09, fade: 0.14, pal: 'night', z: 40, rep: [6, 0.11], each: k => ({ shape: k % 2 ? 'slashR' : 'slashL', R: 70 + k * 8, W: 18 + k * 3, z: 38 + k * 2 }) }),
    fx(0, 'glint', { at: 'tNear', r: 2.6, pal: 'night', s: 15, rep: [6, 0.11], hit: {} }),
    fx(0.38, 'fly', { n: 'kit:moonC', from: 'sky:1.3,3.2', to: 't1', dur: 0.2, w: 96, s0: 0.6, s1: 1.1, rot: 0.9, turn: 0, trail: 'star', pal: 'moon', ease: 'in' }),
    fx(0.6, 'burst', { tid: 0, pal: 'night', R: 48, n: 11 }),
    fx(0.6, 'ring', { at: 't1.feet', pal: 'night', r0: 12, r1: 110, w: 7, life: 0.45, segs: 4 }),
    fx(0.62, 'glints', { at: 't1', pal: 'moon', n: 8, r: 60, life: 0.7 })], { stop: 0.1 });

  // หอนจันทร์: the full moon rises, a moonlit spirit wolf rises behind him and howls, rings of sound roll out both ways, moonlight wraps him (team buff)
  tl(3, 'idle', '', 'moon', [
    fx(-0.2, 'art', { n: 'kit:moonF', at: 'top', dz: 4, w: 46, life: 1.8, pop: 0.3, s0: 0.5, fo: 0.5, layer: 'ground' }),
    fx(-0.12, 'art', { n: 'mint:howlMoon', at: 'front:-0.55,2.55', w: 112, life: 1.35, pop: 0.22, s0: 0.55, fo: 0.45, a: 0.95, layer: 'ground' }),
    fx(0, 'sound', { at: 'head', pal: 'moon', r0: 10, r1: 92, n: 3, gap: 0.14, life: 0.6, w: 4.5 }),
    fx(0.05, 'aura', { pal: 'moon', life: 1.8, w: 120, Ht: 92 }),
    fx(0.1, 'glints', { at: 'top', pal: 'moon', n: 9, r: 60, life: 0.9 })]);

  // ฟันกางเขน: two crossing cuts leave an X on the target and a burning cross on the ground — then the light falls into it (fire)
  tl(4, 'a1', '', 'phys', [
    fx(-0.05, 'arc', { shape: 'slashL', R: 90, W: 24, dx: 26, lead: 0.05, pal: 'steel' }),
    fx(0.03, 'arc', { shape: 'slashR', R: 90, W: 24, dx: 26, lead: 0.045, pal: 'steel' }),
    fx(0.02, 'line', { tid: 0, pal: 'steel', len: 92, ang: 0.8, w: 4.5, hit: HIT({ r: 1.4 }) }),
    fx(0.09, 'line', { tid: 0, pal: 'steel', len: 92, ang: -0.8, w: 4.5, hit: HIT({ r: 1.4 }) }),
    fx(0.09, 'burst', { tid: 0, pal: 'steel', R: 44, n: 8 }),
    fx(0.12, 'mint.cross', { at: 't1.feet', R: 50, life: 0.95, pal: 'ember' }),
    fx(0.5, 'pillar', { at: 't1.feet', R: 34, Ht: 320, life: 0.7, drop: 0.1, pal: 'sun', shake: [9, 0.2], hit: HIT({ r: 1.2, tint: 'fire' }) }),
    fx(0.6, 'crater', { at: 't1.feet', scale: 0.7 }),
    fx(0.62, 'embers', { at: 't1', n: 12, spd: 180, up: 170 })]);

  // ใจกล้า: a heart of light beats over him, rose petals, a warm ring
  tl(5, 'idle', '', 'rose', [
    fx(-0.05, 'art', { n: 'sheep:heart', at: 'top', dz: 10, w: 30, life: 1.1, pop: 0.2, s0: 0.3, fo: 0.4, vz: 14 }),
    fx(0, 'petals', { at: 'chest', n: 8, spd: 80, up: 90 }),
    fx(0, 'aura', { pal: 'rose', life: 1.3, w: 100, Ht: 80 })], { aura: 1, proc: 1 });

  // ฟันดูดชีวิต: a blood arc, the cut bleeds, three drops of life curve back into him
  tl(6, 'a1', '', 'blood', [
    MINT_ARC(1, 'rise', { pal: 'blood', R: 80, W: 22 }),
    fx(0, 'line', { tid: 0, pal: 'blood', len: 70, ang: -0.7, hit: HIT({ r: 1 }) }),
    fx(0.02, 'drops', { tid: 0, n: 3 }),
    fx(0.1, 'orb', { tid: 0, n: 3 }),
    fx(0.5, 'plus', { n: 3 }),
    ['heal', 0.5, { at: 'feet', amount: 60 }]], { proc: 1 });

  // ทลายเกราะ: steel cut, the armour plates of the target burst off and clatter down, a cracked shield over it
  tl(7, 'a2', '', 'steel', [
    MINT_ARC(1, 'fall', { pal: 'steel', R: 84, W: 22 }),
    fx(0, 'burst', { tid: 0, pal: 'steel', R: 42, n: 10, hit: HIT({ r: 1, st: ['dull', 3] }) }),
    fx(0, 'line', { tid: 0, pal: 'steel', len: 74, ang: 0.7 }),
    fx(0.01, 'debris', { at: 't1', ns: ['jag:plate0', 'jag:plate1'], cnt: 6, w: 18, spd: 150, up: 200, grav: 620, life: 1.2 }),
    fx(0.05, 'art', { n: 'wolf:shieldX', at: 't1.top', dz: 8, w: 30, life: 1, pop: 0.16, s0: 0.4, fo: 0.4, follow: 't1' })], { proc: 1 });

  // ลมหายใจที่สอง: a breath of leaves whirls round him, the healing cross shines, life lights flow in
  tl(9, 'hurt', '', 'heal', [
    ['flash', 0, { a: 0.25, color: '#c8ffd8' }],
    fx(0, 'whirl', { at: 'feet', im: 'axo:leaf0', n: 14, r0: 18, r1: 46, z0: 4, z1: 70, va: 8, hold: 0.7, s: 1 }),
    fx(0.02, 'whirl', { at: 'feet', im: 'axo:leaf1', n: 8, r0: 14, r1: 40, z0: 10, z1: 60, va: -7, hold: 0.6, s: 0.9 }),
    fx(0.05, 'art', { n: 'axo:cross', at: 'top', dz: 6, w: 28, life: 1, pop: 0.18, s0: 0.3, fo: 0.4, vz: 18 }),
    fx(0.05, 'helix', { pal: 'heal', life: 1.1, R: 28, Ht: 100 }),
    fx(0.1, 'art', { n: 'axo:sprout', at: 'feet', w: 26, life: 1, pop: 0.2, s0: 0.2, fo: 0.35, ay: 0.95 }),
    ['heal', 0.3, { at: 'feet', amount: 120 }]], { proc: 1 });

  // สวนกลับ: the blow is parried on a shield of light (gold flash), then he answers with a golden cut
  tl(14, 'hurt>a2', '', 'gold', [
    fx(-0.02, 'art', { h: 1, n: 'wolf:shieldS', at: 'front:0.5,1.4', w: 34, life: 0.4, pop: 0.08, s0: 0.5, fo: 0.2 }),
    fx(0, 'glint', { h: 1, tid: 0, pal: 'gold', s: 6, z: 0 }),
    fx(0, 'flare', { h: 1, at: 'front:0.75,1.7', pal: 'gold', size: 34, life: 0.22 }),
    ['icon', 0, { h: 1, at: 'head', kind: 'exclaim', size: 110, life: 0.5 }],
    MINT_ARC(2, 'rise', { pal: 'gold', R: 86, W: 24 }),
    fx(0, 'burst', { h: 2, tid: 0, pal: 'gold', R: 44, n: 10, hit: HIT({ r: 1, knock: 0.3 }) }),
    fx(0, 'line', { h: 2, tid: 0, pal: 'gold', len: 80, ang: -0.8 })], { proc: 1 });

  // ตัดจังหวะ: a wind dash through the target's guard, a clean cut, the target is stunned
  tl(15, 'a2', '', 'wind', [
    ['dash', -0.12, { dx: 1.6, dur: 0.1, hold: 0.12, back: 0.25 }],
    ['ghost', -0.12, { from: [0, 0], to: [380, 0], n: 3, life: 0.3 }],
    fx(-0.1, 'streak', { from: 'feet', to: 't1.feet', z: 30, w: 10, life: 0.24, pal: 'wind' }),
    fx(0, 'line', { tid: 0, pal: 'wind', len: 86, ang: 0.05, w: 4.5, hit: HIT({ r: 1, st: ['stun', 1.5] }) }),
    fx(0, 'glint', { tid: 0, pal: 'wind', s: 18 })], { proc: 1 });

  // คมมืด: shadow wisps are drawn into the blade, a violet cut, claw marks of darkness on the target
  tl(17, 'a1', '', 'shadow', [
    fx(-0.4, 'gather', { at: 'tip', pal: 'shadow', life: 0.4, n: 16, rad: 46, img: 'core', R1: 9 }),
    fx(-0.36, 'debris', { at: 'tip', ns: ['jag:wisp0', 'jag:wisp1'], cnt: 3, w: 14, spd: 20, up: 40, grav: -20, life: 0.4 }),
    MINT_ARC(1, 'rise', { pal: 'shadow', R: 84, W: 24 }),
    fx(0, 'burst', { tid: 0, pal: 'shadow', R: 40, n: 9, hit: HIT({ r: 1 }) }),
    fx(0.02, 'art', { n: 'jag:rakeV', at: 't1', w: 64, life: 0.45, pop: 0.06, s0: 0.6, fo: 0.25, rot: 0.2 })], { proc: 1 });

  // ดาบคู่ประสาน: both blades at once — a rising mint arc crosses a falling steel arc
  tl(18, 'a1', '', 'steel', [
    MINT_ARC(1, 'rise', { pal: 'mint', R: 80, W: 20 }),
    MINT_ARC(1, 'fall', { pal: 'steel', R: 86, W: 20, lead: 0.05 }),
    fx(0, 'line', { tid: 0, pal: 'mint', len: 72, ang: -0.75, hit: HIT({ r: 1 }) }),
    fx(0.05, 'line', { tid: 0, pal: 'steel', len: 72, ang: 0.75, hit: HIT({ r: 1 }) }),
    ['text', 0.05, { at: 't1.head', txt: '×2', size: 130 }]], { proc: 1 });

  // จังหวะสังหาร: the prey is marked, he closes in, one heavy red cut that tears it open
  tl(19, 'a3', '', 'rage', [
    fx(-0.45, 'art', { n: 'jag:prey', at: 't1.head', dz: 6, w: 34, life: 0.55, pop: 0.12, s0: 0.4, fo: 0.15, follow: 't1' }),
    ['dash', -0.15, { dx: 1.2, dur: 0.1, hold: 0.1, back: 0.25 }],
    MINT_ARC(1, 'up', { pal: 'rage', R: 92, W: 30, lead: 0.05 }),
    fx(0, 'burst', { tid: 0, pal: 'rage', R: 52, n: 12, hit: HIT({ r: 1, crit: 1, knock: 0.35 }) }),
    fx(0.01, 'rip', { tid: 0, pal: 'rage', len: 50, ang: -1.0 }),
    fx(0.02, 'drops', { tid: 0, n: 4 }),
    ['shake', 0, { amp: 9, dur: 0.2 }],
    ['text', 0.05, { at: 't1.head', txt: 'CRIT!', size: 140, pal: 'gold' }]], { proc: 1 });

  // ระบำดาบ: a dance of four quick steel arcs in four directions, white petals in the air, a double cut to end
  tl(12, 'a2', '', 'steel', [
    fx(-0.34, 'arc', { shape: 'slashL', R: 70, W: 16, dx: 22, lead: 0.03, sweep: 0.08, pal: 'steel', rep: [4, 0.08], each: k => ({ shape: ['slashL', 'slashR', 'rise', 'fall'][k], R: 70 + k * 4 }) }),
    fx(-0.3, 'line', { tid: 0, pal: 'steel', len: 58, rep: [4, 0.08], hit: {} }),
    fx(-0.3, 'petals', { at: 'chest', n: 8, spd: 90, up: 60, im: 'cat:petalW' }),
    MINT_ARC(1, 'rise', { pal: 'steel', R: 92, W: 26, lead: 0.05 }),
    MINT_ARC(1, 'fall', { pal: 'mint', R: 96, W: 22, lead: 0.06 }),
    fx(0, 'burst', { tid: 0, pal: 'steel', R: 44, n: 10, hit: HIT({ r: 1.2 }) }),
    ['text', 0.05, { at: 't1.head', txt: '×5', size: 140 }]]);

  // ทัพผู้กล้า (ult): the war banner is planted, a golden pillar falls on him, runes circle, the roar makes every enemy turn on him
  tl(8, 'a3', '', 'gold', [
    fx(-0.2, 'gather', { at: 'chest', pal: 'gold', life: 0.25, n: 20, rad: 60, R1: 14 }),
    fx(0, 'pillar', { at: 'feet', R: 30, Ht: 300, life: 0.55, drop: 0.1, pal: 'holy', shake: [8, 0.25] }),
    fx(0.08, 'art', { n: 'wolf:banner', at: 'front:-0.9,0', w: 46, life: 2, pop: 0.2, s0: 0.3, fo: 0.5, ay: 0.98 }),
    fx(0.25, 'art', { n: 'wolf:runeG0', at: 'front:0,2', w: 24, life: 1.5, pop: 0.15, s0: 0.3, fo: 0.5, rep: [5, 0.06], each: k => ({ n: 'wolf:runeG' + k, at: 'front:' + (Math.cos(k * 1.257 + 0.6) * 1.5).toFixed(2) + ',' + (2.1 + Math.sin(k * 1.257 + 0.6) * 0.55).toFixed(2) }) }),
    fx(0.1, 'ring', { pal: 'gold', r0: 20, r1: 150, w: 8, life: 0.5, segs: 5 }),
    fx(0.12, 'sound', { at: 'head', pal: 'gold', r0: 12, r1: 110, n: 3, gap: 0.12, life: 0.55, w: 5 }),
    fx(0.15, 'aura', { pal: 'gold', life: 2, w: 130, Ht: 110 }),
    ['status', 0.3, { at: 'tAll', kind: 'taunt', life: 2 }]]);

  // จันทร์ดับ (ult): a streak of night through the whole line, then the eclipse rises behind them and a giant crescent moon cuts back
  tl(16, 'a2>a3', '', 'night', [
    ['dash', -0.1, { h: 1, dx: 6.6, dur: 0.12, hold: 0.45, back: 0.3 }],
    ['ghost', -0.1, { h: 1, from: [0, 0], to: [1500, 0], n: 5, life: 0.35 }],
    fx(-0.08, 'streak', { h: 1, from: 'feet', to: 'front:7,0', z: 30, w: 14, life: 0.35, pal: 'night' }),
    fx(-0.02, 'line', { h: 1, tid: 0, pal: 'night', len: 80, ang: 0.05, w: 4.5, hit: {} }),
    fx(0.02, 'line', { h: 1, tid: 1, pal: 'night', len: 80, ang: -0.05, w: 4.5, hit: {} }),
    fx(0.06, 'line', { h: 1, tid: 2, pal: 'night', len: 80, ang: 0.1, w: 4.5, hit: {} }),
    fx(-0.1, 'art', { h: 2, n: 'jag:eclipse', at: 't2.top', dz: 20, w: 120, life: 0.9, pop: 0.25, s0: 0.4, fo: 0.4, layer: 'ground' }),
    fx(-0.05, 'fly', { h: 2, n: 'kit:moonC', from: 'front:7.5,2.2', to: 'front:1.2,0.8', dur: 0.2, w: 150, s0: 0.8, s1: 1.1, rot: 0.6, turn: 0, trail: 'star', pal: 'moon', ease: 'in' }),
    fx(0.06, 'burst', { h: 2, at: 'tAll', pal: 'night', R: 46, n: 10, hit: { knock: 0.4 } }),
    fx(0.06, 'glints', { h: 2, at: 't2', pal: 'moon', n: 10, r: 120, life: 0.8 }),
    ['flash', 0.06, { h: 2, a: 0.35, color: '#c8c0ff' }],
    ['shake', 0.06, { h: 2, amp: 11, dur: 0.3 }]], { stop: 0.12 });

  // ยั่วศึก: a red war shield flares over him, the challenge rolls out in rings, every enemy turns angry
  tl(202, 'idle', '', 'rage', [
    fx(-0.05, 'art', { n: 'mint:shieldWar', at: 'top', dz: 6, w: 34, life: 1, pop: 0.16, s0: 0.3, fo: 0.4 }),
    fx(0, 'ring', { pal: 'rage', r0: 16, r1: 170, w: 7, life: 0.5, segs: 4, rep: [3, 0.16] }),
    fx(0, 'sound', { at: 'head', pal: 'rage', r0: 12, r1: 105, n: 3, gap: 0.13, life: 0.55, w: 5 }),
    ['status', 0.25, { at: 'tAll', kind: 'taunt', life: 2 }],
    ['shake', 0, { amp: 6, dur: 0.2 }]]);

  // ฟันสัญชาตญาณ: he pounces like a wolf, teal claws rake the target
  tl(203, 'a1', '', 'mint', [
    ['dash', -0.15, { dx: 1.2, dur: 0.1, hold: 0.1, back: 0.25 }],
    fx(-0.12, 'streak', { from: 'feet', to: 't1.feet', z: 26, w: 8, life: 0.2, pal: 'mint' }),
    MINT_ARC(1, 'fall', { pal: 'mint', R: 76, W: 18 }),
    fx(0, 'art', { n: 'jag:rakeT', at: 't1', w: 70, life: 0.45, pop: 0.06, s0: 0.6, fo: 0.25, rot: -0.3 }),
    fx(0, 'rip', { tid: 0, pal: 'mint', len: 46, ang: -0.9, hit: HIT({ r: 1 }) }),
    fx(0.01, 'burst', { tid: 0, pal: 'mint', R: 38, n: 9 }),
    ['text', 0.05, { at: 't1.head', txt: '!', size: 130 }]]);

  // ทุบเกราะศัตรู: power gathers in the blade, an overhead chop, the armour shatters, the ground cracks
  tl(204, 'a3', '', 'phys', [
    fx(-0.45, 'gather', { at: 'tip', pal: 'steel', life: 0.42, n: 14, rad: 44 }),
    fx(-0.08, 'chop', { tid: 0, pal: 'steel', W: 28 }),
    fx(0, 'burst', { tid: 0, pal: 'steel', R: 50, n: 11, hit: HIT({ r: 1, st: ['dull', 3], knock: 0.2 }) }),
    fx(0.01, 'debris', { at: 't1', ns: ['jag:plate0', 'jag:plate1'], cnt: 7, w: 19, spd: 160, up: 220, grav: 620, life: 1.2 }),
    fx(0.02, 'crater', { at: 't1.feet', scale: 0.55, cold: 1 }),
    ['shake', 0, { amp: 10, dur: 0.25 }]]);

  // ปลุกทั้งทัพ: a golden circle under him, a column of light raises the fallen ally, feathers drift down, the healing cross shines
  tl(205, 'a3', '', 'holy', [
    fx(-0.2, 'flat', { n: 'bas:ringG', at: 'feet', w: 120, life: 1.6, spin: 0.6, s0: 0.5, a: 0.9 }),
    fx(0, 'pillar', { at: 'ally.feet', R: 40, Ht: 340, life: 0.9, drop: 0.12, pal: 'holy' }),
    ['summon', 0.05, { at: 'ally', kind: 'ally', size: 1, life: 1.6 }],
    fx(0.05, 'debris', { at: 'ally.top', ns: ['wolf:feather0', 'wolf:feather1'], cnt: 8, w: 14, spd: 50, up: 40, grav: 60, drag: 2.5, term: 18, spinK: 0.3, life: 1.6 }),
    fx(0.2, 'art', { n: 'axo:cross', at: 'ally.top', w: 26, life: 0.9, pop: 0.18, s0: 0.3, fo: 0.35, vz: 16 }),
    ['heal', 0.3, { at: 'ally.feet', amount: 200 }]]);

  // ฟันสามชั้น: three steel arcs, each heavier — the third draws blood
  tl(206, 'a1>a2>a3', '', 'phys', [
    MINT_ARC(1, 'rise', { pal: 'steel', R: 74, W: 17 }),
    fx(0, 'line', { h: 1, tid: 0, pal: 'steel', len: 58, ang: -0.7, hit: HIT({ r: 1 }) }),
    MINT_ARC(2, 'fall', { pal: 'steel', R: 80, W: 21 }),
    fx(0, 'line', { h: 2, tid: 0, pal: 'steel', len: 66, ang: 0.7, hit: HIT({ r: 1 }) }),
    MINT_ARC(3, 'up', { pal: 'steel', R: 90, W: 27, lead: 0.05 }),
    fx(0, 'burst', { h: 3, tid: 0, pal: 'blood', R: 44, n: 10, hit: HIT({ r: 1, knock: 0.3 }) }),
    fx(0.01, 'drops', { h: 3, tid: 0, n: 4 })]);

  // ดาบเงาสะท้อน: a shadow circle at his feet, his shadow steps out of him and repeats every cut a beat later
  tl(207, 'a1', '', 'shadow', [
    fx(-0.3, 'ring', { pal: 'shadow', r0: 10, r1: 70, w: 6, life: 0.5, segs: 5 }),
    ['ghost', -0.2, { from: 'front:-0.6', to: 'front:-0.6', n: 1, life: 0.7 }],
    MINT_ARC(1, 'rise', { pal: 'steel', R: 80, W: 20 }),
    fx(0, 'line', { tid: 0, pal: 'steel', len: 66, ang: -0.7, hit: HIT({ r: 1 }) }),
    fx(0.1, 'arc', { shape: 'rise', R: 84, W: 20, dx: 20, lead: 0.045, pal: 'shadow' }),
    fx(0.145, 'line', { tid: 0, pal: 'shadow', len: 66, ang: -0.6, hit: HIT({ r: 1 }) }),
    ['text', 0.15, { at: 't1.head', txt: 'เงา', size: 120, pal: 'shadow' }]]);

  // ======================= TL STYLE: มอนขนส้ม (orange monster, axe) — heavy axe arcs with embers, rage flames, earth smashes, blood =======================
  const AXE = (h, shape, o) => fx(-(o && o.lead || 0.05), 'arc', Object.assign({ h, shape, R: 84, W: 26, dx: 24, lead: 0.05, sweep: 0.11, fade: 0.2, pal: 'ember', emb: 0.45 }, o || {}));
  const SMASH = (t, at, sc, o) => [fx(t, 'crater', Object.assign({ at, scale: sc * 0.68 }, o || {})), fx(t, 'stones', { at, n: 6, spd: 200, up: 280, s: sc }), ['shake', t, { amp: 10 * sc, dur: 0.25 }]];

  // เลือดเดือด (passive): hit hard, his blood boils — a red demon face flares over him, flames lick up, the rage number shows
  tl(20, 'hurt', '', 'rage', [
    fx(0, 'burst', { at: 'chest', pal: 'rage', R: 46, n: 11, z: 50 }),
    fx(0.02, 'art', { n: 'cat:oniFace', at: 'top', dz: 6, w: 44, life: 0.8, pop: 0.12, s0: 0.4, fo: 0.35 }),
    fx(0.04, 'flames', { life: 1.1, r0: 10, r1: 24, h: 26 }),
    ['icon', 0.05, { at: 'head', kind: 'anger', size: 120, life: 0.8 }],
    ['text', 0.1, { at: 'head', txt: '+28%', size: 130, pal: 'rage' }]], { proc: 1 });

  // เหวี่ยงขวาน: a wide burning half-moon of the axe in front of him, stones and dust kicked up where it cuts
  tl(21, 'a2', '', 'ember', [
    AXE(1, 'flatR', { R: 98, W: 30, z: 42 }),
    fx(0, 'burst', { at: 'tNear', r: 2.6, pal: 'ember', R: 36, n: 9, hit: {} }),
    fx(0.02, 'stones', { at: 'front:2.4,0', n: 6, spd: 170, up: 200 }),
    fx(0.02, 'dust', { at: 'front:1.8,0', n: 5, size: 46, spd: 80 })]);

  // ทุบชาร์จ: hold 1.2 s — stone skin guards him (mountain behind, slabs), fire gathers on the axe; then one overhead blow breaks the ground
  tl(22, 'a3', '', 'earth', [
    fx(-1.0, 'aura', { pal: 'earth', life: 1.05, w: 120, Ht: 110 }),
    fx(-0.95, 'debris', { at: 'feet', ns: ['croc:mud0', 'croc:mud1', 'croc:mud2'], cnt: 7, w: 20, spd: 70, up: 150, grav: 260, life: 1 }),
    fx(-1.0, 'gather', { at: 'tip', pal: 'ember', life: 1.0, n: 18, rad: 50, img: 'core', R1: 13 }),
    fx(-0.9, 'dust', { at: 'feet', n: 6, size: 40, spd: 30, ring: 16, life: 1 }),
    fx(-0.5, 'embers', { at: 'tip', n: 10, spd: 60, up: 120 }),
    fx(-0.07, 'chop', { tid: 0, pal: 'ember', W: 30 }),
    ...SMASH(0, 'front:1.6,0', 1.05),
    fx(0, 'ring', { at: 'front:1.6,0', pal: 'earth', r0: 20, r1: 150, w: 8, life: 0.45, segs: 5, hit: HIT({ r: 2.6, st: ['stun', 0.8], knock: 0.2 }) })]);

  // แรงควาย: the strength of a buffalo — two golden horns rise over his head, he stamps, dust bursts both ways, an earth-gold aura
  tl(23, 'idle', '', 'earth', [
    fx(-0.1, 'art', { n: 'dra:horn', at: 'head', ox: -30, dz: 8, w: 62, life: 1.4, pop: 0.18, s0: 0.3, fo: 0.4, rot: -0.95, sx: -1 }),
    fx(-0.1, 'art', { n: 'dra:horn', at: 'head', ox: 30, dz: 8, w: 62, life: 1.4, pop: 0.18, s0: 0.3, fo: 0.4, rot: 0.95 }),
    fx(-0.05, 'flare', { at: 'head', pal: 'gold', size: 26, life: 0.22 }),
    fx(0, 'stomp', { at: 'feet', pal: 'earth', scale: 0.9 }),
    fx(0.05, 'aura', { pal: 'gold', life: 1.6, w: 110, Ht: 90 })]);

  // พุ่งคลั่ง: a mad charge — a red streak through the dust, the first enemy is smashed off its feet
  tl(24, 'a3', '', 'rage', [
    ['dash', -0.18, { dx: 1.8, dur: 0.12, hold: 0.1, back: 0.3 }],
    fx(-0.17, 'streak', { from: 'feet', to: 't1.feet', z: 34, w: 14, life: 0.3, pal: 'rage' }),
    fx(-0.16, 'dust', { at: 'feet', n: 5, size: 44, spd: 60, life: 0.6 }),
    fx(0, 'burst', { tid: 0, pal: 'rage', R: 52, n: 12, hit: HIT({ r: 1, knock: 0.9 }) }),
    fx(0.01, 'stones', { at: 't1.feet', n: 5, spd: 180, up: 220 }),
    fx(0.01, 'dust', { at: 't1.feet', n: 4, size: 44, spd: 70 }),
    ['shake', 0, { amp: 9, dur: 0.22 }]]);

  // โทสะ (stacks): each blow he takes feeds his rage — embers orbit him, a small flame flares, +1
  tl(25, 'hurt', '', 'ember', [
    fx(0, 'burst', { at: 'chest', pal: 'ember', R: 34, n: 9, z: 50 }),
    fx(0.02, 'flames', { life: 0.6, r0: 12, r1: 20, h: 20, every: 0.07 }),
    fx(0.02, 'embers', { at: 'chest', n: 10, spd: 90, up: 120 }),
    ['text', 0.08, { at: 'head', txt: '+1', size: 120, pal: 'rage' }]], { proc: 1 });

  // เหยียบย่ำ: walking into them he tramples them down — a stomp ring, dust, the enemy falls
  tl(26, 'walk', '', 'earth', [
    ['dash', -0.1, { dx: 0.9, dur: 0.16, hold: 0.05, back: 0.3 }],
    fx(0, 'stomp', { at: 't1.feet', pal: 'earth', scale: 0.9, hit: HIT({ r: 1, st: ['down', 0.5] }) })], { proc: 1 });

  // ฟันล้ม: a two-handed chop that knocks the enemy flat — heavy steel arc, dust at its feet
  tl(27, 'a1', '', 'steel', [
    AXE(1, 'fall', { pal: 'steel', R: 90, W: 30, emb: 0 }),
    fx(0, 'burst', { tid: 0, pal: 'steel', R: 44, n: 10, hit: HIT({ r: 1, st: ['down', 1] }) }),
    fx(0.01, 'stomp', { at: 't1.feet', pal: 'steel', scale: 0.7 }),
    ['text', 0.05, { at: 't1.head', txt: 'ล้ม!', size: 120 }]], { proc: 1 });

  // ราชาเดือดดาล (ult): the raging king — fire gathers, a column of flame bursts round him, a crown on his head, the demon spirit roars behind him
  tl(28, 'a3', '', 'rage', [
    fx(-0.4, 'gather', { at: 'chest', pal: 'ember', life: 0.4, n: 22, rad: 64, img: 'core', R1: 15 }),
    fx(0, 'pillar', { at: 'feet', R: 34, Ht: 300, life: 0.6, drop: 0.08, pal: 'fire' }),
    fx(0, 'art', { n: 'cat:oniFace', at: 'front:-0.3,2.3', w: 120, life: 1.2, pop: 0.2, s0: 0.5, fo: 0.45, a: 0.9, layer: 'ground' }),
    fx(0.05, 'art', { n: 'lion:crownL', at: 'top', dz: -4, w: 38, life: 1.8, pop: 0.18, s0: 0.3, fo: 0.4 }),
    fx(0.05, 'flames', { life: 1.8, r0: 12, r1: 30, h: 34 }),
    fx(0.05, 'ring', { pal: 'rage', r0: 20, r1: 150, w: 8, life: 0.5, segs: 5 }),
    fx(0.05, 'sound', { at: 'head', pal: 'rage', r0: 12, r1: 100, n: 2, gap: 0.15, life: 0.5 }),
    ['flash', 0, { a: 0.3, color: '#ffb08a' }],
    ['shake', 0, { amp: 10, dur: 0.35 }]]);

  // อาบเลือด: a blood cut; the enemy falls (skull), and its life flows back into him
  tl(29, 'a2', '', 'blood', [
    AXE(1, 'fall', { pal: 'blood', emb: 0 }),
    fx(0, 'burst', { tid: 0, pal: 'blood', R: 40, n: 10, hit: HIT({ r: 1 }) }),
    fx(0.01, 'drops', { tid: 0, n: 4 }),
    fx(0.08, 'art', { n: 'wolf:skull', at: 't1.top', w: 30, life: 0.8, pop: 0.14, s0: 0.3, fo: 0.35, vz: 12 }),
    fx(0.12, 'orb', { tid: 0, n: 3 }),
    fx(0.55, 'plus', { n: 3 })], { proc: 1 });

  // บุกไม่ยั้ง: after the kill he surges on — skull, then wind streams past him (speed buff)
  tl(30, 'a1', '', 'wind', [
    AXE(1, 'rise', { pal: 'ember' }),
    fx(0, 'burst', { tid: 0, pal: 'ember', R: 38, n: 9, hit: HIT({ r: 1 }) }),
    fx(0.08, 'art', { n: 'wolf:skull', at: 't1.top', w: 28, life: 0.7, pop: 0.14, s0: 0.3, fo: 0.3, vz: 12 }),
    fx(0.15, 'streak', { from: 'front:-3,1.6', to: 'front:0.4,1.6', z: 0, w: 7, life: 0.3, pal: 'wind' }),
    fx(0.2, 'streak', { from: 'front:-3,0.8', to: 'front:0.4,0.8', z: 0, w: 6, life: 0.3, pal: 'wind' }),
    ['speed', 0.15, { at: 'chest', dir: -1, n: 8 }],
    fx(0.2, 'aura', { pal: 'wind', life: 1.2, w: 100, Ht: 80 })], { proc: 1 });

  // สะเทือนซ้ำ: the smash lands twice — a second, smaller ground break right after the first
  tl(31, 'a3', '', 'earth', [
    fx(-0.07, 'chop', { tid: 0, pal: 'earth', W: 28 }),
    ...SMASH(0, 'front:1.6,0', 0.9),
    fx(0, 'ring', { at: 'front:1.6,0', pal: 'earth', r0: 16, r1: 120, w: 7, life: 0.4, segs: 5, hit: HIT({ r: 2.2 }) }),
    ...SMASH(0.32, 'front:1.6,0', 0.6),
    fx(0.32, 'ring', { at: 'front:1.6,0', pal: 'sand', r0: 12, r1: 90, w: 6, life: 0.35, segs: 4, hit: HIT({ r: 1.8 }) }),
    ['text', 0.34, { at: 'front:1.6,2.6', txt: '×2', size: 140 }]], { proc: 1 });

  // คำรามศึก: the war roar — the demon face roars behind him, red rings of sound, dust blows out, enemies are dragged in and weakened
  tl(32, 'a3', '', 'rage', [
    fx(-0.05, 'art', { n: 'cat:oniFace', at: 'front:-0.2,2.2', w: 104, life: 0.9, pop: 0.12, s0: 0.5, fo: 0.35, a: 0.9, layer: 'ground' }),
    fx(0, 'sound', { at: 'head', pal: 'rage', r0: 12, r1: 120, n: 4, gap: 0.11, life: 0.55, w: 5.5 }),
    fx(0, 'dust', { at: 'feet', n: 8, size: 46, spd: 120, ring: 20, life: 0.8 }),
    ['hit', 0.1, { ids: [0, 1, 2], hit: { pullBy: 1.2, st: ['weak', 3], nonum: 1 } }],
    fx(0.1, 'aura', { pal: 'rage', life: 1.4, w: 110, Ht: 90, helix: false }),
    ['shake', 0, { amp: 8, dur: 0.3 }]]);

  // ร่างไททัน (ult): he grows into a titan — dust erupts, and his blow sends an earth wave tearing along the ground
  tl(36, 'a3', '', 'earth', [
    ['grow', -0.4, { to: 1.45, dur: 0.3, hold: 1.4, back: 0.3 }],
    fx(-0.4, 'dust', { at: 'feet', n: 7, size: 60, spd: 110, ring: 24, life: 1 }),
    fx(-0.4, 'stomp', { at: 'feet', pal: 'earth', scale: 1.3 }),
    fx(-0.36, 'flare', { at: 'chest', pal: 'sand', size: 60, life: 0.3 }),
    fx(-0.06, 'chop', { tid: 0, pal: 'earth', W: 34 }),
    fx(0, 'quake', { from: 'front:1.4,0', to: 'front:7.4,0', n: 8, gap: 0.045, s0: 0.8, s1: 1.15, stones: 2 }),
    ['hit', 0.05, { ids: [0, 1, 2], hit: { knock: 0.4 } }],
    ['shake', 0, { amp: 12, dur: 0.4 }],
    ['text', 0.1, { at: 'top', txt: 'TITAN!', size: 150, pal: 'gold' }]]);

  // พื้นแยก: the smash leaves a burning fissure for 3 s — glowing crack, flames popping out, burns whoever stands on it
  tl(37, 'a3', '', 'lava', [
    fx(-0.07, 'chop', { tid: 0, pal: 'ember', W: 28 }),
    ...SMASH(0, 'front:1.4,0', 0.8),
    fx(0.05, 'quake', { from: 'front:1,0', to: 'front:3.4,0', n: 5, gap: 0.04, s0: 0.7, s1: 0.8, life: 3, rocks: [], stones: 1 }),
    fx(0.1, 'embers', { at: 'front:2,0.2', n: 14, spd: 80, up: 160 }),
    fx(0.1, 'flare', { at: 'front:2,0.3', pal: 'lava', size: 60, life: 0.4 }),
    ['hit', 0.3, { ids: [0], hit: { dot: 1, tint: 'fire' }, rep: [3, 0.9] }]], { proc: 1 });

  // ค้อนหายนะ: the smash is bigger — a wider crater, two rings, the bigger one dashed to show the new reach
  tl(39, 'a3', '', 'sand', [
    fx(-0.07, 'chop', { tid: 0, pal: 'earth', W: 32 }),
    ...SMASH(0, 'front:1.6,0', 1.3),
    fx(0, 'ring', { at: 'front:1.6,0', pal: 'sand', r0: 20, r1: 130, w: 8, life: 0.45, segs: 5, hit: HIT({ r: 2.8 }) }),
    fx(0.08, 'ring', { at: 'front:1.6,0', pal: 'gold', r0: 30, r1: 175, w: 5, life: 0.5, segs: 9 }),
    ['text', 0.1, { at: 'front:1.6,2.4', txt: '+30%', size: 130 }]], { proc: 1 });

  // ทุบพื้นสั่น: an overhead blow shakes the ground in a 4 m ring — enemies stagger
  tl(208, 'a3', '', 'earth', [
    fx(-0.07, 'chop', { tid: 0, pal: 'earth', W: 30 }),
    ...SMASH(0, 'front:1.5,0', 0.95),
    fx(0.02, 'ring', { at: 'front:1.5,0', pal: 'earth', r0: 24, r1: 170, w: 9, life: 0.5, segs: 6, hit: HIT({ r: 4, st: ['weak', 2] }) }),
    fx(0.08, 'ring', { at: 'front:1.5,0', pal: 'sand', r0: 20, r1: 120, w: 5, life: 0.45, segs: 4 })]);

  // ขวิดเหยียบ: horns down, he gores through the whole line, then stamps the ground
  tl(209, 'a2>a3', '', 'sand', [
    ['dash', -0.15, { h: 1, dx: 4.8, dur: 0.18, hold: 0.3, back: 0.3 }],
    fx(-0.14, 'art', { h: 1, n: 'dra:horn', at: 'front:0.6,1.6', w: 30, life: 0.5, rot: 0.2, follow: 'hero', ox: 8, z: 50 }),
    fx(-0.14, 'streak', { h: 1, from: 'feet', to: 'front:5,0', z: 30, w: 13, life: 0.34, pal: 'sand' }),
    fx(-0.12, 'dust', { h: 1, at: 'feet', n: 6, size: 46, spd: 60 }),
    fx(0, 'burst', { h: 1, at: 'tAll', pal: 'sand', R: 40, n: 9, hit: {} }),
    fx(0, 'stomp', { h: 2, at: 'feet', pal: 'sand', scale: 1.2, hit: HIT({ r: 2.2 }) }),
    ['shake', 0, { h: 2, amp: 8, dur: 0.22 }]]);

  // แรงล้นแขน: power floods his arms — flames burn round his fists, embers, but a cracked shield warns he takes more damage
  tl(210, 'idle', '', 'lava', [
    fx(-0.1, 'gather', { at: 'hand', pal: 'ember', life: 0.3, n: 14, rad: 40, img: 'core', R1: 10 }),
    fx(0, 'flames', { life: 1.6, r0: 6, r1: 16, h: 40, s: 0.9 }),
    fx(0, 'flare', { at: 'hand', pal: 'lava', size: 50, life: 0.3 }),
    fx(0.05, 'art', { n: 'wolf:shieldX', at: 'top', dz: 6, w: 26, life: 1.1, pop: 0.14, s0: 0.3, fo: 0.4 }),
    ['text', 0.1, { at: 'head', txt: '+30%', size: 120, pal: 'rage' }]]);

  // ทุบล้มทั้งแผง: one wide sweep along the ground — a wall of dust rolls forward and the whole row falls
  tl(211, 'a2', '', 'steel', [
    AXE(1, 'flatR', { pal: 'steel', R: 104, W: 32, emb: 0, z: 30 }),
    fx(0.02, 'dust', { at: 'front:1.6,0', n: 8, size: 52, spd: 260, dir: 0, life: 0.8 }),
    fx(0.02, 'stones', { at: 'front:1.8,0', n: 6, spd: 220, up: 140 }),
    fx(0.04, 'burst', { at: 'tAll', pal: 'steel', R: 34, n: 8, hit: { st: ['down', 1.5] } })]);

  // ผ่าแนวยาว: an overhead blow splits the ground in a straight 8 m line
  tl(212, 'a3', '', 'earth', [
    fx(-0.07, 'chop', { tid: 0, pal: 'earth', W: 32 }),
    fx(0, 'stomp', { at: 'front:1.2,0', pal: 'earth', scale: 0.9 }),
    fx(0, 'quake', { from: 'front:1.2,0', to: 'front:8,0', n: 9, gap: 0.04, s0: 0.8, s1: 1, stones: 2 }),
    ['hit', 0.08, { ids: [0, 1, 2], hit: { knock: 0.2 } }],
    ['shake', 0, { amp: 10, dur: 0.3 }]]);

  // โล่เหล็กกล้า: the steel shield goes up in front of him; arrows strike it in sparks and one flies straight back
  tl(213, 'idle', '_sh', 'steel', [
    fx(-0.1, 'art', { n: 'wolf:shieldS', at: 'front:1.05,1.6', w: 40, life: 1.7, pop: 0.15, s0: 0.4, fo: 0.35, a: 0.8 }),
    fx(-0.1, 'ring', { at: 'front:0.9,0', pal: 'steel', r0: 10, r1: 60, w: 5, life: 0.4, segs: 4 }),
    fx(0.1, 'fly', { n: 'x:arrow', from: 't1.chest', to: 'front:1.15,1.6', dur: 0.16, w: 34, rot: Math.PI, turn: 0 }),
    fx(0.26, 'glint', { at: 'front:1.1,1.6', pal: 'steel', s: 20, z: 0 }),
    fx(0.26, 'sparks', { at: 'front:1.1,1.6', pal: 'gold', n: 10, spd: 200, up: 120 }),
    fx(0.3, 'fly', { n: 'x:arrow', from: 'front:1.15,1.6', to: 't1.chest', dur: 0.16, w: 34, turn: 0, trail: 'star', pal: 'gold' }),
    fx(0.46, 'burst', { tid: 0, pal: 'gold', R: 30, n: 8, hit: HIT({ r: 1 }) })]);

  // ======================= TL STYLE: นินจา (martial artist, fists) — ki fists fly onto the contact frame (TL dragon DFist idea), wind palms, dragon heads, crane, tiger =======================
  // a punch: the fist of ki leaves his hand `lead` s before the hit and lands on it; a small burst + cut line at the target
  const PUNCH = (h, o) => {
    o = Object.assign({ n: 'lion:fistG', w: 46, pal: 'gold', lead: 0.07, to: 't1.chest', R: 36, big: 0 }, o || {});
    return [fx(-o.lead, 'fly', { h, n: o.n, from: 'hand', to: o.to, dur: o.lead, w: o.w, s0: 0.6, s1: 1.1, turn: 0, trail: 'core', pal: o.pal, hold: 0.04, fo: 0.06 }),
      fx(0, 'burst', Object.assign({ h, tid: o.tid === undefined ? 0 : o.tid, pal: o.pal, R: o.R, n: 9 }, o.hit ? { hit: o.hit } : {})),
      fx(0, 'ring', { h, at: o.to.split('.')[0] + '.chest', pal: o.pal, r0: 6, r1: o.big ? 70 : 38, w: o.big ? 6 : 4, life: 0.25, segs: 3 })];
  };
  const KI = (t, to, n) => fx(t, 'motes', { at: to || 't1', n: n || 2, pal: 'chi' });

  // ปราณ (passive): every blow gathers ki — teal lights fly from the enemy into him
  tl(180, 'a1>a2', '', 'chi', [
    ...PUNCH(1, { n: 'dra:fist', pal: 'chi', hit: HIT({ r: 1 }) }), KI(0.05, 't1', 2),
    ...PUNCH(2, { n: 'dra:fist', pal: 'chi', hit: HIT({ r: 1 }) }), KI(0.05, 't1', 2),
    fx(0.3, 'flare', { h: 2, at: 'chest', pal: 'chi', size: 40, life: 0.3 }),
    ['text', 0.2, { h: 2, at: 'head', txt: 'ปราณ +2', size: 110, pal: 'chi' }]], { proc: 1 });

  // คอมโบหมัด: four punches, the last one a big golden fist that knocks back
  tl(181, 'a1>a2>a1>a3', '', 'phys', [
    ...PUNCH(1, { n: 'lion:fistB', pal: 'steel', hit: HIT({ r: 1 }) }),
    ...PUNCH(2, { n: 'lion:fistB', pal: 'steel', hit: HIT({ r: 1 }) }),
    ...PUNCH(3, { n: 'lion:fistB', pal: 'steel', hit: HIT({ r: 1 }) }),
    ...PUNCH(4, { n: 'lion:fistG', w: 56, pal: 'gold', R: 46, big: 1, lead: 0.08, hit: HIT({ r: 1, knock: 0.6 }) }),
    fx(0.01, 'dust', { h: 4, at: 't1.feet', n: 4, size: 40, spd: 80 })], { proc: 1 });

  // ม้วนตัว: a roll — afterimages, dust where he leaves, ki +1
  tl(182, 'idle', '', 'chi', [
    ['dash', -0.15, { dx: -1.3, dur: 0.16, hold: 0.1, back: 0.25 }],
    ['ghost', -0.15, { from: [0, 0], to: [-310, 0], n: 3, life: 0.35 }],
    fx(-0.14, 'dust', { at: 'feet', n: 5, size: 40, spd: 70, life: 0.6 }),
    fx(0.05, 'glints', { at: 'chest', pal: 'chi', n: 5, r: 30, life: 0.5 }),
    ['text', 0.1, { at: 'head', txt: 'ปราณ +1', size: 100, pal: 'chi' }]], { proc: 1 });

  // ปล่อยปราณ: ki gathers in his palm, the palm pushes, a wave of ki-wind rolls straight through the line
  tl(183, 'a2', '', 'chi', [
    fx(-0.32, 'gather', { at: 'hand', pal: 'chi', life: 0.32, n: 18, rad: 50, img: 'core', R1: 12 }),
    fx(-0.02, 'art', { n: 'dra:palm', at: 'front:0.8,1.5', w: 50, life: 0.35, pop: 0.08, s0: 0.5, fo: 0.2 }),
    fx(0, 'fly', { n: 'dra:windS', from: 'front:0.8,1.4', to: 'front:9,1.4', dur: 0.34, w: 120, s0: 0.8, s1: 1.2, turn: 0, trail: 'star', pal: 'chi' }),
    fx(0, 'fly', { n: 'dra:windT', from: 'front:0.6,0.8', to: 'front:8.6,0.8', dur: 0.38, w: 86, s0: 0.7, s1: 1, turn: 0 }),
    fx(0.07, 'burst', { tid: 0, pal: 'chi', R: 36, n: 9, hit: { knock: 0.2 } }),
    fx(0.14, 'burst', { tid: 1, pal: 'chi', R: 36, n: 9, hit: { knock: 0.2 } }),
    fx(0.2, 'burst', { tid: 2, pal: 'chi', R: 36, n: 9, hit: { knock: 0.2 } })]);

  // รัวหมัด: six punches in one second — gold and steel fists hammer the target, ×6
  tl(184, 'a1>a2>a1', '', 'phys', [
    fx(-0.07, 'fly', { n: 'lion:fistG', from: 'hand', to: 't1.chest', dur: 0.07, w: 34, s0: 0.6, s1: 1.1, turn: 0, trail: 'core', pal: 'gold', fo: 0.06, rep: [6, 0.16], each: k => ({ n: k % 2 ? 'lion:fistB' : 'lion:fistG', pal: k % 2 ? 'steel' : 'gold', to: k % 2 ? 't1.head' : 't1.chest' }) }),
    fx(0, 'burst', { tid: 0, pal: 'gold', R: 30, n: 8, rep: [6, 0.16], hit: HIT({ r: 1 }) }),
    fx(0, 'line', { tid: 0, pal: 'steel', len: 40, w: 3, rep: [6, 0.16] }),
    KI(0.85, 't1', 2),
    ['text', 0.85, { at: 't1.head', txt: '×6', size: 140 }]]);

  // ทุ่มเสือ: a tiger's grab — a golden claw-hand seizes the enemy, the tiger spirit roars behind him, the enemy is lifted and slammed
  tl(185, 'a3', '', 'gold', [
    fx(-0.35, 'art', { n: 'jag:jagHead', at: 'front:-0.3,2.3', w: 96, life: 0.9, pop: 0.14, s0: 0.5, fo: 0.3, a: 0.9, layer: 'ground' }),
    fx(-0.3, 'art', { n: 'lion:grab', at: 't1.chest', w: 46, life: 0.4, pop: 0.08, s0: 0.5, fo: 0.15 }),
    ['hit', -0.28, { ids: [0], hit: { lift: 0.9, nonum: 1 } }],
    fx(0, 'stomp', { at: 't1.feet', pal: 'gold', scale: 1.1 }),
    fx(0, 'crater', { at: 't1.feet', scale: 0.45, cold: 1 }),
    fx(0, 'burst', { tid: 0, pal: 'gold', R: 50, n: 11, hit: HIT({ r: 1.8, st: ['stun', 1] }) }),
    ['shake', 0, { amp: 10, dur: 0.25 }]]);

  // เหยี่ยวพุ่ง: the hawk dive — white wings spread behind him, he kicks through the whole line twice
  tl(186, 'a3>a3', '', 'wind', [
    fx(-0.2, 'art', { h: 1, n: 'lion:wing', at: 'front:-0.5,1.8', w: 70, life: 0.5, pop: 0.12, s0: 0.5, fo: 0.2, rot: -0.3, follow: 'hero', ox: -14, z: 60 }),
    ['dash', -0.12, { h: 1, dx: 3.2, dur: 0.12, hold: 0.1, back: 0.2 }],
    fx(-0.1, 'streak', { h: 1, from: 'feet', to: 'front:4,0', z: 40, w: 11, life: 0.3, pal: 'wind' }),
    fx(0, 'burst', { h: 1, at: 'tAll', pal: 'wind', R: 34, n: 8, hit: {} }),
    ['dash', -0.12, { h: 2, dx: 3.2, dur: 0.12, hold: 0.1, back: 0.3 }],
    fx(-0.1, 'streak', { h: 2, from: 'feet', to: 'front:4,0', z: 40, w: 11, life: 0.3, pal: 'wind' }),
    fx(0, 'burst', { h: 2, at: 'tAll', pal: 'wind', R: 34, n: 8, hit: {} }),
    fx(0, 'debris', { h: 2, at: 't2', ns: ['wolf:feather0', 'wolf:feather1'], cnt: 6, w: 14, spd: 90, up: 70, grav: 70, drag: 2.4, term: 20, spinK: 0.4, life: 1.2 }),
    KI(0.1, 't2', 2)]);

  // คอมโบยาว: the combo grows to five, the fifth a huge golden fist
  tl(187, 'a1>a2>a1>a2>a3', '', 'phys', [
    ...PUNCH(1, { n: 'lion:fistB', pal: 'steel', hit: HIT({ r: 1 }) }),
    ...PUNCH(2, { n: 'lion:fistB', pal: 'steel', hit: HIT({ r: 1 }) }),
    ...PUNCH(3, { n: 'lion:fistB', pal: 'steel', hit: HIT({ r: 1 }) }),
    ...PUNCH(4, { n: 'lion:fistB', pal: 'steel', hit: HIT({ r: 1 }) }),
    ...PUNCH(5, { n: 'lion:fistG', w: 66, pal: 'gold', R: 54, big: 1, lead: 0.09, hit: HIT({ r: 1, knock: 0.7 }) }),
    fx(0.01, 'flare', { h: 5, at: 't1', pal: 'gold', size: 70, life: 0.3 }),
    ['text', 0.05, { h: 5, at: 't1.head', txt: '150%', size: 140, pal: 'gold' }]], { proc: 1 });

  // ปราณหน่วง: a ki seal stays on the enemies hit by the wave, and bursts 2 s later
  tl(188, 'a2', '', 'chi', [
    fx(0, 'fly', { n: 'dra:windS', from: 'front:0.8,1.4', to: 'front:9,1.4', dur: 0.34, w: 110, s0: 0.8, s1: 1.2, turn: 0, trail: 'star', pal: 'chi' }),
    fx(0.08, 'art', { at: 'tAll', part: 'chest', n: 'dra:sealR', w: 34, life: 2, pop: 0.12, s0: 0.4, fo: 0.2, spin: 1.5, a: 0.9 }),
    fx(2.05, 'burst', { at: 'tAll', pal: 'chi', R: 44, n: 10, hit: {} }),
    fx(2.05, 'flare', { at: 't2', pal: 'chi', size: 70, life: 0.3 })], { proc: 1 });

  // เสือตะครุบ: the tiger's pounce after a roll — a golden paw strikes, claw marks rake the enemy
  tl(189, 'a1', '', 'gold', [
    ['dash', -0.12, { dx: 0.8, dur: 0.1, hold: 0.06, back: 0.2 }],
    fx(-0.07, 'fly', { n: 'jag:paw', from: 'hand', to: 't1.chest', dur: 0.07, w: 34, turn: 0, rot: 1.57, trail: 'core', pal: 'gold' }),
    fx(0, 'art', { n: 'jag:rakeG', at: 't1', w: 66, life: 0.45, pop: 0.06, s0: 0.6, fo: 0.25, rot: -0.3 }),
    fx(0, 'burst', { tid: 0, pal: 'gold', R: 42, n: 10, hit: HIT({ r: 1, crit: 1 }) }),
    ['text', 0.05, { at: 't1.head', txt: '+50%', size: 130, pal: 'gold' }]], { proc: 1 });

  // พายุมังกร (ult): he spins upward in a storm of wind, a white dragon coils round him pulling the enemies in, then he drives down with the dragon
  tl(190, 'a3', '', 'wind', [
    fx(-0.9, 'arc', { shape: 'flat', R: 72, W: 18, lead: 0.04, sweep: 0.09, fade: 0.12, pal: 'wind', z: 30, rep: [6, 0.13], each: k => ({ shape: k % 2 ? 'flatR' : 'flat', z: 30 + k * 12, R: 70 + k * 4 }) }),
    fx(-0.9, 'whirl', { at: 'feet', im: 'axo:leaf0', n: 16, r0: 30, r1: 70, z0: 6, z1: 110, va: 9, hold: 0.8, s: 1.1 }),
    fx(-0.85, 'art', { n: 'dra:dheadW', at: 'front:1.2,1.2', w: 90, life: 0.8, pop: 0.12, s0: 0.5, fo: 0.2, vz: 70 }),
    ['hit', -0.86, { ids: [0, 1, 2], hit: { pullBy: 1.4, nonum: 1 } }],
    fx(-0.86, 'burst', { at: 'tNear', r: 3, pal: 'wind', R: 30, n: 8, rep: [6, 0.13], hit: {} }),
    fx(-0.12, 'fly', { n: 'dra:dheadW', from: 'sky:0.8,4.5', to: 't2.feet', dur: 0.12, w: 130, s0: 0.8, s1: 1.1, rot: 0.6, turn: 0, trail: 'star', pal: 'wind', ease: 'in' }),
    fx(0, 'crater', { at: 't2.feet', scale: 0.7, cold: 1 }),
    fx(0, 'ring', { at: 't2.feet', pal: 'wind', r0: 20, r1: 170, w: 8, life: 0.5, segs: 6 }),
    fx(0, 'burst', { at: 'tAll', pal: 'wind', R: 48, n: 11, hit: { knock: 0.3 } }),
    ['shake', 0, { amp: 12, dur: 0.35 }],
    ['flash', 0, { a: 0.25, color: '#d8f6ff' }]], { pre: 0.9 });

  // มังกรผงาด: the last blow of the combo lets a wind dragon fly out of his fist
  tl(192, 'a3', '', 'wind', [
    ...PUNCH(1, { n: 'lion:fistB', pal: 'wind', hit: HIT({ r: 1 }) }),
    fx(0, 'fly', { n: 'dra:dheadW', from: 'front:0.9,1.5', to: 'front:5,1.6', dur: 0.3, w: 84, s0: 0.6, s1: 1, turn: 0, trail: 'star', pal: 'wind' }),
    fx(0.12, 'burst', { at: 'tNear', r: 2.4, pal: 'wind', R: 40, n: 10, hit: {} })], { proc: 1 });

  // ร่างเงา: two shadow selves leap out and strike five times, purple fists of shadow from both sides
  tl(194, 'a2', '', 'shadow', [
    ['ghost', -0.2, { from: 'front:-0.6', to: 'front:2.4', n: 2, life: 0.9 }],
    fx(-0.2, 'ring', { pal: 'shadow', r0: 10, r1: 70, w: 6, life: 0.4, segs: 5 }),
    fx(-0.07, 'fly', { n: 'dra:fistC', from: 'front:1.4,2.2', to: 't1.chest', dur: 0.07, w: 34, turn: 0, trail: 'core', pal: 'shadow', rep: [5, 0.12], each: k => ({ from: k % 2 ? 'front:1.4,2.2' : 'front:1.6,0.6', to: k % 2 ? 't1.head' : 't1.chest' }) }),
    fx(0, 'burst', { tid: 0, pal: 'shadow', R: 32, n: 8, rep: [5, 0.12], hit: HIT({ r: 1 }) }),
    KI(0.6, 't1', 2)]);

  // หมัดเมา: the drunken fist — he sways out of the blow (afterimages, bubbles), and the dodge gives him ki
  tl(195, 'idle', '', 'chi', [
    ['dash', -0.1, { dx: -0.6, dur: 0.12, hold: 0.06, back: 0.3 }],
    ['ghost', -0.1, { from: [0, 0], to: [-150, 0], n: 3, life: 0.4 }],
    fx(-0.05, 'debris', { at: 'head', ns: ['axo:bubble', 'axo:bubbleM'], cnt: 5, w: 12, spd: 30, up: 60, grav: -30, drag: 1.5, life: 1, spinK: 0.2 }),
    ['text', 0.05, { at: 'head', txt: 'หลบ!', size: 120 }],
    KI(0.1, 'front:-0.6,1.5', 1)], { proc: 1 });

  // ท่ากระเรียน: the crane stance — white wings open behind him, feathers fly as the blow is caught, then the counter kick
  tl(196, 'hurt>a3', '', 'mint', [
    fx(-0.1, 'art', { h: 1, n: 'sheep:wing', at: 'front:-0.4,1.9', w: 80, life: 0.6, pop: 0.12, s0: 0.5, fo: 0.25, layer: 'ground' }),
    fx(-0.1, 'art', { h: 1, n: 'sheep:wing', at: 'front:0.3,1.9', w: 80, life: 0.6, pop: 0.12, s0: 0.5, fo: 0.25, sx: -1, layer: 'ground' }),
    fx(0, 'debris', { h: 1, at: 'chest', ns: ['wolf:feather0', 'wolf:feather1'], cnt: 8, w: 14, spd: 110, up: 80, grav: 70, drag: 2.4, term: 20, spinK: 0.4, life: 1.1 }),
    fx(0, 'flare', { h: 1, at: 'front:0.7,1.6', pal: 'mint', size: 40, life: 0.22 }),
    fx(-0.05, 'arc', { h: 2, shape: 'up', R: 90, W: 26, dx: 20, lead: 0.05, pal: 'mint' }),
    fx(0, 'burst', { h: 2, tid: 0, pal: 'mint', R: 48, n: 11, hit: HIT({ r: 1, knock: 0.5 }) })], { proc: 1 });

  // ส่งปราณ: the full ki is released as healing — teal lights pour into him and the ally, a leaf of life rises
  tl(197, 'a2', '', 'chi', [
    fx(-0.05, 'flare', { at: 'chest', pal: 'chi', size: 70, life: 0.3 }),
    fx(0, 'ring', { pal: 'chi', r0: 16, r1: 140, w: 7, life: 0.5, segs: 5 }),
    fx(0.05, 'motes', { at: 'front:1.2,2', n: 5, pal: 'heal' }),
    fx(0.05, 'helix', { pal: 'chi', life: 1, R: 28, Ht: 100 }),
    fx(0.2, 'plus', { n: 3 }),
    ['heal', 0.3, { at: 'feet', amount: 80 }],
    ['heal', 0.3, { at: 'ally.feet', amount: 80 }]], { proc: 1 });

  // ฝ่ามือสวรรค์ (ult): a giant golden palm falls from the sky onto them, a seal pins them to the ground, then it bursts again
  tl(198, 'a3', '', 'gold', [
    fx(-0.3, 'gather', { at: 'hand', pal: 'gold', life: 0.3, n: 20, rad: 56, R1: 13 }),
    fx(-0.22, 'fly', { n: 'dra:palm', from: 'sky:2.6,6', to: 't2.chest', dur: 0.22, w: 210, s0: 0.5, s1: 1.1, rot: 0, turn: 0, trail: 'star', pal: 'gold', ease: 'in', hold: 0.25, fo: 0.2 }),
    fx(0, 'crater', { at: 't2.feet', scale: 0.85, cold: 1 }),
    fx(0, 'ring', { at: 't2.feet', pal: 'gold', r0: 24, r1: 190, w: 9, life: 0.55, segs: 6 }),
    fx(0, 'burst', { at: 'tAll', pal: 'gold', R: 52, n: 12, hit: { st: ['bind', 2] } }),
    fx(0.1, 'flat', { n: 'dra:sealR', at: 't2.feet', w: 230, life: 2.1, spin: 0.8, s0: 0.4, a: 0.95 }),
    ['shake', 0, { amp: 13, dur: 0.4 }],
    fx(2.1, 'burst', { at: 'tAll', pal: 'gold', R: 56, n: 12, hit: { knock: 0.3 } }),
    fx(2.1, 'flare', { at: 't2', pal: 'gold', size: 110, life: 0.35 }),
    ['shake', 2.1, { amp: 9, dur: 0.25 }]]);

  // ฝ่ามือบัว: the full ki opens like a lotus — a lotus blooms at his palm and a wide pink palm wave rolls out
  tl(199, 'a2', '', 'rose', [
    fx(-0.25, 'art', { n: 'axo:lotus', at: 'front:0.8,1.4', w: 46, life: 0.6, pop: 0.16, s0: 0.3, fo: 0.25 }),
    fx(-0.02, 'art', { n: 'dra:palm', at: 'front:0.9,1.5', w: 70, life: 0.35, pop: 0.08, s0: 0.5, fo: 0.2 }),
    fx(0, 'fly', { n: 'dra:windP', from: 'front:0.8,1.4', to: 'front:8.5,1.4', dur: 0.36, w: 150, s0: 0.8, s1: 1.3, turn: 0, trail: 'star', pal: 'rose' }),
    fx(0, 'petals', { at: 'front:1,1.4', n: 14, spd: 160, up: 80 }),
    fx(0.1, 'burst', { at: 'tAll', pal: 'rose', R: 40, n: 9, hit: {} }),
    ['text', 0.1, { at: 'top', txt: '+30%', size: 130, pal: 'rose' }]], { proc: 1 });

  // หมัดสายฟ้า: the shadow selves strike as lightning — bolts drop on the enemies they hit, and the enemies are shocked
  tl(201, 'a2', '', 'bolt', [
    ['ghost', -0.2, { from: 'front:-0.6', to: 'front:2.4', n: 2, life: 0.7 }],
    fx(-0.07, 'fly', { n: 'dra:fistC', from: 'front:1.4,2', to: 't1.chest', dur: 0.07, w: 34, turn: 0, trail: 'core', pal: 'bolt' }),
    fx(0, 'strike', { at: 't1.feet', h: 150, w: 8, lite: 1, hit: HIT({ r: 1, st: ['shock', 2] }) }),
    fx(0.14, 'strike', { at: 't2.feet', h: 150, w: 8, lite: 1, hit: { st: ['shock', 2] }, tid: 1 })], { proc: 1 });

  // สามก้าวไว: three quick steps — a ki streak each step and a punch at the end of each
  tl(256, 'a1>a2>a3', '', 'chi', [
    ['dash', -0.1, { h: 1, dx: 0.9, dur: 0.08, hold: 0.06, back: 0.1 }],
    fx(-0.09, 'streak', { h: 1, from: 'feet', to: 't1.feet', z: 34, w: 9, life: 0.22, pal: 'chi' }),
    ...PUNCH(1, { n: 'dra:fist', pal: 'chi', hit: HIT({ r: 1 }) }),
    ['dash', -0.1, { h: 2, dx: 0.9, dur: 0.08, hold: 0.06, back: 0.1 }],
    fx(-0.09, 'streak', { h: 2, from: 'feet', to: 't1.feet', z: 34, w: 9, life: 0.22, pal: 'chi' }),
    ...PUNCH(2, { n: 'dra:fist', pal: 'chi', hit: HIT({ r: 1 }) }),
    ['dash', -0.1, { h: 3, dx: 0.9, dur: 0.08, hold: 0.06, back: 0.3 }],
    fx(-0.09, 'streak', { h: 3, from: 'feet', to: 't1.feet', z: 34, w: 11, life: 0.24, pal: 'chi' }),
    ...PUNCH(3, { n: 'dra:fistG', w: 50, pal: 'gold', R: 44, big: 1, hit: HIT({ r: 1, knock: 0.4 }) })]);

  // พุ่งทะลวงแนว: a piercing dash through the whole line, a crescent of ki-wind trailing him
  tl(257, 'a3', '', 'chi', [
    ['dash', -0.14, { dx: 6, dur: 0.14, hold: 0.25, back: 0.3 }],
    ['ghost', -0.14, { from: [0, 0], to: [1440, 0], n: 4, life: 0.35 }],
    fx(-0.13, 'streak', { from: 'feet', to: 'front:6.5,0', z: 40, w: 14, life: 0.36, pal: 'chi' }),
    fx(-0.12, 'fly', { n: 'dra:windT', from: 'front:0.4,1.2', to: 'front:6.6,1.2', dur: 0.16, w: 100, turn: 0 }),
    fx(0, 'burst', { at: 'tAll', pal: 'chi', R: 42, n: 10, hit: {} }),
    fx(0, 'line', { at: 'tAll', pal: 'chi', len: 70, ang: 0.05, w: 4 })]);

  // หมุนวนเสย: a spinning rising strike — arcs climb round him, leaves whirl, the enemies are thrown into the air
  tl(258, 'a3', '', 'wind', [
    fx(-0.3, 'arc', { shape: 'flat', R: 72, W: 18, lead: 0.04, sweep: 0.08, fade: 0.12, pal: 'wind', z: 24, rep: [3, 0.1], each: k => ({ shape: k % 2 ? 'flatR' : 'flat', z: 24 + k * 18 }) }),
    fx(-0.05, 'arc', { shape: 'up', R: 96, W: 26, lead: 0.05, pal: 'wind' }),
    fx(-0.3, 'whirl', { at: 'feet', im: 'axo:leaf0', n: 12, r0: 26, r1: 60, z0: 6, z1: 90, va: 10, hold: 0.4 }),
    fx(0, 'burst', { at: 'tNear', r: 2.6, pal: 'wind', R: 40, n: 9, hit: { lift: 0.8 } })]);

  // หมัดลมเมฆ: five cloud fists fly out one after another, puffs of cloud behind each
  tl(259, 'a1', '', 'wind', [
    fx(-0.02, 'fly', { n: 'dra:fistC', from: 'hand', to: 'front:8,1.5', dur: 0.36, w: 40, turn: 0, trail: 'core', pal: 'dream', rep: [5, 0.1], each: k => ({ to: 'front:8,' + (1.2 + (k % 3) * 0.35).toFixed(2) }) }),
    fx(0, 'art', { n: 'dra:kumo', at: 'front:0.9,1.4', w: 46, life: 0.5, pop: 0.1, s0: 0.5, fo: 0.3, vx: -30, rep: [5, 0.1] }),
    fx(0.06, 'burst', { at: 'tAll', pal: 'dream', R: 30, n: 8, rep: [5, 0.1], hit: {} })]);

  // ตีจุดตาย: a vital-point strike — a red target mark, one fingertip blow, a sharp golden flash, ×2 on the weak
  tl(260, 'a1', '', 'gold', [
    fx(-0.4, 'art', { n: 'jag:prey', at: 't1.chest', w: 40, life: 0.5, pop: 0.12, s0: 0.4, fo: 0.15, follow: 't1' }),
    ...PUNCH(1, { n: 'lion:fistG', pal: 'gold', R: 44, big: 1, hit: HIT({ r: 1, crit: 1 }) }),
    fx(0, 'glint', { tid: 0, pal: 'gold', s: 34 }),
    fx(0, 'line', { tid: 0, pal: 'gold', len: 90, ang: -0.8, w: 5 }),
    ['text', 0.05, { at: 't1.head', txt: 'จุดตาย!', size: 130, pal: 'gold' }]]);

  // ท่าลิงวารี: the water-monkey stance — a mirror pond under him, he slips through every blow (water afterimages) and answers with a water fist
  tl(261, 'idle', '', 'water', [
    fx(-0.1, 'flat', { n: 'dra:mirror', at: 'feet', w: 150, life: 2.1, spin: 0.3, s0: 0.5, a: 0.9 }),
    fx(0, 'ring', { pal: 'water', r0: 10, r1: 80, w: 5, life: 0.5, segs: 4, rep: [3, 0.6] }),
    ['ghost', 0.2, { from: [0, 0], to: [-120, 0], n: 2, life: 0.4 }],
    fx(0.2, 'debris', { at: 'chest', ns: ['axo:drop', 'axo:dropP'], cnt: 6, w: 12, spd: 90, up: 120, grav: 420, life: 0.8 }),
    fx(0.9, 'fly', { n: 'dra:fist', from: 'hand', to: 't1.chest', dur: 0.08, w: 46, turn: 0, trail: 'core', pal: 'water' }),
    fx(0.98, 'burst', { tid: 0, pal: 'water', R: 44, n: 10, hit: HIT({ r: 1 }) }),
    fx(0.98, 'art', { n: 'dra:crown', at: 't1.feet', w: 60, life: 0.5, pop: 0.1, s0: 0.4, fo: 0.25, ay: 0.95 })]);

  // ======================= TL STYLE: ฉลาม (shark sea knight, sword + shield) — shark jaws that snap on the hit, water crowns, thrusts, the whale =======================
  const SPLASH = (t, at, w, o) => fx(t, 'art', Object.assign({ n: 'axo:crown', at, w: w || 60, life: 0.5, pop: 0.1, s0: 0.4, fo: 0.25, ay: 0.95 }, o || {}));
  const DROPS = (t, at, n) => fx(t, 'debris', { at, ns: ['axo:drop', 'axo:dropM'], cnt: n || 6, w: 11, spd: 110, up: 170, grav: 520, life: 0.8 });

  // งับ: the shark jaws open in front of the enemy and snap shut on the hit, water bursts, a little life comes back
  tl(141, 'a1', '_sh', 'water', [
    fx(-0.14, 'shark.jaws', { tid: 0, lead: 0.14, w: 96 }),
    fx(0, 'burst', { tid: 0, pal: 'water', R: 42, n: 10, hit: HIT({ r: 1 }) }),
    SPLASH(0.01, 't1.feet', 66), DROPS(0.01, 't1', 6),
    fx(0.12, 'motes', { at: 't1', n: 3, pal: 'heal' })]);

  // กระแทกโล่: the shield is driven into the enemy — steel flash, a ring of force, the enemy staggers
  tl(142, 'a2', '_sh', 'steel', [
    fx(-0.07, 'fly', { n: 'wolf:shieldS', from: 'front:0.8,1.5', to: 't1.chest', dur: 0.07, w: 40, turn: 0, s0: 0.8, s1: 1, hold: 0.06, fo: 0.08 }),
    fx(0, 'burst', { tid: 0, pal: 'steel', R: 46, n: 10, hit: HIT({ r: 1, st: ['weak', 0.5], knock: 0.3 }) }),
    fx(0, 'ring', { at: 't1.chest', pal: 'steel', r0: 8, r1: 70, w: 6, life: 0.3, segs: 3 }),
    fx(0.01, 'sparks', { at: 't1', pal: 'gold', n: 8, spd: 220, up: 100 })]);

  // ยกโล่: he raises the shield — a blue rune shield of water stands in front of him, ripples run round his feet
  tl(143, 'idle', '_sh', 'water', [
    fx(-0.1, 'art', { n: 'wolf:shieldR', at: 'front:1.05,1.55', w: 44, life: 1.8, pop: 0.15, s0: 0.4, fo: 0.35, a: 0.85 }),
    fx(-0.1, 'flat', { n: 'dra:mirror', at: 'feet', w: 120, life: 1.8, spin: 0.3, s0: 0.5, a: 0.75 }),
    fx(0, 'ring', { pal: 'water', r0: 10, r1: 70, w: 5, life: 0.5, segs: 4, rep: [3, 0.5] }),
    fx(0.05, 'glints', { at: 'front:1,1.6', pal: 'water', n: 6, r: 30, life: 0.7 })]);

  // พุ่งแทง: a charging thrust through the whole line — a long lance of water, a wake of foam, everyone pushed back
  tl(144, 'a3', '_sh', 'water', [
    ['dash', -0.14, { dx: 4.2, dur: 0.14, hold: 0.2, back: 0.3 }],
    fx(-0.13, 'streak', { from: 'feet', to: 'front:5,0', z: 36, w: 12, life: 0.34, pal: 'water' }),
    fx(-0.04, 'thrust', { pal: 'water', len: 220, z: 44, grow: 0.05, hold: 0.1, fade: 0.16 }),
    fx(0, 'burst', { at: 'tAll', pal: 'water', R: 40, n: 9, hit: { knock: 0.5 } }),
    DROPS(0.02, 't2', 8),
    fx(0, 'dust', { at: 'feet', n: 4, size: 40, spd: 70 })]);

  // ขว้างโล่: the shield is thrown — it spins from enemy to enemy, then comes back to his hand
  tl(145, 'a2', '_sh', 'steel', [
    fx(0, 'fly', { n: 'wolf:shieldS', from: 'hand', to: 't1.chest', dur: 0.14, w: 36, spin: 14, trail: 'core', pal: 'steel' }),
    fx(0.14, 'fly', { n: 'wolf:shieldS', from: 't1.chest', to: 't2.chest', dur: 0.12, w: 36, spin: 14, trail: 'core', pal: 'steel' }),
    fx(0.26, 'fly', { n: 'wolf:shieldS', from: 't2.chest', to: 't3.chest', dur: 0.12, w: 36, spin: 14, trail: 'core', pal: 'steel' }),
    fx(0.38, 'fly', { n: 'wolf:shieldS', from: 't3.chest', to: 'hand', dur: 0.24, w: 36, spin: -12, trail: 'core', pal: 'steel', arc: 30 }),
    fx(0.14, 'burst', { tid: 0, pal: 'steel', R: 34, n: 8, hit: {} }),
    fx(0.26, 'burst', { tid: 1, pal: 'steel', R: 34, n: 8, hit: {} }),
    fx(0.38, 'burst', { tid: 2, pal: 'steel', R: 34, n: 8, hit: {} })], { proc: 1 });

  // กลืนกิน: a weak enemy is swallowed whole — huge jaws close over it, a whirl of water, a big heal
  tl(147, 'a1', '_sh', 'water', [
    fx(-0.16, 'shark.jaws', { tid: 0, lead: 0.16, w: 150, z: 26, hold: 0.25 }),
    fx(0, 'burst', { tid: 0, pal: 'water', R: 56, n: 12, hit: HIT({ r: 1, crit: 1 }) }),
    fx(0.02, 'flat', { n: 'dra:whirl', at: 't1.feet', w: 120, life: 0.8, spin: -4, s0: 0.5, a: 0.9 }),
    SPLASH(0.02, 't1.feet', 80), DROPS(0.03, 't1', 8),
    fx(0.2, 'motes', { at: 't1', n: 6, pal: 'heal' }),
    ['text', 0.1, { at: 't1.head', txt: 'กลืน!', size: 140, pal: 'water' }]], { proc: 1 });

  // อัศวินทะเลลึก (ult): three thrusts of the deep — each a lance of water with a splash — then he slams the ground and a great wave rises
  tl(148, 'a1>a2>a3', '_sh', 'water', [
    fx(-0.04, 'thrust', { h: 1, pal: 'water', len: 170, z: 44 }), fx(0, 'burst', { h: 1, tid: 0, pal: 'water', R: 44, n: 10, hit: HIT({ r: 1.2 }) }), SPLASH(0.01, 't1.feet', 56, { h: 1 }),
    fx(-0.04, 'thrust', { h: 2, pal: 'water', len: 190, z: 50 }), fx(0, 'burst', { h: 2, tid: 0, pal: 'water', R: 46, n: 10, hit: HIT({ r: 1.2 }) }), SPLASH(0.01, 't1.feet', 60, { h: 2 }),
    fx(-0.04, 'thrust', { h: 3, pal: 'water', len: 210, z: 40 }),
    fx(0, 'art', { h: 3, n: 'dra:wave', at: 'front:2.2,0', w: 170, life: 0.9, pop: 0.16, s0: 0.4, fo: 0.4, ay: 0.95 }),
    fx(0, 'crater', { h: 3, at: 'front:1.6,0', scale: 0.6, cold: 1 }),
    fx(0, 'ring', { h: 3, at: 'front:1.6,0', pal: 'water', r0: 20, r1: 170, w: 8, life: 0.5, segs: 6, hit: HIT({ r: 3.2, knock: 0.4 }) }),
    DROPS(0.02, 't2', 10),
    ['shake', 0, { h: 3, amp: 11, dur: 0.35 }]]);

  // อัศวินเงา: after the ult, two shadow knights rise beside him and strike with dark arcs
  tl(149, 'idle', '_sh', 'shadow', [
    fx(-0.2, 'ring', { pal: 'shadow', r0: 10, r1: 90, w: 6, life: 0.5, segs: 5 }),
    ['ghost', -0.2, { from: 'front:-0.7', to: 'front:1.6', n: 2, life: 1.2 }],
    fx(0.1, 'arc', { shape: 'fall', R: 80, W: 20, dx: 60, lead: 0.05, pal: 'shadow', rep: [2, 0.25] }),
    fx(0.15, 'burst', { tid: 0, pal: 'shadow', R: 36, n: 9, rep: [2, 0.25], hit: {} })], { proc: 1 });

  // ความหวังสุดท้าย: at the edge of death, golden wings and a column of light hold him up — HP 1
  tl(150, 'hurt', '_sh', 'holy', [
    fx(0, 'pillar', { at: 'feet', R: 28, Ht: 300, life: 0.8, drop: 0.08, pal: 'holy' }),
    fx(0.05, 'art', { n: 'sheep:wing', at: 'front:-1.25,2.6', w: 78, life: 1.4, pop: 0.15, s0: 0.5, fo: 0.4, sx: -1, rot: 0.25, layer: 'ground' }),
    fx(0.05, 'art', { n: 'sheep:wing', at: 'front:1.1,2.6', w: 78, life: 1.4, pop: 0.15, s0: 0.5, fo: 0.4, rot: -0.25, layer: 'ground' }),
    fx(0.1, 'art', { n: 'sheep:heart', at: 'top', dz: 4, w: 28, life: 1.2, pop: 0.2, s0: 0.3, fo: 0.4 }),
    fx(0.1, 'glints', { at: 'chest', pal: 'holy', n: 8, r: 50, life: 0.8 }),
    ['text', 0.15, { at: 'head', txt: 'HP 1', size: 140, pal: 'gold' }]], { proc: 1 });

  // คลื่นวาฬ: a curling wave rolls out in front of him, pushing every enemy back; the ally it passes gets a bubble
  tl(152, 'a2', '_sh', 'water', [
    fx(0, 'fly', { n: 'axo:wave', from: 'front:0.8,0.9', to: 'front:8.6,0.9', dur: 0.5, w: 110, s0: 0.7, s1: 1.15, turn: 0 }),
    fx(0.03, 'fly', { n: 'axo:waveM', from: 'front:0.5,0.6', to: 'front:8.2,0.6', dur: 0.55, w: 84, s0: 0.6, s1: 1, turn: 0 }),
    fx(0.1, 'burst', { tid: 0, pal: 'water', R: 40, n: 9, hit: { knock: 0.6 } }),
    fx(0.2, 'burst', { tid: 1, pal: 'water', R: 40, n: 9, hit: { knock: 0.6 } }),
    fx(0.3, 'burst', { tid: 2, pal: 'water', R: 40, n: 9, hit: { knock: 0.6 } }),
    DROPS(0.15, 't2', 8),
    fx(0.1, 'art', { n: 'axo:bubble', at: 'ally', w: 110, life: 1.2, pop: 0.16, s0: 0.4, fo: 0.4, a: 0.7 })]);

  // โล่ฟองทั้งทีม: a big bubble pops up round him and round the ally
  tl(153, 'idle', '_sh', 'water', [
    fx(0, 'art', { n: 'axo:bubble', at: 'chest', w: 112, life: 1.6, pop: 0.18, s0: 0.4, fo: 0.4, a: 0.7 }),
    fx(0.05, 'art', { n: 'axo:bubbleM', at: 'ally', w: 96, life: 1.5, pop: 0.18, s0: 0.4, fo: 0.4, a: 0.7 }),
    fx(0, 'glints', { at: 'chest', pal: 'water', n: 8, r: 60, life: 0.8 }),
    fx(0, 'debris', { at: 'feet', ns: ['axo:bubble', 'axo:bubbleM'], cnt: 6, w: 12, spd: 30, up: 80, grav: -40, drag: 1.4, life: 1.2, spinK: 0.2 })], { proc: 1 });

  // น้ำฟื้นฟู: a heart of water floats over him, drops of life rise round the team
  tl(155, 'idle', '_sh', 'water', [
    fx(0, 'art', { n: 'axo:heart', at: 'top', dz: 4, w: 30, life: 1.4, pop: 0.2, s0: 0.3, fo: 0.4, vz: 10 }),
    fx(0, 'helix', { pal: 'water', life: 1.2, R: 30, Ht: 100 }),
    fx(0.05, 'debris', { at: 'feet', ns: ['axo:drop', 'axo:dropM'], cnt: 8, w: 10, spd: 40, up: 120, grav: -30, drag: 1.2, life: 1.2, spinK: 0 }),
    fx(0.2, 'plus', { n: 3 })], { proc: 1 });

  // วาฬยักษ์ (ult): a giant whale bursts out of the ground under them, flinging them up; then a whirlpool drags them in for 4 s
  tl(156, 'a3', '_sh', 'water', [
    fx(-0.2, 'flat', { n: 'dra:whirl', at: 't2.feet', w: 160, life: 0.5, spin: -3, s0: 0.3, a: 0.8 }),
    fx(-0.2, 'ring', { at: 't2.feet', pal: 'water', r0: 10, r1: 110, w: 6, life: 0.3, segs: 4 }),
    fx(0, 'art', { n: 'shark:whale', at: 't2.feet', ox: -40, w: 280, life: 1.2, fi: 0.02, fo: 0.4, s0: 0.5, s1: 1, pop: 0.2, ay: 0.95, vz: 90 }),
    SPLASH(0, 't2.feet', 170), fx(0, 'art', { n: 'dra:geyser', at: 't1.feet', w: 60, life: 0.7, pop: 0.12, s0: 0.3, fo: 0.3, ay: 0.95 }),
    fx(0, 'art', { n: 'dra:geyser', at: 't3.feet', w: 60, life: 0.7, pop: 0.12, s0: 0.3, fo: 0.3, ay: 0.95 }),
    fx(0, 'burst', { at: 'tAll', pal: 'water', R: 50, n: 11, hit: { lift: 1 } }),
    DROPS(0.02, 't2', 14),
    ['shake', 0, { amp: 12, dur: 0.4 }],
    fx(0.6, 'flat', { n: 'dra:whirl', at: 't2.feet', w: 260, life: 4, spin: -2.5, s0: 0.5, a: 0.9 }),
    ['hit', 0.9, { ids: [0, 1, 2], hit: { pull: 1130, dot: 1 }, rep: [4, 1] }]]);

  // รับแทน: a tether of water joins him to the hurt ally; the blow meant for them hits his shield instead
  tl(157, 'idle', '_sh', 'water', [
    fx(0, 'beam', { from: 'ally.chest', to: 'chest', w: 14, grow: 0.1, hold: 0.8, fade: 0.3, pal: 'water' }),
    fx(0.1, 'art', { n: 'wolf:shieldR', at: 'chest', w: 34, life: 0.9, pop: 0.15, s0: 0.4, fo: 0.35 }),
    fx(0.1, 'art', { n: 'wolf:shieldR', at: 'ally.chest', w: 28, life: 0.9, pop: 0.15, s0: 0.4, fo: 0.35, a: 0.8 })], { proc: 1 });

  // เสียงเรียกรบ: the whale's call — blue rings of song roll out with the wave, and the team grows stronger
  tl(158, 'a2', '_sh', 'water', [
    fx(0, 'sound', { at: 'head', pal: 'water', r0: 12, r1: 110, n: 3, gap: 0.13, life: 0.6, w: 5 }),
    fx(0, 'fly', { n: 'axo:wave', from: 'front:0.8,0.9', to: 'front:8.6,0.9', dur: 0.5, w: 100, s0: 0.7, s1: 1.1, turn: 0 }),
    fx(0.1, 'burst', { at: 'tAll', pal: 'water', R: 36, n: 8, hit: { knock: 0.4 } }),
    fx(0.1, 'aura', { pal: 'water', life: 1.4, w: 110, Ht: 90 })], { proc: 1 });

  // ฉลามยักษ์: the bite of a giant shark — jaws twice the size, a ring of water where they close
  tl(159, 'a1', '_sh', 'water', [
    fx(-0.16, 'shark.jaws', { tid: 0, lead: 0.16, w: 150, z: 26 }),
    fx(0, 'burst', { tid: 0, pal: 'water', R: 60, n: 12, hit: HIT({ r: 1.6 }) }),
    fx(0, 'ring', { at: 't1.feet', pal: 'water', r0: 16, r1: 130, w: 7, life: 0.4, segs: 5 }),
    SPLASH(0.01, 't1.feet', 100), DROPS(0.01, 't1', 10)], { proc: 1 });

  // กวาดหอก: he spins his blade round him twice — water arcs and a ring of spray
  tl(244, 'a2', '_sh', 'water', [
    fx(-0.04, 'arc', { shape: 'flat', R: 90, W: 22, lead: 0.04, sweep: 0.1, fade: 0.14, pal: 'water', z: 36, rep: [2, 0.14], each: k => ({ shape: k ? 'flatR' : 'flat' }) }),
    fx(0, 'burst', { at: 'tNear', r: 2.6, pal: 'water', R: 36, n: 9, rep: [2, 0.14], hit: {} }),
    fx(0.05, 'ring', { pal: 'water', r0: 20, r1: 120, w: 6, life: 0.4, segs: 5 }),
    DROPS(0.05, 'chest', 8)]);

  // พุ่งโล่: a shield charge — the shield in front, a steel streak, enemies knocked off balance
  tl(245, 'a3', '_sh', 'steel', [
    ['dash', -0.14, { dx: 3.6, dur: 0.14, hold: 0.12, back: 0.3 }],
    fx(-0.14, 'art', { n: 'wolf:shieldS', at: 'front:0.9,1.5', w: 44, life: 0.5, fo: 0.15, follow: 'hero', ox: 22, z: 60 }),
    fx(-0.13, 'streak', { from: 'feet', to: 'front:4,0', z: 36, w: 13, life: 0.3, pal: 'steel' }),
    fx(0, 'burst', { at: 'tNear', r: 4, pal: 'steel', R: 42, n: 10, hit: { st: ['weak', 1], knock: 0.4 } }),
    fx(0, 'sparks', { at: 't1', pal: 'gold', n: 8 })]);

  // พุ่งหอกไกล: a spear of ice-blue water is hurled straight through the line
  tl(246, 'a2', '_sh', 'steel', [
    fx(-0.2, 'gather', { at: 'hand', pal: 'water', life: 0.2, n: 12, rad: 40 }),
    fx(0, 'fly', { n: 'wolf:spear', from: 'hand', to: 'front:9.5,1.4', dur: 0.32, w: 26, rot: 1.5708, turn: 0, trail: 'star', pal: 'water' }),
    fx(0.06, 'burst', { tid: 0, pal: 'water', R: 38, n: 9, hit: {} }),
    fx(0.12, 'burst', { tid: 1, pal: 'water', R: 38, n: 9, hit: {} }),
    fx(0.18, 'burst', { tid: 2, pal: 'water', R: 38, n: 9, hit: {} })]);

  // หอกพายุหมุน: a storm of thrusts for 2 s — lances of water one after another
  tl(247, 'a1', '_sh', 'water', [
    fx(-0.04, 'thrust', { pal: 'water', len: 150, z: 40, grow: 0.04, hold: 0.04, fade: 0.08, rep: [8, 0.15], each: k => ({ z: 34 + (k % 3) * 8 }) }),
    fx(0, 'burst', { tid: 0, pal: 'water', R: 30, n: 8, rep: [8, 0.15], hit: HIT({ r: 1 }) }),
    DROPS(0.6, 't1', 8)]);

  // อัดน้ำ: water bursts out of the ground under the enemy and throws it up
  tl(248, 'a1', '_sh', 'water', [
    fx(-0.15, 'flat', { n: 'dra:whirl', at: 't1.feet', w: 90, life: 0.3, spin: -5, s0: 0.3, a: 0.8 }),
    fx(0, 'art', { n: 'dra:geyser', at: 't1.feet', w: 76, life: 0.8, pop: 0.12, s0: 0.3, fo: 0.3, ay: 0.95 }),
    SPLASH(0, 't1.feet', 90),
    fx(0, 'burst', { tid: 0, pal: 'water', R: 44, n: 10, hit: { lift: 1 } }),
    DROPS(0.05, 't1', 10)]);

  // พายุฟ้าผ่า: a storm cloud gathers and four bolts strike round him
  tl(249, 'a3', '_sh', 'bolt', [
    fx(-0.3, 'art', { n: 'lion:storm', at: 'sky:4.3,5.3', w: 220, life: 1.6, pop: 0.2, s0: 0.5, fo: 0.4 }),
    fx(0, 'strike', { at: 't1.feet', h: 170, w: 9, lite: 1, hit: { st: ['shock', 1.5] }, tid: 0 }),
    fx(0.17, 'strike', { at: 't2.feet', h: 170, w: 9, lite: 1, hit: { st: ['shock', 1.5] }, tid: 1 }),
    fx(0.34, 'strike', { at: 't3.feet', h: 170, w: 9, lite: 1, hit: { st: ['shock', 1.5] }, tid: 2 }),
    fx(0.51, 'strike', { at: 'front:1.2,0', h: 170, w: 9, lite: 1 }),
    ['shake', 0, { amp: 7, dur: 0.6 }]]);

  // ======================= TL STYLE: แกะ (holy priest, staff) — orbs of light, Asclepius rod, laurel wreaths, columns, lyre notes, falling divine weapons =======================
  const MARK = (t, at, o) => fx(t, 'art', Object.assign({ n: 'sheep:sun', at, w: 20, life: 1.4, pop: 0.14, s0: 0.3, fo: 0.4, spin: 0.8 }, o || {}));   // ตราแสง: a small sun over the head

  // ร่ายอิสระ: a golden Greek-key ring follows his feet while he walks and casts — the cast never slows him
  tl(100, 'walk', '_st', 'holy', [
    fx(-0.2, 'flat', { n: 'sheep:meander', at: 'feet', w: 90, life: 1.2, spin: 0.8, s0: 0.6, a: 0.9, follow: 'hero' }),
    fx(-0.15, 'gather', { at: 'tip', pal: 'holy', life: 0.2, n: 12, rad: 34, R1: 8 }),
    fx(0, 'orbshot', { from: 'tip', to: 't1', dur: 0.22, R: 7, pal: 'holy', hit: HIT({ r: 1 }) }),
    fx(0.22, 'burst', { tid: 0, pal: 'holy', R: 30, n: 8, hit: HIT({ r: 1 }) })], { proc: 1 });

  // ลูกแสง: an orb of light gathers at the staff and shoots out; it crackles with lightning
  tl(101, 'a1', '_st', 'holy', [
    fx(-0.25, 'gather', { at: 'tip', pal: 'holy', life: 0.25, n: 14, rad: 40, R1: 9 }),
    fx(0, 'orbshot', { from: 'tip', to: 't1.chest', dur: 0.2, R: 9, pal: 'holy' }),
    fx(0.2, 'burst', { tid: 0, pal: 'holy', R: 34, n: 9, hit: HIT({ r: 1, st: ['shock', 1] }) }),
    fx(0.2, 'sparks', { at: 't1', pal: 'bolt', n: 6, spd: 200, up: 80 })]);

  // รักษา: the rod of Asclepius rises over him, a green ribbon of life spirals up, lights of healing come home
  tl(102, 'idle', '_st', 'heal', [
    fx(-0.1, 'art', { n: 'sheep:rod', at: 'top', dz: -6, w: 17, life: 1.2, pop: 0.18, s0: 0.3, fo: 0.4, vz: 12 }),
    fx(0, 'helix', { pal: 'heal', life: 1.1, R: 30, Ht: 100 }),
    fx(0.05, 'motes', { at: 'front:1.5,1.5', n: 5, pal: 'heal' }),
    fx(0.1, 'debris', { at: 'chest', ns: ['axo:leaf0', 'axo:leaf1'], cnt: 6, w: 11, spd: 50, up: 90, grav: -20, drag: 1.4, life: 1.1, spinK: 0.5 }),
    fx(0.3, 'plus', { n: 3 }),
    ['heal', 0.3, { at: 'feet', amount: 120 }]]);

  // อวยพร: a laurel wreath settles on his head and on the ally's, a sun of blessing turns behind him, golden feathers drift down
  tl(103, 'idle', '_st', 'holy', [
    fx(-0.1, 'art', { n: 'sheep:sun', at: 'front:-0.2,2.6', w: 80, life: 1.6, pop: 0.2, s0: 0.4, fo: 0.45, spin: 0.4, a: 0.85, layer: 'ground' }),
    fx(0, 'art', { n: 'sheep:wreath', at: 'top', dz: -10, w: 38, life: 1.6, pop: 0.2, s0: 0.3, fo: 0.4 }),
    fx(0.05, 'art', { n: 'sheep:wreath', at: 'ally.top', w: 34, life: 1.5, pop: 0.2, s0: 0.3, fo: 0.4 }),
    fx(0.05, 'aura', { pal: 'holy', life: 1.6, w: 120, Ht: 96 }),
    fx(0.1, 'debris', { at: 'top', ns: ['sheep:feather'], cnt: 6, w: 12, spd: 60, up: 40, grav: 50, drag: 2.5, term: 16, spinK: 0.3, life: 1.6 })]);

  // รักษาหมู่: a sun wheel opens on the ground, the healing cup pours light, every one in the circle is healed and cleansed
  tl(104, 'a3', '_st', 'heal', [
    fx(-0.3, 'gather', { at: 'tip', pal: 'heal', life: 0.3, n: 16, rad: 48, R1: 11 }),
    fx(0, 'flat', { n: 'sheep:sunWheel', at: 'feet', w: 200, life: 1.3, spin: 0.7, s0: 0.5, a: 0.85 }),
    fx(0, 'art', { n: 'sheep:cup', at: 'top', dz: 14, w: 44, life: 1.1, pop: 0.16, s0: 0.3, fo: 0.4 }),
    fx(0.05, 'ring', { pal: 'heal', r0: 20, r1: 200, w: 8, life: 0.6, segs: 6 }),
    fx(0.05, 'helix', { pal: 'heal', life: 1.1, R: 32, Ht: 100 }),
    fx(0.1, 'motes', { at: 'ally.chest', n: 4, pal: 'heal' }),
    fx(0.1, 'debris', { at: 'feet', ns: ['axo:leaf0', 'axo:leaf1', 'axo:sprout'], cnt: 10, w: 12, spd: 70, up: 100, grav: -25, drag: 1.4, life: 1.2, spinK: 0.5 }),
    ['heal', 0.3, { at: 'feet', amount: 150 }], ['heal', 0.3, { at: 'ally.feet', amount: 150 }]]);

  // รักษาล้น: healing past full turns into a golden shield — the aegis flashes over him and a bubble of gold closes round him
  tl(105, 'idle', '_st', 'gold', [
    fx(0, 'helix', { pal: 'heal', life: 0.7, R: 28, Ht: 90 }),
    fx(0.3, 'art', { n: 'sheep:aegis', at: 'top', dz: 6, w: 34, life: 1.1, pop: 0.16, s0: 0.3, fo: 0.4 }),
    fx(0.3, 'art', { n: 'axo:bubble', at: 'chest', w: 110, life: 1.3, pop: 0.18, s0: 0.4, fo: 0.4, a: 0.55 }),
    fx(0.3, 'ring', { pal: 'gold', r0: 14, r1: 70, w: 5, life: 0.4, segs: 4 }),
    ['text', 0.35, { at: 'head', txt: 'โล่', size: 120, pal: 'gold' }]], { proc: 1 });

  // เพลงกล่อม: every fourth orb is a lullaby — music notes stream from the lyre, the enemy nods off (Zzz)
  tl(106, 'a1', '_st', 'dream', [
    fx(-0.2, 'art', { n: 'sheep:lyre', at: 'front:0.7,1.9', w: 30, life: 0.9, pop: 0.14, s0: 0.3, fo: 0.35 }),
    fx(0, 'orbshot', { from: 'tip', to: 't1.chest', dur: 0.24, R: 8, pal: 'dream' }),
    fx(0, 'flo', { at: 'front:0.9,2', n: 'sheep:noteBV', w: 16, life: 0.9, vz: 26, cnt: 3, gap: 0.08, jx: 10, jz: 8 }),
    fx(0.05, 'flo', { at: 'front:1.3,2.2', n: 'sheep:noteAP', w: 14, life: 0.9, vz: 26, cnt: 2, gap: 0.1, jx: 10 }),
    fx(0.24, 'burst', { tid: 0, pal: 'dream', R: 30, n: 8, hit: HIT({ r: 1, st: ['sleep', 2] }) }),
    fx(0.3, 'flo', { at: 't1.top', n: 'sheep:zzz', w: 18, life: 1.4, vz: 18, cnt: 3, gap: 0.3 })], { proc: 1 });

  // แสงชำระ: a prism of light hangs over him and splits the light into a rainbow of protection round the team
  tl(107, 'idle', '_st', 'holy', [
    fx(-0.05, 'art', { n: 'sheep:prism', at: 'top', dz: 10, w: 30, life: 1.6, pop: 0.18, s0: 0.3, fo: 0.4, spin: 0.6 }),
    fx(0.05, 'beam', { from: 'top', to: 'front:2.4,0.4', w: 8, grow: 0.1, hold: 0.5, fade: 0.3, pal: 'charm' }),
    fx(0.1, 'beam', { from: 'top', to: 'front:-2.4,0.4', w: 8, grow: 0.1, hold: 0.5, fade: 0.3, pal: 'water' }),
    fx(0.15, 'beam', { from: 'top', to: 'front:0.3,-0.2', w: 8, grow: 0.1, hold: 0.5, fade: 0.3, pal: 'gold' }),
    fx(0.1, 'aura', { pal: 'holy', life: 1.6, w: 120, Ht: 90, helix: false })], { proc: 1 });

  // สวนศักดิ์สิทธิ์ (ult): a garden of light — the sun wheel spreads on the ground, white columns rise round it, laurels and light motes, the enemies inside burn
  tl(108, 'a3', '_st', 'heal', [
    fx(-0.35, 'gather', { at: 'tip', pal: 'holy', life: 0.35, n: 22, rad: 60, R1: 14 }),
    fx(0, 'pillar', { at: 'front:2.2,0', R: 44, Ht: 320, life: 0.6, drop: 0.08, pal: 'holy' }),
    fx(0.05, 'flat', { n: 'sheep:sunWheel', at: 'front:2.2,0', w: 330, life: 2.4, spin: 0.35, s0: 0.4, a: 0.9 }),
    fx(0.08, 'flat', { n: 'sheep:meander', at: 'front:2.2,0', w: 380, life: 2.3, spin: -0.25, s0: 0.5, a: 0.8 }),
    fx(0.15, 'art', { n: 'sheep:column', at: 'front:-0.6,0', w: 26, life: 2.2, pop: 0.2, s0: 0.2, fo: 0.4, ay: 0.98, layer: 'ground' }),
    fx(0.2, 'art', { n: 'sheep:column', at: 'front:5,0', w: 26, life: 2.15, pop: 0.2, s0: 0.2, fo: 0.4, ay: 0.98 }),
    fx(0.25, 'art', { n: 'sheep:column', at: 'front:2.2,-0.8', w: 26, life: 2.1, pop: 0.2, s0: 0.2, fo: 0.4, ay: 0.98 }),
    fx(0.3, 'debris', { at: 'front:2.2,0.3', ns: ['jag:leaf0', 'jag:leaf1', 'sheep:laurel'], cnt: 12, w: 12, spd: 120, up: 120, grav: -10, drag: 1.2, life: 2, spinK: 0.4 }),
    fx(0.3, 'glints', { at: 'front:2.2,1', pal: 'holy', n: 14, r: 150, life: 1.6 }),
    fx(0.4, 'burst', { at: 'tAll', pal: 'holy', R: 30, n: 8, rep: [3, 0.6], hit: { dot: 1 } }),
    ['heal', 0.5, { at: 'feet', amount: 100 }]]);

  // ชุบชีวิต: a fallen ally is raised in the garden — a column of light, a glowing ankh of life, wings, feathers
  tl(109, 'idle', '_st', 'holy', [
    fx(0, 'pillar', { at: 'ally.feet', R: 36, Ht: 320, life: 0.9, drop: 0.1, pal: 'holy' }),
    ['summon', 0.05, { at: 'ally', kind: 'ally', size: 1, life: 1.6 }],
    fx(0.1, 'art', { n: 'bas:ankhL', at: 'ally.top', w: 28, life: 1.2, pop: 0.18, s0: 0.3, fo: 0.4, vz: 14 }),
    fx(0.1, 'art', { n: 'sheep:wing', at: 'ally.chest', ox: -28, w: 64, life: 1.2, pop: 0.18, s0: 0.4, fo: 0.4, sx: -1, layer: 'ground' }),
    fx(0.1, 'art', { n: 'sheep:wing', at: 'ally.chest', ox: 28, w: 64, life: 1.2, pop: 0.18, s0: 0.4, fo: 0.4, layer: 'ground' }),
    fx(0.15, 'debris', { at: 'ally.top', ns: ['sheep:feather'], cnt: 8, w: 12, spd: 60, up: 40, grav: 50, drag: 2.5, term: 16, spinK: 0.3, life: 1.6 }),
    ['heal', 0.4, { at: 'ally.feet', amount: 300 }]], { proc: 1 });

  // พรมหาศาล: the great blessing — a crown of gold laurel, two suns, and a bigger, longer golden aura
  tl(110, 'idle', '_st', 'holy', [
    fx(-0.1, 'art', { n: 'sheep:sun', at: 'front:-0.2,2.7', w: 110, life: 2, pop: 0.22, s0: 0.4, fo: 0.5, spin: 0.4, a: 0.9, layer: 'ground' }),
    fx(0, 'art', { n: 'lion:laurelG', at: 'top', dz: -8, w: 46, life: 2, pop: 0.2, s0: 0.3, fo: 0.45 }),
    fx(0.05, 'aura', { pal: 'gold', life: 2, w: 150, Ht: 110 }),
    fx(0.05, 'ring', { pal: 'gold', r0: 20, r1: 180, w: 8, life: 0.6, segs: 6 }),
    ['text', 0.15, { at: 'head', txt: '+50%', size: 130, pal: 'gold' }]], { proc: 1 });

  // น้ำตาชำระ: cleansing tears — golden drops rain softly on the team, every bad mark washes away in bubbles
  tl(111, 'a3', '_st', 'water', [
    fx(-0.2, 'gather', { at: 'tip', pal: 'water', life: 0.2, n: 14, rad: 44 }),
    fx(0, 'debris', { at: 'sky:0,3.4', ns: ['sheep:dropG', 'axo:drop'], cnt: 12, w: 12, spd: 60, up: 0, grav: 260, life: 1, spinK: 0 }),
    fx(0.05, 'debris', { at: 'ally.top', ns: ['sheep:dropG', 'axo:drop'], cnt: 6, w: 11, spd: 40, up: 0, grav: 260, life: 0.9, spinK: 0 }),
    fx(0.35, 'debris', { at: 'chest', ns: ['axo:bubble', 'axo:bubbleM'], cnt: 6, w: 12, spd: 30, up: 80, grav: -40, drag: 1.4, life: 1, spinK: 0.2 }),
    fx(0.35, 'ring', { pal: 'water', r0: 14, r1: 160, w: 6, life: 0.5, segs: 5 }),
    fx(0.4, 'glints', { at: 'chest', pal: 'water', n: 8, r: 50, life: 0.7 }),
    ['heal', 0.4, { at: 'feet', amount: 150 }]], { proc: 1 });

  // หอกแสง: a javelin of light (lightning) is hurled through the line; each enemy hit carries a sun mark
  tl(112, 'a2', '_st', 'holy', [
    fx(-0.25, 'gather', { at: 'tip', pal: 'holy', life: 0.25, n: 14, rad: 42 }),
    fx(0, 'fly', { n: 'lion:keraunos', from: 'hand', to: 'front:9.5,1.5', dur: 0.32, w: 80, turn: 0, trail: 'star', pal: 'holy' }),
    fx(0.06, 'burst', { tid: 0, pal: 'holy', R: 36, n: 9, hit: { st: ['light', 5] } }), MARK(0.08, 't1.top'),
    fx(0.12, 'burst', { tid: 1, pal: 'holy', R: 36, n: 9, hit: { st: ['light', 5] } }), MARK(0.14, 't2.top'),
    fx(0.18, 'burst', { tid: 2, pal: 'holy', R: 36, n: 9, hit: { st: ['light', 5] } }), MARK(0.2, 't3.top'),
    fx(0.06, 'sparks', { at: 't2', pal: 'bolt', n: 8 })]);

  // ตราโจมตี: a red war rune burns over him and his team — attack +12%
  tl(113, 'idle', '_st', 'rage', [
    fx(0, 'art', { n: 'wolf:runeR4', at: 'top', dz: 8, w: 24, life: 1.5, pop: 0.16, s0: 0.3, fo: 0.4 }),
    fx(0.05, 'art', { n: 'wolf:runeR4', at: 'ally.top', w: 20, life: 1.4, pop: 0.16, s0: 0.3, fo: 0.4 }),
    fx(0, 'flat', { n: 'bas:ringR', at: 'feet', w: 110, life: 1.5, spin: 0.8, s0: 0.5, a: 0.85 }),
    fx(0.05, 'aura', { pal: 'rage', life: 1.5, w: 110, Ht: 90, helix: false })], { proc: 1 });

  // ตราป้องกัน: a silver shield rune shines over him and his team — armour +25%
  tl(114, 'idle', '_st', 'steel', [
    fx(0, 'art', { n: 'wolf:shieldS', at: 'top', dz: 8, w: 28, life: 1.5, pop: 0.16, s0: 0.3, fo: 0.4 }),
    fx(0.05, 'art', { n: 'wolf:shieldS', at: 'ally.top', w: 24, life: 1.4, pop: 0.16, s0: 0.3, fo: 0.4 }),
    fx(0, 'flat', { n: 'bas:ringT', at: 'feet', w: 110, life: 1.5, spin: 0.8, s0: 0.5, a: 0.85 }),
    fx(0.05, 'aura', { pal: 'steel', life: 1.5, w: 110, Ht: 90, helix: false })], { proc: 1 });

  // โซ่แสง: the javelin of light pins the enemy — rings of light bind it tight
  tl(115, 'a2', '_st', 'holy', [
    fx(0, 'fly', { n: 'lion:keraunos', from: 'hand', to: 't1.chest', dur: 0.16, w: 76, turn: 0, trail: 'star', pal: 'holy' }),
    fx(0.16, 'burst', { tid: 0, pal: 'holy', R: 36, n: 9, hit: HIT({ r: 1, st: ['bind', 1] }) }),
    fx(0.18, 'loops', { tid: 0, n: 3, r0: 60, pal: 'holy', gold: 1, life: 1 }),
    fx(0.2, 'art', { n: 'sheep:meander', at: 't1.feet', w: 60, life: 1, pop: 0.14, s0: 0.5, fo: 0.3, flat: 1, spin: 1 })], { proc: 1 });

  // อาวุธเทพร่วง (ult): twelve golden weapons of the gods fall from the sky onto the area, each one leaving a sun mark
  tl(116, 'a3', '_st', 'holy', [
    fx(-0.3, 'gather', { at: 'tip', pal: 'holy', life: 0.3, n: 22, rad: 60, R1: 14 }),
    fx(-0.2, 'art', { n: 'sheep:sun', at: 'sky:4.3,5', w: 120, life: 1.9, pop: 0.2, s0: 0.4, fo: 0.4, spin: 0.5, a: 0.85 }),
    fx(-0.16, 'weapons', { ns: ['wolf:axeGold', 'lion:javelin', 'wolf:spear', 'lion:keraunos'], cnt: 12, dur: 1.4, w: 50, lead: 0.16, h: 260, stick: 0.35, pal: 'holy' }),
    fx(0, 'burst', { at: 'tAll', pal: 'holy', R: 30, n: 7, rep: [4, 0.35], hit: { st: ['light', 6] } }),
    MARK(0.1, 't1.top'), MARK(0.2, 't2.top'), MARK(0.3, 't3.top'),
    ['shake', 0, { amp: 6, dur: 1.4 }]]);

  // กรรมตามทัน: a marked enemy falls and bursts into light that hits everything round it
  tl(117, 'a2', '_st', 'holy', [
    fx(-0.1, 'art', { n: 'sheep:sun', at: 't1.top', w: 26, life: 0.3, fo: 0.1, spin: 2 }),
    fx(0, 'flare', { at: 't1', pal: 'holy', size: 120, life: 0.35 }),
    fx(0, 'pillar', { at: 't1.feet', R: 40, Ht: 300, life: 0.5, drop: 0.05, pal: 'holy' }),
    fx(0.02, 'ring', { at: 't1.feet', pal: 'holy', r0: 16, r1: 150, w: 8, life: 0.45, segs: 5 }),
    fx(0.04, 'burst', { at: 'tNear', r: 2.4, pal: 'holy', R: 44, n: 10, hit: {} })], { proc: 1 });

  // กระจกแสง: a mirror of light catches the blow meant for the team and throws a ray back at the attacker
  tl(118, 'hurt', '_st', 'holy', [
    fx(-0.02, 'art', { n: 'kit:mirror', at: 'front:0.9,1.6', w: 34, life: 0.9, pop: 0.12, s0: 0.4, fo: 0.3 }),
    fx(0.02, 'flare', { at: 'front:0.9,1.6', pal: 'holy', size: 46, life: 0.25 }),
    fx(0.06, 'beam', { from: 'front:0.9,1.6', to: 't1.chest', w: 14, grow: 0.06, hold: 0.12, fade: 0.2, pal: 'holy' }),
    fx(0.12, 'burst', { tid: 0, pal: 'holy', R: 34, n: 8, hit: HIT({ r: 1 }) })], { proc: 1 });

  // ขวานแสง: the javelin turns into a great axe of light that chops the ground in front of him
  tl(119, 'a2', '_st', 'holy', [
    fx(-0.25, 'gather', { at: 'tip', pal: 'holy', life: 0.25, n: 14, rad: 42 }),
    fx(-0.12, 'fall', { at: 't1.feet', ox: -14, n: 'wolf:axeGold', w: 74, lead: 0.12, h: 150, jit: 0.3, stick: 0.25, pal: 'holy', boom: 90, ring: 80, stones: 5 }),
    fx(-0.05, 'arc', { shape: 'down', R: 92, W: 28, dx: 30, lead: 0.05, pal: 'holy' }),
    fx(0, 'burst', { at: 'tNear', r: 1.8, pal: 'holy', R: 46, n: 11, hit: {} }),
    ['shake', 0, { amp: 8, dur: 0.22 }]], { proc: 1 });

  // ฮีลไว: an instant heal — the rod flicks, three lights fly to the ally, green crosses rise
  tl(232, 'a1', '_st', 'heal', [
    fx(-0.05, 'flare', { at: 'tip', pal: 'heal', size: 36, life: 0.2 }),
    fx(0, 'orbshot', { from: 'tip', to: 'ally.chest', dur: 0.24, R: 7, pal: 'heal', arc: 20 }),
    fx(0.24, 'helix', { pal: 'heal', life: 0.8, R: 24, Ht: 80 }),
    fx(0.24, 'art', { n: 'axo:cross', at: 'ally.top', w: 22, life: 0.8, pop: 0.16, s0: 0.3, fo: 0.3, vz: 16 }),
    ['heal', 0.25, { at: 'ally.feet', amount: 120 }]]);

  // ฟาดคัมภีร์: he smacks the enemy with the holy book — the tome lands with a flash of runes, the enemy sees stars
  tl(233, 'a1', '_st', 'holy', [
    fx(-0.1, 'fly', { n: 'bas:tome', from: 'hand', to: 't1.head', dur: 0.1, w: 34, rot: -0.4, spin: 9, turn: 0, hold: 0.1, fo: 0.15 }),
    fx(0, 'burst', { tid: 0, pal: 'holy', R: 40, n: 10, hit: HIT({ r: 1, st: ['stun', 0.5] }) }),
    fx(0.02, 'debris', { at: 't1.head', ns: ['bas:glyph0', 'bas:glyph1', 'bas:glyph2'], cnt: 5, w: 12, spd: 90, up: 80, grav: -10, drag: 1.4, life: 0.8, spinK: 0.3 })]);

  // ล้างสถานะ: a ring of clear water passes through the team; dark marks pop like bubbles and are gone
  tl(234, 'a3', '_st', 'teal', [
    fx(-0.2, 'gather', { at: 'tip', pal: 'teal', life: 0.2, n: 14, rad: 44 }),
    fx(0, 'ring', { pal: 'teal', r0: 16, r1: 220, w: 8, life: 0.6, segs: 6 }),
    fx(0, 'flat', { n: 'bas:ringT', at: 'feet', w: 160, life: 0.9, spin: 1.2, s0: 0.4, a: 0.9 }),
    fx(0.1, 'debris', { at: 'chest', ns: ['axo:bubble', 'axo:bubbleM'], cnt: 6, w: 14, spd: 40, up: 90, grav: -40, drag: 1.4, life: 0.9, spinK: 0.2 }),
    fx(0.1, 'debris', { at: 'ally.chest', ns: ['axo:bubble'], cnt: 4, w: 12, spd: 40, up: 90, grav: -40, drag: 1.4, life: 0.9, spinK: 0.2 }),
    fx(0.2, 'glints', { at: 'chest', pal: 'teal', n: 8, r: 60, life: 0.7 })]);

  // ชุบชีวิต (gem): raise one ally at once — ankh of life, column of light, feathers
  tl(235, 'a3', '_st', 'holy', [
    fx(-0.2, 'gather', { at: 'tip', pal: 'holy', life: 0.2, n: 16, rad: 48 }),
    fx(0, 'pillar', { at: 'ally.feet', R: 36, Ht: 320, life: 0.9, drop: 0.1, pal: 'holy' }),
    ['summon', 0.05, { at: 'ally', kind: 'ally', size: 1, life: 1.4 }],
    fx(0.1, 'art', { n: 'bas:ankhL', at: 'ally.top', w: 28, life: 1.1, pop: 0.18, s0: 0.3, fo: 0.4, vz: 14 }),
    fx(0.15, 'debris', { at: 'ally.top', ns: ['sheep:feather'], cnt: 8, w: 12, spd: 60, up: 40, grav: 50, drag: 2.5, term: 16, spinK: 0.3, life: 1.6 }),
    ['heal', 0.4, { at: 'ally.feet', amount: 300 }]]);

  // ดาบแสงขว้าง: three golden blades of light are thrown in a fan, one to each enemy, each leaving a sun mark
  tl(236, 'a2', '_st', 'holy', [
    fx(-0.2, 'gather', { at: 'hand', pal: 'holy', life: 0.2, n: 14, rad: 40 }),
    fx(0, 'fly', { n: 'lion:javelin', from: 'hand', to: 't1.chest', dur: 0.16, w: 64, turn: 1, rot: 0, trail: 'star', pal: 'holy' }),
    fx(0.02, 'fly', { n: 'lion:javelin', from: 'hand', to: 't2.chest', dur: 0.2, w: 64, turn: 1, rot: 0, trail: 'star', pal: 'holy', arc: 20 }),
    fx(0.04, 'fly', { n: 'lion:javelin', from: 'hand', to: 't3.chest', dur: 0.24, w: 64, turn: 1, rot: 0, trail: 'star', pal: 'holy', arc: 40 }),
    fx(0.16, 'burst', { tid: 0, pal: 'holy', R: 34, n: 8, hit: { st: ['light', 5] } }), MARK(0.17, 't1.top'),
    fx(0.22, 'burst', { tid: 1, pal: 'holy', R: 34, n: 8, hit: { st: ['light', 5] } }), MARK(0.23, 't2.top'),
    fx(0.28, 'burst', { tid: 2, pal: 'holy', R: 34, n: 8, hit: { st: ['light', 5] } }), MARK(0.29, 't3.top')]);

  // ผลักแสง: a wave of light bursts out all round him and pushes every enemy away
  tl(237, 'a3', '_st', 'holy', [
    fx(-0.25, 'gather', { at: 'chest', pal: 'holy', life: 0.25, n: 18, rad: 54, R1: 12 }),
    fx(0, 'flare', { at: 'chest', pal: 'holy', size: 90, life: 0.3 }),
    fx(0, 'flat', { n: 'sheep:meander', at: 'feet', w: 120, life: 0.6, spin: 1.5, s0: 0.4, s1: 2.6, a: 0.9 }),
    fx(0, 'ring', { pal: 'holy', r0: 16, r1: 230, w: 9, life: 0.55, segs: 6 }),
    fx(0.02, 'sound', { at: 'chest', pal: 'holy', r0: 14, r1: 120, n: 2, gap: 0.12, life: 0.5, w: 6 }),
    fx(0.08, 'burst', { at: 'tAll', pal: 'holy', R: 32, n: 8, hit: { knock: 1 } })]);

  // ======================= TL STYLE: ลิง (fire spirits + stone golem, staff) — fire spirits with faces, phoenix, burning ground, golem smashes, stone pillars, quicksand =======================
  const IMP = (t, o) => fx(t, 'minion', Object.assign({ n: 'monkey:imp', w: 24, life: 2, off: [-34, 0, 50] }, o || {}));
  const FIREBALL = (t, to, o) => fx(t, 'orbshot', Object.assign({ from: 'tip', to, dur: 0.2, R: 9, pal: 'fire', emb: 30, n: 'cat:flame0', w: 26, rot: -1.5708 }, o || {}));
  const BOOM = (t, at, sc, o) => [fx(t, 'crater', Object.assign({ at, scale: (sc || 1) * 0.6 }, o || {})), fx(t, 'embers', { at: at.replace('.feet', ''), n: 12, spd: 200, up: 180 }), fx(t, 'flare', { at: at.replace('.feet', ''), pal: 'fire', size: 90 * (sc || 1), life: 0.3 })];
  // the golem keeps its own body (old summon, our creature art); its smash is a Totem Legend ground blow
  const GOLEM = (t, o) => ['summon', t, Object.assign({ at: 'front:1.9', kind: 'golem', size: 470, life: 3, ring: false, rise: true }, o || {})];
  const GSMASH = (at, o) => ({ type: 'tl', fx: 'stomp', at, pal: 'earth', scale: 1.1, shake: [8, 0.2], ...(o || {}) });

  // ผูกวิญญาณ: when he is hit, a fire spirit beside him takes part of the blow — a line of fire joins them and the spirit flares
  tl(120, 'hurt', '_st', 'fire', [
    IMP(-0.2, { life: 1.2 }),
    fx(0, 'beam', { from: 'chest', to: 'front:-1.4,2.1', w: 9, grow: 0.06, hold: 0.25, fade: 0.25, pal: 'fire' }),
    fx(0.02, 'flare', { at: 'front:-1.4,2.1', pal: 'fire', size: 60, life: 0.3 }),
    ['text', 0.1, { at: 'head', txt: '-15%', size: 120, pal: 'fire' }]], { proc: 1 });

  // ภูตไฟจิ๋ว: a red rune circle burns on the ground, two fire spirits pop out of flames and float beside him, spitting fire at the enemy
  tl(121, 'a1', '_st', 'fire', [
    fx(-0.3, 'flat', { n: 'bas:ringR', at: 'feet', w: 110, life: 0.9, spin: 1.2, s0: 0.4, a: 0.9 }),
    fx(-0.2, 'flames', { life: 0.4, r0: 4, r1: 18, h: 10, every: 0.04 }),
    IMP(-0.15, { off: [-34, 6, 52], life: 2.6, every: 0.7, first: 0.5, to: 't1.chest', ph: 0 }),
    IMP(-0.1, { off: [-12, -10, 70], life: 2.6, every: 0.7, first: 0.85, to: 't1.chest', ph: 2 }),
    fx(0.5, 'burst', { tid: 0, pal: 'fire', R: 28, n: 8, rep: [4, 0.35], hit: HIT({ r: 1, tint: 'fire' }) })]);

  // ลูกไฟ: a fireball gathers at the staff and flies, a burst of flame and embers where it hits
  tl(122, 'a1', '_st', 'fire', [
    fx(-0.22, 'gather', { at: 'tip', pal: 'fire', life: 0.22, n: 12, rad: 36, img: 'core', R1: 9 }),
    FIREBALL(0, 't1.chest'),
    fx(0.2, 'burst', { tid: 0, pal: 'fire', R: 38, n: 10, hit: HIT({ r: 1, st: ['burn', 1.5] }) }),
    fx(0.2, 'embers', { at: 't1', n: 10, spd: 170, up: 150 })]);

  // ปลดภูต: one spirit dives at the enemy and explodes into a crater of fire
  tl(123, 'a2', '_st', 'fire', [
    IMP(-0.5, { life: 0.32, off: [-30, 0, 56] }),
    fx(-0.2, 'fly', { n: 'monkey:imp', from: 'front:-1.2,2.3', to: 't2.chest', dur: 0.2, w: 26, turn: 0, trail: 'core', pal: 'fire', arc: 40, ease: 'in' }),
    ...BOOM(0, 't2.feet', 1),
    fx(0, 'ring', { at: 't2.feet', pal: 'fire', r0: 16, r1: 140, w: 7, life: 0.4, segs: 5, hit: HIT({ r: 2.6, st: ['burn', 2] }) }),
    ['shake', 0, { amp: 9, dur: 0.25 }]]);

  // นกเพลิง: a phoenix bursts from the staff, flies through the whole line, then wheels back through them again
  tl(124, 'a1', '_st', 'fire', [
    fx(-0.15, 'gather', { at: 'tip', pal: 'fire', life: 0.15, n: 10, rad: 34 }),
    fx(0, 'fly', { n: 'monkey:phoenix', from: 'tip', to: 'front:8.6,1.9', dur: 0.36, w: 96, turn: 0, trail: 'core', pal: 'fire' }),
    fx(0.4, 'fly', { n: 'monkey:phoenix', from: 'front:8.6,1.9', to: 'front:0.4,2.4', dur: 0.42, w: 96, turn: 0, trail: 'core', pal: 'fire', arc: 50, s0: 1, s1: 0.7, sx: -1 }),
    fx(0.08, 'burst', { tid: 0, pal: 'fire', R: 34, n: 9, hit: { st: ['burn', 2] } }),
    fx(0.16, 'burst', { tid: 1, pal: 'fire', R: 34, n: 9, hit: { st: ['burn', 2] } }),
    fx(0.24, 'burst', { tid: 2, pal: 'fire', R: 34, n: 9, hit: { st: ['burn', 2] } }),
    fx(0.55, 'burst', { at: 'tAll', pal: 'ember', R: 26, n: 7, hit: {} }),
    fx(0.1, 'embers', { at: 't2', n: 14, spd: 120, up: 140 })]);

  // ภูตเพลิงใหญ่: the two little spirits fly together and merge in a flash into one big spirit that shoots a ring of fire
  tl(125, 'a1', '_st', 'fire', [
    fx(-0.4, 'fly', { n: 'monkey:imp', from: 'front:-1.4,1.8', to: 'front:-0.6,2.3', dur: 0.3, w: 22, turn: 0, pal: 'fire' }),
    fx(-0.4, 'fly', { n: 'monkey:imp', from: 'front:0.4,2.8', to: 'front:-0.6,2.3', dur: 0.3, w: 22, turn: 0, pal: 'fire' }),
    fx(-0.1, 'flare', { at: 'front:-0.6,2.3', pal: 'fire', size: 90, life: 0.3 }),
    IMP(-0.1, { n: 'monkey:imp', w: 44, life: 1.8, off: [-26, 0, 60] }),
    fx(0.2, 'ring', { at: 't1.feet', pal: 'fire', r0: 16, r1: 140, w: 8, life: 0.45, segs: 6 }),
    FIREBALL(0.1, 't1.chest', { from: 'front:-0.6,2.3', R: 12, w: 34 }),
    fx(0.3, 'burst', { at: 'tNear', r: 2.6, pal: 'fire', R: 40, n: 10, hit: { st: ['burn', 2] } }),
    ['text', 0.2, { at: 'top', txt: '+20%', size: 130, pal: 'fire' }]], { proc: 1 });

  // ไฟแรง: the burn is stronger and longer — flames climb all round the enemy
  tl(126, 'a1', '_st', 'ember', [
    FIREBALL(0, 't1.chest'),
    fx(0.2, 'burst', { tid: 0, pal: 'fire', R: 36, n: 9, hit: HIT({ r: 1, st: ['burn', 3] }) }),
    fx(0.22, 'flames', { tid: 0, life: 1.4, r0: 8, r1: 20, h: 36, every: 0.06 }),
    ['text', 0.3, { at: 't1.head', txt: '+30%', size: 120, pal: 'fire' }]], { proc: 1 });

  // รูนไฟ: a fire rune is laid on the ground; an enemy steps on it and it blows up
  tl(127, 'idle', '_st', 'fire', [
    fx(-0.1, 'flat', { n: 'jag:sunC', at: 'front:2.9,0', w: 70, life: 1.1, spin: 1.4, s0: 0.3, a: 0.95 }),
    fx(-0.1, 'flare', { at: 'front:2.9,0.2', pal: 'fire', size: 40, life: 0.3 }),
    ...BOOM(0.9, 't1.feet', 0.9),
    fx(0.9, 'burst', { tid: 0, pal: 'fire', R: 44, n: 10, hit: HIT({ r: 1.4, st: ['burn', 2] }) }),
    ['shake', 0.9, { amp: 8, dur: 0.22 }]], { proc: 1 });

  // ภูตระเบิด (ult): every spirit dives at the target at once — a huge fiery explosion, then the ground keeps burning
  tl(128, 'a3', '_st', 'fire', [
    IMP(-0.7, { life: 0.42, off: [-34, 6, 52] }), IMP(-0.7, { life: 0.42, off: [-10, -12, 74], ph: 2 }), IMP(-0.7, { life: 0.42, off: [14, 8, 56], ph: 4 }),
    fx(-0.28, 'fly', { n: 'monkey:imp', from: 'front:-1.4,2.2', to: 't2.chest', dur: 0.28, w: 26, turn: 0, trail: 'core', pal: 'fire', arc: 60, ease: 'in' }),
    fx(-0.26, 'fly', { n: 'monkey:imp', from: 'front:-0.4,3', to: 't2.chest', dur: 0.26, w: 26, turn: 0, trail: 'core', pal: 'fire', arc: 30, ease: 'in' }),
    fx(-0.24, 'fly', { n: 'monkey:imp', from: 'front:0.6,2.3', to: 't2.chest', dur: 0.24, w: 26, turn: 0, trail: 'core', pal: 'fire', arc: 50, ease: 'in' }),
    ...BOOM(0, 't2.feet', 1.5),
    fx(0, 'ring', { at: 't2.feet', pal: 'fire', r0: 20, r1: 200, w: 9, life: 0.5, segs: 6 }),
    fx(0.02, 'burst', { at: 'tAll', pal: 'fire', R: 50, n: 12, hit: { st: ['burn', 3], knock: 0.3 } }),
    fx(0.2, 'firefield', { at: 't2.feet', R: 110, life: 3, pal: 'fire' }),
    ['hit', 0.8, { ids: [0, 1, 2], hit: { dot: 1, tint: 'fire' }, rep: [3, 0.8] }],
    ['flash', 0, { a: 0.3, color: '#ffb347' }],
    ['shake', 0, { amp: 12, dur: 0.4 }]], { pre: 0.7 });

  // ไฟลาม: the burning enemy falls, and its fire leaps on to the two nearest enemies
  tl(130, 'a1', '_st', 'fire', [
    fx(-0.3, 'flames', { tid: 0, life: 0.5, r0: 8, r1: 18, h: 30, every: 0.06 }),
    fx(0, 'flare', { at: 't1', pal: 'fire', size: 80, life: 0.3 }),
    fx(0, 'art', { n: 'wolf:skull', at: 't1.top', w: 26, life: 0.7, pop: 0.12, s0: 0.3, fo: 0.3, vz: 12 }),
    fx(0.05, 'orbshot', { from: 't1.chest', to: 't2.chest', dur: 0.24, R: 8, pal: 'fire', arc: 30, emb: 30 }),
    fx(0.1, 'orbshot', { from: 't1.chest', to: 't3.chest', dur: 0.3, R: 8, pal: 'fire', arc: 40, emb: 30 }),
    fx(0.29, 'flames', { tid: 1, life: 1, r0: 8, r1: 18, h: 30, every: 0.08 }),
    fx(0.4, 'flames', { tid: 2, life: 1, r0: 8, r1: 18, h: 30, every: 0.08 }),
    fx(0.29, 'burst', { tid: 1, pal: 'fire', R: 30, n: 8, hit: { st: ['burn', 2] } }),
    fx(0.4, 'burst', { tid: 2, pal: 'fire', R: 30, n: 8, hit: { st: ['burn', 2] } })], { proc: 1 });

  // ลาวาไหล: the spirit's explosion leaves a pool of lava burning for 4 s
  tl(131, 'a2', '_st', 'fire', [
    fx(-0.2, 'fly', { n: 'monkey:imp', from: 'front:-1.2,2.3', to: 't2.chest', dur: 0.2, w: 26, turn: 0, trail: 'core', pal: 'fire', arc: 40, ease: 'in' }),
    ...BOOM(0, 't2.feet', 1),
    fx(0.1, 'firefield', { at: 't2.feet', R: 90, life: 3.2, pal: 'lava', ns: ['cat:flame0', 'cat:flame2'], every: 0.08 }),
    ['hit', 0.6, { ids: [1], hit: { dot: 1, tint: 'fire' }, rep: [4, 0.7] }]], { proc: 1 });

  // ยักษ์หิน: the ground cracks open and the stone giant climbs out; enemies turn on it; every smash breaks the ground
  tl(132, 'a3', '_st', 'earth', [
    fx(-0.15, 'gather', { at: 'tip', pal: 'earth', life: 0.15, n: 10, rad: 34 }),
    fx(0, 'stomp', { at: 'front:1.9,0', pal: 'earth', scale: 1.4 }),
    fx(0, 'crater', { at: 'front:1.9,0', scale: 0.7, cold: 1 }),
    GOLEM(0.05, { act: { every: 1.1, first: 0.7, hy: 0, fx: GSMASH('front:2.9,0', { hit: HIT({ r: 1.4, st: ['stun', 0.5] }) }) } }),
    ['status', 0.2, { at: 'tAll', kind: 'taunt', life: 2.6 }]]);

  // ล็อกแผ่นดิน: every third smash of the golem pins the enemy — stone spikes burst up round its feet
  tl(133, 'idle', '_st', 'earth', [
    GOLEM(-0.2, { life: 1.8 }),
    fx(0.3, 'stomp', { at: 'front:2.9,0', pal: 'earth', scale: 1 }),
    fx(0.32, 'rise', { at: 't1.feet', ox: -16, n: 'monkey:pillar', w: 11, up: 0.1, hold: 0.8, rot: -0.35, stones: 2 }),
    fx(0.34, 'rise', { at: 't1.feet', ox: 16, n: 'monkey:pillar', w: 11, up: 0.1, hold: 0.8, rot: 0.35, stones: 2 }),
    fx(0.36, 'rise', { at: 't1.feet', ox: 0, n: 'monkey:pillar', w: 13, up: 0.1, hold: 0.8, stones: 2 }),
    fx(0.32, 'burst', { tid: 0, pal: 'earth', R: 32, n: 8, hit: HIT({ r: 1.2, st: ['root', 1.4] }) })], { proc: 1 });

  // โล่ปฐพี: a mountain of stone rises behind him, rock plates gather round him into a shield
  tl(134, 'hurt', '_st', 'earth', [
    fx(0, 'art', { n: 'cat:mountain', at: 'front:-0.9,0', w: 150, life: 1.4, pop: 0.2, s0: 0.4, fo: 0.4, ay: 0.95, layer: 'ground' }),
    fx(0.05, 'orbiters', { n: 'jag:plate0', cnt: 4, life: 1.4, R: 34, z: 30, w: 16, va: 3 }),
    fx(0.1, 'aura', { pal: 'earth', life: 1.4, w: 110, Ht: 90 }),
    ['text', 0.15, { at: 'head', txt: 'โล่หิน', size: 120, pal: 'earth' }]], { proc: 1 });

  // ค้อนหิน: a boulder hammer crashes down on one enemy — the ground cracks, the enemy sees stars
  tl(135, 'a1', '_st', 'earth', [
    fx(-0.2, 'gather', { at: 'tip', pal: 'earth', life: 0.2, n: 10, rad: 34 }),
    fx(-0.16, 'fall', { at: 't1.feet', n: 'croc:mud0', w: 60, lead: 0.16, h: 240, stick: 0.3, pal: 'earth', ay: 0.8, boom: 60, ring: 70, stones: 6 }),
    fx(0, 'crater', { at: 't1.feet', scale: 0.55, cold: 1 }),
    fx(0, 'burst', { tid: 0, pal: 'earth', R: 44, n: 10, hit: HIT({ r: 1, st: ['stun', 1] }) }),
    ['shake', 0, { amp: 9, dur: 0.22 }]], { proc: 1 });

  // แผ่นดินคำราม (ult): the earth roars for 5 s — cracks race out from him in every direction, again and again, enemies are stunned
  tl(136, 'a3', '_st', 'earth', [
    fx(-0.3, 'gather', { at: 'tip', pal: 'earth', life: 0.3, n: 18, rad: 54 }),
    fx(0, 'stomp', { at: 'feet', pal: 'earth', scale: 1.5 }),
    fx(0, 'quake', { from: 'front:0.8,0', to: 'front:7,0', n: 6, gap: 0.05, stones: 1 }),
    fx(0.05, 'quake', { from: 'front:0.4,-0.6', to: 'front:5,-1.4', n: 3, gap: 0.06, s0: 0.6, s1: 0.8, stones: 0 }),
    fx(0.05, 'quake', { from: 'front:-0.6,0', to: 'front:-3.4,0', n: 2, gap: 0.07, s0: 0.6, s1: 0.8, stones: 0 }),
    fx(1.2, 'quake', { from: 'front:0.8,0', to: 'front:7,0', n: 7, gap: 0.05, s0: 0.7, s1: 0.9, rocks: [] }),
    fx(2.4, 'quake', { from: 'front:0.8,0', to: 'front:7,0', n: 7, gap: 0.05, s0: 0.7, s1: 0.9, rocks: [] }),
    fx(0.1, 'burst', { at: 'tAll', pal: 'earth', R: 38, n: 9, hit: { st: ['stun', 1] } }),
    ['hit', 1.3, { ids: [0, 1, 2], hit: { knock: 0.1 }, rep: [3, 1.2] }],
    ['shake', 0, { amp: 9, dur: 3.2 }]]);

  // ยามหินคู่: two smaller golems climb out of the ground side by side
  tl(138, 'idle', '_st', 'earth', [
    fx(-0.2, 'stomp', { at: 'front:1.6,0', pal: 'earth', scale: 1 }),
    fx(-0.1, 'stomp', { at: 'front:-1.6,0', pal: 'earth', scale: 1 }),
    GOLEM(-0.2, { at: 'front:1.6', size: 320, life: 1.8 }),
    GOLEM(-0.1, { at: 'front:-1.6', size: 320, life: 1.8, flip: true })], { proc: 1 });

  // ดาบหินยักษ์: the golem's fourth blow is a giant stone blade that sweeps the ground in front of it
  tl(139, 'idle', '_st', 'earth', [
    GOLEM(-0.4, { life: 1.6 }),
    fx(0.2, 'arc', { shape: 'down', R: 120, W: 40, dx: 90, lead: 0.06, sweep: 0.12, fade: 0.22, pal: 'earth', z: 50 }),
    fx(0.26, 'quake', { from: 'front:2.4,0', to: 'front:6.6,0', n: 5, gap: 0.04, s0: 0.9, s1: 1 }),
    fx(0.26, 'burst', { at: 'tAll', pal: 'earth', R: 40, n: 9, hit: { knock: 0.3 } }),
    ['shake', 0.26, { amp: 10, dur: 0.25 }]], { proc: 1 });

  // สั่งภูตบุก: he points the staff — every spirit charges the target and bites at it again and again
  tl(238, 'a1', '_st', 'fire', [
    IMP(-0.3, { life: 0.32, off: [-34, 6, 52] }), IMP(-0.3, { life: 0.32, off: [-10, -12, 74], ph: 2 }),
    fx(0, 'fly', { n: 'monkey:imp', from: 'front:-1.4,2.2', to: 't1.chest', dur: 0.24, w: 24, turn: 0, trail: 'core', pal: 'fire', arc: 30, hold: 0.9, fo: 0.2 }),
    fx(0.04, 'fly', { n: 'monkey:imp', from: 'front:-0.4,3', to: 't1.head', dur: 0.24, w: 24, turn: 0, trail: 'core', pal: 'fire', arc: 20, hold: 0.9, fo: 0.2 }),
    fx(0.25, 'burst', { tid: 0, pal: 'fire', R: 30, n: 8, rep: [4, 0.22], hit: HIT({ r: 1 }) }),
    ['text', 0.3, { at: 'top', txt: '+30%', size: 130, pal: 'fire' }]]);

  // สั่งภูตตั้งรับ: the spirits come back and circle round him as a guard
  tl(239, 'idle', '_st', 'fire', [
    fx(0, 'orbiters', { n: 'monkey:imp', cnt: 3, life: 2, R: 36, z: 40, w: 22, emb: 1 }),
    fx(0, 'ring', { pal: 'fire', r0: 14, r1: 60, w: 5, life: 0.4, segs: 4 }),
    ['text', 0.1, { at: 'head', txt: '-30%', size: 120, pal: 'fire' }]]);

  // ฟ้าแดงเพลิง: the sky glows red and a rain of fire falls on a 5 m circle for 4 s, the ground there burns
  tl(240, 'a3', '_st', 'fire', [
    fx(-0.3, 'gather', { at: 'tip', pal: 'fire', life: 0.3, n: 16, rad: 46 }),
    ['flash', 0, { a: 0.18, color: '#ff6a3a' }],
    fx(0, 'firefield', { at: 't2.feet', R: 130, life: 3.4, pal: 'fire', every: 0.09 }),
    fx(-0.12, 'weapons', { ns: ['cat:flame0', 'cat:flame1'], cnt: 10, dur: 2.2, w: 30, lead: 0.14, h: 260, stick: 0, pal: 'fire', spread: 90 }),
    ['hit', 0.3, { ids: [0, 1, 2], hit: { dot: 1, tint: 'fire' }, rep: [4, 0.6] }]]);

  // ศรเพลิงห้าดอก: five fire arrows curve out and home in on the enemies
  tl(241, 'a1', '_st', 'fire', [
    fx(-0.15, 'gather', { at: 'tip', pal: 'fire', life: 0.15, n: 10, rad: 34 }),
    fx(0, 'orbshot', { from: 'tip', to: 't1.chest', dur: 0.28, R: 6, pal: 'fire', emb: 9, sparks: 5, arc: 60, n: 'x:arrow', w: 30, rot: 0, ay: 0.5, rep: [5, 0.06], each: k => ({ to: ['t1.chest', 't2.chest', 't3.chest', 't1.head', 't2.head'][k], arc: [60, -30, 90, 20, -50][k] }) }),
    fx(0.28, 'burst', { at: 'tAll', pal: 'fire', R: 30, n: 8, hit: { st: ['burn', 1.5] } }),
    ['hit', 0.4, { ids: [0, 1, 2], hit: { st: ['burn', 1.5] } }]]);

  // เสาหินผุด: three stone pillars burst out of the ground in a line and throw the enemies up
  tl(242, 'a2', '_st', 'earth', [
    fx(-0.12, 'gather', { at: 'tip', pal: 'earth', life: 0.12, n: 8, rad: 30 }),
    fx(0, 'rise', { at: 't1.feet', n: 'monkey:pillar', w: 22, up: 0.1, hold: 0.5, stones: 5 }),
    fx(0.08, 'rise', { at: 't2.feet', n: 'monkey:pillar', w: 22, up: 0.1, hold: 0.45, stones: 5 }),
    fx(0.16, 'rise', { at: 't3.feet', n: 'monkey:pillar', w: 22, up: 0.1, hold: 0.4, stones: 5 }),
    fx(0, 'burst', { tid: 0, pal: 'earth', R: 34, n: 8, hit: { lift: 0.9 } }),
    fx(0.08, 'burst', { tid: 1, pal: 'earth', R: 34, n: 8, hit: { lift: 0.9 } }),
    fx(0.16, 'burst', { tid: 2, pal: 'earth', R: 34, n: 8, hit: { lift: 0.9 } }),
    ['shake', 0, { amp: 7, dur: 0.3 }]]);

  // วงทรายดูด: a pit of quicksand turns under the enemies for 6 s, slowing them and grinding them down
  tl(243, 'a2', '_st', 'sand', [
    fx(-0.15, 'gather', { at: 'tip', pal: 'sand', life: 0.15, n: 10, rad: 34 }),
    fx(0, 'flat', { n: 'monkey:sandwhirl', at: 't2.feet', w: 220, life: 2.6, spin: -1.6, s0: 0.4, a: 0.9 }),
    fx(0, 'dust', { at: 't2.feet', n: 8, size: 56, spd: 80, ring: 40, life: 1 }),
    fx(0.2, 'debris', { at: 't2.feet', ns: ['croc:mud0', 'croc:mud2'], cnt: 6, w: 12, spd: 60, up: 60, grav: 300, life: 1 }),
    fx(0.1, 'burst', { at: 'tAll', pal: 'sand', R: 30, n: 7, hit: { st: ['slow', 3] } }),
    ['hit', 0.8, { ids: [0, 1, 2], hit: { dot: 1, pull: 1130 }, rep: [3, 0.8] }]]);

  // ======================= TL STYLE: เพนกวิน (arcane + ice mage, staff) — mana pearls, falling stars, comet, black hole, blizzard funnel, ice crystals, frost floor =======================
  const MANA = (t, to, o) => fx(t, 'orbshot', Object.assign({ from: 'tip', to, dur: 0.24, R: 8, pal: 'mana', n: 'dra:pearl', w: 16, rot: 0, ay: 0.5 }, o || {}));
  const ICEBOLT = (t, to, o) => fx(t, 'orbshot', Object.assign({ from: 'tip', to, dur: 0.22, R: 8, pal: 'ice' }, o || {}));
  const STARFALL = (t, at, o) => fx(t, 'orbshot', Object.assign({ from: 'sky:' + (o && o.sx || 2) + ',6.5', to: at, dur: 0.3, R: 10, pal: 'star', n: 'peng:star', w: 26, rot: 0, ay: 0.5, boom: 90, sparks: 10 }, o || {}));

  // ร่ายคู่: every sixth spell casts itself twice — two mana pearls, a violet rune spins under him, ×2
  tl(80, 'a1', '_st', 'mana', [
    fx(-0.2, 'flat', { n: 'bas:ringV', at: 'feet', w: 100, life: 0.9, spin: 1.6, s0: 0.5, a: 0.9 }),
    MANA(0, 't1.chest'), MANA(0.12, 't1.head', { arc: 30 }),
    fx(0.24, 'burst', { tid: 0, pal: 'mana', R: 30, n: 8, rep: [2, 0.12], hit: HIT({ r: 1 }) }),
    ['text', 0.1, { at: 'top', txt: '×2', size: 130, pal: 'mana' }]], { proc: 1 });

  // ลูกศรมานา: three mana pearls curve out and home in on the target
  tl(81, 'a1', '_st', 'mana', [
    fx(-0.2, 'gather', { at: 'tip', pal: 'mana', life: 0.2, n: 12, rad: 36, img: 'core', R1: 9 }),
    MANA(0, 't1.chest', { arc: 50, rep: [3, 0.06], each: k => ({ arc: [50, -30, 80][k] }) }),
    fx(0.24, 'burst', { tid: 0, pal: 'mana', R: 28, n: 8, rep: [3, 0.06], hit: HIT({ r: 1 }) })]);

  // ระเบิดหิมะ: a ball of snow bursts in the middle of them — ice crystals, shards, a cloud of snow; they slow down
  tl(82, 'a2', '_st', 'snow', [
    ICEBOLT(0, 't2.chest', { R: 10, arc: 40 }),
    fx(0.22, 'peng.crystals', { at: 't2.feet', cnt: 5, R: 46, w: 36, life: 0.8 }),
    fx(0.22, 'burst', { at: 'tAll', pal: 'ice', R: 34, n: 8, hit: { st: ['slow', 2], tint: 'ice' } }),
    fx(0.22, 'ring', { at: 't2.feet', pal: 'ice', r0: 16, r1: 140, w: 7, life: 0.45, segs: 5 })]);

  // ชาร์จมานา: he stands and draws in mana — violet light spirals into him, a rune turns under him, a ribbon rises
  tl(83, 'idle', '_st', 'mana', [
    fx(-0.2, 'flat', { n: 'bas:ringV', at: 'feet', w: 130, life: 1.6, spin: 1, s0: 0.5, a: 0.9 }),
    fx(-0.2, 'gather', { at: 'chest', pal: 'mana', life: 1.4, n: 26, rad: 70, img: 'core', R1: 14 }),
    fx(0, 'helix', { pal: 'mana', life: 1.4, R: 32, Ht: 100 }),
    fx(0.2, 'ring', { pal: 'mana', r0: 120, r1: 14, w: 5, life: 0.6, segs: 5, rep: [2, 0.6] }),
    ['text', 1.2, { at: 'head', txt: 'MP +30%', size: 120, pal: 'mana' }]]);

  // ฝนดาวตก: six golden stars fall out of the night onto the area
  tl(84, 'a3', '_st', 'star', [
    fx(-0.3, 'gather', { at: 'tip', pal: 'star', life: 0.3, n: 16, rad: 48 }),
    STARFALL(0, 't1.feet', { sx: 1.6 }), STARFALL(0.3, 't2.feet', { sx: 3.2 }), STARFALL(0.6, 't3.feet', { sx: 4.6 }),
    STARFALL(0.9, 't2.feet', { sx: 2.6 }), STARFALL(1.2, 't1.feet', { sx: 2 }), STARFALL(1.5, 't3.feet', { sx: 4 }),
    fx(0.3, 'burst', { at: 'tNear', r: 5, pal: 'star', R: 30, n: 8, rep: [6, 0.3], hit: {} }),
    fx(0.3, 'ring', { at: 't2.feet', pal: 'star', r0: 10, r1: 90, w: 5, life: 0.35, segs: 4, rep: [6, 0.3], each: k => ({ at: ['t1', 't2', 't3', 't2', 't1', 't3'][k] + '.feet' }) })]);

  // วาร์ปดาว: his dodge becomes a warp — he bursts into stars and reappears further on in a shower of sparkles
  tl(85, 'idle', '_st', 'star', [
    fx(-0.15, 'flare', { at: 'chest', pal: 'star', size: 70, life: 0.25 }),
    fx(-0.15, 'glints', { at: 'chest', pal: 'star', n: 10, r: 40, life: 0.6 }),
    ['dash', -0.14, { dx: -2.4, dur: 0.06, hold: 0.3, back: 0.3, lines: false }],
    ['ghost', -0.14, { from: [0, 0], to: [-560, 0], n: 3, life: 0.4 }],
    fx(-0.06, 'flare', { at: 'front:-2.4,1.2', pal: 'star', size: 70, life: 0.25 }),
    fx(-0.05, 'glints', { at: 'front:-2.4,1.4', pal: 'star', n: 10, r: 40, life: 0.6 })], { proc: 1 });

  // เผามานา: struck enemies are marked — a violet eye burns over them; they take more magic damage
  tl(86, 'a1', '_st', 'mana', [
    MANA(0, 't1.chest'),
    fx(0.24, 'burst', { tid: 0, pal: 'mana', R: 30, n: 8, hit: HIT({ r: 1, st: ['weak', 4] }) }),
    fx(0.26, 'art', { n: 'bas:eye', at: 't1.top', w: 34, life: 1.4, pop: 0.14, s0: 0.3, fo: 0.4, follow: 't1' }),
    ['text', 0.3, { at: 't1.head', txt: '+12%', size: 120, pal: 'mana' }]], { proc: 1 });

  // ส่งมานา: teal lights stream from him to the team, a ring of mana turns under him
  tl(87, 'idle', '_st', 'teal', [
    fx(0, 'flat', { n: 'bas:ringT', at: 'feet', w: 110, life: 1.5, spin: 0.9, s0: 0.5, a: 0.9 }),
    fx(0.05, 'orbshot', { from: 'chest', to: 'ally.chest', dur: 0.4, R: 6, pal: 'teal', arc: 40, rep: [3, 0.15] }),
    fx(0.05, 'aura', { pal: 'teal', life: 1.5, w: 110, Ht: 90, helix: false })], { proc: 1 });

  // หลุมดำ (ult): a black hole opens over them — a violet whirl turns below, everything is pulled in for 4 s, then it bursts
  tl(88, 'a3', '_st', 'shadow', [
    fx(-0.3, 'gather', { at: 'tip', pal: 'shadow', life: 0.3, n: 18, rad: 54, img: 'core' }),
    fx(0, 'flat', { n: 'peng:voidwhirl', at: 't2.feet', w: 260, life: 3.2, spin: -2.2, s0: 0.3, a: 0.95 }),
    fx(0, 'art', { n: 'jag:eclipse', at: 't2.chest', dz: 20, w: 80, life: 3.2, pop: 0.3, s0: 0.2, fo: 0.2, spin: -1.2 }),
    fx(0.1, 'whirl', { at: 't2.feet', im: 'jag:chip0', n: 14, r0: 50, r1: 110, z0: 10, z1: 80, va: -6, out: -30, hold: 2.6, s: 0.9 }),
    ['hit', 0.3, { ids: [0, 1, 2], hit: { pull: 1130, dot: 1 }, rep: [4, 0.7] }],
    fx(3.1, 'flare', { at: 't2', pal: 'mana', size: 160, life: 0.4 }),
    fx(3.1, 'ring', { at: 't2.feet', pal: 'shadow', r0: 20, r1: 200, w: 9, life: 0.5, segs: 6 }),
    fx(3.1, 'burst', { at: 'tAll', pal: 'shadow', R: 50, n: 12, hit: { knock: 0.5 } }),
    ['shake', 3.1, { amp: 12, dur: 0.35 }]]);

  // ดาวยักษ์: the last star of the shower is a giant one — a huge star crashes down and leaves a crater
  tl(89, 'a3', '_st', 'star', [
    STARFALL(0, 't2.feet', { sx: 3, R: 22, w: 64, dur: 0.36, boom: 170, sparks: 14 }),
    fx(0.36, 'crater', { at: 't2.feet', scale: 0.8, cold: 1 }),
    fx(0.36, 'ring', { at: 't2.feet', pal: 'star', r0: 20, r1: 200, w: 9, life: 0.5, segs: 6 }),
    fx(0.36, 'burst', { at: 'tAll', pal: 'star', R: 50, n: 12, hit: { knock: 0.4 } }),
    ['shake', 0.36, { amp: 12, dur: 0.35 }]], { proc: 1 });

  // ลูกศรห้าดวง: five mana pearls fan out and home in on the enemies
  tl(91, 'a1', '_st', 'mana', [
    fx(-0.2, 'gather', { at: 'tip', pal: 'mana', life: 0.2, n: 14, rad: 40, img: 'core', R1: 10 }),
    MANA(0, 't1.chest', { sparks: 5, rep: [5, 0.04], each: k => ({ to: ['t1.chest', 't2.chest', 't3.chest', 't1.head', 't2.head'][k], arc: [60, -40, 90, 20, -60][k] }) }),
    ['hit', 0.26, { ids: [0, 1, 2], rep: [2, 0.08] }],
    ['text', 0.05, { at: 'top', txt: '×5', size: 130, pal: 'mana' }]], { proc: 1 });

  // พายุหิมะ: a blizzard funnel whirls over the enemies for 4 s — snow, wind, frost, then they freeze solid
  tl(92, 'a3', '_st', 'ice', [
    fx(-0.25, 'gather', { at: 'tip', pal: 'ice', life: 0.25, n: 16, rad: 46 }),
    fx(0, 'storm', { at: 't2.feet', R: 70, Ht: 90, life: 3.2 }),
    ['hit', 0.3, { ids: [0, 1, 2], hit: { st: ['slow', 3], dot: 1, tint: 'ice' }, rep: [4, 0.7] }],
    ['hit', 2.4, { ids: [0, 1, 2], hit: { st: ['freeze', 1], nonum: 1 } }]]);

  // โล่น้ำแข็ง: ice crystals grow round him into a frozen shield; the rune shield glows blue
  tl(93, 'hurt', '_st', 'ice', [
    fx(0, 'peng.crystals', { at: 'feet', cnt: 5, R: 30, w: 30, life: 1.2, shards: false }),
    fx(0.05, 'art', { n: 'wolf:shieldR', at: 'top', dz: 4, w: 28, life: 1.3, pop: 0.16, s0: 0.3, fo: 0.4 }),
    fx(0.1, 'glints', { at: 'chest', pal: 'ice', n: 8, r: 40, life: 0.9 })], { proc: 1 });

  // ตุ๊กตาหิมะ: a snowman pops up out of a burst of snow to draw the enemies; when it breaks it explodes into ice
  tl(94, 'a1', '_st', 'snow', [
    fx(-0.1, 'smoke', { at: 'front:1.5,0', n: 5, tint: '#ffffff|#8cc0e8', size: 60, spd: 40, life: 0.6 }),
    ['summon', 0, { at: 'front:1.5', kind: 'snowman', size: 300, life: 1.4, ring: false }],
    ['status', 0.2, { at: 'tAll', kind: 'taunt', life: 1.2 }],
    fx(1.3, 'peng.crystals', { at: 'front:1.5,0', cnt: 6, R: 40, w: 34, life: 0.8 }),
    fx(1.3, 'burst', { at: 'tNear', r: 2.6, pal: 'ice', R: 40, n: 10, hit: { tint: 'ice' } })], { proc: 1 });

  // ก้อนน้ำแข็ง: near death he seals himself in a block of ice — untouchable, healing inside
  tl(95, 'hurt', '_st', 'ice', [
    fx(0, 'art', { n: 'axo:cocoon', at: 'chest', w: 70, life: 2, pop: 0.2, s0: 0.4, fo: 0.4, a: 0.85 }),
    fx(0, 'peng.crystals', { at: 'feet', cnt: 6, R: 26, w: 30, life: 2, shards: false }),
    fx(0.2, 'plus', { n: 3 }),
    ['heal', 0.6, { at: 'feet', amount: 200 }],
    fx(1.9, 'shards', { at: 'chest', n: 10 })], { proc: 1 });

  // ระเบิดเยือกแข็ง (ult): a burst of cold all round him — a ring of ice crystals, everyone frozen, then the ground stays frozen for 5 s
  tl(96, 'a3', '_st', 'ice', [
    fx(-0.3, 'gather', { at: 'chest', pal: 'ice', life: 0.3, n: 22, rad: 60, R1: 14 }),
    fx(0, 'flare', { at: 'chest', pal: 'ice', size: 130, life: 0.35 }),
    fx(0, 'peng.crystals', { at: 'front:1.6,0', cnt: 8, R: 90, w: 46, life: 1.1, gap: 0.02 }),
    fx(0, 'ring', { pal: 'ice', r0: 20, r1: 240, w: 9, life: 0.55, segs: 6 }),
    fx(0.02, 'burst', { at: 'tAll', pal: 'ice', R: 46, n: 11, hit: { st: ['freeze', 2], tint: 'ice' } }),
    fx(0.4, 'peng.frostfloor', { at: 'front:2.4,0', R: 140, life: 3.4 }),
    ['hit', 1, { ids: [0, 1, 2], hit: { dot: 1, tint: 'ice' }, rep: [3, 0.8] }],
    ['shake', 0, { amp: 10, dur: 0.35 }]]);

  // หนาวกัดกร่อน: each ice bolt eats at their resistance — a shard of ice sticks in them, -3% piles up
  tl(99, 'a1', '_st', 'ice', [
    ICEBOLT(0, 't1.chest'),
    fx(0.22, 'burst', { tid: 0, pal: 'ice', R: 30, n: 8, hit: HIT({ r: 1, tint: 'ice' }) }),
    fx(0.22, 'shards', { at: 't1', n: 6 }),
    fx(0.24, 'crystal', { at: 't1.feet', w: 30, v: 1, life: 0.9 }),
    ['text', 0.3, { at: 't1.head', txt: '-3%', size: 120, pal: 'ice' }]], { proc: 1 });

  // สายฟ้ามานา: lightning leaps from the staff through four enemies one after another
  tl(226, 'a1', '_st', 'mana', [
    fx(-0.15, 'gather', { at: 'tip', pal: 'bolt', life: 0.15, n: 10, rad: 34 }),
    fx(0, 'peng.chain', { pts: ['tip', 't1.chest', 't2.chest', 't3.chest', 't2.head'], gap: 0.07, life: 0.3, w: 6 }),
    fx(0, 'burst', { tid: 0, pal: 'bolt', R: 28, n: 8, hit: { st: ['shock', 1] } }),
    fx(0.07, 'burst', { tid: 1, pal: 'bolt', R: 28, n: 8, hit: { st: ['shock', 1] } }),
    fx(0.14, 'burst', { tid: 2, pal: 'bolt', R: 28, n: 8, hit: { st: ['shock', 1] } })]);

  // วาร์ปเกล็ด: he warps away and leaves a cluster of ice crystals behind that blows up
  tl(227, 'idle', '_st', 'ice', [
    fx(-0.15, 'flare', { at: 'chest', pal: 'ice', size: 60, life: 0.25 }),
    fx(-0.14, 'peng.crystals', { at: 'feet', cnt: 4, R: 16, w: 34, life: 0.6, shards: false }),
    ['dash', -0.12, { dx: 2.6, dur: 0.06, hold: 0.5, back: 0.3, lines: false }],
    ['ghost', -0.12, { from: [0, 0], to: [620, 0], n: 3, life: 0.4 }],
    fx(0.45, 'shards', { at: 'front:-2.4,0.5', n: 12 }),
    fx(0.45, 'flare', { at: 'front:-2.4,0.8', pal: 'ice', size: 80, life: 0.3 }),
    fx(0.45, 'ring', { at: 'front:-2.4,0', pal: 'ice', r0: 10, r1: 110, w: 6, life: 0.4, segs: 4 })]);

  // ดาวหางพุ่ง: a comet streaks along the ground in a straight line through them all
  tl(228, 'a3', '_st', 'mana', [
    fx(-0.25, 'gather', { at: 'tip', pal: 'mana', life: 0.25, n: 16, rad: 44, img: 'core' }),
    fx(0, 'fly', { n: 'peng:comet', from: 'front:-0.5,2.4', to: 'front:10,1.2', dur: 0.34, w: 150, turn: 1, trail: 'star', pal: 'mana' }),
    fx(0.1, 'burst', { tid: 0, pal: 'mana', R: 38, n: 9, hit: {} }),
    fx(0.16, 'burst', { tid: 1, pal: 'mana', R: 38, n: 9, hit: {} }),
    fx(0.22, 'burst', { tid: 2, pal: 'mana', R: 38, n: 9, hit: {} }),
    fx(0.1, 'glints', { at: 't2', pal: 'mana', n: 10, r: 80, life: 0.7 })]);

  // วังวนมานา: a violet whirl turns under them and drags them into the middle for 3 s
  tl(229, 'a2', '_st', 'mana', [
    fx(0, 'flat', { n: 'peng:voidwhirl', at: 't2.feet', w: 200, life: 2.6, spin: -2.6, s0: 0.3, a: 0.9 }),
    fx(0.1, 'whirl', { at: 't2.feet', im: 'jag:chip1', n: 10, r0: 40, r1: 90, z0: 4, z1: 50, va: -7, out: -25, hold: 2, s: 0.8 }),
    ['hit', 0.3, { ids: [0, 1, 2], hit: { pull: 1130, dot: 1 }, rep: [3, 0.8] }]]);

  // ลมหนาวพัด: a freezing wind blows out in front of him — snow and frost blades stream through them and push them back
  tl(230, 'a2', '_st', 'snow', [
    fx(0, 'fly', { n: 'dra:windS', from: 'front:0.8,1.6', to: 'front:7,1.6', dur: 0.32, w: 110, turn: 0, trail: 'star', pal: 'ice' }),
    fx(0.04, 'fly', { n: 'dra:windT', from: 'front:0.6,0.9', to: 'front:6.6,0.9', dur: 0.34, w: 90, turn: 0 }),
    fx(0, 'smoke', { at: 'front:1.6,1', n: 6, tint: '#ffffff|#8cc0e8', size: 60, spd: 220, life: 0.8 }),
    fx(0.1, 'burst', { at: 'tAll', pal: 'ice', R: 32, n: 8, hit: { st: ['slow', 2], knock: 0.5, tint: 'ice' } })]);

  // ลมหมุนหิมะ: a whirlwind of snow walks slowly through them for 5 s, catching them inside
  tl(231, 'a1', '_st', 'snow', [
    fx(0, 'storm', { at: 'front:1.4,0', R: 34, Ht: 80, life: 3.4, move: 26 }),
    ['hit', 0.6, { ids: [0, 1, 2], hit: { lift: 0.3, dot: 1, tint: 'ice' }, rep: [4, 0.7] }]]);

  // ======================= TL STYLE: กิ้งก่า (bow hunter) — arrows that turn along their flight, leaves of stealth, venom drops and clouds, bear traps, the thunder dragon arrow =======================
  const ARROW = (t, to, o) => fx(t, 'fly', Object.assign({ n: 'x:arrow', from: 'hand_b', to, dur: 0.16, w: 56, turn: 1, rot: 0, trail: 'core', pal: 'steel', hold: 0.03, fo: 0.05 }, o || {}));
  const VENOM = (t, at, n) => fx(t, 'debris', { at, ns: ['jag:vdrop'], cnt: n || 5, w: 10, spd: 70, up: 90, grav: 420, life: 0.8 });
  const CLOUD = (t, at, o) => fx(t, 'smoke', Object.assign({ at, n: 5, tint: '#a8e83a|#3a1458', size: 56, spd: 30, life: 1.1, rise: 14 }, o || {}));

  // พรางกาย: he stands still, leaves swirl round him and he fades into them; only his eyes glow; the first shot out of hiding is a golden crit
  tl(40, 'a1', '_bow', 'leaf', [
    fx(-1.3, 'whirl', { at: 'feet', im: 'jag:leaf0', n: 12, r0: 20, r1: 44, z0: 6, z1: 70, va: 6, hold: 0.9, s: 1.1 }),
    ['fade', -1.25, { to: 0.22, dur: 0.25, hold: 0.8, back: 0.15 }],
    fx(-1.0, 'art', { n: 'jag:eyesG', at: 'head', w: 40, life: 0.9, fi: 0.15, fo: 0.15, a: 0.95 }),
    ARROW(-0.16, 't1.chest', { n: 'liz:arrowG', w: 52, pal: 'gold' }),
    fx(0, 'burst', { tid: 0, pal: 'gold', R: 46, n: 11, hit: HIT({ r: 1, crit: 1 }) }),
    ['text', 0.05, { at: 't1.head', txt: '+50%', size: 120, pal: 'gold' }]], { proc: 1, pre: 1.0 });

  // ยิงไว: a quick arrow
  tl(41, 'a2', '_bow', 'steel', [
    fx(-0.04, 'flare', { at: 'hand_b', pal: 'steel', size: 30, life: 0.15 }),
    ARROW(-0.14, 't1.chest', { dur: 0.14 }),
    fx(0, 'burst', { tid: 0, pal: 'steel', R: 30, n: 8, hit: HIT({ r: 1 }) }),
    fx(0, 'line', { tid: 0, pal: 'steel', len: 46, ang: 0.1, w: 3 })]);

  // ศรไกล: he draws for a full second — leaves and light gather at the arrow — then it pierces the whole line
  tl(42, 'a3', '_bow', 'leaf', [
    fx(-1.0, 'gather', { at: 'hand_b', pal: 'leaf', life: 0.95, n: 18, rad: 50, R1: 10 }),
    fx(-0.9, 'whirl', { at: 'hand_b', im: 'jag:leaf1', n: 8, r0: 20, r1: 34, z0: 0, z1: 10, va: 8, hold: 0.8, s: 0.8 }),
    fx(0, 'fly', { n: 'x:arrow', from: 'hand_b', to: 'front:10,1.5', dur: 0.3, w: 56, turn: 1, rot: 0, trail: 'star', pal: 'leaf' }),
    fx(0.06, 'burst', { tid: 0, pal: 'leaf', R: 36, n: 9, hit: {} }),
    fx(0.12, 'burst', { tid: 1, pal: 'leaf', R: 36, n: 9, hit: {} }),
    fx(0.18, 'burst', { tid: 2, pal: 'leaf', R: 36, n: 9, hit: {} }),
    fx(0.06, 'debris', { at: 't2', ns: ['jag:leaf0', 'jag:leaf1', 'jag:leaf2'], cnt: 8, w: 12, spd: 120, up: 60, grav: 100, drag: 2.2, term: 24, life: 1.1 })], { pre: 1.0 });

  // ตวัดลิ้น: his long pink tongue whips out, grabs the enemy and yanks it in — then he hops back
  tl(43, 'a1', 'throw', 'charm', [
    fx(-0.06, 'beam', { from: 'head', to: 't1.head', w: 9, grow: 0.06, hold: 0.08, fade: 0.14, pal: 'pink' }),
    fx(0, 'burst', { tid: 0, pal: 'pink', R: 26, n: 7, hit: { pull: 420 } }),
    ['dash', 0.3, { dx: -1.4, dy: 0.7, dur: 0.25, hold: 0.4, back: 0.3, lines: false }],
    fx(0.3, 'dust', { at: 'feet', n: 4, size: 36, spd: 60 })]);

  // ฝนศรพิษ: one arrow is shot into the sky — then poisoned arrows rain down on the area for 3 s, a venom cloud hangs over it
  tl(44, 'a3', '_bow', 'poison', [
    fx(-0.02, 'fly', { n: 'liz:arrowP', from: 'hand_b', to: 'sky:1.6,7', dur: 0.2, w: 44, turn: 1, rot: 0, trail: 'core', pal: 'poison' }),
    fx(0.25, 'weapons', { ns: ['liz:arrowP'], cnt: 14, dur: 2.2, w: 56, lead: 0.12, h: 240, stick: 0.6, pal: 'poison', spread: 90 }),
    CLOUD(0.4, 't2.feet', { n: 6, size: 70 }), CLOUD(1.4, 't2.feet', { n: 5, size: 66 }),
    ['hit', 0.4, { ids: [0, 1, 2], hit: { st: ['poison', 2], tint: 'poison', dmg: 70 }, rep: [6, 0.4] }]]);

  // พิษเข้มข้น: the poison runs thicker — venom drips off the enemy, green bubbles boil on it
  tl(45, 'a2', '_bow', 'poison', [
    ARROW(-0.15, 't1.chest', { n: 'liz:arrowP', pal: 'poison' }),
    fx(0, 'burst', { tid: 0, pal: 'poison', R: 32, n: 8, hit: HIT({ r: 1, st: ['poison', 3], tint: 'poison' }) }),
    VENOM(0.02, 't1', 7),
    fx(0.05, 'debris', { at: 't1', ns: ['axo:bubbleM'], cnt: 5, w: 11, spd: 20, up: 60, grav: -40, drag: 1.4, life: 1, spinK: 0.2 }),
    ['text', 0.1, { at: 't1.head', txt: '+30%', size: 120, pal: 'poison' }]], { proc: 1 });

  // หายตัวสนิท: he melts into the leaves in a blink and slips away unseen
  tl(46, 'walk', '_bow', 'leaf', [
    fx(-0.3, 'debris', { at: 'chest', ns: ['jag:leaf0', 'jag:leaf1', 'jag:leaf2'], cnt: 10, w: 13, spd: 100, up: 80, grav: 120, drag: 2, term: 24, life: 1.1 }),
    ['fade', -0.25, { to: 0.15, dur: 0.12, hold: 1.4, back: 0.2 }],
    ['dash', -0.1, { dx: 2, dur: 1.2, hold: 0.2, back: 0.3, lines: false, dust: false }],
    fx(0, 'art', { n: 'jag:eyesG', at: 'head', w: 36, life: 1.4, fi: 0.15, fo: 0.2, a: 0.9, follow: 'hero', oy: 0, z: 54 })], { proc: 1 });

  // กรงเข็ม: every fifth arrow pins — needles rain round the enemy's feet and hold it fast
  tl(47, 'a2', '_bow', 'leaf', [
    ARROW(-0.15, 't1.chest'),
    fx(0, 'burst', { tid: 0, pal: 'leaf', R: 30, n: 8, hit: HIT({ r: 1, st: ['bind', 1] }) }),
    fx(0.02, 'fall', { at: 't1.feet', ox: -14, n: 'sheep:needle', w: 30, lead: 0.1, h: 120, stick: 0.8, pal: 'leaf', dust: false, ring: 26, boom: 24 }),
    fx(0.06, 'fall', { at: 't1.feet', ox: 12, n: 'sheep:needle', w: 30, lead: 0.1, h: 120, stick: 0.8, pal: 'leaf', dust: false, ring: 26, boom: 24 }),
    fx(0.1, 'fall', { at: 't1.feet', ox: 0, n: 'sheep:needle', w: 30, lead: 0.1, h: 120, stick: 0.8, pal: 'leaf', dust: false, ring: 26, boom: 24 })], { proc: 1 });

  // กับดักสุดท้าย (ult): a great ring of bear-trap teeth snaps open under them, a poison swamp bubbles inside for 5 s, then it all blows up
  tl(48, 'a3', '_bow', 'poison', [
    fx(-0.2, 'flat', { n: 'jag:trap', at: 't2.feet', w: 230, life: 3.2, spin: 0.25, s0: 0.3, a: 0.95 }),
    fx(0.1, 'firefield', { at: 't2.feet', R: 100, life: 2.8, pal: 'poison', ns: ['axo:bubbleM', 'jag:vdrop'], every: 0.07, s: 0.7 }),
    CLOUD(0.3, 't2.feet', { n: 6, size: 80 }), CLOUD(1.3, 't2.feet', { n: 6, size: 80 }),
    ['hit', 0.3, { ids: [0, 1, 2], hit: { st: ['poison', 2], tint: 'poison', dot: 1 }, rep: [4, 0.6] }],
    fx(2.9, 'flare', { at: 't2', pal: 'poison', size: 160, life: 0.4 }),
    fx(2.9, 'crater', { at: 't2.feet', scale: 0.75, cold: 1 }),
    fx(2.9, 'burst', { at: 'tAll', pal: 'acid', R: 50, n: 12, hit: { knock: 0.4 } }),
    CLOUD(2.9, 't2.feet', { n: 8, size: 90, spd: 120 }),
    ['shake', 2.9, { amp: 12, dur: 0.35 }]]);

  // พรางทั้งทีม: leaves swirl round him and the ally — both vanish together
  tl(49, 'idle', '_bow', 'teal', [
    fx(0, 'whirl', { at: 'feet', im: 'jag:leaf0', n: 10, r0: 20, r1: 40, z0: 6, z1: 60, va: 6, hold: 0.8 }),
    ['summon', 0, { at: 'ally', kind: 'ally', size: 500, life: 1.6, ring: false }],
    fx(0.05, 'whirl', { at: 'ally', im: 'jag:leaf1', n: 10, r0: 20, r1: 40, z0: 6, z1: 60, va: 6, hold: 0.8 }),
    ['fade', 0.1, { to: 0.25, dur: 0.25, hold: 1.0, back: 0.2 }],
    fx(0.2, 'art', { n: 'jag:eyesT', at: 'head', w: 36, life: 1, fi: 0.15, fo: 0.2 })], { proc: 1 });

  // พิษกระเซ็น: a poisoned enemy falls and bursts — its venom splashes onto the enemies round it
  tl(50, 'a2', '_bow', 'poison', [
    fx(-0.2, 'debris', { at: 't1', ns: ['axo:bubbleM'], cnt: 4, w: 10, spd: 20, up: 50, grav: -40, life: 0.6 }),
    fx(0, 'flare', { at: 't1', pal: 'poison', size: 90, life: 0.3 }),
    fx(0, 'art', { n: 'wolf:skull', at: 't1.top', w: 26, life: 0.7, pop: 0.12, s0: 0.3, fo: 0.3, vz: 12 }),
    CLOUD(0, 't1.feet', { n: 6, size: 60, spd: 80 }),
    fx(0.04, 'orbshot', { from: 't1.chest', to: 't2.chest', dur: 0.25, R: 7, pal: 'poison', arc: 30 }),
    fx(0.06, 'orbshot', { from: 't1.chest', to: 't3.chest', dur: 0.3, R: 7, pal: 'poison', arc: 40 }),
    fx(0.3, 'burst', { tid: 1, pal: 'poison', R: 30, n: 8, hit: { st: ['poison', 2] } }), VENOM(0.3, 't2', 5),
    fx(0.36, 'burst', { tid: 2, pal: 'poison', R: 30, n: 8, hit: { st: ['poison', 2] } }), VENOM(0.36, 't3', 5)], { proc: 1 });

  // ลอกคราบ: caught, he sheds his skin — the bonds snap apart and a pale cast skin is left behind as he slips out
  tl(51, 'hurt', '_bow', 'leaf', [
    fx(-0.2, 'orbiters', { n: 'jag:link', cnt: 5, life: 0.25, R: 24, z: 40, w: 15, va: 0.6 }),
    fx(0.03, 'debris', { at: 'chest', ns: ['jag:link'], cnt: 6, w: 14, spd: 160, up: 140, grav: 520, life: 0.8 }),
    ['ghost', 0.05, { from: 'feet', to: 'feet', n: 1, life: 0.9 }],
    ['dash', 0.06, { dx: 1.2, dur: 0.15, hold: 0.4, back: 0.3, lines: false }],
    fx(0.06, 'flare', { at: 'chest', pal: 'leaf', size: 60, life: 0.25 }),
    fx(0.06, 'debris', { at: 'chest', ns: ['jag:leaf0', 'jag:leaf2'], cnt: 6, w: 12, spd: 110, up: 80, grav: 120, drag: 2, life: 0.9 })], { proc: 1 });

  // ศรสังหาร: he draws a golden killing arrow, the prey mark locks on, one shot — a huge golden crit
  tl(52, 'a3', '_bow', 'gold', [
    fx(-0.5, 'art', { n: 'jag:prey', at: 't1.chest', w: 46, life: 0.6, pop: 0.12, s0: 0.5, fo: 0.15, follow: 't1' }),
    fx(-0.5, 'gather', { at: 'hand_b', pal: 'gold', life: 0.45, n: 18, rad: 50, R1: 12 }),
    ARROW(-0.14, 't1.chest', { n: 'liz:arrowG', w: 70, dur: 0.14, pal: 'gold', trail: 'star' }),
    fx(0, 'burst', { tid: 0, pal: 'gold', R: 60, n: 12, hit: HIT({ r: 1, crit: 1, knock: 0.5 }) }),
    fx(0, 'flare', { at: 't1', pal: 'gold', size: 110, life: 0.3 }),
    fx(0, 'line', { tid: 0, pal: 'gold', len: 100, ang: 0.05, w: 5 }),
    ['shake', 0, { amp: 9, dur: 0.22 }]]);

  // ก้าวหลบยิง: he leaps aside and fires two arrows in mid-air
  tl(54, 'a2', '_bow', 'wind', [
    ['dash', -0.3, { dx: -1.4, dur: 0.12, hold: 0.25, back: 0.3, dy: 0.2 }],
    ['ghost', -0.3, { from: [0, 0], to: [-336, 0], n: 3, life: 0.35 }],
    fx(-0.3, 'dust', { at: 'feet', n: 4, size: 36, spd: 60 }),
    ARROW(-0.15, 't1.chest', { pal: 'wind' }), ARROW(-0.07, 't1.head', { pal: 'wind' }),
    fx(0, 'burst', { tid: 0, pal: 'wind', R: 30, n: 8, rep: [2, 0.08], hit: HIT({ r: 1 }) })], { proc: 1 });

  // เผาเลือด: a crit tears the enemy open — a splash of blood, drops keep falling for 4 s
  tl(55, 'a2', '_bow', 'blood', [
    ARROW(-0.15, 't1.chest', { pal: 'blood' }),
    fx(0, 'burst', { tid: 0, pal: 'blood', R: 40, n: 10, hit: HIT({ r: 1, crit: 1, st: ['bleed', 4] }) }),
    fx(0.01, 'art', { n: 'jag:splash', at: 't1', w: 46, life: 0.5, pop: 0.08, s0: 0.5, fo: 0.3 }),
    fx(0.02, 'drops', { tid: 0, n: 4 }),
    fx(0.6, 'drops', { tid: 0, n: 2, rep: [3, 0.7] })], { proc: 1 });

  // ศรมังกรอัสนี (ult): lightning gathers on the bow, a thunder dragon flies from the arrow through the whole line, then lightning strikes each one three times
  tl(56, 'a3', '_bow', 'bolt', [
    fx(-0.5, 'gather', { at: 'hand_b', pal: 'bolt', life: 0.5, n: 20, rad: 56, R1: 13 }),
    fx(-0.4, 'sparks', { at: 'hand_b', pal: 'bolt', n: 8, spd: 120, up: 60 }),
    fx(0, 'fly', { n: 'dra:dhead', from: 'hand_b', to: 'front:10,1.6', dur: 0.36, w: 110, turn: 1, rot: 0, trail: 'star', pal: 'bolt' }),
    fx(0.08, 'burst', { tid: 0, pal: 'bolt', R: 40, n: 10, hit: {} }),
    fx(0.14, 'burst', { tid: 1, pal: 'bolt', R: 40, n: 10, hit: {} }),
    fx(0.2, 'burst', { tid: 2, pal: 'bolt', R: 40, n: 10, hit: {} }),
    fx(0.5, 'strike', { at: 't1.feet', h: 160, w: 8, tid: 0, lite: 1, hit: { st: ['shock', 1] } }),
    fx(0.62, 'strike', { at: 't2.feet', h: 160, w: 8, tid: 1, lite: 1, hit: { st: ['shock', 1] } }),
    fx(0.74, 'strike', { at: 't3.feet', h: 160, w: 8, tid: 2, lite: 1, hit: { st: ['shock', 1] } }),
    ['hit', 1.0, { ids: [0, 1, 2], hit: { st: ['shock', 1] }, rep: [2, 0.35] }],
    ['shake', 0.5, { amp: 9, dur: 0.6 }]]);

  // ตราล่า: the chosen prey is marked — claws of a hunting mark close round it, a red ring under it
  tl(57, 'a1', '_bow', 'rage', [
    ARROW(-0.15, 't1.chest', { pal: 'rage' }),
    fx(0, 'burst', { tid: 0, pal: 'rage', R: 30, n: 8, hit: HIT({ r: 1, st: ['prey', 4] }) }),
    fx(0.02, 'art', { n: 'jag:prey', at: 't1.top', w: 34, life: 1.6, pop: 0.12, s0: 0.4, fo: 0.4, follow: 't1' }),
    fx(0.02, 'flat', { n: 'bas:ringR', at: 't1.feet', w: 70, life: 1.6, spin: 1.2, s0: 0.5, a: 0.85 })], { proc: 1 });

  // ศรซ้อน: one more arrow on every skill — two arrows leave the bow together
  tl(59, 'a2', '_bow', 'leaf', [
    ARROW(-0.15, 't1.chest', { pal: 'leaf' }), ARROW(-0.15, 't1.head', { pal: 'leaf' }),
    fx(0, 'burst', { tid: 0, pal: 'leaf', R: 30, n: 8, hit: HIT({ r: 1 }) }),
    fx(0, 'debris', { at: 't1', ns: ['jag:leaf0', 'jag:leaf1'], cnt: 5, w: 11, spd: 100, up: 60, grav: 100, drag: 2.2, life: 0.9 }),
    ['text', 0.02, { at: 'hand_b', txt: '+1', size: 120 }]], { proc: 1 });

  // ยิงพัดสามทาง: three arrows fan out, one at each enemy
  tl(214, 'a2', '_bow', 'leaf', [
    ARROW(-0.15, 't1.chest', { pal: 'leaf' }), ARROW(-0.15, 't2.chest', { pal: 'leaf', dur: 0.19 }), ARROW(-0.15, 't3.chest', { pal: 'leaf', dur: 0.22 }),
    fx(0, 'burst', { tid: 0, pal: 'leaf', R: 30, n: 8, hit: {} }),
    fx(0.04, 'burst', { tid: 1, pal: 'leaf', R: 30, n: 8, hit: {} }),
    fx(0.07, 'burst', { tid: 2, pal: 'leaf', R: 30, n: 8, hit: {} })]);

  // หนามตรึงพื้น: he throws a handful of caltrops — thorns scatter over a 3 m circle; whoever steps there slows and is poisoned
  tl(215, 'a1', 'throw', 'leaf', [
    fx(0, 'debris', { at: 'front:0.8,1.6', ns: ['jag:spike', 'croc:ob1', 'croc:ob2'], cnt: 12, w: 11, spd: 260, up: 160, grav: 520, life: 2.2, dir: 0, spread: 0.5 }),
    fx(0.4, 'flat', { n: 'jag:sigilV', at: 't2.feet', w: 120, life: 1.8, spin: 0.6, s0: 0.5, a: 0.75 }),
    CLOUD(0.5, 't2.feet', { n: 4, size: 50 }),
    fx(0.5, 'burst', { at: 'tAll', pal: 'poison', R: 26, n: 7, hit: { st: ['slow', 2], tint: 'poison' } })]);

  // ศรพิษช็อก: an acid arrow bursts in a cloud of venom; enemies soaked with poison reel, dazed
  tl(216, 'a3', '_bow', 'acid', [
    ARROW(-0.15, 't1.chest', { n: 'liz:arrowA', pal: 'acid' }),
    fx(0, 'flare', { at: 't1', pal: 'acid', size: 90, life: 0.3 }),
    CLOUD(0, 't1.feet', { n: 7, size: 70, spd: 90 }),
    VENOM(0.02, 't1', 8),
    fx(0.02, 'burst', { at: 'tNear', r: 2.4, pal: 'acid', R: 40, n: 10, hit: { st: ['stun', 1], tint: 'poison' } })]);

  // กับดักกรงหนาม: three bear traps are set on the ground; one snaps on an enemy and a cage of spikes bursts up round it
  tl(217, 'a1', 'throw', 'leaf', [
    fx(0, 'flat', { n: 'jag:trap', at: 'front:2.2,0', w: 50, life: 1.6, spin: 0, s0: 0.4, a: 1 }),
    fx(0.05, 'flat', { n: 'jag:trap', at: 't3.feet', w: 50, life: 1.6, spin: 0, s0: 0.4, a: 1 }),
    fx(0.1, 'flat', { n: 'jag:trap', at: 't1.feet', w: 50, life: 0.6, spin: 0, s0: 0.4, a: 1 }),
    fx(0.6, 'rise', { at: 't1.feet', ox: -14, n: 'jag:spike', w: 12, up: 0.08, hold: 1.2, rot: -0.3, stones: 1 }),
    fx(0.62, 'rise', { at: 't1.feet', ox: 14, n: 'jag:spike', w: 12, up: 0.08, hold: 1.2, rot: 0.3, stones: 1 }),
    fx(0.64, 'rise', { at: 't1.feet', ox: -4, n: 'jag:spike', w: 14, up: 0.08, hold: 1.2, stones: 1 }),
    fx(0.66, 'rise', { at: 't1.feet', ox: 6, n: 'jag:spike', w: 12, up: 0.08, hold: 1.2, rot: 0.15, stones: 1 }),
    fx(0.6, 'burst', { tid: 0, pal: 'leaf', R: 30, n: 8, hit: { st: ['cage', 2] } })]);

  // ตราล่าเหยื่อ: the prey is marked for the whole team — a big hunting mark, a red eye, red ring under it
  tl(218, 'a1', '_bow', 'rage', [
    ARROW(-0.15, 't1.chest', { pal: 'rage' }),
    fx(0, 'burst', { tid: 0, pal: 'rage', R: 30, n: 8, hit: HIT({ r: 1, st: ['prey', 5] }) }),
    fx(0.02, 'art', { n: 'jag:prey', at: 't1.chest', w: 60, life: 1.8, pop: 0.14, s0: 0.5, fo: 0.4, follow: 't1', a: 0.9 }),
    fx(0.04, 'art', { n: 'jag:eyesR', at: 't1.top', w: 34, life: 1.6, pop: 0.12, s0: 0.4, fo: 0.4, follow: 't1' }),
    fx(0.02, 'flat', { n: 'bas:ringR', at: 't1.feet', w: 80, life: 1.8, spin: 1.2, s0: 0.5, a: 0.9 })]);

  // ศรกัดกร่อน: an acid arrow pierces and eats the armour — plates corrode and fall off, green drips
  tl(219, 'a3', '_bow', 'acid', [
    fx(0, 'fly', { n: 'liz:arrowA', from: 'hand_b', to: 'front:10,1.5', dur: 0.3, w: 52, turn: 1, rot: 0, trail: 'core', pal: 'acid' }),
    fx(0.06, 'burst', { tid: 0, pal: 'acid', R: 34, n: 9, hit: { st: ['crack', 4] } }),
    fx(0.12, 'burst', { tid: 1, pal: 'acid', R: 34, n: 9, hit: { st: ['crack', 4] } }),
    fx(0.18, 'burst', { tid: 2, pal: 'acid', R: 34, n: 9, hit: { st: ['crack', 4] } }),
    fx(0.08, 'debris', { at: 't1', ns: ['jag:plate0', 'jag:plate1'], cnt: 4, w: 14, spd: 80, up: 120, grav: 520, life: 1 }),
    VENOM(0.08, 't1', 5),
    ['text', 0.12, { at: 't1.head', txt: '-3%', size: 120, pal: 'acid' }]]);

  // ======================= TL STYLE: แมว (lucky gambler A + shadow assassin B, twin daggers) — pink dagger arcs, thrown knives, fate cards that flip over, dice, the fortune wheel, shadow cuts =======================
  const CUT = (h, shape, o) => fx(-(o && o.lead || 0.04), 'arc', Object.assign({ h, shape, R: 66, W: 15, dx: 24, lead: 0.04, sweep: 0.08, fade: 0.14, pal: 'charm' }, o || {}));
  const KNIFE = (t, to, o) => fx(t, 'fly', Object.assign({ n: 'kitty:knife', from: 'hand', to, dur: 0.14, w: 44, turn: 1, rot: 0, trail: 'core', pal: 'steel', hold: 0.03, fo: 0.05 }, o || {}));
  const CARD = (t, to, o) => fx(t, 'fly', Object.assign({ n: 'kitty:cardB', from: 'hand', to, dur: 0.2, w: 24, spin: 18, trail: 'star', pal: 'gold', hold: 0.02, fo: 0.04 }, o || {}));
  const REVEAL = (t, at, face, o) => fx(t, 'kitty.reveal', Object.assign({ at, face: 'kitty:card' + face, w: 34 }, o || {}));
  const COINS = (t, at, n) => fx(t, 'debris', { at, ns: ['x:coin'], cnt: n || 6, w: 14, spd: 130, up: 220, grav: 600, life: 1, spinK: 1.4 });
  const PAWS = (t, at, o) => fx(t, 'art', Object.assign({ n: 'cat:paw', at, w: 22, life: 0.8, flat: 1, fi: 0.04, fo: 0.4, a: 0.85, rot: 0.3 }, o || {}));

  // ฝีเท้าแมว: a perfect dodge — he slips back on soft paws (paw prints, afterimages), his dagger glints, and the next blow is a golden crit
  tl(160, 'a1', '_dg', 'charm', [
    ['dash', -0.5, { dx: -0.8, dur: 0.1, hold: 0.14, back: 0.2, lines: false }],
    ['ghost', -0.5, { from: [0, 0], to: [-190, 0], n: 2, life: 0.4 }],
    PAWS(-0.48, 'feet', { ox: 4 }), PAWS(-0.4, 'front:-0.7,0', { rot: -0.3 }),
    fx(-0.25, 'glint', { at: 'hand', pal: 'gold', s: 20 }),
    CUT(1, 'rise', { pal: 'gold', R: 74, W: 18 }),
    fx(0, 'burst', { tid: 0, pal: 'gold', R: 44, n: 11, hit: HIT({ r: 1, crit: 1 }) }),
    ['text', 0.05, { at: 't1.head', txt: 'CRIT!', size: 130, pal: 'gold' }]], { proc: 1 });

  // ฟันคู่: two quick dagger cuts in one swing — up, then down — two pink arcs, two hits
  tl(161, 'a1', '_dg', 'charm', [
    CUT(1, 'rise'),
    fx(0.08, 'arc', { shape: 'fall', R: 62, W: 14, dx: 26, lead: 0.04, sweep: 0.07, fade: 0.12, pal: 'charm' }),
    fx(0, 'burst', { tid: 0, pal: 'charm', R: 30, n: 8, hit: HIT({ r: 1 }) }),
    fx(0.12, 'burst', { tid: 0, pal: 'charm', R: 30, n: 8, hit: HIT({ r: 1 }) }),
    fx(0.12, 'line', { tid: 0, pal: 'charm', len: 50, ang: 0.6, w: 3 })]);

  // ตีลังกาถอย: a backflip away (afterimages, dust), and three knives fly from his hand in mid-air, one at each enemy
  tl(162, 'a3', '_dg', 'steel', [
    ['dash', -0.3, { dx: -1.6, dur: 0.18, hold: 0.25, back: 0.3, lines: false }],
    ['ghost', -0.3, { from: [0, 0], to: [-384, 0], n: 3, life: 0.4 }],
    fx(-0.3, 'dust', { at: 'feet', n: 4, size: 36, spd: 60 }),
    KNIFE(-0.14, 't1.chest'), KNIFE(-0.1, 't2.chest', { dur: 0.18 }), KNIFE(-0.06, 't3.chest', { dur: 0.22 }),
    fx(0, 'burst', { tid: 0, pal: 'steel', R: 30, n: 8, hit: {} }),
    fx(0.08, 'burst', { tid: 1, pal: 'steel', R: 30, n: 8, hit: {} }),
    fx(0.16, 'burst', { tid: 2, pal: 'steel', R: 30, n: 8, hit: {} })]);

  // สมาธิแมว: a golden cat's eye opens over him, glints sparkle round him, a pink-gold aura — crit and speed up
  tl(163, 'idle', '_dg', 'charm', [
    fx(-0.1, 'art', { n: 'cat:eye', at: 'top', dz: 6, w: 44, life: 1.4, pop: 0.18, s0: 0.3, fo: 0.4 }),
    fx(0, 'flat', { n: 'bas:ringG', at: 'feet', w: 110, life: 1.4, spin: 1.2, s0: 0.5, a: 0.9 }),
    fx(0, 'glints', { at: 'chest', pal: 'gold', n: 8, r: 46, life: 1 }),
    fx(0.05, 'aura', { pal: 'charm', life: 1.4, w: 110, Ht: 90 }),
    ['text', 0.15, { at: 'head', txt: 'คริ +25%', size: 120, pal: 'gold' }]]);

  // ไพ่ชะตา: a fate card spins through the air into the enemy, then flips over above it to show its fortune (this time: double damage)
  tl(164, 'a2', '_dg', 'gold', [
    CARD(0, 't1.chest'),
    fx(0.2, 'burst', { tid: 0, pal: 'gold', R: 34, n: 9, hit: HIT({ r: 1 }) }),
    REVEAL(0.22, 't1.top', 'A', { dz: 6 }),
    fx(0.36, 'burst', { tid: 0, pal: 'rage', R: 44, n: 10, hit: HIT({ r: 1, crit: 1 }) }),
    ['text', 0.38, { at: 't1.head', txt: '×2', size: 150, pal: 'gold' }]]);

  // ลูกเต๋านำโชค: a lucky die is tossed, tumbles and bounces in front of him — five! — and luck glows round him
  tl(165, 'idle', '_dg', 'gold', [
    fx(0, 'kitty.die', { from: 'hand', to: 'front:1.4,0', dur: 0.42, w: 26, rest: 0.6 }),
    fx(0.5, 'flare', { at: 'front:1.4,0.3', pal: 'gold', size: 70, life: 0.3 }),
    fx(0.5, 'glints', { at: 'front:1.4,0.4', pal: 'gold', n: 6, r: 30, life: 0.7 }),
    fx(0.55, 'aura', { pal: 'gold', life: 1.2, w: 100, Ht: 80, helix: false }),
    ['text', 0.55, { at: 'head', txt: '5 แต้ม +20%', size: 120, pal: 'gold' }]], { proc: 1 });

  // ทบเดิมพัน: double or nothing — two cards fly, two fortunes flip up side by side
  tl(166, 'a2', '_dg', 'gold', [
    CARD(0, 't1.chest'), CARD(0.06, 't1.head', { dur: 0.18 }),
    fx(0.2, 'burst', { tid: 0, pal: 'gold', R: 34, n: 9, hit: HIT({ r: 1 }) }),
    REVEAL(0.24, 't1.top', 'H', { ox: -18, dz: 6 }), REVEAL(0.3, 't1.top', 'S', { ox: 18, dz: 6 }),
    fx(0.4, 'burst', { tid: 0, pal: 'gold', R: 30, n: 8, hit: HIT({ r: 1, st: ['stun', 1] }) }),
    ['text', 0.42, { at: 't1.head', txt: 'ทบ!', size: 140, pal: 'gold' }]], { proc: 1 });

  // เก้าชีวิต: at the edge of death nine blue soul flames circle him; one of them goes out and floats away, and he gets up again
  tl(167, 'hurt', '_dg', 'charm', [
    fx(0, 'orbiters', { n: 'cat:hitodama', cnt: 9, life: 1.2, R: 38, z: 46, w: 13, va: 3 }),
    fx(0.55, 'fly', { n: 'cat:hitodama', from: 'chest', to: 'sky:-0.4,4', dur: 0.6, w: 16, turn: 0, fo: 0.4, s0: 1, s1: 0.5 }),
    fx(0.6, 'pillar', { at: 'feet', R: 26, Ht: 260, life: 0.6, drop: 0.08, pal: 'charm' }),
    fx(0.65, 'plus', { n: 3 }),
    ['heal', 0.7, { at: 'feet', amount: 200 }],
    ['text', 0.7, { at: 'head', txt: 'รอด! 8 ชีวิต', size: 120, pal: 'charm' }]], { proc: 1 });

  // ไพ่ราชา (ult): five cards fly in a rapid fan, each flips over its enemy — three of a kind! — and a golden crown of the king card blazes over them
  tl(168, 'a3', '_dg', 'gold', [
    fx(-0.25, 'gather', { at: 'hand', pal: 'gold', life: 0.25, n: 18, rad: 50, R1: 12 }),
    CARD(0, 't1.chest', { rep: [5, 0.08], each: k => ({ to: ['t1.chest', 't2.chest', 't3.chest', 't2.head', 't1.head'][k], arc: [20, 40, 60, -20, -30][k], dur: 0.18 + k * 0.02 }) }),
    fx(0.18, 'burst', { at: 'tAll', pal: 'gold', R: 32, n: 8, rep: [3, 0.1], hit: {} }),
    REVEAL(0.45, 't1.top', 'A', { dz: 4, life: 1.1 }), REVEAL(0.55, 't2.top', 'A', { dz: 4, life: 1 }), REVEAL(0.65, 't3.top', 'A', { dz: 4, life: 0.9 }),
    fx(0.85, 'art', { n: 'lion:crownL', at: 't2.top', dz: 40, w: 60, life: 1, pop: 0.2, s0: 0.3, fo: 0.4 }),
    fx(0.85, 'pillar', { at: 't2.feet', R: 40, Ht: 300, life: 0.5, drop: 0.06, pal: 'gold' }),
    fx(0.85, 'ring', { at: 't2.feet', pal: 'gold', r0: 20, r1: 180, w: 8, life: 0.5, segs: 6 }),
    fx(0.9, 'burst', { at: 'tAll', pal: 'gold', R: 50, n: 12, hit: { crit: 1 } }),
    COINS(0.9, 't2', 10),
    ['text', 0.9, { at: 't2.top', txt: 'ราชา ×3!', size: 160, pal: 'gold' }],
    ['shake', 0.9, { amp: 10, dur: 0.3 }]]);

  // เลขเจ็ด: every seventh blow hits the jackpot — a golden cut, a big gold 7, coins burst out of the enemy
  tl(169, 'a1', '_dg', 'gold', [
    CUT(1, 'rise', { pal: 'gold', R: 74, W: 18 }),
    fx(0, 'burst', { tid: 0, pal: 'gold', R: 50, n: 12, hit: HIT({ r: 1, crit: 1 }) }),
    ['text', 0.02, { at: 't1.top', txt: '7', size: 230, pal: 'gold' }],
    COINS(0.02, 't1', 9),
    fx(0.04, 'glints', { at: 't1', pal: 'gold', n: 8, r: 50, life: 0.8 })], { proc: 1 });

  // แมวเลียนแบบ: a violet shadow of the cat repeats the skill a beat later — a second, ghostly cut
  tl(170, 'a1', '_dg', 'dream', [
    CUT(1, 'rise'),
    fx(0, 'burst', { tid: 0, pal: 'charm', R: 30, n: 8, hit: HIT({ r: 1 }) }),
    ['ghost', 0.1, { from: [0, 0], to: [60, 0], n: 1, life: 0.6 }],
    fx(0.22, 'arc', { shape: 'rise', R: 66, W: 15, dx: 34, lead: 0.04, sweep: 0.08, fade: 0.16, pal: 'dream' }),
    fx(0.26, 'burst', { tid: 0, pal: 'dream', R: 30, n: 8, hit: HIT({ r: 1 }) }),
    ['text', 0.28, { at: 't1.head', txt: 'เลียนแบบ!', size: 120, pal: 'dream' }]], { proc: 1 });

  // แจกโชค: lucky cards fly out to the team and flip over their heads — each one gets a random blessing
  tl(171, 'idle', '_dg', 'gold', [
    CARD(0, 'ally.top', { from: 'hand', dur: 0.3, arc: 40 }), CARD(0.05, 'top', { from: 'hand', dur: 0.25, arc: 30 }),
    REVEAL(0.32, 'ally.top', 'H', { dz: 8 }), REVEAL(0.3, 'top', 'A', { dz: 8 }),
    fx(0.35, 'aura', { pal: 'gold', life: 1.3, w: 110, Ht: 90, helix: false }),
    fx(0.35, 'glints', { at: 'ally.chest', pal: 'gold', n: 6, r: 40, life: 0.8 })], { proc: 1 });

  // ฉีกหัวใจ: he darts behind the enemy and drives the dagger in — a red thrust, the wound tears open, blood keeps dripping
  tl(172, 'a3', '_dg', 'blood', [
    ['dash', -0.14, { dx: 2.2, dur: 0.12, hold: 0.2, back: 0.3 }],
    ['ghost', -0.14, { from: [0, 0], to: [528, 0], n: 3, life: 0.35 }],
    fx(-0.13, 'streak', { from: 'feet', to: 't1.feet', z: 40, w: 10, life: 0.26, pal: 'blood' }),
    fx(-0.04, 'thrust', { pal: 'blood', len: 110, z: 44, grow: 0.04, hold: 0.06, fade: 0.12 }),
    fx(0, 'rip', { tid: 0 }),
    fx(0, 'burst', { tid: 0, pal: 'blood', R: 46, n: 11, hit: HIT({ r: 1, crit: 1, st: ['bleed', 4] }) }),
    fx(0.01, 'drops', { tid: 0, n: 5 }),
    fx(0.6, 'drops', { tid: 0, n: 2, rep: [3, 0.6] })]);

  // มีดซ่อน: two plain cuts, then a hidden blade comes out of the shadow — a dark thrust with a black flash
  tl(173, 'a1>a2>a3', '_dg', 'shadow', [
    CUT(1, 'rise'), fx(0, 'burst', { h: 1, tid: 0, pal: 'charm', R: 28, n: 7, hit: HIT({ r: 1 }) }),
    CUT(2, 'fall'), fx(0, 'burst', { h: 2, tid: 0, pal: 'charm', R: 28, n: 7, hit: HIT({ r: 1 }) }),
    fx(-0.05, 'smoke', { h: 3, at: 'hand', n: 4, tint: '#9a4ad8|#14061e', size: 40, spd: 30, life: 0.5 }),
    fx(-0.04, 'thrust', { h: 3, pal: 'shadow', len: 100, z: 44, grow: 0.04, hold: 0.06, fade: 0.12 }),
    fx(0, 'burst', { h: 3, tid: 0, pal: 'shadow', R: 44, n: 10, hit: HIT({ r: 1, crit: 1 }) }),
    ['text', 0.05, { h: 3, at: 't1.head', txt: '+60%', size: 130, pal: 'shadow' }]], { proc: 1 });

  // หลบหลีก: he sways out of the blow (afterimage), and answers with a mint counter cut
  tl(174, 'a2', '_dg', 'mint', [
    ['dash', -0.35, { dx: -0.7, dur: 0.1, hold: 0.12, back: 0.15, lines: false }],
    ['ghost', -0.35, { from: [0, 0], to: [-168, 0], n: 2, life: 0.35 }],
    ['text', -0.3, { at: 'head', txt: 'หลบ!', size: 120 }],
    CUT(1, 'up', { pal: 'mint', R: 72, W: 16 }),
    fx(0, 'burst', { tid: 0, pal: 'mint', R: 36, n: 9, hit: HIT({ r: 1 }) })], { proc: 1 });

  // แผลเปิด: an open wound — a red cut tears the bleeding enemy wider, a splash of blood
  tl(175, 'a1', '_dg', 'blood', [
    CUT(1, 'rise', { pal: 'blood' }),
    fx(0, 'burst', { tid: 0, pal: 'blood', R: 34, n: 9, hit: HIT({ r: 1 }) }),
    fx(0.01, 'art', { n: 'jag:splash', at: 't1', w: 46, life: 0.5, pop: 0.08, s0: 0.5, fo: 0.3 }),
    fx(0.02, 'drops', { tid: 0, n: 4 }),
    ['text', 0.06, { at: 't1.head', txt: '+15%', size: 120, pal: 'blood' }]], { proc: 1 });

  // ประหารเงา (ult): he melts into the shadows, and violet claws of shadow cut every enemy six times from every side; the weak are executed
  tl(176, 'a3', '_dg', 'shadow', [
    fx(-0.25, 'smoke', { at: 'feet', n: 7, tint: '#9a4ad8|#14061e', size: 60, spd: 60, life: 0.8 }),
    ['fade', -0.2, { to: 0.08, dur: 0.1, hold: 1.0, back: 0.2 }],
    fx(-0.2, 'flat', { n: 'bas:ringV', at: 't2.feet', w: 220, life: 1.5, spin: 1, s0: 0.4, a: 0.85 }),
    fx(0, 'art', { n: 'jag:rakeV', at: 't1', w: 70, life: 0.3, pop: 0.05, s0: 0.6, fo: 0.18, rot: -0.4, rep: [6, 0.15], each: k => ({ at: ['t1', 't2', 't3', 't2', 't1', 't3'][k], rot: [-0.4, 0.5, -0.9, 1.2, 0.2, -0.2][k], sx: k % 2 ? -1 : 1 }) }),
    fx(0, 'burst', { at: 't1', pal: 'shadow', R: 34, n: 8, rep: [6, 0.15], each: k => ({ tid: [0, 1, 2, 1, 0, 2][k], at: undefined }), hit: {} }),
    fx(0.05, 'art', { n: 'jag:wisp0', at: 't2', w: 30, life: 0.8, pop: 0.1, s0: 0.4, fo: 0.4, vz: 30, rep: [3, 0.3] }),
    fx(1.0, 'line', { at: 'tAll', pal: 'shadow', len: 80, ang: 0.8, w: 5 }),
    fx(1.0, 'line', { at: 'tAll', pal: 'shadow', len: 80, ang: -0.8, w: 5 }),
    fx(1.02, 'art', { n: 'wolf:skull', at: 't3.top', w: 28, life: 0.8, pop: 0.12, s0: 0.3, fo: 0.3, vz: 12 }),
    ['flash', 1.0, { a: 0.2, color: '#d8b0ff' }],
    ['shake', 1.0, { amp: 9, dur: 0.3 }]]);

  // พายุจันทร์: the heart-rip leaves a storm of blades — knives circle the spot under a pale crescent for 3 s
  tl(177, 'a3', '_dg', 'blood', [
    ['dash', -0.14, { dx: 2.2, dur: 0.12, hold: 0.2, back: 0.3 }],
    fx(-0.04, 'thrust', { pal: 'blood', len: 110, z: 44 }),
    fx(0, 'burst', { tid: 0, pal: 'blood', R: 40, n: 10, hit: HIT({ r: 1 }) }),
    fx(0.1, 'flat', { n: 'kit:moonC', at: 't1.feet', w: 90, life: 2.4, spin: 1.5, s0: 0.4, a: 0.8 }),
    fx(0.1, 'orbiters', { n: 'kitty:knife', at: 't1.feet', cnt: 6, life: 2.4, R: 34, z: 30, w: 30, va: 6, tangent: 1 }),
    ['hit', 0.5, { ids: [0], hit: { dot: 1, tint: 'blood' }, rep: [3, 0.7] }]], { proc: 1 });

  // สองจังหวะ: the heart-rip twice — two red darts and two thrusts back to back
  tl(179, 'a3>a3', '_dg', 'blood', [
    ['dash', -0.14, { h: 1, dx: 1.4, dur: 0.1, hold: 0.1, back: 0.15 }],
    fx(-0.04, 'thrust', { h: 1, pal: 'blood', len: 100, z: 44 }), fx(0, 'burst', { h: 1, tid: 0, pal: 'blood', R: 40, n: 10, hit: HIT({ r: 1, crit: 1 }) }), fx(0.01, 'drops', { h: 1, tid: 0, n: 3 }),
    ['dash', -0.14, { h: 2, dx: 1.4, dur: 0.1, hold: 0.15, back: 0.3 }],
    fx(-0.04, 'thrust', { h: 2, pal: 'blood', len: 110, z: 50 }), fx(0, 'burst', { h: 2, tid: 0, pal: 'blood', R: 44, n: 11, hit: HIT({ r: 1, crit: 1 }) }), fx(0.01, 'rip', { h: 2, tid: 0 }),
    ['text', 0.05, { h: 2, at: 't1.head', txt: '×2', size: 140, pal: 'blood' }]], { proc: 1 });

  // มีดบิน: three knives thrown in a fan at one enemy; each leaves a bleeding cut
  tl(250, 'a2', '_dg', 'steel', [
    KNIFE(-0.14, 't1.chest'), KNIFE(-0.12, 't1.head', { arc: 20 }), KNIFE(-0.1, 't1.feet', { arc: -10, to: 't1.chest' }),
    fx(0, 'burst', { tid: 0, pal: 'steel', R: 30, n: 8, rep: [3, 0.03], hit: HIT({ r: 1, st: ['bleed', 3] }) }),
    fx(0.04, 'drops', { tid: 0, n: 4 })]);

  // พุ่งแทง: a pink dash and a straight dagger thrust
  tl(251, 'a1', '_dg', 'charm', [
    ['dash', -0.12, { dx: 1.6, dur: 0.1, hold: 0.14, back: 0.25 }],
    fx(-0.12, 'streak', { from: 'feet', to: 't1.feet', z: 40, w: 10, life: 0.24, pal: 'charm' }),
    fx(-0.04, 'thrust', { pal: 'charm', len: 100, z: 44 }),
    fx(0, 'burst', { tid: 0, pal: 'charm', R: 38, n: 9, hit: HIT({ r: 1 }) })]);

  // ทอยเต๋าชีวิต: a die of life is tossed — it lands on five, green light bursts up and heals him
  tl(252, 'a2', 'throw', 'gold', [
    fx(0, 'kitty.die', { from: 'hand', to: 'front:1.6,0', dur: 0.4, w: 26, rest: 0.6 }),
    fx(0.5, 'pillar', { at: 'feet', R: 26, Ht: 240, life: 0.6, drop: 0.08, pal: 'heal' }),
    fx(0.5, 'helix', { pal: 'heal', life: 0.9, R: 26, Ht: 90 }),
    fx(0.55, 'plus', { n: 3 }),
    ['heal', 0.55, { at: 'feet', amount: 200 }],
    ['text', 0.55, { at: 'head', txt: '5! +30%', size: 130, pal: 'heal' }]]);

  // วงล้อดาเมจ: a knife strikes, then the wheel of fortune spins over the enemy and stops — ×3! — and gold bursts out
  tl(253, 'a2', '_dg', 'gold', [
    KNIFE(-0.14, 't1.chest', { pal: 'gold' }),
    fx(0, 'burst', { tid: 0, pal: 'gold', R: 30, n: 8, hit: HIT({ r: 1 }) }),
    fx(0.1, 'kitty.wheel', { at: 't1.top', w: 56, life: 1.3, spin: 0.9, turns: 3.4 }),
    fx(1.0, 'burst', { tid: 0, pal: 'gold', R: 54, n: 12, hit: HIT({ r: 1, crit: 1 }) }),
    COINS(1.0, 't1', 8),
    ['text', 1.02, { at: 't1.head', txt: '×3', size: 160, pal: 'gold' }]]);

  // แทงสวนหลัง: he steps back, then slips in behind the enemy out of a puff of shadow and stabs — a sure crit
  tl(254, 'a3', '_dg', 'shadow', [
    ['dash', -0.5, { dx: -0.8, dur: 0.1, hold: 0.12, back: 0.15, lines: false }],
    fx(-0.2, 'smoke', { at: 'feet', n: 5, tint: '#9a4ad8|#14061e', size: 50, spd: 40, life: 0.5 }),
    ['dash', -0.14, { dx: 2.4, dur: 0.1, hold: 0.2, back: 0.3 }],
    ['ghost', -0.14, { from: [0, 0], to: [576, 0], n: 3, life: 0.35 }],
    fx(-0.04, 'thrust', { pal: 'shadow', len: 110, z: 44 }),
    fx(0, 'burst', { tid: 0, pal: 'shadow', R: 46, n: 11, hit: HIT({ r: 1, crit: 1 }) }),
    fx(0.01, 'smoke', { at: 't1', n: 4, tint: '#9a4ad8|#14061e', size: 44, spd: 60, life: 0.5 })]);

  // ฟันเสี้ยวโค้ง: one wide cut sends a pink crescent of air flying 6 m through every enemy in front
  tl(255, 'a2', '_dg', 'charm', [
    CUT(1, 'flatR', { R: 80, W: 18 }),
    fx(0, 'fly', { n: 'kitty:crescent', from: 'front:0.8,1.4', to: 'front:7,1.4', dur: 0.32, w: 110, turn: 0, trail: 'star', pal: 'charm' }),
    fx(0.06, 'burst', { tid: 0, pal: 'charm', R: 36, n: 9, hit: {} }),
    fx(0.13, 'burst', { tid: 1, pal: 'charm', R: 36, n: 9, hit: {} }),
    fx(0.2, 'burst', { tid: 2, pal: 'charm', R: 36, n: 9, hit: {} })]);
  // ======================= TL STYLE: กระต่าย (gunner + field alchemist) — bullets with hot tracers and muzzle flashes, ejected casings,
  // medicine capsules, thrown vials, acid and gum pools, a cannonball, coins, a field lab and a little turret (web/tl_hero_rabbit.js) =======================
  const SHOT = (t, to, o) => fx(t, 'rab.shot', Object.assign({ from: 'hand_b', to, pal: 'gold' }, o || {}));
  // a medicine capsule lobbed with a soft green puff (no casing, no tracer)
  const PILL = (t, to, n, o) => SHOT(t, to, Object.assign({ n, w: 15, dur: 0.22, arc: 26, fn: 'rab:muzzleG', fw: 20, fc: '#8affb0', tracer: 0, shell: 0, spark: 0 }, o || {}));
  // the ally stand-in pops in without the old smoke puff: a light ring and a few glints instead
  const ALLY = (t, life) => [['summon', t, { at: 'ally', kind: 'ally', size: 500, pal: 'heal', life: life || 1.8, ring: false, nopuff: 1 }],
    fx(t, 'ring', { at: 'ally.feet', pal: 'heal', r0: 8, r1: 42, w: 4, life: 0.3, segs: 4 }), fx(t + 0.05, 'glints', { at: 'ally.chest', pal: 'heal', n: 3, r: 26, life: 0.4 })];
  const RCOINS = (t, at, n) => fx(t, 'debris', { at, ns: ['x:coin'], cnt: n || 8, w: 13, spd: 120, up: 250, grav: 640, life: 1.1, spinK: 1.4 });

  // กระต่ายเด้ง (passive): two bunny hops back — dust kicked up at the take-off, a springy ring where she lands, ×2
  tl(60, 'idle', '', 'mint', [
    ['dash', 0, { dx: -1.1, dy: 0.7, dur: 0.24, hold: 0.06, back: 9, lines: false }],
    fx(0, 'dust', { at: 'feet', n: 4, size: 30, spd: 70, dir: 0, spread: 0.7, life: 0.55 }),
    fx(0.24, 'ring', { at: 'feet', pal: 'mint', r0: 8, r1: 38, w: 4, life: 0.26, segs: 4 }),
    ['dash', 0.3, { dx: -2.2, dy: 0.7, dur: 0.24, hold: 0.3, back: 0.35, lines: false }],
    fx(0.3, 'dust', { at: 'feet', n: 4, size: 30, spd: 70, dir: 0, spread: 0.7, life: 0.55 }),
    fx(0.54, 'ring', { at: 'feet', pal: 'mint', r0: 8, r1: 46, w: 4, life: 0.3, segs: 4 }),
    fx(0.54, 'glints', { at: 'chest', pal: 'mint', n: 4, r: 30, life: 0.5 }),
    ['text', 0.35, { at: 'top', txt: '×2', size: 130 }]], { proc: 1 });

  // ยิงไกล: one clean shot across the whole field — a long gold tracer to the farthest target
  tl(61, 'a1', '_bow', 'gold', [
    SHOT(0, 't3.chest', { dur: 0.13, w: 18, tl: 0.55 }),
    fx(0.13, 'burst', { tid: 2, pal: 'gold', R: 30, n: 8, hit: {} }),
    fx(0.13, 'line', { tid: 2, pal: 'gold', len: 42, ang: 0.08, w: 3 })]);

  // ยิงเล็ง: she aims for 0.8 s — a red crosshair spins down onto the target while light gathers at the weapon — one heavy shot that cannot miss
  tl(62, 'a3', '_bow', 'gold', [
    fx(-0.8, 'art', { n: 'rab:reticle', at: 't2.chest', follow: 't2', w: 34, life: 0.95, pop: 0.32, s0: 2.6, s1: 1, spin: 1.4, fi: 0.08, fo: 0.08 }),
    fx(-0.8, 'gather', { at: 'hand_b', pal: 'gold', life: 0.8, n: 18, rad: 44, R1: 9 }),
    fx(-0.4, 'glint', { tid: 1, pal: 'gold', z: 40, s: 20, life: 0.22 }),
    SHOT(0, 't2.chest', { dur: 0.08, w: 24, fw: 42, tw: 3.6, tl: 0.6 }),
    fx(0.08, 'flare', { at: 't2.chest', pal: 'gold', size: 90, life: 0.24 }),
    fx(0.08, 'burst', { tid: 1, pal: 'gold', R: 50, n: 12, hit: { knock: 0.5 } }),
    fx(0.08, 'line', { tid: 1, pal: 'gold', len: 70, ang: -0.2, w: 4.5 }),
    ['shake', 0.08, { amp: 4, dur: 0.14 }]], { pre: 0.8 });

  // ปืนใหญ่ถอย: a black cannonball with a lit fuse is fired in an arc — the blast throws her back 3 m — it lands in a fireball: flames, dust, stones, cracks
  tl(63, 'a3', '_bow', 'fire', [
    fx(0, 'fly', { n: 'rab:cannon', from: 'hand_b', to: 't2.feet', dur: 0.4, arc: 55, w: 24, spin: 9, trail: 'core', pal: 'fire', hold: 0.01, fo: 0.02 }),
    fx(0, 'art', { n: 'rab:muzzle', at: 'hand_b', ax: 0.25, w: 62, life: 0.12, pop: 0.04, s0: 0.5, fi: 0, fo: 0.07, rot: -0.35 }),
    fx(0, 'flare', { at: 'hand_b', pal: 'fire', size: 80, life: 0.2 }),
    fx(0.02, 'smoke', { at: 'hand_b', n: 5, tint: '#f0e6d8|#4a3a30', size: 44, spd: 50, life: 0.8, rise: 22 }),
    ['dash', 0.02, { dx: -1.4, dur: 0.18, hold: 0.25, back: 0.35, lines: false }],
    fx(0.04, 'dust', { at: 'feet', n: 5, size: 36, spd: 90, dir: 0, spread: 0.5, life: 0.6 }),
    fx(0.4, 'flare', { at: 't2.feet', pal: 'fire', size: 170, life: 0.3 }),
    fx(0.4, 'burst', { tid: 1, z: 12, pal: 'fire', R: 74, n: 14, life: 0.3, hit: HIT({ r: 1.8, knock: 0.6, lift: 0.4 }) }),
    fx(0.4, 'stomp', { at: 't2.feet', pal: 'fire', scale: 1.4, hot: '#ff7a2a' }),
    fx(0.42, 'smoke', { at: 't2.feet', n: 6, tint: '#ffd27a|#3a2418', size: 66, spd: 60, life: 1.0, rise: 40 }),
    fx(0.4, 'embers', { at: 't2.feet', n: 10, spd: 200, up: 220 }),
    ['shake', 0.4, { amp: 12, dur: 0.3 }]]);

  // กระสุนยา: three kinds of capsule — green heals the ally (a splash, a cross), gold speeds the ally up (chevrons), acid cracks the enemy's armour
  tl(64, 'a1', '_bow', 'acid', [
    ...ALLY(-0.3),
    PILL(0, 'ally.chest', 'rab:pillG', { pal: 'heal' }),
    fx(0.22, 'flare', { at: 'ally.chest', pal: 'heal', size: 56, life: 0.2 }),
    fx(0.22, 'motes', { at: 'ally.chest', n: 4, pal: 'heal' }),
    fx(0.24, 'art', { n: 'axo:cross', at: 'ally.top', w: 20, life: 0.8, pop: 0.16, s0: 0.3, fo: 0.3, vz: 16 }),
    ['heal', 0.25, { at: 'ally.feet', amount: 100 }],
    PILL(0.15, 'ally.chest', 'rab:pillY', { pal: 'gold', fn: 'rab:muzzle', fc: '#ffd86a' }),
    fx(0.37, 'ring', { at: 'ally.feet', pal: 'gold', r0: 10, r1: 50, w: 5, life: 0.35, segs: 4 }),
    fx(0.38, 'art', { n: 'rab:up', at: 'ally.top', w: 22, life: 0.8, pop: 0.14, s0: 0.3, fo: 0.3, vz: 30 }),
    PILL(0.3, 't1.chest', 'rab:pillA', { pal: 'acid', dur: 0.14, arc: 10, fn: 'rab:muzzle', fc: '#d8ff6a' }),
    fx(0.44, 'burst', { tid: 0, pal: 'acid', R: 34, n: 9, hit: { st: ['crack', 2] } }),
    fx(0.44, 'art', { n: 'rab:crownA', at: 't1', w: 50, life: 0.45, pop: 0.1, s0: 0.4, fo: 0.22, ay: 0.7 }),
    fx(0.46, 'art', { n: 'wolf:shieldX', at: 't1.head', follow: 't1', w: 24, life: 0.75, pop: 0.12, s0: 0.4, fo: 0.3, vz: 10 }),
    fx(0.46, 'debris', { at: 't1', ns: ['rab:dropA'], cnt: 5, w: 8, spd: 80, up: 120, grav: 420, life: 0.8 })]);

  // สนามกรด: an acid capsule bursts on the target and leaves a bubbling acid pool for 3 s
  tl(65, 'a2', '_bow', 'acid', [
    SHOT(0, 't1.chest', { n: 'rab:pillA', w: 15, dur: 0.1, pal: 'acid', fc: '#d8ff6a', tracer: 0 }),
    fx(0.1, 'burst', { tid: 0, pal: 'acid', R: 32, n: 9, hit: {} }),
    fx(0.1, 'art', { n: 'rab:crownA', at: 't1.feet', w: 64, life: 0.5, pop: 0.12, s0: 0.4, fo: 0.25, ay: 0.95 }),
    fx(0.12, 'flat', { n: 'rab:pool', at: 't1.feet', w: 96, life: 1.9, fi: 0.18, fo: 0.4, spin: 0.12, s0: 0.4, s1: 1 }),
    fx(0.2, 'rab.boil', { at: 't1.feet', R: 34, life: 1.6, every: 0.13, pal: 'acid' }),
    fx(0.3, 'smoke', { at: 't1.feet', n: 3, tint: '#e8ff9a|#4a1a6a', size: 30, spd: 14, life: 1.1, rise: 26, rep: [3, 0.5] }),
    ['hit', 0.6, { ids: [0], hit: { tint: 'acid', dot: 1 }, rep: [3, 0.5] }]], { proc: 1 });

  // หมากฝรั่งเหนียว: a pink gum ball splats on the enemy — a sticky glob on its legs, a pink pool, a gum bubble swells and pops
  tl(66, 'a2', '_bow', 'charm', [
    SHOT(0, 't1.chest', { n: 'rab:gumball', w: 12, dur: 0.11, pal: 'pink', fn: 'rab:muzzleP', fc: '#ff9ad0', tracer: 0, shell: 0 }),
    fx(0.11, 'art', { n: 'rab:crownP', at: 't1', w: 48, life: 0.4, pop: 0.1, s0: 0.4, fo: 0.2, ay: 0.7 }),
    fx(0.11, 'burst', { tid: 0, pal: 'pink', R: 30, n: 8, hit: { st: ['sticky', 2] } }),
    fx(0.13, 'flat', { n: 'rab:poolP', at: 't1.feet', w: 70, life: 1.9, fi: 0.12, fo: 0.4, spin: 0, s0: 0.5, s1: 1 }),
    fx(0.13, 'art', { n: 'rab:gum', at: 't1.feet', follow: 't1', w: 42, life: 1.9, pop: 0.14, s0: 0.3, fo: 0.4, ay: 0.8 }),
    fx(0.45, 'art', { n: 'rab:bubbleP', at: 't1.head', follow: 't1', w: 26, life: 0.55, s0: 0.2, s1: 1.25, fi: 0.05, fo: 0.04 }),
    fx(1.0, 'burst', { tid: 0, z: 62, pal: 'pink', R: 22, n: 6, life: 0.2 }),
    ['status', 0.1, { ids: [0], kind: 'slow', life: 2 }]], { proc: 1 });

  // ห้องแล็บสนาม (ult): a folding lab table drops in behind her on a turning healing sigil — flasks bubble and steam,
  // every 0.6 s a green pulse heals her and the ally, a soft bubble keeps bad statuses off
  tl(68, 'a3', '_bow', 'heal', [
    ...ALLY(0.1, 2.4),
    fx(0, 'rab.lab', { at: 'front:-2.2', life: 2.6, w: 48, R: 84 }),
    fx(0.3, 'ring', { at: 'front:-2.2', pal: 'heal', r0: 20, r1: 96, w: 6, life: 0.5, segs: 5, rep: [3, 0.6] }),
    fx(0.3, 'motes', { at: 'chest', n: 2, pal: 'heal', rep: [3, 0.6] }),
    fx(0.3, 'motes', { at: 'ally.chest', n: 2, pal: 'heal', rep: [3, 0.6] }),
    fx(0.32, 'art', { n: 'axo:cross', at: 'top', w: 18, life: 0.7, pop: 0.12, s0: 0.3, fo: 0.3, vz: 20, rep: [3, 0.6] }),
    fx(0.2, 'art', { n: 'rab:bubbleG', at: 'chest', follow: 'hero', w: 80, life: 2.0, pop: 0.2, s0: 0.4, fo: 0.4, a: 0.22 }),
    ['heal', 0.3, { at: 'feet', amount: 60, rep: [3, 0.6] }],
    ['heal', 0.3, { at: 'ally.feet', amount: 60, rep: [3, 0.6] }]]);

  // กระสุนหิน: an acid capsule — the target's legs crust over with stone: slabs grow round its feet, grey dust, chips fly
  tl(69, 'a2', '_bow', 'acid', [
    SHOT(0, 't1.chest', { n: 'rab:pillA', w: 15, dur: 0.1, pal: 'acid', fc: '#d8ff6a', tracer: 0 }),
    fx(0.1, 'burst', { tid: 0, pal: 'acid', R: 32, n: 9, hit: { st: ['petrify', 1.6] } }),
    fx(0.1, 'art', { n: 'rab:crownA', at: 't1', w: 46, life: 0.4, pop: 0.1, s0: 0.4, fo: 0.2, ay: 0.7 }),
    fx(0.14, 'rise', { n: 'rab:slab0', at: 't1.feet', ox: -10, w: 22, up: 0.14, hold: 1.2, sink: 0.3, rot: -0.15, stones: 2 }),
    fx(0.18, 'rise', { n: 'rab:slab2', at: 't1.feet', ox: 11, w: 20, up: 0.14, hold: 1.15, sink: 0.3, rot: 0.2, stones: 2 }),
    fx(0.16, 'smoke', { at: 't1.feet', n: 4, tint: '#e6e2dc|#6a6470', size: 40, spd: 40, life: 0.8, rise: 20 }),
    fx(0.16, 'stones', { at: 't1.feet', n: 5, spd: 120, up: 200, s: 0.8 })], { proc: 1 });

  // ลูกซองสั่งทำ: a shotgun blast — a wide flash, five pellets fanning into the target, a red shell flipped out, smoke
  tl(72, 'a2', '_bow', 'gold', [
    SHOT(0, 't1.chest', { n: 'rab:pellet', w: 6, dur: 0.07, fw: 46, tw: 1.8, shell: 0, spark: 0, rep: [5, 0.004], each: k => ({ flash: k ? 0 : 1, tz: [-14, -6, 0, 7, 14][k], tx: [-4, 3, 0, 4, -2][k] }) }),
    fx(0.07, 'burst', { tid: 0, pal: 'gold', R: 40, n: 11, hit: { knock: 0.3 } }),
    fx(0.07, 'sparks', { at: 't1.chest', pal: 'gold', n: 6, spd: 220, up: 90, life: 0.3 }),
    fx(0.02, 'smoke', { at: 'hand_b', n: 4, tint: '#f0e8d8|#5a5048', size: 34, spd: 60, life: 0.6, rise: 16 }),
    fx(0.03, 'debris', { at: 'hand_b', ns: ['rab:sshell'], cnt: 1, w: 6, spd: 90, up: 220, grav: 700, dir: 3.14, spread: 0.3, life: 0.8 }),
    ['shake', 0, { amp: 5, dur: 0.12 }]]);

  // วงกระสุน: she spins and fires both ways — four bullets fan forward, four fan back, the casings whirl round her in a ring
  tl(73, 'a3', '_bow', 'gold', [
    SHOT(0, 't1.chest', { w: 15, dur: 0.1, shell: 0, rep: [4, 0.03], each: k => ({ to: ['t1.chest', 't2.chest', 't3.chest', 'front:6.5,2.4'][k], flash: k ? 0 : 1 }) }),
    SHOT(0.015, 'front:-5,0.8', { w: 15, dur: 0.1, shell: 0, mx: 12, rep: [4, 0.03], each: k => ({ to: ['front:-5,0.6', 'front:-5.5,1.5', 'front:-4.8,2.4', 'front:-4,3.1'][k], flash: k ? 0 : 1, spark: 0 }) }),
    fx(0, 'whirl', { at: 'feet', im: 'rab:shell', n: 8, r0: 16, r1: 34, z0: 30, z1: 46, va: 12, hold: 0.3, s: 0.45 }),
    fx(0, 'ring', { at: 'feet', pal: 'gold', r0: 10, r1: 60, w: 4, life: 0.3, segs: 6 }),
    fx(0.1, 'burst', { tid: 0, pal: 'gold', R: 26, n: 7, hit: {} }),
    fx(0.13, 'burst', { tid: 1, pal: 'gold', R: 26, n: 7, hit: {} }),
    fx(0.16, 'burst', { tid: 2, pal: 'gold', R: 26, n: 7, hit: {} })], { proc: 1, skill: 1 });

  // ทำกำไร: the shot pays — gold coins burst out of the enemy and bounce, +15%
  tl(75, 'a2', '_bow', 'gold', [
    SHOT(0, 't1.chest', { pal: 'steel' }),
    fx(0.09, 'burst', { tid: 0, pal: 'gold', R: 30, n: 8, hit: {} }),
    fx(0.11, 'flare', { at: 't1.chest', pal: 'gold', size: 56, life: 0.2 }),
    RCOINS(0.11, 't1', 8),
    fx(0.35, 'glints', { at: 't1.feet', pal: 'gold', n: 5, r: 40, life: 0.6 }),
    ['text', 0.15, { at: 't1.head', txt: '+15%', pal: 'gold' }]], { proc: 1 });

  // กระสุนพันนัด (ult): 4 s of rapid fire from both hands in turn — flashes left and right, tracers to every target, a stream of casings, gun smoke
  tl(76, 'a1>a2>a1>a2', '_bow', 'gold', [
    SHOT(-0.05, 't1.chest', { w: 14, dur: 0.08, fw: 22, tl: 0.5, rep: [14, 0.09], each: k => ({ to: ['t1.chest', 't2.chest', 't3.chest', 't2.head', 't1.head', 't3.chest'][k % 6], from: k % 2 ? 'hand' : 'hand_b' }) }),
    fx(0.03, 'burst', { tid: 0, pal: 'gold', R: 22, n: 5, life: 0.18, hit: {}, rep: [14, 0.09], each: k => ({ tid: [0, 1, 2, 1, 0, 2][k % 6] }) }),
    fx(0.1, 'smoke', { at: 'hand_b', n: 2, tint: '#f0e8d8|#6a6058', size: 30, spd: 40, life: 0.7, rise: 30, rep: [4, 0.3] }),
    ['text', 0.6, { at: 'top', txt: '×40', pal: 'gold' }]], { stop: 0.05 });

  // กระสุนเด้ง: the bullet ricochets — a spark on the first target, then it tumbles in an arc into the second (60%)
  tl(77, 'a2', '_bow', 'teal', [
    SHOT(0, 't1.chest', { pal: 'teal', fc: '#9ff0ff' }),
    fx(0.09, 'burst', { tid: 0, pal: 'teal', R: 30, n: 8, hit: {} }),
    fx(0.09, 'glint', { tid: 0, pal: 'teal', z: 44, s: 18, life: 0.2 }),
    SHOT(0.09, 't2.head', { from: 't1.chest', mx: 0, flash: 0, shell: 0, arc: 26, dur: 0.17, spin: 26, pal: 'teal', tl: 0.6 }),
    fx(0.26, 'burst', { tid: 1, pal: 'teal', R: 28, n: 7, hit: {} }),
    ['text', 0.28, { at: 't2.head', txt: '60%', size: 100 }]], { proc: 1 });

  // ยิงเข่า: a low shot into the knee — a crit flash at the leg, a cut, dust as it stumbles, '!'
  tl(78, 'a2', '_bow', 'gold', [
    SHOT(0, 't1.feet', { tz: 14, dur: 0.08, pal: 'steel' }),
    fx(0.08, 'burst', { tid: 0, z: 14, pal: 'gold', R: 40, n: 11, hit: { st: ['slow', 2] } }),
    fx(0.08, 'line', { tid: 0, z: 16, pal: 'gold', len: 46, ang: 0.35, w: 4 }),
    fx(0.1, 'dust', { at: 't1.feet', n: 4, size: 30, spd: 60, life: 0.6 }),
    ['text', 0.12, { at: 't1.head', txt: '!', size: 150 }]], { proc: 1 });

  // วันเงินเดือน: payday — coins whirl round the weapon and melt into one big gold coin, fired spinning: a gold blast and a shower of coins, +200%
  tl(79, 'a3', '_bow', 'gold', [
    fx(-0.45, 'whirl', { at: 'hand_b', im: 'x:coin', n: 6, r0: 26, r1: 6, z0: 34, z1: 34, va: 9, hold: 0.4, s: 0.5 }),
    fx(-0.45, 'gather', { at: 'hand_b', pal: 'gold', life: 0.45, n: 14, rad: 40, R1: 9 }),
    SHOT(0, 't1.chest', { n: 'x:coin', w: 22, dur: 0.12, spin: 24, fw: 48, tw: 3.6, tl: 0.6, spark: 0 }),
    fx(0.12, 'flare', { at: 't1.chest', pal: 'gold', size: 120, life: 0.3 }),
    fx(0.12, 'burst', { tid: 0, pal: 'gold', R: 58, n: 14, life: 0.3, hit: { knock: 0.8 } }),
    fx(0.12, 'ring', { at: 't1.feet', pal: 'gold', r0: 10, r1: 80, w: 6, life: 0.4, segs: 5 }),
    RCOINS(0.13, 't1', 10),
    ['text', 0.14, { at: 't1.head', txt: '+200%', size: 150 }],
    ['shake', 0.12, { amp: 8, dur: 0.2 }]], { proc: 1, pre: 0.45 });

  // ยิงขาเป๋: a shot to the leg — an iron ball-and-chain snaps round its ankle and drags for 3 s
  tl(220, 'a1', '_bow', 'steel', [
    SHOT(0, 't1.feet', { tz: 12, dur: 0.08, pal: 'steel' }),
    fx(0.08, 'burst', { tid: 0, z: 12, pal: 'steel', R: 34, n: 9, hit: { st: ['slow', 2.5] } }),
    fx(0.1, 'art', { n: 'rab:shackle', at: 't1.feet', follow: 't1', ox: 8, dz: 26, w: 36, life: 1.7, fi: 0.02, fo: 0.35, ay: 0.95, grav: 900 }),
    fx(0.18, 'dust', { at: 't1.feet', n: 3, size: 26, spd: 50, life: 0.5 }),
    fx(0.18, 'sparks', { at: 't1.feet', pal: 'steel', n: 5, spd: 160, up: 60, life: 0.3 })]);

  // เขย่าขวดขว้าง: she shakes a green vial and lobs it — it shatters into a healing splash: glass, a crown of potion, green mist, bubbles
  tl(221, 'a2', 'throw', 'heal', [
    fx(-0.3, 'rab.shake', { at: 'hand', life: 0.3, w: 16 }),
    fx(0, 'rab.bottle', { n: 'rab:vialG', from: 'hand', to: 't2.feet', dur: 0.42, arc: 80, w: 18, pal: 'heal', cw: 64, r1: 72 }),
    fx(0.42, 'burst', { tid: 1, z: 8, pal: 'heal', R: 56, n: 12, hit: HIT({ r: 1.4 }) }),
    fx(0.44, 'smoke', { at: 't2.feet', n: 5, tint: '#d8ffe6|#17a865', size: 56, spd: 40, life: 1.0, rise: 26 }),
    fx(0.46, 'debris', { at: 't2.feet', ns: ['rab:bubbleG', 'axo:bubble'], cnt: 6, w: 11, spd: 50, up: 90, grav: -30, drag: 1.5, life: 1.0 }),
    fx(0.5, 'motes', { at: 'chest', n: 4, pal: 'heal' }),
    ['heal', 0.5, { at: 'feet', amount: 50 }]], { pre: 0.3 });

  // กระสุนชีวิต: a green capsule shot into the ally — the dark curse smokes off its head, a cross shines, it heals
  tl(222, 'a1', '_bow', 'heal', [
    ...ALLY(-0.25),
    fx(-0.25, 'art', { n: 'jag:wisp0', at: 'ally.head', w: 26, life: 0.5, fi: 0.1, fo: 0.1, a: 0.85 }),
    PILL(0, 'ally.chest', 'rab:pillG', { pal: 'heal', dur: 0.24, w: 17 }),
    fx(0.24, 'flare', { at: 'ally.chest', pal: 'heal', size: 70, life: 0.24 }),
    fx(0.24, 'smoke', { at: 'ally.head', n: 3, tint: '#c8a0f0|#3a1458', size: 30, spd: 20, life: 0.8, rise: 70 }),
    fx(0.26, 'glints', { at: 'ally.chest', pal: 'heal', n: 5, r: 40, life: 0.6 }),
    fx(0.26, 'motes', { at: 'ally.chest', n: 5, pal: 'heal' }),
    fx(0.28, 'art', { n: 'axo:cross', at: 'ally.top', w: 22, life: 0.9, pop: 0.16, s0: 0.3, fo: 0.35, vz: 16 }),
    ['heal', 0.3, { at: 'ally.feet', amount: 150 }]]);

  // กระสุนอุ่นร้อน: a burning round sets the target alight; a second one into the ally lights a fire buff on it (+15% fire)
  tl(223, 'a1', '_bow', 'fire', [
    fx(0, 'orbshot', { from: 'hand_b', to: 't1.chest', dur: 0.16, R: 9, pal: 'fire', n: 'cat:flame0', w: 24, emb: 30, boom: 70, sparks: 8 }),
    fx(0, 'art', { n: 'rab:muzzle', at: 'hand_b', ax: 0.25, w: 30, life: 0.08, pop: 0.03, s0: 0.5, fi: 0, fo: 0.05 }),
    fx(0.16, 'burst', { tid: 0, pal: 'fire', R: 40, n: 11, hit: { st: ['burn', 2.5], tint: 'fire' } }),
    fx(0.18, 'flames', { tid: 0, life: 1.4, every: 0.09, r0: 6, r1: 14, h: 26, s: 0.8 }),
    ...ALLY(0.1, 1.4),
    fx(0.3, 'orbshot', { from: 'hand_b', to: 'ally.chest', dur: 0.24, arc: 40, R: 7, pal: 'fire', n: 'cat:flame1', w: 18, emb: 20, boom: 50, sparks: 6 }),
    fx(0.54, 'ring', { at: 'ally.feet', pal: 'fire', r0: 10, r1: 50, w: 5, life: 0.4, segs: 4 }),
    fx(0.54, 'embers', { at: 'ally.chest', n: 8, spd: 80, up: 160 }),
    fx(0.56, 'art', { n: 'rab:upF', at: 'ally.top', w: 22, life: 0.8, pop: 0.14, s0: 0.3, fo: 0.3, vz: 30 })]);

  // สี่นัดรวด: three quick shots, then a heavy fourth round with a big flash that knocks the target back
  tl(224, 'a1', '_bow', 'steel', [
    SHOT(0, 't1.chest', { w: 15, dur: 0.07, pal: 'steel', rep: [3, 0.1] }),
    fx(0.07, 'burst', { tid: 0, pal: 'steel', R: 24, n: 6, life: 0.18, hit: {}, rep: [3, 0.1] }),
    SHOT(0.32, 't1.chest', { w: 24, dur: 0.07, fw: 50, tw: 3.6, tl: 0.6 }),
    fx(0.39, 'flare', { at: 't1.chest', pal: 'gold', size: 90, life: 0.24 }),
    fx(0.39, 'burst', { tid: 0, pal: 'gold', R: 46, n: 12, hit: { knock: 0.9 } }),
    fx(0.4, 'dust', { at: 't1.feet', n: 4, size: 30, spd: 90, dir: 0, spread: 0.4, life: 0.6 }),
    ['shake', 0.39, { amp: 6, dur: 0.15 }]]);

  // ตั้งแผงปืน: a little bunny-eared turret drops in front of her and fires at our targets every 0.35 s
  tl(225, 'a1', '_bow', 'gold', [
    fx(0, 'rab.turret', { at: 'front:1.6', w: 42, life: 2.6, every: 0.35, first: 0.45, tos: ['t1.chest', 't2.chest', 't1.chest', 't3.chest', 't1.chest', 't2.chest'] }),
    fx(0.53, 'burst', { tid: 0, pal: 'gold', R: 20, n: 5, life: 0.16, hit: {}, rep: [6, 0.35], each: k => ({ tid: [0, 1, 0, 2, 0, 1][k] }) })]);
  // ======================= TL STYLE: เม็ดทั่วไป (general gems) — swings, arrows, bullets, throws, fire / ice / lightning / poison magic,
  // summons, auras, curses, moves, traps and the 12-tails gems. Shared pieces + effects: web/tl_gems.js (+ the hero kits) =======================
  const GHIT = (t, tid, pal, o) => fx(t, 'burst', Object.assign({ tid, pal, R: 24, n: 6, life: 0.16, hit: {} }, o || {}));
  const MARKS = (t, n, life) => fx(t, 'art', { n, at: 't1.top', follow: 't1', w: 20, life: life || 1.6, pop: 0.16, s0: 0.3, fo: 0.4, rep: [3, 0.06], each: k => ({ at: ['t1.top', 't2.top', 't3.top'][k], follow: ['t1', 't2', 't3'][k] }) });

  // ---- melee ----
  // ฟันกวาด: one wide flat sweep through everything in front
  tl(262, 'a2', '', 'phys', [
    fx(-0.05, 'arc', { shape: 'flat', R: 100, W: 26, dx: 24, lead: 0.05, sweep: 0.12, pal: 'phys', z: 36 }),
    fx(0, 'burst', { tid: 0, pal: 'phys', R: 34, n: 8, hit: HIT({ r: 2 }) }),
    fx(0, 'line', { tid: 1, pal: 'phys', len: 50, ang: 0.1, w: 3 }),
    fx(0.02, 'dust', { at: 'front:1.8', n: 4, size: 30, spd: 70, dir: 0, spread: 0.6 })], { char: 'mint' });

  // ทุบหลุม: rocks lift round him while he charges, then a downward blow smashes a crater
  tl(263, 'a3', '', 'earth', [
    fx(-0.4, 'gather', { at: 'tip', pal: 'earth', life: 0.4, n: 16, rad: 48 }),
    fx(-0.4, 'whirl', { at: 'feet', im: 'croc:mud0', n: 6, r0: 32, r1: 16, z0: 6, z1: 40, va: 6, hold: 0.35, s: 0.7 }),
    fx(-0.05, 'arc', { shape: 'down', R: 84, W: 26, dx: 26, lead: 0.05, pal: 'earth' }),
    fx(0, 'stomp', { at: 'front:1.8', pal: 'earth', scale: 1.7 }),
    fx(0, 'flare', { at: 'front:1.8,0.2', pal: 'sand', size: 90, life: 0.22 }),
    fx(0, 'burst', { tid: 0, z: 10, pal: 'sand', R: 50, n: 12, hit: HIT({ r: 2.2, lift: 0.4 }) }),
    fx(0.02, 'stones', { at: 'front:1.8', n: 6, spd: 200, up: 280 }),
    ['shake', 0, { amp: 12, dur: 0.3 }]], { char: 'mint' });

  // พุ่งชน: a shoulder charge — afterimages, a dust trail, a burst on impact
  tl(264, 'a2', '', 'phys', [
    ['dash', -0.15, { dx: 1.8, dur: 0.14, hold: 0.25, back: 0.3, lines: false }],
    ['ghost', -0.15, { from: [0, 0], to: [432, 0], n: 2, life: 0.3, pal: 'earth' }],
    fx(-0.15, 'dust', { at: 'feet', n: 2, size: 20, spd: 60, dir: 3.14, spread: 0.4 }),
    fx(-0.12, 'streak', { from: 'front:-0.4', to: 'front:1.6', z: 30, w: 10, life: 0.2, pal: 'phys' }),
    fx(0, 'burst', { tid: 0, pal: 'phys', R: 44, n: 10, hit: HIT({ r: 1, knock: 0.6 }) }),
    fx(0, 'flare', { at: 't1.chest', pal: 'phys', size: 60, life: 0.18 })], { char: 'mint' });

  // ฟันผ่าซีก: one heavy vertical split — a downward crescent, a chop line through the body, the enemy staggers
  tl(265, 'a1', '', 'steel', [
    fx(-0.05, 'arc', { shape: 'vert', R: 86, W: 28, dx: 30, lead: 0.05, pal: 'steel' }),
    fx(-0.04, 'chop', { tid: 0, pal: 'steel', W: 30 }),
    fx(0, 'line', { tid: 0, pal: 'steel', len: 80, ang: 1.45, w: 5, hit: HIT({ r: 1, st: ['weak', 1.5] }) }),
    fx(0.02, 'burst', { tid: 0, pal: 'phys', R: 50, n: 12 }),
    fx(0.02, 'flare', { at: 't1.chest', pal: 'steel', size: 80, life: 0.2 }),
    ['shake', 0, { amp: 6, dur: 0.14 }]], { char: 'mint', stop: 0.1 });

  // ฟันไขว้: two quick crossing cuts
  tl(266, 'a1>a2', '', 'steel', [
    fx(-0.04, 'arc', { h: 1, shape: 'slashL', R: 74, W: 18, dx: 26, lead: 0.04, pal: 'steel' }),
    fx(0, 'line', { h: 1, tid: 0, pal: 'steel', len: 52, ang: -0.7, w: 3.5, hit: HIT({ r: 1.4 }) }),
    fx(-0.04, 'arc', { h: 2, shape: 'slashR', R: 74, W: 18, dx: 26, lead: 0.04, pal: 'steel' }),
    fx(0, 'line', { h: 2, tid: 0, pal: 'steel', len: 52, ang: 0.7, w: 3.5, hit: HIT({ r: 1.4 }) }),
    fx(0.01, 'burst', { h: 2, tid: 0, pal: 'steel', R: 34, n: 8 })], { char: 'mint' });

  // หมุนลูกข่าง: he spins like a top and drifts forward — a ring of steel round him again and again
  tl(267, 'a2>a2>a2', '', 'steel', [
    fx(-0.1, 'arc', { shape: 'flat', a0: -3.1, a1: 3.1, R: 66, W: 15, dx: 0, lead: 0.02, sweep: 0.16, fade: 0.12, pal: 'steel', follow: 1, z: 34, rep: [8, 0.18] }),
    fx(-0.04, 'burst', { tid: 0, pal: 'steel', R: 24, n: 5, life: 0.16, hit: HIT({ r: 2 }), rep: [8, 0.18] }),
    ['dash', 0, { dx: 2, dur: 1.2, hold: 0.1, back: 0.3, lines: false }],
    fx(0, 'dust', { at: 'feet', n: 3, size: 28, spd: 60, rep: [5, 0.25] })], { char: 'mint' });

  // ทุบแผ่นดินร้าว: a downward blow — the ground splits and the crack runs 6 m forward
  tl(268, 'a3', '', 'sand', [
    fx(-0.05, 'arc', { shape: 'down', R: 80, W: 24, dx: 26, lead: 0.05, pal: 'sand' }),
    fx(0, 'stomp', { at: 'front:1.2', pal: 'sand', scale: 0.9 }),
    fx(0, 'quake', { from: 'front:1.4,0', to: 'front:7.2,0', n: 8, gap: 0.05, s0: 0.7, s1: 1, stones: 2, cold: 1 }),
    ['hit', 0.08, { ids: [0, 1, 2], hit: { st: ['weak', 1] } }],
    ['shake', 0, { amp: 8, dur: 0.3 }]], { char: 'mint' });

  // ฟันไฟ: a burning cut — three fireballs spring off the enemy onto the others
  tl(269, 'a1', '', 'fire', [
    fx(-0.045, 'arc', { shape: 'rise', R: 78, W: 22, dx: 26, lead: 0.045, pal: 'fire', emb: 0.4 }),
    fx(0, 'burst', { tid: 0, pal: 'fire', R: 38, n: 10, hit: HIT({ r: 1.4, st: ['burn', 1.2] }) }),
    fx(0.04, 'orbshot', { from: 't1.head', to: 't2.chest', dur: 0.34, R: 6, pal: 'fire', n: 'cat:flame0', w: 16, emb: 10, arc: 40, rep: [3, 0.04], each: k => ({ to: ['t2.chest', 't3.chest', 'front:4,0.2'][k], arc: [40, 60, 30][k] }) }),
    GHIT(0.38, 1, 'fire'), GHIT(0.42, 2, 'fire')], { char: 'mint' });

  // ฟันเยือกแข็ง: a frozen sweep — ice fangs burst out of the ground in a row ahead
  tl(270, 'a2', '', 'ice', [
    fx(-0.045, 'arc', { shape: 'flatR', R: 84, W: 24, dx: 26, lead: 0.045, pal: 'ice' }),
    fx(0.02, 'fangs', { n: 6, len: 170, life: 0.8 }),
    ['hit', 0.08, { ids: [0], hit: { st: ['slow', 1.5], tint: 'ice' } }],
    ['hit', 0.16, { ids: [1], hit: { st: ['slow', 1.5], tint: 'ice' } }]], { char: 'mint' });

  // ฟันประจุ: a charged cut — four forks of lightning leap off the blade
  tl(271, 'a1', '', 'bolt', [
    fx(-0.045, 'arc', { shape: 'rise', R: 78, W: 22, dx: 26, lead: 0.045, pal: 'bolt' }),
    fx(0, 'burst', { tid: 0, pal: 'bolt', R: 34, n: 9, hit: HIT({ r: 1.4 }) }),
    fx(0.03, 'peng.chain', { pts: ['tip', 't2.chest'], life: 0.26, w: 5, rep: [4, 0.04], each: k => ({ pts: ['tip', ['t2.chest', 't3.chest', 't1.head', 't2.head'][k]] }) }),
    GHIT(0.05, 1, 'bolt', { hit: { st: ['shock', 1] } }), GHIT(0.07, 2, 'bolt', { hit: { st: ['shock', 1] } })], { char: 'mint' });

  // แทงหนามพิษ: a quick poisoned stab — venom drips, a little green cloud
  tl(272, 'a1', '_dg', 'poison', [
    fx(-0.03, 'thrust', { pal: 'poison', len: 120, z: 34, dx: 10 }),
    fx(0, 'burst', { tid: 0, pal: 'poison', R: 30, n: 8, hit: HIT({ r: 1.2, st: ['poison', 2] }) }),
    VENOM(0.02, 't1', 5),
    CLOUD(0.05, 't1', { n: 3, size: 40 })], { char: 'cat' });

  // แทงรัวทะลวง: five rapid stabs, then a burst
  tl(273, 'a1', '_dg', 'steel', [
    fx(-0.06, 'thrust', { pal: 'steel', len: 110, rep: [5, 0.08], each: k => ({ z: [34, 42, 28, 38, 32][k] }) }),
    fx(-0.02, 'burst', { tid: 0, pal: 'steel', R: 22, n: 5, life: 0.16, hit: HIT({ r: 1.2 }), rep: [5, 0.08] }),
    fx(0.35, 'burst', { tid: 0, pal: 'steel', R: 40, n: 10 }),
    fx(0.35, 'line', { tid: 0, pal: 'steel', len: 60, ang: 0, w: 4 })], { char: 'cat' });

  // ฟันเลือดซึม: a wide bleeding cut — a red rip, blood drops, a pool at the feet
  tl(274, 'a2', '', 'blood', [
    fx(-0.05, 'arc', { shape: 'flat', R: 96, W: 26, dx: 24, lead: 0.05, pal: 'blood' }),
    fx(0, 'rip', { tid: 0, pal: 'blood', len: 52, ang: -0.4 }),
    fx(0, 'burst', { tid: 0, pal: 'blood', R: 36, n: 10, hit: HIT({ r: 1.8, st: ['bleed', 2.5] }) }),
    fx(0.02, 'debris', { at: 't1', ns: ['jag:bdrop'], cnt: 7, w: 8, spd: 110, up: 160, grav: 600, life: 0.8 }),
    fx(0.05, 'art', { n: 'jag:splash', at: 't1.feet', w: 40, life: 0.6, pop: 0.1, s0: 0.4, fo: 0.3, ay: 0.95 })], { char: 'mint' });

  // ---- bow ----
  // ยิงกระจาย: five arrows fan out at once
  tl(275, 'a2', '_bow', 'steel', [
    fx(-0.04, 'flare', { at: 'hand_b', pal: 'steel', size: 34, life: 0.15 }),
    ARROW(-0.14, 't2.chest', { dur: 0.14, w: 50, rep: [5, 0.01], each: k => ({ to: ['t1.chest', 't2.chest', 't3.chest', 't2.head', 't1.head'][k] }) }),
    GHIT(0, 0, 'steel'), GHIT(0.01, 1, 'steel'), GHIT(0.02, 2, 'steel')], { char: 'lizard' });

  // ห่าศร: arrows shot into the sky come raining down on the enemies for 1.5 s
  tl(276, 'a3', '_bow', 'steel', [
    fx(0, 'fly', { n: 'x:arrow', from: 'hand_b', to: 'sky:1.5,7', dur: 0.22, w: 52, turn: 1, rot: 0, trail: 'core', pal: 'steel', rep: [3, 0.04] }),
    fx(0.25, 'flat', { n: 'bas:ringG', at: 't2.feet', w: 190, life: 3.2, fi: 0.2, fo: 0.5, spin: 0.25, s0: 0.5, s1: 1, a: 0.55 }),
    fx(0.3, 'weapons', { ns: ['x:arrow'], cnt: 20, dur: 3, w: 48, lead: 0.24, h: 260, stick: 0.5, spread: 70, pal: 'steel', boom: 26, ring: 22, stones: 0, dust: false }),
    ['hit', 0.5, { ids: [0, 1, 2], rep: [7, 0.45] }]], { char: 'lizard' });

  // ศรประทัด: a firecracker arrow — it bursts on the enemy and crackles with little pops
  tl(277, 'a2', '_bow', 'fire', [
    ARROW(-0.14, 't1.chest', { pal: 'fire', trail: 'star' }),
    fx(0, 'flare', { at: 't1.chest', pal: 'fire', size: 70, life: 0.2 }),
    fx(0, 'burst', { tid: 0, pal: 'fire', R: 44, n: 11, hit: HIT({ r: 1.2 }) }),
    fx(0.05, 'sparks', { at: 't1.head', pal: 'fire', n: 6, spd: 220, up: 160 }),
    fx(0.08, 'burst', { tid: 0, z: 54, pal: 'gold', R: 16, n: 5, life: 0.14, rep: [3, 0.07], each: k => ({ z: [54, 26, 44][k] }) }),
    fx(0.02, 'embers', { at: 't1', n: 8, spd: 160, up: 160 })], { char: 'lizard' });

  // ศรล่อฟ้า: a lightning-rod arrow — bolts strike the enemies round it
  tl(278, 'a2', '_bow', 'bolt', [
    ARROW(-0.14, 't1.chest', { pal: 'bolt', trail: 'star' }),
    fx(0, 'burst', { tid: 0, pal: 'bolt', R: 30, n: 8, hit: {} }),
    fx(0.15, 'strike', { at: 't1.feet', tid: 0, h: 160, w: 7, lite: 2, hit: { st: ['shock', 1.2] } }),
    fx(0.32, 'strike', { at: 't2.feet', tid: 1, h: 160, w: 7, lite: 2, hit: { st: ['shock', 1.2] } }),
    fx(0.49, 'strike', { at: 't3.feet', tid: 2, h: 160, w: 7, lite: 2, hit: { st: ['shock', 1.2] } })], { char: 'lizard' });

  // ศรน้ำแข็งแตก: an icicle arrow shatters on the enemy — crystals burst out behind it in a cone
  tl(279, 'a2', '_bow', 'ice', [
    fx(-0.15, 'fly', { n: 'gem:icicle', from: 'hand_b', to: 't1.chest', dur: 0.15, w: 46, turn: 1, rot: 0, trail: 'core', pal: 'ice', hold: 0.02, fo: 0.04 }),
    fx(0, 'flare', { at: 't1.chest', pal: 'ice', size: 70, life: 0.22 }),
    fx(0, 'shards', { at: 't1', n: 10, spd: 220, up: 160 }),
    fx(0.02, 'crystal', { at: 't1.feet', w: 56, v: 0, life: 0.8 }),
    fx(0.06, 'crystal', { at: 'front:3.8', w: 48, v: 1, life: 0.75 }),
    fx(0.1, 'crystal', { at: 't2.feet', w: 60, v: 2, life: 0.8 }),
    fx(0.14, 'crystal', { at: 't3.feet', w: 46, v: 3, life: 0.7 }),
    ['hit', 0.02, { ids: [0, 1, 2], hit: { st: ['slow', 1.5], tint: 'ice' } }]], { char: 'lizard' });

  // ศรหมอกพิษ: an arrow lobbed onto the enemies bursts into a poison pool; green mist hangs over it for 2 s
  tl(280, 'a3', '_bow', 'poison', [
    ARROW(0, 't2.feet', { dur: 0.32, arc: 60, pal: 'poison', trail: 'star' }),
    fx(0.32, 'burst', { tid: 1, z: 6, pal: 'poison', R: 34, n: 9, hit: {} }),
    fx(0.32, 'flat', { n: 'rab:pool', at: 't2.feet', w: 120, life: 4.2, fi: 0.2, fo: 0.6, spin: 0.08, s0: 0.4, s1: 1 }),
    CLOUD(0.35, 't2.feet', { n: 4, size: 60, life: 1.4, rep: [6, 0.65] }),
    fx(0.4, 'rab.boil', { at: 't2.feet', R: 44, life: 3.9, every: 0.18, pal: 'poison' }),
    ['hit', 0.8, { ids: [0, 1, 2], hit: { st: ['poison', 1] }, rep: [7, 0.55] }]], { char: 'lizard' });

  // ศรพายุแตก: an arrow of wind flies to the aimed point and splits into four
  tl(281, 'a2', '_bow', 'wind', [
    ARROW(-0.02, 'front:3,2.2', { dur: 0.2, pal: 'wind', trail: 'star', w: 60 }),
    fx(0.18, 'flare', { at: 'front:3,2.2', pal: 'wind', size: 60, life: 0.2 }),
    fx(0.18, 'art', { n: 'dra:windS', at: 'front:3,2.2', w: 50, life: 0.35, pop: 0.1, s0: 0.3, spin: 6, fo: 0.2 }),
    fx(0.2, 'fly', { n: 'x:arrow', from: 'front:3,2.2', to: 't1.chest', dur: 0.14, w: 44, turn: 1, rot: 0, trail: 'core', pal: 'wind', rep: [4, 0.02], each: k => ({ to: ['t1.chest', 't2.chest', 't3.chest', 't2.head'][k] }) }),
    GHIT(0.34, 0, 'wind'), GHIT(0.35, 1, 'wind'), GHIT(0.36, 2, 'wind')], { char: 'lizard' });

  // ---- gun ----
  // ยิงรัว: three rounds in a row
  tl(282, 'a1', '_bow', 'ink', [
    SHOT(0, 't1.chest', { pal: 'steel', dur: 0.07, w: 14, rep: [3, 0.08] }),
    fx(0.07, 'burst', { tid: 0, pal: 'steel', R: 22, n: 5, life: 0.16, hit: {}, rep: [3, 0.08] }),
    fx(0.05, 'smoke', { at: 'hand_b', n: 2, tint: '#f0e8d8|#6a6058', size: 26, spd: 40, life: 0.6, rise: 20 })], { char: 'rabbit' });

  // ลูกปราย: buckshot — a wide blast of six pellets at close range
  tl(283, 'a2', '_bow', 'ink', [
    SHOT(0, 't1.chest', { n: 'rab:pellet', w: 6, dur: 0.06, fw: 44, tw: 1.6, spark: 0, rep: [6, 0.004], each: k => ({ flash: k ? 0 : 1, shell: k ? 0 : 'rab:sshell', tz: [-18, -10, -3, 4, 11, 18][k], tx: [-8, 4, -2, 6, -4, 2][k] }) }),
    fx(0.06, 'burst', { tid: 0, pal: 'steel', R: 40, n: 10, hit: { knock: 0.2 } }),
    fx(0.02, 'smoke', { at: 'hand_b', n: 4, tint: '#f0e8d8|#5a5048', size: 34, spd: 70, life: 0.6, rise: 14 })], { char: 'rabbit' });

  // กระสุนระเบิด: an explosive round — a fireball 3 m wide
  tl(284, 'a1', '_bow', 'fire', [
    SHOT(0, 't2.chest', { pal: 'fire', dur: 0.1, w: 16, fc: '#ffb02a' }),
    fx(0.1, 'flare', { at: 't2.chest', pal: 'fire', size: 140, life: 0.26 }),
    fx(0.1, 'burst', { tid: 1, pal: 'fire', R: 64, n: 13, hit: HIT({ r: 1.8, st: ['burn', 1] }) }),
    fx(0.1, 'stomp', { at: 't2.feet', pal: 'fire', scale: 1.2, hot: '#ff7a1a' }),
    fx(0.12, 'smoke', { at: 't2.feet', n: 5, tint: '#ffd27a|#3a2418', size: 56, spd: 60, life: 0.9, rise: 36 }),
    fx(0.1, 'embers', { at: 't2', n: 8, spd: 180, up: 200 }),
    ['shake', 0.1, { amp: 6, dur: 0.2 }]], { char: 'rabbit' });

  // กระสุนน้ำแข็ง: an ice round shatters into five icicles that fly on
  tl(285, 'a1', '_bow', 'ice', [
    SHOT(0, 't1.chest', { n: 'gem:icicle', w: 22, dur: 0.09, pal: 'ice', fc: '#bff0ff' }),
    fx(0.09, 'burst', { tid: 0, pal: 'ice', R: 34, n: 9, hit: { st: ['slow', 1] } }),
    fx(0.09, 'shards', { at: 't1', n: 8, spd: 200, up: 140 }),
    fx(0.1, 'fly', { n: 'gem:icicle', from: 't1.chest', to: 't2.chest', dur: 0.2, w: 22, turn: 1, rot: 0, trail: 'core', pal: 'ice', rep: [5, 0.01], each: k => ({ to: ['t2.chest', 't3.chest', 'front:6.5,3.4', 'front:7,1.2', 't2.head'][k] }) }),
    GHIT(0.3, 1, 'ice'), GHIT(0.31, 2, 'ice')], { char: 'rabbit' });

  // กระสุนไฟฟ้า: a shock round — the charge jumps on to two more enemies
  tl(286, 'a1', '_bow', 'bolt', [
    SHOT(0, 't1.chest', { pal: 'bolt', fc: '#f0ff7a' }),
    fx(0.09, 'burst', { tid: 0, pal: 'bolt', R: 34, n: 9, hit: { st: ['shock', 1.2] } }),
    fx(0.1, 'peng.chain', { pts: ['t1.chest', 't2.chest', 't3.chest'], gap: 0.06, life: 0.3, w: 5 }),
    GHIT(0.16, 1, 'bolt', { hit: { st: ['shock', 1] } }), GHIT(0.22, 2, 'bolt', { hit: { st: ['shock', 1] } })], { char: 'rabbit' });

  // ยิงสไนเปอร์: a red sight line and a crosshair lock on for a second — one huge piercing shot through everything
  tl(287, 'a3', '_bow', 'gold', [
    fx(-0.95, 'art', { n: 'rab:reticle', at: 't3.chest', follow: 't3', w: 30, life: 1.05, pop: 0.35, s0: 2.4, s1: 1, spin: 1.2, fi: 0.08, fo: 0.06 }),
    fx(-0.95, 'beam', { from: 'hand_b', to: 't3.chest', w: 2.4, grow: 0.2, hold: 0.7, fade: 0.05, pal: 'rage' }),
    fx(-0.9, 'gather', { at: 'hand_b', pal: 'gold', life: 0.9, n: 16, rad: 40, R1: 8 }),
    SHOT(0, 'front:9,2.2', { dur: 0.09, w: 26, fw: 50, tw: 4, tl: 0.7 }),
    fx(0, 'beam', { from: 'hand_b', to: 'front:9,2.2', w: 10, grow: 0.03, hold: 0.06, fade: 0.16, pal: 'gold' }),
    fx(0.03, 'burst', { tid: 0, pal: 'gold', R: 36, n: 8, hit: ALL({ knock: 0.6 }) }),
    fx(0.05, 'burst', { tid: 1, pal: 'gold', R: 32, n: 7 }),
    fx(0.07, 'burst', { tid: 2, pal: 'gold', R: 40, n: 9 }),
    ['shake', 0, { amp: 10, dur: 0.25 }]], { char: 'rabbit', stop: 0.12, pre: 0.95 });

  // ---- throw ----
  // มีดดาวกระจาย: six glowing knives fan out
  tl(288, 'a2', 'throw', 'mana', [
    KNIFE(0, 't2.chest', { pal: 'mana', trail: 'star', dur: 0.16, w: 36, rep: [6, 0.015], each: k => ({ to: ['t1.chest', 't2.chest', 't3.chest', 't1.head', 't2.head', 'front:6,0.8'][k] }) }),
    GHIT(0.16, 0, 'mana'), GHIT(0.17, 1, 'mana'), GHIT(0.18, 2, 'mana')], { char: 'cat' });

  // อาวุธเงาวนกลับ: a shadow blade spins out like a boomerang and comes back
  tl(289, 'a2', '', 'shadow', [
    fx(0, 'fly', { n: 'gem:swordS', from: 'hand', to: 'front:6.5,1.8', dur: 0.3, w: 20, spin: 22, trail: 'star', pal: 'shadow', hold: 0, fo: 0.02 }),
    fx(0.3, 'fly', { n: 'gem:swordS', from: 'front:6.5,1.8', to: 'hand', dur: 0.3, w: 20, spin: 22, trail: 'star', pal: 'shadow', hold: 0, fo: 0.06 }),
    GHIT(0.1, 0, 'shadow', { R: 28, n: 7 }), GHIT(0.2, 1, 'shadow', { R: 28, n: 7 }), GHIT(0.5, 0, 'shadow')], { char: 'mint' });

  // โล่ขว้างแตก: the shield is hurled spinning — it breaks on the enemy and its plates fly at the others
  tl(290, 'a2', '_sh', 'steel', [
    fx(0, 'fly', { n: 'wolf:shieldS', from: 'hand_b', to: 't1.chest', dur: 0.18, w: 34, spin: 18, trail: 'core', pal: 'steel' }),
    fx(0.18, 'flare', { at: 't1.chest', pal: 'steel', size: 70, life: 0.2 }),
    fx(0.18, 'burst', { tid: 0, pal: 'steel', R: 40, n: 10, hit: {} }),
    fx(0.2, 'fly', { n: 'jag:plate0', from: 't1.chest', to: 't2.chest', dur: 0.22, arc: 30, w: 16, spin: 14, pal: 'steel', rep: [4, 0.02], each: k => ({ to: ['t2.chest', 't3.chest', 't2.head', 'front:6,0.4'][k], n: k % 2 ? 'jag:plate1' : 'jag:plate0', arc: [30, 50, 20, 40][k] }) }),
    GHIT(0.42, 1, 'steel'), GHIT(0.43, 2, 'steel')], { char: 'shark' });

  // ระเบิดขวด: a fire bottle shatters into flames and leaves the ground burning
  tl(291, 'a2', 'throw', 'fire', [
    fx(0, 'rab.bottle', { n: 'rab:vialR', from: 'hand', to: 't2.feet', dur: 0.4, arc: 70, w: 18, pal: 'fire', crown: 'croc:splashR', cw: 56, r1: 70 }),
    fx(0.4, 'flare', { at: 't2.feet', pal: 'fire', size: 120, life: 0.24 }),
    fx(0.4, 'burst', { tid: 1, z: 8, pal: 'fire', R: 56, n: 12, hit: HIT({ r: 1.6, st: ['burn', 1.5] }) }),
    fx(0.42, 'firefield', { at: 't2.feet', R: 52, life: 3, pal: 'fire' })], { char: 'cat' });

  // ---- fire magic ----
  // ระเบิดเพลิง: a big fireball flies and explodes
  tl(292, 'a1', '_st', 'fire', [
    fx(-0.25, 'gather', { at: 'tip', pal: 'fire', life: 0.25, n: 12, rad: 40 }),
    fx(0, 'orbshot', { from: 'tip', to: 't2.chest', dur: 0.3, R: 12, pal: 'fire', n: 'cat:flame0', w: 36, emb: 24, boom: 120, sparks: 10 }),
    fx(0.3, 'burst', { tid: 1, pal: 'fire', R: 66, n: 14, hit: HIT({ r: 1.8, knock: 0.4, st: ['burn', 1.5] }) }),
    fx(0.3, 'stomp', { at: 't2.feet', pal: 'fire', scale: 1.2, hot: '#ff7a1a' }),
    fx(0.32, 'smoke', { at: 't2.feet', n: 5, tint: '#ffd27a|#3a2418', size: 56, spd: 60, life: 0.9, rise: 36 }),
    ['shake', 0.3, { amp: 7, dur: 0.22 }]], { char: 'monkey' });

  // รั้วไฟ: a wall of fire rises in a 6 m line and burns for 4 s
  tl(293, 'a3', '_st', 'fire', [
    fx(-0.2, 'gather', { at: 'tip', pal: 'fire', life: 0.2, n: 10, rad: 36 }),
    fx(0, 'gem.firewall', { from: 'front:1.6,0', to: 'front:7.6,0', n: 9, life: 4, w: 26, h: 34 }),
    ['hit', 0.2, { ids: [0, 1, 2], hit: { st: ['burn', 1.5] }, rep: [6, 0.65] }]], { char: 'monkey' });

  // ฝนอุกกาบาต: flaming rocks fall slanting out of the sky onto the enemies for 2 s
  tl(294, 'a3', '_st', 'lava', [
    fx(-0.2, 'gather', { at: 'tip', pal: 'lava', life: 0.2, n: 10, rad: 36 }),
    fx(0, 'flat', { n: 'bas:ringR', at: 't2.feet', w: 190, life: 3.4, fi: 0.2, fo: 0.5, spin: 0.4, s0: 0.5, s1: 1, a: 0.7 }),
    fx(0, 'gem.meteor', { at: 't2.feet', lead: 0.45, w: 32, rep: [8, 0.36], each: k => ({ at: ['t2.feet', 't3.feet', 't1.feet', 't2.feet', 't3.feet', 't1.feet', 't2.feet', 't3.feet'][k], ox: [-6, 4, 0, 8, -4, 6, -8, 2][k], oy: [4, -6, 8, -4, 6, -8, 2, 0][k], sl: [70, 60, 80, 50, 75, 65, 85, 55][k] }) }),
    fx(0.45, 'burst', { tid: 1, z: 8, pal: 'lava', R: 30, n: 7, hit: { r: 1, knock: 0.4 }, rep: [8, 0.36], each: k => ({ tid: [1, 2, 0, 1, 2, 0, 1, 2][k] }) }),
    ['shake', 0.45, { amp: 9, dur: 2.6 }]], { char: 'monkey' });

  // พ่นไฟ: a flamethrower — a cone of fire streams from the staff while he holds it
  tl(295, 'a1', '_st', 'fire', [
    fx(-0.05, 'gem.breath', { from: 'tip', life: 1.1, len: 80 }),
    ['hit', 0.1, { ids: [0, 1], hit: { st: ['burn', 1.5] }, rep: [4, 0.25] }]], { char: 'monkey' });

  // ---- ice magic ----
  // ลิ่มน้ำแข็ง: a great icicle flies straight through the line
  tl(296, 'a1', '_st', 'ice', [
    fx(-0.2, 'gather', { at: 'tip', pal: 'ice', life: 0.2, n: 12, rad: 36 }),
    fx(0, 'fly', { n: 'gem:icicle', from: 'tip', to: 'front:8.6,1.6', dur: 0.34, w: 70, turn: 1, rot: 0, trail: 'star', pal: 'ice', hold: 0, fo: 0.04 }),
    GHIT(0.08, 0, 'ice', { R: 32, n: 8, hit: { st: ['slow', 1] } }), GHIT(0.15, 1, 'ice', { R: 32, n: 8, hit: { st: ['slow', 1] } }), GHIT(0.22, 2, 'ice', { R: 32, n: 8, hit: { st: ['slow', 1] } }),
    fx(0.08, 'shards', { at: 't1', n: 5 })], { char: 'penguin' });

  // วงน้ำแข็งแตก: crystals of ice burst up in a ring round him, the floor freezes
  tl(297, 'a3', '_st', 'ice', [
    fx(-0.25, 'gather', { at: 'tip', pal: 'ice', life: 0.25, n: 14, rad: 44 }),
    fx(0, 'peng.crystals', { at: 'feet', cnt: 8, R: 62, w: 46, life: 0.9, gap: 0.02 }),
    fx(0, 'ring', { pal: 'ice', r0: 20, r1: 110, w: 7, life: 0.45, segs: 6 }),
    fx(0, 'peng.frostfloor', { at: 'feet', R: 84, life: 1.6 }),
    fx(0.02, 'flare', { at: 'chest', pal: 'ice', size: 56, life: 0.16 }),
    fx(0.04, 'burst', { tid: 0, pal: 'ice', R: 30, n: 8, hit: HIT({ r: 3.4, st: ['slow', 1.5], tint: 'ice' }) })], { char: 'penguin' });

  // คลื่นเย็น: a cold wave rolls out — icy rings, a frozen floor under the first enemy, snow
  tl(298, 'a2', '_st', 'ice', [
    fx(-0.05, 'flare', { at: 'tip', pal: 'ice', size: 50, life: 0.2 }),
    fx(0, 'wave', { at: 'chest', pal: 'ice', n: 3, gap: 0.08, r0: 20, r1: 130, life: 0.5, w: 7, dir: 1 }),
    fx(0.06, 'peng.frostfloor', { at: 't1.feet', R: 50, life: 1.0 }),
    fx(0.06, 'shards', { at: 't1', n: 6 }),
    ['hit', 0.1, { ids: [0], hit: { st: ['slow', 1.2] } }], ['hit', 0.18, { ids: [1], hit: { st: ['slow', 1.2] } }], ['hit', 0.26, { ids: [2], hit: { st: ['slow', 1.2] } }]], { char: 'penguin' });

  // ลมหนาววน: a cold wind circles him for 2 s — snowflakes orbit, the floor frosts over
  tl(299, 'idle', '_st', 'snow', [
    fx(0, 'peng.frostfloor', { at: 'feet', R: 78, life: 4.1 }),
    fx(0, 'orbiters', { n: 'gem:flake', cnt: 6, R: 38, z: 30, w: 12, life: 4, va: 3.4 }),
    fx(0.1, 'whirl', { at: 'feet', im: 'gem:flake', n: 8, r0: 20, r1: 46, z0: 6, z1: 60, va: 6, hold: 1.6, s: 0.6, rep: [2, 1.9] }),
    ['hit', 0.3, { ids: [0], hit: { st: ['slow', 1] }, rep: [6, 0.6] }]], { char: 'penguin' });

  // ---- lightning ----
  // สายฟ้าแลบ: a bolt leaps from the staff and bounces through three enemies
  tl(300, 'a1', '_st', 'bolt', [
    fx(-0.05, 'flare', { at: 'tip', pal: 'bolt', size: 50, life: 0.18 }),
    fx(0, 'peng.chain', { pts: ['tip', 't1.chest', 't2.chest', 't3.chest'], gap: 0.06, life: 0.3, w: 6 }),
    GHIT(0, 0, 'bolt', { hit: { st: ['shock', 1] } }), GHIT(0.06, 1, 'bolt', { hit: { st: ['shock', 1] } }), GHIT(0.12, 2, 'bolt', { hit: { st: ['shock', 1] } })], { char: 'penguin' });

  // หิ่งห้อยไฟฟ้า: five electric fireflies zigzag out and zap whoever they reach
  tl(301, 'a1', '_st', 'bolt', [
    fx(0, 'gem.flies', { from: 'tip', tos: ['t1.chest', 't2.chest', 't3.chest', 't1.head', 't2.head'], n: 5, dur: 0.45, gap: 0.08 }),
    fx(0.45, 'burst', { tid: 0, pal: 'bolt', R: 18, n: 4, life: 0.14, hit: { st: ['shock', 0.8] }, rep: [5, 0.08], each: k => ({ tid: [0, 1, 2, 0, 1][k] }) })], { char: 'penguin' });

  // เมฆคะนอง: a storm cloud drifts over the field and strikes each enemy it passes
  tl(302, 'a3', '_st', 'ink', [
    fx(0, 'art', { n: 'lion:storm', at: 'front:1.2,4.4', w: 120, life: 2.8, vx: 59, pop: 0.2, s0: 0.5, fo: 0.4 }),
    fx(0.7, 'strike', { at: 't1.feet', tid: 0, h: 120, w: 6, lite: 1, hit: { st: ['shock', 1] } }),
    fx(1.4, 'strike', { at: 't2.feet', tid: 1, h: 120, w: 6, lite: 1, hit: { st: ['shock', 1] } }),
    fx(2.1, 'strike', { at: 't3.feet', tid: 2, h: 120, w: 6, lite: 1, hit: { st: ['shock', 1] } })], { char: 'penguin' });

  // ฟ้าผ่าสามจุด: warning rings under the three nearest, a cloud gathers — then three bolts fall together
  tl(303, 'a3', '_st', 'bolt', [
    fx(0, 'flat', { n: 'bas:ringT', at: 't1.feet', w: 54, life: 2.05, fi: 0.1, fo: 0.1, spin: 2, s0: 1.4, s1: 0.8, pulse: 0.3, rep: [3, 0], each: k => ({ at: ['t1.feet', 't2.feet', 't3.feet'][k] }) }),
    fx(0.9, 'art', { n: 'lion:storm', at: 'sky:4.6,5.4', w: 220, life: 1.5, pop: 0.3, s0: 0.5, fo: 0.3 }),
    fx(1.4, 'glints', { at: 'sky:4.6,5', pal: 'bolt', n: 5, r: 60, life: 0.5 }),
    fx(2, 'strike', { at: 't1.feet', tid: 0, h: 170, w: 9, lite: 2, hit: { st: ['shock', 1.5], lift: 0.3 } }),
    fx(2, 'strike', { at: 't2.feet', tid: 1, h: 170, w: 9, lite: 2, hit: { st: ['shock', 1.5], lift: 0.3 } }),
    fx(2, 'strike', { at: 't3.feet', tid: 2, h: 170, w: 9, lite: 2, hit: { st: ['shock', 1.5], lift: 0.3 } }),
    ['shake', 2, { amp: 12, dur: 0.3 }]], { char: 'penguin' });

  // ---- poison & earth ----
  // เมฆพิษ: a poison bubble bursts into a cloud that hangs over the enemy and drips venom
  tl(304, 'a1', '_st', 'poison', [
    fx(0, 'orbshot', { from: 'tip', to: 't2.head', dur: 0.36, arc: 40, R: 8, pal: 'poison', n: 'sheep:bubV', w: 20, boom: 60, sparks: 6 }),
    CLOUD(0.36, 't2.head', { n: 5, size: 56, spd: 18, life: 1.4, rise: 6, rep: [3, 0.55] }),
    fx(0.5, 'debris', { at: 't2.head', ns: ['jag:vdrop'], cnt: 3, w: 8, spd: 20, up: 0, grav: 300, life: 0.8, rep: [4, 0.4] }),
    ['hit', 0.6, { ids: [1], hit: { st: ['poison', 1] }, rep: [4, 0.5] }]], { char: 'monkey' });

  // ดูดชีวา: a blood tether — red orbs flow back along it into him, he heals
  tl(305, 'a1', '_st', 'blood', [
    fx(0, 'beam', { from: 'tip', to: 't1.chest', w: 8, grow: 0.08, hold: 3.7, fade: 0.25, pal: 'blood' }),
    fx(0.1, 'orb', { tid: 0, n: 2, rep: [10, 0.38] }),
    fx(0.1, 'burst', { tid: 0, pal: 'blood', R: 24, n: 6, life: 0.16, hit: { st: ['bleed', 1] }, rep: [8, 0.5] }),
    fx(0.6, 'plus', { n: 3, rep: [3, 1.2] }),
    ['heal', 0.6, { at: 'feet', amount: 40, rep: [3, 1.2] }]], { char: 'monkey' });

  // พิษต่อทอด: the poisoned enemy falls — a skull, and the poison leaps along green threads to its neighbours
  tl(306, 'a1', '_st', 'poison', [
    CLOUD(-0.3, 't1', { n: 3, size: 40 }),
    fx(0, 'art', { n: 'wolf:skull', at: 't1.top', follow: 't1', w: 26, life: 0.7, pop: 0.14, s0: 0.3, fo: 0.3, vz: 20 }),
    fx(0, 'burst', { tid: 0, pal: 'poison', R: 40, n: 10 }),
    fx(0.1, 'beam', { from: 't1.chest', to: 't2.chest', w: 6, grow: 0.12, hold: 0.15, fade: 0.2, pal: 'poison' }),
    fx(0.1, 'beam', { from: 't1.chest', to: 't3.chest', w: 6, grow: 0.15, hold: 0.15, fade: 0.2, pal: 'poison' }),
    fx(0.3, 'burst', { tid: 1, pal: 'poison', R: 30, n: 8 }), fx(0.32, 'burst', { tid: 2, pal: 'poison', R: 30, n: 8 }),
    VENOM(0.3, 't2', 4), VENOM(0.32, 't3', 4),
    ['status', 0.3, { ids: [1, 2], kind: 'poison', life: 2 }]], { char: 'monkey' });

  // หนามหินพุ่ง: stone spikes burst out of the ground one after another along a line and throw the enemies up
  tl(307, 'a2', '_st', 'earth', [
    fx(0, 'rise', { n: 'gem:spike', at: 'front:1.4', w: 20, up: 0.1, hold: 0.45, sink: 0.25, stones: 2, rep: [7, 0.05], each: k => ({ at: 'front:' + (1.4 + k * 0.85).toFixed(2), w: 18 + k * 2, rot: (k % 2 ? 0.12 : -0.1) }) }),
    ['hit', 0.12, { ids: [0], hit: { lift: 0.5 } }], ['hit', 0.22, { ids: [1], hit: { lift: 0.5 } }], ['hit', 0.32, { ids: [2], hit: { lift: 0.5 } }]], { char: 'monkey' });

  // ---- summons ----
  // ตุ๊กตาไม้: a voodoo doll springs up out of the ground and its taunting rings pull every enemy's eyes
  tl(308, 'a1', '_st', 'wood', [
    fx(0, 'rise', { n: 'gem:doll', at: 'front:1.5', w: 30, up: 0.2, hold: 1.9, sink: 0.3, stones: 2, ay: 0.98 }),
    fx(0.25, 'sound', { at: 'front:1.5,1.4', pal: 'rage', n: 3, r0: 10, r1: 60, life: 0.5, rep: [3, 0.6] }),
    ['status', 0.15, { at: 'tAll', kind: 'taunt', life: 2 }]], { char: 'monkey' });

  // ป้อมยิงไม้: a little wooden ballista drops in and shoots bolts at the nearest enemy
  tl(309, 'a1', '_st', 'wood', [
    fx(0, 'gem.tower', { art: 'gem:ballista', tip: [73, 21], foot: 51, w: 54, at: 'front:1.65', life: 2.6, every: 0.6, first: 0.5, tos: ['t1.chest'], sn: 'x:arrow', sw: 34, dur: 0.12, flash: 0, tracer: 0, pal: 'steel' }),
    fx(0.62, 'burst', { tid: 0, pal: 'steel', R: 24, n: 6, life: 0.16, hit: {}, rep: [4, 0.6] })], { char: 'monkey' });

  // ภูตกระดูก: three skeleton warriors climb out of a violet ring and cut at the enemy
  tl(310, 'a3', '_st', 'bone', [
    fx(-0.1, 'flat', { n: 'bas:ringV', at: 'front:1.9', w: 120, life: 1.2, fi: 0.1, fo: 0.5, spin: 0.8, s0: 0.4, s1: 1 }),
    fx(0, 'rise', { n: 'gem:skel', at: 'front:1.25', w: 30, up: 0.3, hold: 1.9, sink: 0.3, stones: 3 }),
    fx(0.12, 'rise', { n: 'gem:skel', at: 'front:1.95', w: 30, up: 0.3, hold: 1.8, sink: 0.3, stones: 3 }),
    fx(0.24, 'rise', { n: 'gem:skel', at: 'front:2.55', w: 30, up: 0.3, hold: 1.7, sink: 0.3, stones: 3 }),
    fx(0.7, 'line', { tid: 0, pal: 'bone', len: 46, ang: -0.6, w: 3.5, hit: {}, rep: [3, 0.6], each: k => ({ ang: [-0.6, 0.7, -0.2][k] }) }),
    fx(0.7, 'burst', { tid: 0, pal: 'bone', R: 22, n: 5, life: 0.16, rep: [3, 0.6] })], { char: 'monkey' });

  // ผีพุ่งไต้: three fire spirits swoop out and burn the enemies
  tl(311, 'a1', '_st', 'fire', [
    fx(-0.2, 'gather', { at: 'tip', pal: 'fire', life: 0.2, n: 10, rad: 34 }),
    fx(0, 'orbshot', { from: 'tip', to: 't1.chest', dur: 0.5, R: 7, pal: 'fire', n: 'gem:wispF', w: 26, emb: 14, arc: 40, boom: 60, sparks: 6, rep: [3, 0.12], each: k => ({ to: ['t1.chest', 't2.chest', 't3.chest'][k], arc: [40, 70, 30][k] }) }),
    GHIT(0.5, 0, 'fire', { R: 30, n: 8, hit: { st: ['burn', 1.5] } }), GHIT(0.62, 1, 'fire', { R: 30, n: 8, hit: { st: ['burn', 1.5] } }), GHIT(0.74, 2, 'fire', { R: 30, n: 8, hit: { st: ['burn', 1.5] } })], { char: 'monkey' });

  // ยักษ์ธาตุ: a fire golem rises from a burning ring and throws fireballs; its heat wraps him in a fire aura
  tl(312, 'a3', '_st', 'fire', [
    fx(-0.1, 'flat', { n: 'bas:ringR', at: 'front:1.7', w: 120, life: 1.0, fi: 0.1, fo: 0.4, spin: 1, s0: 0.4, s1: 1 }),
    fx(0, 'gem.tower', { art: 'gem:golem', mode: 'rise', tip: [56, 50], foot: 75, w: 64, at: 'front:1.7', life: 2.8, every: 1.0, first: 0.8, tos: ['t1.chest', 't2.chest'], shot: 'orb', sn: 'cat:flame0', sw: 22, R: 8, pal: 'fire', emb: 14, dur: 0.3, arc: 20, boom: 70, sparks: 8, smoke: '#ffd27a|#3a2418' }),
    GHIT(1.1, 0, 'fire', { R: 34, n: 9 }), GHIT(2.1, 1, 'fire', { R: 34, n: 9 }),
    fx(0.2, 'aura', { pal: 'fire', life: 2.2, sigil: 'bas:ringR', w: 100, R: 26, Ht: 90 })], { char: 'monkey' });

  // อาวุธลอยฟ้า: swords rise and hover over his shoulders, then take turns to dart at the enemies and fly back
  tl(313, 'a1', '_st', 'steel', [
    fx(-0.1, 'flare', { at: 'chest', pal: 'steel', size: 60, life: 0.2 }),
    fx(0, 'gem.blades', { n: 3, w: 11, life: 2.6, every: 0.5, first: 0.6, tids: [0, 1, 0, 2], pal: 'steel', ground: 1 }),
    fx(0.7, 'burst', { tid: 0, pal: 'steel', R: 20, n: 5, life: 0.16, hit: {}, rep: [4, 0.5], each: k => ({ tid: [0, 1, 0, 2][k] }) })], { char: 'monkey' });

  // ---- auras: a sign turns under him, a light ribbon climbs, motes rise ----
  // ใจสู้: a red war sign, a battle cry, the red chevrons of power
  tl(314, 'idle', '_st', 'rage', [
    fx(-0.1, 'aura', { pal: 'rage', life: 2.2, sigil: 'bas:ringR', w: 110, R: 28, Ht: 100 }),
    fx(0, 'sound', { at: 'head', pal: 'rage', n: 3, r0: 10, r1: 70, life: 0.5 }),
    fx(0.2, 'art', { n: 'rab:upF', at: 'top', w: 22, life: 1, pop: 0.16, s0: 0.3, fo: 0.4, vz: 22 }),
    fx(0.1, 'embers', { at: 'feet', n: 6, spd: 40, up: 120 })], { char: 'sheep', aura: 1 });
  // กายเหล็ก: a steel shield shines over him, an iron ring closes round his feet
  tl(315, 'idle', '_st', 'steel', [
    fx(-0.1, 'aura', { pal: 'steel', life: 2.2, sigil: 'bas:ringG', w: 110, R: 28, Ht: 90 }),
    fx(0.1, 'art', { n: 'wolf:shieldS', at: 'top', w: 26, life: 1.2, pop: 0.16, s0: 0.3, fo: 0.4, vz: 10 }),
    fx(0.1, 'ring', { pal: 'steel', r0: 50, r1: 30, w: 6, life: 0.4, segs: 6 }),
    fx(0.15, 'glints', { at: 'chest', pal: 'steel', n: 5, r: 34, life: 0.6 })], { char: 'sheep', aura: 1 });
  // ฝีเท้าลม: a teal wind sign, leaves whirl up round him, chevrons of speed
  tl(316, 'idle', '_st', 'wind', [
    fx(-0.1, 'aura', { pal: 'wind', life: 2.2, sigil: 'bas:ringT', w: 110, R: 28, Ht: 100 }),
    fx(0, 'whirl', { at: 'feet', im: 'axo:leaf0', n: 10, r0: 20, r1: 44, z0: 6, z1: 70, va: 8, hold: 1.2, s: 0.8 }),
    fx(0.2, 'art', { n: 'rab:up', at: 'top', w: 22, life: 1, pop: 0.16, s0: 0.3, fo: 0.4, vz: 30 })], { char: 'sheep', aura: 1 });
  // ไอร้อน: a fire sign, little flames lick round his feet, embers
  tl(317, 'idle', '_st', 'fire', [
    fx(-0.1, 'aura', { pal: 'fire', life: 2.2, sigil: 'bas:ringR', w: 110, R: 28, Ht: 90 }),
    fx(0, 'flames', { life: 2, every: 0.09, r0: 10, r1: 22, h: 26, s: 0.7 }),
    fx(0.1, 'embers', { at: 'feet', n: 8, spd: 40, up: 140 })], { char: 'sheep', aura: 1 });
  // ไอเย็น: an ice sign, the floor frosts, snowflakes whirl
  tl(318, 'idle', '_st', 'ice', [
    fx(-0.1, 'aura', { pal: 'ice', life: 2.2, sigil: 'bas:ringT', w: 110, R: 28, Ht: 90 }),
    fx(0, 'peng.frostfloor', { at: 'feet', R: 56, life: 2.2 }),
    fx(0.1, 'whirl', { at: 'feet', im: 'gem:flake', n: 8, r0: 20, r1: 40, z0: 6, z1: 70, va: 5, hold: 1.4, s: 0.6 })], { char: 'sheep', aura: 1 });
  // ใจนิ่ง: a calm violet sign, a small moon over his head, mana motes drift into him
  tl(319, 'idle', '_st', 'mana', [
    fx(-0.1, 'aura', { pal: 'mana', life: 2.2, sigil: 'bas:ringV', w: 110, R: 28, Ht: 100 }),
    fx(0.1, 'art', { n: 'kit:moonF', at: 'top', dz: 8, w: 20, life: 1.6, pop: 0.2, s0: 0.3, fo: 0.4, a: 0.9 }),
    fx(0.2, 'motes', { at: 'chest', n: 5, pal: 'mana' })], { char: 'sheep', aura: 1 });
  // ม่านพลัง: a dream sign and a violet dome of force over him
  tl(320, 'idle', '_st', 'dream', [
    fx(-0.1, 'aura', { pal: 'dream', life: 2.2, sigil: 'bas:ringV', w: 110, R: 28, Ht: 90, helix: false }),
    fx(0.1, 'art', { n: 'gem:domeV', at: 'feet', w: 96, life: 2.0, pop: 0.2, s0: 0.4, fo: 0.4, a: 0.55, ay: 0.9 }),
    fx(0.15, 'glints', { at: 'chest', pal: 'dream', n: 6, r: 40, life: 0.6 })], { char: 'sheep', aura: 1 });
  // หลบไหล: a mint sign, leaves, and his afterimages slip left and right
  tl(321, 'idle', '_st', 'mint', [
    fx(-0.1, 'aura', { pal: 'mint', life: 2.2, sigil: 'axo:sigil', w: 110, R: 28, Ht: 90 }),
    fx(0, 'whirl', { at: 'feet', im: 'axo:leaf1', n: 8, r0: 20, r1: 40, z0: 6, z1: 60, va: 7, hold: 1, s: 0.7 }),
    ['ghost', 0.3, { from: 'front:-0.9', to: 'front:-0.9', n: 1, life: 0.5, pal: 'mint', a: 0.45 }],
    ['ghost', 0.8, { from: 'front:0.9', to: 'front:0.9', n: 1, life: 0.5, pal: 'mint', a: 0.45 }]], { char: 'sheep', aura: 1 });

  // ---- curses: a rune is thrown onto the enemies, its sign burns on the ground and a mark hangs over each of them ----
  const CURSE = (rune, ring, pal, mark, st) => [
    fx(0, 'fly', { n: rune, from: 'tip', to: 't2.feet', dur: 0.3, arc: 50, w: 18, spin: 10, trail: 'star', pal }),
    fx(0.3, 'flat', { n: ring, at: 't2.feet', w: 170, life: 2.1, fi: 0.15, fo: 0.5, spin: 0.5, s0: 0.3, s1: 1 }),
    fx(0.3, 'flare', { at: 't2.feet', pal, size: 80, life: 0.22 }),
    MARKS(0.4, mark),
    ['status', 0.4, { at: 'tAll', kind: st, life: 2 }]];
  tl(322, 'a1', '_st', 'blood', CURSE('wolf:runeR0', 'bas:ringR', 'blood', 'wolf:shieldX', 'crack'), { char: 'penguin' });
  tl(323, 'a1', '_st', 'ice', CURSE('wolf:runeB0', 'bas:ringT', 'ice', 'gem:hourglass', 'slow'), { char: 'penguin' });
  tl(324, 'a1', '_st', 'dream', CURSE('gem:runeV', 'bas:ringV', 'dream', 'gem:orbCrack', 'weak'), { char: 'penguin' });
  tl(325, 'a1', '_st', 'steel', CURSE('wolf:runeG0', 'bas:ringG', 'steel', 'gem:swordBroken', 'dull'), { char: 'penguin' });

  // ---- movement ----
  // กระโดด: a long leap and a heavy landing
  tl(326, 'a3', '', 'phys', [
    ['dash', -0.35, { dx: 2.9, dy: 1.6, dur: 0.38, hold: 0.3, back: 0.35, lines: false }],
    fx(-0.35, 'dust', { at: 'feet', n: 4, size: 36, spd: 80 }),
    fx(0.03, 'stomp', { at: 'front:0', pal: 'phys', scale: 1.4 }),
    fx(0.03, 'burst', { tid: 0, z: 8, pal: 'phys', R: 40, n: 10, hit: HIT({ r: 2, knock: 0.3 }) }),
    fx(0.03, 'flare', { at: 'front:0', pal: 'phys', size: 80, life: 0.2 }),
    ['shake', 0.03, { amp: 9, dur: 0.2 }]], { char: 'ninja' });
  // วาร์ปสั้น: a flash of mana, he blinks 5 m ahead
  tl(327, 'idle', '', 'mana', [
    fx(0, 'flare', { at: 'chest', pal: 'mana', size: 70, life: 0.25 }),
    fx(0, 'glints', { at: 'chest', pal: 'mana', n: 8, r: 36, life: 0.5 }),
    ['dash', 0.02, { dx: 3, dur: 0.06, hold: 0.7, back: 0.3, lines: false }],
    ['ghost', 0.02, { from: [0, 0], to: [720, 0], n: 3, life: 0.35 }],
    fx(0.1, 'flare', { at: 'front:0,1.2', pal: 'mana', size: 70, life: 0.25 }),
    fx(0.1, 'ring', { at: 'front:0', pal: 'mana', r0: 8, r1: 60, w: 5, life: 0.35, segs: 4 })], { char: 'ninja' });
  // พุ่ง: a wind dash straight through them
  tl(328, 'run', '', 'wind', [
    ['dash', 0, { dx: 4.2, dur: 0.22, hold: 0.4, back: 0.35, lines: false }],
    ['ghost', 0.05, { from: [0, 0], to: [800, 0], n: 3, life: 0.3 }],
    fx(0, 'streak', { from: 'feet', to: 'front:4.2', z: 30, w: 12, life: 0.3, pal: 'wind' }),
    fx(0, 'dust', { at: 'feet', n: 4, size: 32, spd: 80, dir: 3.14, spread: 0.5 }),
    fx(0.05, 'art', { n: 'dra:windT', at: 'front:2,1.2', w: 60, life: 0.3, pop: 0.08, s0: 0.5, fo: 0.2 })], { char: 'ninja' });
  // วาร์ปทิ้งถ่าน: he blinks ahead in a burst of embers and leaves a trail of fire behind him
  tl(329, 'idle', '', 'ember', [
    fx(0, 'flare', { at: 'chest', pal: 'fire', size: 80, life: 0.25 }),
    fx(0, 'embers', { at: 'chest', n: 10, spd: 160, up: 140 }),
    ['dash', 0.02, { dx: 3.2, dur: 0.06, hold: 0.9, back: 0.3, lines: false }],
    ['ghost', 0.02, { from: [0, 0], to: [768, 0], n: 3, life: 0.35 }],
    fx(0.04, 'gem.firewall', { from: 'feet', to: [768, 0], n: 6, life: 3, w: 18, h: 22 }),
    fx(0.1, 'flare', { at: 'front:0,1.2', pal: 'fire', size: 70, life: 0.22 })], { char: 'ninja' });
  // กลิ้งฟัน: a rolling spin through the enemies, cutting as he goes
  tl(330, 'a2', '', 'steel', [
    ['dash', -0.2, { dx: 3.4, dur: 0.3, hold: 0.25, back: 0.3, lines: false }],
    fx(-0.2, 'dust', { at: 'feet', n: 5, size: 30, spd: 80, dir: 3.14, spread: 0.6 }),
    fx(-0.07, 'arc', { shape: 'flat', a0: -3.1, a1: 3.1, R: 56, W: 14, dx: 0, lead: 0.02, sweep: 0.1, fade: 0.1, pal: 'steel', follow: 1, z: 22, rep: [2, 0.1] }),
    fx(0, 'line', { tid: 0, pal: 'steel', len: 54, ang: 0.15, w: 3.5, hit: HIT({ r: 1 }) })], { char: 'ninja' });

  // ---- traps & turrets ----
  // หลุมถ่านแดง: a lump of embers lands and the coals glow — then it bursts into flame and the ground keeps burning
  tl(331, 'a1', 'throw', 'ember', [
    fx(0, 'orbshot', { from: 'hand', to: 't1.feet', dur: 0.3, arc: 40, R: 6, pal: 'ember', emb: 16, boom: 30, sparks: 4 }),
    fx(0.3, 'flat', { n: 'gem:coals', at: 't1.feet', w: 64, life: 2.3, fi: 0.1, fo: 0.4, spin: 0, s0: 0.4, s1: 1, pulse: 0.3 }),
    fx(0.55, 'flare', { at: 't1.feet', pal: 'fire', size: 130, life: 0.26 }),
    fx(0.55, 'burst', { tid: 0, z: 6, pal: 'fire', R: 56, n: 12, hit: { st: ['burn', 1.5] } }),
    fx(0.55, 'stomp', { at: 't1.feet', pal: 'fire', scale: 1, hot: '#ff7a1a' }),
    fx(0.6, 'firefield', { at: 't1.feet', R: 44, life: 4, pal: 'fire' }),
    ['shake', 0.55, { amp: 8, dur: 0.2 }]], { char: 'lizard' });
  // กับดักฟันเหล็ก: a bear trap is tossed under the enemy and snaps shut round its legs
  tl(332, 'a1', 'throw', 'steel', [
    fx(0, 'fly', { n: 'jag:trap', from: 'hand', to: 't1.feet', dur: 0.3, arc: 40, w: 30, spin: 8, pal: 'steel' }),
    fx(0.3, 'gem.trap', { tid: 0, snap: 0.45, hold: 1.5, w: 40 }),
    ['status', 0.45, { ids: [0], kind: 'bind', life: 2 }],
    ['hit', 0.45, { ids: [0], hit: { st: ['bind', 2] } }]], { char: 'lizard' });
  // ระเบิดฝังดิน: three mines pop up under the enemies, their lights blink — then all three blow at once
  tl(333, 'a1', 'throw', 'fire', [
    fx(0, 'art', { n: 'gem:mine', at: 't1.feet', w: 32, life: 0.85, pop: 0.12, s0: 0.3, fo: 0.05, ay: 0.85, rep: [3, 0.06], each: k => ({ at: ['t1.feet', 't2.feet', 't3.feet'][k] }) }),
    fx(0.3, 'glints', { at: 't1.feet', pal: 'rage', n: 2, r: 8, life: 0.3, rep: [3, 0.15] }),
    ['text', 0.5, { at: 'top', txt: '!', size: 140 }],
    fx(0.8, 'flare', { at: 't2.feet', pal: 'fire', size: 160, life: 0.26 }),
    fx(0.8, 'burst', { tid: 0, z: 6, pal: 'fire', R: 50, n: 10, hit: { lift: 0.5 } }),
    fx(0.8, 'burst', { tid: 1, z: 6, pal: 'fire', R: 50, n: 10, hit: { lift: 0.5 } }),
    fx(0.8, 'burst', { tid: 2, z: 6, pal: 'fire', R: 50, n: 10, hit: { lift: 0.5 } }),
    fx(0.82, 'smoke', { at: 't2.feet', n: 6, tint: '#ffd27a|#3a2418', size: 60, spd: 60, life: 1.0, rise: 40 }),
    fx(0.8, 'stones', { at: 't2.feet', n: 6, spd: 200, up: 280 }),
    ['shake', 0.8, { amp: 12, dur: 0.3 }]], { char: 'lizard' });
  // ป้อมปืนกล: two little machine-gun turrets drop in and rattle away at the enemies
  tl(334, 'a1', 'throw', 'steel', [
    fx(0, 'rab.turret', { at: 'front:1.5', oy: -22, w: 50, life: 2.8, every: 0.12, first: 0.45, tos: ['t1.chest', 't2.chest', 't1.head', 't3.chest'] }),
    fx(0.2, 'rab.turret', { at: 'front:1.85', oy: 30, w: 50, life: 2.6, every: 0.12, first: 0.5, tos: ['t2.chest', 't1.chest', 't3.chest'] }),
    ['hit', 0.6, { ids: [0, 1, 2], rep: [6, 0.36] }]], { char: 'lizard' });

  // ======================= เม็ดแนว 12 หาง =======================
  // มนต์ยิ้มหวาน: a heart floats into the enemy — it blushes pink and punches its own friend
  tl(335, 'a1', '_st', 'charm', [
    fx(0, 'orbshot', { from: 'tip', to: 't1.chest', dur: 0.36, arc: 30, R: 7, pal: 'charm', n: 'sheep:heart', w: 22, rot: 0, boom: 70, sparks: 6 }),
    fx(0.36, 'burst', { tid: 0, pal: 'charm', R: 40, n: 10, hit: { st: ['charm', 2.4], tint: 'charm', tintT: 2.4 } }),
    fx(0.38, 'flo', { n: 'sheep:heart', at: 't1.head', cnt: 3, gap: 0.15, w: 12, life: 1, vz: 30, jx: 10 }),
    fx(0.6, 'fly', { n: 'gem:fistP', from: 't1.chest', to: 't2.chest', dur: 0.16, w: 26, turn: 1, rot: 0, trail: 'core', pal: 'charm' }),
    GHIT(0.76, 1, 'charm', { R: 30, n: 8 })], { char: 'cat' });
  // เชิดหุ่น: glowing strings run from his hand to the enemy's head and arms — he makes it walk and strike its friend
  tl(336, 'a1', '_st', 'dream', [
    fx(0, 'gem.strings', { tid: 0, life: 2, pal: 'dream' }),
    ['status', 0.05, { ids: [0], kind: 'puppet', life: 2 }],
    ['hit', 0.5, { ids: [0], hit: { pull: 980 } }],
    fx(0.9, 'line', { tid: 1, pal: 'phys', len: 50, ang: -0.5, w: 3.5 }),
    fx(0.9, 'burst', { tid: 1, pal: 'phys', R: 30, n: 8, hit: HIT({ r: 0.6 }) })], { char: 'cat' });
  // หัวหมุน: a dizzy swirl opens under them — stars circle every head
  tl(337, 'a3', '_st', 'dream', [
    fx(0, 'flat', { n: 'peng:voidwhirl', at: 't2.feet', w: 170, life: 1.2, fi: 0.1, fo: 0.5, spin: 3, s0: 0.3, s1: 1, a: 0.7 }),
    fx(0, 'ring', { at: 't2.feet', pal: 'dream', r0: 10, r1: 100, w: 6, life: 0.45, segs: 5 }),
    fx(0.1, 'orbiters', { n: 'peng:star', tid: 0, cnt: 4, R: 12, z: 62, w: 10, life: 1.9, va: 6 }),
    fx(0.12, 'orbiters', { n: 'peng:star', tid: 1, cnt: 4, R: 12, z: 62, w: 10, life: 1.9, va: -6 }),
    fx(0.14, 'orbiters', { n: 'peng:star', tid: 2, cnt: 4, R: 12, z: 62, w: 10, life: 1.9, va: 6 }),
    ['status', 0.1, { at: 'tAll', kind: 'confuse', life: 2 }]], { char: 'cat' });
  // ม่านตาพร่า: an ink bomb splashes into a black pool and smoke blinds everyone inside
  tl(338, 'a2', '_st', 'ink', [
    fx(0, 'orbshot', { from: 'tip', to: 't2.feet', dur: 0.32, arc: 50, R: 8, pal: 'ink', boom: 50, sparks: 4 }),
    fx(0.32, 'flat', { n: 'gem:ink', at: 't2.feet', w: 150, life: 2.2, fi: 0.15, fo: 0.5, spin: 0.08, s0: 0.4, s1: 1 }),
    fx(0.32, 'smoke', { at: 't2.feet', n: 7, tint: '#6a5a8a|#0e0a18', size: 80, spd: 60, life: 1.5, rise: 16, rep: [3, 0.6] }),
    ['status', 0.4, { at: 'tAll', kind: 'blind', life: 2 }]], { char: 'cat' });
  // สลับตำแหน่ง: a thread of light ties him to the enemy — in a flash of stars they trade places
  tl(339, 'a1', '_st', 'dream', [
    fx(-0.1, 'beam', { from: 'chest', to: 't1.chest', w: 4, grow: 0.06, hold: 0.1, fade: 0.1, pal: 'dream' }),
    fx(0.04, 'flare', { at: 'chest', pal: 'dream', size: 70, life: 0.22 }),
    fx(0.04, 'flare', { at: 't1.chest', pal: 'dream', size: 70, life: 0.22 }),
    ['dash', 0.05, { dx: 2.9, dur: 0.06, hold: 0.9, back: 0.3, lines: false }],
    ['hit', 0.05, { ids: [0], hit: { snap: 0 } }],
    fx(0.06, 'glints', { at: 't1.chest', pal: 'dream', n: 8, r: 40, life: 0.5 }),
    fx(0.06, 'debris', { at: 'chest', ns: ['peng:star'], cnt: 6, w: 9, spd: 120, up: 140, grav: 300, life: 0.7 })], { char: 'cat' });
  // ร่างลวงตา: a shimmering decoy of him stands on a violet ring and draws every attack — it shatters into stars and leaves them dizzy
  tl(340, 'a1', '_st', 'dream', [
    ['ghost', 0, { from: [360, 0], to: [360, 0], n: 1, life: 1.9, pal: 'dream', a: 0.7 }],
    fx(0, 'flat', { n: 'bas:ringV', at: 'front:1.5', w: 70, life: 1.9, fi: 0.1, fo: 0.3, spin: 1, s0: 0.4, s1: 1 }),
    fx(0, 'glints', { at: 'front:1.5,1.2', pal: 'dream', n: 6, r: 30, life: 0.6 }),
    ['status', 0.1, { at: 'tAll', kind: 'taunt', life: 1.8 }],
    fx(1.9, 'flare', { at: 'front:1.5,1.2', pal: 'dream', size: 110, life: 0.26 }),
    fx(1.9, 'debris', { at: 'front:1.5,1.2', ns: ['peng:star'], cnt: 8, w: 10, spd: 140, up: 160, grav: 300, life: 0.9 }),
    fx(1.9, 'ring', { at: 'front:1.5', pal: 'dream', r0: 10, r1: 110, w: 6, life: 0.4, segs: 5 }),
    ['status', 1.95, { at: 'tAll', kind: 'confuse', life: 1.6 }]], { char: 'cat' });
  // ลูกแก้วฝัน: a crystal ball with an eye floats beside him and keeps shooting little stars
  tl(341, 'a1', '_st', 'dream', [
    fx(0, 'gem.tower', { art: 'gem:orb', mode: 'hover', hz: 34, tip: [18, 18], foot: 42, w: 30, at: 'front:1.2', life: 2.6, every: 0.22, first: 0.4, tos: ['t1.chest', 't2.chest', 't3.chest'], shot: 'orb', sn: 'peng:star', sw: 12, R: 5, pal: 'dream', dur: 0.2, boom: 34, sparks: 3, smoke: '#e0c8ff|#6a3aa8' }),
    fx(0.6, 'burst', { tid: 0, pal: 'dream', R: 18, n: 4, life: 0.14, hit: {}, rep: [9, 0.22], each: k => ({ tid: k % 3 }) })], { char: 'cat' });
  // ขโมยท่า: he takes a punch and remembers it (an eye opens) — the attacker's shadow rises out of a dark pool, red eyes, and throws the same punch back
  tl(342, 'hurt>a1', '_st', 'ink', [
    fx(-0.15, 'fly', { n: 'gem:fistS', from: 't1.chest', to: 'chest', dur: 0.15, w: 26, turn: 1, rot: 0, trail: 'core', pal: 'shadow' }),
    fx(0, 'art', { n: 'bas:eye', at: 'top', w: 30, life: 0.6, pop: 0.14, s0: 0.3, fo: 0.25 }),
    fx(-0.4, 'flat', { h: 2, n: 'gem:ink', at: 'front:1.5', w: 80, life: 1.2, fi: 0.1, fo: 0.4, spin: 0.1, s0: 0.3, s1: 1 }),
    fx(-0.38, 'smoke', { h: 2, at: 'front:1.5', n: 4, tint: '#6a4a9a|#0e0a18', size: 50, spd: 8, life: 0.9, rise: 60 }),
    fx(-0.36, 'rise', { h: 2, n: 'jag:wisp0', at: 'front:1.5', w: 56, up: 0.2, hold: 0.55, sink: 0.25, stones: 0 }),
    fx(-0.3, 'rise', { h: 2, n: 'jag:wisp1', at: 'front:1.75', w: 40, up: 0.2, hold: 0.45, sink: 0.25, stones: 0 }),
    fx(-0.22, 'art', { h: 2, n: 'jag:eyesR', at: 'front:1.5,2.7', w: 26, life: 0.7, pop: 0.12, s0: 0.3, fo: 0.2 }),
    fx(-0.02, 'fly', { h: 2, n: 'gem:fistS', from: 'front:1.5,1.8', to: 't1.chest', dur: 0.14, w: 36, turn: 1, rot: 0, trail: 'star', pal: 'shadow' }),
    fx(0.12, 'burst', { h: 2, tid: 0, pal: 'shadow', R: 44, n: 11, hit: { knock: 0.5 } }),
    fx(0.12, 'flare', { h: 2, at: 't1.chest', pal: 'dream', size: 70, life: 0.2 })], { char: 'cat' });
  // ผีอำ: a shadow hand pins the enemy down — dark pulses drain it while he holds on
  tl(343, 'a1', '_st', 'shadow', [
    fx(0, 'beam', { from: 'hand', to: 't1.chest', w: 6, grow: 0.08, hold: 1.7, fade: 0.2, pal: 'shadow' }),
    fx(0.05, 'art', { n: 'gem:hand', at: 't1.chest', follow: 't1', w: 50, life: 1.9, pop: 0.16, s0: 0.3, fo: 0.4, rot: 2.6, a: 0.95 }),
    fx(0.1, 'smoke', { at: 't1', n: 2, tint: '#8a6ab8|#1a0e2a', size: 34, spd: 16, life: 1, rise: 30, rep: [3, 0.5] }),
    ['status', 0.05, { ids: [0], kind: 'bind', life: 1 }],
    ['status', 1, { ids: [0], kind: 'slow', life: 1 }],
    fx(0.2, 'burst', { tid: 0, pal: 'shadow', R: 26, n: 6, life: 0.18, hit: {}, rep: [4, 0.4] })], { char: 'cat', aura: 0 });
  // ค้างคาวหลอน: a cloud of bats leaves him and bites the dizzy and the blinded
  tl(344, 'idle', '_st', 'shadow', [
    fx(0, 'aura', { pal: 'shadow', life: 2.4, sigil: 'bas:ringV', w: 100, R: 26, Ht: 80, helix: false }),
    ['status', 0, { ids: [0, 1], kind: 'confuse', life: 2.4 }],
    fx(0.2, 'gem.bats', { from: 'chest', tos: ['t1.chest', 't1.head', 't1.chest'], n: 3, dur: 0.5, gap: 0.1, w: 32 }),
    fx(0.9, 'gem.bats', { from: 'chest', tos: ['t2.chest', 't2.head', 't2.chest'], n: 3, dur: 0.6, gap: 0.1, w: 32 }),
    GHIT(0.7, 0, 'shadow', { R: 20, n: 5 }), GHIT(1.5, 1, 'shadow', { R: 20, n: 5 })], { char: 'cat', aura: 1 });
  // ขยี้แผล: the enemy is already hurt in three ways — a crushing red cross tears into the wounds
  tl(345, 'a1', '_st', 'blood', [
    ['status', -0.3, { ids: [0], kind: 'poison', life: 0.6 }],
    ['status', -0.3, { ids: [0], kind: 'burn', life: 0.6 }],
    ['status', -0.3, { ids: [0], kind: 'slow', life: 0.6 }],
    fx(-0.03, 'chop', { tid: 0, pal: 'blood', W: 30 }),
    fx(0, 'rip', { tid: 0, pal: 'blood', len: 60, ang: -0.7 }),
    fx(0.03, 'rip', { tid: 0, pal: 'blood', len: 60, ang: 0.7 }),
    fx(0.02, 'burst', { tid: 0, pal: 'blood', R: 56, n: 13, hit: {} }),
    fx(0.02, 'flare', { at: 't1.chest', pal: 'blood', size: 90, life: 0.22 }),
    fx(0.04, 'art', { n: 'jag:splash', at: 't1.feet', w: 46, life: 0.6, pop: 0.1, s0: 0.4, fo: 0.3, ay: 0.95 }),
    ['text', 0.05, { at: 't1.head', txt: '+75%', size: 150 }]], { char: 'cat' });
  // แส้เถาเงา: a snake sign opens on the ground — shadow vines lash up out of it again and again
  tl(346, 'a1', '_st', 'shadow', [
    fx(-0.1, 'flat', { n: 'jag:sigilV', at: 't2.feet', w: 120, life: 4.2, fi: 0.15, fo: 0.4, spin: 0.6, s0: 0.4, s1: 1 }),
    fx(0.05, 'gem.vine', { tid: 1, rep: [8, 0.5], each: k => ({ tid: [1, 0, 2, 1, 0, 1, 2, 1][k], side: k % 2 ? 1 : -1 }) }),
    fx(0.17, 'burst', { tid: 1, pal: 'true', R: 18, n: 4, life: 0.14, hit: { st: ['curse', 1] }, rep: [8, 0.5], each: k => ({ tid: [1, 0, 2, 1, 0, 1, 2, 1][k] }) })], { char: 'cat' });
  // ปลุกผีดิบ: an eye sign glows, the ground cracks and the dead claw their way up to fight for him
  tl(347, 'a3', '_st', 'leaf', [
    fx(-0.2, 'flat', { n: 'bas:ringV', at: 'front:1.8', w: 130, life: 2.0, fi: 0.15, fo: 0.5, spin: 0.5, s0: 0.4, s1: 1 }),
    fx(-0.1, 'art', { n: 'bas:eye', at: 'front:1.8,2.4', w: 40, life: 0.7, pop: 0.16, s0: 0.3, fo: 0.3 }),
    fx(0, 'rise', { n: 'bas:mummy', at: 'front:1.3', w: 30, up: 0.4, hold: 1.7, sink: 0.3, stones: 4 }),
    fx(0.15, 'rise', { n: 'bas:mummy', at: 'front:2.3', w: 30, up: 0.4, hold: 1.6, sink: 0.3, stones: 4 }),
    fx(0.2, 'smoke', { at: 'front:1.8', n: 4, tint: '#c8ffb0|#2a4a2a', size: 50, spd: 30, life: 1.2, rise: 24 })], { char: 'cat' });
  // จ้างการ์ด: a coin is flipped onto the ground — two golden leopard spirits spring out of it and pounce
  tl(348, 'a1', 'throw', 'gold', [
    fx(0, 'fly', { n: 'gem:stone', from: 'hand', to: 'front:1.4', dur: 0.32, arc: 50, w: 14, spin: 16, trail: 'star', pal: 'teal' }),
    fx(0.32, 'flare', { at: 'front:1.4,0.3', pal: 'gold', size: 70, life: 0.22 }),
    fx(0.32, 'debris', { at: 'front:1.4,0.3', ns: ['gem:stone'], cnt: 5, w: 7, spd: 110, up: 150, grav: 500, life: 0.6 }),
    fx(0.32, 'glints', { at: 'front:1.4,0.4', pal: 'gold', n: 6, r: 30, life: 0.5 }),
    fx(0.36, 'fly', { n: 'jag:jagLeap', from: 'front:1.4,0.4', to: 't1.chest', dur: 0.3, arc: 40, w: 56, turn: 0, trail: 'star', pal: 'gold', hold: 0.05 }),
    fx(0.46, 'fly', { n: 'jag:jagLeap', from: 'front:1.4,0.4', to: 't2.chest', dur: 0.34, arc: 50, w: 56, turn: 0, trail: 'star', pal: 'gold', hold: 0.05 }),
    fx(0.66, 'art', { n: 'jag:rakeG', at: 't1.chest', w: 40, life: 0.4, pop: 0.08, s0: 0.5, fo: 0.25 }),
    fx(0.8, 'art', { n: 'jag:rakeG', at: 't2.chest', w: 40, life: 0.4, pop: 0.08, s0: 0.5, fo: 0.25 }),
    GHIT(0.66, 0, 'gold', { R: 30, n: 8 }), GHIT(0.8, 1, 'gold', { R: 30, n: 8 })], { char: 'rabbit' });
  // กางเต็นท์งีบ: a tent pops up round him, he crawls in — Zzz — and comes out fully rested
  tl(349, 'idle', '', 'leaf', [
    fx(0, 'art', { n: 'gem:tent', at: 'feet', w: 76, life: 2.6, pop: 0.2, s0: 0.3, fo: 0.3, ay: 0.98 }),
    fx(0, 'dust', { at: 'feet', n: 4, size: 30, spd: 60 }),
    ['fade', 0.05, { to: 0, dur: 0.1, hold: 2.3, back: 0.1 }],
    fx(0.3, 'flo', { n: 'sheep:zzz', at: 'top', cnt: 3, gap: 0.5, w: 14, life: 1.2, vz: 24, jx: 6 }),
    fx(1.2, 'motes', { at: 'chest', n: 5, pal: 'heal' }),
    fx(2.0, 'glints', { at: 'chest', pal: 'gold', n: 8, r: 40, life: 0.6 }),
    ['text', 2.0, { at: 'top', txt: '100%' }]], { char: 'lizard' });
  // ก่อกองไฟ: he lights a campfire — standing by it warms him back to health
  tl(350, 'idle', '', 'ember', [
    fx(0, 'gem.campfire', { at: 'front:1', life: 2.6, w: 40 }),
    fx(0.5, 'motes', { at: 'chest', n: 3, pal: 'heal', rep: [2, 0.8] }),
    ['heal', 0.5, { at: 'feet', amount: 40, rep: [2, 0.8] }]], { char: 'lizard' });
  // เปิดแผงลอย: a market stall pops up in the field — coins and wares glitter
  tl(351, 'idle', '', 'gold', [
    fx(0, 'art', { n: 'gem:stall', at: 'front:1.75', w: 54, life: 2.6, pop: 0.22, s0: 0.3, fo: 0.3, ay: 0.98 }),
    fx(0, 'dust', { at: 'front:1.75', n: 5, size: 30, spd: 70, ring: 1 }),
    fx(0.3, 'debris', { at: 'front:1.75,1.6', ns: ['x:coin'], cnt: 6, w: 12, spd: 90, up: 220, grav: 600, life: 1, rep: [2, 0.8] }),
    fx(0.4, 'glints', { at: 'front:1.75,1.6', pal: 'gold', n: 6, r: 40, life: 0.7, rep: [2, 0.8] })], { char: 'rabbit' });
  // ดีดเศษหิน: a gem chip flicked so hard it goes through two of them
  tl(352, 'a1', 'throw', 'teal', [
    fx(0, 'fly', { n: 'gem:stone', from: 'hand', to: 'front:8,2', dur: 0.26, w: 16, spin: 20, trail: 'star', pal: 'teal', hold: 0, fo: 0.04 }),
    GHIT(0.08, 0, 'teal', { R: 30, n: 8 }), GHIT(0.15, 1, 'teal', { R: 30, n: 8 }),
    fx(0.08, 'debris', { at: 't1', ns: ['gem:stone'], cnt: 3, w: 6, spd: 100, up: 140, grav: 500, life: 0.7 }),
    ['text', 0.05, { at: 'top', txt: '+40%', size: 110 }]], { char: 'rabbit' });
  // ขวดยาเสี่ยงดวง: three lucky vials are tossed out — two land standing (?), the third breaks on the enemy
  tl(353, 'a2', 'throw', 'dream', [
    fx(0, 'fly', { n: 'rab:vialY', from: 'hand', to: 'front:1.4', dur: 0.4, arc: 50, w: 16, spin: 10, pal: 'gold', hold: 0, fo: 0.02 }),
    fx(0.08, 'fly', { n: 'rab:vialG', from: 'hand', to: 'front:2.2', dur: 0.42, arc: 60, w: 16, spin: 10, pal: 'heal', hold: 0, fo: 0.02 }),
    fx(0.4, 'art', { n: 'rab:vialY', at: 'front:1.4', w: 16, life: 1.5, fi: 0, fo: 0.3, ay: 0.95 }),
    fx(0.5, 'art', { n: 'rab:vialG', at: 'front:2.2', w: 16, life: 1.4, fi: 0, fo: 0.3, ay: 0.95 }),
    fx(0.45, 'glints', { at: 'front:1.8,0.6', pal: 'gold', n: 5, r: 30, life: 0.6, rep: [2, 0.5] }),
    fx(0.16, 'rab.bottle', { n: 'rab:vialA', from: 'hand', to: 't1.feet', dur: 0.42, arc: 60, w: 16, pal: 'acid', crown: 'rab:crownA', cw: 46, r1: 50 }),
    fx(0.58, 'burst', { tid: 0, z: 6, pal: 'acid', R: 30, n: 8, hit: { st: ['poison', 2] } }),
    ['text', 0.5, { at: 'front:1.8,2', txt: '?', size: 170 }]], { char: 'rabbit' });
  // ทวงบัญชีแค้น: he opens the ledger of grudges — red crosshairs on everyone in it — and they are all cut at once
  tl(354, 'idle', '', 'rage', [
    fx(0, 'art', { n: 'bas:grimoire', at: 'top', dz: 10, w: 34, life: 1.4, pop: 0.2, s0: 0.3, fo: 0.3 }),
    fx(0.05, 'glints', { at: 'top', pal: 'rage', n: 6, r: 24, life: 0.5 }),
    fx(0.1, 'art', { n: 'rab:reticle', at: 't1.chest', follow: 't1', w: 24, life: 0.55, pop: 0.2, s0: 2, s1: 1, spin: 1.5, fo: 0.06, rep: [3, 0.05], each: k => ({ at: ['t1.chest', 't2.chest', 't3.chest'][k], follow: ['t1', 't2', 't3'][k] }) }),
    fx(0.6, 'rip', { tid: 0, pal: 'rage', len: 56, ang: 0.8, rep: [3, 0.02], each: k => ({ tid: k }) }),
    fx(0.66, 'rip', { tid: 0, pal: 'rage', len: 56, ang: -0.8, rep: [3, 0.02], each: k => ({ tid: k }) }),
    fx(0.62, 'burst', { tid: 0, pal: 'rage', R: 34, n: 8, hit: { knock: 0.3 }, rep: [3, 0.02], each: k => ({ tid: k }) }),
    ['text', 0.62, { at: 't2.head', txt: '150%', size: 150 }]], { char: 'lizard' });
  // ปลิดท้าย: the broken enemy is down — he leaps up and drives the blade straight down into it
  tl(355, 'a3', '_dg', 'blood', [
    ['status', -0.4, { ids: [0], kind: 'down', life: 1.6 }],
    ['dash', -0.3, { dx: 2.6, dy: 1.6, dur: 0.3, hold: 0.35, back: 0.35, lines: false }],
    fx(-0.04, 'chop', { tid: 0, pal: 'blood', W: 32 }),
    fx(0, 'line', { tid: 0, pal: 'blood', len: 76, ang: 1.5, w: 5, hit: HIT({ r: 1 }) }),
    fx(0.15, 'line', { tid: 0, pal: 'blood', len: 60, ang: 1.35, w: 4, hit: HIT({ r: 1 }) }),
    fx(0.17, 'flare', { at: 't1.feet', pal: 'blood', size: 100, life: 0.22 }),
    fx(0.17, 'burst', { tid: 0, z: 10, pal: 'blood', R: 56, n: 13 }),
    fx(0.17, 'stomp', { at: 't1.feet', pal: 'blood', scale: 1, hot: '#c0184a' }),
    fx(0.19, 'art', { n: 'jag:splash', at: 't1.feet', w: 50, life: 0.6, pop: 0.1, s0: 0.4, fo: 0.3, ay: 0.95 }),
    ['shake', 0.17, { amp: 12, dur: 0.3 }]], { char: 'cat' });
  // ยกทีมวาร์ป: a teal circle gathers him and his friend — they vanish together and land 8 m ahead, chains snapping off
  tl(356, 'idle', '', 'teal', [
    ...ALLY(-0.2, 0.4),
    fx(0, 'flat', { n: 'bas:ringT', at: 'feet', w: 110, life: 0.6, fi: 0.1, fo: 0.3, spin: 3, s0: 0.5, s1: 1 }),
    fx(0, 'flat', { n: 'bas:ringT', at: 'ally.feet', w: 90, life: 0.4, fi: 0.1, fo: 0.2, spin: 3, s0: 0.5, s1: 1 }),
    fx(0.12, 'flare', { at: 'chest', pal: 'teal', size: 80, life: 0.22 }),
    ['dash', 0.15, { dx: 3.6, dur: 0.06, hold: 1, back: 0.3, lines: false }],
    ['ghost', 0.15, { from: [0, 0], to: [864, 0], n: 3, life: 0.35 }],
    ['summon', 0.22, { at: [528, 0], kind: 'ally', size: 480, pal: 'heal', life: 1, ring: false, nopuff: 1 }],
    fx(0.22, 'flat', { n: 'bas:ringT', at: [864, 0], w: 130, life: 0.8, fi: 0.05, fo: 0.4, spin: -2, s0: 1.3, s1: 1 }),
    fx(0.24, 'debris', { at: [864, 336], ns: ['jag:link'], cnt: 5, w: 10, spd: 120, up: 180, grav: 600, life: 0.8 })], { char: 'penguin' });
  // มุดมิติ: a violet rift spins open — he slips into it for 2 s while stars circle the spot
  tl(357, 'idle', '', 'dream', [
    fx(0, 'art', { n: 'peng:voidwhirl', at: 'chest', w: 80, life: 2.3, pop: 0.2, s0: 0.2, s1: 1, fo: 0.3, spin: 4, a: 0.85 }),
    ['fade', 0.1, { to: 0, dur: 0.2, hold: 1.8, back: 0.2 }],
    fx(0.05, 'orbiters', { n: 'peng:star', cnt: 6, R: 30, z: 40, w: 10, life: 2.2, va: -4 }),
    ['text', 0.4, { at: 'top', txt: '2s' }]], { char: 'penguin' });
  // ======================= TL STYLE: ทางเลือกคลาส 2 / 3 ที่ยังไม่มีเอฟเฟกต์ (owner 2026-12-03 'ทำเลย ขอแนวสวยๆแบบ totemlegend') =======================
  // Stat choices play as a short 'proc' when the bonus switches on: a symbol over the head, an aura in the class colour and a few
  // pieces that show what the bonus is (armour plates, crystals, a reticle, flames). Combat choices show on the hit they change.
  const BADGE = (t, n, w, o) => fx(t, 'art', Object.assign({ n, at: 'top', dz: 8, w: w || 28, life: 1.2, pop: 0.18, s0: 0.3, fo: 0.4, vz: 14 }, o || {}));
  const FOOT = (t, pal, o) => fx(t, 'ring', Object.assign({ at: 'feet', pal, r0: 14, r1: 70, w: 6, life: 0.6, segs: 4 }, o || {}));
  const AURA = (t, pal, o) => fx(t, 'aura', Object.assign({ pal, life: 1.3, w: 110, Ht: 90 }, o || {}));

  // ---- หมาป่ามิ้นต์ ----
  // ยืนไม่ล้ม: roots of steel grip the ground, a gold shield over the head
  tl(10, 'hurt', '', 'gold', [
    fx(0, 'stomp', { at: 'feet', pal: 'gold', scale: 1.1 }),
    fx(0.02, 'rise', { at: 'feet', ox: -18, n: 'monkey:pillar', w: 9, up: 0.08, hold: 0.7, rot: -0.3, stones: 2 }),
    fx(0.04, 'rise', { at: 'feet', ox: 18, n: 'monkey:pillar', w: 9, up: 0.08, hold: 0.7, rot: 0.3, stones: 2 }),
    BADGE(0.05, 'wolf:shieldS', 30),
    AURA(0.05, 'gold', { life: 1.1 }),
    ['text', 0.15, { at: 'head', txt: 'STEADY', size: 130, pal: 'gold' }]], { proc: 1 });
  // เกราะแสง: plates of light close round the wolf, a holy pillar
  tl(11, 'idle', '', 'holy', [
    fx(-0.1, 'gather', { at: 'chest', pal: 'holy', life: 0.4, n: 18, rad: 60, R1: 10 }),
    fx(0, 'pillar', { at: 'feet', R: 26, Ht: 260, life: 0.7, drop: 0.08, pal: 'holy' }),
    fx(0.05, 'orbiters', { n: 'jag:plate0', cnt: 5, life: 1.4, R: 32, z: 34, w: 15, va: 3 }),
    BADGE(0.1, 'mint:shieldWar', 30),
    fx(0.1, 'glints', { at: 'chest', pal: 'holy', n: 8, r: 46, life: 0.8 })], { proc: 1 });
  // สัญชาตญาณป่า: the basic slash leaves a glowing beast claw on the target
  tl(13, 'a1', '', 'leaf', [
    fx(-0.045, 'arc', { h: 1, shape: 'rise', R: 80, W: 22, dx: 28, lead: 0.045, pal: 'leaf' }),
    fx(0, 'art', { n: 'jag:rakeG', at: 't1.chest', follow: 't1', w: 46, life: 0.45, pop: 0.1, s0: 0.5, fo: 0.25, hit: { sel: 'near', r: 1 } }),
    fx(0.01, 'burst', { tid: 0, pal: 'leaf', R: 30, n: 8 }),
    fx(-0.2, 'art', { n: 'jag:eyesG', at: 'top', dz: 4, w: 26, life: 0.6, pop: 0.12, s0: 0.4, fo: 0.3 })]);

  // ---- นักรบมอน ----
  // ผิวเหล็ก: grey iron plates snap onto the body
  tl(33, 'idle', '_sh', 'steel', [
    fx(0, 'stomp', { at: 'feet', pal: 'steel', scale: 0.9 }),
    fx(0.02, 'orbiters', { n: 'jag:plate1', cnt: 6, life: 0.9, R: 40, z: 36, w: 16, va: -5 }),
    fx(0.4, 'sparks', { at: 'chest', pal: 'steel', n: 12, spd: 180, up: 90 }),
    fx(0.4, 'glint', { at: 'chest', pal: 'steel', s: 26, z: 0 }),
    BADGE(0.42, 'wolf:shieldX', 28),
    AURA(0.4, 'steel', { life: 1 })], { proc: 1 });
  // ผิวเพชร: diamond crystals sprout round the feet and a prism glints over the head
  tl(34, 'idle', '_sh', 'ice', [
    fx(0, 'crystal', { at: 'front:-0.8,0', w: 26, v: 0, life: 1 }),
    fx(0.05, 'crystal', { at: 'front:0.8,0', w: 30, v: 1, life: 1 }),
    fx(0.1, 'crystal', { at: 'front:0,-0.6', w: 22, v: 0, life: 0.9 }),
    BADGE(0.12, 'sheep:prism', 28),
    fx(0.12, 'glints', { at: 'chest', pal: 'ice', n: 10, r: 50, life: 0.9 }),
    AURA(0.1, 'dream', { life: 1.1 })], { proc: 1 });
  // อาวุธยักษ์: the two-handed weapon swells with gold and slams a wide crater
  tl(35, 'a3', '_2h', 'gold', [
    fx(-0.35, 'gather', { at: 'tip', pal: 'gold', life: 0.35, n: 16, rad: 60, R1: 12 }),
    fx(-0.06, 'arc', { h: 1, shape: 'fall', R: 110, W: 30, dx: 30, lead: 0.06, pal: 'gold' }),
    fx(0, 'stomp', { at: 'front:1.9', pal: 'gold', scale: 1.6, hit: { sel: 'near', r: 2.2, knock: 0.3 } }),
    fx(0.01, 'crater', { at: 'front:1.9', R: 44, life: 1.2 }),
    fx(0.02, 'stones', { at: 'front:1.9,0', n: 7, spd: 200, up: 260 })], { stop: 0.08 });
  // เหล็กกล้า: a hit lands, the damage is caught in a steel ring and drips away slowly
  tl(38, 'hurt', '_sh', 'steel', [
    ['flash', 0, { a: 0.2, color: '#dfe8ff' }],
    fx(0, 'ring', { at: 'chest', pal: 'steel', r0: 50, r1: 18, w: 8, life: 0.4, segs: 6 }),
    fx(0.05, 'art', { n: 'wolf:shieldR', at: 'front:0.9,1.4', w: 36, life: 1, pop: 0.12, s0: 0.5, fo: 0.4 }),
    fx(0.2, 'drops', { at: 'chest', n: 5, pal: 'blood' }),
    fx(0.6, 'drops', { at: 'chest', n: 3, pal: 'blood' }),
    ['text', 0.2, { at: 'head', txt: '4s', size: 120, pal: 'steel' }]], { proc: 1 });

  // ---- กิ้งก่า ----
  // คมคริติคอล: a red-gold crit star bursts on the target
  tl(53, 'a1', '_bow', 'rage', [
    fx(-0.3, 'art', { n: 'rab:reticle', at: 't1.chest', follow: 't1', w: 30, life: 0.4, pop: 0.12, s0: 2, s1: 1, spin: 2, fo: 0.1 }),
    fx(0, 'flare', { at: 't1.chest', pal: 'rage', size: 110, life: 0.22, hit: { sel: 'near', r: 1 } }),
    fx(0.01, 'burst', { tid: 0, pal: 'gold', R: 46, n: 12 }),
    fx(0.02, 'sparks', { at: 't1', pal: 'gold', n: 10, spd: 240, up: 120 }),
    ['text', 0.04, { at: 't1.head', txt: 'CRIT', size: 160, pal: 'rage' }]], { stop: 0.07 });
  // ยอดนักล่า: a gold trophy reticle locks on the big target
  tl(58, 'a1', '_bow', 'gold', [
    fx(-0.4, 'art', { n: 'rab:reticle', at: 't1.chest', follow: 't1', w: 50, life: 0.6, pop: 0.18, s0: 2.4, s1: 1, spin: 1.5, fo: 0.15 }),
    fx(-0.3, 'art', { n: 'rab:crownA', at: 't1.top', follow: 't1', w: 26, life: 1, pop: 0.16, s0: 0.3, fo: 0.4 }),
    fx(0, 'flare', { at: 't1.chest', pal: 'gold', size: 90, life: 0.2, hit: { sel: 'near', r: 1 } }),
    fx(0.01, 'burst', { tid: 0, pal: 'gold', R: 40, n: 10 }),
    ['text', 0.05, { at: 't1.head', txt: 'BOSS +', size: 140, pal: 'gold' }]]);

  // ---- กระต่าย ----
  // ยาแรง: a vial overflows with bright medicine
  tl(67, 'idle', '_bow', 'heal', [
    BADGE(0, 'rab:vialG', 34, { life: 1.2 }),
    fx(0.1, 'glints', { at: 'top', pal: 'heal', n: 6, r: 26, life: 0.7 }),
    fx(0.1, 'helix', { pal: 'heal', life: 1.1, R: 26, Ht: 96 }),
    fx(0.2, 'plus', { n: 4 }),
    fx(0.25, 'motes', { at: 'chest', n: 6, pal: 'heal' })], { proc: 1 });
  // ยาปาฏิหาริย์: a big healing pool spreads under the team, a golden cross
  tl(70, 'idle', '_bow', 'holy', [
    fx(0, 'flat', { n: 'rab:pool', at: 'feet', w: 86, life: 1.3, pop: 0.2, s0: 0.3, fo: 0.4, a: 0.6 }),
    FOOT(0.02, 'heal', { r1: 110 }),
    BADGE(0.05, 'axo:cross', 30),
    fx(0.1, 'whirl', { at: 'feet', im: 'axo:leaf0', n: 12, r0: 30, r1: 60, z0: 4, z1: 70, va: 6, hold: 0.7, s: 1 }),
    fx(0.2, 'plus', { n: 5 })], { proc: 1 });
  // วิจัยยา: vials orbit the rabbit, a clock ring stretches the buff
  tl(71, 'idle', '_bow', 'mana', [
    fx(0, 'orbiters', { n: 'rab:vialA', cnt: 3, life: 1.5, R: 34, z: 40, w: 14, va: 3 }),
    fx(0.05, 'orbiters', { n: 'rab:vialY', cnt: 2, life: 1.4, R: 22, z: 60, w: 12, va: -4 }),
    fx(0.1, 'ring', { at: 'feet', pal: 'mana', r0: 60, r1: 60, w: 5, life: 1.2, segs: 12 }),
    ['text', 0.3, { at: 'head', txt: '+50%', size: 120, pal: 'mana' }]], { proc: 1 });
  // กระเป๋าใหญ่: the bag pops open and an extra vial jumps out
  tl(74, 'idle', '_bow', 'gold', [
    BADGE(0, 'rab:vialR', 30, { life: 1.2 }),
    fx(0.15, 'fly', { n: 'rab:vialR', from: 'top', to: 'front:1,2', dur: 0.3, w: 22, spin: 8 }),
    fx(0.2, 'fly', { n: 'rab:vialG', from: 'top', to: 'front:-1,2', dur: 0.32, w: 22, spin: -8 }),
    fx(0.45, 'sparks', { at: 'chest', pal: 'gold', n: 8, spd: 160, up: 140 }),
    ['text', 0.5, { at: 'head', txt: '+1', size: 140, pal: 'gold' }]], { proc: 1 });

  // ---- เพนกวิน ----
  // ใจดารา: overflowing mana becomes a ring of stars
  tl(90, 'idle', '_st', 'star', [
    fx(-0.2, 'gather', { at: 'tip', pal: 'mana', life: 0.3, n: 16, rad: 50, R1: 9 }),
    fx(0, 'orbiters', { n: 'peng:star', cnt: 6, R: 34, z: 50, w: 12, life: 1.6, va: 4 }),
    fx(0.05, 'flare', { at: 'tip', pal: 'mana', size: 70, life: 0.25 }),
    AURA(0.05, 'mana', { life: 1.4 }),
    fx(0.1, 'glints', { at: 'chest', pal: 'gold', n: 10, r: 50, life: 1 })], { proc: 1 });
  // ศูนย์องศา: ice hit on a slowed target freezes it with a crack of frost
  tl(97, 'a2', '_st', 'ice', [
    fx(0, 'orbshot', { from: 'tip', to: 't1.chest', pal: 'ice', dur: 0.18 }),
    fx(0.18, 'crystal', { at: 't1.feet', w: 46, v: 0, life: 0.9, hit: { sel: 'near', r: 1, st: ['frozen', 1.5] } }),
    fx(0.2, 'burst', { tid: 0, pal: 'ice', R: 40, n: 10 }),
    fx(0.2, 'shards', { at: 't1', n: 8 }),
    ['text', 0.24, { at: 't1.head', txt: '0°', size: 150, pal: 'ice' }]]);
  // ราชาหิมะ: a snow crown and a slow snowstorm round the penguin
  tl(98, 'idle', '_st', 'snow', [
    fx(0, 'storm', { at: 'feet', R: 34, Ht: 64, life: 1.3 }),
    BADGE(0.1, 'dra:crown', 30, { life: 1.5 }),
    fx(0.1, 'orbiters', { n: 'gem:flake', cnt: 4, R: 40, z: 40, w: 12, life: 1.6, va: -3 }),
    AURA(0.1, 'ice', { life: 1.5 })], { proc: 1 });

  // ---- ลิง ----
  // ร่างเพลิง: with all spirits out the monkey bursts into flame
  tl(129, 'idle', '_st', 'fire', [
    fx(-0.2, 'gather', { at: 'chest', pal: 'fire', life: 0.3, n: 18, rad: 60, R1: 10 }),
    fx(0, 'flames', { life: 1.6, every: 0.09, r0: 10, r1: 24, h: 30, s: 0.8 }),
    fx(0.02, 'orbiters', { n: 'monkey:imp', cnt: 3, life: 1.6, R: 40, z: 40, w: 20, emb: 1 }),
    BADGE(0.05, 'monkey:phoenix', 34, { life: 1.4 }),
    fx(0.05, 'embers', { at: 'chest', n: 12, spd: 140, up: 200 })], { proc: 1 });
  // กายหิน: stone armour rises from the ground over the monkey
  tl(137, 'idle', '_st', 'earth', [
    fx(0, 'quake', { from: 'front:-1.2,0', to: 'front:1.2,0', n: 5, gap: 0.03, s0: 0.6, s1: 0.8, stones: 1 }),
    fx(0.02, 'rise', { at: 'feet', ox: -20, n: 'monkey:pillar', w: 10, up: 0.1, hold: 0.9, rot: -0.4, stones: 2 }),
    fx(0.04, 'rise', { at: 'feet', ox: 20, n: 'monkey:pillar', w: 10, up: 0.1, hold: 0.9, rot: 0.4, stones: 2 }),
    fx(0.1, 'orbiters', { n: 'gem:stone', cnt: 5, R: 30, z: 36, w: 14, life: 1.2, va: 2 }),
    BADGE(0.15, 'cat:mountain', 30),
    AURA(0.1, 'earth', { life: 1.2 })], { proc: 1 });

  // ---- ฉลาม ----
  // ตัวโต: the shark puffs up, a whale shadow behind him, a big HP heart
  tl(140, 'idle', '_sh', 'water', [
    ['grow', 0, { to: 1.15, dur: 0.25, hold: 0.8, back: 0.3 }],
    fx(0, 'art', { n: 'shark:whale', at: 'front:-0.6,1.5', w: 110, life: 1.3, pop: 0.2, s0: 0.5, fo: 0.4, a: 0.75 }),
    fx(0.05, 'stomp', { at: 'feet', pal: 'water', scale: 1.2 }),
    BADGE(0.1, 'axo:heart', 28),
    ['text', 0.2, { at: 'head', txt: 'HP +', size: 140, pal: 'water' }]], { proc: 1 });
  // เกียรติอัศวิน: a banner of honour rises and each nearby enemy gets a mark
  tl(146, 'idle', '_sh', 'gold', [
    fx(0, 'art', { n: 'wolf:banner', at: 'front:-0.9,0', w: 44, life: 1.6, pop: 0.2, s0: 0.2, fo: 0.4, ay: 0.95 }),
    FOOT(0.05, 'gold', { r1: 140, segs: 6 }),
    fx(0.1, 'art', { n: 'lion:laurelG', at: 't1.top', follow: 't1', w: 20, life: 1.3, pop: 0.16, s0: 0.3, fo: 0.4, rep: [3, 0.08], each: k => ({ at: ['t1.top', 't2.top', 't3.top'][k], follow: ['t1', 't2', 't3'][k] }) }),
    AURA(0.1, 'gold', { life: 1.4 })], { proc: 1 });
  // โล่อัตโนมัติ: a ghost shield flies in by itself and blocks the blow
  tl(151, 'hurt', '_sh', 'holy', [
    fx(-0.12, 'fly', { n: 'wolf:shieldS', from: 'front:-1,2.4', to: 'front:0.9,1.4', dur: 0.12, w: 40, spin: 10, trail: 'core', pal: 'holy' }),
    fx(0, 'flare', { at: 'front:0.9,1.4', pal: 'holy', size: 80, life: 0.2 }),
    fx(0, 'sparks', { at: 'front:0.9,1.4', pal: 'gold', n: 10, spd: 200, up: 100 }),
    ['text', 0.08, { at: 'head', txt: 'BLOCK', size: 140, pal: 'holy' }]], { proc: 1 });
  // ผิวแกร่ง: the scales harden into a blue-steel shell
  tl(154, 'idle', '_sh', 'water', [
    fx(0, 'ring', { at: 'chest', pal: 'water', r0: 70, r1: 24, w: 8, life: 0.35, segs: 6 }),
    fx(0.3, 'orbiters', { n: 'jag:plate0', cnt: 6, life: 1, R: 30, z: 34, w: 14, va: 4 }),
    fx(0.3, 'glint', { at: 'chest', pal: 'steel', s: 26, z: 0 }),
    BADGE(0.32, 'wolf:shieldX', 26),
    AURA(0.3, 'water', { life: 1 })], { proc: 1 });

  // ---- แมว ----
  // แทงหลัง: the cat blinks behind the target and stabs, a red eye marks the back
  tl(178, 'a1', '_dg', 'shadow', [
    fx(-0.12, 'smoke', { at: 'feet', n: 5, tint: '#2a2140|#6a4aa0', size: 50, spd: 60, life: 0.5 }),
    ['dash', -0.12, { dx: 2.4, dur: 0.1 }],
    fx(-0.02, 'art', { n: 'jag:eyesR', at: 't1.top', follow: 't1', w: 24, life: 0.5, pop: 0.1, s0: 0.4, fo: 0.25 }),
    fx(0, 'line', { tid: 0, pal: 'shadow', len: 70, ang: -0.5, hit: { sel: 'near', r: 1 } }),
    fx(0.01, 'burst', { tid: 0, pal: 'blood', R: 36, n: 10 }),
    ['text', 0.05, { at: 't1.head', txt: 'BACK', size: 140, pal: 'blood' }]], { stop: 0.07 });

  // ---- นินจา ----
  // หกกร: seven chi orbs light up one after another round the ninja
  tl(191, 'idle', '', 'chi', [
    fx(0, 'orbiters', { n: 'dra:pearl', cnt: 7, R: 38, z: 44, w: 12, life: 1.8, va: 3 }),
    fx(0.05, 'gather', { at: 'chest', pal: 'chi', life: 0.4, n: 14, rad: 50, R1: 9 }),
    AURA(0.1, 'chi', { life: 1.6 }),
    ['text', 0.4, { at: 'head', txt: '7', size: 160, pal: 'chi' }]], { proc: 1 });
  // จิตนิ่ง: full chi, a calm water mirror under the feet and a sharp glint in the eye
  tl(193, 'idle', '', 'chi', [
    fx(0, 'flat', { n: 'dra:mirror', at: 'feet', w: 90, life: 1.5, pop: 0.2, s0: 0.4, fo: 0.4 }),
    FOOT(0.05, 'chi', { r0: 20, r1: 60, life: 0.9 }),
    fx(0.2, 'glint', { at: 'top', pal: 'gold', s: 24, z: 0 }),
    BADGE(0.25, 'cat:eye', 24),
    fx(0.3, 'motes', { at: 'chest', n: 5, pal: 'chi' })], { proc: 1 });
  // ฤๅษีลึกลับ: an elder sigil with four element orbs turns round the ninja
  tl(200, 'idle', '', 'dream', [
    fx(0, 'flat', { n: 'jag:sigilV', at: 'feet', w: 110, life: 1.6, pop: 0.2, s0: 0.3, fo: 0.4, spin: 0.8 }),
    fx(0.05, 'orbiters', { n: 'dra:pearl', cnt: 4, R: 40, z: 40, w: 13, life: 1.6, va: -3 }),
    BADGE(0.1, 'bas:eye', 26),
    AURA(0.1, 'dream', { life: 1.5 }),
    fx(0.2, 'glints', { at: 'chest', pal: 'dream', n: 8, r: 50, life: 1 })], { proc: 1 });
  // ======================= TL STYLE: ศัตรูและบอส (enemies and bosses) — previews for the 'ศัตรู/บอส' tab =======================
  // statuses on enemies, elite affixes, stagger, death and potion orbs, warnings of enemy and boss attacks (design doc 'ศัตรูและบอส').
  // Pieces + effects: web/tl_enemy.js (statuses, affixes: started by vfx.js hit()) and web/tl_enemy_fx.js (one-off events).
  const STS = (t, kinds, life, pal) => kinds.map((k, j) => k ? ['status', t, { tid: j, kind: k, life: life || 3.2 }] : null).filter(Boolean)
    .concat(kinds.map((k, j) => k ? fx(t, 'flare', { at: 't' + (j + 1) + '.chest', pal: pal || 'dream', size: 26 }) : null).filter(Boolean));
  const ENEMY = (id, kinds, pal, extra, more) => tl(id, 'a1', '', pal || 'dream', [fx(-0.15, 'gather', { at: 'hand', pal: pal || 'dream', life: 0.2, n: 8, rad: 30 })].concat(STS(0, kinds, 3.2, pal), more || []), Object.assign({ char: 'mint' }, extra || {}));

  // ---- statuses on enemies (each target gets one; they last 3.2 s) ----
  ENEMY(400, ['burn', 'poison', 'bleed'], 'fire');
  ENEMY(401, ['slow', 'shock', 'freeze'], 'ice');
  ENEMY(402, ['stun', 'sleep', 'confuse'], 'gold');
  ENEMY(403, ['charm', 'taunt', 'fear'], 'charm');
  ENEMY(404, ['bind', 'cage', 'root'], 'steel');
  ENEMY(405, ['sticky', 'petrify', 'down'], 'earth');
  ENEMY(406, ['weak', 'dull', 'crack'], 'shadow');
  ENEMY(407, ['light', 'prey', 'mark'], 'holy');
  ENEMY(408, ['curse', 'puppet', 'blind'], 'shadow');
  ENEMY(409, ['web', 'clock', 'buff'], 'dream');
  // several at once on the middle one: the marks stack above its name, the body effects share the body
  tl(410, 'a1', '', 'dream', [fx(-0.15, 'gather', { at: 'hand', pal: 'dream', life: 0.2, n: 8, rad: 30 }), ['status', 0, { tid: 0, kind: 'music', life: 3.2 }], ['status', 0, { tid: 2, kind: 'coin', life: 3.2 }]]
    .concat(['burn', 'poison', 'stun', 'weak', 'curse', 'crack'].map((k, j) => ['status', j * 0.12, { tid: 1, kind: k, life: 3.2 - j * 0.12 }])), { char: 'mint' });

  // ---- elite affixes: one per dummy (the name turns blue for one affix, yellow for 2-3; a badge sits above the name) ----
  const AFX = (id, kinds, pal, more, move) => tl(id, move || 'a1', '', pal || 'gold', [fx(-0.15, 'gather', { at: 'hand', pal: pal || 'gold', life: 0.2, n: 8, rad: 30 })]
    .concat(kinds.map((k, j) => k ? [].concat(k).map(q => ['status', -0.05, { tid: j, kind: 'aff_' + q, life: 3.6 }]) : []).reduce((x, y) => x.concat(y), []), more || []), { char: 'mint' });
  const POKE = (t, tid, h, pal) => [fx(t, 'burst', { tid, pal: pal || 'phys', R: 22, n: 5, life: 0.14, h: h || 1, hit: {} })];
  AFX(411, ['fast', 'thick', 'bomb'], 'wind');
  AFX(412, ['fire', 'frost', 'spark'], 'fire');
  AFX(413, ['venom', 'regen', 'shield'], 'leaf', POKE(0, 2).concat(POKE(0.55, 2)));
  AFX(414, ['summon', 'leader', 'warp'], 'shadow');
  AFX(415, ['steady', 'invis', 'resist'], 'gold', POKE(0, 0).concat(POKE(0.4, 0), POKE(1.5, 1)));
  // one-affix magic (blue name) · thorns being hit (they flash red) · a rare leader with three affixes (yellow name)
  AFX(416, ['frost', 'thorns', ['fast', 'venom', 'steady']], 'earth', POKE(0, 1).concat(POKE(0.45, 1)));

  // ---- stagger and death ----
  // ทำเสียหลัก: three blows empty the gold gauge (the finisher counts double) and the enemy falls for 1.5 s
  tl(417, 'a1>a2>a3', '', 'gold', [fx(-0.3, 'en.gauge', { tid: 0, steps: 4, life: 4 }),
    fx(0, 'burst', { tid: 0, pal: 'phys', R: 26, n: 6, hit: {} }), fx(0, 'burst', { h: 2, tid: 0, pal: 'phys', R: 26, n: 6, hit: {} }),
    fx(0, 'burst', { h: 3, tid: 0, pal: 'gold', R: 34, n: 8, hit: {} }), fx(0.03, 'burst', { h: 3, tid: 0, pal: 'gold', R: 12, n: 2, hit: { nonum: 1 } }),
    fx(0, 'dust', { h: 3, at: 't1.feet', n: 4, size: 30, spd: 60 })], { char: 'mint' });
  // บอสเสียหลัก: he runs in on the boss, three blows break it — it reels for 3 s and takes +20 %, the fourth blow shows it
  const BOSS = (t, life) => [['hit', t, { ids: [0, 2], hit: { kill: life || 7, nonum: 1, noflash: 1 } }], ['status', t, { tid: 1, kind: 'boss', life: life || 7 }]];
  tl(418, 'a1>a2>a3>a1', '', 'gold', BOSS(-0.6).concat([['dash', -0.28, { dx: 2.9, dur: 0.2, hold: 3.6, back: 0.3, lines: false }],
    fx(-0.3, 'en.gauge', { tid: 1, steps: 4, boss: 1, life: 4.8 }),
    fx(0, 'burst', { tid: 1, pal: 'phys', R: 30, n: 6, hit: {} }), fx(0, 'burst', { h: 2, tid: 1, pal: 'phys', R: 30, n: 6, hit: {} }),
    fx(0, 'burst', { h: 3, tid: 1, pal: 'gold', R: 40, n: 8, hit: {} }), fx(0.03, 'burst', { h: 3, tid: 1, pal: 'gold', R: 12, n: 2, hit: { nonum: 1 } }),
    fx(0, 'burst', { h: 4, tid: 1, pal: 'gold', R: 34, n: 7, hit: { dmg: 160 } })]), { char: 'mint' });
  // ศัตรูตาย: a sweep kills two — they burst, orbs fly home to refill the potions (red = health, blue = mana), a rare one drops loot
  tl(419, 'a3', '', 'phys', [fx(0, 'burst', { tid: 0, pal: 'phys', R: 30, n: 7, hit: {} }), fx(0, 'burst', { tid: 1, pal: 'phys', R: 30, n: 7, hit: {} }),
    ['status', -0.6, { tid: 1, kind: 'aff_fast', life: 0.7 }], ['status', -0.6, { tid: 1, kind: 'aff_venom', life: 0.7 }],
    fx(0.06, 'en.death', { tid: 0, orbs: [2, 1] }), fx(0.2, 'en.death', { tid: 1, orbs: [2, 2], loot: 'yellow' })], { char: 'mint' });
  // ระเบิดตอนตาย: it dies, a red circle 2 m round the body, 1 s later it blows up (step back out of it)
  tl(420, 'a3', '', 'fire', [['status', -0.7, { tid: 1, kind: 'aff_bomb', life: 0.75 }], ['dash', -0.3, { dx: 2.2, dur: 0.18, hold: 0.45, back: 0.3, lines: false }],
    fx(0, 'burst', { tid: 1, pal: 'phys', R: 30, n: 7, hit: {} }), fx(0.06, 'en.boom', { tid: 1, r: 2, wait: 1 })], { char: 'mint' });

  // ---- warnings of enemy attacks (minimum warning: ranged 0.5 s, bomber 0.8 s) ----
  const HURT = (t, dmg) => [['move', t, { name: 'hurt' }], ['ouch', t, { dmg: dmg || 0 }]];
  // ยิงไกล: a red aim line to the hero for 0.5 s, then the shot
  tl(421, 'idle', '', 'blood', [fx(-0.5, 'en.aim', { tid: 2, dur: 0.5 }), fx(0, 'en.shot', { tid: 2, dur: 0.12 })].concat(HURT(0.12)), { char: 'mint', hitT: 0.7 });
  // ตัวระเบิด: it runs at the hero, glows red with a red circle for 0.8 s, then blows up and dies
  tl(422, 'idle', '', 'fire', [['hit', -1.3, { tid: 0, hit: { pull: 230, nonum: 1, noflash: 1 } }], fx(-0.8, 'en.tell', { tid: 0, col: 'red', dur: 0.8 }),
    fx(-0.8, 'en.warn', { at: [230, 0], shape: 'circle', r: 2, dur: 0.8 }), fx(0, 'en.blast', { at: 't1.feet', r: 2 }), ['hit', 0, { tid: 0, hit: { kill: 2.4, nonum: 1, noflash: 1 } }]].concat(HURT(0.02)), { char: 'mint', hitT: 1.4 });

  // ---- warnings of boss attacks (red on the ground 0.6-1 s; every one can be dodged) ----
  // ทุบพื้น: a red circle on the hero, the boss leaps up and comes down on it
  tl(423, 'idle', '', 'earth', BOSS(-1.2).concat([fx(-0.85, 'en.warn', { at: [150, 0], shape: 'circle', r: 2, dur: 0.85 }), ['hit', -0.86, { tid: 1, hit: { lift: 1.6, pull: 150, nonum: 1, noflash: 1 } }],
    fx(0, 'en.slam', { at: [150, 0], r: 2 })]).concat(HURT(0.02)), { char: 'mint', hitT: 1.3 });
  // พ่นไฟ: a red cone in front of the boss, then fire pours down it
  tl(424, 'idle', '', 'fire', BOSS(-1.2).concat([fx(-0.9, 'en.warn', { at: 't2.feet', ox: -0.4, shape: 'cone', r: 5.6, ang: 26, dur: 0.9 }), fx(-0.9, 'gather', { at: 't2.head', pal: 'fire', life: 0.85, n: 14, rad: 40 }),
    fx(0, 'en.breath', { tid: 1, len: 5.6, ang: 22, life: 0.75 })]).concat(HURT(0.2), [['ouch', 0.5, { dmg: 140 }]]), { char: 'mint', hitT: 1.3 });
  // พุ่งชน: a red lane from the boss through the hero, then it charges down it
  tl(425, 'idle', '', 'blood', BOSS(-1.2).concat([fx(-0.75, 'en.warn', { at: 't2.feet', shape: 'line', len: 6.5, w: 1.7, dur: 0.75 }), fx(-0.6, 'dust', { at: 't2.feet', n: 3, size: 22, spd: 50 }),
    fx(0, 'en.charge', { tid: 1, to: -120, w: 1.7 })]).concat(HURT(0.14)), { char: 'mint', hitT: 1.3 });
  // วงโดนัท: a red ring round the boss with a safe middle — he dashes in close and the ring erupts round him
  tl(426, 'idle', '', 'fire', BOSS(-1.3).concat([fx(-1.0, 'en.warn', { at: 't2.feet', shape: 'donut', r: 6, r2: 2.2, dur: 1.0 }),
    ['move', -0.55, { name: 'run' }], ['dash', -0.55, { dx: 3.3, dur: 0.25, hold: 1.1, back: 0.35, lines: false }], ['move', -0.28, { name: 'idle' }],
    fx(0, 'en.erupt', { at: 't2.feet', r: 6, r2: 2.2 }), ['text', 0.12, { at: 'top', txt: 'ปลอดภัย', pal: 'heal', size: 130 }]]), { char: 'mint', hitT: 1.4 });
  // ฝนอุกกาบาต: red circles appear one after another round the hero, a meteor lands on each
  const RAIN = [[0, 0], [-1.5, 1.1], [1.7, -0.6], [-0.7, -1.4], [1.1, 1.5]];
  tl(427, 'idle', '', 'fire', BOSS(-1.3).concat([fx(-1.0, 'gather', { at: 't2.head', pal: 'fire', life: 0.9, n: 14, rad: 40 }),
    fx(-0.8, 'en.warn', { at: 'feet', shape: 'circle', r: 1.2, dur: 0.8, rep: [5, 0.16], each: k => ({ ox: RAIN[k][0], oy: RAIN[k][1] }) }),
    fx(-0.45, 'gem.meteor', { at: 'feet', lead: 0.45, H: 200, w: 26, lite: 1, rep: [5, 0.16], each: k => ({ ox: RAIN[k][0] * 24, oy: RAIN[k][1] * 24 }) })]).concat(HURT(0.02)), { char: 'mint', hitT: 1.4 });
  // ตัวกะพริบเหลือง = parry it: the boss glows yellow, lunges and swings — he parries
  tl(428, 'idle', '', 'gold', BOSS(-1.2).concat([fx(-0.8, 'en.tell', { tid: 1, col: 'yellow', dur: 0.8 }), ['hit', -0.3, { tid: 1, hit: { pull: 300, nonum: 1, noflash: 1 } }],
    fx(0, 'en.swipe', {}), ['move', -0.08, { name: 'attack1' }], fx(0.02, 'en.parry', {})]), { char: 'mint', hitT: 1.3 });
  // ตัวกะพริบม่วง = a grab, dodge it: the boss glows purple and a shadow hand flies out and seizes him
  tl(429, 'idle', '', 'shadow', BOSS(-1.2).concat([fx(-0.8, 'en.tell', { tid: 1, col: 'purple', dur: 0.8 }), fx(0, 'en.grab', { tid: 1, dur: 0.28 })]).concat(HURT(0.28)), { char: 'mint', hitT: 1.3 });
  // วงแดงเข้ม = instant death (1.2 s): a deep red circle with alarm rings and a skull — he runs out before it lands
  tl(430, 'idle', '', 'blood', BOSS(-1.5).concat([fx(-1.2, 'en.warn', { at: 'feet', shape: 'doom', r: 2.6, dur: 1.2 }), fx(-1.2, 'gather', { at: 't2.head', pal: 'blood', life: 1.1, n: 16, rad: 46 }),
    ['move', -0.5, { name: 'run' }], ['dash', -0.5, { dx: 3.2, dur: 0.25, hold: 1.0, back: 0.35, lines: false }], ['move', -0.24, { name: 'idle' }],
    fx(0, 'en.doom', { at: 'feet', r: 2.6 }), ['text', 0.15, { at: 'top', txt: 'หลบได้!', pal: 'heal', size: 130 }]]), { char: 'mint', hitT: 1.6 });

  // ======================= talents that only change numbers: no effect of their own =======================
  const STAT = [10, 11, 13, 33, 34, 35, 38, 53, 58, 67, 70, 71, 74, 90, 97, 98, 129, 137, 140, 146, 151, 154, 178, 191, 193, 200];

  // ======================= support gems: change the linked skill's look (apply to a clone) =======================
  const SUP = {};
  const isP = L => L.type === 'proj' && L.to !== 'ally' && !(typeof L.to === 'string' && /^(chest|hand|head|ally|top)/.test(L.to));
  const add = (r, arr) => { r.layers = r.layers.concat(arr.map(lay)); return r; };
  const mainT = r => { for (const L of r.layers) { const a = L.to || L.at; if (typeof a === 'string' && /^t[123]/.test(a)) return a.split('.')[0]; } return 't1'; };
  const firstHit = r => { let t = 0; for (const L of r.layers) if (L.hit || L.type === 'proj') { t = L.t || 0; break; } return t; };
  const hasType = (r, ...ts) => r.layers.some(L => ts.indexOf(L.type) >= 0);
  const tintArt = (r, to) => { r.layers.forEach(L => { if (L.type === 'tl') L.tintArt = to; }); return r; };   // the pictures take the new element's colours too
  const recolor = (r, to) => { const keep = { heal: 1, holy: 1, gold: 1 }; r.pal = to; r.layers.forEach(L => { if (!L.pal || !keep[L.pal]) L.pal = to; (L.hitfx || []).forEach(H => { if (!H.pal || !keep[H.pal]) H.pal = to; }); }); return r; };
  const onHit = (r, extra) => { r.layers.forEach(L => { if (L.hit) L.hit = Object.assign({}, L.hit, extra); }); return r; };
  SUP[358] = r => { r.layers.forEach(L => { if (isP(L)) { L.count = (L.count || 1) + 2; if (!L.gap && L.to !== 'each' && L.to !== 'rand') L.spread = Math.max(L.spread || 0, 28); } }); if (!hasType(r, 'proj')) add(r, [['proj', 0, { from: 'hand', to: 'each', count: 2, spr: 'orb', size: 34, speed: 3000, hit: {} }]]); return r; };
  SUP[359] = r => { r.layers.forEach(L => { if (isP(L)) L.hitfx = (L.hitfx || [{ type: 'burst', n: 8, r: 150 }]).concat([{ type: 'proj', to: 'front:9,2', count: 2, spread: 40, spr: L.spr || 'orb', size: (L.size || 50) * 0.8, speed: L.speed || 3000, pierce: true, hit: {}, groundfx: false }]); }); return r; };
  SUP[360] = r => { const T = mainT(r), nx = T === 't3' ? 't2' : T === 't2' ? 't3' : 't2'; return add(r, [['proj', firstHit(r) + 0.15, { from: T, to: nx, spr: 'orb', size: 34, speed: 2600, motion: 'arc', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 100, n: 6, debris: false }] }], ['proj', firstHit(r) + 0.4, { from: nx, to: nx === 't3' ? 't1' : 't3', spr: 'orb', size: 30, speed: 2600, motion: 'arc', hit: {}, hitfx: [{ type: 'burst', style: 'spike', r: 90, n: 6, debris: false }] }]]); };
  SUP[361] = r => { r.layers.forEach(L => { if (isP(L)) { L.pierce = true; if (/^t[123]/.test(L.to || '')) L.to = 'front:9,2.2'; L.trail = 'ribbon'; } }); return r; };
  SUP[362] = r => { r.layers.forEach(L => { for (const k of ['r', 'w', 'len', 'size']) if (L[k] !== undefined && ['ring', 'zone', 'nova', 'burst', 'glyph', 'vortex', 'pillar', 'slash', 'wave', 'tornado'].indexOf(L.type) >= 0) L[k] *= 1.4; if (L.hit && L.hit.r) L.hit = Object.assign({}, L.hit, { r: L.hit.r * 1.4 }); }); return r; };
  SUP[363] = r => add(r, [['burst', firstHit(r) + 0.03, { at: mainT(r), style: 'kapow', r: 300, n: 12, flash: 0.15 }], ['shake', firstHit(r), { amp: 10, dur: 0.25 }]]);
  SUP[364] = r => { r.speedMul = 1.2; return add(r, [['speed', -0.1, { at: 'chest', dir: -1, n: 6 }]]); };
  SUP[365] = r => { if (hasType(r, 'proj')) return add(r, [['text', 0.1, { at: 'top', txt: '×2' }]]); const n = 1 + (r.queue || []).length, base = r.layers.slice(); r.queue = (r.queue || []).concat([r.move].concat(r.queue || [])); r.layers = base.concat(base.map(L => Object.assign({}, L, { h: (L.h || 1) + n }))); return r; };
  SUP[366] = r => add(r, [['text', firstHit(r) + 0.05, { at: mainT(r) + '.head', txt: '×2.5', size: 170, pal: 'gold' }], ['burst', firstHit(r) + 0.02, { at: mainT(r), style: 'kapow', r: 320, n: 12, pal: 'gold' }]]);
  SUP[367] = r => add(r, [['burst', firstHit(r) + 0.02, { at: mainT(r), style: 'star', r: 260, n: 8, pal: 'gold', flash: 0.12 }], ['text', firstHit(r) + 0.04, { at: mainT(r) + '.head', txt: '!', pal: 'gold', size: 170 }]]);
  SUP[368] = r => add(r, [['burst', firstHit(r) + 0.04, { at: mainT(r), style: 'pop', r: 200, n: 8, pal: 'fire', debris: { spr: 'ember', n: 6 } }]]);
  SUP[369] = r => recolor(r, 'fire');
  SUP[370] = r => recolor(r, 'ice');
  SUP[371] = r => recolor(r, 'bolt');
  SUP[372] = r => onHit(r, { st: ['burn', 2.5], tint: 'fire' });
  SUP[373] = r => add(onHit(r, { st: ['slow', 2] }), [['hit', firstHit(r) + 0.1, { ids: [+mainT(r)[1] - 1], hit: { st: ['freeze', 1.2] } }]]);
  SUP[374] = r => add(onHit(r, { st: ['shock', 2] }), [['debris', firstHit(r) + 0.05, { at: mainT(r), spr: 'lightning', pal: 'bolt', n: 5, size: 30 }]]);
  SUP[375] = r => add(r, [['status', firstHit(r) + 0.05, { ids: [+mainT(r)[1] - 1], kind: 'bleed', life: 2.5 }], ['status', firstHit(r) + 0.05, { ids: [+mainT(r)[1] - 1], kind: 'poison', life: 2.5 }]]);
  SUP[376] = r => add(r, [['proj', firstHit(r) + 0.1, { from: mainT(r), to: 'chest', spr: 'drop', pal: 'blood', size: 30, count: 3, gap: 0.07, speed: 1700, motion: 'arc', trail: 'dots' }]]);
  SUP[377] = r => add(r, [['shield', firstHit(r) + 0.05, { kind: 'hex', r: 2.2, life: 0.9, pal: 'steel' }]]);
  SUP[378] = r => add(r, [['icon', firstHit(r) + 0.1, { at: mainT(r) + '.head', kind: 'skull', size: 120, life: 0.6, lift: 300 }], ['burst', firstHit(r) + 0.25, { at: mainT(r), style: 'kapow', r: 380, n: 14, pal: 'fire', hit: HIT({ r: 1.8, knock: 0.5 }), flash: 0.2 }]]);
  SUP[379] = r => add(r, [['icon', 0.2, { at: 'top', kind: 'clock', size: 110, life: 0.9, lift: 30 }], ['text', 0.3, { at: 'top', txt: '-20%' }]]);
  SUP[380] = r => { r.layers.forEach(L => { if (['zone', 'aura', 'summon', 'vortex', 'tornado', 'orbit', 'shield', 'glyph'].indexOf(L.type) >= 0 && L.life) L.life *= 1.4; }); return r; };
  SUP[381] = r => { const n = 1; r.queue = [r.move].concat(r.queue || []); r.move = 'hurt'; r.layers = r.layers.map(L => Object.assign({}, L, { h: (L.h || 1) + n })); return add(r, [['burst', -0.05, { at: 'chest', style: 'spike', r: 130, n: 7, pal: 'blood', debris: false }]]); };
  SUP[382] = r => add(r, [['burst', -0.25, { at: 'tip', style: 'star', r: 200, n: 8, pal: 'gold', debris: false }], ['text', -0.2, { at: 'top', txt: '!' }]]);
  SUP[383] = r => add(r, [['dash', -0.45, { dx: -1.2, dur: 0.12, hold: 0.06, back: 0.2, lines: false }], ['ghost', -0.4, { from: 'feet', to: 'feet', n: 1, life: 0.4 }]]);
  SUP[384] = r => { r.layers = r.layers.map(L => Object.assign({}, L, { t: (L.t || 0) + 0.6 })); return add(r, [['scatter', 0, { pts: [[700, 0]], spr: 'trap', size: 60, life: 0.9, pop: 0.6, pal: 'steel' }], ['text', 0, { at: 't1.head', txt: '×3', size: 120 }]]); };
  SUP[385] = r => { r.layers.forEach(L => { if (L.from === 'tip' || L.from === 'hand' || L.from === 'hand_b') L.from = 'front:1.1,1.3'; }); return add(r, [['summon', -0.3, { at: 'front:1.1', kind: 'totem', size: 360, life: 2.4, glyph: 'tri', pal: 'gold' }]]); };
  SUP[386] = r => { r.layers.forEach(L => { if (L.type === 'summon') L.size = (L.size || 400) * 1.3; }); return add(r, [['icon', 0.3, { at: 'top', kind: 'up', size: 110, life: 1, lift: 30 }]]); };
  SUP[387] = r => { const extra = r.layers.filter(L => L.type === 'summon' && L.at !== 'ally').map(L => Object.assign({}, L, { t: (L.t || 0) + 0.1, dx: (L.dx || 0) + 0.9 })); r.layers = r.layers.concat(extra); return r; };
  SUP[388] = r => add(r, [['status', firstHit(r), { ids: [+mainT(r)[1] - 1], kind: 'prey', life: 2 }], ['text', firstHit(r) + 0.05, { at: mainT(r) + '.head', txt: '+40%' }]]);
  SUP[389] = r => add(r, [['burst', firstHit(r) + 0.03, { at: mainT(r), style: 'star', r: 220, n: 8, pal: 'true', debris: { spr: 'star', n: 5, size: 26 } }]]);
  SUP[390] = r => add(r, [['status', firstHit(r) + 0.03, { ids: [+mainT(r)[1] - 1], kind: 'crack', life: 2 }], ['debris', firstHit(r) + 0.03, { at: mainT(r), spr: 'shard', pal: 'steel', n: 7, size: 32 }]]);
  SUP[391] = r => add(r, [['status', firstHit(r) + 0.03, { ids: [+mainT(r)[1] - 1], kind: 'weak', life: 2 }], ['burst', firstHit(r) + 0.03, { at: mainT(r), style: 'flower', r: 220, n: 6, pal: 'dream', debris: false }]]);
  // ---- Totem Legend versions (owner 2026-12-03: every look in TL style): the same rules, drawn with vfx_tl.js effects ----
  const SUPT = {};
  const TPROJ = { fly: 1, orbshot: 1, 'rab.shot': 1, 'rab.bottle': 1 };
  const isTP = L => L.type === 'tl' && TPROJ[L.fx] && L.to && !(typeof L.to === 'string' && /^(chest|hand|head|ally|top|tip|feet)/.test(L.to));
  const tfx = (t, name, o) => ['tl', t, Object.assign({ fx: name }, o || {})];
  const tidOf = T => +String(T)[1] - 1;
  const shiftT = (to, k) => {                       // the next target round, or a little off the old line
    if (typeof to !== 'string') return to;
    const m = /^t([123])(\..*)?$/.exec(to); if (m) return 't' + ((+m[1] - 1 + k) % 3 + 1) + (m[2] || '.chest');
    const f = /^front:([-\d.]+),?([-\d.]*)$/.exec(to); if (f) return 'front:' + f[1] + ',' + ((+f[2] || 1.6) + (k === 1 ? 0.8 : -0.8)).toFixed(2);
    return to;
  };
  const tHit = r => { for (const L of r.layers) if (L.hit) return L.t || 0; for (const L of r.layers) if (isTP(L)) return (L.t || 0) + (L.dur || 0.16); return 0; };
  const others = T => ['t1', 't2', 't3'].filter(x => x !== T);
  const minions = L => L.type === 'tl' && ['rise', 'gem.tower', 'rab.turret', 'minion'].indexOf(L.fx) >= 0;
  const moveAt = (at, dm) => { if (Array.isArray(at)) return [at[0] + dm * 240, at[1]]; const f = /^front:([-\d.]+)(,.*)?$/.exec(at || ''); return f ? 'front:' + (+f[1] + dm).toFixed(2) + (f[2] || '') : at; };
  // ยิงหลายลูก: every shot comes out three times, fanned onto the other targets
  SUPT[358] = r => {
    const P = r.layers.filter(isTP).slice(0, 3);
    if (!P.length) return add(r, [tfx(0, 'orbshot', { from: 'hand', to: 't2.chest', dur: 0.26, R: 6, pal: r.pal, boom: 40, sparks: 4 }), tfx(0.04, 'orbshot', { from: 'hand', to: 't3.chest', dur: 0.3, R: 6, pal: r.pal, boom: 40, sparks: 4 }),
      tfx(0.26, 'burst', { tid: 1, pal: r.pal, R: 24, n: 6, life: 0.16, hit: {} }), tfx(0.34, 'burst', { tid: 2, pal: r.pal, R: 24, n: 6, life: 0.16, hit: {} })]);
    for (const L of P) for (const k of [1, 2]) {
      const to = shiftT(L.to, k), t = (L.t || 0) + 0.04 * k, sc = (v, f) => typeof v === 'number' ? v * f : v;   // the extra shots are a little smaller and lighter
      r.layers.push(Object.assign({}, L, { t, to, flash: 0, shell: 0, rep: undefined, each: undefined, R: sc(L.R, 0.8), w: sc(L.w, 0.85), boom: sc(L.boom || 60, 0.6), sparks: Math.ceil((L.sparks || 8) / 2), emb: sc(L.emb, 0.5) }));
      if (/^t[123]/.test(to)) r.layers.push(lay(tfx(t + (L.dur || 0.16), 'burst', { tid: tidOf(to), pal: r.pal, R: 22, n: 5, life: 0.16, hit: {} })));
    }
    return r;
  };
  // แยกสองทาง: on the hit the shot breaks in two and the halves fly on to the other two targets
  SUPT[359] = r => { const T = mainT(r), h = tHit(r), [a, b] = others(T);
    return add(r, [tfx(h + 0.02, 'flare', { at: T + '.chest', pal: r.pal, size: 54, life: 0.16 }),
      tfx(h + 0.03, 'orbshot', { from: T + '.chest', to: a + '.chest', dur: 0.22, R: 5, pal: r.pal, boom: 34, sparks: 4 }), tfx(h + 0.03, 'orbshot', { from: T + '.chest', to: b + '.chest', dur: 0.26, R: 5, pal: r.pal, boom: 34, sparks: 4 }),
      tfx(h + 0.25, 'burst', { tid: tidOf(a), pal: r.pal, R: 22, n: 5, life: 0.16, hit: {} }), tfx(h + 0.29, 'burst', { tid: tidOf(b), pal: r.pal, R: 22, n: 5, life: 0.16, hit: {} })]); };
  // เด้ง: it bounces on in two arcs, target to target
  SUPT[360] = r => { const T = mainT(r), h = tHit(r), nx = T === 't3' ? 't2' : T === 't2' ? 't3' : 't2', n2 = nx === 't3' ? 't1' : 't3';
    return add(r, [tfx(h + 0.12, 'orbshot', { from: T + '.chest', to: nx + '.chest', dur: 0.24, arc: 50, R: 6, pal: r.pal, boom: 40, sparks: 5 }), tfx(h + 0.36, 'burst', { tid: tidOf(nx), pal: r.pal, R: 26, n: 6, life: 0.18, hit: {} }),
      tfx(h + 0.38, 'orbshot', { from: nx + '.chest', to: n2 + '.chest', dur: 0.24, arc: 50, R: 5, pal: r.pal, boom: 34, sparks: 4 }), tfx(h + 0.62, 'burst', { tid: tidOf(n2), pal: r.pal, R: 24, n: 6, life: 0.18, hit: {} })]); };
  // ทะลุ: the shot goes straight through and on out of the field, cutting everyone on the line
  SUPT[361] = r => { const P = r.layers.filter(isTP), h = tHit(r);
    for (const L of P) if (typeof L.to === 'string' && /^t[123]/.test(L.to)) { L.to = 'front:9.6,1.7'; L.dur = (L.dur || 0.16) * 1.8; if (L.fx === 'fly') { L.hold = 0; L.trail = L.trail || 'star'; } }
    if (!P.length) add(r, [tfx(h - 0.02, 'streak', { from: 'front:0.6,1.4', to: 'front:9.6,1.6', z: 34, w: 8, life: 0.24, pal: r.pal })]);
    return add(r, [tfx(h + 0.05, 'burst', { tid: 1, pal: r.pal, R: 24, n: 6, life: 0.16, hit: {} }), tfx(h + 0.1, 'burst', { tid: 2, pal: r.pal, R: 24, n: 6, life: 0.16, hit: {} }),
      tfx(h + 0.05, 'line', { tid: 1, pal: r.pal, len: 40, ang: 0, w: 3 }), tfx(h + 0.1, 'line', { tid: 2, pal: r.pal, len: 40, ang: 0, w: 3 })]); };
  // วงใหญ่: every area of the skill grows
  SUPT[362] = r => { r.layers.forEach(L => {
      if (L.type === 'tl') { for (const k of ['R', 'r1', 'scale', 'rad']) if (typeof L[k] === 'number') L[k] *= 1.35; if (typeof L.size === 'number' && ['flare', 'smoke', 'dust'].indexOf(L.fx) >= 0) L.size *= 1.25;
        if (typeof L.w === 'number' && ['flat', 'aura', 'crystal'].indexOf(L.fx) >= 0) L.w *= 1.35; if (typeof L.len === 'number' && ['fangs', 'quake'].indexOf(L.fx) >= 0) L.len *= 1.35; }
      if (L.hit && L.hit.r) L.hit = Object.assign({}, L.hit, { r: L.hit.r * 1.4 }); });
    return add(r, [tfx(tHit(r), 'ring', { at: mainT(r) + '.feet', pal: r.pal, r0: 20, r1: 120, w: 6, life: 0.4, segs: 5 })]); };
  // กระหน่ำ: a heavier landing — big flash, burst, a broken floor and stones, the screen shakes
  SUPT[363] = r => { const T = mainT(r), h = tHit(r);
    return add(r, [tfx(h + 0.02, 'flare', { at: T + '.chest', pal: r.pal, size: 110, life: 0.22 }), tfx(h + 0.02, 'burst', { tid: tidOf(T), pal: r.pal, R: 60, n: 13 }),
      tfx(h + 0.03, 'stomp', { at: T + '.feet', pal: r.pal, scale: 1.1 }), tfx(h + 0.03, 'stones', { at: T + '.feet', n: 4, spd: 170, up: 240 }), ['shake', h, { amp: 10, dur: 0.25 }]]); };
  // เร็วขึ้น: the move runs faster and wind lines stream past him
  SUPT[364] = r => { r.speedMul = 1.2;
    return add(r, [tfx(-0.12, 'streak', { from: 'front:0.5,1.6', to: 'front:-1.8,1.6', z: 0, w: 4, life: 0.22, pal: 'wind' }), tfx(-0.08, 'streak', { from: 'front:0.4,0.8', to: 'front:-1.6,0.8', z: 0, w: 3, life: 0.2, pal: 'wind' }),
      tfx(-0.1, 'art', { n: 'rab:up', at: 'top', w: 18, life: 0.6, pop: 0.12, s0: 0.3, fo: 0.3, vz: 30 })]); };
  // ตีซ้ำ: shots fire twice; other skills replay the whole move
  SUPT[365] = r => {
    if (r.layers.some(isTP)) { const P = r.layers.filter(isTP), hits = r.layers.filter(L => L.hit && L.type === 'tl'); for (const L of P.concat(hits)) r.layers.push(Object.assign({}, L, { t: (L.t || 0) + 0.22, fn: L.fn, shell: 0 })); return add(r, [['text', 0.1, { at: 'top', txt: '×2' }]]); }
    const n = 1 + (r.queue || []).length, base = r.layers.filter(L => !(typeof L.life === 'number' && L.life >= 1) && !(L.rep && L.rep[0] > 3) && !(L.hold > 1));   // the replay repeats the strikes, not the lasting zones
    r.queue = (r.queue || []).concat([r.move].concat(r.queue || [])); r.layers = r.layers.concat(base.map(L => Object.assign({}, L, { h: (L.h || 1) + n }))); return r;
  };
  // ทุกครั้งที่สาม: the third use lands with a gold burst and a big number
  SUPT[366] = r => { const T = mainT(r), h = tHit(r);
    return add(r, [['text', h + 0.05, { at: T + '.head', txt: '×2.5', size: 170, pal: 'gold' }], tfx(h + 0.02, 'flare', { at: T + '.chest', pal: 'gold', size: 100, life: 0.22 }),
      tfx(h + 0.02, 'burst', { tid: tidOf(T), pal: 'gold', R: 56, n: 12 }), tfx(h + 0.04, 'glints', { at: T + '.chest', pal: 'gold', n: 6, r: 40, life: 0.5 })]); };
  // คมจุดตาย: a crit — a gold star glint on the weak spot and a "!"
  SUPT[367] = r => { const T = mainT(r), h = tHit(r);
    return add(r, [tfx(h + 0.02, 'glint', { tid: tidOf(T), pal: 'gold', s: 30, z: 46, life: 0.3 }), tfx(h + 0.02, 'flare', { at: T + '.chest', pal: 'gold', size: 70, life: 0.18 }),
      tfx(h + 0.03, 'sparks', { at: T + '.chest', pal: 'gold', n: 8, spd: 260, up: 160 }), ['text', h + 0.04, { at: T + '.head', txt: '!', pal: 'gold', size: 170 }]]); };
  // เติมไฟ: a burst of fire rides on the hit
  SUPT[368] = r => { const T = mainT(r), h = tHit(r);
    return add(r, [tfx(h + 0.04, 'burst', { tid: tidOf(T), pal: 'fire', R: 36, n: 9 }), tfx(h + 0.05, 'embers', { at: T, n: 8, spd: 160, up: 180 }), tfx(h + 0.06, 'smoke', { at: T + '.feet', n: 2, tint: '#ffd27a|#3a2418', size: 40, spd: 30, life: 0.7, rise: 30 })]); };
  // แปลงไฟ / น้ำแข็ง / สายฟ้า: the whole skill takes the element's colours, plus the element's own debris on the hit
  SUPT[369] = r => { recolor(r, 'fire'); tintArt(r, 'fire'); return add(r, [tfx(tHit(r) + 0.04, 'embers', { at: mainT(r), n: 8, spd: 150, up: 170 })]); };
  SUPT[370] = r => { recolor(r, 'ice'); tintArt(r, 'ice'); return add(r, [tfx(tHit(r) + 0.04, 'shards', { at: mainT(r), n: 6 }), tfx(tHit(r) + 0.04, 'glints', { at: mainT(r) + '.chest', pal: 'ice', n: 4, r: 30, life: 0.5 })]); };
  SUPT[371] = r => { recolor(r, 'bolt'); tintArt(r, 'bolt'); const T = mainT(r); return add(r, [tfx(tHit(r) + 0.04, 'peng.chain', { pts: [T + '.head', T + '.feet'], life: 0.22, w: 4 }), tfx(tHit(r) + 0.05, 'sparks', { at: T + '.chest', pal: 'bolt', n: 6 })]); };
  // เผาลึก: the target keeps burning — embers and dark smoke rise off it
  SUPT[372] = r => { const T = mainT(r), h = tHit(r); onHit(r, { st: ['burn', 2.5], tint: 'fire' });
    return add(r, [tfx(h + 0.1, 'embers', { at: T, n: 4, spd: 50, up: 120, rep: [4, 0.5] }), tfx(h + 0.2, 'smoke', { at: T + '.chest', n: 1, tint: '#ffb070|#2a1a14', size: 34, spd: 12, life: 0.8, rise: 40, rep: [4, 0.5] })]); };
  // หนาวยะเยือก: frost — the target is slowed, then an ice crystal locks it in place
  SUPT[373] = r => { const T = mainT(r), h = tHit(r); onHit(r, { st: ['slow', 2] });
    return add(r, [['hit', h + 0.1, { ids: [tidOf(T)], hit: { st: ['freeze', 1.2] } }], tfx(h + 0.1, 'crystal', { at: T + '.feet', w: 58, v: 1, life: 1.2 }), tfx(h + 0.1, 'shards', { at: T, n: 5 })]); };
  // ช็อตแรง: the shock crackles over the target's body
  SUPT[374] = r => { const T = mainT(r), h = tHit(r); onHit(r, { st: ['shock', 2] });
    return add(r, [tfx(h + 0.05, 'peng.chain', { pts: [T + '.head', T + '.feet'], life: 0.24, w: 4, rep: [3, 0.3] }), tfx(h + 0.06, 'sparks', { at: T + '.chest', pal: 'bolt', n: 5, rep: [3, 0.3] })]); };
  // เลือดไหลและพิษ: blood and green venom drip off the target
  SUPT[375] = r => { const T = mainT(r), h = tHit(r);
    return add(r, [['status', h + 0.05, { ids: [tidOf(T)], kind: 'bleed', life: 2.5 }], ['status', h + 0.05, { ids: [tidOf(T)], kind: 'poison', life: 2.5 }],
      tfx(h + 0.05, 'debris', { at: T, ns: ['jag:bdrop'], cnt: 4, w: 8, spd: 70, up: 100, grav: 500, life: 0.8 }), tfx(h + 0.1, 'debris', { at: T, ns: ['jag:vdrop'], cnt: 4, w: 9, spd: 70, up: 90, grav: 420, life: 0.8 })]); };
  // ดูดเลือด: red life orbs flow out of the target into him, a heal pops
  SUPT[376] = r => { const T = mainT(r), h = tHit(r); return add(r, [tfx(h + 0.08, 'orb', { tid: tidOf(T), n: 3 }), tfx(h + 0.5, 'plus', { n: 3 })]); };
  // ตีแล้วแกร่ง: the hit hardens him — a steel ring closes at his feet and a shield shines over his head
  SUPT[377] = r => { const h = tHit(r);
    return add(r, [tfx(h + 0.05, 'ring', { pal: 'steel', r0: 50, r1: 28, w: 6, life: 0.4, segs: 6 }), tfx(h + 0.06, 'art', { n: 'wolf:shieldS', at: 'top', w: 24, life: 1, pop: 0.16, s0: 0.3, fo: 0.4, vz: 8 }),
      tfx(h + 0.08, 'glints', { at: 'chest', pal: 'steel', n: 5, r: 34, life: 0.6 })]); };
  // ฆ่าแล้วระเบิด: the felled enemy shows a skull, then blows up and hurts the ones round it
  SUPT[378] = r => { const T = mainT(r), h = tHit(r);
    return add(r, [tfx(h + 0.1, 'art', { n: 'wolf:skull', at: T + '.top', follow: T, w: 26, life: 0.5, pop: 0.12, s0: 0.3, fo: 0.2, vz: 20 }),
      tfx(h + 0.3, 'flare', { at: T + '.chest', pal: 'fire', size: 130, life: 0.26 }), tfx(h + 0.3, 'burst', { tid: tidOf(T), pal: 'fire', R: 64, n: 13, hit: HIT({ r: 1.8, knock: 0.5 }) }),
      tfx(h + 0.31, 'stones', { at: T + '.feet', n: 5, spd: 200, up: 260 }), tfx(h + 0.32, 'smoke', { at: T + '.feet', n: 4, tint: '#ffd27a|#3a2418', size: 56, spd: 60, life: 0.9, rise: 36 }), ['shake', h + 0.3, { amp: 9, dur: 0.22 }]]); };
  // คูลดาวน์ไว: a little hourglass turns over his head
  SUPT[379] = r => add(r, [tfx(0.2, 'art', { n: 'gem:hourglass', at: 'top', w: 20, life: 0.9, pop: 0.14, s0: 0.3, fo: 0.3, spin: 3 }), ['text', 0.3, { at: 'top', txt: '-20%' }], tfx(0.22, 'glints', { at: 'top', pal: 'mana', n: 4, r: 20, life: 0.5 })]);
  // ขยายเวลา: everything the skill leaves on the field lasts longer
  SUPT[380] = r => { r.layers.forEach(L => { if (L.type === 'tl' && typeof L.life === 'number' && L.life >= 1) L.life *= 1.4; else if (['zone', 'aura', 'summon', 'vortex', 'tornado', 'orbit', 'shield', 'glyph'].indexOf(L.type) >= 0 && L.life) L.life *= 1.4; }); return r; };
  // ร่ายเมื่อโดนตี: he takes a hit first — a red flash on him — then the skill answers
  SUPT[381] = r => { r.queue = [r.move].concat(r.queue || []); r.move = 'hurt'; r.layers = r.layers.map(L => Object.assign({}, L, { h: (L.h || 1) + 1 }));
    return add(r, [tfx(-0.05, 'flare', { at: 'chest', pal: 'blood', size: 60, life: 0.18 }), tfx(-0.05, 'sparks', { at: 'chest', pal: 'blood', n: 6, spd: 200, up: 100 })]); };
  // ร่ายเมื่อคริติคอล: a gold star glints on his weapon before the cast
  SUPT[382] = r => add(r, [tfx(-0.25, 'flare', { at: 'tip', pal: 'gold', size: 56, life: 0.2 }), tfx(-0.24, 'glints', { at: 'tip', pal: 'gold', n: 5, r: 24, life: 0.5 }), ['text', -0.2, { at: 'top', txt: '!' }]]);
  // ร่ายเมื่อหลบ: he side-steps back first, leaving an afterimage
  SUPT[383] = r => add(r, [['dash', -0.45, { dx: -1.2, dur: 0.12, hold: 0.06, back: 0.2, lines: false, dust: false }], ['ghost', -0.4, { from: 'feet', to: 'feet', n: 1, life: 0.4, pal: 'wind', a: 0.45 }],
    tfx(-0.45, 'dust', { at: 'feet', n: 3, size: 24, spd: 60, dir: 0, spread: 0.5, life: 0.5 })]);
  // ใส่กับดัก: the skill is set as a trap — a sign glows under the first enemy, then the skill goes off when it steps in
  SUPT[384] = r => { r.layers = r.layers.map(L => Object.assign({}, L, { t: (L.t || 0) + 0.6 }));
    return add(r, [tfx(0, 'flat', { n: 'bas:ringG', at: 't1.feet', w: 70, life: 0.75, fi: 0.1, fo: 0.15, spin: 1.5, s0: 0.5, s1: 1 }), tfx(0, 'art', { n: 'jag:trap', at: 't1.feet', w: 30, life: 0.7, pop: 0.12, s0: 0.3, fo: 0.1, ay: 0.85 }),
      tfx(0.5, 'flare', { at: 't1.feet', pal: 'gold', size: 70, life: 0.18 }), ['text', 0, { at: 't1.head', txt: '×3', size: 120 }]]); };
  // ตั้งเสาร่าย: a carved stone pillar rises in front of him and casts the skill for him
  SUPT[385] = r => { r.layers.forEach(L => { if (L.from === 'tip' || L.from === 'hand' || L.from === 'hand_b') L.from = 'front:1.35,1.5'; });
    return add(r, [tfx(-0.4, 'rise', { n: 'bas:obelisk', at: 'front:1.35', w: 26, up: 0.25, hold: 2.1, sink: 0.3, stones: 3 }), tfx(-0.1, 'flare', { at: 'front:1.35,1.5', pal: 'gold', size: 56, life: 0.2 }),
      tfx(-0.1, 'ring', { at: 'front:1.35', pal: 'gold', r0: 10, r1: 50, w: 4, life: 0.4, segs: 4 })]); };
  // ภูตแกร่ง: his summons come out bigger, with a gold sparkle
  SUPT[386] = r => { const S = r.layers.filter(minions); S.forEach(L => { if (typeof L.w === 'number') L.w *= 1.25; else if (L.type === 'summon') L.size = (L.size || 400) * 1.3; });
    r.layers.forEach(L => { if (L.type === 'summon') L.size = (L.size || 400) * 1.3; });
    return add(r, [tfx(0.3, 'art', { n: 'rab:upF', at: 'top', w: 20, life: 1, pop: 0.16, s0: 0.3, fo: 0.4, vz: 22 }), tfx(0.35, 'glints', { at: 'front:1.4,1', pal: 'gold', n: 6, r: 40, life: 0.6 })]); };
  // ภูตเพิ่ม: one more of each summon, a step further on
  SUPT[387] = r => { const extra = r.layers.filter(L => (minions(L) && L.at !== undefined) || (L.type === 'summon' && L.at !== 'ally')).map(L => Object.assign({}, L, { t: (L.t || 0) + 0.1, at: minions(L) ? moveAt(L.at, 0.8) : L.at, dx: L.type === 'summon' ? (L.dx || 0) + 0.9 : L.dx }));
    r.layers = r.layers.concat(extra); return r; };
  // เจาะตระกูล: a crosshair locks on the target's kind
  SUPT[388] = r => { const T = mainT(r), h = tHit(r);
    return add(r, [['status', h, { ids: [tidOf(T)], kind: 'prey', life: 2 }], tfx(h - 0.1, 'art', { n: 'rab:reticle', at: T + '.chest', follow: T, w: 24, life: 0.6, pop: 0.2, s0: 2, s1: 1, spin: 1.5, fo: 0.1 }), ['text', h + 0.05, { at: T + '.head', txt: '+40%' }]]); };
  // คมแท้: a pale-gold flash that ignores armour
  SUPT[389] = r => { const T = mainT(r), h = tHit(r);
    return add(r, [tfx(h + 0.03, 'flare', { at: T + '.chest', pal: 'true', size: 80, life: 0.2 }), tfx(h + 0.03, 'glint', { tid: tidOf(T), pal: 'true', s: 26, z: 40, life: 0.3 }), tfx(h + 0.04, 'sparks', { at: T + '.chest', pal: 'true', n: 7 })]); };
  // เจาะเกราะ: armour plates break off the target
  SUPT[390] = r => { const T = mainT(r), h = tHit(r);
    return add(r, [['status', h + 0.03, { ids: [tidOf(T)], kind: 'crack', life: 2 }], tfx(h + 0.03, 'flare', { at: T + '.chest', pal: 'steel', size: 60, life: 0.18 }),
      tfx(h + 0.03, 'debris', { at: T, ns: ['jag:plate0', 'jag:plate1'], cnt: 5, w: 12, spd: 150, up: 200, grav: 700, life: 0.8, spinK: 1.4 })]); };
  // เจาะธาตุ: the target's element ward cracks
  SUPT[391] = r => { const T = mainT(r), h = tHit(r);
    return add(r, [['status', h + 0.03, { ids: [tidOf(T)], kind: 'weak', life: 2 }], tfx(h + 0.03, 'burst', { tid: tidOf(T), pal: 'dream', R: 34, n: 9 }),
      tfx(h + 0.05, 'art', { n: 'gem:orbCrack', at: T + '.top', follow: T, w: 18, life: 1, pop: 0.14, s0: 0.3, fo: 0.4 })]); };
  function withSupports(rec, ids) { let r = clone(rec); for (const id of ids || []) { const F = (r.tl && SUPT[id]) || SUP[id]; if (F) r = F(r) || r; } return r; }

  // ---------------- lookup helpers ----------------
  const HERO_CHAR = { mint: 'mint', mon: 'mon', lizard: 'lizard', rabbit: 'rabbit', penguin: 'penguin', sheep: 'sheep', monkey: 'monkey', shark: 'shark', cat: 'cat', ninja: 'ninja' };
  const HERO_WEAPON = { mint: 'scimitar', mon: 'axe', ninja: '', shark: 'sword' };
  function gearFor(set, hero, W) {
    W = W || {}; const has = k => !!W[k], first = f => Object.keys(W).find(k => f(W[k])) || '';
    const one = HERO_WEAPON[hero] !== undefined ? HERO_WEAPON[hero] : 'sword';
    const oneOk = one && has(one) ? one : (one === '' ? '' : first(w => !w.kind && !w.reverse));
    if (set === 'throw') return { wf: '', wb: '' };
    if (set === '_bow') return { wf: '', wb: has('leafbow') ? 'leafbow' : first(w => w.kind === 'bow') };
    if (set === '_st') return { wf: has('starstaff') ? 'starstaff' : first(w => w.kind === 'staff'), wb: '' };
    if (set === '_dg') return { wf: has('catdagger') ? 'catdagger' : first(w => w.reverse), wb: '' };
    if (set === '_sh') return { wf: oneOk || 'sword', wb: has('leafshield') ? 'leafshield' : first(w => w.kind === 'shield') };
    if (set === '_2h') return { w2: first(w => w.kind === '2h') };
    return { wf: oneOk, wb: '' };
  }
  const API = {
    R, ORDER, STAT, SUP, SUPT, withSupports, get: id => R[id], gearFor,
    heroOf: r => { const C = root.VFXCat || (typeof VFXCat !== 'undefined' ? VFXCat : null); return r.hero || (C && C[r.id] && C[r.id].h) || 'mint'; },
    charOf: r => r.char || HERO_CHAR[API.heroOf(r)] || 'mint'
  };
  root.VFXSkills = Object.assign(root.VFXSkills || {}, API);
  if (typeof module !== 'undefined' && module.exports) module.exports = root.VFXSkills;
})(typeof self !== 'undefined' ? self : this);
