// view/minimap.js — มินิแมพมุมจอ และแผนที่โปร่งกลางจอ (Tab) ใช้ภาพต้นทางเดียวกัน วางทิศตรงกับจอ
(function (root) {
  const A = root.AldriaMaps, { T, isWalk } = A, P = 5;
  class Minimap {
    constructor(map, fog) { this.map = map; this.fog = fog; this.v = -1; this.base = document.createElement('canvas'); this.base.width = map.w * P; this.base.height = map.h * P; this.g = this.base.getContext('2d'); this.done = new Uint8Array(map.w * map.h); this.col = A.ART[map.dungeon].map; }
    refresh() {      // วาดเฉพาะช่องที่เพิ่งเห็น
      if (this.v === this.fog.version) return; this.v = this.fog.version; const { map, fog, g, done, col } = this, w = map.w, S = fog.seen; const floor = c => isWalk(map.cells[c]) && !fog.shut[c];
      for (let c = 0; c < done.length; c++) { if (!S[c]) continue; const want = floor(c) ? 2 : 1; if (done[c] === want) continue; done[c] = want; const u = c % w, v = (c / w) | 0, t = map.cells[c]; g.clearRect(u * P, v * P, P, P); if (want === 2) { g.fillStyle = t === T.BRIDGE ? col.low : col.floor; g.globalAlpha = 0.62; g.fillRect(u * P, v * P, P, P); g.globalAlpha = 1; } else if (t === T.LIQUID) { g.fillStyle = col.liquid; g.globalAlpha = 0.55; g.fillRect(u * P, v * P, P, P); g.globalAlpha = 1; } else if (t === T.FENCE) { g.fillStyle = col.low; g.fillRect(u * P, v * P, P, P); } else { g.fillStyle = '#fff4d9'; if (u && floor(c - 1)) g.fillRect(u * P, v * P, 2, P); if (u < w - 1 && floor(c + 1)) g.fillRect(u * P + P - 2, v * P, 2, P); if (v && floor(c - w)) g.fillRect(u * P, v * P, P, 2); if (v < map.h - 1 && floor(c + w)) g.fillRect(u * P, v * P + P - 2, P, 2); } }
    }
    // cells = กี่ช่องต่อครึ่งกว้างของจอ, alpha ของพื้นแมพ
    draw(ctx, w, h, x, y, half, alpha, dots) {
      this.refresh(); const p = A.toGrid(x, y), k = w / 2 / half / Math.SQRT2; ctx.save(); ctx.translate(w / 2, h / 2); const M = (u, v) => [(u - p.u - (v - p.v)) * k, (u - p.u + v - p.v) * k * 0.5]; const o = M(0, 0); ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true; ctx.transform(k / P, k * 0.5 / P, -k / P, k * 0.5 / P, o[0], o[1]); ctx.drawImage(this.base, 0, 0); ctx.restore();
      const r = Math.max(2.4, w / 90) * (dots || 1), dot = (q, c, z, shape) => { const cell = Math.floor(q.v) * this.map.w + Math.floor(q.u); if (!this.fog.seen[cell]) return; const a = M(q.u, q.v); ctx.beginPath(); if (shape) { ctx.moveTo(a[0], a[1] - r * z * 1.4); ctx.lineTo(a[0] + r * z * 1.2, a[1]); ctx.lineTo(a[0], a[1] + r * z * 1.4); ctx.lineTo(a[0] - r * z * 1.2, a[1]); ctx.closePath(); } else ctx.arc(a[0], a[1], r * z, 0, 7); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#21161f'; ctx.stroke(); };
      const vr = this.map.mechanics.visionRadius; for (const m of this.map.groups) if (!m.dead && !(vr && (m.x - x) ** 2 + (m.y - y) ** 2 > vr * vr)) dot(m, { normal: '#d9483a', elite: '#6fbcff', miniboss: '#ffab2e', boss: '#ff3030' }[m.kind], m.kind === 'normal' ? 0.75 : 1.35); for (const q of this.map.spots) if (q.state !== 'done') dot(q, q.locked ? '#8d8794' : q.color || { chest: '#ffd34e', shrine: '#7fe0ff', event: '#ff9de0' }[q.type] || '#fff1d2', q.color ? 1.3 : 1, true); for (const e of this.map.exits) dot(e, '#fff', 1.7, true);
      ctx.beginPath(); ctx.arc(0, 0, r * 1.45, 0, 7); ctx.fillStyle = '#58e07f'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#21161f'; ctx.stroke(); ctx.restore();
    }
  }
  A.Minimap = Minimap;
})(typeof self !== 'undefined' ? self : this);
