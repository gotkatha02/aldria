// 45_bg.js — the seven dungeon backdrops (design: dungeon moods in monsters.json), drawn in code as parallax layers:
// sky, far silhouettes, near props and the ground band the fight happens on. Each layer is drawn once into a wide
// canvas that tiles sideways.
'use strict';
(function () {
  const TH = G.THEMES = {
    1: { sky: ['#f4b27a', '#e8805a', '#6a4a6a'], far: '#7a4a4a', far2: '#a8645a', ground: ['#c8a060', '#9a7040'], line: '#7a5430', prop: 'farm', fog: 'rgba(255,220,170,.10)' },
    2: { sky: ['#9ac8a0', '#4a7a5a', '#1e3a2e'], far: '#2a4a32', far2: '#3a6a44', ground: ['#5a6a3a', '#3a4a2a'], line: '#2a3a1e', prop: 'bamboo', fog: 'rgba(180,255,150,.08)' },
    3: { sky: ['#ffd88a', '#e8a04a', '#8a4a2a'], far: '#8a5a3a', far2: '#b07a48', ground: ['#c89a58', '#8a6a3a'], line: '#6a4a28', prop: 'mine', fog: 'rgba(255,230,150,.10)' },
    4: { sky: ['#b8c8e0', '#7a8ab8', '#3a3a6a'], far: '#4a4a7a', far2: '#6a6a9a', ground: ['#5a6a7a', '#3a4a5a'], line: '#2a3444', prop: 'village', fog: 'rgba(230,235,255,.22)' },
    5: { sky: ['#6a5a8a', '#3a2a5a', '#1a1230'], far: '#2a2044', far2: '#3a2e5a', ground: ['#6a5a6a', '#4a3e4a'], line: '#2a2230', prop: 'cathedral', fog: 'rgba(200,180,255,.08)' },
    6: { sky: ['#ff8a4a', '#a8302a', '#2a0e12'], far: '#3a1a1a', far2: '#5a2420', ground: ['#4a3430', '#2a1e1c'], line: '#1a1010', prop: 'volcano', fog: 'rgba(255,120,60,.10)' },
    7: { sky: ['#3a4a9a', '#1e2a6a', '#0a0e2a'], far: '#1a2050', far2: '#2a3470', ground: ['#8a90a8', '#5a6078'], line: '#3a3e58', prop: 'bells', fog: 'rgba(180,200,255,.08)' },
    0: { sky: ['#f6d0a0', '#d8907a', '#7a5a8a'], far: '#7a5a6a', far2: '#9a7078', ground: ['#b89870', '#8a6a4a'], line: '#6a4a30', prop: 'town', fog: 'rgba(255,230,200,.06)' },
  };
  const INK = '#1d1522';
  const W = 2048;

  function seeded(seed) { return G.makeRng(seed * 7919 + 13); }

  function far(ctx, th, h, rng, layer) {
    const col = layer ? th.far2 : th.far, base = h;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(0, base);
    const p = th.prop;
    if (p === 'farm' || p === 'mine') {            // mesas and hills
      let x = 0;
      while (x < W) {
        const w = 120 + rng() * 260, top = base - (layer ? 60 : 110) - rng() * (layer ? 80 : 120);
        if (rng() < 0.5) { ctx.lineTo(x, top + 30); ctx.lineTo(x + 20, top); ctx.lineTo(x + w - 20, top); ctx.lineTo(x + w, top + 30); }
        else ctx.quadraticCurveTo(x + w / 2, top - 40, x + w, base - 40 - rng() * 40);
        x += w;
      }
    } else if (p === 'volcano') {
      ctx.lineTo(300, base - 80); ctx.lineTo(820, base - 330); ctx.lineTo(900, base - 320); ctx.lineTo(1400, base - 60); ctx.lineTo(1700, base - 140); ctx.lineTo(W, base - 70);
    } else {                                          // soft hills
      for (let x = 0; x <= W; x += 64) ctx.lineTo(x, base - (layer ? 50 : 90) - Math.sin(x / 210 + layer * 2) * 30 - Math.sin(x / 77) * 12 - rng() * 10);
    }
    ctx.lineTo(W, base); ctx.closePath(); ctx.fill();
    // far props
    ctx.fillStyle = G.shade(col, -0.15);
    if (p === 'bamboo') for (let i = 0; i < 70; i++) { const x = rng() * W, w = 6 + rng() * 8; ctx.fillRect(x, base - 330 - rng() * 120, w, 400); }
    if (p === 'cathedral' && !layer) for (let i = 0; i < 5; i++) { const x = 150 + i * 420 + rng() * 60, w = 120; ctx.fillRect(x, base - 300, w, 300); ctx.beginPath(); ctx.moveTo(x - 10, base - 300); ctx.lineTo(x + w / 2, base - 420); ctx.lineTo(x + w + 10, base - 300); ctx.fill(); }
    if (p === 'bells' && !layer) for (let i = 0; i < 4; i++) { const x = 200 + i * 520, w = 90; ctx.fillRect(x, base - 380, w, 380); ctx.beginPath(); ctx.moveTo(x - 14, base - 380); ctx.lineTo(x + w / 2, base - 470); ctx.lineTo(x + w + 14, base - 380); ctx.fill(); }
    if (p === 'village' && !layer) for (let i = 0; i < 9; i++) { const x = rng() * W, w = 90 + rng() * 60, y = base - 120 - rng() * 30; ctx.fillRect(x, y, w, 70); ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x + w / 2, y - 50); ctx.lineTo(x + w + 20, y); ctx.fill(); ctx.fillRect(x + 10, y + 70, 6, 60); ctx.fillRect(x + w - 16, y + 70, 6, 60); }
  }

  function near(ctx, th, h, rng) {
    const p = th.prop;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const stroke = (lw) => { ctx.lineWidth = lw || 3; ctx.strokeStyle = INK; ctx.stroke(); };
    for (let i = 0; i < 9; i++) {
      const x = 80 + i * 225 + rng() * 80, base = h;
      ctx.save(); ctx.translate(x, base);
      if (p === 'farm') {
        if (i % 3 === 0) { ctx.fillStyle = '#8a4a3a'; ctx.beginPath(); ctx.rect(-70, -150, 140, 150); ctx.fill(); stroke(); ctx.fillStyle = '#6a3a2a'; ctx.beginPath(); ctx.moveTo(-85, -150); ctx.lineTo(0, -220); ctx.lineTo(85, -150); ctx.closePath(); ctx.fill(); stroke(); ctx.fillStyle = '#3a2420'; ctx.fillRect(-25, -80, 50, 80); }
        else if (i % 3 === 1) { ctx.fillStyle = '#9a7040'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.rect(-80 + k * 36, -60, 8, 60); ctx.fill(); stroke(2); } ctx.beginPath(); ctx.rect(-84, -50, 160, 8); ctx.fill(); stroke(2); ctx.beginPath(); ctx.rect(-84, -26, 160, 8); ctx.fill(); stroke(2); }
        else { ctx.fillStyle = '#f08a2a'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(-40 + k * 40, -16, 22, 16, 0, 0, G.TAU); ctx.fill(); stroke(2.4); } }
      } else if (p === 'bamboo') {
        for (let k = 0; k < 3; k++) { const bx = -40 + k * 35, top = -380 - rng() * 120; ctx.fillStyle = '#5a8a3a'; ctx.beginPath(); ctx.rect(bx, top, 16, -top); ctx.fill(); stroke(2.4); for (let y = top + 60; y < 0; y += 70) { ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + 16, y); stroke(2); } }
        if (i % 2) { ctx.fillStyle = '#8a2a2a'; ctx.beginPath(); ctx.rect(30, -120, 12, 120); ctx.rect(110, -120, 12, 120); ctx.fill(); stroke(2.4); ctx.beginPath(); ctx.rect(15, -130, 125, 14); ctx.fill(); stroke(2.4); ctx.beginPath(); ctx.rect(25, -108, 105, 9); ctx.fill(); stroke(2); }
      } else if (p === 'mine') {
        if (i % 2) { ctx.fillStyle = '#a8764a'; ctx.beginPath(); ctx.rect(-80, -170, 160, 170); ctx.fill(); stroke(); ctx.fillStyle = '#7a5434'; ctx.beginPath(); ctx.rect(-90, -190, 180, 24); ctx.fill(); stroke(); ctx.fillStyle = '#e8c060'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('GOLD', -28, -172); ctx.fillStyle = '#3a2420'; ctx.fillRect(-20, -90, 40, 90); }
        else { ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.rect(-50, -110, 12, 110); ctx.rect(38, -110, 12, 110); ctx.fill(); stroke(2.4); ctx.beginPath(); ctx.rect(-60, -120, 120, 14); ctx.fill(); stroke(2.4); ctx.fillStyle = '#1a1210'; ctx.fillRect(-38, -106, 76, 106); }
      } else if (p === 'village') {
        ctx.fillStyle = '#6a4a3a'; ctx.beginPath(); ctx.rect(-6, -130, 12, 130); ctx.fill(); stroke(2.4);
        ctx.fillStyle = '#e8504a'; ctx.beginPath(); ctx.ellipse(0, -140, 18, 24, 0, 0, G.TAU); ctx.fill(); stroke(2.4);
        ctx.fillStyle = 'rgba(255,220,120,.25)'; ctx.beginPath(); ctx.arc(0, -140, 46, 0, G.TAU); ctx.fill();
      } else if (p === 'cathedral') {
        ctx.fillStyle = '#5a4a6a'; ctx.beginPath(); ctx.rect(-26, -300, 52, 300); ctx.fill(); stroke(); ctx.beginPath(); ctx.rect(-36, -310, 72, 22); ctx.fill(); stroke();
        if (i % 2) { ctx.strokeStyle = 'rgba(220,210,255,.35)'; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(60 + k * 20, -400); ctx.lineTo(60 + k * 25, -120); ctx.stroke(); } ctx.fillStyle = '#c8a070'; ctx.beginPath(); ctx.ellipse(70, -110, 16, 22, 0, 0, G.TAU); ctx.fill(); stroke(2.4); }
      } else if (p === 'volcano') {
        ctx.fillStyle = '#3a2420'; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-30, -90); ctx.lineTo(10, -70); ctx.lineTo(40, -120); ctx.lineTo(70, 0); ctx.closePath(); ctx.fill(); stroke();
        ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20, -60); ctx.lineTo(0, -30); ctx.lineTo(20, -50); ctx.stroke();
        if (i % 2) { ctx.fillStyle = '#2a1a1a'; ctx.beginPath(); ctx.rect(-3, -160, 6, 160); ctx.fill(); ctx.fillStyle = '#c83a2a'; ctx.beginPath(); ctx.moveTo(3, -160); ctx.lineTo(60, -140); ctx.lineTo(3, -118); ctx.closePath(); ctx.fill(); stroke(2); }
      } else if (p === 'bells') {
        ctx.fillStyle = '#4a5078'; ctx.beginPath(); ctx.rect(-24, -260, 48, 260); ctx.fill(); stroke();
        ctx.fillStyle = '#e8c060'; ctx.beginPath(); ctx.moveTo(-30, -180); ctx.quadraticCurveTo(-28, -240, 0, -242); ctx.quadraticCurveTo(28, -240, 30, -180); ctx.closePath(); ctx.fill(); stroke(2.6);
        ctx.fillStyle = 'rgba(255,255,220,.8)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(rng() * 200 - 100, -300 - rng() * 150, 1.5 + rng() * 2, 0, G.TAU); ctx.fill(); }
      } else {
        ctx.fillStyle = '#a8704a'; ctx.beginPath(); ctx.rect(-80, -170, 160, 170); ctx.fill(); stroke(); ctx.fillStyle = '#7a3a2a'; ctx.beginPath(); ctx.moveTo(-95, -170); ctx.lineTo(0, -240); ctx.lineTo(95, -170); ctx.closePath(); ctx.fill(); stroke();
        ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.rect(-50, -130, 34, 30); ctx.rect(16, -130, 34, 30); ctx.fill(); stroke(2);
      }
      ctx.restore();
    }
  }

  const LAYERS = {};
  G.bgLayers = (no, viewH) => {
    const key = no + '|' + viewH;
    if (LAYERS[key]) return LAYERS[key];
    const th = TH[no] || TH[1], rng = seeded(no);
    const mk = (h, fn) => { const c = document.createElement('canvas'); c.width = W; c.height = h; const x = c.getContext('2d'); fn(x, h); return c; };
    const horizon = Math.round(viewH * 0.52);
    const sky = mk(viewH, (x, h) => {
      const g = x.createLinearGradient(0, 0, 0, h * 0.6); g.addColorStop(0, th.sky[2]); g.addColorStop(0.55, th.sky[1]); g.addColorStop(1, th.sky[0]);
      x.fillStyle = g; x.fillRect(0, 0, W, h);
      if (no === 7 || no === 5) { x.fillStyle = 'rgba(255,255,240,.8)'; for (let i = 0; i < 140; i++) { x.beginPath(); x.arc(rng() * W, rng() * h * 0.5, rng() * 1.6 + 0.3, 0, G.TAU); x.fill(); } }
      if (no === 1 || no === 3 || no === 0) { x.fillStyle = 'rgba(255,240,200,.85)'; x.beginPath(); x.arc(1500, h * 0.22, 46, 0, G.TAU); x.fill(); }
      if (no === 4) { x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(600, h * 0.2, 34, 0, G.TAU); x.fill(); }
      if (no === 6) { const r = x.createRadialGradient(860, h * 0.42, 10, 860, h * 0.42, 260); r.addColorStop(0, 'rgba(255,160,60,.6)'); r.addColorStop(1, 'rgba(255,80,30,0)'); x.fillStyle = r; x.fillRect(0, 0, W, h); }
    });
    const far2 = mk(horizon + 10, (x, h) => far(x, th, h, rng, 1));
    const far1 = mk(horizon + 30, (x, h) => far(x, th, h, rng, 0));
    const props = mk(horizon + 40, (x, h) => near(x, th, h - 8, rng));
    const groundH = viewH - horizon;
    const ground = mk(groundH + 40, (x, h) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, th.ground[0]); g.addColorStop(1, th.ground[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, h);
      x.fillStyle = th.line; x.fillRect(0, 0, W, 5);
      for (let i = 0; i < 260; i++) { x.fillStyle = G.rgba(th.line, 0.18 + rng() * 0.2); x.beginPath(); x.ellipse(rng() * W, 12 + rng() * (h - 20), 4 + rng() * 14, 1.5 + rng() * 3, 0, 0, G.TAU); x.fill(); }
      if (no === 6) for (let i = 0; i < 18; i++) { x.strokeStyle = 'rgba(255,120,40,.55)'; x.lineWidth = 3; x.beginPath(); let px = rng() * W, py = 20 + rng() * (h - 40); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += 20 + rng() * 30; py += (rng() - 0.5) * 20; x.lineTo(px, py); } x.stroke(); }
      if (no === 4) for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(120,170,200,.35)'; x.beginPath(); x.ellipse(rng() * W, 30 + rng() * (h - 50), 60 + rng() * 80, 8 + rng() * 8, 0, 0, G.TAU); x.fill(); }
      if (no === 7) for (let i = 0; i < 30; i++) { x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 2; x.beginPath(); const px = rng() * W, py = 10 + rng() * (h - 20); x.moveTo(px, py); x.lineTo(px + 40, py + 6); x.stroke(); }
    });
    return (LAYERS[key] = { th, sky, far2, far1, props, ground, horizon });
  };

  // draws the backdrop for camera x (world px); returns the ground top (screen y)
  G.drawBg = (ctx, no, camX, vw, vh) => {
    const L = G.bgLayers(no, vh);
    const tile = (img, f, y) => {
      const off = ((camX * f) % W + W) % W;
      for (let x = -off; x < vw; x += W) ctx.drawImage(img, x, y);
    };
    ctx.drawImage(L.sky, 0, 0);
    tile(L.far2, 0.15, L.horizon + 10 - L.far2.height);
    tile(L.far1, 0.3, L.horizon + 30 - L.far1.height);
    tile(L.props, 0.6, L.horizon + 40 - L.props.height);
    tile(L.ground, 1.0, L.horizon);
    return L.horizon;
  };
})();
