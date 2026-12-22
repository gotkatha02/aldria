// 30_rig.js — the rigged hero (and rig-based monsters): loads a baked Spine 4.1 skeleton and its pictures, plays
// moves with cross-fades and hit events, and draws through rig.js into an offscreen canvas (so the whole body can
// flash, tint or fade as one picture).
'use strict';
(function () {
  const CHARS = G.CHARS = {
    wolf8k: { label: 'หมาป่า', skins: { 'ดาบ': 'sword', 'ขวาน': 'axe' } },
    samurai: { label: 'ซามุไร', skins: { 'ดาบ': 'katana', 'ขวาน': 'axe' } },
  };
  const RUN_SPEED = 1351, WALK_SPEED = 311.5;      // rig units per second at play rate 1 (meta.speed of the baked moves)

  function loadImg(src) {
    return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('image ' + String(src).slice(0, 60))); im.src = src; });
  }
  const cache = {};
  // G.ASSETS.chars[id] = { skel: object or url, images: { name: url } } (filled by index.html or the single-file build)
  G.loadChar = id => {
    if (cache[id]) return cache[id];
    const a = G.ASSETS.chars[id];
    cache[id] = (typeof a.skel === 'string' ? fetch(a.skel).then(r => r.json()) : Promise.resolve(a.skel)).then(data => {
      const names = Object.keys(a.images);
      return Promise.all(names.map(n => loadImg(a.images[n]).then(im => [n, im]))).then(list => {
        const images = {}; for (const [n, im] of list) images[n] = im;
        // durations and hit events of every move
        const info = {};
        for (const [name, an] of Object.entries(data.animations)) {
          let dur = 0;
          for (const tl of Object.values(an.bones || {})) for (const keys of Object.values(tl)) for (const k of keys) dur = Math.max(dur, k.time || 0);
          for (const k of an.drawOrder || []) dur = Math.max(dur, k.time || 0);
          const hits = (an.events || []).filter(e => e.name === 'hit').map(e => e.time);
          info[name] = { dur: dur || 1, hits };
        }
        return { id, data, images, info };
      });
    });
    return cache[id];
  };

  let GLR = null;
  function glr() {
    if (GLR === false) return null;
    if (GLR) return GLR.gl && !GLR.gl.isContextLost() ? GLR : null;
    try { const c = document.createElement('canvas'); GLR = new WolfRig.GLRenderer(c); } catch (e) { GLR = false; return null; }
    return GLR;
  }
  G.noGL = () => { GLR = false; };

  class Animator {
    constructor(pack, skin, opts) {
      opts = opts || {};
      this.pack = pack;
      this.rig = new WolfRig.Rig(pack.data, pack.images);
      this.setWeapon(skin);
      this.anim = 'idle'; this.t = 0; this.rate = 1; this.loop = true;
      this.prev = null; this.prevT = 0; this.fade = 0; this.fadeDur = 0.1;
      this.onEvent = null; this.onEnd = null; this.firedHits = 0;
      this.canvas = document.createElement('canvas'); this.ctx = this.canvas.getContext('2d');
      this.scale = opts.scale || 0.16;
      this.tint = opts.tint || null;            // [r,g,b,a] multiply-ish overlay for monsters made from the hero rig
    }
    setWeapon(skin) {
      this.skin = skin;
      this.rig.setSkins(skin ? ['weapon_f/' + skin] : []);
    }
    info(name) { return this.pack.info[name] || { dur: 1, hits: [] }; }
    play(name, opts) {
      opts = opts || {};
      if (name === this.anim && !opts.restart) { if (opts.rate) this.rate = opts.rate; return; }
      this.prev = this.anim; this.prevT = this.t; this.fade = 0; this.fadeDur = opts.fade == null ? 0.1 : opts.fade;
      this.anim = name; this.t = opts.t || 0; this.rate = opts.rate || 1; this.loop = !!opts.loop;
      this.onEvent = opts.onHit || null; this.onEnd = opts.onEnd || null; this.firedHits = 0;
    }
    // play a one-shot move fitted into `secs` seconds (attack speed): the hit event lands proportionally
    playFit(name, secs, opts) {
      const d = this.info(name).dur;
      this.play(name, Object.assign({ restart: true, rate: G.clamp(d / secs, 0.55, 3.2) }, opts || {}));
    }
    // move with the feet planted: rate from the ground speed (world px/s) and the screen scale
    locomote(speedPx, worldScale) {
      const rigSpeed = speedPx / (this.scale * worldScale);
      if (speedPx < 4) { this.play('idle', { loop: true, fade: 0.15 }); this.rate = 1; return; }
      if (rigSpeed < WALK_SPEED * 1.6) { this.play('walk', { loop: true, fade: 0.12 }); this.rate = G.clamp(rigSpeed / WALK_SPEED, 0.5, 1.8); return; }
      this.play('run', { loop: true, fade: 0.12 }); this.rate = G.clamp(rigSpeed / RUN_SPEED, 0.6, 1.7);
    }
    busy() { return !this.loop && this.t < this.info(this.anim).dur; }
    update(dt) {
      const inf = this.info(this.anim);
      const t0 = this.t;
      this.t += dt * this.rate;
      this.prevT += dt;
      if (this.fade < 1) this.fade = Math.min(1, this.fade + dt / Math.max(0.001, this.fadeDur));
      if (!this.loop) {
        inf.hits.forEach((h, i) => { if (i >= this.firedHits && t0 <= h && this.t > h) { this.firedHits = i + 1; if (this.onEvent) this.onEvent(i); } });
        if (this.t >= inf.dur) {
          const cb = this.onEnd; this.onEnd = null; this.t = inf.dur;
          if (cb) cb();
        }
      } else if (this.t > inf.dur) this.t %= inf.dur;
    }
    pose() {
      const mix = this.fade < 1 && this.prev ? { anim: this.prev, t: this.prevT % this.info(this.prev).dur, w: G.smooth(this.fade) } : null;
      this.rig.pose(this.anim, this.t, mix);
    }
    // draws the hero with its feet at (x, y) on ctx; facing +1 right, -1 left; fx: { flash 0..1, alpha, tint }
    draw(ctx, x, y, facing, fx, worldScale) {
      fx = fx || {};
      const s = this.scale * (worldScale || 1);
      const W = Math.ceil(1500 * s), H = Math.ceil(1350 * s);
      const c = this.canvas;
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      const cx = this.ctx;
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H);
      this.pose();
      const ox = W / 2, oy = H - 140 * s;
      const view = [s * facing, 0, 0, -s, ox, oy];
      const gl = glr();
      if (gl) {        // one shared WebGL renderer: the canvas-2D triangle path costs ~8 ms a frame, WebGL well under 1 ms
        try { gl.begin(W, H); gl.drawRig(this.rig, view); cx.drawImage(gl.canvas, 0, 0); }
        catch (e) { GLR = false; this.rig.drawImages(cx, view); }
      } else this.rig.drawImages(cx, view);
      cx.setTransform(1, 0, 0, 1, 0, 0);
      const tint = fx.tint || this.tint;
      if (tint) { cx.globalCompositeOperation = 'source-atop'; cx.fillStyle = tint; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'source-over'; }
      if (fx.flash > 0) { cx.globalCompositeOperation = 'source-atop'; cx.fillStyle = 'rgba(255,255,255,' + (0.85 * fx.flash).toFixed(3) + ')'; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'source-over'; }
      ctx.save();
      if (fx.alpha != null) ctx.globalAlpha = fx.alpha;
      ctx.drawImage(c, x - ox, y - oy);
      ctx.restore();
    }
    // a world point of a bone (for effects): weapon tip, hand, head
    boneWorld(name, dist, x, y, facing, worldScale) {
      const s = this.scale * (worldScale || 1);
      const [bx, by] = this.rig.bonePoint(name, dist || 0);
      return [x + bx * s * facing, y - by * s];
    }
  }
  G.Animator = Animator;
})();
