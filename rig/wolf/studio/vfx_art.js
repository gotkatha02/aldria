// vfx_art.js — cartoon VFX art kit: palettes and outlined flat-colour shapes.
// Every shape is drawn at the origin, facing +x, in skeleton space (y up, units = rig pixels).
// Outline = dark tone of the palette, body = middle tone, highlight = light tone (2-3 flat tones, no soft glow).
(function (root) {
  const TAU = Math.PI * 2;
  const ART = { style: 'nc' };      // 'nc' = Night Camp look (glow, no dark outlines on effects), 'ink' = outlined flat cartoon
  const PAL = {
    phys: ['#5a3b25', '#fff2d6', '#ffffff'], fire: ['#8a1d12', '#ff8a2a', '#ffe06a'], ice: ['#1f4fa8', '#9fdcff', '#ffffff'],
    bolt: ['#5a2a9a', '#ffe14a', '#ffffff'], poison: ['#4a1d5e', '#a6d93a', '#e2ff9a'], true: ['#8a6a10', '#fff0b0', '#ffffff'],
    shadow: ['#24183a', '#7b5ea8', '#d8c8ff'], holy: ['#9a7410', '#ffe9a0', '#ffffff'], water: ['#155a8a', '#5cc6f0', '#e0f8ff'],
    earth: ['#5a4020', '#c7a06a', '#f2e0b8'], wind: ['#2d6a5a', '#c4f2dc', '#ffffff'], blood: ['#5a0f1a', '#e0425a', '#ffc0c8'],
    heal: ['#2a6a2a', '#86e070', '#ecffd8'], mana: ['#2a3a9a', '#86a0ff', '#e6ecff'], star: ['#3a2a7a', '#ffd76a', '#fff7d0'],
    charm: ['#8a1d5a', '#ff8ac8', '#ffe6f4'], gold: ['#8a5a10', '#ffcc3a', '#fff2a0'], moon: ['#2c2f6a', '#c8d4ff', '#ffffff'],
    lava: ['#5a1408', '#ff5a1a', '#ffd04a'], acid: ['#3a5a10', '#c8f03a', '#f4ffb0'], sand: ['#7a5a2a', '#e6c98a', '#fff3d0'],
    dream: ['#3a2a6a', '#b59cff', '#f4ecff'], steel: ['#2f3a4a', '#c8d2de', '#ffffff'], leaf: ['#2a5a1a', '#9ad65a', '#eaffc8'],
    ink: ['#141420', '#4a4a66', '#a8a8c8'], rage: ['#6a0a0a', '#ff4a3a', '#ffd0a0'], rose: ['#7a1030', '#ff6f8e', '#ffe0e8'],
    teal: ['#0f4f4f', '#4fd8c8', '#d8fff8'], snow: ['#3a5a8a', '#eef6ff', '#ffffff'], chi: ['#1d5a6a', '#7fe8f0', '#effffd'],
    bone: ['#5a5040', '#efe6d0', '#ffffff'], wood: ['#4a2e14', '#b07a40', '#e8c080'], straw: ['#6a4a14', '#e8c060', '#fff0b8'],
    night: ['#1a1446', '#6f7fe0', '#dfe5ff'], ember: ['#6a1a0a', '#ff7a3a', '#ffd8a0'], mint: ['#1f5a4a', '#8ff0c8', '#eafff6']
  };
  // Night Camp look: bright rim / body / light, no dark outline (energy). Props and creatures keep the outlined PAL (P.solid).
  const NCPAL = {
    phys: ['#ffcf8a', '#fff4e0', '#ffffff'], fire: ['#ff4b1f', '#ff9a2e', '#ffe873'], ice: ['#3fa4ff', '#a8e6ff', '#ffffff'],
    bolt: ['#9a5cff', '#ffe95c', '#ffffff'], poison: ['#8a3cd0', '#a8e04a', '#eaffb0'], true: ['#ffc83a', '#fff2b8', '#ffffff'],
    shadow: ['#7b4dff', '#b79cff', '#f1e9ff'], holy: ['#ffc94a', '#fff0b0', '#ffffff'], water: ['#2f8dff', '#7fd6ff', '#e8faff'],
    earth: ['#c8873e', '#e8c48a', '#fff1d6'], wind: ['#2ed6a0', '#b8ffe2', '#ffffff'], blood: ['#ff2a4a', '#ff7a8e', '#ffe0e6'],
    heal: ['#3fd65a', '#a8ff8a', '#f0ffe0'], mana: ['#5a6cff', '#9fb0ff', '#ffffff'], star: ['#ffa82e', '#ffe46a', '#fffbe0'],
    charm: ['#ff4fa8', '#ff9ad0', '#ffe8f4'], gold: ['#ffa81a', '#ffd84a', '#fff6c0'], moon: ['#7f9cff', '#d6e0ff', '#ffffff'],
    lava: ['#ff3a10', '#ff8a2a', '#ffe060'], acid: ['#86d61a', '#d4ff4a', '#f8ffc0'], sand: ['#d8a24a', '#f2d39a', '#fff6e0'],
    dream: ['#9a6bff', '#cdb4ff', '#f6f0ff'], steel: ['#8fb4d6', '#e2ecf6', '#ffffff'], leaf: ['#4fbf3a', '#a6e66a', '#efffd0'],
    ink: ['#4e4e78', '#8a8ab4', '#d0d0f0'], rage: ['#ff3a2a', '#ff7a4a', '#ffd8a8'], rose: ['#ff5a86', '#ffa0b8', '#fff0f4'],
    teal: ['#1fc8c0', '#7ff0e6', '#e8fffd'], snow: ['#9fd0ff', '#f0f8ff', '#ffffff'], chi: ['#22c8e8', '#9ff6ff', '#ffffff'],
    bone: ['#d8ccb0', '#f4eedc', '#ffffff'], wood: ['#c07a3a', '#e8b070', '#ffe0b0'], straw: ['#e0a840', '#f6d88a', '#fff4d0'],
    night: ['#5a6cff', '#a4b0ff', '#eef0ff'], ember: ['#ff6a2a', '#ffb060', '#ffe8c0'], mint: ['#22dca0', '#a8ffe0', '#ffffff']
  };
  for (const k in NCPAL) NCPAL[k].solid = PAL[k] || PAL.phys;
  const pal = p => Array.isArray(p) ? p : ((ART.style === 'nc' ? NCPAL[p] : PAL[p]) || (ART.style === 'nc' ? NCPAL.phys : PAL.phys));
  // ink: 'nc' energy = flat bright fill + thin bright rim (glow comes from the bloom pass); solid (props, creatures, 'ink' style) = body + dark outline
  function ink(g, P, ow, fi) {
    if (g.__solid && P.solid) P = P.solid;
    if (ART.style === 'nc' && !g.__solid) {
      g.fillStyle = P[fi === undefined ? 1 : fi]; g.fill();
      if (ow > 0) { g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = Math.max(2, ow * 0.5); g.strokeStyle = P[0]; g.globalAlpha *= 0.9; g.stroke(); g.restore(); }
      return;
    }
    g.fillStyle = P[fi === undefined ? 1 : fi]; g.fill();
    if (ow > 0) { g.lineWidth = ow; g.strokeStyle = P[0]; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  }
  function hiFill(g, P, a) {
    if (g.__solid && P.solid) P = P.solid;
    g.save(); g.globalAlpha *= (a === undefined ? 0.9 : a); if (ART.style === 'nc' && !g.__solid) g.globalCompositeOperation = 'lighter'; g.fillStyle = P[2]; g.fill(); g.restore();
  }
  // layered cartoon flame (outer rim, body, light, white core) for the Night Camp look
  function flame(g, P, r, sway, ow) {
    if (ART.style === 'nc' && !g.__solid) {
      const sw = sway || 0;
      flamePath(g, r, sw); g.fillStyle = P[0]; g.fill();
      g.save(); g.translate(r * 0.14, 0); g.scale(0.74, 0.74); flamePath(g, r, sw * 0.8); g.fillStyle = P[1]; g.fill();
      g.translate(r * 0.16, 0); g.scale(0.62, 0.62); flamePath(g, r, sw * 0.6); g.fillStyle = P[2]; g.fill();
      g.translate(r * 0.2, 0); g.scale(0.5, 0.5); flamePath(g, r, 0); g.fillStyle = '#fffdf0'; g.fill(); g.restore();
      return;
    }
    flamePath(g, r, sway); ink(g, P, ow === undefined ? r * 0.2 : ow);
  }
  const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0.5, r), 0, TAU); };
  const ell = (g, x, y, rx, ry, rot) => { g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot || 0, 0, TAU); };
  function poly(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
  function starPath(g, n, ro, ri, rot) {
    g.beginPath();
    for (let i = 0; i < n * 2; i++) { const r = i % 2 ? ri : ro, a = (rot || 0) + i * Math.PI / n; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath();
  }
  // crescent between two arcs, pointed at both ends; thickest at 'peak' (0..1 along a0 -> a1, default 0.68 = near the leading head)
  function crescentPath(g, r, a0, a1, th, peak) {
    const N = 24, pts = [], inn = [], p = Math.log(0.5) / Math.log(clampP(peak || 0.68));
    for (let i = 0; i <= N; i++) {
      const f = i / N, a = a0 + (a1 - a0) * f, w = th * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(f, p))), 0.7);
      pts.push([Math.cos(a) * r, Math.sin(a) * r]); inn.push([Math.cos(a) * (r - w), Math.sin(a) * (r - w)]);
    }
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts) g.lineTo(p[0], p[1]);
    for (let i = inn.length - 1; i >= 0; i--) g.lineTo(inn[i][0], inn[i][1]);
    g.closePath();
  }
  function clampP(v) { return Math.max(0.05, Math.min(0.95, v)); }
  function flamePath(g, r, sway) {
    const s = sway || 0;
    g.beginPath(); g.moveTo(r, 0);
    g.bezierCurveTo(r, r * 0.95, -r * 0.55, r * 1.0, -r * 1.3, r * 0.25 + s * r);
    g.bezierCurveTo(-r * 2.1, s * r * 0.6, -r * 1.2, -r * 0.2, -r * 1.35, -r * 0.35 + s * r * 0.4);
    g.bezierCurveTo(-r * 0.5, -r * 1.0, r, -r * 0.95, r, 0); g.closePath();
  }
  function dropPath(g, r) { g.beginPath(); g.moveTo(0, r * 1.7); g.bezierCurveTo(r * 0.3, r * 0.9, r, r * 0.2, r, -r * 0.2); g.arc(0, -r * 0.2, r, 0, Math.PI, true); g.bezierCurveTo(-r, r * 0.2, -r * 0.3, r * 0.9, 0, r * 1.7); g.closePath(); }
  function leafPath(g, L, W) { g.beginPath(); g.moveTo(-L / 2, 0); g.quadraticCurveTo(0, W, L / 2, 0); g.quadraticCurveTo(0, -W, -L / 2, 0); g.closePath(); }
  function heartPath(g, r) {
    g.beginPath(); g.moveTo(0, -r);
    g.bezierCurveTo(r * 1.4, -r * 0.1, r * 0.9, r * 1.1, 0, r * 0.45); g.bezierCurveTo(-r * 0.9, r * 1.1, -r * 1.4, -r * 0.1, 0, -r); g.closePath();
  }
  function rrect(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function jag(g, pts, w) {      // thick zigzag band (lightning, cracks) as one outlined polygon
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
      let dx = q[0] - o[0], dy = q[1] - o[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const ww = w * (i === 0 || i === pts.length - 1 ? 0.35 : 1);
      L.push([p[0] - dy * ww, p[1] + dx * ww]); R.push([p[0] + dy * ww, p[1] - dx * ww]);
    }
    poly(g, L.concat(R.reverse()));
  }
  // ---------------- sprites: projectiles, debris, props ----------------
  const SP = {};
  SP.orb = (g, P, r, t) => { circ(g, 0, 0, r); ink(g, P, r * 0.22); circ(g, -r * 0.28, r * 0.3, r * 0.34); hiFill(g, P); };
  SP.fireball = (g, P, r, t) => { if (ART.style === 'nc' && !g.__solid) return flame(g, P, r, Math.sin((t || 0) * 30) * 0.15); flamePath(g, r, Math.sin((t || 0) * 30) * 0.15); ink(g, P, r * 0.2); g.save(); g.translate(r * 0.15, 0); g.scale(0.55, 0.55); flamePath(g, r, 0); hiFill(g, P); g.restore(); };
  // twinkle: 4-point sparkle with long thin rays; glow: soft round light
  SP.twinkle = (g, P, r, t) => { g.save(); g.rotate((t || 0) * 2); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.16 : r * (i % 4 ? 0.7 : 1); i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(rr, 0); } g.closePath(); g.fillStyle = P[2] || '#fff'; g.fill(); g.restore(); };
  SP.glow = (g, P, r) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, P[2]); gr.addColorStop(0.35, P[1]); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; circ(g, 0, 0, r); g.fill(); g.restore(); };
  SP.arrow = (g, P, r) => {
    const L = r * 3.2; g.lineCap = 'round';
    g.strokeStyle = P[0]; g.lineWidth = r * 0.42; g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(L / 2 - r * 0.5, 0); g.stroke();
    g.strokeStyle = P[1]; g.lineWidth = r * 0.2; g.stroke();
    poly(g, [[L / 2 + r * 0.5, 0], [L / 2 - r * 0.6, r * 0.55], [L / 2 - r * 0.6, -r * 0.55]]); ink(g, P, r * 0.16, 2);
    poly(g, [[-L / 2, 0], [-L / 2 - r * 0.5, r * 0.5], [-L / 2 + r * 0.5, 0], [-L / 2 - r * 0.5, -r * 0.5]]); ink(g, P, r * 0.14);
  };
  SP.bullet = (g, P, r) => { rrect(g, -r * 1.2, -r * 0.5, r * 2, r, r * 0.5); ink(g, P, r * 0.25); circ(g, r * 0.35, r * 0.12, r * 0.18); hiFill(g, P); };
  SP.shell = (g, P, r) => { circ(g, 0, 0, r); ink(g, P, r * 0.18); rrect(g, -r * 0.25, r * 0.75, r * 0.5, r * 0.4, r * 0.1); ink(g, P, r * 0.12, 0); circ(g, -r * 0.3, r * 0.3, r * 0.3); hiFill(g, P); };
  SP.knife = (g, P, r) => { poly(g, [[r * 1.4, 0], [0, r * 0.32], [-r * 0.2, 0], [0, -r * 0.32]]); ink(g, P, r * 0.14, 2); rrect(g, -r * 1.0, -r * 0.18, r * 0.8, r * 0.36, r * 0.12); ink(g, P, r * 0.12); };
  SP.card = (g, P, r) => { rrect(g, -r * 0.55, -r * 0.8, r * 1.1, r * 1.6, r * 0.18); ink(g, ['#2a2030', '#fffaf0', '#fff'], r * 0.14); starPath(g, 4, r * 0.42, r * 0.16, 0); ink(g, P, r * 0.08); };
  SP.coin = (g, P, r) => { ell(g, 0, 0, r, r); ink(g, PAL.gold, r * 0.18); ell(g, 0, 0, r * 0.6, r * 0.6); g.lineWidth = r * 0.1; g.strokeStyle = PAL.gold[0]; g.stroke(); circ(g, -r * 0.3, r * 0.3, r * 0.2); hiFill(g, PAL.gold); };
  SP.shard = (g, P, r) => { poly(g, [[r * 1.3, 0], [-r * 0.2, r * 0.6], [-r * 0.9, -r * 0.1], [-r * 0.1, -r * 0.55]]); ink(g, P, r * 0.16); poly(g, [[r * 0.9, 0.05 * r], [0, r * 0.3], [-r * 0.2, 0]]); hiFill(g, P); };
  SP.spear = (g, P, r) => {
    g.strokeStyle = P[0]; g.lineWidth = r * 0.34; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * 2.6, 0); g.lineTo(r * 1.0, 0); g.stroke(); g.strokeStyle = P[1]; g.lineWidth = r * 0.16; g.stroke();
    leafPath(g, r * 1.6, r * 0.55); g.save(); g.translate(r * 1.6, 0); ink(g, P, r * 0.14, 2); g.restore();
  };
  SP.star = (g, P, r, t) => { starPath(g, 5, r, r * 0.45, (t || 0) * 4); ink(g, P, r * 0.18); starPath(g, 5, r * 0.45, r * 0.2, (t || 0) * 4); hiFill(g, P); };
  SP.comet = (g, P, r) => { g.beginPath(); g.moveTo(r, 0); g.quadraticCurveTo(-r * 0.5, r * 1.1, -r * 3.2, r * 0.15); g.quadraticCurveTo(-r * 0.8, 0, -r * 3.2, -r * 0.15); g.quadraticCurveTo(-r * 0.5, -r * 1.1, r, 0); ink(g, P, r * 0.18); circ(g, r * 0.1, 0, r * 0.6); hiFill(g, P); };
  SP.ice = (g, P, r) => { poly(g, [[r * 1.6, 0], [r * 0.2, r * 0.42], [-r * 1.0, r * 0.2], [-r * 1.2, -r * 0.1], [r * 0.2, -r * 0.42]]); ink(g, P, r * 0.14); poly(g, [[r * 1.2, 0], [r * 0.2, r * 0.2], [-r * 0.6, r * 0.08]]); hiFill(g, P); };
  SP.leaf = (g, P, r) => { leafPath(g, r * 2, r * 0.8); ink(g, P, r * 0.14); g.strokeStyle = P[0]; g.lineWidth = r * 0.08; g.beginPath(); g.moveTo(-r, 0); g.lineTo(r * 0.8, 0); g.stroke(); };
  SP.feather = (g, P, r) => { leafPath(g, r * 2.6, r * 0.55); ink(g, P, r * 0.12); g.strokeStyle = P[0]; g.lineWidth = r * 0.08; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * r * 0.4, 0); g.lineTo(i * r * 0.4 - r * 0.25, r * 0.35); g.stroke(); } };
  SP.petal = (g, P, r) => { leafPath(g, r * 1.6, r * 0.75); ink(g, P, r * 0.12); };
  SP.bubble = (g, P, r) => { circ(g, 0, 0, r); g.save(); g.globalAlpha *= 0.35; g.fillStyle = P[1]; g.fill(); g.restore(); g.lineWidth = r * 0.16; g.strokeStyle = P[0]; g.stroke(); circ(g, -r * 0.35, r * 0.35, r * 0.22); hiFill(g, P); };
  SP.bottle = (g, P, r) => { circ(g, 0, -r * 0.2, r * 0.75); ink(g, P, r * 0.14); rrect(g, -r * 0.25, r * 0.4, r * 0.5, r * 0.7, r * 0.1); ink(g, PAL.wood, r * 0.1); circ(g, -r * 0.25, 0, r * 0.22); hiFill(g, P); };
  SP.dice = (g, P, r, t) => { g.save(); g.rotate((t || 0) * 9); rrect(g, -r, -r, r * 2, r * 2, r * 0.35); ink(g, ['#3a2a30', '#ffffff', '#fff'], r * 0.16); g.fillStyle = '#c8264a'; for (const [x, y] of [[-0.5, 0.5], [0, 0], [0.5, -0.5]]) { circ(g, x * r, y * r, r * 0.18); g.fill(); } g.restore(); };
  SP.bird = (g, P, r, t) => {
    const f = Math.sin((t || 0) * 26) * 0.6;
    poly(g, [[-r * 0.2, r * 0.1], [-r * 1.2, r * (1.2 + f)], [r * 0.4, r * 0.3]]); ink(g, P, r * 0.14);
    flamePath(g, r * 0.7, 0); ink(g, P, r * 0.14); circ(g, r * 0.35, r * 0.15, r * 0.1); g.fillStyle = P[0]; g.fill();
    poly(g, [[-r * 0.1, -r * 0.05], [-r * 1.1, -r * (1.0 + f)], [r * 0.4, -r * 0.2]]); ink(g, P, r * 0.14);
  };
  SP.bat = (g, P, r, t) => {
    const f = Math.sin((t || 0) * 30) * 0.5;
    for (const s of [1, -1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.6 * s, r * (1 + f), r * 1.5 * s, r * (0.6 + f)); g.quadraticCurveTo(r * 1.1 * s, r * 0.1, r * 0.9 * s, r * 0.2); g.quadraticCurveTo(r * 0.6 * s, -r * 0.1, 0, 0); ink(g, P, r * 0.12); }
    ell(g, 0, 0, r * 0.4, r * 0.45); ink(g, P, r * 0.12); g.fillStyle = '#ffd34a'; circ(g, -r * 0.13, r * 0.1, r * 0.07); g.fill(); circ(g, r * 0.13, r * 0.1, r * 0.07); g.fill();
  };
  SP.moon = (g, P, r) => { g.beginPath(); g.arc(0, 0, r, -1.9, 1.9); g.arc(r * 0.55, 0, r * 0.82, 1.62, -1.62, true); g.closePath(); ink(g, P, r * 0.14); };
  SP.skull = (g, P, r) => { circ(g, 0, r * 0.15, r * 0.8); ink(g, P, r * 0.14); rrect(g, -r * 0.45, -r * 0.75, r * 0.9, r * 0.55, r * 0.15); ink(g, P, r * 0.12); g.fillStyle = P[0]; circ(g, -r * 0.3, r * 0.15, r * 0.2); g.fill(); circ(g, r * 0.3, r * 0.15, r * 0.2); g.fill(); };
  SP.heart = (g, P, r) => { heartPath(g, r); ink(g, P, r * 0.16); circ(g, -r * 0.38, r * 0.05, r * 0.18); hiFill(g, P); };
  SP.note = (g, P, r) => { ell(g, -r * 0.3, -r * 0.6, r * 0.45, r * 0.32, -0.4); ink(g, P, r * 0.12); g.lineWidth = r * 0.2; g.strokeStyle = P[0]; g.beginPath(); g.moveTo(r * 0.1, -r * 0.55); g.lineTo(r * 0.1, r * 0.9); g.lineTo(r * 0.6, r * 0.6); g.stroke(); };
  SP.firefly = (g, P, r, t) => { const f = Math.sin((t || 0) * 40) * 0.5; ell(g, -r * 0.2, r * 0.5, r * 0.5, r * (0.25 + f * 0.1), 0.6); ink(g, ['#2a3a5a', '#eaf6ff', '#fff'], r * 0.1); circ(g, 0, 0, r * 0.55); ink(g, P, r * 0.14); circ(g, r * 0.1, r * 0.1, r * 0.25); hiFill(g, P); };
  SP.disc = (g, P, r, t) => { g.save(); g.rotate((t || 0) * 14); starPath(g, 6, r, r * 0.72, 0); ink(g, P, r * 0.14); circ(g, 0, 0, r * 0.3); ink(g, P, r * 0.1, 0); g.restore(); };
  SP.fist = (g, P, r) => { rrect(g, -r * 0.8, -r * 0.7, r * 1.6, r * 1.4, r * 0.45); ink(g, P, r * 0.16); g.strokeStyle = P[0]; g.lineWidth = r * 0.1; for (const y of [-0.3, 0.05, 0.4]) { g.beginPath(); g.moveTo(r * 0.3, y * r); g.lineTo(r * 0.8, y * r); g.stroke(); } };
  SP.paw = (g, P, r) => { ell(g, 0, -r * 0.25, r * 0.6, r * 0.5); ink(g, P, r * 0.14); for (const [x, y] of [[-0.55, 0.45], [-0.18, 0.7], [0.2, 0.7], [0.55, 0.45]]) { circ(g, x * r, y * r, r * 0.22); ink(g, P, r * 0.1); } };
  SP.needle = (g, P, r) => { poly(g, [[r * 2, 0], [-r * 1.6, r * 0.18], [-r * 1.6, -r * 0.18]]); ink(g, P, r * 0.12, 2); };
  SP.rock = (g, P, r, t, seed) => { const s = seed || 1; poly(g, [[r, r * 0.1 * s], [r * 0.4, r * 0.8], [-r * 0.6, r * 0.7], [-r, -r * 0.1], [-r * 0.3, -r * 0.8], [r * 0.6, -r * 0.6]]); ink(g, P, r * 0.18); poly(g, [[r * 0.5, r * 0.3], [-r * 0.3, r * 0.45], [-r * 0.5, r * 0.05]]); hiFill(g, P, 0.7); };
  SP.drop = (g, P, r) => { dropPath(g, r); ink(g, P, r * 0.18); circ(g, -r * 0.3, 0, r * 0.25); hiFill(g, P); };
  SP.ember = (g, P, r) => { starPath(g, 4, r, r * 0.35, 0.3); ink(g, P, r * 0.15, 2); };
  SP.flake = (g, P, r) => { g.strokeStyle = P[0]; g.lineWidth = r * 0.34; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); } g.strokeStyle = P[2]; g.lineWidth = r * 0.14; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); } };
  SP.puff = (g, P, r) => { g.beginPath(); for (const [x, y, k] of [[0, 0, 1], [r * 0.7, r * 0.2, 0.7], [-r * 0.7, r * 0.15, 0.75], [r * 0.2, r * 0.7, 0.65], [-r * 0.3, -r * 0.4, 0.6]]) { g.moveTo(x + r * k, y); g.arc(x, y, r * k, 0, TAU); } ink(g, P, r * 0.16); };
  SP.sword = (g, P, r) => { poly(g, [[r * 2.2, 0], [r * 1.8, r * 0.28], [-r * 0.6, r * 0.28], [-r * 0.6, -r * 0.28], [r * 1.8, -r * 0.28]]); ink(g, P, r * 0.14, 2); rrect(g, -r * 0.8, -r * 0.7, r * 0.25, r * 1.4, r * 0.08); ink(g, P, r * 0.1); rrect(g, -r * 1.5, -r * 0.15, r * 0.75, r * 0.3, r * 0.1); ink(g, PAL.wood, r * 0.1); };
  SP.axe = (g, P, r) => { g.strokeStyle = P[0]; g.lineWidth = r * 0.3; g.beginPath(); g.moveTo(-r * 1.6, 0); g.lineTo(r * 1.2, 0); g.stroke(); g.beginPath(); g.moveTo(r * 0.6, 0); g.quadraticCurveTo(r * 1.6, r * 1.1, r * 1.5, r * 0.1); g.lineTo(r * 1.5, -r * 0.6); g.quadraticCurveTo(r * 1.2, -r * 0.2, r * 0.6, -r * 0.2); g.closePath(); ink(g, P, r * 0.12, 2); };
  SP.hammer = (g, P, r) => { g.strokeStyle = PAL.wood[0]; g.lineWidth = r * 0.3; g.beginPath(); g.moveTo(-r * 1.6, 0); g.lineTo(r * 0.8, 0); g.stroke(); rrect(g, r * 0.6, -r * 0.8, r * 0.8, r * 1.6, r * 0.2); ink(g, P, r * 0.14); };
  SP.book = (g, P, r) => { rrect(g, -r, -r * 0.75, r * 2, r * 1.5, r * 0.15); ink(g, P, r * 0.14); g.strokeStyle = P[0]; g.lineWidth = r * 0.1; g.beginPath(); g.moveTo(0, -r * 0.75); g.lineTo(0, r * 0.75); g.stroke(); starPath(g, 4, r * 0.35, r * 0.14, 0); g.save(); g.translate(r * 0.5, 0); hiFill(g, P); g.restore(); };
  SP.chain = (g, P, r) => { for (let i = -1; i <= 1; i++) { ell(g, i * r * 0.9, 0, r * 0.55, r * 0.32, 0); g.lineWidth = r * 0.22; g.strokeStyle = P[0]; g.stroke(); g.lineWidth = r * 0.1; g.strokeStyle = P[1]; g.stroke(); } };
  SP.bone = (g, P, r) => { rrect(g, -r, -r * 0.2, r * 2, r * 0.4, r * 0.2); ink(g, P, r * 0.12); for (const x of [-1, 1]) for (const y of [-0.25, 0.25]) { circ(g, x * r, y * r, r * 0.28); ink(g, P, r * 0.1); } };
  SP.wing = (g, P, r) => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-r * 0.4, r * 1.6, -r * 1.6, r * 1.8); g.quadraticCurveTo(-r * 1.2, r * 1.0, -r * 1.7, r * 0.6); g.quadraticCurveTo(-r * 1.0, r * 0.4, -r * 1.4, -r * 0.1); g.quadraticCurveTo(-r * 0.6, 0, 0, 0); ink(g, P, r * 0.12); };
  SP.mushroom = (g, P, r) => { rrect(g, -r * 0.3, -r, r * 0.6, r, r * 0.2); ink(g, PAL.bone, r * 0.12); g.beginPath(); g.arc(0, -r * 0.05, r, 0, Math.PI); g.closePath(); ink(g, P, r * 0.14); for (const [x, y] of [[-0.45, 0.4], [0.3, 0.6]]) { circ(g, x * r, y * r, r * 0.15); hiFill(g, P); } };
  SP.thorn = (g, P, r) => { poly(g, [[0, r * 1.6], [r * 0.45, 0], [-r * 0.45, 0]]); ink(g, P, r * 0.14); };
  SP.crystal = (g, P, r) => { poly(g, [[0, r * 2.2], [r * 0.5, r * 1.6], [r * 0.4, 0], [-r * 0.4, 0], [-r * 0.5, r * 1.6]]); ink(g, P, r * 0.14); poly(g, [[0, r * 2.0], [r * 0.18, r * 1.5], [r * 0.12, r * 0.2], [-r * 0.12, r * 0.2]]); hiFill(g, P); };
  SP.ray = (g, P, r) => { poly(g, [[0, r * 2.6], [r * 0.3, 0], [-r * 0.3, 0]]); ink(g, P, r * 0.12, 2); };
  SP.flower = (g, P, r) => { for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); g.translate(r * 0.55, 0); leafPath(g, r * 0.9, r * 0.45); ink(g, P, r * 0.1); g.restore(); } circ(g, 0, 0, r * 0.3); ink(g, PAL.gold, r * 0.08); };
  SP.lightning = (g, P, r) => { jag(g, [[-r, r * 0.9], [r * 0.1, r * 0.15], [-r * 0.2, -r * 0.05], [r, -r * 0.9]], r * 0.22); ink(g, P, r * 0.12); };
  SP.kunai = (g, P, r) => { poly(g, [[r * 1.6, 0], [r * 0.3, r * 0.35], [0, 0], [r * 0.3, -r * 0.35]]); ink(g, P, r * 0.12, 2); g.strokeStyle = P[0]; g.lineWidth = r * 0.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(-r * 0.9, 0); g.stroke(); ell(g, -r * 1.15, 0, r * 0.25, r * 0.25); g.lineWidth = r * 0.12; g.stroke(); };
  SP.horns = (g, P, r) => { for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.beginPath(); g.moveTo(r * 0.25, -r * 0.1); g.quadraticCurveTo(r * 1.25, -r * 0.15, r * 1.15, r * 0.95); g.quadraticCurveTo(r * 0.95, r * 0.25, r * 0.25, r * 0.28); g.closePath(); ink(g, P, r * 0.12); g.beginPath(); g.moveTo(r * 0.5, r * 0.02); g.quadraticCurveTo(r * 1.0, r * 0.05, r * 1.05, r * 0.6); hiFill(g, P, 0.7); g.restore(); } };
  SP.crown = (g, P, r) => { poly(g, [[-r, -r * 0.5], [r, -r * 0.5], [r, r * 0.4], [r * 0.5, 0], [0, r * 0.6], [-r * 0.5, 0], [-r, r * 0.4]]); ink(g, P, r * 0.12); for (const x of [-0.5, 0, 0.5]) { circ(g, x * r, -r * 0.15, r * 0.12); ink(g, PAL.rose, r * 0.05); } };
  SP.shield = (g, P, r) => { g.beginPath(); g.moveTo(-r * 0.8, r * 0.9); g.lineTo(r * 0.8, r * 0.9); g.quadraticCurveTo(r * 0.85, -r * 0.3, 0, -r); g.quadraticCurveTo(-r * 0.85, -r * 0.3, -r * 0.8, r * 0.9); g.closePath(); ink(g, P, r * 0.14); g.beginPath(); g.moveTo(0, r * 0.75); g.lineTo(0, -r * 0.75); g.moveTo(-r * 0.6, r * 0.35); g.lineTo(r * 0.6, r * 0.35); g.lineWidth = r * 0.12; g.strokeStyle = P[0]; g.stroke(); circ(g, -r * 0.35, r * 0.6, r * 0.12); hiFill(g, P); };
  SP.trap = (g, P, r, t) => { ell(g, 0, 0, r * 1.1, r * 0.3); ink(g, PAL.steel, r * 0.12); const o = Math.max(0, Math.sin(Math.min(1, (t || 0) * 3) * 1.57)); for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.rotate(0.9 * o - 0.2); g.beginPath(); g.arc(r * 0.6, 0, r * 0.6, Math.PI, 0, true); g.lineWidth = r * 0.2; g.strokeStyle = PAL.steel[0]; g.stroke(); g.lineWidth = r * 0.08; g.strokeStyle = PAL.steel[1]; g.stroke(); for (let i = 1; i < 5; i++) { const a = Math.PI + i * Math.PI / 5; poly(g, [[r * 0.6 + Math.cos(a) * r * 0.6, Math.sin(-a) * r * 0.6], [r * 0.6 + Math.cos(a) * r * 0.42, Math.sin(-a) * r * 0.42], [r * 0.6 + Math.cos(a + 0.18) * r * 0.6, Math.sin(-a - 0.18) * r * 0.6]]); ink(g, ['#2f3a4a', '#ffffff', '#fff'], r * 0.04); } g.restore(); } };
  SP.mine = (g, P, r, t) => { g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.closePath(); ink(g, PAL.steel, r * 0.14); rrect(g, -r * 1.2, -r * 0.12, r * 2.4, r * 0.24, r * 0.1); ink(g, PAL.ink, r * 0.08); circ(g, 0, r * 0.75, r * 0.2); g.fillStyle = Math.sin((t || 0) * 18) > 0 ? '#ff3a2a' : '#7a1a10'; g.fill(); };
  SP.palm = (g, P, r) => { rrect(g, -r * 0.2, -r * 0.75, r * 1.2, r * 1.5, r * 0.45); ink(g, P, r * 0.12); for (let i = 0; i < 4; i++) { const y = -r * 0.55 + i * r * 0.37; rrect(g, -r * 1.25, y - r * 0.15, r * 1.15, r * 0.3, r * 0.15); ink(g, P, r * 0.1); } rrect(g, r * 0.1, r * 0.55, r * 0.7, r * 0.32, r * 0.16); ink(g, P, r * 0.1); circ(g, r * 0.4, -r * 0.2, r * 0.18); hiFill(g, P); };
  SP.imp = (g, P, r, t) => { g.save(); g.translate(0, -r); CR.imp(g, P, r * 2.2, t || 0); g.restore(); };
  SP.wisp = (g, P, r, t) => { g.save(); g.translate(0, -r * 1.6); CR.wisp(g, P, r * 2, t || 0); g.restore(); };
  SP.rune = (g, P, r, t) => { circ(g, 0, 0, r); ink(g, P, r * 0.14); poly(g, [[0, r * 0.6], [r * 0.52, -r * 0.3], [-r * 0.52, -r * 0.3]]); g.lineWidth = r * 0.1; g.strokeStyle = P[0]; g.stroke(); circ(g, 0, 0, r * 0.15); hiFill(g, P); };
  SP.gem = (g, P, r) => { poly(g, [[0, r], [r * 0.7, r * 0.3], [r * 0.45, -r * 0.9], [-r * 0.45, -r * 0.9], [-r * 0.7, r * 0.3]]); ink(g, P, r * 0.12); poly(g, [[0, r * 0.8], [r * 0.3, r * 0.3], [0, -r * 0.4], [-r * 0.3, r * 0.3]]); hiFill(g, P); };
  SP.tooth = (g, P, r) => { poly(g, [[r * 1.2, 0], [-r * 0.5, r * 0.5], [-r * 0.5, -r * 0.5]]); ink(g, ['#5a5040', '#ffffff', '#fff'], r * 0.12); };
  SP.lotus = (g, P, r) => { for (let i = 0; i < 7; i++) { const a = Math.PI * (0.1 + 0.8 * i / 6); g.save(); g.rotate(a - Math.PI / 2); g.translate(0, r * 0.55); leafPath(g, r * 0.9, r * 0.38); g.restore(); g.save(); g.rotate(a - Math.PI / 2); g.translate(0, r * 0.55); g.rotate(Math.PI / 2); leafPath(g, r * 1.0, r * 0.4); ink(g, P, r * 0.08); g.restore(); } circ(g, 0, 0, r * 0.3); ink(g, PAL.gold, r * 0.08); };
  // ---------------- creatures and props (stand on y = 0, face +x) ----------------
  const eyes = (g, x, y, r, col) => { g.fillStyle = col || '#1a1020'; circ(g, x - r * 1.3, y, r); g.fill(); circ(g, x + r * 1.3, y, r); g.fill(); g.fillStyle = '#fff'; circ(g, x - r * 1.0, y + r * 0.35, r * 0.35); g.fill(); circ(g, x + r * 1.6, y + r * 0.35, r * 0.35); g.fill(); };
  const CR = {};
  CR.imp = (g, P, s, t) => { const b = Math.sin(t * 6) * s * 0.06; g.save(); g.translate(0, s * 0.9 + b); g.rotate(Math.PI / 2); flamePath(g, s * 0.55, Math.sin(t * 9) * 0.25); ink(g, P, s * 0.08); g.restore(); circ(g, 0, s * 0.75 + b, s * 0.42); ink(g, P, s * 0.07); eyes(g, s * 0.05, s * 0.8 + b, s * 0.07); };
  CR.golem = (g, P, s, t) => { const b = Math.sin(t * 3) * s * 0.02; rrect(g, -s * 0.45, 0, s * 0.3, s * 0.5, s * 0.08); ink(g, P, s * 0.05); rrect(g, s * 0.15, 0, s * 0.3, s * 0.5, s * 0.08); ink(g, P, s * 0.05); SP.rock(g, P, s * 0.62, 0, 1); g.save(); g.translate(0, s * 0.95 + b); SP.rock(g, P, s * 0.55, 0, -1); g.restore(); circ(g, 0, s * 1.5 + b, s * 0.3); ink(g, P, s * 0.05); eyes(g, s * 0.05, s * 1.52 + b, s * 0.05, '#ff7a1a'); };
  CR.skeleton = (g, P, s, t) => { const b = Math.sin(t * 5) * s * 0.03; g.strokeStyle = P[0]; g.lineWidth = s * 0.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * 0.15, 0); g.lineTo(0, s * 0.5); g.lineTo(s * 0.15, 0); g.moveTo(0, s * 0.5); g.lineTo(0, s * 1.05 + b); g.moveTo(-s * 0.3, s * 0.85 + b); g.lineTo(s * 0.35, s * 0.8 + b); g.stroke(); g.strokeStyle = P[1]; g.lineWidth = s * 0.05; g.stroke(); g.save(); g.translate(s * 0.5, s * 0.8 + b); g.rotate(0.7); SP.sword(g, PAL.steel, s * 0.18); g.restore(); g.save(); g.translate(0, s * 1.3 + b); SP.skull(g, P, s * 0.3); g.restore(); };
  CR.wisp = (g, P, s, t) => { g.save(); g.translate(0, s * 0.8 + Math.sin(t * 5) * s * 0.1); g.rotate(-Math.PI / 2 + Math.sin(t * 7) * 0.15); flamePath(g, s * 0.4, Math.sin(t * 11) * 0.3); ink(g, P, s * 0.06); g.restore(); eyes(g, 0, s * 0.85 + Math.sin(t * 5) * s * 0.1, s * 0.06); };
  CR.snowman = (g, P, s) => { circ(g, 0, s * 0.42, s * 0.42); ink(g, PAL.snow, s * 0.06); circ(g, 0, s * 1.05, s * 0.3); ink(g, PAL.snow, s * 0.06); eyes(g, 0, s * 1.1, s * 0.04); poly(g, [[s * 0.05, s * 1.0], [s * 0.35, s * 0.97], [s * 0.05, s * 0.94]]); ink(g, PAL.fire, s * 0.03); rrect(g, -s * 0.28, s * 1.28, s * 0.56, s * 0.1, s * 0.03); ink(g, PAL.ink, s * 0.03); rrect(g, -s * 0.18, s * 1.36, s * 0.36, s * 0.28, s * 0.05); ink(g, PAL.ink, s * 0.03); };
  CR.turret = (g, P, s, t) => { poly(g, [[-s * 0.45, 0], [s * 0.45, 0], [s * 0.2, s * 0.5], [-s * 0.2, s * 0.5]]); ink(g, PAL.wood, s * 0.05); circ(g, 0, s * 0.62, s * 0.26); ink(g, P, s * 0.05); g.save(); g.translate(0, s * 0.62); rrect(g, 0, -s * 0.1, s * 0.6, s * 0.2, s * 0.06); ink(g, PAL.steel, s * 0.05); g.restore(); };
  CR.totem = (g, P, s, t) => { for (let i = 0; i < 3; i++) { rrect(g, -s * 0.28, i * s * 0.42, s * 0.56, s * 0.42, s * 0.08); ink(g, i === 2 ? P : PAL.wood, s * 0.05); eyes(g, 0, i * s * 0.42 + s * 0.24, s * 0.04); } circ(g, 0, s * 1.36 + Math.sin(t * 6) * s * 0.03, s * 0.12); ink(g, P, s * 0.04, 2); };
  CR.doll = (g, P, s, t) => { rrect(g, -s * 0.06, 0, s * 0.12, s * 0.9, s * 0.04); ink(g, PAL.wood, s * 0.04); ell(g, 0, s * 0.7, s * 0.32, s * 0.38); ink(g, PAL.straw, s * 0.05); circ(g, 0, s * 1.2, s * 0.24); ink(g, PAL.straw, s * 0.05); g.strokeStyle = PAL.straw[0]; g.lineWidth = s * 0.04; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * s * 0.12 - s * 0.04, s * 1.26); g.lineTo(d * s * 0.12 + s * 0.04, s * 1.18); g.moveTo(d * s * 0.12 + s * 0.04, s * 1.26); g.lineTo(d * s * 0.12 - s * 0.04, s * 1.18); g.stroke(); } };
  CR.leopard = (g, P, s, t) => { const run = Math.sin(t * 16) * s * 0.06; ell(g, 0, s * 0.45, s * 0.55, s * 0.22); ink(g, PAL.gold, s * 0.05); for (const x of [-0.35, 0.35]) { rrect(g, x * s - s * 0.06, 0 + (x > 0 ? run : -run), s * 0.12, s * 0.35, s * 0.05); ink(g, PAL.gold, s * 0.04); } circ(g, s * 0.55, s * 0.62, s * 0.22); ink(g, PAL.gold, s * 0.05); eyes(g, s * 0.62, s * 0.66, s * 0.03); g.fillStyle = PAL.gold[0]; for (const [x, y] of [[-0.2, 0.5], [0.1, 0.4], [-0.35, 0.38], [0.25, 0.55]]) { circ(g, x * s, y * s, s * 0.04); g.fill(); } };
  CR.zombie = (g, P, s, t) => { const sw = Math.sin(t * 3) * 0.08; g.save(); g.rotate(sw); rrect(g, -s * 0.18, 0, s * 0.14, s * 0.42, s * 0.05); ink(g, P, s * 0.04); rrect(g, s * 0.04, 0, s * 0.14, s * 0.4, s * 0.05); ink(g, P, s * 0.04); g.save(); g.translate(0, s * 0.38); g.rotate(-0.25); rrect(g, -s * 0.24, 0, s * 0.48, s * 0.5, s * 0.14); ink(g, PAL.wood, s * 0.04); g.restore(); for (const y of [0.72, 0.62]) { rrect(g, s * 0.05, s * y, s * 0.55, s * 0.1, s * 0.05); ink(g, P, s * 0.035); } circ(g, s * 0.12, s * 1.0, s * 0.24); ink(g, P, s * 0.04); g.fillStyle = '#ffe14a'; circ(g, s * 0.2, s * 1.04, s * 0.05); g.fill(); circ(g, s * 0.06, s * 1.03, s * 0.04); g.fill(); g.strokeStyle = P[0]; g.lineWidth = s * 0.02; g.beginPath(); g.moveTo(s * 0.04, s * 0.92); g.lineTo(s * 0.24, s * 0.9); g.stroke(); g.restore(); };
  CR.whale = (g, P, s, t) => { g.beginPath(); g.moveTo(s * 0.9, s * 0.3); g.quadraticCurveTo(s * 0.9, s * 1.0, 0, s * 0.95); g.quadraticCurveTo(-s * 0.8, s * 0.9, -s * 1.1, s * 0.55); g.lineTo(-s * 1.5, s * 0.9); g.lineTo(-s * 1.4, s * 0.3); g.lineTo(-s * 1.1, s * 0.4); g.quadraticCurveTo(-s * 0.5, 0, s * 0.3, 0.05 * s); g.quadraticCurveTo(s * 0.9, s * 0.05, s * 0.9, s * 0.3); ink(g, PAL.water, s * 0.05); g.beginPath(); g.moveTo(s * 0.85, s * 0.3); g.quadraticCurveTo(0, s * 0.12, -s * 0.9, s * 0.35); g.lineTo(-s * 0.9, s * 0.25); g.quadraticCurveTo(0, -0.0 * s, s * 0.85, s * 0.22); hiFill(g, PAL.water); eyes(g, s * 0.5, s * 0.55, s * 0.035); };
  CR.palm = (g, P, s, t) => { rrect(g, -s * 0.5, 0, s, s * 0.9, s * 0.25); ink(g, P, s * 0.05); for (let i = 0; i < 4; i++) { rrect(g, -s * 0.48 + i * s * 0.25, s * 0.8, s * 0.2, s * 0.55 - Math.abs(i - 1.5) * s * 0.08, s * 0.1); ink(g, P, s * 0.04); } rrect(g, s * 0.45, s * 0.25, s * 0.35, s * 0.18, s * 0.09); ink(g, P, s * 0.04); };
  CR.dragon = (g, P, s, t) => { const o = Math.sin(t * 8) * 0.15; g.beginPath(); g.moveTo(s, s * 0.2); g.lineTo(s * 0.1, s * 0.55); g.quadraticCurveTo(-s * 0.5, s * 0.65, -s * 0.8, s * 0.3); g.quadraticCurveTo(-s * 0.4, s * 0.1, s * 0.15, s * (0.05 - o)); g.closePath(); ink(g, P, s * 0.05); poly(g, [[-s * 0.3, s * 0.55], [-s * 0.55, s * 0.95], [-s * 0.6, s * 0.5]]); ink(g, P, s * 0.04); poly(g, [[-s * 0.05, s * 0.55], [-s * 0.15, s * 0.9], [-s * 0.3, s * 0.55]]); ink(g, P, s * 0.04); circ(g, s * 0.05, s * 0.38, s * 0.07); g.fillStyle = P[2]; g.fill(); };
  CR.tent = (g, P, s) => {                                   // camp tent: two-tone canvas, open door flap, pole tip, pegs
    const C1 = ['#2b3a1c', '#7fae4a', '#b9dc78'], C2 = ['#2b3a1c', '#5f8d3a', '#9cc865'];
    poly(g, [[-s * 0.72, 0], [0, s * 0.82], [s * 0.72, 0]]); ink(g, C1, s * 0.035);
    poly(g, [[-s * 0.72, 0], [0, s * 0.82], [-s * 0.18, 0]]); ink(g, C2, s * 0.03);
    poly(g, [[-s * 0.16, 0], [0, s * 0.5], [s * 0.2, 0]]); ink(g, ['#1a1410', '#3a2a22', '#5a4434'], s * 0.03);
    poly(g, [[s * 0.2, 0], [0, s * 0.5], [s * 0.34, s * 0.06]]); ink(g, C1, s * 0.025);
    g.strokeStyle = '#2b3a1c'; g.lineWidth = s * 0.03; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, s * 0.82); g.lineTo(0, s * 0.95); g.stroke();
    poly(g, [[0, s * 0.95], [s * 0.14, s * 0.9], [0, s * 0.86]]); ink(g, PAL.rose, s * 0.015);
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * s * 0.72, 0); g.lineTo(d * s * 0.86, -s * 0.02); g.stroke(); }
  };
  CR.campfire = (g, P, s, t) => { for (const r of [-0.4, 0.4]) { g.save(); g.translate(0, s * 0.08); g.rotate(r); rrect(g, -s * 0.4, -s * 0.06, s * 0.8, s * 0.12, s * 0.05); ink(g, PAL.wood, s * 0.03); g.restore(); } g.save(); g.translate(0, s * 0.35); g.rotate(Math.PI / 2); flamePath(g, s * 0.3, Math.sin(t * 9) * 0.3); ink(g, PAL.fire, s * 0.04); g.restore(); };
  CR.table = (g, P, s, t) => { rrect(g, -s * 0.6, s * 0.45, s * 1.2, s * 0.12, s * 0.04); ink(g, PAL.wood, s * 0.04); for (const x of [-0.5, 0.45]) { rrect(g, x * s, 0, s * 0.08, s * 0.45, s * 0.03); ink(g, PAL.wood, s * 0.03); } for (const [x, c] of [[-0.35, 'heal'], [0, 'poison'], [0.32, 'mana']]) { g.save(); g.translate(x * s, s * 0.72 + Math.sin(t * 5 + x * 9) * s * 0.02); SP.bottle(g, PAL[c], s * 0.13); g.restore(); } };
  CR.stall = (g, P, s, t) => { ell(g, 0, s * 0.05, s * 0.8, s * 0.12); ink(g, PAL.rose, s * 0.04); CR.doll(g, PAL.straw, s * 0.6, t); for (const x of [-0.55, 0.5]) { g.save(); g.translate(x * s, s * 0.2); SP.bottle(g, PAL.heal, s * 0.1); g.restore(); } g.save(); g.translate(s * 0.3, s * 0.15); SP.coin(g, PAL.gold, s * 0.08); g.restore(); };
  CR.orbEye = (g, P, s, t) => { g.save(); g.translate(0, s * 0.6 + Math.sin(t * 4) * s * 0.06); circ(g, 0, 0, s * 0.3); ink(g, P, s * 0.05); circ(g, 0, 0, s * 0.12); g.fillStyle = P[0]; g.fill(); circ(g, -s * 0.1, s * 0.1, s * 0.07); hiFill(g, P); g.restore(); };
  CR.sword = (g, P, s, t) => { g.save(); g.translate(0, s * 0.7 + Math.sin(t * 5) * s * 0.06); g.rotate(-Math.PI / 2 + Math.sin(t * 3) * 0.2); SP.sword(g, P, s * 0.3); g.restore(); };
  CR.ballista = (g, P, s, t) => { rrect(g, -s * 0.5, 0, s, s * 0.25, s * 0.06); ink(g, PAL.wood, s * 0.04); for (const x of [-0.35, 0.35]) { circ(g, x * s, 0, s * 0.14); ink(g, PAL.wood, s * 0.03); } g.save(); g.translate(0, s * 0.45); g.beginPath(); g.arc(s * 0.1, 0, s * 0.4, -1.2, 1.2); g.lineWidth = s * 0.08; g.strokeStyle = PAL.wood[0]; g.stroke(); SP.arrow(g, PAL.steel, s * 0.12); g.restore(); };
  CR.bats = (g, P, s, t) => { for (let i = 0; i < 4; i++) { g.save(); g.translate(Math.sin(t * 3 + i * 1.7) * s * 0.5, s * (0.6 + 0.3 * Math.sin(t * 4 + i))); SP.bat(g, P, s * 0.14, t + i * 0.3); g.restore(); } };
  CR.ally = (g, P, s, t) => { const b = Math.sin((t || 0) * 4) * s * 0.02; rrect(g, -s * 0.2, 0, s * 0.4, s * 0.66, s * 0.17); ink(g, P, s * 0.04); circ(g, 0, s * 0.88 + b, s * 0.28); ink(g, P, s * 0.04); g.fillStyle = P[0]; circ(g, s * 0.06, s * 0.9 + b, s * 0.035); g.fill(); circ(g, s * 0.17, s * 0.9 + b, s * 0.035); g.fill(); g.beginPath(); g.arc(s * 0.12, s * 0.82 + b, s * 0.06, Math.PI * 1.15, Math.PI * 1.85); g.lineWidth = s * 0.02; g.strokeStyle = P[0]; g.stroke(); poly(g, [[-s * 0.1, s * 1.12 + b], [s * 0.05, s * 1.24 + b], [s * 0.08, s * 1.1 + b]]); ink(g, P, s * 0.03); };
  CR.shadowclone = (g, P, s, t) => { g.save(); g.globalAlpha *= 0.85; rrect(g, -s * 0.25, 0, s * 0.5, s * 0.75, s * 0.2); ink(g, P, s * 0.05); circ(g, 0, s * 1.0, s * 0.33); ink(g, P, s * 0.05); eyes(g, s * 0.08, s * 1.02, s * 0.04, '#fff'); g.restore(); };
  // ---------------- status icons (above a head) ----------------
  const IC = {};
  IC.stars = (g, s, t) => { for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; g.save(); g.translate(Math.cos(a) * s * 0.9, Math.sin(a) * s * 0.25); SP.star(g, PAL.gold, s * 0.28, 0); g.restore(); } };
  IC.zzz = (g, s, t) => { g.save(); g.scale(1, -1); g.font = '900 ' + Math.round(s * 0.7) + 'px sans-serif'; g.lineWidth = s * 0.12; g.strokeStyle = PAL.dream[0]; g.fillStyle = PAL.dream[2]; for (let i = 0; i < 3; i++) { const k = (t * 0.8 + i / 3) % 1; g.globalAlpha = 1 - k; g.strokeText('z', s * (0.2 + k), -s * (0.2 + k * 1.4)); g.fillText('z', s * (0.2 + k), -s * (0.2 + k * 1.4)); } g.restore(); };
  IC.swirl = (g, s, t) => { g.save(); g.rotate(t * 6); g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.35, r = s * 0.05 + i * s * 0.018; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.6) : g.moveTo(r, 0); } g.lineWidth = s * 0.16; g.strokeStyle = PAL.dream[0]; g.stroke(); g.lineWidth = s * 0.07; g.strokeStyle = PAL.dream[2]; g.stroke(); g.restore(); };
  IC.hearts = (g, s, t) => { for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; g.save(); g.globalAlpha *= 1 - k * 0.8; g.translate((i - 1) * s * 0.45, k * s * 0.8); SP.heart(g, PAL.charm, s * 0.25); g.restore(); } };
  IC.chains = (g, s, t) => { for (const r of [0.5, -0.5]) { g.save(); g.rotate(r); SP.chain(g, PAL.steel, s * 0.3); g.restore(); } };
  IC.cross = (g, s, t) => { g.save(); g.rotate(t * 1.5); g.lineWidth = s * 0.14; g.strokeStyle = PAL.blood[0]; circ(g, 0, 0, s * 0.42); g.stroke(); g.beginPath(); g.moveTo(-s * 0.6, 0); g.lineTo(s * 0.6, 0); g.moveTo(0, -s * 0.6); g.lineTo(0, s * 0.6); g.stroke(); g.lineWidth = s * 0.06; g.strokeStyle = PAL.blood[1]; circ(g, 0, 0, s * 0.42); g.stroke(); g.restore(); };
  IC.crack = (g, s) => { g.beginPath(); g.moveTo(0, s * 0.5); g.quadraticCurveTo(s * 0.45, s * 0.45, s * 0.45, 0); g.quadraticCurveTo(s * 0.4, -s * 0.4, 0, -s * 0.55); g.quadraticCurveTo(-s * 0.4, -s * 0.4, -s * 0.45, 0); g.quadraticCurveTo(-s * 0.45, s * 0.45, 0, s * 0.5); ink(g, PAL.steel, s * 0.08); jag(g, [[0, s * 0.45], [s * 0.1, s * 0.1], [-s * 0.08, -s * 0.05], [s * 0.05, -s * 0.45]], s * 0.06); ink(g, PAL.ink, s * 0.02, 0); };
  IC.dull = (g, s) => { g.save(); g.rotate(-0.6); poly(g, [[s * 0.55, s * 0.1], [s * 0.55, -s * 0.1], [-s * 0.4, -s * 0.12], [-s * 0.4, s * 0.12]]); ink(g, PAL.steel, s * 0.06); g.restore(); g.save(); g.translate(s * 0.3, -s * 0.3); SP.drop(g, PAL.ice, s * 0.12); g.restore(); };
  IC.up = (g, s, t) => { const b = Math.sin(t * 6) * s * 0.06; poly(g, [[0, s * 0.6 + b], [s * 0.35, s * 0.15 + b], [s * 0.13, s * 0.15 + b], [s * 0.13, -s * 0.45 + b], [-s * 0.13, -s * 0.45 + b], [-s * 0.13, s * 0.15 + b], [-s * 0.35, s * 0.15 + b]]); ink(g, PAL.gold, s * 0.08); };
  IC.down = (g, s, t) => { g.save(); g.scale(1, -1); IC.up(g, s, t); g.restore(); };
  IC.drop = (g, s, t) => { const k = (t * 1.5) % 1; g.save(); g.translate(0, -k * s * 0.5); g.globalAlpha *= 1 - k; SP.drop(g, PAL.blood, s * 0.18); g.restore(); };
  IC.snail = (g, s, t) => { g.save(); g.translate(Math.sin(t * 2) * s * 0.05, 0); ell(g, 0, -s * 0.1, s * 0.5, s * 0.12); ink(g, PAL.ice, s * 0.05); g.beginPath(); for (let i = 0; i < 30; i++) { const a = i * 0.4, r = s * 0.03 + i * s * 0.011; i ? g.lineTo(-s * 0.05 + Math.cos(a) * r, s * 0.15 + Math.sin(a) * r) : g.moveTo(-s * 0.02, s * 0.15); } g.lineWidth = s * 0.08; g.strokeStyle = PAL.ice[0]; g.stroke(); g.restore(); };
  IC.cloud = (g, s, t) => { g.save(); g.translate(Math.sin(t * 3) * s * 0.05, 0); SP.puff(g, PAL.ink, s * 0.4); g.restore(); };
  IC.anger = (g, s, t) => { const k = 1 + Math.sin(t * 12) * 0.08; g.save(); g.scale(k, k); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2 + 0.785); g.beginPath(); g.moveTo(s * 0.1, s * 0.12); g.quadraticCurveTo(s * 0.28, s * 0.1, s * 0.38, s * 0.38); g.lineWidth = s * 0.14; g.strokeStyle = PAL.rage[0]; g.stroke(); g.lineWidth = s * 0.06; g.strokeStyle = PAL.rage[1]; g.stroke(); g.restore(); } g.restore(); };
  IC.note = (g, s, t) => { g.save(); g.translate(Math.sin(t * 5) * s * 0.1, (t * 0.6 % 1) * s * 0.4); SP.note(g, PAL.dream, s * 0.35); g.restore(); };
  IC.eye = (g, s, t) => { ell(g, 0, 0, s * 0.5, s * 0.28); ink(g, PAL.shadow, s * 0.07, 2); circ(g, Math.sin(t * 2) * s * 0.12, 0, s * 0.14); g.fillStyle = PAL.shadow[0]; g.fill(); };
  IC.exclaim = (g, s, t) => { const k = 1 + Math.sin(t * 14) * 0.1; g.save(); g.scale(k, k); rrect(g, -s * 0.12, -s * 0.05, s * 0.24, s * 0.6, s * 0.1); ink(g, PAL.gold, s * 0.06); circ(g, 0, -s * 0.28, s * 0.13); ink(g, PAL.gold, s * 0.06); g.restore(); };
  IC.clock = (g, s, t) => { circ(g, 0, 0, s * 0.42); ink(g, PAL.mana, s * 0.07, 2); g.lineWidth = s * 0.07; g.strokeStyle = PAL.mana[0]; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, s * 0.28); g.moveTo(0, 0); g.lineTo(Math.cos(-t * 4) * s * 0.22, Math.sin(-t * 4) * s * 0.22); g.stroke(); };
  IC.crosshair = (g, s, t) => { g.save(); g.rotate(t * 2); g.lineWidth = s * 0.1; g.strokeStyle = PAL.gold[0]; circ(g, 0, 0, s * 0.38); g.stroke(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.moveTo(Math.cos(a) * s * 0.25, Math.sin(a) * s * 0.25); g.lineTo(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55); g.stroke(); } g.lineWidth = s * 0.04; g.strokeStyle = PAL.gold[1]; circ(g, 0, 0, s * 0.38); g.stroke(); g.restore(); };
  IC.lightmark = (g, s, t) => { g.save(); g.rotate(t * 1.2); starPath(g, 8, s * 0.45, s * 0.2, 0); ink(g, PAL.holy, s * 0.06); g.restore(); circ(g, 0, 0, s * 0.12); hiFill(g, PAL.holy); };
  IC.flame = (g, s, t) => { for (const x of [-0.25, 0.25]) { g.save(); g.translate(x * s, 0); g.rotate(Math.PI / 2); flamePath(g, s * 0.16, Math.sin(t * 10 + x * 20) * 0.3); ink(g, PAL.fire, s * 0.04); g.restore(); } };
  IC.bubbles = (g, s, t) => { for (let i = 0; i < 3; i++) { const k = (t * 0.9 + i / 3) % 1; g.save(); g.translate((i - 1) * s * 0.3, k * s * 0.6); g.globalAlpha *= 1 - k; SP.bubble(g, PAL.poison, s * (0.1 + 0.06 * i)); g.restore(); } };
  IC.sparks = (g, s, t) => { for (let i = 0; i < 2; i++) { g.save(); g.translate((i - 0.5) * s * 0.6, Math.sin(t * 20 + i) * s * 0.05); g.rotate(i ? 0.4 : -0.4); SP.lightning(g, PAL.bolt, s * 0.2); g.restore(); } };
  IC.shield = (g, s, t) => { g.beginPath(); g.moveTo(0, -s * 0.5); g.quadraticCurveTo(s * 0.45, -s * 0.25, s * 0.4, s * 0.35); g.lineTo(0, s * 0.45); g.lineTo(-s * 0.4, s * 0.35); g.quadraticCurveTo(-s * 0.45, -s * 0.25, 0, -s * 0.5); ink(g, PAL.steel, s * 0.07); };
  IC.leaf = (g, s, t) => { g.save(); g.rotate(Math.sin(t * 4) * 0.4); SP.leaf(g, PAL.heal, s * 0.25); g.restore(); };
  IC.coin = (g, s, t) => { g.save(); g.scale(Math.cos(t * 6), 1); SP.coin(g, PAL.gold, s * 0.3); g.restore(); };
  IC.web = (g, s) => { g.lineWidth = s * 0.05; g.strokeStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5); g.stroke(); } for (const r of [0.2, 0.38]) { circ(g, 0, 0, s * r); g.stroke(); } };
  IC.skull = (g, s, t) => { g.save(); g.translate(0, Math.sin(t * 4) * s * 0.05); SP.skull(g, PAL.shadow, s * 0.35); g.restore(); };
  IC.prey = (g, s, t) => { g.save(); g.rotate(-t * 2); for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3); g.translate(s * 0.35, 0); SP.thorn(g, PAL.rage, s * 0.15); g.restore(); } g.restore(); IC.crosshair(g, s * 0.6, t); };
  IC.plus = (g, s, t) => { const k = (t * 1.2) % 1; g.save(); g.translate(0, k * s * 0.5); g.globalAlpha *= 1 - k; poly(g, [[-s * 0.1, s * 0.3], [s * 0.1, s * 0.3], [s * 0.1, s * 0.1], [s * 0.3, s * 0.1], [s * 0.3, -s * 0.1], [s * 0.1, -s * 0.1], [s * 0.1, -s * 0.3], [-s * 0.1, -s * 0.3], [-s * 0.1, -s * 0.1], [-s * 0.3, -s * 0.1], [-s * 0.3, s * 0.1], [-s * 0.1, s * 0.1]]); ink(g, PAL.heal, s * 0.06); g.restore(); };
  const PROPS = ['arrow', 'bullet', 'shell', 'knife', 'card', 'coin', 'spear', 'sword', 'axe', 'hammer', 'book', 'chain', 'bone', 'dice', 'bottle', 'trap', 'mine', 'shield', 'crown', 'horns', 'paw', 'rock', 'gem', 'tooth', 'kunai', 'needle', 'disc', 'mushroom', 'rune', 'skull', 'feather', 'leaf', 'petal', 'bat', 'wing', 'note'];
  const solidly = f => function (g, P) { const o = g.__solid; g.__solid = true; const args = Array.prototype.slice.call(arguments); if (P && P.solid) args[1] = P.solid; try { return f.apply(this, args); } finally { g.__solid = o; } };
  for (const n of PROPS) if (SP[n]) SP[n] = solidly(SP[n]);
  for (const n in CR) if (n !== 'imp' && n !== 'wisp') CR[n] = solidly(CR[n]);
  for (const n in IC) { const f = IC[n]; IC[n] = function (g) { const o = g.__solid; g.__solid = true; try { return f.apply(this, arguments); } finally { g.__solid = o; } }; }
  Object.assign(ART, { PAL, NCPAL, pal, ink, hiFill, flame, circ, ell, poly, starPath, crescentPath, flamePath, dropPath, leafPath, heartPath, rrect, jag, SP, CR, IC, TAU, PROPS });
  root.VFXArt = ART;
  if (typeof module !== 'undefined' && module.exports) module.exports = ART;
})(typeof self !== 'undefined' ? self : this);
