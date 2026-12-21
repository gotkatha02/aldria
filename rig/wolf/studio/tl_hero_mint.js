// tl_hero_mint.js — หมาป่ามิ้นต์ (mint wolf swordsman): Totem Legend style pieces that are only his.
// TL units (hero ≈ 72 px tall). Recipes: work/vfx/parts/70_tl_mint.js.
(function (root) {
  const TL = root.VFXTL || (typeof require !== 'undefined' ? require('./vfx_tl.js') : null); if (!TL) return;
  const { VK, K3, SH } = TL;
  const pal = n => TL.pal(n);
  // a glowing cross laid flat on the ground (Cross Slash's mark: where the light will fall)
  class CrossMark {
    constructor(o) { Object.assign(this, { t: 0, layer: 'ground', life: 1.2, R: 46, pal: pal('ember') }, o); }
    update(dt) { this.t += dt; return this.t < this.life; }
    draw(ctx, P, K) {
      const t = this.t, g = 1 - Math.pow(1 - Math.min(1, t / 0.12), 3), a = Math.min(1, (this.life - t) / 0.35), p = this.pal, [x, y] = P(this.x, this.y, 0), R = this.R * g;
      ctx.save(); ctx.translate(x, y); ctx.scale(1, K);
      const bar = (an, w, c, al) => { ctx.save(); ctx.rotate(an); ctx.globalAlpha = a * al; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-R, 0); ctx.quadraticCurveTo(0, -w, R, 0); ctx.quadraticCurveTo(0, w, -R, 0); ctx.fill(); ctx.restore(); };
      for (const an of [0.785, -0.785]) { bar(an, 12, p[0], 0.5); }
      ctx.globalCompositeOperation = 'lighter';
      for (const an of [0.785, -0.785]) { bar(an, 8, p[1], 0.8); bar(an, 4.5, p[2], 1); bar(an, 1.8, p[4], 1); }
      const gl = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.3); gl.addColorStop(0, 'rgba(255,220,150,' + 0.45 * a + ')'); gl.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, R * 1.3, 0, 6.283); ctx.fill(); ctx.restore();
    }
  }
  // the spirit wolf of Moon Howl: the gold howl piece in moonlight colours
  TL.TLA.recolor('wolf:howl', 'mint:howlMoon', { '#ffd36a': '#c8d4ff', '#ffb23a': '#9aa8f0', '#b8620e': '#3a3a8a', '#d07a12': '#5a5ab8', '#f59a1a': '#7a84e0', '#ffc23a': '#aab8ff', '#7a3a06': '#22205a', '#8a4408': '#2a2a6a', '#a85a10': '#3a3a80', '#ffe08a': '#dde6ff', '#fff0b8': '#eef2ff', '#fff6d6': '#f6f8ff', '#b8741a': '#4a4aa0' });
  // the challenge shield of the taunt: the blue rune shield in war red
  TL.TLA.recolor('wolf:shieldR', 'mint:shieldWar', { '#7fd8ff': '#ff7a5a', '#f6fcff': '#fff0e8', '#8fd4ff': '#ff9a7a', '#2a78d8': '#c8141c', '#1f5fc0': '#8a0a10' });
  TL.fx({
    'mint.cross'(a, L) { const p = a.at(L.at || 't1.feet', L); a.add(Object.assign(new CrossMark({ x: p[0], y: p[1], R: L.R || 46, life: L.life || 1.2, pal: pal(L.pal || 'ember') }), { draw() { CrossMark.prototype.draw.call(this, a.ctx(), a.P, a.K); } })); },
    // predator eyes glowing in the dark behind the hero (Night Fang)
    'mint.eyes'(a, L) { K3.sprite({ n: L.n || 'jag:eyesT', x: a.hero.x - 34, y: a.hero.y - 4, z: 96, w: L.w || 70, life: L.life || 0.6, fi: 0.14, fo: 0.2, s0: 0.85, s1: 1, layer: 'ground' }); },
  });
})(typeof window !== 'undefined' ? window : globalThis);
