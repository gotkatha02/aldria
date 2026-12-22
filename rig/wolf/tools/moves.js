#!/usr/bin/env node
// moves.js: author the wolf's one-handed move set (idle, walk, run, attack1-3, hurt) from key poses and write it
// into char.json (skeleton.animations + meta). The pose math is the Pose Studio's own (studio.js poseToDeltas,
// leg IK with the boot kept on the ground), so the studio and the Spine export show exactly these moves.
//
// usage: node moves.js CHAR_JSON [OUT_JSON]
//
// Units used below:
//   hip  [x, y]  hip (root) offset from the setup pose in px, y up (negative y = crouch)
//   lean         torso lean in degrees, + = forward          nod   head tilt in the world, + = chin down
//   sq, sw       torso squash: length and width scale (1 = none)
//   nf, nb       near / far ankle: [world x, lift] in px (the near leg is the one drawn in front)
//   U, F, w      near arm: upper arm and forearm directions in screen degrees (0 = forward, 90 = down,
//                -90 = up, 180 = back) and the wrist: sword direction minus forearm direction (-45 = the
//                studio's default grip, -90 = blade square to the forearm, 0 = blade in line with it)
//   u, f         far arm, same units (the far hand is free in this set)
'use strict';
const fs = require('fs');

const RAD = Math.PI / 180;
const wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
const file = process.argv[2], outFile = process.argv[3] || file;
const C = JSON.parse(fs.readFileSync(file, 'utf8'));
const rd = C.rigdef, SK = C.skeleton, META = C.meta;
const W = rd.W, LEN = rd.lengths;
const LEG = LEN.thigh_f + LEN.shin_f;

// ------------------------------------------------------------------ bones (same transform rules as studio/rig.js)
const bones = SK.bones.map(b => ({ data: b, parent: null, x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 }));
const B = {};
bones.forEach(b => { B[b.data.name] = b; });
bones.forEach(b => { if (b.data.parent) b.parent = B[b.data.parent]; });
function applyDeltas(D) {
  for (const b of bones) {
    const d = b.data, q = D[d.name] || {};
    b.x = (d.x || 0) + (q.x || 0); b.y = (d.y || 0) + (q.y || 0); b.rotation = (d.rotation || 0) + (q.rot || 0);
    b.scaleX = (d.scaleX === undefined ? 1 : d.scaleX) * (q.sx === undefined ? 1 : q.sx);
    b.scaleY = (d.scaleY === undefined ? 1 : d.scaleY) * (q.sy === undefined ? 1 : q.sy);
  }
  for (const b of bones) {
    const rx = b.rotation * RAD, ry = (b.rotation + 90) * RAD;
    const la = Math.cos(rx) * b.scaleX, lb = Math.cos(ry) * b.scaleY, lc = Math.sin(rx) * b.scaleX, ld = Math.sin(ry) * b.scaleY;
    const p = b.parent;
    if (!p) { Object.assign(b, { a: la, b: lb, c: lc, d: ld, worldX: b.x, worldY: b.y }); continue; }
    b.a = p.a * la + p.b * lc; b.b = p.a * lb + p.b * ld; b.c = p.c * la + p.d * lc; b.d = p.c * lb + p.d * ld;
    b.worldX = p.a * b.x + p.b * b.y + p.worldX; b.worldY = p.c * b.x + p.d * b.y + p.worldY;
    if (b.data.transform === 'noScale') {
      const ang = Math.atan2(b.c, b.a), det = p.a * p.d - p.b * p.c, k = Math.sqrt(Math.abs(det)), sg = det < 0 ? -1 : 1;
      b.a = Math.cos(ang) * k * b.scaleX; b.c = Math.sin(ang) * k * b.scaleX;
      b.b = -Math.sin(ang) * k * b.scaleY * sg; b.d = Math.cos(ang) * k * b.scaleY * sg;
    }
  }
}
const toWorld = (name, x, y) => { const b = B[name]; return [b.a * x + b.b * y + b.worldX, b.c * x + b.d * y + b.worldY]; };

// ------------------------------------------------------------------ pose -> bone deltas (studio.js, clip bones)
const REACH = { over: -Infinity };
const ankle0 = s => rd.ankle[s];
function footLow(s, tilt) {
  const f = rd.feet[s], r = tilt * RAD;
  return Math.min(...f.pts.map(([px, py]) => px * Math.sin(r) + py * Math.cos(r)));
}
function ikLeg(s, hip, ank) {
  const th = 'thigh_' + s, sh = 'shin_' + s, A0 = ankle0(s);
  const H = [W[th][0] + hip[0], W[th][1] + hip[1]], A = [A0[0] + ank[0], A0[1] + ank[1]];
  const L1 = LEN[th], L2 = LEN[sh];
  const vx = A[0] - H[0], vy = A[1] - H[1];
  let d = Math.hypot(vx, vy);
  REACH.over = Math.max(REACH.over, d - (L1 + L2));                 // > 0: the foot cannot reach its target (slides)
  d = Math.min(Math.max(d, 0.25 * (L1 + L2)), (L1 + L2) * 0.9999);
  const phi = Math.atan2(vy, vx), al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const t1 = phi + al, K = [H[0] + L1 * Math.cos(t1), H[1] + L1 * Math.sin(t1)], t2 = Math.atan2(A[1] - K[1], A[0] - K[0]);
  const t1d = t1 / RAD, t2d = t2 / RAD, t1s = W[th][2], t2s = W[sh][2];
  return { D: { [th]: { rot: wrap(t1d - t1s) }, [sh]: { rot: wrap((t2d - t1d) - (t2s - t1s)) } }, rel: wrap(t2d - t2s) };
}
function leg(s, hip, ank) {          // no foot bone: lift the ankle so the boot never goes into the ground
  const off = [ank[0], ank[1]]; let D = null;
  for (let i = 0; i < 4; i++) {
    const r = ikLeg(s, hip, off); D = r.D;
    const need = -footLow(s, r.rel) - (ankle0(s)[1] + off[1]);
    if (need <= 0.05) break;
    off[1] += need;
  }
  return D;
}
function poseToDeltas(P) {
  const D = {};
  D.root = { x: P.x, y: P.y };
  D.torso = { rot: -P.lean, sx: P.sq, sy: P.sw };
  D.head = { rot: -P.head };
  for (const s of ['f', 'b']) {
    const aw = W['arm_' + s][2], fw = W['fore_' + s][2], ww = W['weapon_' + s][2];
    const U = P['U' + s], F = P['F' + s], Wp = P['W' + s];
    D['arm_' + s] = { rot: U - aw + P.lean };
    D['fore_' + s] = { rot: (F - U) - (fw - aw) };
    D['weapon_' + s] = { rot: (Wp - F) - (ww - fw) };
    Object.assign(D, leg(s, [P.x, P.y], P['f' + s]));
  }
  return D;
}

// ------------------------------------------------------------------ authoring units -> studio params
function toParams(p) {
  const P = { x: p.hip[0], y: p.hip[1], lean: p.lean, head: p.nod - p.lean, sq: p.sq, sw: p.sw };
  P.Uf = -p.U; P.Ff = -p.F; P.Wf = -(p.F + p.w);
  P.Ub = -p.u; P.Fb = -p.f; P.Wb = -(p.f + (p.w2 === undefined ? -45 : p.w2));
  P.ff = [p.nf[0] - ankle0('f')[0], p.nf[1]];
  P.fb = [p.nb[0] - ankle0('b')[0], p.nb[1]];
  return P;
}

// ------------------------------------------------------------------ easing and key interpolation
const EASE = {
  l: t => t,
  io: t => t * t * (3 - 2 * t),
  o: t => 1 - (1 - t) * (1 - t),
  o3: t => 1 - (1 - t) ** 3,
  i: t => t * t,
  i3: t => t * t * t,
  h: () => 0,
};
const FIELDS = ['lean', 'nod', 'sq', 'sw', 'U', 'F', 'w', 'u', 'f', 'tail'];
function lerpPose(a, b, s) {
  const o = {};
  for (const k of FIELDS) o[k] = a[k] + (b[k] - a[k]) * s;
  for (const k of ['hip', 'nf', 'nb']) o[k] = [a[k][0] + (b[k][0] - a[k][0]) * s, a[k][1] + (b[k][1] - a[k][1]) * s];
  return o;
}
function filled(keys) {             // every key carries every field (missing ones from the key before)
  const out = []; let prev = null;
  for (const k of keys) { const o = Object.assign({}, prev || {}, k); out.push(o); prev = o; }
  return out;
}
function sampler(keys) {
  const K = filled(keys);
  return t => {
    if (t <= K[0].t) return K[0];
    for (let i = 0; i + 1 < K.length; i++) {
      const a = K[i], b = K[i + 1];
      if (t <= b.t) return lerpPose(a, b, EASE[a.e || 'io']((t - a.t) / (b.t - a.t)));
    }
    return K[K.length - 1];
  };
}

// ------------------------------------------------------------------ poses
// Stances follow kenjutsu kamae read in side view: knees bent, weight low, the far (left) foot forward so the
// legs do not cross in the 3/4 view, the sword hand forward with the tip near head height (chudan / seigan),
// the free fist up as a guard. Every move starts and ends in this stance so moves chain cleanly.
const READY = { hip: [4, -14], lean: 4, nod: 2, sq: 1, sw: 1, nf: [-108, 0], nb: [80, 0],
                U: 66, F: -12, w: -30, u: 82, f: 22, tail: 0 };
const pose = o => Object.assign({}, READY, o);

const SWORD_TIP = 330;               // reach of the longest one-handed weapons that use this set (sword, axe)
const HULL = rd.weapons.sword.hull.map(([x, y]) => [x * SWORD_TIP / 302, y]);

// ------------------------------------------------------------------ moves
const MOVES = {};
const breath = ph => (ph < 0.6 ? EASE.io(ph / 0.6) : 1 - EASE.io((ph - 0.6) / 0.4));   // inhale slower than exhale

// idle: the ready stance breathing; the sword tip, head and tail follow a little late.
MOVES.idle = { dur: 2.0, loop: true, fps: 30, at: t => {
  const ph = t / 2.0, br = breath(ph), late = breath(((ph - 0.08) % 1 + 1) % 1);
  return pose({ hip: [4, -14 + 6 * br], lean: 4 - 1.5 * br, sq: 1 + 0.012 * br, sw: 1 - 0.008 * br,
                nod: 2 - 2.5 * late, U: 66 - 3 * late, F: -12 - 4 * late, w: -30 - 2 * late,
                u: 82 - 3 * late, f: 22 - 4 * late, tail: 6 * Math.sin(2 * Math.PI * (ph - 0.15)) });
} };

// walk and run: feet planted on the ground (contact - down - passing - up), two bounces a cycle, the sword
// kept in the ready grip (a blade swung behind would cut through the tail).
function gait(o) {
  const { dur, stride, duty, lift, bob, lean0 } = o;
  const speed = stride / (duty * dur);
  const foot = (p, cx) => {
    p = ((p % 1) + 1) % 1;
    if (p < duty) return [cx + stride / 2 - stride * (p / duty), 0];
    const u = (p - duty) / (1 - duty);
    if (o.kick) {                                               // heel up behind first, then reach forward
      const x = cx - stride / 2 + stride * EASE.io(Math.min(1, Math.max(0, (u - 0.15) / 0.85)));
      return [x - o.kick * Math.sin(Math.PI * Math.min(1, u / 0.7)) ** 1.2 * (1 - u), lift * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.7 * (1 - 0.45 * u)];
    }
    return [cx - stride / 2 + stride * EASE.io(u), lift * Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 0.9];
  };
  return { speed, at: t => {
    const ph = t / dur;
    const dn = o.downAt === undefined ? 0.1 : o.downAt;          // lowest just after each contact
    const bounce = Math.cos(4 * Math.PI * (ph - dn));             // 1 at the lowest point, -1 at the highest
    const body = { hip: [o.hipX || 0, o.hipY - bob * (1 + bounce) / 2 + (o.air ? o.air * Math.max(0, -bounce) : 0)],
                   lean: lean0 + o.rock * Math.cos(4 * Math.PI * (ph - dn - 0.05)),
                   nf: foot(ph, o.cf), nb: foot(ph + 0.5, o.cb) };
    return Object.assign(body, o.upper(ph, bounce));
  } };
}
const walk = gait({ dur: 1.0, stride: 0.78 * LEG, duty: 0.6, lift: 0.13 * LEG, bob: 7, lean0: 2, rock: 1,
  hipY: -30, cf: -40, cb: 40, upper: (ph, bounce) => {
    const sw = Math.cos(2 * Math.PI * (ph - 0.04));            // +1: far arm forward (near leg forward)
    const late = Math.cos(2 * Math.PI * (ph - 0.12));          // the hanging blade swings a little late
    return { nod: 2 + 1.5 * bounce, sq: 1 - 0.008 * bounce, sw: 1 + 0.005 * bounce,
             U: 100 + 7 * sw, F: 84 + 9 * sw, w: -28 - 8 * late,
             u: 88 - 16 * sw, f: 70 - 40 * sw,
             tail: 4 * Math.sin(2 * Math.PI * (ph - 0.2)) };
  } });
MOVES.walk = { dur: 1.0, loop: true, fps: 30, speed: walk.speed, at: walk.at };

// run (user reference: a cartoon run cycle): strong forward lean, big stride with the back heel kicked up and
// the front leg reaching, both arms pumping wide with bent elbows. The sword hand pumps like the free hand and
// keeps the blade level, pointing forward (as the reference carries its prop), so it never reaches the tail.
const armPump = s => ({ U: 96 - 54 * s, F: 14 - 60 * s });     // s = +1 forward (fist at chest), -1 back (fist at hip)
const run = gait({ dur: 0.6, stride: 1.15 * LEG, duty: 0.34, lift: 0.5 * LEG, kick: 0.5 * LEG, bob: 14, air: 36,
  lean0: 18, rock: 2, hipY: -20, downAt: 0.08, cf: -40, cb: 40, upper: (ph, bounce) => {
    const sw = Math.cos(2 * Math.PI * (ph - 0.05));            // +1: far arm forward (near leg forward)
    const farA = armPump(sw);
    // the sword fist stops at the chest on the forward swing: any higher and it covers the mouth
    const nearA = -sw > 0 ? { U: 96 - 40 * -sw, F: 14 - 26 * -sw } : armPump(-sw);
    return { nod: -4 + 2 * bounce, sq: 1 - 0.015 * bounce, sw: 1 + 0.01 * bounce,
             U: nearA.U, F: nearA.F, w: 8 - nearA.F,
             u: farA.U, f: farA.F,
             tail: -10 + 6 * Math.sin(2 * Math.PI * (ph - 0.25)) };
  } });
MOVES.run = { dur: 0.6, loop: true, fps: 30, speed: run.speed, at: run.at };

// attack1: kesa-giri, a falling cut over the top. Wind-up to jodan / hasso (sword up and back, body coiled
// back, free fist aimed at the target), the cut lands with the arm out level and a lunge, follows through low,
// holds a beat (zanshin), recovers.
MOVES.attack1 = { dur: 0.5, hit: 0.18, fps: 60, at: sampler([
  { t: 0.00, ...READY, e: 'io' },
  { t: 0.07, ...pose({ hip: [0, -10], lean: 0, nod: -2, U: -40, F: -88, w: -36, u: 50, f: 10 }), e: 'o' },
  { t: 0.14, ...pose({ hip: [-4, -8], lean: -4, nod: -4, U: -80, F: -112, w: -40, u: 26, f: -6 }), e: 'i' },
  { t: 0.18, ...pose({ hip: [12, -22], lean: 11, nod: 6, U: 32, F: 108, w: -38, u: 96, f: 52 }), e: 'o' },
  { t: 0.22, ...pose({ hip: [14, -26], lean: 12, nod: 7, U: 30, F: 112, w: -40, u: 98, f: 56 }), e: 'l' },
  { t: 0.34, ...pose({ hip: [14, -24], lean: 11, nod: 6, U: 32, F: 110, w: -40, u: 96, f: 54 }), e: 'io' },
  { t: 0.50, ...READY },
]) };

// attack2: kiri-age, a rising cut. The blade dips low in front (gedan) as the body coils down, sweeps up
// through the target and finishes high behind the shoulder, the body opening up with it.
MOVES.attack2 = { dur: 0.52, hit: 0.21, fps: 60, at: sampler([
  { t: 0.00, ...READY, e: 'io' },
  { t: 0.15, ...pose({ hip: [-4, -48], lean: 16, nod: 6, U: 84, F: 70, w: -14, u: 36, f: -4,
                        sq: 0.98, sw: 1.015 }), e: 'i' },
  { t: 0.21, ...pose({ hip: [30, -30], lean: 6, nod: 0, U: -8, F: -16, w: -14, u: 108, f: 86,
                        nf: [-140, 0], nb: [134, 0], sq: 1.02, sw: 0.99 }), e: 'o3' },
  { t: 0.28, ...pose({ hip: [32, -14], lean: -6, nod: -6, U: -70, F: -108, w: -42, u: 124, f: 96,
                        nf: [-140, 0], nb: [134, 0] }), e: 'o' },
  { t: 0.33, ...pose({ hip: [32, -16], lean: -5, nod: -5, U: -68, F: -106, w: -42, u: 122, f: 94,
                        nf: [-140, 0], nb: [134, 0] }), e: 'io' },
  { t: 0.52, ...READY },
]) };

// attack3: the finisher, a leaping overhead cut (makko-giri). Deep crouch with the sword raised, a high jump
// with the body arched and the blade cocked behind, the cut comes down through the landing, a hard squash,
// a longer held beat, recover.
MOVES.attack3 = { dur: 0.9, hit: 0.45, fps: 60, at: sampler([
  { t: 0.00, ...READY, e: 'io' },
  { t: 0.20, ...pose({ hip: [-10, -72], lean: 10, nod: 4, U: -66, F: -120, w: -52, u: 50, f: 20,
                        nf: [-140, 0], nb: [100, 0], sq: 0.95, sw: 1.04 }), e: 'o' },
  { t: 0.35, ...pose({ hip: [40, 150], lean: -6, nod: -6, U: -88, F: -146, w: -52, u: -24, f: -46,
                        nf: [-40, 175], nb: [150, 165], sq: 1.04, sw: 0.97 }), e: 'i' },
  { t: 0.45, ...pose({ hip: [66, 40], lean: 18, nod: 8, U: 16, F: 18, w: -22, u: 112, f: 88,
                        nf: [-96, 50], nb: [170, 70], sq: 1.02, sw: 0.99 }), e: 'o' },
  { t: 0.50, ...pose({ hip: [72, -72], lean: 26, nod: 10, U: 78, F: 106, w: -30, u: 128, f: 100,
                        nf: [-92, 0], nb: [212, 0], sq: 0.93, sw: 1.06 }), e: 'o' },
  { t: 0.64, ...pose({ hip: [72, -62], lean: 23, nod: 10, U: 80, F: 108, w: -30, u: 126, f: 98,
                        nf: [-92, 0], nb: [212, 0], sq: 0.99, sw: 1.01 }), e: 'io' },
  { t: 0.90, ...READY },
]) };

// hurt: knocked back: hips shoved back, torso and head thrown back, arms flung, then back to the stance.
MOVES.hurt = { dur: 0.45, fps: 60, at: sampler([
  { t: 0.00, ...READY, e: 'o3' },
  { t: 0.07, ...pose({ hip: [-32, -14], lean: -18, nod: -16, U: 118, F: 140, w: -40, u: -110, f: -150,
                        sq: 0.97, sw: 1.03 }), e: 'io' },
  { t: 0.20, ...pose({ hip: [-20, -30], lean: -4, nod: -4, U: 70, F: 40, w: -42, u: 40, f: -10 }), e: 'io' },
  { t: 0.45, ...READY },
]) };

// ------------------------------------------------------------------ baking
const TIP_MIN = 6;                    // px above the ground
function framePose(p) {
  // keep the weapon above the ground: turn the wrist up (then the forearm) until the lowest hull point clears
  const q = Object.assign({}, p);
  for (let it = 0; it < 6; it++) {
    applyDeltas(poseToDeltas(toParams(q)));
    const low = Math.min(...HULL.map(([x, y]) => toWorld('weapon_f', x, y)[1]));
    if (low >= TIP_MIN) break;
    const dw = Math.min(25, (TIP_MIN - low) / 6 + 2);
    if (q.w > -95) q.w -= dw; else q.F -= dw;
  }
  return q;
}

function tailDrive(frames, dt, loop) {   // damped springs: the tail lags behind the hips' vertical motion
  const n = frames.length, hy = frames.map(f => f.hip[1]), acc = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    const a = hy[loop ? (i - 1 + n) % n : Math.max(0, i - 1)], c = hy[loop ? (i + 1) % n : Math.min(n - 1, i + 1)];
    acc[i] = (a - 2 * hy[i] + c) / (dt * dt);
  }
  const segs = 4, out = [...Array(segs)].map(() => new Array(n).fill(0));
  for (let s = 0; s < segs; s++) {
    const f0 = 2.2, z = 0.5, w0 = 2 * Math.PI * f0, delay = Math.round((0.045 * s) / dt), k = 0.018 * (1 + 0.35 * s);
    let th = 0, v = 0;
    const passes = loop ? 6 : 1;
    for (let pass = 0; pass < passes; pass++) {
      for (let i = 0; i < n; i++) {
        const j = loop ? ((i - delay) % n + n) % n : Math.max(0, i - delay);
        const force = -k * acc[j];
        for (let sub = 0; sub < 4; sub++) {
          const h = dt / 4, aa = -w0 * w0 * th - 2 * z * w0 * v + force;
          v += aa * h; th += v * h;
        }
        out[s][i] = 20 * Math.tanh(th / 20);
      }
    }
  }
  return out;
}

const SLOT_NAMES = SK.slots.map(s => s.name);
function drawOrderKey(front) {
  if (!front) return null;
  const i = n => SLOT_NAMES.indexOf(n), head = i('head');
  return [{ slot: 'weapon_f', offset: head - i('weapon_f') - 1 }, { slot: 'arm_f', offset: head - i('arm_f') },
          { slot: 'head', offset: i('weapon_f') - head }];
}

function bake(name, M) {
  const fps = M.fps, n = Math.round(M.dur * fps), dt = M.dur / n;
  const times = [...Array(n + 1).keys()].map(i => +(i * dt).toFixed(4));
  const poses = times.map(t => framePose(M.at(Math.min(t, M.dur - (M.loop ? 1e-9 : 0)) % (M.loop ? M.dur : Infinity))));
  if (M.loop) poses[n] = poses[0];
  const tails = tailDrive(poses.slice(0, M.loop ? n : n + 1), dt, !!M.loop);
  const tl = {}, grip = [], order = [];
  const push = (bone, kind, t, val) => { ((tl[bone] = tl[bone] || {})[kind] = (tl[bone][kind] || [])).push(Object.assign({ time: t }, val)); };
  let front = false;
  const squashes = poses.some(p => Math.abs(p.sq - 1) > 1e-4 || Math.abs(p.sw - 1) > 1e-4);
  poses.forEach((p, i) => {
    const D = poseToDeltas(toParams(p));
    applyDeltas(D);
    const t = times[i];
    push('root', 'translate', t, { x: +D.root.x.toFixed(3), y: +D.root.y.toFixed(3) });
    push('torso', 'rotate', t, { value: +D.torso.rot.toFixed(3) });
    if (squashes) push('torso', 'scale', t, { x: +D.torso.sx.toFixed(4), y: +D.torso.sy.toFixed(4) });
    for (const b of ['head', 'arm_f', 'fore_f', 'weapon_f', 'arm_b', 'fore_b', 'weapon_b', 'thigh_f', 'shin_f', 'thigh_b', 'shin_b'])
      push(b, 'rotate', t, { value: +D[b].rot.toFixed(3) });
    const k = M.loop && i === n ? 0 : i, base = [p.tail * 0.4, p.tail * 0.3, p.tail * 0.2, p.tail * 0.1];
    for (let s = 0; s < 4; s++) push('tail' + (s + 1), 'rotate', t, { value: +(base[s] + tails[s][k]).toFixed(3) });
    // the grip the studio and the export lock to the hand: local turn = setup - 78 + grip
    grip.push({ time: t, value: +(-p.w - (B.weapon_f.data.rotation - 78)).toFixed(3) });
    // near fist above the shoulder -> near arm and weapon drawn over the head (enter / leave with hysteresis)
    const sh = B.arm_f, fist = toWorld('fore_f', LEN.fore_f, 0);
    const lim = sh.worldY - (front ? 0.4 : 0.15) * LEN.arm_f;
    const now = fist[1] > lim;
    if (now !== front || i === 0) { order.push({ t, front: now }); front = now; }
  });
  // drop keys that straight lines between neighbours reproduce
  const simplify = (keys, fields, tol) => {
    if (keys.length < 3) return keys;
    const out = [keys[0]];
    let a = 0;
    for (let i = 2; i < keys.length; i++) {
      const A = keys[a], Z = keys[i];
      let ok = true;
      for (let j = a + 1; j < i && ok; j++) {
        const f = (keys[j].time - A.time) / (Z.time - A.time);
        for (const fl of fields) if (Math.abs(A[fl] + (Z[fl] - A[fl]) * f - keys[j][fl]) > tol) { ok = false; break; }
      }
      if (!ok) { out.push(keys[i - 1]); a = i - 1; }
    }
    out.push(keys[keys.length - 1]);
    return out;
  };
  for (const b of Object.keys(tl)) {
    if (tl[b].rotate) tl[b].rotate = simplify(tl[b].rotate, ['value'], 0.12);
    if (tl[b].translate) tl[b].translate = simplify(tl[b].translate, ['x', 'y'], 0.15);
    if (tl[b].scale) tl[b].scale = simplify(tl[b].scale, ['x', 'y'], 0.0008);
  }
  const anim = { bones: tl, grip: { weapon_f: simplify(grip, ['value'], 0.12) } };
  const dor = [];
  for (const o of order) {
    const key = drawOrderKey(o.front);
    if (key) dor.push({ time: o.t, offsets: key }); else if (dor.length) dor.push({ time: o.t });
  }
  if (dor.length) anim.drawOrder = dor;
  if (M.hit !== undefined) anim.events = [{ time: M.hit, name: 'hit' }];
  return anim;
}

const report = {};
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
for (const [name, M] of Object.entries(MOVES)) {
  if (ONLY && !ONLY.includes(name)) continue;
  REACH.over = -Infinity;
  SK.animations[name] = bake(name, M);
  META.durations[name] = M.dur;
  if (M.hit !== undefined) META.hits[name] = M.hit;
  if (M.loop && !META.loops.includes(name)) META.loops.push(name);
  if (M.speed) META.speed[name] = +M.speed.toFixed(3);
  const keys = Object.values(SK.animations[name].bones).reduce((a, t) => a + Object.values(t).reduce((x, k) => x + k.length, 0), 0);
  report[name] = { dur: M.dur, keys, speed: M.speed && Math.round(M.speed), legSlack: Math.round(-REACH.over) };
}
// the studio's pose sliders start from the new stance
if (!ONLY) {
  const P = toParams(READY);
  META.stance = { x: P.x, y: P.y, ff: P.ff, tf: 0, fb: P.fb, tb: 0, lean: P.lean, head: P.head, sq: 1, sw: 1,
                  Uf: P.Uf, Ff: P.Ff, Wf: P.Wf, Wsf: 1, Ub: P.Ub, Fb: P.Fb, Wb: P.Wb };
}
fs.writeFileSync(outFile, JSON.stringify(C));
console.log(JSON.stringify(report));
