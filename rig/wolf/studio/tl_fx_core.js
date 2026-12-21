// tl_fx_core.js — shared Totem Legend style effects for recipes ({type:'tl', fx:'<name>', …}). TL units (hero ≈ 72 px tall).
// Every effect takes (a, L): a = api from vfx_tl.js (at, ent, add, VK, K3, R …), L = the recipe layer.
// Palettes: [ink (dark shape behind), deep, mid, lite, core] — Totem Legend cat_vfx.js style.
(function (root) {
  const TL = root.VFXTL || (typeof require !== 'undefined' ? require('./vfx_tl.js') : null); if (!TL) return;
  const { VK, K3, SH, TLA } = TL;
  const PAL = Object.assign({}, K3.PAL, {
    blood: ['#2a0610', '#8e1220', '#e8303c', '#ff9aa0', '#fff0ee'],
    night: ['#0c0a24', '#3a2a8a', '#7a6aff', '#c8c0ff', '#ffffff'],
    shadow: ['#14061e', '#4a1a6e', '#9a4ad8', '#d8b0ff', '#ffffff'],
    fire: ['#2a0606', '#a8140c', '#ff5a1e', '#ffb347', '#fff3c8'],
    ice: ['#0c2a44', '#2a7fc0', '#7fd6ff', '#d8f6ff', '#ffffff'],
    bolt: ['#0c1440', '#2a5aff', '#59cbff', '#c8f0ff', '#ffffff'],
    leaf: ['#0c2a14', '#2a8a3a', '#7ad66a', '#d8ffb8', '#ffffff'],
    poison: ['#1a0c24', '#6a2a9a', '#a8e040', '#e8ffa0', '#ffffff'],
    holy: ['#3a2a06', '#c8901a', '#ffd84a', '#fff2b8', '#ffffff'],
    water: ['#06203a', '#1a6ab0', '#4ab8ff', '#c8f0ff', '#ffffff'],
    mint: ['#06302a', '#1a9a80', '#5ae0c0', '#c8fff0', '#ffffff'],
    chi: ['#0c2a30', '#1a8aa0', '#5ae0f0', '#d0fbff', '#ffffff'],
    rose: ['#3d0c26', '#d81e6f', '#ff5c9a', '#ffb3d0', '#ffffff'],
    phys: ['#16203a', '#4a66a0', '#9fbcee', '#e3eeff', '#ffffff'],
    rage: ['#2a0608', '#b0101a', '#ff3a2a', '#ffb08a', '#fff0e0'],
    ember: ['#2a0606', '#a8140c', '#ff4a1e', '#ffb347', '#fff3c8'],
    heal: ['#06301c', '#1f9a5a', '#5ae08e', '#c8ffd8', '#ffffff'],
    pink: ['#3a0a2a', '#c8288a', '#ff6ac8', '#ffc4ec', '#ffffff'],
    sun: ['#3a1404', '#d0601a', '#ffa62e', '#ffe08a', '#fffbe8'],
    dream: ['#141e3c', '#5a6ab8', '#a8b8f0', '#e4ecff', '#ffffff'],
    charm: ['#3a0a2a', '#c8288a', '#ff6ac8', '#ffc4ec', '#ffffff'],
    mana: ['#0c1a44', '#2a4ad0', '#6a9aff', '#c8dcff', '#ffffff'],
    snow: ['#0c2a44', '#4a8ac0', '#bfe9ff', '#eaf8ff', '#ffffff'],
    sand: ['#2a1a06', '#b07a2a', '#e8c070', '#fff0c0', '#ffffff'],
    lava: ['#1a0604', '#8a1a08', '#ff5a1a', '#ffc04a', '#fff4c8'],
    acid: ['#0c2a06', '#4a9a1a', '#b8f040', '#efffb0', '#ffffff'],
    teal: ['#06302e', '#1a9a90', '#4ae0d0', '#c8fff8', '#ffffff'],
    star: ['#1a1440', '#6a5ad8', '#c0b0ff', '#f0ecff', '#ffffff'],
    ink: ['#08080c', '#2a2a3a', '#6a6a80', '#c8c8d8', '#ffffff'],
    bone: ['#2a2418', '#a89a80', '#e8dcc0', '#fff8e8', '#ffffff'],
    true: ['#2a2206', '#b8941a', '#ffe070', '#fff8c8', '#ffffff'],
    wood: ['#2a1806', '#8a5a2a', '#c89060', '#f0d8b8', '#ffffff'],
  });
  const pal = n => (Array.isArray(n) ? n : PAL[n] || PAL.steel);
  const H = (a) => [a.hero.x, a.hero.y];                                  // hero feet (TL)
  const tgt = (a, L, i) => a.ent(L.tid !== undefined ? L.tid : i !== undefined ? i : 0);
  // ---- sword arc around the hero (KArc): shape = [tilt, a0, a1] like Totem Legend's cat CUTS
  const CUTS = { rise: [1.05, -1.0, 1.7], fall: [-1.05, 1.6, -1.0], flat: [0.12, -1.5, 1.5], flatR: [-0.12, 1.5, -1.5], up: [1.45, -0.7, 2.3], down: [1.45, 2.4, -0.3], slashL: [0.6, -1.4, 1.5], slashR: [-0.6, 1.4, -1.5], vert: [1.57, 2.2, -0.9] };
  const eO = k => 1 - (1 - k) * (1 - k) * (1 - k);
  const rgbaC = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  // sound: rings of a howl / roar / song rolling out in the screen plane — ")))" — 3 tones, glow, no zigzag
  class SoundRings {
    constructor(o) { Object.assign(this, { t: 0, layer: 'top', life: 0.6, n: 3, gap: 0.13, r0: 8, r1: 110, span: 0.85, w: 4.5, dir: 0, tall: 1.15 }, o); }
    update(dt) { this.t += dt; return this.t < this.life + this.n * this.gap; }
    draw() {
      const g = TL.ctx, [sx, sy] = TL.P(this.x, this.y, this.z), p = this.pal, sides = this.dir ? [this.dir] : [1, -1];
      g.save(); g.lineCap = 'round';
      for (let i = 0; i < this.n; i++) {
        const k = (this.t - i * this.gap) / this.life; if (k <= 0 || k >= 1) continue;
        const r = this.r0 + (this.r1 - this.r0) * eO(k), a = (1 - k) * Math.min(1, k * 6), w = this.w * (1 - k * 0.5);
        for (const sd of sides) {
          const c = sd > 0 ? 0 : Math.PI, arc = () => { g.beginPath(); g.ellipse(sx, sy, r, r * this.tall, 0, c - this.span, c + this.span); };
          g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.35 * a; g.strokeStyle = p[0]; g.lineWidth = w * 2.6; arc(); g.stroke();
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85 * a; g.strokeStyle = p[2]; g.lineWidth = w * 1.3; arc(); g.stroke();
          g.globalAlpha = a; g.strokeStyle = p[4]; g.lineWidth = Math.max(0.8, w * 0.42); arc(); g.stroke();
        }
      }
      g.restore();
    }
  }
  const FX = {
    sound(a, L) { const p = a.at(L.at || 'head', L); a.add(new SoundRings({ x: p[0] + (L.ox || 0), y: p[1], z: p[2], life: L.life || 0.6, n: L.n || 3, gap: L.gap || 0.13, r0: L.r0 || 8, r1: L.r1 || 110, span: L.span || 0.85, w: L.w || 4.5, dir: L.dir || 0, pal: pal(L.pal || 'gold') })); },
    // L: shape, R, W, z, lead (s until the edge is on the target), sweep, fade, pal, pet (petal chance), emb (ember chance), dx (TL px forward)
    arc(a, L) {
      const c = CUTS[L.shape || 'rise'] || CUTS.rise, [hx, hy] = H(a);
      a.add(new K3.KArc({ x: hx + (L.dx || 0), y: hy, z: L.z == null ? 40 : L.z, phi: L.phi || 0, tilt: L.tilt == null ? c[0] : L.tilt, a0: L.a0 == null ? c[1] : L.a0, a1: L.a1 == null ? c[2] : L.a1,
        R: L.R || 66, W: L.W || 18, lead: L.lead == null ? 0.04 : L.lead, sweep: L.sweep || 0.1, hold: L.hold || 0.04, fade: L.fade || 0.17, pal: pal(L.pal), pet: L.pet || 0, emb: L.emb || 0, glint: L.glint == null ? 1 : L.glint, edge: L.edge == null ? 0.2 : L.edge, trail: L.trail || 0, follow: L.follow ? 1 : 0, fz: L.follow ? (L.z == null ? 40 : L.z) : 0 }));
    },
    // the line a cut leaves on a target (KLine)
    line(a, L) {
      const e = tgt(a, L); a.add(new K3.KLine({ e, x: e.x, y: e.y, z: L.z == null ? 36 : L.z, ang: L.ang == null ? a.R(-0.9, 0.9) : L.ang, L: L.len || 60, w: L.w || 3.5, pal: pal(L.pal), hold: L.hold || 0.05, fade: L.fade || 0.14, ink: 0.4, delay: L.delay || 0 }));
    },
    glint(a, L) { const e = tgt(a, L); a.add(new K3.KGlint({ e, x: e.x, y: e.y, z: L.z == null ? 40 : L.z, s: L.s || 16, col: pal(L.pal)[2], life: L.life || 0.2 })); },
    burst(a, L) { const e = tgt(a, L); a.add(new K3.KBurst({ e, x: e.x, y: e.y, z: L.z == null ? 34 : L.z, R: L.R || 34, n: L.n || 9, pal: pal(L.pal), life: L.life || 0.24 })); },
    ring(a, L) { const p = L.at ? a.at(L.at, L) : [a.hero.x, 0, 0]; K3.ring({ x: p[0], y: p[1], r0: L.r0 || 10, r1: L.r1 || 90, w: L.w || 6, pal: pal(L.pal), life: L.life || 0.35, segs: L.segs || 3 }); },
    petals(a, L) { const p = a.at(L.at || 't1', L); K3.petals(p[0], p[1], p[2], L.n || 6, { spd: L.spd || 110, up: L.up || 80, im: L.im }); },
    embers(a, L) { const p = a.at(L.at || 't1', L); K3.embers(p[0], p[1], p[2], L.n || 8, { spd: L.spd || 160, up: L.up || 140, c: L.c }); },
    dust(a, L) { const p = a.at(L.at || 'feet', L); K3.dust(p[0], p[1], L.n || 4, { size: L.size || 40, spd: L.spd || 60, ring: L.ring || 0, life: L.life || 0.8, dir: L.dir, spread: L.spread }); },
    stones(a, L) { const p = a.at(L.at || 't1.feet', L); K3.stones(p[0], p[1], L.n || 6, { spd: L.spd || 190, up: L.up || 250, s: L.s || 1 }); },
    flare(a, L) { const p = a.at(L.at || 't1', L), S = VK.sys(L.layer || 'top'); VK.G.flare(S, p[0], p[1], p[2], L.size || 90, pal(L.pal)[2], L.life || 0.28); },
    sparks(a, L) { const p = a.at(L.at || 't1', L), S = VK.sys('top'); VK.G.sparks(S, p[0], p[1], p[2], L.n || 10, pal(L.pal)[3], L.spd || 260, L.up || 120, L.life || 0.45); },
    smoke(a, L) { const p = a.at(L.at || 't1.feet', L), S = VK.sys(L.layer || 'top'); VK.G.smoke(S, p[0], p[1], p[2], L.n || 6, L.tint || '#c9d0e0|#3a4258', L.size || 60, L.spd || 50, L.life || 0.9, L.rise || 20); },
    shards(a, L) { const p = a.at(L.at || 't1', L), S = VK.sys('top'); VK.G.shards(S, p[0], p[1], p[2], L.n || 8, L.spd || 200, L.up || 260, L.size || 1); },
    glints(a, L) { const p = a.at(L.at || 't1', L), S = VK.sys('top'); VK.G.glints(S, p[0], p[1], p[2], L.n || 6, L.r || 50, pal(L.pal)[3], L.life || 0.7); },
    crater(a, L) { const p = a.at(L.at || 't1.feet', L); VK.groundBreak(p[0], p[1], L.scale || 1, L.cold ? 1 : 0); },
    strike(a, L) { const p = a.at(L.at || 't1.feet', L); a.add(new VK.CStrike({ x: p[0], y: p[1], h: L.h || 170, w: L.w || 9, lite: L.lite })); },   // lite: half the debris (bolts in a row)
    // storm: Totem Legend's blizzard funnel (CStorm builds its own front half); move: TL px / s along x (a travelling whirlwind)
    storm(a, L) { const p = a.at(L.at || 't2.feet', L), n0 = a.st.fx.length, s0 = new VK.CStorm({ x: p[0], y: p[1], R: L.R || 130, H: L.Ht || 130, life: L.life || 3 }), parts = [s0].concat(a.st.fx.slice(n0)); a.add(s0);
      if (L.move) SH.every(L.life || 3, (f, dt) => { for (const q of parts) q.x += L.move * dt; }); },
    fangs(a, L) { const [hx, hy] = H(a); a.add(new VK.CFangs({ x: hx + 10, y: hy, phi: 0, n: L.n || 6, len: L.len || 200, life: L.life || 0.85 })); },
    crystal(a, L) { const p = a.at(L.at || 't1.feet', L); VK.crys({ x: p[0], y: p[1], w: L.w || 100, v: L.v || 0, life: L.life || 0.9 }); },
    cslash(a, L) { const [hx, hy] = H(a); a.add(new VK.CSlash({ x: hx, y: hy, z: L.z || 30, R: L.R || 88, W: L.W || 30, a0: L.a0 == null ? -1.2 : L.a0, a1: L.a1 == null ? 1.2 : L.a1, cols: L.cols || pal(L.pal).slice(1, 4) })); },
    cut(a, L) { const e = tgt(a, L); a.add(new VK.CCut({ e, ang: L.ang == null ? a.R(-0.8, 0.8) : L.ang, len: L.len || 46, z: L.z || 30 })); },
    rip(a, L) { const e = tgt(a, L); a.add(new VK.CRip({ x: e.x, y: e.y, z: L.z || 34, ang: L.ang == null ? -0.6 : L.ang, L: L.len || 46, cols: L.cols || [pal(L.pal)[2], pal(L.pal)[4]] })); },
    drops(a, L) { const e = tgt(a, L); VK.drops(e, L.n || 3); },
    orb(a, L) { const e = tgt(a, L); for (let i = 0; i < (L.n || 2); i++) a.add(new VK.COrb({ e, delay: i * 0.07, side: i % 2 ? 1 : -1 })); },
    plus(a, L) { for (let i = 0; i < (L.n || 3); i++) a.add(new VK.CPlus({ ox: a.R(-14, 14), z: 30 + i * 8, s: L.s || 5, life: 0.6 + i * 0.08 })); },
    // ---- SVG art pieces (vfx_tl.js TLA, names '<hero>:<piece>') ----
    // art: one picture. at, w (TL px), life, pop (s), s0/s1, fi/fo, rot/spin (rad), ax/ay, flat (lies on the ground), follow ('hero' | 't1'..), ox/oy/z, vz, under (dark print colour), layer
    art(a, L) {
      const p = L.at ? a.at(L.at, L) : [a.hero.x, a.hero.y, 0], fol = L.follow === 'hero' ? a.hero : /^t[123]$/.test(L.follow || '') ? a.ent(+L.follow[1] - 1) : null;
      const o = { n: L.n, x: p[0] + (fol ? 0 : (L.ox || 0)), y: p[1], z: (L.z != null ? L.z : p[2]) + (L.dz || 0), w: L.w || 60, life: L.life || 0.6, fi: L.fi == null ? 0.05 : L.fi, fo: L.fo == null ? 0.25 : L.fo, s0: L.s0 == null ? (L.pop ? 0.4 : 1) : L.s0, s1: L.s1 == null ? 1 : L.s1, pop: L.pop || 0,
        rot: L.rot || 0, spin: L.spin || 0, ax: L.ax == null ? 0.5 : L.ax, ay: L.ay == null ? 0.5 : L.ay, flat: L.flat ? 1 : 0, a: L.a == null ? 1 : L.a, vx: L.vx || 0, vy: L.vy || 0, vz: L.vz || 0, layer: L.layer || (L.flat ? 'ground' : 'top'), under: L.under, ua: L.ua, delay: L.delay || 0, sx: L.sx, sy2: L.sy };
      if (fol) { o.follow = fol; o.ox = (L.ox || 0) + (L.at ? p[0] - fol.x : 0); o.oy = L.oy || 0; o.z = (L.z != null ? L.z : (L.at ? p[2] - (fol.z || 0) : 0)) + (L.dz || 0); }
      if (L.grav) o.tick = (f, dt) => { f.vz -= L.grav * dt; if (f.z < 0) { f.z = 0; f.vz = -f.vz * 0.25; f.vx *= 0.5; f.vy *= 0.5; f.spin *= 0.5; } };
      return K3.sprite(o);
    },
    // fly: a picture travels from `from` to `to` in `dur` s (arc height `arc`), turned along its path (turn: 0 = keep rot), trail of glints; land: an effect name to fire at the end
    fly(a, L) {
      const A0 = a.at(L.from || 'hand', L), B0 = a.at(L.to || 't1', L), dur = L.dur || 0.25, arc = L.arc || 0, P2 = a.P;
      K3.sprite({ n: L.n, x: A0[0], y: A0[1], z: A0[2], w: L.w || 50, life: dur + (L.hold || 0.06), fi: 0.03, fo: L.fo || 0.08, s0: L.s0 || 0.7, s1: L.s1 || 1, pop: 0.08, rot: L.rot || 0, layer: 'top', under: L.under, ua: L.ua, sx: L.sx,
        tick: (f, dt) => { const k = Math.min(1, f.t / dur), e = L.ease === 'in' ? k * k : k; f.x = A0[0] + (B0[0] - A0[0]) * e; f.y = A0[1] + (B0[1] - A0[1]) * e; f.z = A0[2] + (B0[2] - A0[2]) * e + Math.sin(Math.PI * k) * arc;
          if (L.spin) f.rot = (L.rot || 0) + L.spin * f.t;
          else if (L.turn !== 0) { const q0 = P2(f.px == null ? f.x : f.px, f.py == null ? f.y : f.py, f.pz == null ? f.z : f.pz), q1 = P2(f.x, f.y, f.z); if (Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) > 0.3) f.rot = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]) + (L.rot || 0); }
          f.px = f.x; f.py = f.y; f.pz = f.z;
          if (L.trail && k < 1) { f.acc = (f.acc || 0) + dt; while (f.acc > 0.03) { f.acc -= 0.03; const S2 = VK.sys('top'); S2.add({ im: VK.tx(L.trail === 'core' ? 'core' : 'star', pal(L.pal)[2]), x: f.x, y: f.y, z: f.z, s0: (L.w || 50) * 0.35, s1: 2, life: 0.28, fo: 0.8, add: 1, rot: a.R(0, 1) }); } } } });
    },
    // debris: n pictures thrown out with gravity, bounce once, lie, fade (plates, feathers, rocks, coins …). names: n or ns[]
    debris(a, L) {
      const p = a.at(L.at || 't1', L), ns = L.ns || [L.n];
      for (let i = 0; i < (L.cnt || 5); i++) { const an = L.dir != null ? L.dir + a.R(-1, 1) * (L.spread || 0.7) : a.R(0, 6.283), v = (L.spd || 120) * a.R(0.5, 1.1);
        K3.sprite({ n: ns[i % ns.length], x: p[0], y: p[1], z: p[2], w: (L.w || 18) * a.R(0.75, 1.2), life: (L.life || 1) * a.R(0.8, 1.2), fi: 0.02, fo: 0.3, rot: a.R(0, 6.283), spin: a.R(-9, 9) * (L.spinK == null ? 1 : L.spinK), vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6, vz: (L.up || 160) * a.R(0.6, 1.1), layer: 'top', under: L.under, ua: 0.35,
          tick: (f, dt) => { f.vz -= (L.grav == null ? 520 : L.grav) * dt; if (L.drag) { const d = Math.exp(-L.drag * dt); f.vx *= d; f.vy *= d; if (f.vz < -(L.term || 9e9)) f.vz = -(L.term || 9e9); } if (f.z < 0) { f.z = 0; f.vz = -f.vz * 0.25; f.vx *= 0.4; f.vy *= 0.4; f.spin *= 0.3; } } });
      }
    },
    // gather: lights spiral into a point (charge-up), an orb grows there. src = anchor (followed while it lasts)
    gather(a, L) { const vfx = a.vfx, spec = L.at || 'tip'; SH.gather({ src: () => a.at(spec, L), life: L.life || 0.6, pal: pal(L.pal), n: L.n || 16, rad: L.rad || 46, R0: L.R0 || 2, R1: L.R1 || 12, img: L.img || 'star', orb: L.orb == null ? 1 : L.orb, ring: L.ring == null ? 1 : L.ring }); },
    pillar(a, L) { const p = a.at(L.at || 't1.feet', L); a.add(new SH.Pillar({ x: p[0], y: p[1], R: L.R || 40, H: L.Ht || 300, life: L.life || 0.75, drop: L.drop || 0.12, pal: pal(L.pal || 'holy') })); },
    beam(a, L) { const A0 = a.at(L.from || 'hand', L), B0 = a.at(L.to || 't3', L); a.add(new SH.Beam({ a: A0, b: B0, w: L.w || 30, grow: L.grow || 0.07, hold: L.hold || 0.14, fade: L.fade || 0.24, pal: pal(L.pal || 'holy') })); },
    helix(a, L) { SH.helix({ R: L.R || 30, H: L.Ht || 110, life: L.life || 1.1, turns: L.turns || 2.2, w: L.w || 7, pal: pal(L.pal || 'heal'), ph: L.ph || 0 }); },
    // wave: forward rings of sound (Totem Legend's ground-plane Wave zigzags in our side view, so it is drawn as screen-plane arcs)
    wave(a, L) { const p = a.at(L.at || 'head', L); a.add(new SoundRings({ x: p[0] + (L.ox || 0), y: p[1], z: p[2], life: L.life || 0.5, n: L.n || 1, gap: L.gap || 0.13, r0: L.r0 || 18, r1: Math.min(L.r1 || 120, 130), span: L.half || 0.7, w: L.w || 5, dir: L.dir || 1, pal: pal(L.pal || 'gold') })); },
    flat(a, L) { const p = a.at(L.at || 'feet', L), fol = L.follow === 'hero' ? a.hero : null; SH.flat({ n: L.n, x: p[0], y: p[1], z: 0, w: L.w || 120, life: L.life || 1, fi: L.fi || 0.15, fo: L.fo || 0.4, spin: L.spin == null ? 0.4 : L.spin, s0: L.s0 || 1, s1: L.s1 || 1, a: L.a == null ? 1 : L.a, pulse: L.pulse || 0, add: L.add || 0, follow: fol }); },
    flo(a, L) { const p = a.at(L.at || 'head', L); for (let i = 0; i < (L.cnt || 1); i++) SH.flo({ n: L.n, x: p[0] + a.R(-1, 1) * (L.jx || 0), y: p[1], z: p[2] + a.R(-1, 1) * (L.jz || 0), vz: L.vz == null ? 30 : L.vz, life: L.life || 1, w: L.w || 16, delay: (L.delay || 0) + i * (L.gap || 0), glow: L.glow, ga: L.ga, under: L.under, ua: L.ua }); },
    motes(a, L) { const p = a.at(L.at || 't1', L); SH.homeMotes(p[0], p[1], p[2], L.n || 5, pal(L.pal || 'heal')); },
    loops(a, L) { const e = tgt(a, L); a.add(new SH.Loops({ e, n: L.n || 2, r0: L.r0 || 46, pal: pal(L.pal || 'pink'), gold: L.gold == null ? 1 : L.gold, life: L.life || 0.55 })); },
    streak(a, L) { const A0 = a.at(L.from || 'feet', L), B0 = a.at(L.to || 't1', L); a.add(new K3.KStreak({ a: [A0[0], A0[1]], b: [B0[0], B0[1]], z: L.z || 26, w: L.w || 9, life: L.life || 0.22, pal: pal(L.pal), ink: 0.4 })); },
    thrust(a, L) { const [hx, hy] = H(a); a.add(new VK.CThrust({ x: hx + (L.dx || 0), y: hy, phi: 0, L: L.len || 150, z: L.z || 34, cols: [pal(L.pal)[2], pal(L.pal)[4]], grow: L.grow || 0.06, hold: L.hold || 0.07, fade: L.fade || 0.14 })); },
    chop(a, L) { const e = tgt(a, L); a.add(new VK.CChop({ x: e.x - 20, y: e.y, d: 1, up: !!L.up, W: L.W || 26, cols: L.cols || pal(L.pal).slice(1, 4) })); },
    whirl(a, L) { const p = a.at(L.at || 'feet', L); K3.whirlPetals(p[0], p[1], L.n || 14, { im: L.im, r0: L.r0 || 10, r1: L.r1 || 40, z0: L.z0 || 4, z1: L.z1 || 60, va: L.va || 7, out: L.out || 18, hold: L.hold || 0.5, s: L.s || 1, dir: L.dir || 1 }); },
    // aura: calm buff look for `life` s — a floor sigil that turns under the hero, a light ribbon spiralling up, motes rising
    aura(a, L) {
      const life = L.life || 1.6, P = pal(L.pal || 'gold');
      if (L.sigil) SH.flat({ n: L.sigil, x: a.hero.x, y: a.hero.y, w: L.w || 110, life, fi: 0.2, fo: 0.5, spin: L.spin == null ? 0.5 : L.spin, s0: 0.6, s1: 1, a: L.a || 0.9, follow: a.hero });
      else K3.ring({ x: a.hero.x, y: a.hero.y, r0: 20, r1: (L.w || 110) * 0.5, w: 5, pal: P, life: 0.6, segs: 4 });
      if (L.helix !== false) SH.helix({ R: L.R || 30, H: L.Ht || 100, life: Math.min(1.4, life), turns: 2, w: 6, pal: P });
      SH.every(life, (f, dt) => { f.acc = (f.acc || 0) + dt; while (f.acc > 0.12) { f.acc -= 0.12; const an = a.R(0, 6.283), r = a.R(14, 34), S2 = VK.sys('top'); S2.add({ im: VK.tx('star', P[2]), x: a.hero.x + Math.cos(an) * r, y: a.hero.y + Math.sin(an) * r, z: a.R(4, 30), vz: a.R(40, 80), s0: 3, s1: a.R(9, 14), life: a.R(0.5, 0.9), fo: 0.6, add: 1 }); } });
    },
  };
  // ---- ground eruptions along a line (earth waves, fissures): cracks, stones, dust and a jutting rock at each step
  FX.quake = (a, L) => {
    const A0 = a.at(L.from || 'front:1,0', L), B0 = a.at(L.to || 'front:8,0', L), n = L.n || 7, gap = L.gap || 0.05, rocks = L.rocks || ['croc:mud0', 'croc:mud1', 'croc:mud2']; let i = 0;
    SH.every(n * gap + 0.05, f => {
      while (i < n && f.t >= i * gap) {
        const k = n > 1 ? i / (n - 1) : 0, x = A0[0] + (B0[0] - A0[0]) * k, y = A0[1] + (B0[1] - A0[1]) * k, sc = (L.s0 == null ? 0.7 : L.s0) + ((L.s1 == null ? 1 : L.s1) - (L.s0 == null ? 0.7 : L.s0)) * k;
        a.add(new VK.CCrack({ x, y, R: 34 * sc, n: 5, life: L.life || 1.1, hot: L.cold ? '#6b4a3a' : (L.hot || '#ffb347') }));
        K3.stones(x, y, L.stones == null ? 3 : L.stones, { spd: 130, up: 230, s: sc, col: L.col });
        K3.dust(x, y, 2, { size: 44 * sc, spd: 40, life: 0.6 });
        if (rocks.length) K3.sprite({ n: rocks[i % rocks.length], x, y, z: 0, w: (L.rw || 26) * sc, life: 0.75, fi: 0.02, fo: 0.25, s0: 0.3, s1: 1, pop: 0.09, rot: a.R(-0.4, 0.4), ay: 0.85, layer: 'top' });
        i++;
      }
    });
  };
  // flames licking up round the hero (rage, fire forms) for `life` s; front half in front of him, back half behind
  FX.flames = (a, L) => {
    const life = L.life || 1.2, every = L.every || 0.05, ns = L.ns || ['cat:flame0', 'cat:flame1', 'cat:flame2'], who = L.tid !== undefined ? a.ent(L.tid) : a.hero;
    SH.every(life, (f, dt) => {
      f.acc = (f.acc || 0) + dt;
      while (f.acc > every) {
        f.acc -= every; const an = a.R(0, 6.283), r = a.R(L.r0 || 10, L.r1 || 26), front = Math.sin(an) > 0;
        K3.sprite({ n: ns[(a.R(0, ns.length)) | 0], x: who.x + Math.cos(an) * r, y: who.y + Math.sin(an) * r, z: (who.z || 0) + a.R(0, L.h || 26), w: a.R(14, 24) * (L.s || 1), life: a.R(0.35, 0.6), fi: 0.05, fo: 0.25, s0: 0.4, s1: 1, pop: 0.1, vz: a.R(40, 90), layer: front ? 'top' : 'ground', ay: 0.9 });
      }
      if (!L.noEmb && a.R(0, 1) < dt * 18) K3.embers(who.x, who.y, a.R(10, 50), 1, { spd: 40, up: 90, c: L.c });
    });
  };
  // burning ground for `life` s: a glowing scorch decal, flame tongues popping up all over it, embers (Totem Legend fire field look)
  FX.firefield = (a, L) => {
    const p = a.at(L.at || 't2.feet', L), R = L.R || 60, life = L.life || 3, P = pal(L.pal || 'fire'), ns = L.ns || ['cat:flame0', 'cat:flame1', 'cat:flame2'];
    K3.sprite({ x: p[0], y: p[1], z: 0, w: 1, life, fi: 0.2, fo: 0.5, layer: 'ground', paint: (f, x, y, s, al) => { const g = TL.ctx; g.save(); g.translate(x, y); g.scale(1, TL.K); const gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, 'rgba(40,8,4,' + 0.55 * al + ')'); gr.addColorStop(0.7, 'rgba(60,12,6,' + 0.35 * al + ')'); gr.addColorStop(1, 'rgba(60,12,6,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 6.283); g.fill(); g.globalCompositeOperation = 'lighter'; const g2 = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.9); g2.addColorStop(0, rgbaC(P[3], 0.45 * al)); g2.addColorStop(0.6, rgbaC(P[2], 0.25 * al)); g2.addColorStop(1, rgbaC(P[1], 0)); g.fillStyle = g2; g.beginPath(); g.arc(0, 0, R * 0.9, 0, 6.283); g.fill(); g.restore(); } });
    SH.every(life - 0.3, (f, dt) => { f.acc = (f.acc || 0) + dt; while (f.acc > (L.every || 0.06)) { f.acc -= (L.every || 0.06); const an = a.R(0, 6.283), r = R * Math.sqrt(a.R(0, 1)) * 0.9;
      K3.sprite({ n: ns[(a.R(0, ns.length)) | 0], x: p[0] + Math.cos(an) * r, y: p[1] + Math.sin(an) * r, z: 0, w: a.R(16, 28) * (L.s || 1), life: a.R(0.4, 0.7), fi: 0.05, fo: 0.3, s0: 0.3, s1: 1, pop: 0.12, ay: 0.95, layer: Math.sin(an) > 0 ? 'top' : 'ground' }); }
      if (a.R(0, 1) < dt * 10) K3.embers(p[0] + a.R(-R, R) * 0.6, p[1], 4, 1, { spd: 30, up: 110 }); });
  };
  // minion: a picture that hovers near the hero (or a point) for `life` s, bobbing; every `every` s it shoots an orbshot at `to`
  FX.minion = (a, L) => {
    const off = L.off || [-30, 0, 46], life = L.life || 2, P = pal(L.pal || 'fire'), host = L.at ? null : a.hero, p0 = L.at ? a.at(L.at, L) : null;
    K3.sprite({ n: L.n || 'monkey:imp', x: 0, y: 0, z: 0, w: L.w || 26, life, fi: 0.05, fo: 0.3, s0: 0.2, s1: 1, pop: 0.18, layer: 'top', delay: L.delay || 0,
      tick: (f, dt) => { const bx = host ? host.x + off[0] : p0[0], by = host ? host.y + off[1] : p0[1], bz = host ? (host.z || 0) + off[2] : p0[2];
        f.x = bx + Math.sin(f.t * 2.3 + (L.ph || 0)) * 4; f.y = by; f.z = bz + Math.sin(f.t * 3.1 + (L.ph || 0)) * 5; f.rot = Math.sin(f.t * 4 + (L.ph || 0)) * 0.12;
        if (TL.RND() < dt * 6) K3.embers(f.x, f.y, f.z - 6, 1, { spd: 20, up: 50 });
        if (L.every && L.to && f.t > (L.first || 0.4)) { f.next = f.next == null ? (L.first || 0.4) : f.next; if (f.t >= f.next && f.t < life - 0.3) { f.next += L.every; const B0 = a.at(L.to, L); FX.orbshot(a, { to: L.to, dur: L.dur || 0.2, R: L.R || 6, pal: L.pal || 'fire', emb: 20, _from: [f.x, f.y, f.z] }); } } } });
  };
  // orbiters: pictures circling the hero (front half drawn in front of him, back half behind) for `life` s
  FX.orbiters = (a, L) => {
    const n = L.cnt || 3, life = L.life || 2, R = L.R || 34, zc = L.z || 34, ctr = L.tid !== undefined ? a.ent(L.tid) : L.at ? (() => { const q = a.at(L.at, L); return { x: q[0], y: q[1] }; })() : a.hero;
    for (let i = 0; i < n; i++) K3.sprite({ n: L.n || 'monkey:imp', x: ctr.x, y: ctr.y, z: zc, w: L.w || 22, life, fi: 0.05, fo: 0.3, s0: 0.2, s1: 1, pop: 0.18, layer: 'top', delay: L.delay || 0,
      tick: (f) => { const an = (L.va || 2.2) * f.t + i * 6.283 / n; f.x = ctr.x + Math.cos(an) * R; f.y = ctr.y + Math.sin(an) * R * 0.9; f.z = zc + Math.sin(f.t * 3 + i) * 5; f.layer = Math.sin(an) > 0 ? 'top' : 'ground'; if (L.tangent) f.rot = (L.va || 2.2) > 0 ? -an : an;
        if (L.emb && TL.RND() < 0.1) K3.embers(f.x, f.y, f.z - 4, 1, { spd: 20, up: 40 }); } });
  };
  // rise: a picture grows up out of the ground (stone pillars, spikes), holds, sinks back
  FX.rise = (a, L) => {
    const p = a.at(L.at || 't1.feet', L), up = L.up || 0.12, hold = L.hold || 0.5, sink = L.sink || 0.25;
    K3.sprite({ n: L.n, x: p[0] + (L.ox || 0), y: p[1], z: 0, w: L.w || 30, life: up + hold + sink, fi: 0.01, fo: 0.08, ay: L.ay == null ? 0.96 : L.ay, layer: 'top', rot: L.rot || 0, sx: L.sx,
      tick: f => { const t = f.t; f.sy2 = t < up ? (1 - Math.pow(1 - t / up, 3)) * (1 + 0.2 * Math.sin(Math.PI * t / up)) : t < up + hold ? 1 : Math.max(0.02, 1 - (t - up - hold) / sink); } });
    K3.dust(p[0] + (L.ox || 0), p[1], 3, { size: (L.w || 30) * 1.2, spd: 50, life: 0.6 }); K3.stones(p[0] + (L.ox || 0), p[1], L.stones || 4, { spd: 140, up: 200 });
  };
  // stomp: a heavy foot or blow on the ground — broken ring, dust ring, stones, a short crack
  FX.stomp = (a, L) => {
    const p = a.at(L.at || 'feet', L), sc = L.scale || 1;
    K3.ring({ x: p[0], y: p[1], r0: 8 * sc, r1: 70 * sc, w: 6, pal: pal(L.pal || 'earth'), life: 0.4, segs: 4 });
    K3.dust(p[0], p[1], 6, { size: 42 * sc, spd: 70, ring: 14 * sc, life: 0.7 });
    K3.stones(p[0], p[1], L.n || 5, { spd: 150, up: 220, s: sc });
    a.add(new VK.CCrack({ x: p[0], y: p[1], R: 46 * sc, n: 6, life: 0.9, hot: L.hot || '#6b4a3a' }));
  };
  // orbshot: a glowing orb of light (Totem Legend sheep orb: ink halo, additive glow, white core, turning star) flies A → B; burst on arrival
  FX.orbshot = (a, L) => {
    const A0 = L._from || a.at(L.from || 'tip', L), B0 = a.at(L.to || 't1', L), dur = L.dur || 0.22, P = pal(L.pal || 'holy'), R = L.R || 8, arc = L.arc || 0;
    K3.sprite({ x: A0[0], y: A0[1], z: A0[2], w: 1, life: dur + 0.02, fi: 0.02, fo: 0.03, layer: 'top',
      paint: (f, x, y, s, al) => { if (L.n) { const g = TL.ctx, im = (L.tintArt && TL.ctint(L.n, L.tintArt)) || TLA.get(L.n); if (im) { const [aw, ah] = TLA.size(L.n), w2 = L.w || 30, h2 = w2 * ah / aw; g.save(); g.translate(x, y); g.rotate((f.ang || 0) + (L.rot == null ? -1.5708 : L.rot)); g.globalAlpha = al; g.drawImage(im, -w2 / 2, -h2 * (L.ay == null ? 0.72 : L.ay), w2, h2); g.restore(); } } SH.orb(x, y, R * (0.8 + 0.2 * Math.min(1, f.t / 0.06)), P, f.t, al); },
      tick: (f, dt) => {
        const k = Math.min(1, f.t / dur), px = f.x, pz = f.z; f.x = A0[0] + (B0[0] - A0[0]) * k; f.y = A0[1] + (B0[1] - A0[1]) * k; f.z = A0[2] + (B0[2] - A0[2]) * k + Math.sin(Math.PI * k) * arc;
        if (f.t > 0) { const dx = f.x - px, dz = f.z - pz; if (Math.abs(dx) + Math.abs(dz) > 0.01) f.ang = Math.atan2(-dz, dx); }
        if (L.emb && TL.RND() < dt * L.emb) K3.embers(f.x, f.y, f.z, 1, { spd: 30, up: 40 });
        f.acc = (f.acc || 0) + dt; while (f.acc > 0.04) { f.acc -= 0.04; VK.sys('top').add({ im: VK.tx('core', P[2]), x: f.x, y: f.y, z: f.z, s0: R * 2.4, s1: 1, life: 0.2, fo: 0.8, add: 1 }); }
        if (k >= 1 && !f.done) { f.done = 1; const S2 = VK.sys('top'); VK.G.flare(S2, B0[0], B0[1], B0[2], (L.boom || 60), P[2], 0.26); VK.G.sparks(S2, B0[0], B0[1], B0[2], L.sparks || 8, P[3], 200, 100, 0.4); }
      } });
  };
  // fall: a picture drops from the sky onto a point and lands `lead` s later (blade down), sticks for `stick` s, then fades; landing = flare, broken ring, dust, stones
  // how each picture falls tip-first: rotation + the anchor at the tip (fractions of the unrotated picture)
  const FALLDIR = { 'lion:javelin': [1.5708, 0.98, 0.5], 'lion:keraunos': [1.5708, 0.98, 0.5], 'wolf:spear': [0, 0.5, 0.98], 'wolf:axeGold': [-1.5708, 0.04, 0.42], 'wolf:axeRed': [-1.5708, 0.04, 0.42], 'wolf:axeIce': [-1.5708, 0.04, 0.42],
    'jag:dagger': [1.5708, 0.98, 0.5], 'jag:spear': [0, 0.5, 0.98], 'croc:spear': [1.5708, 0.98, 0.5], 'sheep:needle': [1.5708, 0.98, 0.5], 'x:arrow': [1.5708, 0.98, 0.5], 'lion:column': [0, 0.5, 0.98], 'sheep:column': [0, 0.5, 0.98] };
  FX.fall = (a, L) => {
    const p = a.at(L.at || 't1.feet', L), lead = L.lead || 0.18, h = L.h || 220, P = pal(L.pal || 'holy'), stick = L.stick == null ? 0.5 : L.stick, ox = L.ox || 0, fd = FALLDIR[L.n] || (/arrow/i.test(L.n || '') ? FALLDIR['x:arrow'] : [0, 0.5, 0.9]);
    K3.sprite({ n: L.n, x: p[0] + ox + (L.slant || 0), y: p[1], z: h, w: L.w || 40, life: lead + stick + 0.3, fi: 0.03, fo: 0.3, rot: (L.rot == null ? fd[0] : L.rot) + (L.jit || 0), ax: L.ax == null ? fd[1] : L.ax, ay: L.ay == null ? fd[2] : L.ay, layer: 'top', under: L.under,
      tick: (f, dt) => {
        const k = Math.min(1, f.t / lead); f.z = h * (1 - k * k) + (L.sink || 0) * (k >= 1 ? -1 : 0); f.x = p[0] + ox + (L.slant || 0) * (1 - k);
        if (k < 1) { f.acc = (f.acc || 0) + dt; while (f.acc > 0.03) { f.acc -= 0.03; VK.sys('top').add({ im: VK.tx('core', P[2]), x: f.x, y: f.y, z: f.z + (L.w || 40) * 0.6, s0: (L.w || 40) * 0.35, s1: 1, life: 0.2, fo: 0.8, add: 1 }); } }
        if (k >= 1 && !f.done) { f.done = 1; const S2 = VK.sys('top');
          VK.G.flare(S2, p[0] + ox, p[1], 6, L.boom || 70, P[2], 0.28); K3.ring({ x: p[0] + ox, y: p[1], r0: 6, r1: L.ring || 60, w: 5, pal: P, life: 0.35, segs: 4 });
          if (L.dust !== false) K3.dust(p[0] + ox, p[1], 3, { size: 34, spd: 50, life: 0.6 }); if (L.stones) K3.stones(p[0] + ox, p[1], L.stones, { spd: 150, up: 200 }); }
      } });
  };
  // rainfall of pictures over an area: n falls spread over `dur` s on the targets (or around `at`), each with its own picture from ns
  FX.weapons = (a, L) => {
    const ns = L.ns || ['wolf:axeGold'], n = L.cnt || 8, dur = L.dur || 1.2; let i = 0;
    SH.every(dur + 0.05, f => {
      while (i < n && f.t >= i * dur / n) {
        const tgt = ['t1', 't2', 't3'][i % 3], j = (i * 37 % 11) / 11 - 0.5;
        FX.fall(a, { at: tgt + '.feet', ox: j * (L.spread || 60), n: ns[i % ns.length], w: L.w || 44, lead: L.lead || 0.16, h: L.h || 240, jit: j * 0.35, stick: L.stick == null ? 0.4 : L.stick, pal: L.pal, boom: L.boom || 50, ring: L.ring || 46, stones: L.stones == null ? 2 : L.stones, dust: L.dust, slant: L.slant || 0 });
        i++;
      }
    });
  };
  // a gold coin with a paw stamp (shared: luck, loot, shops)
  TL.art({ 'x:coin': TL.SVG(40, 40, TL.rg('c', 0.38, 0.34, 0.7, [[0, '#fff6c0'], [0.45, '#ffcf3a'], [1, '#b8741a']]) + TL.rg('i', 0.5, 0.5, 0.5, [[0, '#ffe07a'], [1, '#d8961a']]),
    `<circle cx="20" cy="20" r="18.5" fill="url(#c)"/><circle cx="20" cy="20" r="13.5" fill="url(#i)" stroke="#a8620e" stroke-width="1"/>` +
    `<g fill="#a8620e"><ellipse cx="20" cy="22.6" rx="4.6" ry="3.8"/><circle cx="15.3" cy="17.4" r="1.9"/><circle cx="18.4" cy="15.3" r="1.9"/><circle cx="21.6" cy="15.3" r="1.9"/><circle cx="24.7" cy="17.4" r="1.9"/></g>` +
    `<path d="M8 13 C11 7 17 4 23 4" stroke="#ffffff" stroke-width="2.4" fill="none" opacity=".75" stroke-linecap="round"/>`) });
  // a TL-style arrow (no outline): wood shaft, steel head with a white edge, red fletching
  TL.art({ 'x:arrow': TL.SVG(120, 24,
    TL.lg('s', 0, 0, 1, 0, [[0, '#6a4020'], [0.5, '#c08a48'], [1, '#7a4a24']]) + TL.lg('h', 0, 0, 1, 1, [[0, '#ffffff'], [0.5, '#cfe0f0'], [1, '#6a84a8']]),
    `<rect x="22" y="10.6" width="78" height="2.8" rx="1.4" fill="url(#s)"/><path d="M98 4 L119 12 L98 20 L103 12 Z" fill="url(#h)"/><path d="M101 8.6 L115 12 L101 12 Z" fill="#ffffff" opacity=".85"/>` +
    `<path d="M3 4 L26 10 L31 12 L26 14 L3 20 L12 12 Z" fill="#d81e2c"/><path d="M8 6.8 L26 11 L12 12 Z" fill="#ffc4c4" opacity=".9"/><path d="M8 17.2 L26 13 L12 12 Z" fill="#8a0a14" opacity=".6"/>`) });
  TL.fx(FX);
  TL.PAL = PAL; TL.pal = pal; TL.CUTS = CUTS;
})(typeof window !== 'undefined' ? window : globalThis);
