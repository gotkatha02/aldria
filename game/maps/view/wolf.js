// view/wolf.js — หมาป่าจาก rig/wolf/studio/rig.js  ท่าเดินเร่งตามความเร็วจริงบนพื้น เท้าจึงไม่ไถล
// ท่าที่เคยวาดแล้วเก็บเป็นภาพไว้ใช้ซ้ำ ไม่ต้องเรนเดอร์ริกใหม่ทุกเฟรม
(function (root) {
  const A = root.AldriaMaps, C = A.CONFIG, FPS = { idle: 15 }, KEEP = 160;
  class Wolf {
    // data = { skeleton, meta } จาก chars/wolf8k/char.json, images = { ชื่อ: Image }
    constructor(data, images, weapon) {
      if (!root.WTUNE) root.WTUNE = { rot: 0, rots: {}, slide: 0, side: 0, scale: 1, lock: true, head: { r: 0, x: 0, y: 0 } };      // "ล็อกอาวุธตามมือ" แบบสตูดิโอ
      this.rig = new root.WolfRig.Rig(data.skeleton, images); this.rig.setSkins(['default', 'weapon_f/' + (weapon || 'sword')]); this.meta = data.meta; this.k = C.PLAYER_HEIGHT / data.meta.body.y1; this.anim = 'idle'; this.t = 0; this.prev = null; this.dir = 1; this.speed = 0; this.act = null; this.combo = 0; this.memo = new Map();
      this.cv = document.createElement('canvas'); try { this.gl = new root.WolfRig.GLRenderer(this.cv); } catch (e) { this.gl = null; this.cv = document.createElement('canvas'); this.g = this.cv.getContext('2d'); }
    }
    // ฟันหนึ่งครั้งให้จบใน dur วินาที หันไปทาง dir
    strike(dur, dir) { this.combo = this.combo % 2 + 1; this.act = { anim: 'attack' + this.combo, t: 0, dur }; if (dir) this.dir = dir; }
    // vx, vy = ความเร็วจริงในพิกัดโลก (หลังชนกำแพงแล้ว)
    update(dt, vx, vy) {
      const v = Math.sqrt(vx * vx + vy * vy), sp = this.meta.speed; if (Math.abs(vx) > 12 && !this.act) this.dir = vx > 0 ? 1 : -1; this.speed = v; const want = v < 8 ? 'idle' : v < 95 ? 'walk' : 'run';
      if (want !== this.anim) { this.prev = { anim: this.anim, t: this.t, w: 0 }; const f = this.t / this.meta.durations[this.anim]; this.t = this.anim === 'idle' || want === 'idle' ? 0 : f * this.meta.durations[want]; this.anim = want; }
      const rate = want === 'idle' ? 1 : v / (sp[want] * this.k); this.rate = rate; this.t = (this.t + dt * rate) % this.meta.durations[this.anim]; if (this.prev && (this.prev.w += dt / 0.12) >= 1) this.prev = null; if (this.act && (this.act.t += dt) >= this.act.dur) this.act = null;
    }
    render(anim, t, prev, S, W, H) { const view = [S * this.dir, 0, 0, -S, W / 2, H - 40 * S]; this.rig.pose(anim, t, prev); if (this.gl) { this.gl.begin(W, H); this.gl.drawRig(this.rig, view); } else { this.cv.width = W; this.cv.height = H; this.rig.drawImages(this.g, view); } return this.cv; }
    draw(ctx, x, y, scale) {
      const S = this.k * scale, W = Math.ceil(1000 * S), H = Math.ceil(1010 * S), a = this.act, D = this.meta.durations, anim = a && D[a.anim] ? a.anim : this.anim, t = anim === this.anim ? this.t : a.t / a.dur * D[anim], ox = Math.round(x - W / 2), oy = Math.round(y - H + 40 * S);
      if (anim === this.anim && this.prev) return ctx.drawImage(this.render(anim, t, this.prev, S, W, H), ox, oy);      // ช่วงเปลี่ยนท่า
      const f = Math.floor(t * (FPS[anim] || 30)), id = anim + f + '|' + this.dir + '|' + W; let c = this.memo.get(id); if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(this.render(anim, f / (FPS[anim] || 30), null, S, W, H), 0, 0); this.memo.set(id, c); if (this.memo.size > KEEP) this.memo.delete(this.memo.keys().next().value); } ctx.drawImage(c, ox, oy);
    }
  }
  A.Wolf = Wolf;
})(typeof self !== 'undefined' ? self : this);
