// 62_gemboard.js — the skill tab: a lacquered sword guard (tsuba) with five petals and a gold sheriff star. The main
// gem sits in the middle, the other five on the petals, each linked by inlaid gold to its three rune sockets.
// A star arm glows as strongly as that gem's share of the damage. Pickers show how much each choice changes the build.
'use strict';
(function () {
  const el = G.el, UI = G.UI, TAU = Math.PI * 2, mix = G.mix, rgba = G.rgba;
  const S = UI.gb = { slot: 0, mode: 'info', rune: 0, cat: 'all', q: '', pick: null };
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------------ geometry, in units of the plate radius
  const A = i => -Math.PI / 2 + (i - 1) * TAU / 5;                            // petals 1..5, clockwise from the top
  const GEM_R = 0.158, MAIN_R = 0.196, RUNE_R = 0.07;
  const slotPos = i => (i === 0 ? [0, 0] : [Math.cos(A(i)) * 0.6, Math.sin(A(i)) * 0.6]);
  function runePos(i, k) {
    const [x, y] = slotPos(i);
    if (i === 0) { const a = [Math.PI / 2, -Math.PI / 2 + TAU / 10, -Math.PI / 2 - TAU / 10][k]; return [Math.cos(a) * 0.335, Math.sin(a) * 0.335]; }
    const a = A(i) + [0, -0.98, 0.98][k]; return [x + Math.cos(a) * 0.278, y + Math.sin(a) * 0.278];
  }
  function plum(c, R) {                                                       // the five-petal outline
    const d = 0.55 * R, q = 0.45 * R, half = Math.PI / 5, h = Math.sqrt(q * q - (d * Math.sin(half)) ** 2), rx = d * Math.cos(half) + h;
    const b = Math.atan2(rx * Math.sin(half), rx * Math.cos(half) - d);
    c.beginPath(); for (let i = 1; i <= 5; i++) c.arc(Math.cos(A(i)) * d, Math.sin(A(i)) * d, q, A(i) - b, A(i) + b); c.closePath();
  }
  const GOLD = (c, r) => { const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fff0b4'); g.addColorStop(0.28, '#e9b64a'); g.addColorStop(0.55, '#8a5518'); g.addColorStop(0.78, '#d9a03a'); g.addColorStop(1, '#ffe59a'); return g; };

  function drawPlate(c, R, pl) {
    const sin = G.SIN[pl.sin].col, lac = mix(sin, '#1b0716', 0.56), lacD = mix(sin, '#12040f', 0.8);
    // shadow, gold rim, lacquer
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = R * 0.12; c.shadowOffsetY = R * 0.05; plum(c, R); c.fillStyle = '#2a1408'; c.fill(); c.restore();
    plum(c, R); c.fillStyle = GOLD(c, R); c.fill();
    plum(c, R * 0.965); c.fillStyle = '#3a1c0a'; c.fill();
    plum(c, R * 0.95); const g = c.createRadialGradient(-R * 0.3, -R * 0.42, R * 0.05, 0, 0, R * 1.02);
    g.addColorStop(0, mix(sin, '#3a1020', 0.22)); g.addColorStop(0.5, lac); g.addColorStop(1, lacD); c.fillStyle = g; c.fill();
    c.save(); plum(c, R * 0.95); c.clip();
    // gold-dust waves, stronger toward the rim
    c.lineWidth = Math.max(0.6, R * 0.0036); const u = R * 0.115;
    for (let y = -9, row = 0; y <= 9; y++, row++) for (let x = -9; x <= 9; x++) {
      const X = (x + (row % 2 ? 0.5 : 0)) * u * 2, Y = y * u, d = Math.hypot(X, Y) / R; if (d > 1.1) continue;
      c.strokeStyle = rgba('#ffd98a', 0.03 + 0.16 * Math.max(0, d - 0.25));
      for (const q of [0.96, 0.66, 0.36]) { c.beginPath(); c.arc(X, Y, u * q, Math.PI, TAU); c.stroke(); }
    }
    // polish
    const p = c.createLinearGradient(-R, -R, R * 0.5, R * 0.6); p.addColorStop(0, 'rgba(255,255,255,.2)'); p.addColorStop(0.42, 'rgba(255,255,255,.05)'); p.addColorStop(0.43, 'rgba(255,255,255,0)'); c.fillStyle = p; c.fillRect(-R, -R, R * 2, R * 2);
    c.restore();
    plum(c, R * 0.925); c.strokeStyle = rgba('#ffd27a', 0.5); c.lineWidth = R * 0.006; c.stroke();
    // boar's-eye openings between the petals, as on old sword guards
    for (let i = 1; i <= 5; i++) {
      const a = A(i) + TAU / 10; c.save(); c.translate(Math.cos(a) * R * 0.622, Math.sin(a) * R * 0.622); c.rotate(a + Math.PI / 2); c.scale(R * 0.005, R * 0.005);
      const h = new Path2D('M0 10.6C-10 3.6 -12.4 -2 -10 -6.8C-7.8 -11 -2.2 -10.4 0 -5.6C2.2 -10.4 7.8 -11 10 -6.8C12.4 -2 10 3.6 0 10.6Z');
      c.fillStyle = '#12070f'; c.fill(h); c.lineWidth = 2.6; c.strokeStyle = GOLD(c, 11); c.stroke(h); c.restore();
    }
    // the star: ten facets, lit from the top left
    const tip = 0.56 * R, inn = 0.25 * R;
    for (let i = 1; i <= 5; i++) for (const s of [-1, 1]) {
      const a = A(i), b = a + s * TAU / 10, m = a + s * 0.2, lit = Math.cos(m) * -0.5 + Math.sin(m) * -0.7 + s * -Math.sin(a) * 0.5 + s * 0.35 * Math.cos(a);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * tip, Math.sin(a) * tip); c.lineTo(Math.cos(b) * inn, Math.sin(b) * inn); c.closePath();
      const t = G.clamp(0.5 + lit * 0.62, 0, 1); c.fillStyle = t > 0.5 ? mix('#d99b30', '#ffeeb0', (t - 0.5) * 2) : mix('#6e3d10', '#d99b30', t * 2); c.fill(); c.strokeStyle = 'rgba(60,26,6,.55)'; c.lineWidth = R * 0.005; c.stroke();
    }
  }
  function socket(c, r, on) {
    c.beginPath(); c.arc(0, 0, r * 1.3, 0, TAU); c.fillStyle = 'rgba(20,6,10,.5)'; c.fill();
    c.beginPath(); c.arc(0, 0, r * 1.24, 0, TAU); c.fillStyle = GOLD(c, r * 1.24); c.fill(); c.strokeStyle = '#3a1c0a'; c.lineWidth = r * 0.04; c.stroke();
    const g = c.createRadialGradient(r * 0.2, r * 0.3, r * 0.1, 0, 0, r * 1.1); g.addColorStop(0, on ? '#4a2c4e' : '#3a2440'); g.addColorStop(1, '#0e0612');
    c.beginPath(); c.arc(0, 0, r * 1.08, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = r * 0.07; c.stroke();
  }
  const prongs = (c, r, n) => { for (let i = 0; i < n; i++) { const a = i * TAU / n + Math.PI / n; c.save(); c.rotate(a); c.translate(r * 1.07, 0); c.beginPath(); c.ellipse(0, 0, r * 0.17, r * 0.105, 0, 0, TAU); c.fillStyle = '#ffdf8e'; c.fill(); c.strokeStyle = '#5a2f0c'; c.lineWidth = r * 0.04; c.stroke(); c.restore(); } };
  function capLabel(c, txt, x, y, px, col) { c.font = '600 ' + px + 'px Sarabun, "Noto Sans Thai", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(24,6,14,.88)'; c.lineWidth = px * 0.36; c.strokeText(txt, x, y); c.fillStyle = col || '#fff0d2'; c.fillText(txt, x, y); }

  const lockText = i => (i >= 5 ? ['ดัน 5', 'Lv 71'] : ['ดัน 3', 'Lv 43']);
  G.lockWhy = i => 'เปิดเมื่อปราบบอสดัน ' + (i >= 5 ? 5 : 3) + ' และเลเวล ' + (i >= 5 ? 71 : 43);
  G.runeLockWhy = k => (k === 1 ? 'เปิดเมื่อปราบบอสดัน 1 และเลเวล 15' : 'เปิดเมื่อปราบบอสดัน 4 และเลเวล 57');

  function drawBoard(cv, css, pl) {
    const dpr = Math.min(3, window.devicePixelRatio || 1), px = Math.round(css * dpr); if (cv.width !== px) { cv.width = cv.height = px; }
    const c = cv.getContext('2d'), R = css * 0.488, un = G.unlocks(pl), st = G.stats; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, css, css); c.translate(css / 2, css / 2 + css * 0.022);
    drawPlate(c, R, pl);
    // links first, so gems and runes sit on top of them
    const line = (x0, y0, x1, y1, col, w) => { c.lineCap = 'round'; for (const [q, s] of [[w * 3.1, '#2a0f0c'], [w * 2.3, '#d9a544'], [w * 1.35, '#1a0a12']]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = s; c.lineWidth = q; c.stroke(); }
      if (col) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = col; c.lineWidth = w * 1.1; c.stroke(); c.strokeStyle = mix(col, '#ffffff', 0.6); c.lineWidth = w * 0.4; c.stroke(); } };
    for (let i = 0; i < 6; i++) {
      const g = i < un.slots && pl.gems[i] ? G.GEM.get(pl.gems[i]) : null, [sx, sy] = slotPos(i);
      if (g && i > 0) {                                                        // the arm shines with the gem's share of the damage
        const f = Math.min(1, (st.frac[g.name] || 0) * 2.2), a = A(i), t = 0.56 * R, n = 0.25 * R; if (f > 0.01) {
          const gr = c.createLinearGradient(0, 0, Math.cos(a) * t, Math.sin(a) * t); gr.addColorStop(0, rgba(G.gemCol(g), 0)); gr.addColorStop(1, rgba(G.gemCol(g), 0.25 + 0.65 * f));
          c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - TAU / 10) * n, Math.sin(a - TAU / 10) * n); c.lineTo(Math.cos(a) * t, Math.sin(a) * t); c.lineTo(Math.cos(a + TAU / 10) * n, Math.sin(a + TAU / 10) * n); c.closePath(); c.fillStyle = gr; c.fill(); }
      }
      for (let k = 0; k < 3; k++) { const [rx, ry] = runePos(i, k), rn = g && k < un.sockets && (pl.runes[g.name] || [])[k], ru = rn && G.RUNE.get(rn); line(sx * R, sy * R, rx * R, ry * R, ru ? G.runeCol(ru) : null, R * 0.0145); }
    }
    for (let i = 0; i < 6; i++) {
      const open = i < un.slots, g = open && pl.gems[i] ? G.GEM.get(pl.gems[i]) : null, [sx, sy] = slotPos(i), r = (i ? GEM_R : MAIN_R) * R;
      c.save(); c.translate(sx * R, sy * R); socket(c, r, open);
      if (g) {
        const col = G.gemCol(g), gl = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.06); gl.addColorStop(0, rgba(col, 0.75)); gl.addColorStop(1, rgba(col, 0.05)); c.beginPath(); c.arc(0, 0, r * 1.04, 0, TAU); c.fillStyle = gl; c.fill();
        const im = G.gemCanvas(g, r * 2.3 * dpr); c.drawImage(im, -r * 1.15, -r * 1.15, r * 2.3, r * 2.3);
        if (!G.fits(pl, g.name)) { c.beginPath(); c.arc(0, 0, r * 1.04, 0, TAU); c.fillStyle = 'rgba(20,8,16,.66)'; c.fill(); capLabel(c, 'ใช้ไม่ได้', 0, 0, Math.max(10, r * 0.36), '#ffb0a0'); }
      } else if (open) G.icon(c, 'plus', 0, 0, r * 1.1, 'rgba(255,230,180,.6)');
      else {
        const m = c.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.1); m.addColorStop(0, '#8b7f93'); m.addColorStop(0.5, '#4d4356'); m.addColorStop(1, '#241c2c'); c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); c.fillStyle = m; c.fill();
        G.icon(c, 'lock', 0, -r * 0.24, r * 0.86, '#1a1220'); G.icon(c, 'lock', 0, -r * 0.29, r * 0.86, '#d8c9a4');
        capLabel(c, lockText(i)[0], 0, r * 0.52, Math.max(10, r * 0.36));
      }
      if (open) prongs(c, r, i ? 5 : 6);
      c.restore();
      for (let k = 0; k < 3; k++) {
        const [rx, ry] = runePos(i, k), q = RUNE_R * R, ok = open && k < un.sockets, rn = g && ok && (pl.runes[g.name] || [])[k], ru = rn && G.RUNE.get(rn);
        c.save(); c.translate(rx * R, ry * R); c.globalAlpha = open ? 1 : 0.55; socket(c, q * 0.92, ok);
        if (ru) c.drawImage(G.runeCanvas(ru, q * 2.3 * dpr), -q * 1.15, -q * 1.15, q * 2.3, q * 2.3);
        else if (!ok) { c.beginPath(); c.arc(0, 0, q * 0.9, 0, TAU); c.fillStyle = '#4d4356'; c.fill(); G.icon(c, 'lock', 0, -q * 0.05, q * 1.0, '#cdbf9e'); }
        else if (g) G.icon(c, 'plus', 0, 0, q * 1.0, 'rgba(255,230,180,.6)');
        c.restore();
      }
    }
  }

  // gem names, on the side away from the runes (a small board leaves them to the detail panel)
  function drawNames(c, R, pl, un) {
    if (R < 158) return; const fs = Math.max(11, Math.min(15, R * 0.066));
    for (let i = 0; i < 6; i++) { const nm = i < un.slots && pl.gems[i]; if (!nm) continue; if (i === 0) { capLabel(c, nm, 0, R * 0.208, fs * 1.08); continue; } const [sx, sy] = slotPos(i), down = i === 1 || i === 2 || i === 5; capLabel(c, nm, sx * R, sy * R + (down ? 1 : -1) * R * 0.236, fs); }
  }

  // moving light: a ring around the chosen gem and sparks running along its links
  let raf = 0;
  function animate(cv, css, pl) {
    cancelAnimationFrame(raf); const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = cv.height = Math.round(css * dpr); const c = cv.getContext('2d'), R = css * 0.488; let prev = 0;
    const frame = now => {
      if (!cv.isConnected || UI.cur !== 'town') return; if (!calm()) raf = requestAnimationFrame(frame); if (now - prev < 32) return; prev = now; const t = now / 1000;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, css, css); c.translate(css / 2, css / 2 + css * 0.022);
      const i = S.slot, un = G.unlocks(pl), g = i < un.slots && pl.gems[i] ? G.GEM.get(pl.gems[i]) : null, [sx, sy] = slotPos(i), r = (i ? GEM_R : MAIN_R) * R, col = g ? G.gemCol(g) : '#ffe2a8';
      c.save(); c.translate(sx * R, sy * R); c.strokeStyle = '#fff6da'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, r * 1.36, 0, TAU); c.stroke();
      c.rotate(t * 0.8); c.strokeStyle = mix(col, '#ffffff', 0.35); c.lineWidth = 4; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(0, 0, r * 1.46, k * TAU / 3, k * TAU / 3 + 0.9); c.stroke(); } c.restore();
      if (g) for (let k = 0; k < 3; k++) { const rn = k < un.sockets && (pl.runes[g.name] || [])[k], ru = rn && G.RUNE.get(rn); if (!ru) continue; const [rx, ry] = runePos(i, k);
        for (let m = 0; m < 2; m++) { const q = (t * 0.7 + m * 0.5 + k * 0.17) % 1, f = 1 - q, d0 = r * 1.1 / R, L = Math.hypot(rx - sx, ry - sy), a = d0 + (L - d0) * f, x = sx + (rx - sx) / L * a, y = sy + (ry - sy) / L * a; c.beginPath(); c.arc(x * R, y * R, 3.2, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); c.beginPath(); c.arc(x * R, y * R, 6, 0, TAU); c.fillStyle = rgba(G.runeCol(ru), 0.45); c.fill(); } }
      drawNames(c, R, pl, un);
      if (S.flash) { const k = (now - S.flash.t) / 520; if (k < 1) { const [fx, fy] = S.flash.k == null ? slotPos(S.flash.i) : runePos(S.flash.i, S.flash.k), q = (S.flash.k == null ? GEM_R : RUNE_R) * R; c.beginPath(); c.arc(fx * R, fy * R, q * (1 + k * 2.6), 0, TAU); c.strokeStyle = 'rgba(255,248,220,' + (1 - k).toFixed(2) + ')'; c.lineWidth = 7 * (1 - k) + 1; c.stroke(); } else S.flash = null; }
    };
    raf = requestAnimationFrame(frame);
  }

  // ------------------------------------------------------------------ what a change does to the damage
  const withGem = (pl, i, name, runes) => { const q = Object.assign({}, pl, { gems: pl.gems.slice(), runes: Object.assign({}, pl.runes) }); while (q.gems.length < 6) q.gems.push(null); q.gems[i] = name; if (name) q.runes[name] = runes || []; return q; };
  const ratio = (a, b) => (b > 0 ? a / b - 1 : a > 0 ? 1 : 0);
  G.deltaChip = (v, label) => { const p = v * 100, t = Math.abs(p) < 0.05 ? '0%' : (p > 0 ? '+' : '−') + (Math.abs(p) >= 10 ? Math.abs(p).toFixed(0) : Math.abs(p).toFixed(1)) + '%'; return el('span', { class: 'delta ' + (p >= 0.05 ? 'up' : p <= -0.05 ? 'dn' : '') }, el('i', {}, label), t); };
  // run many small jobs without freezing the screen
  G.inSlices = (jobs, each, done, alive) => { let i = 0; const step = () => { if (!alive()) return; const t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 9) each(jobs[i], i++); if (i < jobs.length) setTimeout(step, 0); else done(); }; step(); };

  // ------------------------------------------------------------------ the page
  const CATS = [['all', 'ทั้งหมด', null], ['ninja', 'นินจา', g => !!g.school], ['main', 'สกิลหลัก', ['spam', 'channel']], ['burst', 'ระเบิดและพื้นที่', ['burst', 'dot', 'trap']], ['aura', 'บัฟและคำสาป', ['aura', 'buff', 'curse']], ['def', 'ป้องกันและฮีล', ['shield', 'heal']], ['etc', 'มินเนียนและอื่น ๆ', ['summon', 'move', 'util', 'control']]];
  let root = null, board, spark, hits, side, top;

  UI.tabSkills = (body, pl) => {
    while (pl.gems.length < 6) pl.gems.push(null);
    root = el('div', { class: 'gb' }); board = el('canvas', { class: 'gb-plate' }); spark = el('canvas', { class: 'gb-spark' }); hits = el('div', { class: 'gb-hits' }); side = el('div', { class: 'gb-side' }); top = el('div', { class: 'gb-top' });
    const stage = el('div', { class: 'gb-board' }, board, spark, hits);
    root.append(el('div', { class: 'gb-left' }, top, stage), side); body.append(root);
    if (S.mode !== 'info') S.mode = 'info';
    render(pl);
    paint(pl); if (UI._gbRO) UI._gbRO.disconnect(); let w0 = stage.clientWidth;
    UI._gbRO = new ResizeObserver(() => { const w = stage.clientWidth; if (w && Math.abs(w - w0) > 1) { w0 = w; paint(pl); } }); UI._gbRO.observe(stage);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (board.isConnected) paint(pl); });
  };
  function paint(pl) { const css = board.parentNode.clientWidth; if (!css) return; drawBoard(board, css, pl); animate(spark, css, pl); placeHits(css, pl); }
  function changed(pl, flash) { pl.autoBuild = false; G.stats = G.statsOf(pl); G.save(); S.cache = null; if (flash) S.flash = Object.assign({ t: performance.now() }, flash); render(pl); paint(pl); }

  function placeHits(css, pl) {
    const R = css * 0.488, un = G.unlocks(pl), cx = css / 2, cy = css / 2 + css * 0.022; hits.innerHTML = '';
    const add = (x, y, d, label, fn, cls) => { const b = el('button', { class: 'gb-hit ' + (cls || ''), 'aria-label': label, title: label, onclick: fn, style: `left:${cx + x * R - d / 2}px;top:${cy + y * R - d / 2}px;width:${d}px;height:${d}px` }); hits.append(b); };
    for (let i = 0; i < 6; i++) {
      const [x, y] = slotPos(i), nm = i < un.slots ? pl.gems[i] : null;
      add(x, y, Math.max(44, (i ? GEM_R : MAIN_R) * R * 2.5), (i ? 'ช่อง ' + (i + 1) : 'สกิลหลัก') + ': ' + (nm || (i < un.slots ? 'ว่าง' : G.lockWhy(i))), () => { S.slot = i; S.mode = 'info'; if (i < un.slots && !pl.gems[i]) S.mode = 'gems'; S.pick = null; render(pl); G.sfx('item'); });
      if (nm) for (let k = 0; k < 3; k++) { const [rx, ry] = runePos(i, k), rn = (pl.runes[nm] || [])[k]; add(rx, ry, Math.max(30, RUNE_R * R * 2.5), 'รูนช่อง ' + (k + 1) + ': ' + (k < un.sockets ? rn || 'ว่าง' : G.runeLockWhy(k)), () => { S.slot = i; S.rune = k; if (k < un.sockets) { S.mode = 'runes'; S.q = ''; } else { S.mode = 'info'; UI.toast(G.runeLockWhy(k)); } render(pl); }, 'r'); }
    }
  }

  function render(pl) {
    const st = G.stats;
    top.innerHTML = '';
    top.append(el('div', { class: 'gb-dps' }, el('b', {}, G.fmt(st.dps)), el('span', { 'data-s': 'เดี่ยว' }, 'ดาเมจต่อวิ เป้าเดียว')), el('div', { class: 'gb-dps' }, el('b', {}, G.fmt(st.dpsPack)), el('span', { 'data-s': 'ฝูง' }, 'รวมทั้งฝูง')),
      el('div', { class: 'gb-sets' },
        el('button', { class: 'ninja' + (G.kitOf(pl) ? ' on' : ''), onclick: () => { S.mode = 'kits'; render(pl); } }, G.iconEl('shuriken', 'currentColor'), G.kitOf(pl) ? G.kitOf(pl).name : 'ชุดนินจา'),
        el('button', { class: 'gold', onclick: () => { keep(pl); const had = G.kitOf(pl); pl.kit = null; pl.autoBuild = true; if (had) G.autoBuild(pl); else G.applyLoadout(pl); rebuilt(pl); UI.toast('ใส่ชุดแนะนำของบาป' + pl.sin + 'แล้ว'); } }, 'ใส่ชุดแนะนำ')));
    const idle = idleNote(pl); if (idle) top.append(idle);
    root.classList.toggle('picking', S.mode !== 'info'); side.innerHTML = ''; side.scrollTop = 0;
    (S.mode === 'gems' ? pickGem : S.mode === 'runes' ? pickRune : S.mode === 'kits' ? pickKit : info)(pl);
    // on a phone the picker covers the lower half: bring the chosen gem into the part still in view
    const town = document.getElementById('town');
    if (S.mode !== 'info' && getComputedStyle(side).position === 'fixed') { const b = board.getBoundingClientRect(), [, y] = slotPos(S.slot), at = b.top + town.scrollTop + b.height * (0.5 + y * 0.488); town.scrollTo({ top: Math.max(0, at - Math.min(innerHeight * 0.17, 130)), behavior: calm() ? 'auto' : 'smooth' }); }
  }

  // gems in open slots that the weapon in hand cannot use: they rest, and a resting main skill hits for nothing
  const armsText = groups => groups.map(([group, types]) => { const all = G.D.weapons.find(g => g.group === group).types; return types.length === all.length ? group : types.join(' '); }).join(', ');
  const swapText = w => (w.it ? w.it.name + ' (' + w.it.type + ' Lv ' + w.it.lv + ') ในกระเป๋า' : w.gift + ' Lv ' + G.pl.level + ' ที่แถมให้');
  function idleNote(pl) {
    const un = G.unlocks(pl), names = pl.gems.slice(0, un.slots).filter(Boolean), off = names.filter(n => !G.fits(pl, n)); if (!off.length) return null;
    const arm = G.weaponOf(pl), main = pl.gems[0] && off.includes(pl.gems[0]), w = main ? G.weaponFor(pl, [pl.gems[0]]) : null, rest = off.filter(n => n !== pl.gems[0]);
    return el('div', { role: 'alert', style: 'flex-basis:100%;display:flex;gap:6px 12px;align-items:center;flex-wrap:wrap;padding:8px 12px;border:2px solid ' + (main ? '#ff8a7a' : '#c9a36a') + ';border-radius:10px;background:rgba(60,14,20,.72);color:#ffe6da;font-size:15px' },
      el('span', { style: 'flex:1 1 260px' }, main ? 'สกิลหลัก ' + pl.gems[0] + ' ใช้กับ' + arm + 'ไม่ได้ ตอนนี้ตีไม่เข้า ต้องถืออาวุธ: ' + armsText(G.weaponsFor([pl.gems[0]])) : '', main && rest.length ? el('br') : null, rest.length ? 'พักอยู่เพราะใช้กับ' + arm + 'ไม่ได้: ' + rest.join(', ') : ''),
      w && w.it ? el('button', { class: 'gold', onclick: () => { G.sys.equip(pl.inv, w.it.id); if (pl.autoBuild !== false) G.autoBuild(pl); G.refreshHero(); G.sfx('equip'); rebuilt(pl); UI.toast('ถือ' + w.it.name + 'แล้ว'); } }, 'ถือ' + w.it.name) : null,
      main ? el('button', { onclick: () => { S.slot = 0; S.mode = 'gems'; S.pick = null; S.q = ''; render(pl); } }, 'เปลี่ยนสกิลหลัก') : null);
  }
  const meta = g => [g.role_th, g.element !== '-' ? 'ธาตุ' + g.element : null, g.shape_th, g.cooldown_s ? 'คูลดาวน์ ' + g.cooldown_s + ' วิ' : null, G.costText(g, G.pl && G.pl.level)].filter(Boolean).join(', ').replace('ธาตุกายภาพ', 'กายภาพ');
  // the elements a skill leaves and the reactions they can set off; a pair the build already has is lit
  const rxRow = (g, names) => { if (!g.rx || !g.rx.length) return null; const have = new Set(G.reactionsOf(names).map(r => r.key)), list = G.NINJA.reactions.filter(r => r.pair.some(x => g.rx.includes(x)));
    return el('div', { class: 'rxs', html: list.map(r => '<span class="' + (have.has(r.key) ? 'on' : '') + '">' + UI.rxPair(r) + '<b>' + r.name + '</b></span>').join('') }); };
  const ninjaTags = g => { const T = []; if (g.school) T.push('นินจา ' + g.school); if (g.status) T.push(g.status); if (g.ult) T.push('ท่าไม้ตาย'); return T.length ? el('div', { class: 'tags' }, T.map(t => el('span', {}, t))) : null; };
  function info(pl) {
    const i = S.slot, un = G.unlocks(pl), open = i < un.slots, g = open && pl.gems[i] ? G.GEM.get(pl.gems[i]) : null, st = G.stats;
    if (!g) {
      side.append(el('div', { class: 'gb-card' }, el('h3', {}, open ? 'ช่อง ' + (i + 1) + ' ยังว่าง' : 'ช่อง ' + (i + 1) + ' ยังปิดอยู่'), el('p', { class: 'dim' }, open ? 'เลือกเจมมาใส่ ช่องที่มีคูลดาวน์จะใช้เองตอนมีศัตรูในระยะ' : G.lockWhy(i)), open ? el('button', { class: 'gold', onclick: () => { S.mode = 'gems'; S.pick = null; render(pl); } }, 'เลือกเจม') : null));
    } else {
      const col = G.gemCol(g), f = st.frac[g.name] || 0, rs = pl.runes[g.name] || [];
      const share = f > 0.004 ? el('div', { class: 'gb-share' }, el('span', {}, 'ทำดาเมจ ' + Math.round(f * 100) + '% ของบิ้ว'), el('u', {}, el('i', { style: `width:${Math.min(100, f * 100).toFixed(1)}%;background:${col}` }))) : el('p', { class: 'gb-note' }, G.fits(pl, g.name) ? 'เสริมให้สกิลอื่น ผลรวมอยู่ในตัวเลขดาเมจด้านบนแล้ว' : 'ใช้กับ' + G.weaponOf(pl) + 'ไม่ได้ ตอนนี้ยังไม่มีผล');
      const list = el('div', { class: 'gb-runes' });
      for (let k = 0; k < 3; k++) {
        const ok = k < un.sockets, ru = ok && rs[k] ? G.RUNE.get(rs[k]) : null, ti = G.tierAt(pl.level);
        list.append(el('button', { class: 'gb-rune' + (ok ? '' : ' shut'), disabled: ok ? null : 'disabled', onclick: () => { S.rune = k; S.mode = 'runes'; S.q = ''; render(pl); } },
          ru ? G.runeEl(ru, 44) : el('span', { class: 'hole' }, G.iconEl(ok ? 'plus' : 'lock', '#cdb98c')),
          el('span', { class: 'tx' }, el('b', {}, ru ? ru.name : ok ? 'ใส่รูน' : 'ช่องรูนยังปิด'), el('small', {}, ru ? (ru.tiers ? ru.tiers[ti].text : ru.text) : ok ? 'รูนเปลี่ยนวิธีทำงานของสกิลนี้' : G.runeLockWhy(k)))));
      }
      side.append(el('div', { class: 'gb-card', style: '--gc:' + col },
        el('div', { class: 'gb-head' }, G.gemEl(g, 84), el('div', {}, el('small', {}, i === 0 ? 'สกิลหลัก ตีอัตโนมัติ' : 'ช่อง ' + (i + 1)), el('h3', {}, g.name), el('p', { class: 'dim' }, meta(g)))),
        el('p', { class: 'gb-desc' }, g.desc), ninjaTags(g), rxRow(g, pl.gems.slice(0, un.slots)), g.auto ? el('p', { class: 'gb-note' }, 'ใช้เองเมื่อ: ' + g.auto) : null, G.NO_USE.has(g.name) ? el('p', { class: 'gb-note' }, 'สกิลนี้ยังไม่มีผลในเกมต้นแบบ') : null, share, list,
        el('div', { class: 'gb-acts' }, el('button', { class: 'gold', onclick: () => { S.mode = 'gems'; S.pick = null; S.q = ''; render(pl); } }, 'เปลี่ยนเจม'), i ? el('button', { onclick: () => { pl.gems[i] = null; changed(pl); } }, 'ถอดออก') : null)));
    }
    if (S.undo) side.append(el('button', { class: 'gb-try', onclick: () => G.startDummy() }, 'ลองในห้องซ้อม'), el('button', { class: 'gb-undo', onclick: () => { Object.assign(pl, S.undo); S.undo = null; for (const id of S.held) if (pl.inv.bag.some(x => x.id === id)) G.sys.equip(pl.inv, id); G.refreshHero(); rebuilt(pl); UI.toast('คืนบิ้วเดิมแล้ว'); } }, 'คืนบิ้วก่อนหน้า'));
    side.append(el('label', { class: 'gb-auto' }, el('input', { type: 'checkbox', id: 'autoBuild', checked: pl.autoBuild !== false ? 'checked' : null, onchange: e => { pl.autoBuild = e.target.checked; G.save(); } }), el('span', {}, 'จัดเจมและต้นไม้ให้เองทุกครั้งที่เลเวลอัป')));
  }

  // ------------------------------------------------------------------ ninja kits: one tap sets gems, runes, tree and
  // ascendancy; the build it replaced can be brought back until the game is closed
  function keep(pl) { S.undo = { gems: pl.gems.slice(), runes: JSON.parse(JSON.stringify(pl.runes)), nodes: pl.nodes.slice(), asc: pl.asc, notables: (pl.notables || []).slice(), kit: pl.kit || null, autoBuild: pl.autoBuild }; const eq = pl.inv.equip, SL = G.sys.SLOT; S.held = [eq[SL.w], eq[SL.s]].filter(Boolean).map(it => it.id); }
  function rebuilt(pl) { while (pl.gems.length < 6) pl.gems.push(null); G.stats = G.statsOf(pl); G.save(); S.mode = 'info'; S.slot = 0; S.cache = null; S.flash = { t: performance.now(), i: 0 }; render(pl); paint(pl); }
  const FIT = v => (v >= 0.9 ? ['', 'เข้ากับบาป', 'มาก'] : v >= 0.75 ? [' mid', 'พอใช้ได้กับบาป', ''] : [' low', 'ไม่ค่อยเข้ากับบาป', '']);
  function pickKit(pl) {
    const list = el('div', { class: 'gb-kits' }), cur = G.kitOf(pl), un = G.unlocks(pl), live = k => k.live[pl.sin] || 0;
    for (const k of G.NINJA.kits.slice().sort((a, b) => live(b) - live(a))) {
      const w = G.weaponFor(pl, k.main.map(m => m[1])), lo = G.kitLoadout(k, pl), now = lo.gems.slice(0, un.slots), all = now.concat(k.slots.filter(n => !now.includes(n))).slice(0, 6), rx = G.reactionsOf(all), on = cur === k && pl.autoBuild !== false, f = FIT(live(k));
      list.append(el('div', { class: 'gb-kit' + (on ? ' on' : '') },
        el('div', { class: 'kh' }, el('b', {}, k.name), el('small', {}, k.school), el('span', { class: 'fit' + f[0] }, f[1] + pl.sin + f[2])),
        el('p', {}, k.text), el('p', { class: 'gb-note' }, 'อาวุธที่ใช้ได้: ' + armsText(G.kitWeapons(k)), w ? el('b', { class: 'warn' }, ' · ' + G.weaponOf(pl) + 'ที่ถืออยู่ใช้ไม่ได้ กดใช้แล้วจะถือ' + swapText(w)) : null),
        el('div', { class: 'kg' }, all.map((n, i) => el('span', { class: i < now.length ? '' : 'far', title: n }, G.gemEl(G.GEM.get(n), 42), el('small', {}, n)))),
        rx.length ? el('div', { class: 'rxs', html: rx.map(r => '<span class="on">' + UI.rxPair(r) + '<b>' + r.name + '</b></span>').join('') }) : null,
        el('p', { class: 'gb-note' }, 'วิธีเล่น: ' + k.how), el('p', { class: 'gb-note' }, 'ผลสู้จริงกับบาปนี้: แรง ' + Math.round(live(k) * 100) + '% ของบิ้วแนะนำเฉลี่ย 7 บาป'),
        el('button', { class: 'gold', disabled: on ? 'disabled' : null, onclick: () => { keep(pl); const got = G.setKit(pl, k.key); if (got) G.refreshHero(); G.sfx('rare'); rebuilt(pl); UI.toast('ใส่ชุด' + k.name + 'แล้ว' + (got ? ' ถือ' + got.it.name + 'แทน' : '')); } }, on ? 'ใช้อยู่' : 'ใช้ชุดนี้')));
    }
    side.append(head(pl, 'ชุดนินจา', 'แตะครั้งเดียวได้ครบทั้งเจม รูน ต้นไม้ และแขนงบาป'), el('div', { class: 'gb-scroll' }, list, el('p', { class: 'gb-note' }, 'สายนินจาเป็นชุดสกิล ใช้ได้กับทุกบาป ช่องที่ยังล็อกจะเติมให้เองเมื่อเปิด')));
  }

  const head = (pl, title, sub) => el('div', { class: 'gb-phead' }, el('button', { class: 'back', 'aria-label': 'กลับ', onclick: () => { S.mode = 'info'; render(pl); } }, '‹'), el('div', {}, el('h3', {}, title), el('small', {}, sub)));
  const searchBox = (ph, fn) => { const i = el('input', { type: 'search', id: 'gbSearch', placeholder: ph, 'aria-label': ph, value: S.q, oninput: e => { S.q = e.target.value; fn(); } }); return i; };

  function pickGem(pl) {
    const i = S.slot, cur = pl.gems[i], key = i + '|' + cur;
    const all = G.D.gems.filter(g => G.fits(pl, g.name) && (g.name === cur || !pl.gems.includes(g.name)));
    if (!S.cache || S.cache.key !== key) S.cache = { key, d: new Map(), done: false };
    const cache = S.cache, cards = new Map(), grid = el('div', { class: 'gb-grid' }), chips = el('div', { class: 'chips' }), foot = el('div', { class: 'gb-foot' });
    const base = G.statsOf(withGem(pl, i, cur, []));
    const show = () => { const q = S.q.trim(), roles = (CATS.find(x => x[0] === S.cat) || CATS[0])[2]; let n = 0; for (const [g, c] of cards) { const hit = (!roles || (typeof roles === 'function' ? roles(g) : roles.includes(g.role))) && (!q || (g.name + ' ' + (g.en || '') + ' ' + (g.school ? 'นินจา ' + g.school : '') + ' ' + (g.rx || []).join(' ') + ' ' + g.role_th + ' ' + g.element + ' ' + g.desc + ' ' + (g.shape_th || '') + ' ' + g.tags.join(' ')).includes(q)); c.hidden = !hit; n += hit; } none.hidden = n > 0; };
    const none = el('p', { class: 'dim', hidden: 'hidden' }, 'ไม่มีเจมที่ตรงกับคำค้น ลองคำอื่นหรือเปลี่ยนหมวด');
    for (const [k, n] of CATS) chips.append(el('button', { class: S.cat === k ? 'on' : '', onclick: e => { S.cat = k; chips.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); show(); } }, n));
    const deltas = (box, g) => { const d = cache.d.get(g.name); box.innerHTML = ''; if (!G.gemOpen(pl, g)) box.append(el('span', { class: 'delta' }, 'ใช้ได้ที่ Lv ' + g.lvl)); else if (g.name === cur) box.append(el('span', { class: 'delta' }, 'ใส่อยู่')); else if (d) box.append(G.deltaChip(d[0], 'เดี่ยว'), G.deltaChip(d[1], 'ฝูง')); };
    const footer = () => { foot.innerHTML = ''; const g = S.pick && G.GEM.get(S.pick); foot.hidden = !g; if (!g) return; const can = G.gemOpen(pl, g), box = el('div', { class: 'ds' }); deltas(box, g);
      foot.append(G.gemEl(g, 56), el('div', { class: 'tx' }, el('b', {}, g.name), el('small', {}, meta(g)), el('p', {}, g.desc)), box, el('button', { class: 'gold', disabled: can && g.name !== cur ? null : 'disabled', onclick: () => { pl.gems[i] = g.name; pl.runes[g.name] = pl.runes[g.name] || []; S.mode = 'info'; G.sfx('rare'); changed(pl, { i }); } }, g.name === cur ? 'ใส่อยู่แล้ว' : can ? 'ใส่เจมนี้' : 'ยังไม่ถึงเลเวล')); };
    const order = () => all.slice().sort((a, b) => !G.gemOpen(pl, a) - !G.gemOpen(pl, b) || (!G.gemOpen(pl, a) ? a.lvl - b.lvl : (b.name === cur) - (a.name === cur) || ((cache.d.get(b.name) || [0, 0]).reduce((x, y) => x + y) - (cache.d.get(a.name) || [0, 0]).reduce((x, y) => x + y))));
    for (const g of order()) {
      const box = el('span', { class: 'ds' }); deltas(box, g);
      const c = el('button', { class: 'gb-gem' + (G.gemOpen(pl, g) ? '' : ' far') + (g.name === S.pick ? ' on' : ''), onclick: () => { S.pick = g.name; grid.querySelectorAll('.on').forEach(x => x.classList.remove('on')); c.classList.add('on'); footer(); } }, G.gemEl(g, 52), el('span', { class: 'tx' }, el('b', {}, g.name), el('small', {}, g.role_th), box)); c._box = box; cards.set(g, c); grid.append(c);
    }
    side.append(head(pl, i ? 'เลือกเจมใส่ช่อง ' + (i + 1) : 'เลือกสกิลหลัก', 'ตัวเลขเทียบกับ' + (cur ? 'เจมเดิม' : 'ช่องว่าง') + ' โดยยังไม่นับรูน'), searchBox('ค้นชื่อ ธาตุ หรือคำในคำอธิบาย', show), chips, el('div', { class: 'gb-scroll' }, grid, none), foot);
    show(); footer();
    if (!cache.done) {
      const jobs = all.filter(g => G.gemOpen(pl, g) && g.name !== cur && !cache.d.has(g.name)); let touched = false; grid.parentNode.addEventListener('scroll', () => { touched = true; }, { once: true });
      G.inSlices(jobs, g => { const s = G.statsOf(withGem(pl, i, g.name, [])); cache.d.set(g.name, [ratio(s.dps, base.dps), ratio(s.dpsPack, base.dpsPack)]); deltas(cards.get(g)._box, g); },
        () => { cache.done = true; if (!touched && !S.pick) for (const g of order()) grid.append(cards.get(g)); footer(); }, () => grid.isConnected);
    }
  }

  function pickRune(pl) {
    const i = S.slot, k = S.rune, g = G.GEM.get(pl.gems[i]); if (!g) { S.mode = 'info'; return info(pl); }
    const rs = (pl.runes[g.name] || []).slice(0, 3), cur = rs[k], ti = G.tierAt(pl.level), list = el('div', { class: 'gb-rlist' }), kinds = el('div', { class: 'chips' });
    const cand = G.E.runesFor(g.name), rows = new Map(), others = rs.filter((x, j) => j !== k), base = G.statsOf(withGem(pl, i, g.name, others.filter(Boolean)));
    let kind = null; const none = el('p', { class: 'dim', hidden: 'hidden' }, 'ไม่มีรูนที่ตรงกับคำค้น');
    const show = () => { const q = S.q.trim(); let n = 0; for (const [r, c] of rows) { const hit = (!kind || r.kind === kind) && (!q || (r.name + ' ' + r.kind + ' ' + r.text + ' ' + r.group).includes(q)); c.hidden = !hit; n += hit; } none.hidden = n > 0; };
    kinds.append(el('button', { class: 'on', onclick: e => { kind = null; sel(e); } }, 'ทั้งหมด')); const sel = e => { kinds.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); show(); };
    for (const kd of Object.keys(G.RKIND)) if (cand.some(r => r.kind === kd)) kinds.append(el('button', { onclick: e => { kind = kd; sel(e); } }, el('i', { class: 'dot', style: 'background:' + G.RKIND[kd] }), kd));
    const put = name => { const a = rs.slice(); a[k] = name; pl.runes[g.name] = a.filter(Boolean); S.mode = 'info'; G.sfx(name ? 'item' : 'dodge'); changed(pl, name ? { i, k: Math.min(k, pl.runes[g.name].length - 1) } : null); };
    for (const r of cand) {
      const used = others.includes(r.name), box = el('span', { class: 'ds' }); if (r.name === cur) box.append(el('span', { class: 'delta' }, 'ใส่อยู่')); else if (used) box.append(el('span', { class: 'delta' }, 'อยู่อีกช่องแล้ว'));
      const c = el('button', { class: 'gb-rune' + (r.name === cur ? ' on' : ''), disabled: used ? 'disabled' : null, onclick: () => put(r.name) }, G.runeEl(r, 44), el('span', { class: 'tx' }, el('b', {}, r.name), el('small', {}, r.tiers ? r.tiers[ti].text : r.text), box)); c._box = box; rows.set(r, c); list.append(c);
    }
    side.append(head(pl, 'เลือกรูนให้' + g.name, 'ตัวเลขเทียบกับช่องนี้ว่าง'), searchBox('ค้นชื่อหรือผลของรูน', show), kinds, el('div', { class: 'gb-scroll' }, list, none), ...(cur ? [el('div', { class: 'gb-foot' }, el('div', { class: 'tx' }, el('b', {}, cur), el('small', {}, 'ใส่อยู่ในช่องนี้')), el('button', { onclick: () => put(null) }, 'ถอดรูน'))] : []));
    show(); const val = new Map(); let touched = false; list.parentNode.addEventListener('scroll', () => { touched = true; }, { once: true });
    G.inSlices(cand.filter(r => !others.includes(r.name)), r => { const s = G.statsOf(withGem(pl, i, g.name, others.filter(Boolean).concat(r.name))), d = [ratio(s.dps, base.dps), ratio(s.dpsPack, base.dpsPack)]; val.set(r, d[0] + d[1]); rows.get(r)._box.append(G.deltaChip(d[0], 'เดี่ยว'), G.deltaChip(d[1], 'ฝูง')); },
      () => { if (!touched) for (const r of cand.slice().sort((a, b) => (b.name === cur) - (a.name === cur) || (val.has(b) ? val.get(b) : -9) - (val.has(a) ? val.get(a) : -9))) list.append(rows.get(r)); }, () => list.isConnected);
  }
})();
