// 58_draw.js — drawing a fight: backdrop, ground warnings and fields, loot, everyone sorted by depth, effects,
// numbers, and the canvas part of the HUD (boss bar, floor progress, exit arrow).
'use strict';
(function () {
  const V = G.VIEW;
  const TS = (W, x, z, y) => G.toScreen(W, x, z, y);

  G.drawWorld = (ctx, W) => {
    const p = W.player;
    // camera: follow the hero, lead a little in the facing direction
    if (p) {
      const want = G.clamp(p.x - V.w * 0.42 + p.face * 60, 0, Math.max(0, W.length - V.w));
      W.cam.x += (want - W.cam.x) * Math.min(1, W.dt * 5);
    }
    const sh = W.cam.shake;
    ctx.save();
    if (sh > 0) ctx.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh * 0.6);
    V.ground = G.drawBg(ctx, W.dungeon, W.cam.x, V.w, V.h);

    // fields on the ground
    for (const zn of W.zones) {
      const a = Math.min(1, zn.t * 4) * Math.min(1, (zn.life - zn.t) * 2);
      ctx.fillStyle = G.rgba(zn.col || '#8fd04a', (zn.vfx ? 0.10 : 0.28) * a);
      G.groundPath(ctx, W, 'circle', zn); ctx.fill();
      ctx.strokeStyle = G.rgba(zn.col || '#8fd04a', (zn.vfx ? 0.25 : 0.55) * a); ctx.lineWidth = 2; ctx.stroke();
    }
    // red warnings
    for (const w of W.warns) {
      const k = G.clamp(w.t / w.tele, 0, 1);
      const col = w.col || '#ff4a3a';
      if (w.shape === 'room') {
        if (w.fired) { ctx.fillStyle = 'rgba(255,240,200,' + (0.6 * (1 - (w.t - w.tele) / 0.25)).toFixed(3) + ')'; ctx.fillRect(0, 0, V.w, V.h); continue; }
        ctx.save();
        ctx.beginPath(); ctx.rect(0, V.ground, V.w, V.h - V.ground);
        for (const s of w.safe) { const [sx, sy] = TS(W, s.x, s.z); ctx.moveTo(sx + s.r, sy); ctx.ellipse(sx, sy, s.r, s.r / 1.6, 0, 0, G.TAU, true); }
        ctx.fillStyle = G.rgba('#ff2020', 0.16 + 0.3 * k * (0.6 + 0.4 * Math.sin(W.t * 18))); ctx.fill('evenodd');
        for (const s of w.safe) {
          const [sx, sy] = TS(W, s.x, s.z);
          ctx.beginPath(); ctx.ellipse(sx, sy, s.r, s.r / 1.6, 0, 0, G.TAU); ctx.strokeStyle = '#8affc0'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = 'rgba(140,255,190,.18)'; ctx.fill();
          ctx.lineWidth = 3; ctx.strokeStyle = '#1d1522';
          if (W.dungeon === 7 || (W.boss && W.boss.name === 'ราชสีห์อัศวินดาวตก')) {      // a hanging bell whose shadow saves you
            ctx.fillStyle = '#e8c060'; ctx.beginPath(); ctx.moveTo(sx - 40, sy - 150); ctx.quadraticCurveTo(sx - 38, sy - 230, sx, sy - 232); ctx.quadraticCurveTo(sx + 38, sy - 230, sx + 40, sy - 150); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(sx, sy - 232); ctx.lineTo(sx, sy - 330); ctx.stroke();
          } else {                                                                                // a stone pillar to hide behind
            ctx.fillStyle = '#6a5a58'; ctx.beginPath(); ctx.roundRect(sx - 26, sy - 150, 52, 150, 8); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(sx - 12, sy - 140); ctx.lineTo(sx - 12, sy - 10); ctx.stroke();
          }
          ctx.fillStyle = '#eafff0'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('หลบตรงนี้', sx, sy + 5);
        }
        ctx.restore();
        continue;
      }
      if (w.fired) continue;
      ctx.fillStyle = G.rgba(col, 0.16 + 0.1 * Math.sin(W.t * 20));
      G.groundPath(ctx, W, w.shape, w); ctx.fill();
      ctx.strokeStyle = G.rgba(col, 0.85); ctx.lineWidth = 2.5; ctx.stroke();
      // the filling part shows how soon it hits
      const inner = Object.assign({}, w);
      if (w.shape === 'circle') inner.r = w.r * k; else if (w.shape === 'line') inner.len = w.len * k; else if (w.shape === 'cone') inner.len = w.len * k;
      ctx.fillStyle = G.rgba(col, 0.32); G.groundPath(ctx, W, w.shape, inner); ctx.fill();
    }
    // shadows
    for (const e of W.ents) {
      if (e.dead && e.deadT > 0.3) continue;
      if (e.hidden) { const [sx, sy] = TS(W, e.x, e.z); ctx.fillStyle = 'rgba(80,50,30,.5)'; ctx.beginPath(); ctx.ellipse(sx, sy, e.r * 1.1, e.r * 0.4, 0, 0, G.TAU); ctx.fill(); continue; }
      const [sx, sy] = TS(W, e.x, e.z);
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(sx, sy, e.r * 1.25, e.r * 0.42, 0, 0, G.TAU); ctx.fill();
      if (e.mods && e.mods.length && !e.dead) { ctx.strokeStyle = 'rgba(255,184,74,' + (0.5 + 0.3 * Math.sin(W.t * 6)) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(sx, sy, e.r * 1.5, e.r * 0.55, 0, 0, G.TAU); ctx.stroke(); }
    }
    if (p && !p.dead) { const [sx, sy] = TS(W, p.x, p.z); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(sx, sy, 40, 12, 0, 0, G.TAU); ctx.fill(); }

    // loot on the ground
    for (const l of W.loot) {
      const [sx, sy] = TS(W, l.x, l.z, l.gold ? 8 + Math.abs(Math.sin(l.t * 8)) * 6 * Math.max(0, 1 - l.t) : 0);
      if (l.gold) { ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#7a5a10'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(sx, sy - 6, 7, 6, 0, 0, G.TAU); ctx.fill(); ctx.stroke(); continue; }
      const col = G.RARITY[l.item.rarity].col;
      const g = ctx.createLinearGradient(0, sy - 160, 0, sy);
      g.addColorStop(0, G.rgba(col, 0)); g.addColorStop(1, G.rgba(col, 0.55));
      ctx.fillStyle = g; ctx.fillRect(sx - 10, sy - 160, 20, 160);
      const ic = G.iconImg(l.item);
      if (ic) ctx.drawImage(ic, sx - 18, sy - 36 - Math.sin(l.t * 3) * 4, 36, 36);
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 3;
      ctx.strokeText(l.item.name, sx, sy - 44); ctx.fillText(l.item.name, sx, sy - 44);
    }

    if (G.Vfx && G.Vfx.ok) G.Vfx.draw(ctx, W, 0);
    // everyone, far to near
    const list = W.ents.filter(e => !(e.dead && e.deadT > 0.6) && !e.hidden).slice();
    if (p) list.push(p);
    for (const h of W.helpers) list.push({ helper: h, z: h.z });
    list.sort((a, b) => a.z - b.z);
    for (const e of list) {
      if (e.helper && G.Vfx && G.Vfx.ok) continue;
      if (e.helper) { const h = e.helper, [sx, sy] = TS(W, h.x, h.z, h.y); const col = G.elCol(h.gem.element); const r = ctx.createRadialGradient(sx, sy, 1, sx, sy, 18); r.addColorStop(0, '#fff'); r.addColorStop(0.4, col); r.addColorStop(1, G.rgba(col, 0)); ctx.fillStyle = r; ctx.beginPath(); ctx.arc(sx, sy, 18, 0, G.TAU); ctx.fill(); continue; }
      if (e === p) { drawHero(ctx, W, p); continue; }
      drawMon(ctx, W, e);
    }
    // projectiles
    for (const pr of W.proj) {
      if (pr.vfx) continue;                                    // drawn by the gem's own effect
      const [sx, sy] = TS(W, pr.x, pr.z, pr.y);
      const col = pr.col || '#fff';
      if (pr.kind === 'wave') { ctx.fillStyle = G.rgba(col, 0.55); ctx.beginPath(); ctx.ellipse(sx, sy + pr.y * 0.6, pr.r * 1.2, pr.r * 0.5, 0, 0, G.TAU); ctx.fill(); continue; }
      const r = pr.team === 'p' ? 13 : 9;
      ctx.strokeStyle = G.rgba(col, 0.45); ctx.lineWidth = r; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - pr.vx * 0.035, sy - pr.vz * 0.035); ctx.stroke();
      const gr = ctx.createRadialGradient(sx, sy, 1, sx, sy, r * 1.3); gr.addColorStop(0, '#fff'); gr.addColorStop(0.45, col); gr.addColorStop(1, G.rgba(col, 0));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx, sy, r * 1.3, 0, G.TAU); ctx.fill();
    }
    // effects
    for (const f of W.fx) drawFx(ctx, W, f);
    if (G.Vfx && G.Vfx.ok) G.Vfx.draw(ctx, W, 1);
    // numbers
    ctx.textAlign = 'center';
    for (const n of W.nums) {
      const [sx, sy] = TS(W, n.x, n.z, n.y);
      const a = 1 - Math.max(0, (n.t - n.life * 0.6) / (n.life * 0.4));
      const sc = n.t < 0.08 ? 1 + (0.08 - n.t) * 6 : 1;
      ctx.globalAlpha = a;
      ctx.font = 'bold ' + Math.round(n.size * sc) + 'px "Sarabun", sans-serif';
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,10,20,.85)'; ctx.strokeText(n.text, sx, sy);
      ctx.fillStyle = n.col; ctx.fillText(n.text, sx, sy);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    drawCanvasHud(ctx, W);
  };

  function drawShadows(ctx, W, p) {
    if (p.pl.sin !== 'ริษยา' || !G.PACKS.wolf8k) return;
    p.shadows = p.shadows || [-1, 1].map(s => ({ s, x: p.x - p.face * 70, z: p.z + s * 40, a: new G.Animator(G.PACKS.wolf8k, 'sword', { scale: 0.1, tint: 'rgba(40,10,70,.78)' }) }));
    for (const sh of p.shadows) {
      const tx = p.x - p.face * 75, tz = G.clamp(p.z + sh.s * 45, 5, G.VIEW.band - 5);
      const dx = tx - sh.x, dz = tz - sh.z, d = Math.hypot(dx, dz), k = Math.min(1, W.dt * 6);
      sh.x += dx * k; sh.z += dz * k;
      if (p.busy > 0.2 && p.anim.anim.indexOf('attack') === 0) { if (sh.a.anim !== p.anim.anim) sh.a.playFit(p.anim.anim, 0.4, {}); }
      else sh.a.locomote(d * 6, 1);
      sh.a.update(W.dt);
      const [x, y] = TS(W, sh.x, sh.z);
      sh.a.draw(ctx, x, y, p.face, { alpha: 0.75 }, 1);
    }
  }
  function drawHero(ctx, W, p) {
    drawShadows(ctx, W, p);
    const [sx, sy] = TS(W, p.x, p.z);
    const alpha = p.iframe > 0 && p.dodgeT > 0 ? 0.55 : 1;
    p.flash = Math.max(0, (p.flash || 0) - W.dt);
    p.anim.draw(ctx, sx, sy, p.face, { flash: p.flash > 0 ? 1 : 0, alpha, tint: p.curse > 0 ? 'rgba(120,40,160,.25)' : null }, 1);
    if (p.pull && W.boss) {      // the fox's charm song: pink notes pulling the hero
      const [bx, by] = TS(W, W.boss.x, W.boss.z, W.boss.h * 0.6);
      ctx.strokeStyle = 'rgba(255,150,220,.7)'; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 20; i++) { const k = i / 20, x = bx + (sx - bx) * k, y = by + (sy - p.h * 0.5 - by) * k + Math.sin(k * 12 + W.t * 10) * 10; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); ctx.fillStyle = '#ffb0e0'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('♪', sx + 24, sy - p.h - 8 + Math.sin(W.t * 8) * 6);
    }
    if (p.sleep > 0) { ctx.fillStyle = '#c8e0ff'; ctx.font = 'bold 22px sans-serif'; ctx.fillText('Zzz', sx + 30, sy - p.h - 10 - Math.sin(W.t * 3) * 6); }
    if (p.stun > 0) { ctx.fillStyle = '#ffe94a'; for (let i = 0; i < 3; i++) { const a = W.t * 6 + i * 2.1; ctx.beginPath(); ctx.arc(sx + Math.cos(a) * 26, sy - p.h - 6 + Math.sin(a) * 6, 4, 0, G.TAU); ctx.fill(); } }
  }

  const heroCache = {};
  function drawMon(ctx, W, e) {
    const [sx, sy0] = TS(W, e.x, e.z);
    const fly = e.role === 'บิน' ? 0 : 0;
    const sy = sy0 - fly;
    let alpha = 1;
    if (e.dead) alpha = Math.max(0, 1 - e.deadT / 0.6);
    const lean = e.windup > 0 ? Math.sin(Math.min(1, e.windup * 3) * Math.PI) * 0.12 : 0;
    const squash = e.dead ? 1 - e.deadT : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (e.rigHero) {
      // the shadow-wolf elite: the hero's own rig, dark (design: monsters/README)
      let a = heroCache[e.id];
      if (!a && G.PACKS && G.PACKS.wolf8k) { a = heroCache[e.id] = new G.Animator(G.PACKS.wolf8k, 'sword', { scale: 0.17, tint: e.tint }); }
      if (a) {
        if (e.windup > 0) { if (a.anim !== 'attack1') a.playFit('attack1', 0.5, {}); } else a.locomote(e.moving ? e.speed : 0, 1);
        a.update(W.dt);
        a.draw(ctx, sx, sy, e.face, { flash: e.flash > 0 ? 1 : 0 }, 1);
      }
    } else {
      const sp = G.monSprite(e.look, e.px, Math.floor(e.frame) % G.MON_FRAMES, e.flash > 0);
      if (e.flinch > 0) e.flinch -= W.dt;
      ctx.translate(sx - (e.flinch > 0 ? e.face * 6 : 0), sy);
      if (e.flinch > 0) ctx.scale(1.06, 0.94);
      if (e.face < 0) ctx.scale(-1, 1);
      ctx.rotate(lean); ctx.scale(1 + (1 - squash) * 0.3, squash);
      if (e.windup > 0) { ctx.shadowColor = 'rgba(255,60,40,.9)'; ctx.shadowBlur = 14; }
      ctx.drawImage(sp.c, -sp.ox, -sp.oy);
      ctx.shadowBlur = 0;
      if (e.shieldUp) { ctx.strokeStyle = 'rgba(160,220,255,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -e.h * 0.5, e.h * 0.6, 0, G.TAU); ctx.stroke(); }
      if (e.immune > 0) { ctx.fillStyle = 'rgba(180,230,255,.25)'; ctx.beginPath(); ctx.arc(0, -e.h * 0.5, e.h * 0.65, 0, G.TAU); ctx.fill(); }
    }
    ctx.restore();
    if (e.dead) return;
    // bars and names
    const top = sy - e.h - 14;
    if (e.kind === 'elite' || e.kind === 'miniboss') {
      ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)';
      const nm = e.name + (e.eliteNames && e.eliteNames.length ? ' · ' + e.eliteNames.join(' ') : '');
      ctx.strokeText(nm, sx, top - 12); ctx.fillStyle = e.kind === 'elite' ? '#ffb84a' : '#ff8a5a'; ctx.fillText(nm, sx, top - 12);
      bar(ctx, sx - 50, top - 6, 100, 7, e.hp / e.maxHp, '#ff5a4a');
    } else if (!e.boss && e.hp < e.maxHp) bar(ctx, sx - 22, top, 44, 5, e.hp / e.maxHp, '#ff5a4a');
    if (e.st.stun > 0 || e.st.freeze > 0) { ctx.fillStyle = e.st.freeze > 0 ? '#9ae8ff' : '#ffe94a'; ctx.font = 'bold 13px sans-serif'; ctx.fillText(e.st.freeze > 0 ? '❄' : '✦', sx, top - 2); }
    if (e.sleeping > 0) { ctx.fillStyle = '#c8e0ff'; ctx.font = 'bold 24px sans-serif'; ctx.fillText('Zzz', sx + 40, top - 20); }
  }

  function bar(ctx, x, y, w, h, f, col) {
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = col; ctx.fillRect(x, y, w * G.clamp(f, 0, 1), h);
  }
  G.bar = bar;

  function drawFx(ctx, W, f) {
    const k = f.t / f.life;
    if (f.kind === 'spark') {
      const [sx, sy] = TS(W, f.x, f.z, f.y);
      ctx.fillStyle = G.rgba(f.col, 1 - k);
      if (f.star) { const r = f.size * 1.6 * (1 - k * 0.5); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.35 : r; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(sx, sy, f.size * (1 - k * 0.5), 0, G.TAU); ctx.fill(); }
    } else if (f.kind === 'ring') {
      const [sx, sy] = TS(W, f.x, f.z);
      ctx.strokeStyle = G.rgba(f.col, 1 - k); ctx.lineWidth = f.width * (1 - k) + 1;
      ctx.beginPath(); ctx.ellipse(sx, sy, f.r * (0.6 + 0.4 * G.easeOut(k)), f.r * (0.6 + 0.4 * G.easeOut(k)) / 1.6, 0, 0, G.TAU); ctx.stroke();
      ctx.fillStyle = G.rgba(f.col, 0.18 * (1 - k)); ctx.fill();
    } else if (f.kind === 'arc') {
      const [sx, sy] = TS(W, f.x, f.z, f.y);
      ctx.save(); ctx.translate(sx, sy); ctx.scale(f.face, 1); ctx.rotate(f.ang);
      const a0 = -1.25 + 0.4 * k, a1 = 1.0;
      ctx.lineCap = 'round';
      for (const [w, a] of [[16, 0.25], [8, 0.65], [3, 1]]) {
        ctx.strokeStyle = a === 1 ? 'rgba(255,255,255,' + (1 - k) + ')' : G.rgba(f.col, a * (1 - k));
        ctx.lineWidth = w * (1 - k * 0.5); ctx.beginPath(); ctx.arc(0, 0, f.r * (0.85 + 0.15 * k), a0, a1); ctx.stroke();
      }
      ctx.restore();
    } else if (f.kind === 'beam') {
      const [sx, sy] = TS(W, f.x, f.z, f.y);
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.atan2(Math.sin(f.ang) / 1.6, Math.cos(f.ang)));
      const w = f.wid * (1 - k);
      const g = ctx.createLinearGradient(0, -w / 2, 0, w / 2); g.addColorStop(0, G.rgba(f.col, 0)); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, G.rgba(f.col, 0));
      ctx.fillStyle = g; ctx.fillRect(0, -w / 2, f.len * Math.min(1, k * 4), w);
      ctx.restore();
    } else if (f.kind === 'cone') {
      ctx.fillStyle = G.rgba(f.col, 0.35 * (1 - k)); G.groundPath(ctx, W, 'cone', Object.assign({}, f, { len: f.len * (0.5 + 0.5 * k) })); ctx.fill();
    } else if (f.kind === 'bolt') {
      ctx.strokeStyle = G.rgba(f.col, 1 - k); ctx.lineWidth = 4 * (1 - k) + 1;
      ctx.beginPath();
      f.pts.forEach(([x, z, y], i) => { const [sx, sy] = TS(W, x, z, y); if (!i) ctx.moveTo(sx, sy); else { const [px, py] = TS(W, f.pts[i - 1][0], f.pts[i - 1][1], f.pts[i - 1][2]); ctx.lineTo((px + sx) / 2 + (Math.random() - 0.5) * 14, (py + sy) / 2 + (Math.random() - 0.5) * 14); ctx.lineTo(sx, sy); } });
      ctx.stroke();
    }
  }

  function drawCanvasHud(ctx, W) {
    const b = W.boss;
    if (b && !b.dead) {
      const w = 560, x = (V.w - w) / 2, y = 22;
      ctx.fillStyle = 'rgba(10,6,16,.7)'; ctx.fillRect(x - 6, y - 6, w + 12, 40);
      bar(ctx, x, y + 14, w, 14, b.hp / b.maxHp, b.enraged ? '#ff2a2a' : '#e8463a');
      ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9c8';
      ctx.fillText(b.name + '  Lv ' + b.L + (b.enraged ? '  · คลั่ง' : ''), V.w / 2, y + 8);
    }
    if (W.kind === 'dummy' && W.meter.length > 1) {
      const a = W.meter[0], b = W.meter[W.meter.length - 1], dps = (b[1] - a[1]) / Math.max(0.5, b[0] - a[0]);
      ctx.fillStyle = 'rgba(10,6,16,.7)'; ctx.fillRect(14, 12, 360, 62);
      ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9a8';
      ctx.fillText('ห้องซ้อม · ดาเมจต่อวิ (10 วิล่าสุด): ' + G.fmt(dps), 24, 36);
      ctx.fillStyle = '#c8bfe0'; ctx.font = '14px sans-serif';
      ctx.fillText('ตามบิ้ว: เป้าเดียว ' + G.fmt(W.player.st.dps) + ' · ฝูง ' + G.fmt(W.player.st.dpsPack) + ' · Esc เพื่อออก', 24, 60);
    }
    if (W.kind === 'pit') {
      ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
      const left = Math.max(0, W.timeLimit - W.t);
      ctx.fillText('หลุมดาวตก ระดับ ' + W.pitTier + ' · เหลือ ' + Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0'), 18, 28);
      bar(ctx, 18, 36, 260, 8, W.guardian ? 1 : W.bar / W.barNeed, '#c8a0ff');
    }
    if (W.kind === 'floor') {
      const done = W.encounters.filter(e => e.done).length, n = W.encounters.length;
      ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
      ctx.fillText('ชั้น ' + W.floor + ' · กวาดล้าง ' + done + '/' + n, 18, 28);
      const x0 = 18, w = 200; bar(ctx, x0, 36, w, 6, W.player ? W.player.x / W.length : 0, '#ffd23a');
      for (const e of W.encounters) { ctx.fillStyle = e.done ? '#6f6' : e.elite ? '#ffb84a' : e.mini ? '#ff6a4a' : '#ccc'; ctx.fillRect(x0 + e.x / W.length * w - 1.5, 34, 3, 10); }
      if (W.cleared) {
        const [ex] = G.toScreen(W, W.exitX, 0);
        const t = W.t;
        if (ex < V.w - 40) { ctx.fillStyle = 'rgba(255,230,120,.25)'; ctx.fillRect(ex - 40, V.ground, 80, V.h - V.ground); ctx.fillStyle = '#ffe680'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ทางออก ▶', ex, V.ground + 20 + Math.sin(t * 4) * 4); }
        else { ctx.fillStyle = '#ffe680'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'right'; ctx.fillText('ไปทางออก ▶▶', V.w - 20, V.h * 0.5 + Math.sin(t * 4) * 4); }
      }
    }
  }

  // item icons as images for the canvas
  const IMG = {};
  G.iconImg = it => {
    const src = G.itemIcon(it, 56);
    if (IMG[src]) return IMG[src].complete ? IMG[src] : null;
    const im = new Image(); im.src = src; IMG[src] = im; return null;
  };
})();
