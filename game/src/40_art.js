// 40_art.js — monster pictures, drawn in code in a chibi cartoon style (thick dark outline, flat colours, one soft
// highlight). Each monster of the design has a look built from a few body types (slime, doll, beast ...) with its own
// colours, hat and weapon. Pictures are drawn once per animation frame into small canvases and reused.
// These are stand-ins until the real monster art is made (design: monsters/README.md "look").
'use strict';
(function () {
  const INK = '#1d1522';
  const TAU = Math.PI * 2;

  // ------------------------------------------------------------------ drawing kit
  function K(x) {
    const k = {
      x,
      path(fn) { x.beginPath(); fn(x); },
      fs(fill, lw) { x.fillStyle = fill; x.fill(); x.lineWidth = lw || 3; x.strokeStyle = INK; x.stroke(); },
      ell(cx, cy, rx, ry, fill, lw, rot) { x.beginPath(); x.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); k.fs(fill, lw); },
      circ(cx, cy, r, fill, lw) { k.ell(cx, cy, r, r, fill, lw); },
      rr(x0, y0, w, h, r, fill, lw) { x.beginPath(); x.roundRect(x0, y0, w, h, r); k.fs(fill, lw); },
      poly(pts, fill, lw) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); k.fs(fill, lw); },
      line(pts, col, lw) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.strokeStyle = col || INK; x.lineWidth = lw || 3; x.stroke(); },
      hi(cx, cy, rx, ry, a) { x.beginPath(); x.ellipse(cx, cy, rx, ry, -0.5, 0, TAU); x.fillStyle = 'rgba(255,255,255,' + (a || 0.35) + ')'; x.fill(); },
      eyes(cx, cy, gap, r, opt) {
        opt = opt || {};
        for (const s of [-1, 1]) {
          const ex = cx + s * gap / 2;
          if (opt.sleepy) { x.beginPath(); x.arc(ex, cy, r, 0.15 * Math.PI, 0.85 * Math.PI); x.lineWidth = 2.6; x.strokeStyle = INK; x.stroke(); continue; }
          if (opt.angry) { x.beginPath(); x.moveTo(ex - r * 1.3 * s, cy - r * 1.5); x.lineTo(ex + r * 0.9 * s, cy - r * 0.8); x.lineWidth = 2.6; x.strokeStyle = INK; x.stroke(); }
          x.beginPath(); x.ellipse(ex, cy, r * 0.8, r, 0, 0, TAU); x.fillStyle = opt.glow || INK; x.fill();
          if (!opt.glow) { x.beginPath(); x.arc(ex - r * 0.25, cy - r * 0.35, r * 0.3, 0, TAU); x.fillStyle = '#fff'; x.fill(); }
        }
      },
      mouth(cx, cy, w, kind) {
        x.beginPath();
        if (kind === 'o') { x.ellipse(cx, cy, w * 0.35, w * 0.45, 0, 0, TAU); x.fillStyle = '#5a1e2a'; x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); return; }
        if (kind === 'fang') { x.moveTo(cx - w / 2, cy); x.quadraticCurveTo(cx, cy + w * 0.5, cx + w / 2, cy); x.closePath(); x.fillStyle = '#5a1e2a'; x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke();
          x.beginPath(); x.moveTo(cx - w * 0.3, cy); x.lineTo(cx - w * 0.22, cy + w * 0.22); x.lineTo(cx - w * 0.12, cy); x.moveTo(cx + w * 0.3, cy); x.lineTo(cx + w * 0.22, cy + w * 0.22); x.lineTo(cx + w * 0.12, cy); x.fillStyle = '#fff'; x.fill(); return; }
        x.moveTo(cx - w / 2, cy); x.quadraticCurveTo(cx, cy + (kind === 'frown' ? -w * 0.3 : w * 0.35), cx + w / 2, cy); x.lineWidth = 2.4; x.strokeStyle = INK; x.stroke();
      },
    };
    return k;
  }

  // hats and props shared by the body types (origin: top centre of the head, unit u = head radius)
  function hat(k, kind, cx, cy, u, col) {
    const x = k.x;
    if (!kind) return;
    if (kind === 'cowboy') {
      k.ell(cx, cy + u * 0.1, u * 1.55, u * 0.32, col || '#8a5a36');
      k.path(p => { p.moveTo(cx - u * 0.8, cy + u * 0.1); p.quadraticCurveTo(cx - u * 0.85, cy - u * 0.95, cx, cy - u * 0.8); p.quadraticCurveTo(cx + u * 0.85, cy - u * 0.95, cx + u * 0.8, cy + u * 0.1); p.closePath(); }); k.fs(G.shade(col || '#8a5a36', 0.12));
      x.beginPath(); x.rect(cx - u * 0.8, cy - u * 0.12, u * 1.6, u * 0.18); x.fillStyle = '#3a2418'; x.fill();
    } else if (kind === 'straw' || kind === 'kasa') {
      k.poly([[cx - u * 1.5, cy + u * 0.15], [cx, cy - u * 0.75], [cx + u * 1.5, cy + u * 0.15]], col || '#e0c070');
      k.line([[cx - u * 0.7, cy - u * 0.2], [cx + u * 0.7, cy - u * 0.2]], 'rgba(90,60,20,.5)', 1.6);
    } else if (kind === 'kabuto') {
      k.path(p => { p.moveTo(cx - u * 1.05, cy + u * 0.35); p.quadraticCurveTo(cx - u * 1.1, cy - u * 0.9, cx, cy - u * 0.95); p.quadraticCurveTo(cx + u * 1.1, cy - u * 0.9, cx + u * 1.05, cy + u * 0.35); p.closePath(); }); k.fs(col || '#3a3440');
      k.poly([[cx - u * 0.15, cy - u * 0.75], [cx - u * 0.9, cy - u * 1.7], [cx - u * 0.35, cy - u * 0.85]], '#e8c060', 2.2);
      k.poly([[cx + u * 0.15, cy - u * 0.75], [cx + u * 0.9, cy - u * 1.7], [cx + u * 0.35, cy - u * 0.85]], '#e8c060', 2.2);
      k.circ(cx, cy - u * 0.55, u * 0.16, '#e8c060', 2);
    } else if (kind === 'helm') {
      k.path(p => { p.moveTo(cx - u * 1.02, cy + u * 1.0); p.lineTo(cx - u * 1.02, cy - u * 0.2); p.quadraticCurveTo(cx, cy - u * 1.25, cx + u * 1.02, cy - u * 0.2); p.lineTo(cx + u * 1.02, cy + u * 1.0); p.closePath(); }); k.fs(col || '#9aa6b8');
      x.beginPath(); x.rect(cx - u * 0.75, cy + u * 0.25, u * 1.5, u * 0.16); x.fillStyle = INK; x.fill();
      k.line([[cx, cy - u * 0.95], [cx, cy + u * 0.2]], 'rgba(255,255,255,.4)', 2);
    } else if (kind === 'crown') {
      k.poly([[cx - u * 0.8, cy + u * 0.05], [cx - u * 0.85, cy - u * 0.75], [cx - u * 0.4, cy - u * 0.35], [cx, cy - u * 0.95], [cx + u * 0.4, cy - u * 0.35], [cx + u * 0.85, cy - u * 0.75], [cx + u * 0.8, cy + u * 0.05]], col || '#ffd166', 2.4);
      k.circ(cx, cy - u * 0.3, u * 0.12, '#ff4d6d', 1.6);
    } else if (kind === 'mitre') {
      k.path(p => { p.moveTo(cx - u * 0.7, cy + u * 0.1); p.quadraticCurveTo(cx - u * 0.75, cy - u * 1.1, cx, cy - u * 1.5); p.quadraticCurveTo(cx + u * 0.75, cy - u * 1.1, cx + u * 0.7, cy + u * 0.1); p.closePath(); }); k.fs(col || '#f3ecdc');
      k.line([[cx, cy - u * 1.2], [cx, cy - u * 0.1]], '#d4a72c', 3); k.line([[cx - u * 0.3, cy - u * 0.75], [cx + u * 0.3, cy - u * 0.75]], '#d4a72c', 3);
    } else if (kind === 'mushroom') {
      k.path(p => { p.moveTo(cx - u * 1.5, cy + u * 0.2); p.quadraticCurveTo(cx - u * 1.3, cy - u * 1.25, cx, cy - u * 1.25); p.quadraticCurveTo(cx + u * 1.3, cy - u * 1.25, cx + u * 1.5, cy + u * 0.2); p.closePath(); }); k.fs(col || '#b65b8a');
      for (const [a, b, r] of [[-0.7, -0.5, 0.22], [0.3, -0.8, 0.18], [0.8, -0.25, 0.15], [-0.15, -0.2, 0.14]]) k.circ(cx + a * u, cy + b * u, r * u, '#f6e6c8', 1.6);
    } else if (kind === 'hardhat') {
      k.path(p => { p.moveTo(cx - u * 1.1, cy + u * 0.15); p.quadraticCurveTo(cx - u, cy - u * 0.95, cx, cy - u * 0.95); p.quadraticCurveTo(cx + u, cy - u * 0.95, cx + u * 1.1, cy + u * 0.15); p.closePath(); }); k.fs(col || '#d9a62e');
      k.circ(cx + u * 0.15, cy - u * 0.35, u * 0.25, '#fff4b0', 2);
    } else if (kind === 'horns') {
      k.poly([[cx - u * 0.55, cy + u * 0.05], [cx - u * 0.75, cy - u * 0.85], [cx - u * 0.25, cy - u * 0.15]], '#f3e3b0', 2.4);
      k.poly([[cx + u * 0.55, cy + u * 0.05], [cx + u * 0.75, cy - u * 0.85], [cx + u * 0.25, cy - u * 0.15]], '#f3e3b0', 2.4);
    } else if (kind === 'plate') {      // kappa dish
      k.ell(cx, cy - u * 0.05, u * 0.8, u * 0.28, '#d8e6c8'); k.ell(cx, cy - u * 0.08, u * 0.55, u * 0.16, '#9cc8d8', 1.6);
    } else if (kind === 'band') {
      x.beginPath(); x.rect(cx - u, cy + u * 0.32, u * 2, u * 0.26); x.fillStyle = col || '#f4f0e8'; x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke();
      k.circ(cx, cy + u * 0.45, u * 0.13, '#d8303c', 1.4);
    }
  }

  function weapon(k, kind, hx, hy, u, ang) {
    const x = k.x;
    if (!kind) return;
    x.save(); x.translate(hx, hy); x.rotate(ang || 0);
    if (kind === 'sickle') { k.line([[0, 6], [0, -u * 2.2]], '#7a5232', 5); x.beginPath(); x.arc(u * 0.6, -u * 2.2, u * 0.75, Math.PI, 1.9 * Math.PI); x.lineWidth = 5; x.strokeStyle = '#dfe6ee'; x.stroke(); }
    else if (kind === 'pick') { k.line([[0, 6], [0, -u * 2]], '#7a5232', 5); k.path(p => { p.moveTo(-u * 0.9, -u * 1.75); p.quadraticCurveTo(0, -u * 2.4, u * 0.9, -u * 1.75); p.lineTo(0, -u * 2.05); p.closePath(); }); k.fs('#c8ced8', 2.4); }
    else if (kind === 'staff') { k.line([[0, u * 0.6], [0, -u * 2.4]], '#6a4a2a', 5); k.circ(0, -u * 2.5, u * 0.32, '#9fe870', 2.2); }
    else if (kind === 'spear') { k.line([[0, u * 0.8], [0, -u * 3.0]], '#5a3a22', 4.5); k.poly([[0, -u * 3.7], [u * 0.28, -u * 2.95], [-u * 0.28, -u * 2.95]], '#dfe6ee', 2.2); }
    else if (kind === 'katana') { k.line([[0, u * 0.3], [0, -u * 0.25]], '#2a2030', 5); k.line([[0, -u * 0.25], [u * 0.12, -u * 2.6]], '#e6edf5', 4); k.line([[-u * 0.25, -u * 0.25], [u * 0.25, -u * 0.25]], '#d4a72c', 4); }
    else if (kind === 'club') { k.path(p => { p.moveTo(-u * 0.18, u * 0.5); p.lineTo(-u * 0.42, -u * 1.9); p.quadraticCurveTo(0, -u * 2.4, u * 0.42, -u * 1.9); p.lineTo(u * 0.18, u * 0.5); p.closePath(); }); k.fs('#5a3a3a', 2.4); for (const yy of [-1.4, -0.9, -0.4]) { k.circ(-u * 0.3, yy * u, u * 0.1, '#ddd', 1.2); k.circ(u * 0.3, yy * u - u * 0.2, u * 0.1, '#ddd', 1.2); } }
    else if (kind === 'wrench') { k.line([[0, u * 0.4], [0, -u * 1.5]], '#9aa6b8', 6); k.path(p => { p.arc(0, -u * 1.7, u * 0.38, 0.35 * Math.PI, 2.65 * Math.PI); }); k.fs('#9aa6b8', 2.4); }
    else if (kind === 'quill') { k.path(p => { p.moveTo(0, u * 0.4); p.quadraticCurveTo(u * 0.7, -u * 1.2, u * 0.2, -u * 2.2); p.quadraticCurveTo(-u * 0.3, -u * 1, 0, u * 0.4); }); k.fs('#f6f0e2', 2.2); }
    else if (kind === 'bell') { k.line([[0, u * 0.3], [0, -u * 1.1]], '#6a4a2a', 4); k.path(p => { p.moveTo(-u * 0.6, -u * 1.0); p.quadraticCurveTo(-u * 0.55, -u * 2.0, 0, -u * 2.05); p.quadraticCurveTo(u * 0.55, -u * 2.0, u * 0.6, -u * 1.0); p.closePath(); }); k.fs('#e8c060', 2.4); }
    else if (kind === 'lid') { k.ell(0, -u * 0.4, u * 0.95, u * 0.95, '#a8b2bc', 3); k.ell(0, -u * 0.4, u * 0.6, u * 0.6, '#c8d0d8', 2); k.circ(0, -u * 0.4, u * 0.18, '#7a8490', 1.6); }
    else if (kind === 'umbrella') { k.line([[0, u * 0.6], [0, -u * 2.2]], '#6a3a2a', 3); k.path(p => { p.moveTo(-u * 1.5, -u * 1.9); p.quadraticCurveTo(0, -u * 3.3, u * 1.5, -u * 1.9); p.closePath(); }); k.fs('#d8404a', 2.4); }
    else if (kind === 'guns') { k.rr(-u * 0.2, -u * 0.35, u * 1.3, u * 0.38, 3, '#d4a72c', 2.2); k.rr(-u * 0.2, -u * 0.05, u * 0.36, u * 0.6, 3, '#6a4a2a', 2); }
    else if (kind === 'book') { k.rr(-u * 0.7, -u * 0.9, u * 1.4, u * 1.0, 3, '#6a2a3a', 2.4); k.line([[0, -u * 0.9], [0, u * 0.1]], '#e8c060', 2); }
    x.restore();
  }

  // ------------------------------------------------------------------ body types (h: height in px, ph: walk phase 0..1)
  const BODY = {};

  BODY.slime = (k, p, h, ph) => {
    const sq = Math.sin(ph * TAU) * 0.08;
    const w = h * 0.62 * (1 + sq), hh = h * 0.62 * (1 - sq);
    k.path(x => { x.moveTo(-w, 0); x.quadraticCurveTo(-w * 1.05, -hh * 1.1, 0, -hh * 1.15); x.quadraticCurveTo(w * 1.05, -hh * 1.1, w, 0); x.quadraticCurveTo(0, h * 0.06, -w, 0); x.closePath(); });
    k.fs(p.col);
    k.hi(-w * 0.35, -hh * 0.75, w * 0.22, hh * 0.14, 0.4);
    if (p.drip) for (const dx of [-0.5, 0.15, 0.55]) k.ell(dx * w, -hh * 0.15, w * 0.08, hh * 0.16, G.shade(p.col, -0.15), 1.5);
    k.eyes(w * 0.15, -hh * 0.55, w * 0.55, h * 0.07, { sleepy: p.sleepy, angry: p.angry, glow: p.eyeGlow });
    k.mouth(w * 0.18, -hh * 0.33, w * 0.28, p.mouth || 'smile');
    if (p.hat) hat(k, p.hat, -w * 0.05, -hh * 1.12, w * 0.5, p.hatCol);
    if (p.cracks) k.line([[-w * 0.4, -hh * 0.2], [-w * 0.2, -hh * 0.45], [-w * 0.3, -hh * 0.7]], '#ffd24a', 2.4);
  };

  BODY.pumpkin = (k, p, h, ph) => {
    const b = Math.sin(ph * TAU) * h * 0.02;
    const w = h * 0.55, cy = -h * 0.42 + b;
    for (const [dx, sc, sh] of [[-0.5, 0.62, -0.12], [0.5, 0.62, -0.12], [0, 0.7, 0]]) k.ell(dx * w, cy, w * sc, h * 0.4, G.shade(p.col, sh));
    k.rr(-w * 0.1, cy - h * 0.5, w * 0.2, h * 0.16, 3, '#5a7a2a', 2.4);
    k.hi(-w * 0.35, cy - h * 0.22, w * 0.15, h * 0.08);
    k.poly([[-w * 0.4, cy - h * 0.05], [-w * 0.15, cy - h * 0.12], [-w * 0.25, cy + h * 0.02]], p.sleepy ? INK : '#ffe066', 1.6);
    k.poly([[w * 0.45, cy - h * 0.05], [w * 0.2, cy - h * 0.12], [w * 0.3, cy + h * 0.02]], p.sleepy ? INK : '#ffe066', 1.6);
    k.mouth(w * 0.05, cy + h * 0.14, w * 0.5, 'o');
  };

  BODY.bird = (k, p, h, ph) => {
    const fl = Math.sin(ph * TAU * 2);
    const by = -h * 0.55 + Math.sin(ph * TAU) * h * 0.06;
    k.x.save(); k.x.translate(0, by);
    k.poly([[-h * 0.15, -h * 0.05], [-h * 0.55, -h * 0.25 - fl * h * 0.3], [-h * 0.3, h * 0.05]], G.shade(p.col, -0.1), 2.4);
    k.ell(0, 0, h * 0.32, h * 0.24, p.col);
    k.poly([[-h * 0.28, h * 0.05], [-h * 0.5, h * 0.15], [-h * 0.3, -h * 0.05]], G.shade(p.col, -0.2), 2);
    k.circ(h * 0.25, -h * 0.12, h * 0.17, p.col);
    k.poly([[h * 0.38, -h * 0.14], [h * 0.56, -h * 0.06], [h * 0.38, -h * 0.02]], '#f0b030', 2);
    k.circ(h * 0.29, -h * 0.17, h * 0.04, p.eye || '#ff3a3a', 0.1);
    k.poly([[h * 0.1, -h * 0.05], [h * 0.25, -h * 0.4 + fl * h * 0.3], [h * 0.32, -h * 0.02]], G.shade(p.col, 0.1), 2.4);
    if (p.hat) hat(k, p.hat, h * 0.24, -h * 0.3, h * 0.17, p.hatCol);
    k.x.restore();
  };

  BODY.doll = (k, p, h, ph) => {
    const x = k.x, sw = Math.sin(ph * TAU), b = Math.abs(Math.cos(ph * TAU)) * h * 0.02;
    const u = h * 0.2;                        // head radius
    const legH = h * 0.2, bodyH = h * 0.32, headY = -(legH + bodyH + u * 0.85) - b;
    if (p.float) { x.save(); x.translate(0, -h * 0.06 + Math.sin(ph * TAU) * h * 0.03); }
    // legs
    if (!p.robe && !p.float) {
      for (const s of [-1, 1]) { x.save(); x.translate(s * u * 0.32, -legH); x.rotate(s * sw * 0.35); k.rr(-u * 0.2, 0, u * 0.4, legH, u * 0.15, p.legCol || G.shade(p.col, -0.25), 2.4); k.ell(u * 0.12, legH, u * 0.3, u * 0.14, p.shoeCol || '#3a2a2a', 2.2); x.restore(); }
    }
    // back arm
    x.save(); x.translate(-u * 0.55, -legH - bodyH * 0.85 - b); x.rotate(0.25 - sw * 0.35); k.rr(-u * 0.14, 0, u * 0.28, bodyH * 0.8, u * 0.14, G.shade(p.col, -0.2), 2.2); x.restore();
    // body / robe
    if (p.robe) k.path(c => { c.moveTo(-u * 0.6, -legH - bodyH - b); c.lineTo(u * 0.6, -legH - bodyH - b); c.lineTo(u * 0.95, 0); c.quadraticCurveTo(0, h * 0.03, -u * 0.95, 0); c.closePath(); });
    else k.path(c => { c.roundRect(-u * 0.62, -legH - bodyH - b, u * 1.24, bodyH + u * 0.15, u * 0.35); });
    k.fs(p.col);
    if (p.belt) { x.beginPath(); x.rect(-u * 0.62, -legH - u * 0.15 - b, u * 1.24, u * 0.22); x.fillStyle = p.belt; x.fill(); }
    if (p.armor) { for (const yy of [0.25, 0.5, 0.75]) k.line([[-u * 0.6, -legH - bodyH * yy - b], [u * 0.6, -legH - bodyH * yy - b]], p.armor, 2.4); }
    if (p.badge) k.circ(u * 0.15, -legH - bodyH * 0.6 - b, u * 0.17, p.badge, 1.8);
    // head
    const hc = p.headCol || p.skin || '#f3d6b8';
    if (p.hollow) { k.circ(0, headY, u, '#2a2438'); k.eyes(u * 0.2, headY + u * 0.05, u * 0.75, u * 0.17, { glow: p.eyeGlow || '#7af0ff' }); }
    else {
      k.circ(0, headY, u, hc);
      if (p.mask === 'fox') { k.path(c => { c.moveTo(-u * 0.7, headY - u * 0.3); c.lineTo(u * 0.95, headY + u * 0.05); c.lineTo(-u * 0.6, headY + u * 0.55); c.closePath(); }); k.fs('#fbf6ee', 2.2); k.line([[u * 0.05, headY - u * 0.05], [u * 0.35, headY]], '#d8303c', 2.4); }
      else if (p.mask === 'sack') { k.line([[-u * 0.3, headY + u * 0.4], [u * 0.6, headY + u * 0.35]], INK, 2); for (let i = 0; i < 5; i++) k.line([[-u * 0.2 + i * u * 0.18, headY + u * 0.3], [-u * 0.2 + i * u * 0.18, headY + u * 0.5]], INK, 1.6); k.circ(u * 0.05, headY - u * 0.05, u * 0.14, INK, 1); k.circ(u * 0.55, headY - u * 0.05, u * 0.14, INK, 1); }
      else if (p.mask === 'blank') { k.hi(-u * 0.3, headY - u * 0.4, u * 0.25, u * 0.15, 0.25); }
      else {
        k.eyes(u * 0.28, headY + u * 0.05, u * 0.62, u * 0.15, { angry: p.angry, sleepy: p.sleepy, glow: p.eyeGlow });
        if (p.beak) k.poly([[u * 0.55, headY + u * 0.15], [u * 1.15, headY + u * 0.32], [u * 0.55, headY + u * 0.48]], '#f0b030', 2);
        else k.mouth(u * 0.3, headY + u * 0.5, u * 0.4, p.mouth || 'smile');
      }
      if (p.beard) k.path(c => { c.moveTo(-u * 0.4, headY + u * 0.5); c.quadraticCurveTo(u * 0.3, headY + u * 1.5, u * 0.85, headY + u * 0.45); c.closePath(); }), k.fs(p.beard, 2);
    }
    if (p.hat) hat(k, p.hat, 0, headY - u * 0.78, u, p.hatCol);
    // front arm and weapon
    const ang = -0.45 + sw * 0.35 + (p.weaponAng || 0);
    x.save(); x.translate(u * 0.5, -legH - bodyH * 0.85 - b); x.rotate(-0.25 + sw * 0.35);
    k.rr(-u * 0.14, 0, u * 0.28, bodyH * 0.8, u * 0.14, G.shade(p.col, -0.08), 2.2);
    k.circ(0, bodyH * 0.82, u * 0.18, hc, 2);
    weapon(k, p.weapon, 0, bodyH * 0.82, u, ang + 0.25 - sw * 0.35);
    x.restore();
    if (p.strings) for (const dx of [-0.5, 0.4]) k.line([[dx * u, headY - u], [dx * u * 1.2, headY - u * 5]], 'rgba(240,240,255,.55)', 1.4);
    if (p.float) x.restore();
  };

  BODY.worm = (k, p, h, ph) => {
    const n = 5, segs = [];
    for (let i = 0; i < n; i++) { const t = i / (n - 1); segs.push([-h * 0.25 + t * h * 0.5, -Math.sin(t * Math.PI) * h * 0.55 - (t > 0.5 ? (t - 0.5) * h * 0.4 : 0) + Math.sin(ph * TAU + i) * h * 0.03]); }
    k.ell(-h * 0.3, 0, h * 0.28, h * 0.06, '#4a3020', 2);
    for (let i = 0; i < n; i++) { const [sx, sy] = segs[i]; k.circ(sx, sy, h * (0.17 - i * 0.012), i % 2 ? p.col : G.shade(p.col, 0.1), 2.6); }
    const [hx, hy] = segs[n - 1];
    k.circ(hx + h * 0.06, hy - h * 0.06, h * 0.19, G.shade(p.col, 0.08));
    k.mouth(hx + h * 0.15, hy - h * 0.02, h * 0.18, 'fang');
    k.eyes(hx + h * 0.08, hy - h * 0.14, h * 0.12, h * 0.03, { angry: true, glow: p.eyeGlow });
    if (p.lava) for (let i = 0; i < n - 1; i++) k.line([[segs[i][0] - 3, segs[i][1]], [segs[i][0] + 3, segs[i][1] + 5]], '#ffd24a', 2.2);
  };

  BODY.floater = (k, p, h, ph) => {
    const x = k.x, by = -h * 0.55 + Math.sin(ph * TAU) * h * 0.07;
    x.save(); x.translate(0, by);
    if (p.shape === 'jelly') {
      for (let i = -2; i <= 2; i++) k.line([[i * h * 0.09, h * 0.08], [i * h * 0.1 + Math.sin(ph * TAU + i) * h * 0.05, h * 0.38]], G.shade(p.col, 0.2), 3);
      k.path(c => { c.moveTo(-h * 0.3, h * 0.1); c.quadraticCurveTo(-h * 0.32, -h * 0.3, 0, -h * 0.32); c.quadraticCurveTo(h * 0.32, -h * 0.3, h * 0.3, h * 0.1); c.closePath(); }); k.fs(p.col);
      k.circ(0, -h * 0.05, h * 0.1, '#ffe07a', 1.6);
    } else if (p.shape === 'ghost') {
      k.path(c => { c.moveTo(-h * 0.3, h * 0.25); c.lineTo(-h * 0.3, -h * 0.05); c.quadraticCurveTo(-h * 0.3, -h * 0.38, 0, -h * 0.38); c.quadraticCurveTo(h * 0.3, -h * 0.38, h * 0.3, -h * 0.05); c.lineTo(h * 0.3, h * 0.25); for (let i = 0; i < 4; i++) c.lineTo(h * (0.3 - (i + 0.5) * 0.15), h * (i % 2 ? 0.25 : 0.14)); c.closePath(); }); k.fs(p.col);
      k.eyes(h * 0.05, -h * 0.12, h * 0.2, h * 0.05, { glow: p.eyeGlow || INK });
    } else if (p.shape === 'crystal') {
      x.rotate(Math.sin(ph * TAU) * 0.15);
      k.poly([[0, -h * 0.42], [h * 0.26, -h * 0.05], [0, h * 0.32], [-h * 0.26, -h * 0.05]], p.col);
      k.poly([[0, -h * 0.42], [h * 0.08, -h * 0.05], [0, h * 0.32], [-h * 0.1, -h * 0.05]], 'rgba(255,255,255,.35)', 1.5);
      k.eyes(0, -h * 0.05, h * 0.16, h * 0.035, {});
    } else if (p.shape === 'bell') {
      k.path(c => { c.moveTo(-h * 0.28, h * 0.2); c.quadraticCurveTo(-h * 0.25, -h * 0.3, 0, -h * 0.33); c.quadraticCurveTo(h * 0.25, -h * 0.3, h * 0.28, h * 0.2); c.closePath(); }); k.fs(p.col);
      k.circ(0, h * 0.24, h * 0.07, '#7a5a2a', 2);
      k.eyes(h * 0.02, -h * 0.05, h * 0.2, h * 0.045, { angry: true });
      k.line([[-h * 0.12, h * 0.08], [-h * 0.03, h * 0.12], [h * 0.06, h * 0.08], [h * 0.15, h * 0.12]], INK, 2);
    } else if (p.shape === 'spring') {
      for (let i = 0; i < 5; i++) k.ell(0, h * 0.3 - i * h * 0.07, h * 0.13, h * 0.03, '#c8ced8', 2);
      k.rr(-h * 0.2, -h * 0.35, h * 0.4, h * 0.32, 6, p.col, 2.6);
      k.eyes(h * 0.04, -h * 0.2, h * 0.16, h * 0.04, { angry: true });
      k.mouth(h * 0.04, -h * 0.08, h * 0.16, 'fang');
    } else {            // spore puff
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.circ(Math.cos(a) * h * 0.2, Math.sin(a) * h * 0.2, h * 0.12, G.shade(p.col, (i % 2) * 0.12), 2.2); }
      k.circ(0, 0, h * 0.22, p.col);
      k.eyes(h * 0.04, -h * 0.04, h * 0.16, h * 0.04, { sleepy: p.sleepy, angry: !p.sleepy });
    }
    x.restore();
  };

  BODY.bug = (k, p, h, ph) => {
    const sw = Math.sin(ph * TAU * 2) * 0.4, s = p.big ? 1 : 0.85;
    for (let i = 0; i < 3; i++) for (const d of [-1, 1]) k.line([[-h * 0.08 + i * h * 0.12, -h * 0.18], [-h * 0.12 + i * h * 0.14 + d * sw * h * 0.06, 0]], INK, 2.6);
    k.ell(-h * 0.24 * s, -h * 0.25, h * 0.2 * s, h * 0.15 * s, p.col);
    k.ell(0, -h * 0.25, h * 0.1, h * 0.09, G.shade(p.col, 0.1));
    k.circ(h * 0.2 * s, -h * 0.32, h * 0.15 * s, p.col);
    k.eyes(h * 0.26 * s, -h * 0.35, h * 0.1, h * 0.03, { angry: true });
    k.line([[h * 0.24, -h * 0.45], [h * 0.34, -h * 0.62]], INK, 2); k.line([[h * 0.16, -h * 0.46], [h * 0.14, -h * 0.63]], INK, 2);
    if (p.dynamite) { k.x.save(); k.x.translate(-h * 0.18, -h * 0.42); k.x.rotate(-0.4); k.rr(-h * 0.05, -h * 0.18, h * 0.1, h * 0.28, 3, '#d8303c', 2); k.line([[0, -h * 0.18], [h * 0.05, -h * 0.28]], '#3a2a2a', 1.6); k.circ(h * 0.06, -h * 0.3, h * 0.03 + Math.random() * h * 0.015, '#ffd24a', 0.1); k.x.restore(); }
    if (p.hat) hat(k, p.hat, h * 0.2 * s, -h * 0.45, h * 0.12, p.hatCol);
  };

  BODY.snake = (k, p, h, ph) => {
    const pts = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([-h * 0.4 + t * h * 0.6, -h * 0.06 - Math.sin(t * Math.PI * 2 + ph * TAU) * h * 0.04 - (t > 0.7 ? (t - 0.7) * h * 1.5 : 0)]); }
    k.x.beginPath(); pts.forEach(([a, b], i) => (i ? k.x.lineTo(a, b) : k.x.moveTo(a, b))); k.x.lineWidth = h * 0.16; k.x.strokeStyle = INK; k.x.lineCap = 'round'; k.x.stroke();
    k.x.lineWidth = h * 0.11; k.x.strokeStyle = p.col; k.x.stroke();
    const [hx, hy] = pts[8];
    k.ell(hx + h * 0.06, hy - h * 0.02, h * 0.14, h * 0.1, p.col);
    k.eyes(hx + h * 0.08, hy - h * 0.06, h * 0.1, h * 0.025, { angry: true });
    k.line([[hx + h * 0.2, hy], [hx + h * 0.3, hy + h * 0.02], [hx + h * 0.34, hy - h * 0.02]], '#d8303c', 2);
    for (let i = 0; i < 3; i++) k.ell(pts[0][0] - i * h * 0.05, pts[0][1] - h * 0.02 - i * h * 0.02, h * 0.04, h * 0.03, '#e8c060', 1.6);
  };

  BODY.golem = (k, p, h, ph) => {
    const sw = Math.sin(ph * TAU) * 0.2, b = Math.abs(Math.cos(ph * TAU)) * h * 0.015;
    for (const s of [-1, 1]) k.rr(s * h * 0.12 - h * 0.09, -h * 0.22, h * 0.18, h * 0.22, 5, G.shade(p.col, -0.2));
    k.x.save(); k.x.translate(-h * 0.28, -h * 0.62 - b); k.x.rotate(sw); k.rr(-h * 0.09, 0, h * 0.18, h * 0.4, 6, G.shade(p.col, -0.12)); k.x.restore();
    k.poly([[-h * 0.32, -h * 0.2 - b], [-h * 0.36, -h * 0.66 - b], [-h * 0.1, -h * 0.78 - b], [h * 0.3, -h * 0.7 - b], [h * 0.34, -h * 0.22 - b]], p.col);
    k.rr(-h * 0.13, -h * 0.98 - b, h * 0.3, h * 0.24, 6, G.shade(p.col, 0.06));
    k.eyes(h * 0.04, -h * 0.87 - b, h * 0.14, h * 0.035, { glow: p.eyeGlow || '#fff4a0' });
    if (p.cracks) { k.line([[-h * 0.2, -h * 0.6 - b], [-h * 0.05, -h * 0.48 - b], [h * 0.12, -h * 0.55 - b], [h * 0.2, -h * 0.38 - b]], p.cracks, 3); }
    if (p.gems) for (const [a, c] of [[-0.15, -0.45], [0.15, -0.62]]) k.poly([[a * h, c * h - b - 5], [a * h + 5, c * h - b], [a * h, c * h - b + 5], [a * h - 5, c * h - b]], p.gems, 1.6);
    k.x.save(); k.x.translate(h * 0.28, -h * 0.62 - b); k.x.rotate(-sw); k.rr(-h * 0.09, 0, h * 0.18, h * 0.42, 6, G.shade(p.col, 0.05)); if (p.shield) k.rr(-h * 0.02, h * 0.05, h * 0.24, h * 0.34, 5, '#b8c4d4', 2.4); k.x.restore();
  };

  BODY.flower = (k, p, h, ph) => {
    const sw = Math.sin(ph * TAU) * 0.08;
    k.ell(0, -h * 0.05, h * 0.38, h * 0.1, '#3a6a2a');
    for (const s of [-1, 1]) k.ell(s * h * 0.25, -h * 0.12, h * 0.2, h * 0.07, '#4a8a3a', 2.4, s * 0.4);
    k.x.save(); k.x.translate(0, -h * 0.15); k.x.rotate(sw);
    k.line([[0, 0], [h * 0.05, -h * 0.45]], '#3a6a2a', 8); k.line([[0, 0], [h * 0.05, -h * 0.45]], '#5a9a40', 4);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.ell(h * 0.05 + Math.cos(a) * h * 0.22, -h * 0.62 + Math.sin(a) * h * 0.22, h * 0.16, h * 0.1, p.col, 2.4, a); }
    k.circ(h * 0.05, -h * 0.62, h * 0.2, '#5a1e3a');
    k.mouth(h * 0.05, -h * 0.6, h * 0.28, 'fang');
    k.x.restore();
  };

  // big beasts for bosses and their kin: head type decides the animal
  BODY.beast = (k, p, h, ph) => {
    const x = k.x, sw = Math.sin(ph * TAU), b = Math.abs(Math.cos(ph * TAU)) * h * 0.015;
    const bw = h * 0.36, bh = h * 0.42, u = h * 0.25;
    // legs
    for (const s of [-1, 1]) { x.save(); x.translate(s * bw * 0.45, -h * 0.2); x.rotate(s * sw * 0.25); k.rr(-h * 0.08, 0, h * 0.16, h * 0.2, 6, G.shade(p.col, -0.2)); k.ell(h * 0.03, h * 0.2, h * 0.11, h * 0.05, p.foot || G.shade(p.col, -0.35), 2.4); x.restore(); }
    if (p.tails) for (let i = 0; i < p.tails; i++) { const a = -2.4 + i * 0.35 + sw * 0.1; k.ell(-bw * 0.8 + Math.cos(a) * h * 0.12, -h * 0.4 + Math.sin(a) * h * 0.2, h * 0.24, h * 0.09, p.tailCol || p.col, 2.4, a); }
    // back arm
    x.save(); x.translate(-bw * 0.7, -h * 0.55 - b); x.rotate(0.3 - sw * 0.3); k.rr(-h * 0.07, 0, h * 0.14, h * 0.28, 7, G.shade(p.col, -0.18)); x.restore();
    // body
    k.ell(0, -h * 0.38 - b, bw, bh * 0.62, p.col);
    if (p.belly) k.ell(bw * 0.15, -h * 0.34 - b, bw * 0.6, bh * 0.42, p.belly, 2);
    if (p.armor) { k.path(c => { c.roundRect(-bw * 0.8, -h * 0.62 - b, bw * 1.6, h * 0.3, 10); }); k.fs(p.armor); for (const yy of [0.5, 0.42]) k.line([[-bw * 0.75, -h * yy - b], [bw * 0.75, -h * yy - b]], '#e8c060', 2.4); }
    if (p.badge) { x.save(); x.translate(bw * 0.3, -h * 0.5 - b); k.poly([...Array(10)].map((_, i) => { const r = i % 2 ? h * 0.03 : h * 0.07, a = -Math.PI / 2 + i * Math.PI / 5; return [Math.cos(a) * r, Math.sin(a) * r]; }), '#ffd166', 2); x.restore(); }
    if (p.cape) k.path(c => { c.moveTo(-bw * 0.6, -h * 0.66 - b); c.quadraticCurveTo(-bw * 1.4, -h * 0.3, -bw * 1.1, -h * 0.05); c.lineTo(-bw * 0.4, -h * 0.2); c.closePath(); }), k.fs(p.cape);
    // head
    const hx = bw * 0.55, hy = -h * 0.72 - b;
    const head = p.head;
    if (p.mane) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.circ(hx + Math.cos(a) * u * 0.85, hy + Math.sin(a) * u * 0.85, u * 0.36, p.mane, 2.4); }
    if (head === 'fox') { k.poly([[hx - u * 0.7, hy - u * 0.4], [hx - u * 0.5, hy - u * 1.45], [hx - u * 0.05, hy - u * 0.65]], p.col); k.poly([[hx + u * 0.2, hy - u * 0.6], [hx + u * 0.55, hy - u * 1.45], [hx + u * 0.75, hy - u * 0.4]], p.col); }
    if (head === 'bear' || head === 'lion' || head === 'boar' || head === 'bull') for (const s of [-1, 1]) k.circ(hx + s * u * 0.62, hy - u * 0.72, u * 0.3, G.shade(p.col, -0.05));
    if (head === 'toad') k.ell(hx, hy + u * 0.1, u * 1.2, u * 0.85, p.col);
    else if (head === 'snake') { k.ell(hx, hy, u * 0.85, u * 0.75, p.col); }
    else k.circ(hx, hy, u, p.col);
    if (head === 'bull') for (const s of [-1, 1]) k.path(c => { c.moveTo(hx + s * u * 0.6, hy - u * 0.5); c.quadraticCurveTo(hx + s * u * 1.5, hy - u * 0.7, hx + s * u * 1.4, hy - u * 1.5); c.quadraticCurveTo(hx + s * u * 1.15, hy - u * 0.95, hx + s * u * 0.4, hy - u * 0.75); c.closePath(); }), k.fs('#f3e3b0', 2.4);
    // snout and face
    if (head === 'toad') { k.eyes(hx + u * 0.1, hy - u * 0.55, u * 1.0, u * 0.2, { angry: true }); k.line([[hx - u * 0.7, hy + u * 0.35], [hx + u * 0.4, hy + u * 0.5], [hx + u * 1.0, hy + u * 0.3]], INK, 3); }
    else if (head === 'snake') { k.eyes(hx + u * 0.2, hy - u * 0.15, u * 0.6, u * 0.13, { glow: '#ffe24a' }); k.line([[hx + u * 0.55, hy + u * 0.35], [hx + u * 0.85, hy + u * 0.45], [hx + u * 0.95, hy + u * 0.35]], '#d8303c', 2.4); }
    else {
      const sn = head === 'fox' ? [u * 0.55, u * 0.3] : head === 'boar' ? [u * 0.5, u * 0.38] : [u * 0.45, u * 0.35];
      k.ell(hx + u * 0.45, hy + u * 0.3, sn[0], sn[1], p.snout || G.shade(p.col, 0.25), 2.6);
      k.ell(hx + u * 0.7, hy + u * 0.18, u * 0.14, u * 0.1, INK, 0.1);
      if (head === 'boar') for (const s of [0, 1]) k.poly([[hx + u * (0.3 + s * 0.4), hy + u * 0.45], [hx + u * (0.38 + s * 0.4), hy + u * 0.05], [hx + u * (0.48 + s * 0.4), hy + u * 0.45]], '#fbf3d8', 2);
      k.eyes(hx + u * 0.05, hy - u * 0.25, u * 0.7, u * 0.15, { angry: p.angry !== false, sleepy: p.sleepy });
    }
    if (p.hat) hat(k, p.hat, hx - u * 0.05, hy - u * (head === 'toad' ? 0.95 : 0.88), u * 0.95, p.hatCol);
    // front arm and weapon
    x.save(); x.translate(bw * 0.55, -h * 0.55 - b); x.rotate(-0.5 + sw * 0.3);
    k.rr(-h * 0.07, 0, h * 0.14, h * 0.3, 7, G.shade(p.col, -0.05));
    weapon(k, p.weapon, 0, h * 0.3, h * 0.12, -0.2 - sw * 0.3);
    x.restore();
    if (p.strings) for (const dx of [-0.3, 0.6]) k.line([[hx + dx * u, hy - u], [hx + dx * u * 1.3, hy - u * 5]], 'rgba(240,240,255,.55)', 1.6);
  };

  // ------------------------------------------------------------------ the look of every monster of the design
  const LOOK = {
    'สไลม์ฟางง่วงงุน': ['slime', { col: '#e8d27a', hat: 'straw', sleepy: true, drip: true }, 0.55],
    'ฟักทองหาวนอน': ['pumpkin', { col: '#f08a2a', sleepy: true }, 0.75],
    'อีกาขโมยข้าวโพด': ['bird', { col: '#3a3450', eye: '#ffd24a' }, 0.6],
    'หุ่นไล่กาคาวบอย': ['doll', { col: '#c98a4a', headCol: '#e8cf9a', mask: 'sack', hat: 'cowboy', weapon: 'lid', legCol: '#5a6a8a', belt: '#5a3a22' }, 1.05],
    'ฮาร์เวน คนเก็บเกี่ยวยามดึก': ['doll', { col: '#4a5a3a', hat: 'straw', hatCol: '#c8a860', weapon: 'sickle', angry: true, belt: '#3a2a1a', eyeGlow: '#ffb84a', skin: '#c8a888' }, 1.15],
    'หมีนายอำเภอหลับใหล': ['beast', { head: 'bear', col: '#8a5a3a', belly: '#d8b48a', hat: 'cowboy', hatCol: '#5a3a24', badge: true, weapon: 'guns', sleepy: true }, 2.1],
    'ทากพิษตะกละ': ['slime', { col: '#8fcf5a', drip: true, angry: true, mouth: 'o' }, 0.55],
    'หนอนรากหิวโหย': ['worm', { col: '#8a6a4a' }, 0.85],
    'สปอร์ไผ่เน่า': ['floater', { shape: 'spore', col: '#a8c86a' }, 0.6],
    'ดอกแม่พิษกินคน': ['flower', { col: '#d04a8a' }, 1.35],
    'โซเง็น นักพรตสปอร์': ['doll', { col: '#6a5a8a', robe: true, hat: 'mushroom', weapon: 'staff', beard: '#e8e0d0' }, 1.15],
    'หมูป่ายักษ์ตะกละ': ['beast', { head: 'boar', col: '#6a4a3a', belly: '#a8806a', hat: 'band', armor: '#7a2a2a' }, 2.1],
    'มดดินปืน': ['bug', { col: '#8a3a2a', dynamite: true }, 0.55],
    'คนงานเหมืองผีทอง': ['doll', { col: '#7a6a4a', hat: 'hardhat', weapon: 'pick', eyeGlow: '#ffe07a', skin: '#c8d8d0', float: true }, 1.0],
    'งูหางกระดิ่งทอง': ['snake', { col: '#d4a72c' }, 0.7],
    'โกเลมทองคำ': ['golem', { col: '#d9a62e', gems: '#ff6a6a', shield: true }, 1.5],
    'นางพญามดทอง': ['bug', { col: '#c8902a', big: true, hat: 'crown' }, 1.3],
    'คางคกมือปืนทองคำ': ['beast', { head: 'toad', col: '#7a9a3a', belly: '#e8d090', hat: 'cowboy', hatCol: '#d4a72c', weapon: 'guns', badge: true }, 2.0],
    'แมงกะพรุนโคมแดง': ['floater', { shape: 'jelly', col: '#e8504a' }, 0.6],
    'กัปปะหนองหมอก': ['doll', { col: '#4a8a6a', headCol: '#6ab08a', hat: 'plate', beak: true, legCol: '#3a6a5a' }, 0.95],
    'ภูตหมอกเงา': ['floater', { shape: 'ghost', col: '#b8b0d8', eyeGlow: '#3a2a6a' }, 0.75],
    'เกอิชาหน้ากากจิ้งจอก': ['doll', { col: '#c83a4a', robe: true, mask: 'fox', weapon: 'umbrella', hatCol: '#2a2030', belt: '#e8c060' }, 1.1],
    'มาเอดะ ทวนแห่งบึงลึก': ['doll', { col: '#3a5a7a', armor: '#9ac0d8', hat: 'kabuto', hatCol: '#2a3a4a', weapon: 'spear', skin: '#a8c0c8', angry: true }, 1.2],
    'จิ้งจอกนักร้องในหมอก': ['beast', { head: 'fox', col: '#e88a3a', belly: '#fbeedc', tails: 5, tailCol: '#f6c08a', cape: '#c83a4a', weapon: 'umbrella', angry: false }, 2.0],
    'หุ่นสปริงระเบิด': ['floater', { shape: 'spring', col: '#d8404a' }, 0.6],
    'หุ่นอัศวินไร้หน้า': ['doll', { col: '#b08a5a', headCol: '#d8b88a', mask: 'blank', hat: 'helm', hatCol: '#8a96a8', weapon: 'katana', strings: true, armor: '#8a6a4a' }, 1.0],
    'หุ่นช่างซ่อม': ['doll', { col: '#7a8a9a', headCol: '#d8b88a', mask: 'blank', weapon: 'wrench', belt: '#5a3a22', strings: true }, 0.9],
    'บราเดอร์ควิลล์ ผู้คัดลอก': ['doll', { col: '#3a3050', robe: true, weapon: 'quill', hat: 'mitre', hatCol: '#5a4a7a', eyeGlow: '#c8a8ff' }, 1.15],
    'อัศวินงูเชิดหุ่น': ['beast', { head: 'snake', col: '#5a7a5a', armor: '#6a6a7a', hat: 'helm', hatCol: '#8a96a8', weapon: 'katana', strings: true, cape: '#3a2a4a' }, 2.0],
    'ก้อนแมกมาแตกตัว': ['slime', { col: '#d8502a', cracks: true, angry: true, eyeGlow: '#ffe24a' }, 0.55],
    'โอนิพ่นลาวา': ['doll', { col: '#c83a2a', headCol: '#e85a3a', hat: 'horns', weapon: 'club', angry: true, mouth: 'fang', legCol: '#7a2a1a' }, 1.0],
    'หนอนลาวา': ['worm', { col: '#a83a1a', lava: true, eyeGlow: '#ffe24a' }, 0.85],
    'โกเลมลาวาคลั่ง': ['golem', { col: '#4a3a3a', cracks: '#ff8a2a', eyeGlow: '#ffb84a' }, 1.5],
    'คาซึมะ แม่ทัพถ่านคุ': ['doll', { col: '#2a2a30', armor: '#ff7a3a', hat: 'kabuto', hatCol: '#1a1a20', weapon: 'katana', angry: true, eyeGlow: '#ff8a3a', skin: '#8a7a70' }, 1.25],
    'กระทิงซามูไรคลั่งลาวา': ['beast', { head: 'bull', col: '#5a2a24', belly: '#8a4a3a', armor: '#2a2a30', weapon: 'katana', hat: 'kabuto', hatCol: '#1a1a20' }, 2.15],
    'ระฆังจิ๋วระเบิด': ['floater', { shape: 'bell', col: '#e8c060' }, 0.55],
    'อัศวินระฆังกลวง': ['doll', { col: '#8a96a8', hollow: true, hat: 'helm', hatCol: '#9aa6b8', weapon: 'bell', armor: '#5a6678', legCol: '#5a6678' }, 1.05],
    'ผลึกดาวมีชีวิต': ['floater', { shape: 'crystal', col: '#8ad8ff' }, 0.65],
    'ผู้เฝ้าพื้นแก้ว': ['golem', { col: '#a8d8f0', gems: '#ffffff', eyeGlow: '#fff', shield: true }, 1.45],
    'คาร์ดินัลเซเวริน ผู้ตัดสินแก้ว': ['doll', { col: '#b8303c', robe: true, hat: 'mitre', weapon: 'staff', belt: '#e8c060' }, 1.2],
    'ราชสีห์อัศวินดาวตก': ['beast', { head: 'lion', col: '#e8b04a', mane: '#b86a2a', armor: '#d8dce8', weapon: 'katana', cape: '#3a4aa8', hat: 'crown' }, 2.2],
  };
  // boss helpers and summons that are not in the monster list
  LOOK['ร่างเงาหมาป่า'] = ['doll', { col: '#2a2040', headCol: '#4a3a6a', hat: 'horns', hatCol: '#3a2a5a', weapon: 'katana', eyeGlow: '#c070ff', angry: true }, 1.05];   // normally drawn with the hero's own rig
  LOOK['ลูกหมูป่า'] = ['beast', { head: 'boar', col: '#8a6a4a', belly: '#c8a080' }, 0.8];
  LOOK['หมีรองนายอำเภอ'] = ['beast', { head: 'bear', col: '#a87a4a', belly: '#e0c098', hat: 'cowboy', hatCol: '#7a5a3a', badge: true }, 1.0];
  LOOK['ทหารวิหาร'] = ['doll', { col: '#d8dce8', hat: 'helm', weapon: 'spear', armor: '#8a96a8' }, 1.0];
  G.LOOK = LOOK;
  G.lookOf = name => LOOK[name] || ['slime', { col: '#9a8ab8' }, 0.6];

  // ------------------------------------------------------------------ cached frames
  const FRAMES = 8, CACHE = new Map();
  // returns { c: canvas, ox, oy } for the monster at a frame; px = height in screen px; white = flash silhouette
  G.monSprite = (name, px, frame, white) => {
    const key = name + '|' + Math.round(px) + '|' + frame + '|' + (white ? 1 : 0);
    let s = CACHE.get(key);
    if (s) return s;
    if (white) {
      const base = G.monSprite(name, px, frame, false);
      const c = document.createElement('canvas'); c.width = base.c.width; c.height = base.c.height;
      const x = c.getContext('2d'); x.drawImage(base.c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      s = { c, ox: base.ox, oy: base.oy }; CACHE.set(key, s); return s;
    }
    const [type, p, rel] = G.lookOf(name);
    const h = px;
    const W = Math.ceil(h * 2.4), H = Math.ceil(h * (type === 'doll' && p.strings ? 2.6 : 1.9));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.lineJoin = 'round'; x.lineCap = 'round';
    const ox = W / 2, oy = H - Math.ceil(h * 0.12);
    x.translate(ox, oy);
    const lw = Math.max(1.2, h / 40);
    const k = K(x);
    // scale outline widths with size
    const fs0 = k.fs; k.fs = (f, w) => fs0(f, (w || 3) * lw / 2.2);
    const ln0 = k.line; k.line = (pts, col, w) => ln0(pts, col, (w || 3) * lw / 2.2);
    try { (BODY[type] || BODY.slime)(k, p, h, frame / FRAMES); } catch (e) { console.warn('art', name, e); }
    s = { c, ox, oy };
    if (CACHE.size > 3000) CACHE.clear();
    CACHE.set(key, s);
    return s;
  };
  G.MON_FRAMES = FRAMES;
  G.lookHeight = name => G.lookOf(name)[2];
})();
