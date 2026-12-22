// tl_hero_penguin.js — เพนกวิน (arcane + ice mage, staff): his own pieces. TL units.
(function (root) {
  const TL = root.VFXTL || (typeof require !== 'undefined' ? require('./vfx_tl.js') : null); if (!TL) return;
  const { VK, K3, SH, TLA } = TL;
  TL.art({
    // a falling star: five-point gold star with a white-hot core and its own glow (no outline)
    'peng:star': TL.SVG(64, 64,
      TL.rg('s', 0.5, 0.5, 0.55, [[0, '#ffffff'], [0.3, '#fff6b0'], [0.7, '#ffc23a'], [1, '#ff8a1a']]) + TL.rg('g', 0.5, 0.5, 0.5, [[0, '#fff2a0', 0.8], [1, '#ffb020', 0]]) + TL.blur('b', 3),
      `<circle cx="32" cy="32" r="30" fill="url(#g)" filter="url(#b)"/><path d="M32 4 L39.5 23 L60 24.5 L44 37.5 L49.5 58 L32 46.5 L14.5 58 L20 37.5 L4 24.5 L24.5 23 Z" fill="url(#s)"/>` +
      `<path d="M32 12 L36.5 25 L50 26 L39.5 34.5 L43 48 L32 40.5 Z" fill="#ffffff" opacity=".55"/>`),
    // a comet: bright head, a long tapered tail to the left (white → cyan → violet), sparks
    'peng:comet': TL.SVG(160, 48,
      TL.lg('t', 0, 0, 1, 0, [[0, '#6a3aff', 0], [0.45, '#7a6aff', 0.55], [0.8, '#7fe8ff', 0.9], [1, '#ffffff', 1]]) + TL.rg('h', 0.5, 0.5, 0.5, [[0, '#ffffff'], [0.45, '#bff4ff'], [1, '#6ab8ff', 0]]) + TL.blur('b', 2.5),
      `<path d="M4 24 C40 14 90 9 130 13 L130 35 C90 39 40 34 4 24Z" fill="url(#t)" filter="url(#b)"/><path d="M30 24 C60 18 100 16 132 19 L132 29 C100 32 60 30 30 24Z" fill="url(#t)"/>` +
      `<circle cx="134" cy="24" r="20" fill="url(#h)"/><circle cx="134" cy="24" r="8" fill="#ffffff"/>` +
      `<g fill="#e8fbff"><circle cx="96" cy="10" r="1.6"/><circle cx="70" cy="36" r="1.3"/><circle cx="112" cy="40" r="1.2"/><circle cx="52" cy="14" r="1"/></g>`),
  });
  TLA.recolor('dra:whirl', 'peng:voidwhirl', { '#04203a': '#14062a', '#0b5fa8': '#4a1a8a', '#2fa8f0': '#9a6aff', '#bfe8ff': '#e4d4ff', '#020d18': '#08020f', '#ffe08a': '#ffd0ff' });
  TL.fx({
    // the frost floor of Totem Legend's blizzard (a code texture: glowing ice, cracks, frost rim) lying on the ground, turning slowly; glints and flakes
    'peng.frostfloor'(a, L) {
      const p = a.at(L.at || 't2.feet', L), R = L.R || 90, life = L.life || 3;
      K3.sprite({ x: p[0], y: p[1], z: 0, w: 1, life, fi: 0.15, fo: 0.6, layer: 'ground', paint: (f, x, y, s, al) => { const g = TL.ctx, im = VK.tx('floor', null, 0), k = Math.min(1, f.t / 0.25), w = R * 2.2 * (0.6 + 0.4 * (1 - Math.pow(1 - k, 3))); g.save(); g.translate(x, y); g.scale(1, TL.K); g.rotate(f.t * 0.25); g.globalAlpha = al * 0.95; g.drawImage(im, -w / 2, -w / 2, w, w); g.restore(); } });
      SH.every(life - 0.3, (f, dt) => { if (TL.RND() < dt * 8) { const an = a.R(0, 6.283), d = R * Math.sqrt(a.R(0, 1)), S2 = VK.sys('top'); S2.add({ im: VK.tx('star', '#bff0ff'), x: p[0] + Math.cos(an) * d, y: p[1] + Math.sin(an) * d * 0.7, z: a.R(2, 30), vz: a.R(10, 30), s0: 2, s1: a.R(12, 20), life: a.R(0.4, 0.7), fo: 0.6, add: 1 }); }
        if (TL.RND() < dt * 10) { const an = a.R(0, 6.283), d = R * Math.sqrt(a.R(0, 1)); VK.sys('top').add({ im: VK.tx('flake'), x: p[0] + Math.cos(an) * d, y: p[1] + Math.sin(an) * d, z: a.R(40, 90), vz: -a.R(20, 40), vx: a.R(-10, 10), s0: a.R(5, 9), s1: a.R(4, 7), life: a.R(1, 1.6), fo: 0.5, vr: a.R(-2, 2) }); } });
    },
    // crystals of ice burst out of the ground in a ring (or at points), hold, sink
    'peng.crystals'(a, L) {
      const p = a.at(L.at || 'feet', L), n = L.cnt || 5, R = L.R || 40;
      for (let i = 0; i < n; i++) { const an = (L.a0 || 0) + i / n * 6.283, x = p[0] + Math.cos(an) * R, y = p[1] + Math.sin(an) * R * 0.8; VK.crys({ x, y, w: (L.w || 44) * (0.8 + 0.4 * ((i * 7) % 5) / 4), v: i % 4, life: L.life || 0.9, delay: (L.delay || 0) + i * (L.gap || 0.03), fx: i % 2 }); }
      if (L.shards !== false) VK.G.shards(VK.sys('top'), p[0], p[1], 8, L.nShards || 8, 180, 260, 1);
      VK.G.smoke(VK.sys('top'), p[0], p[1], 0, 4, '#ffffff|#8cc0e8', R * 1.2, 60, 0.8, 20);
    },
    // a chain of lightning hops along points (Totem Legend CBolt), with a small flash at each
    'peng.chain'(a, L) {
      const pts = (L.pts || ['tip', 't1.chest', 't2.chest', 't3.chest']).map(s2 => a.at(s2, L)), gap = L.gap || 0.06; let i = 0;
      SH.every(pts.length * gap + 0.05, f => { while (i < pts.length - 1 && f.t >= i * gap) { const A0 = pts[i], B0 = pts[i + 1];
        a.add(new VK.CBolt({ a: [A0[0], A0[1], A0[2]], b: [B0[0], B0[1], B0[2]], life: L.life || 0.3, w: L.w || 6 })); VK.G.flare(VK.sys('top'), B0[0], B0[1], B0[2], 50, '#9fdcff', 0.25); i++; } });
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
