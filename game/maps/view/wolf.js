// view/wolf.js — หมาป่าจาก rig/wolf/studio/rig.js  ท่าเดินเร่งตามความเร็วจริงบนพื้น เท้าจึงไม่ไถล
(function (root) {
  const A = root.AldriaMaps, C = A.CONFIG;
  class Wolf {
    // data = { skeleton, meta } จาก chars/wolf8k/char.json, images = { ชื่อ: Image }
    constructor(data, images, weapon) {
      if (!root.WTUNE) root.WTUNE = { rot: 0, rots: {}, slide: 0, side: 0, scale: 1, lock: true, head: { r: 0, x: 0, y: 0 } };      // "ล็อกอาวุธตามมือ" แบบสตูดิโอ
      this.rig = new root.WolfRig.Rig(data.skeleton, images); this.rig.setSkins(['default', 'weapon_f/' + (weapon || 'sword')]); this.meta = data.meta; this.k = C.PLAYER_HEIGHT / data.meta.body.y1; this.anim = 'idle'; this.t = 0; this.prev = null; this.dir = 1; this.speed = 0;
      this.cv = document.createElement('canvas'); try { this.gl = new root.WolfRig.GLRenderer(this.cv); } catch (e) { this.gl = null; this.cv = document.createElement('canvas'); this.g = this.cv.getContext('2d'); }
    }
    // vx, vy = ความเร็วจริงในพิกัดโลก (หลังชนกำแพงแล้ว)
    update(dt, vx, vy) {
      const v = Math.sqrt(vx * vx + vy * vy), sp = this.meta.speed; if (Math.abs(vx) > 12) this.dir = vx > 0 ? 1 : -1; this.speed = v; const want = v < 8 ? 'idle' : v < 95 ? 'walk' : 'run';
      if (want !== this.anim) { this.prev = { anim: this.anim, t: this.t, w: 0 }; const f = this.t / this.meta.durations[this.anim]; this.t = this.anim === 'idle' || want === 'idle' ? 0 : f * this.meta.durations[want]; this.anim = want; }
      const rate = want === 'idle' ? 1 : v / (sp[want] * this.k); this.rate = rate; this.t = (this.t + dt * rate) % this.meta.durations[this.anim]; if (this.prev && (this.prev.w += dt / 0.12) >= 1) this.prev = null;
      this.rig.pose(this.anim, this.t, this.prev);
    }
    draw(ctx, x, y, scale) {
      const S = this.k * scale, W = Math.ceil(1000 * S), H = Math.ceil(1010 * S), ox = W / 2, oy = H - 40 * S, view = [S * this.dir, 0, 0, -S, ox, oy];
      if (this.gl) { this.gl.begin(W, H); this.gl.drawRig(this.rig, view); } else { this.cv.width = W; this.cv.height = H; this.rig.drawImages(this.g, view); }
      ctx.drawImage(this.cv, x - ox, y - oy);
    }
  }
  A.Wolf = Wolf;
})(typeof self !== 'undefined' ? self : this);
