// 30_views.js — the living figures of a fight: the knight of game/heroes for the hero, the clones and the mirror image,
// and the monsters of game/mobs. The rules only say "wind up for 0.8 s" or "walk"; everything drawn is asked for here.
'use strict';
(function () {
  const H = () => window.AldriaHeroes, M = () => window.AldriaMobs;

  // ------------------------------------------------------------------ a knight, with the few calls the fight makes
  const CLIP = { attack1: 'combo1', attack2: 'combo2', attack3: 'combo3', cast: 'cast', hurt: 'hurt' };
  class Knight {
    constructor(o, tint) {
      const { worn, ...look } = o; this.h = new (H().Hero)(look); this.wear(worn); this.h.trail = false; this.anim = 'idle'; this.tint = tint || null; if (tint) { this.h.lite = true; this.h.light = tint; } this.T = {};
    }
    set(o) { const { worn, ...look } = o; this.h.set(look); this.wear(worn); this.T = {}; this.key = null; return this; }
    // the looks of the worn items (game/gear): the set they dropped from, upgrades, powers, dyes
    wear(worn) { this.worn = worn || null; if (window.AldriaGear) window.AldriaGear.wear(this.h, worn && Object.keys(worn).length ? worn : null); }
    // natural length and the moments a swing lands, for timing the damage
    info(name) { const c = CLIP[name]; return this.T[name] || (this.T[name] = c ? { dur: this.h.natural(c), hits: this.h.hitTimes(c, this.h.natural(c)).map(q => q.t) } : { dur: 1, hits: [] }); }
    play(name, o) { this.anim = name; if (name === 'run') this.h.play('run', { speed: 240 * ((o && o.rate) || 1) }); else if (name === 'idle_gd') this.h.play('ready'); else this.h.play(CLIP[name] || 'idle'); }
    playFit(name, dur) { this.anim = name; this.h.play(CLIP[name] || 'idle', { dur }); }
    // a skill's own move (game/heroline/src/acts.js): the swing lands `hit` seconds in, like the move it stands for. wave = over whatever the legs do, nothing is locked
    act(id, dur, hit, ult) { this.anim = 'cast'; if (this.h.act) this.h.act(id, { dur, hit, ult }); else this.h.play('cast', { dur }); }
    wave(id) { if (this.h.wave) this.h.wave(id); }
    locomote(speed) { if (speed > 8) { this.anim = 'run'; this.h.play(speed < 130 ? 'walk' : 'run', { speed }); } else { this.anim = 'idle'; this.h.play('idle'); } }
    dodge(dur) { this.anim = 'dodge'; this.h.play('dodge', { dur }); }
    down() { this.anim = 'down'; this.h.play('down'); }
    face(a) { this.h.face(a); }
    tip() { return this.h.tip(); }
    // the drawing keeps its own clock: the fight steps 60 times a second, a frame is drawn less often on a slow phone
    update(dt, vx, vz) { this.pend = (this.pend || 0) + dt; this.v = vx == null ? null : [vx, vz]; }
    flush() { const d = this.pend; if (!d) return; this.pend = 0; if (!this.tint) this.h.lite = !!G.thrift;            // no cloth to work out when kept pictures are shown
      if (this.v) this.h.update(d, this.v[0], this.v[1]); else this.h.update(d); }
    draw(g, sx, sy, s) { this.flush(); if (this.h.pup) this.h.thrift = G.thrift ? 2 : 1; if (this.h.pup || !G.thrift || !this.kept(g, sx, sy, s)) this.h.draw(g, sx, sy, s); }      // the line hero (game/heroline) keeps its own pictures and makes few new ones a second
    // on a slow device (58_draw.js sets G.thrift) a knight comes from pictures made once: 12 a second, 8 directions. A
    // picture that is missing is made when there is time for it; until then a neighbour stands in
    kept(g, sx, sy, s) {
      const A = H(), h = this.h, c = h.clip; if (A.renderer(h.force).soft || !c) return false;      // the software renderer keeps its own
      const n = frames(c), i = c.loop ? Math.floor(c.t / c.T * n) % n : Math.min(n - 1, Math.floor(c.t / c.T * n)), a = ((Math.round(h.dir / G.TAU * DIRS) % DIRS) + DIRS) % DIRS, k = Math.min(A.UNIT * s, 3), id = this.shelf(k) + c.name;
      let e = KEPT.get(id + i + '|' + a); if (e && bytes > ROOM * 0.7) { KEPT.delete(id + i + '|' + a); KEPT.set(id + i + '|' + a, e); }      // the longest unused goes first
      if (!e && spare(4)) e = this.keep(id, c, n, i, a, k);
      if (!e) for (const [di, da] of NEAR) { e = KEPT.get(id + ((i + di + n) % n) + '|' + ((a + da + DIRS) % DIRS)); if (e) break; } if (!e) e = this.keep(id, c, n, i, a, k); if (!e) return false;
      const q = A.UNIT * s / k; g.drawImage(e.cv, sx + e.x * q, sy + e.y * q, e.cv.width * q, e.cv.height * q); return true;
    }
    shelf(k) { if (!this.key) this.key = JSON.stringify([this.h.look, this.worn, this.tint]); return this.key + k.toFixed(2) + (this.h.light ? this.h.light.color : '') + '|'; }
    keep(id, c, n, i, a, k) {
      const h = this.h, d = h.dir, t = c.t; let r; h.dir = a / DIRS * G.TAU; c.t = (i + 0.5) / n * c.T; try { r = H().renderer(h.force).render(h.build(h.raw(c, c.t), true), h.pal, k, h.amb()); } catch (x) { return null; } finally { h.dir = d; c.t = t; }
      const cv = document.createElement('canvas'); cv.width = Math.max(1, r.w); cv.height = Math.max(1, r.h); cv.getContext('2d').drawImage(r.cv, r.sx, r.sy, r.w, r.h, 0, 0, r.w, r.h); const e = { cv, x: r.x, y: r.y }; bytes += cv.width * cv.height * 4; while (bytes > ROOM && KEPT.size > 60) { const [q, old] = KEPT.entries().next().value; KEPT.delete(q); bytes -= old.cv.width * old.cv.height * 4; } KEPT.set(id + i + '|' + a, e); return e;
    }
  }
  // the monsters' remaining pictures (elites, falls, the flash of a hit). The module makes them during play, a sheet at a
  // time; a slow device makes them behind the loading picture instead
  G.bakeRest = async (ms, progress) => {
    const A = M(), S = SET; if (!A || !S || !S.names || typeof document === 'undefined') return; const jobs = [], t0 = performance.now(); let slice = t0;
    try {
      for (const n of S.names) { const d = A.DATA.find(q => q.name === n), D = A.DEFS[n]; if (!d || !D || (d.kind !== 'normal' && d.kind !== 'elite')) continue; const sh = S.sheets(D), v = d.kind === 'elite' ? 'elite' : ''; for (const [a, s] of sh.atoms(d)) for (const w of [1, -1]) { jobs.push(() => sh.get(a, s, w, v)); if (a === 'hurt' || a === 'walk' || a === 'idle') jobs.push(() => sh.get(a, s, w, v + '+white')); } }
      for (let i = 0; i < jobs.length && performance.now() - t0 < ms; i++) { jobs[i](); if (performance.now() - slice > 14) { if (progress) progress((i + 1) / jobs.length); await new Promise(r => setTimeout(r, 0)); slice = performance.now(); } }
    } catch (e) { console.warn(e); }
  };
  // the common moves made ahead, while a travel screen is up; stops when the time is used up
  // the acts of the skills on the bar, so the first cast is as smooth as the tenth
  const actsOf = kn => { const L = window.AldriaHeroLine, pl = G.pl; if (!L || !L.actOf || !kn.h.act || !pl || !pl.gems || !G.GEM) return ['cast']; const S = new Set(); for (const n of pl.gems) { const g = n && G.GEM.get(n); if (g && !(G.isSupport && G.isSupport(g))) S.add('act:' + L.actOf(g)); } return S.size ? [...S].slice(0, 4) : ['cast']; };
  G.keepAhead = async (kn, s, ms, progress) => {
    if (kn.h.pup) { kn.h.thrift = G.thrift ? 2 : 1; await window.AldriaHeroLine.warm(kn.h, s, ms, ['run', 'ready', 'combo1', 'combo2', 'combo3', ...actsOf(kn), 'idle'], progress); return; } let slice = performance.now(), done = 0; const MOVES = ['run', 'idle_gd', 'attack1', 'attack2', 'attack3', 'cast', 'idle'], h = kn.h, A = H(), t0 = performance.now(), k = Math.min(A.UNIT * s, 3); if (A.renderer(h.force).soft) return; const was = h.clip;
    for (const m of MOVES) { kn.play(m); const c = h.clip, n = frames(c), id = kn.shelf(k) + c.name; for (let a = 0; a < DIRS; a++) for (let i = 0; i < n; i++) { if (KEPT.has(id + i + '|' + a)) continue; kn.keep(id, c, n, i, a, k); if (performance.now() - t0 > ms) { h.clip = was; return; } if (performance.now() - slice > 14) { if (progress) progress(Math.max((done + (a + i / n) / DIRS) / MOVES.length, (performance.now() - t0) / ms)); await new Promise(r => setTimeout(r, 0)); slice = performance.now(); } } done++; }
    h.clip = was;
  };
  const DIRS = 8, frames = c => Math.max(1, Math.min(14, Math.round(c.T * 12)));
  const NEAR = [[1, 0], [-1, 0], [2, 0], [-2, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [3, 0], [-3, 0]]; let since = 0; const spare = n => ++since >= n && ((since = 0), true);
  const KEPT = new Map(), ROOM = 56e6; let bytes = 0; G.Knight = Knight;

  // what the hero looks like: the sin's knight, the weapon in hand, and the looks of whatever is worn (game/gear). The
  // plain clothes a hero starts in keep the sin's own outfit
  G.lookOfHero = pl => {
    const S = pl.inv, eq = S ? S.equip : {}, SL = G.sys.SLOT, A = window.AldriaGear, worn = A && S ? A.from(S) : null;
    if (worn) for (const s of [SL.h, SL.t, SL.b]) if (eq[s] && eq[s].start && !(S.wardrobe && S.wardrobe.worn && S.wardrobe.worn[A.SLOT_TH[s]])) delete worn[A.SLOT_TH[s]];
    return { sin: pl.sin, weapon: G.weaponOf(pl), gear: { helmet: null, top: null, bottom: null, shield: eq[SL.s] ? 'อัศวิน' : null }, worn };
  };
  G.makeKnight = pl => new Knight(G.lookOfHero(pl));

  // shadow clones: the hero's own knight in violet; kept and used again, since building one takes a moment
  const CLONE = new Map(), VIOLET = { color: '#5a1fd0', amount: 0.52 };
  G.cloneAnim = (W, i) => {
    const pl = W.pl; if (!pl || !W.player || !W.player.anim.h) return null; let c = CLONE.get(i);
    if (!c) CLONE.set(i, c = new Knight(G.lookOfHero(pl), VIOLET)); else c.set(G.lookOfHero(pl)); c.play('idle_gd'); return c;
  };

  // ------------------------------------------------------------------ monsters
  let SET = null, SETNO = -1, scale = 1.2;
  // bake the pictures of a dungeon's monsters for this screen (a moment's work); null once done
  G.loadMobs = async (no, px, progress) => {
    const k = Math.max(0.6, Math.min(2.4, 0.78 * px)); if (SET && SETNO === no && Math.abs(k / scale - 1) < 0.25) return SET;
    scale = k; SETNO = no; SET = no >= 1 && no <= 7 ? await M().load(no, { scale: k, progress }) : new (M().MobSet)(1, k); return SET;
  };
  const make = (name, size, elite) => { const l = G.lookOf(name, size); if (!SET) SET = new (M().MobSet)(1, scale); return SET.make(l.name, { size: l.size, elite }); };
  // the hero's mirror image and spirits answer to the same calls as a monster
  class Mirror {
    constructor(W) { this.k = new Knight(G.lookOfHero(W.pl), { color: '#bfe9ff', amount: 0.62 }); this.walk = false; this.dead = false; this.st = { done: false }; }
    get busy() { return this.k.h.busy; }
    play(n, o) { if (n === 'walk') this.walk = true; else if (n === 'idle') this.walk = false; else if (n === 'windup') { this.c = (this.c || 0) + 1; this.k.playFit('attack' + (1 + this.c % 3), Math.max(0.3, (o && o.dur) || 0.4) * 1.5); } else if (n === 'die') { this.dead = true; this.out = 0; } return this; }
    stop() { this.k.play('idle_gd'); return this; } face(a) { this.k.face(a); return this; } status() { return this; }
    update(dt) { if (!this.k.h.busy) { if (this.walk) this.k.locomote(200); else this.k.play('idle_gd'); } this.k.update(dt); if (this.dead && (this.out += dt) > 0.6) this.st.done = true; return this; }
    draw(g, sx, sy, s) { const a = g.globalAlpha; g.globalAlpha = a * (this.dead ? Math.max(0, 1 - this.out / 0.6) : 0.88); this.k.draw(g, sx, sy, s); g.globalAlpha = a; }
  }
  const plain = (name, size, elite) => { try { return make(name, size, elite); } catch (e) { return null; } };
  G.dressMon = (W, e) => { if (e.view || !M()) return; e.view = e.look === 'mirror' ? new Mirror(W) : plain(e.look, e.size, e.kind === 'elite' ? undefined : e.mods.length > 0 || undefined); };
  G.sleeperView = m => m.view || (m.view = plain(m.name, 1));
  // spirits raised by a shrine walk as the monster they were, see-through
  G.spiritAnim = (W, name) => { const v = plain(name, 1); return v && { v, info: () => ({ dur: 0.4, hits: [0.14] }), play: n => v.play(n === 'run' ? 'walk' : 'idle'), playFit: (n, d) => v.play('attack', { dur: d }), locomote: s => v.play(s > 8 ? 'walk' : 'idle'), face: a => v.face(a), update: dt => v.update(dt), draw: (g, x, y, s) => v.draw(g, x, y, s) }; };

  // one frame of a monster: what the rules say about it, told to its figure
  const ST = [['freeze', 'แข็ง'], ['stun', 'มึน'], ['slow', 'ช้า'], ['root', 'ตรึง'], ['blind', 'ตาบอด']];
  G.tellMon = (e, dt) => {
    const v = e.view; if (!v) return;
    if (!e.dead) {
      if (e.moving && !(e.sleeping > 0)) v.play('walk', { dur: G.clamp(0.62 * 150 / Math.max(40, e.speed * G.slowOf(e) * (e.sprint || 1)), 0.34, 1.6) }); else v.play('idle');
      if (!v.busy) v.face(e.dir);
      const L = []; for (const [k, n] of ST) if (e.st[k] > 0) L.push(n); if (e.dots) for (const k in e.dots) L.push(/พิษ/.test(k) ? 'พิษ' : /ไหม้|เผา|ไฟ/.test(k) ? 'ไหม้' : 'เลือดไหล'); if (e.curses) for (const k in e.curses) { L.push('คำสาป'); break; } if (e.sleeping > 0) L.push('หลับ'); v.status(L);
    }
    v.update(dt);
  };
})();
