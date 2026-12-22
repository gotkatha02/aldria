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

    if (W.dimT > 0) { W.dimT -= W.dt; ctx.fillStyle = 'rgba(10,4,26,' + (0.62 * Math.min(1, W.dimT * 3)).toFixed(3) + ')'; ctx.fillRect(0, 0, V.w, V.h); }

    // fields on the ground
    for (const zn of W.zones) {
      const a = Math.min(1, zn.t * 4) * Math.min(1, (zn.life - zn.t) * 2);
      if (zn.lava) { drawLava(ctx, W, zn, a); continue; }
      if (zn.soft) { drawSoft(ctx, W, zn, a); continue; }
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
    if (p && !p.dead && !(p.vanish > 0)) { const [sx, sy] = TS(W, p.x, p.z); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(sx, sy, 40, 12, 0, 0, G.TAU); ctx.fill(); }
    for (const a of W.allies) if (!a.dead) { const [sx, sy] = TS(W, a.x, a.z); ctx.fillStyle = 'rgba(126,70,255,.28)'; ctx.beginPath(); ctx.ellipse(sx, sy, 46, 15, 0, 0, G.TAU); ctx.fill(); ctx.fillStyle = 'rgba(40,10,90,.4)'; ctx.beginPath(); ctx.ellipse(sx, sy, 32, 10, 0, 0, G.TAU); ctx.fill(); }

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
    for (const a of W.allies) if (!a.dead) list.push(a);
    if (W.shades && W.shades.length) { W.shades = W.shades.filter(s => W.t - s.t0 < s.life); list.push(...W.shades); }
    for (const h of W.helpers) list.push({ helper: h, z: h.z });
    list.sort((a, b) => a.z - b.z);
    for (const e of list) {
      if (e.helper && G.Vfx && G.Vfx.ok) continue;
      if (e.helper) { const h = e.helper, [sx, sy] = TS(W, h.x, h.z, h.y); const col = G.elCol(h.gem.element); const r = ctx.createRadialGradient(sx, sy, 1, sx, sy, 18); r.addColorStop(0, '#fff'); r.addColorStop(0.4, col); r.addColorStop(1, G.rgba(col, 0)); ctx.fillStyle = r; ctx.beginPath(); ctx.arc(sx, sy, 18, 0, G.TAU); ctx.fill(); continue; }
      if (e === p) { drawHero(ctx, W, p); continue; }
      if (e.ally) { drawAlly(ctx, W, e); continue; }
      if (e.shade) { drawShade(ctx, W, e); continue; }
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
    for (const zn of W.zones) if (zn.team === 's') drawSmoke(ctx, W, zn);
    for (const e of list) if (e.team === 'm' && !e.dead) statusOver(ctx, W, e);
    // numbers
    ctx.textAlign = 'center';
    for (const n of W.nums) {
      const [sx, sy] = TS(W, n.x, n.z, n.y);
      const a = 1 - Math.max(0, (n.t - n.life * 0.6) / (n.life * 0.4));
      const sc = n.t < 0.08 ? 1 + (0.08 - n.t) * 6 : 1;
      ctx.globalAlpha = a;
      if (n.big) { drawReactionName(ctx, n, sx, sy); continue; }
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
    const hk = p.hop ? (W.t - p.hop.t0) / p.hop.d : 2, [sx, sy] = TS(W, p.x, p.z, hk < 1 ? Math.sin(hk * Math.PI) * p.hop.h : 0);
    p.flash = Math.max(0, (p.flash || 0) - W.dt);
    if (p.vanish > 0) return;                                  // inside the shadow: only the cuts are seen (พิฆาตเงา)
    const alpha = p.stealth ? 0.42 : p.iframe > 0 && p.dodgeT > 0 ? 0.55 : 1, sh = p.shields[0];
    if (sh) drawShield(ctx, W, p, sh, sx, sy, false);
    p.anim.draw(ctx, sx, sy, p.face, { flash: p.flash > 0 ? 1 : 0, alpha, tint: p.curse > 0 ? 'rgba(120,40,160,.25)' : p.stealth ? 'rgba(70,30,140,.5)' : null }, 1);
    if (sh) drawShield(ctx, W, p, sh, sx, sy, true);
    if (p.pull && W.boss) {      // the fox's charm song: pink notes pulling the hero
      const [bx, by] = TS(W, W.boss.x, W.boss.z, W.boss.h * 0.6);
      ctx.strokeStyle = 'rgba(255,150,220,.7)'; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 20; i++) { const k = i / 20, x = bx + (sx - bx) * k, y = by + (sy - p.h * 0.5 - by) * k + Math.sin(k * 12 + W.t * 10) * 10; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); ctx.fillStyle = '#ffb0e0'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('♪', sx + 24, sy - p.h - 8 + Math.sin(W.t * 8) * 6);
    }
    if (p.sleep > 0) { ctx.fillStyle = '#c8e0ff'; ctx.font = 'bold 22px sans-serif'; ctx.fillText('Zzz', sx + 30, sy - p.h - 10 - Math.sin(W.t * 3) * 6); }
    if (p.stun > 0) { ctx.fillStyle = '#ffe94a'; for (let i = 0; i < 3; i++) { const a = W.t * 6 + i * 2.1; ctx.beginPath(); ctx.arc(sx + Math.cos(a) * 26, sy - p.h - 6 + Math.sin(a) * 6, 4, 0, G.TAU); ctx.fill(); } }
  }

  // ------------------------------------------------------------------ shadow clones: the hero's own rig in violet
  const CLONE = {};
  G.cloneAnim = (W, i) => {
    const a = W.player && W.player.anim; if (!a || !a.pack || !G.Animator) return null;
    const key = a.pack.id + '|' + a.skin + '|' + i;
    const c = CLONE[key] || (CLONE[key] = new G.Animator(a.pack, a.skin, { scale: a.scale * 0.96, tint: 'rgba(84,34,176,.52)' }));
    c.anim = ''; c.prev = null; c.play('idle_gd', { loop: true, fade: 0 }); c.t = i * 0.3;
    return c;
  };
  // afterimages in mid-cut, for skills that strike from several sides at once (พิฆาตเงา, เงาประสาน)
  let SHN = 0;
  G.afterimage = (W, t, i) => {
    const s = i % 2 ? 1 : -1, anim = G.cloneAnim(W, 10 + (SHN++ % 4)); if (!anim) return;
    const mv = ['attack1', 'attack3', 'attack2'][i % 3], inf = anim.info(mv);
    anim.play(mv, { fade: 0, restart: true, t: (inf.hits[0] || inf.dur * 0.4) * 0.8, rate: 0.9 });
    (W.shades = W.shades || []).push({ shade: true, x: t.x + s * (t.r + 30), z: t.z + 3 + (i % 3) * 8, y: ((i * 5) % 3) * 24, face: -s, t0: W.t, life: 0.32, anim });
  };
  function drawShade(ctx, W, s) {
    const k = G.clamp((W.t - s.t0) / s.life, 0, 1), [sx, sy] = TS(W, s.x + s.face * 54 * G.easeOut(k), s.z, s.y); s.anim.update(W.dt);
    s.anim.draw(ctx, sx, sy, s.face, { alpha: 0.95 * (1 - k * k) }, 1);
  }
  function drawAlly(ctx, W, a) {
    const [sx, sy] = TS(W, a.x, a.z), born = Math.min(1, (W.t - a.born) / 0.2), out = Math.min(1, a.life / 0.6 + 0.35);
    const hot = a.rush ? 0.5 + 0.5 * Math.sin(W.t * 60) : 0;                       // about to blow up
    if (a.anim) a.anim.draw(ctx, sx, sy, a.face, { flash: a.flash > 0 ? 1 : hot * 0.6, alpha: 0.93 * born * out }, 1);
    if (a.rush) return;
    const top = sy - a.h - 10;
    bar(ctx, sx - 22, top, 44, 5, a.hp / a.maxHp, '#b98aff');
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(sx - 23, top + 6, 46, 4); ctx.fillStyle = '#efe6ff'; ctx.fillRect(sx - 22, top + 7, 44 * G.clamp(a.life / a.full, 0, 1), 2);
  }

  // ------------------------------------------------------------------ what sticks to a monster
  // round badges, made once per icon and colour: element marks (they fade as their 4 s run out), seals, cracks ...
  const BADGE = {};
  G.badge = (name, col) => {
    const k = name + col; if (BADGE[k]) return BADGE[k];
    const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'); x.translate(24, 24);
    x.beginPath(); x.arc(0, 0, 20.5, 0, G.TAU); x.fillStyle = '#1a0d28'; x.fill(); x.lineWidth = 3.4; x.strokeStyle = col; x.stroke();
    G.icon(x, name, 0, 0, 26, G.mix(col, '#ffffff', 0.35), 0.4);
    return (BADGE[k] = c);
  };
  const SEAL = '#ff8ad0', MARK_S = G.NINJA.marks.seconds;
  function marksOf(W, e) {
    const L = [];
    if (e.el) for (const k in e.el) L.push([G.RX_ICON[k], G.RX_COL[k], e.el[k] / MARK_S]);
    const s = e.st;
    if (s.stun > 0) L.push(['orb', '#ffe14a', 1]);
    if (s.silence > 0) L.push(['lock', SEAL, 1]);
    if (s.sunder > 0) L.push(['crack', '#ffb070', 1]);
    if (e.curses) for (const n in e.curses) if (e.curses[n].until > W.t) { L.push(['eye', '#d88aff', 1]); break; }
    if (s.blind > 0) L.push(['cloud', '#cfdcf0', 1]);
    if (s.slow > 0) L.push(['hourglass', '#8ad4ff', 1]);
    if (e.dots) for (const k in e.dots) L.push([/ไหม้|ไฟ/.test(k) ? 'flame' : 'drop', /พิษ/.test(k) ? '#a6e85a' : /ไหม้|ไฟ/.test(k) ? '#ff8a3a' : '#ff5a6e', 1]);
    return L.slice(0, 6);
  }
  function badges(ctx, W, e, x, y, size) {
    const L = marksOf(W, e); if (!L.length) return;
    const gap = size + 2, x0 = x - (L.length - 1) * gap / 2;
    L.forEach(([ic, col, f], i) => { ctx.globalAlpha = f < 0.25 ? 0.45 + 0.55 * Math.abs(Math.sin(W.t * 12)) : 1; ctx.drawImage(G.badge(ic, col), x0 + i * gap - size / 2, y - size / 2, size, size); });
    ctx.globalAlpha = 1;
  }
  function statusOver(ctx, W, e) {
    const [sx, sy] = TS(W, e.x, e.z);
    if (sx < -60 || sx > V.w + 60) return;
    if (e.st.silence > 0) talisman(ctx, W, e, sx, sy);
    if (e.st.stun > 0) { ctx.fillStyle = '#ffe94a'; for (let i = 0; i < 3; i++) { const a = W.t * 6 + i * 2.1, x = sx + Math.cos(a) * Math.max(20, e.r), y = sy - e.h - 2 + Math.sin(a) * 6; ctx.beginPath(); for (let j = 0; j < 10; j++) { const q = j * Math.PI / 5 - Math.PI / 2, r = j % 2 ? 2.6 : 6; ctx.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } ctx.fill(); } }
    if (e.boss) return;                                        // a boss shows its badges under its own bar
    const named = e.kind === 'elite' || e.kind === 'miniboss';
    badges(ctx, W, e, sx, sy - e.h - (named ? 48 : 28), named ? 24 : 19);
  }
  // a paper seal stuck on whoever cannot use skills now
  function talisman(ctx, W, e, sx, sy) {
    const h = G.clamp(e.h * 0.42, 30, 74), w = h * 0.46;
    ctx.save(); ctx.translate(sx + e.face * e.r * 0.1, sy - e.h * 0.62); ctx.rotate(-0.1 + 0.07 * Math.sin(W.t * 5 + e.id)); ctx.globalAlpha = Math.min(1, e.st.silence * 3);
    ctx.fillStyle = '#ffe08a'; ctx.strokeStyle = '#7a2410'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-w / 2, -h * 0.42); ctx.lineTo(w / 2, -h * 0.42); ctx.quadraticCurveTo(w * 0.56, h * 0.2, w * 0.44, h * 0.6); ctx.lineTo(-w * 0.5, h * 0.55); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c4202e'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, w * 0.13); ctx.beginPath(); ctx.moveTo(0, -h * 0.3); ctx.lineTo(0, h * 0.42); ctx.moveTo(-w * 0.28, -h * 0.14); ctx.lineTo(w * 0.28, -h * 0.14); ctx.moveTo(-w * 0.26, h * 0.12); ctx.quadraticCurveTo(0, 0, w * 0.26, h * 0.12); ctx.stroke();
    ctx.restore();
  }
  function iceBlock(ctx, sx, sy, e) {
    const w = Math.max(e.r * 1.9, 34), h = e.h * 1.12, P = [[-0.62, 0.04], [-0.78, -0.34], [-0.6, -0.86], [-0.2, -1.04], [0.3, -1], [0.72, -0.7], [0.8, -0.2], [0.6, 0.05]];
    ctx.save(); ctx.translate(sx, sy); ctx.globalAlpha = Math.min(1, e.st.freeze * 4); ctx.beginPath(); P.forEach(([a, b], i) => (i ? ctx.lineTo(a * w, b * h) : ctx.moveTo(a * w, b * h))); ctx.closePath();
    ctx.fillStyle = 'rgba(140,220,255,.5)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#e4f8ff'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(-0.6 * w, -0.3 * h); ctx.lineTo(-0.44 * w, -0.8 * h); ctx.lineTo(-0.28 * w, -0.86 * h); ctx.lineTo(-0.46 * w, -0.3 * h); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0.3 * w, -h); ctx.lineTo(0.12 * w, -0.56 * h); ctx.lineTo(0.6 * w, 0.02 * h); ctx.moveTo(0.12 * w, -0.56 * h); ctx.lineTo(-0.24 * w, -0.4 * h); ctx.stroke();
    ctx.restore();
  }
  function roots(ctx, sx, sy, e, t) {
    const w = Math.max(e.r, 24), h = e.h * 0.62; ctx.save(); ctx.translate(sx, sy); ctx.lineCap = 'round'; ctx.globalAlpha = Math.min(1, e.st.root * 4);
    for (const [col, lw] of [['#1d4a26', 9], ['#6fd06a', 4.5]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1, x = (i - 2) * w * 0.5, k = 0.72 + 0.28 * ((i * 7) % 3) / 2; ctx.moveTo(x, 4); ctx.bezierCurveTo(x + s * w * 0.9, -h * 0.28 * k, x - s * w * 0.8, -h * 0.6 * k, x + s * w * 0.35 + Math.sin(t * 3 + i) * 2, -h * k); } ctx.stroke(); }
    ctx.fillStyle = '#a6f08a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse((i - 1.5) * w * 0.6, -h * (0.3 + 0.14 * (i % 3)), 7, 3.6, i * 0.9, 0, G.TAU); ctx.fill(); }
    ctx.restore();
  }

  // ------------------------------------------------------------------ what is around the hero and on the ground
  // a soft cartoon cloud, drawn once
  let PUFF = null;
  function puffImg() {
    if (PUFF) return PUFF; PUFF = document.createElement('canvas'); PUFF.width = PUFF.height = 96; const c = PUFF.getContext('2d');
    const blob = (r, dx, dy, col) => { c.fillStyle = col; c.beginPath(); for (const [x, y, q] of [[0, 4, 26], [-17, 8, 17], [17, 8, 17], [-9, -13, 18], [12, -11, 17]]) { c.moveTo(48 + x + dx + q * r, 48 + y + dy); c.arc(48 + x + dx, 48 + y + dy, q * r, 0, G.TAU); } c.fill(); };
    blob(1.16, 0, 0, '#6a5a94'); blob(1.04, 0, 0, '#cfc2ea'); blob(0.84, -2, -4, '#f6f0ff');
    return PUFF;
  }
  function drawSmoke(ctx, W, zn) {
    const im = puffImg(), a = Math.min(1, zn.t * 4) * Math.min(1, (zn.life - zn.t) * 2);
    for (let i = 0; i < 14; i++) {
      const w = i * 2.4 + zn.t * (0.18 + 0.05 * (i % 3)), d = zn.r * (0.35 + 0.6 * ((i * 37) % 10) / 10), [sx, sy] = TS(W, zn.x + Math.cos(w) * d, zn.z + Math.sin(w) * d / 1.6, 20 + 26 * ((i * 13) % 5) / 4), r = 34 + 16 * ((i * 7) % 4) / 3 + 4 * Math.sin(zn.t * 2 + i);
      ctx.globalAlpha = 0.3 * a; ctx.drawImage(im, sx - r, sy - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
  }
  function drawSoft(ctx, W, zn, a) {                            // healing light, or the floor of a smoke cloud
    const [sx, sy] = TS(W, zn.x, zn.z), heal = zn.team === 'a', col = zn.col, R = zn.r;
    ctx.save(); ctx.translate(sx, sy); ctx.scale(1, 1 / 1.6);
    const g = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R); g.addColorStop(0, G.rgba(col, 0.1 * a)); g.addColorStop(0.85, G.rgba(col, 0.24 * a)); g.addColorStop(1, G.rgba(col, 0.02)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, G.TAU); ctx.fill();
    ctx.strokeStyle = G.rgba(col, 0.7 * a); ctx.lineWidth = 4; ctx.setLineDash([26, 16]); ctx.lineDashOffset = -zn.t * 26; ctx.beginPath(); ctx.arc(0, 0, R * 0.96, 0, G.TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    if (heal) { ctx.fillStyle = G.rgba('#c8ffd0', 0.9 * a); for (let i = 0; i < 6; i++) { const q = (zn.t * 0.55 + i / 6) % 1, b = i * 2.4, x = sx + Math.cos(b) * R * 0.6, y = sy + Math.sin(b) * R * 0.34 - q * 70, s = 7 * (1 - q); ctx.fillRect(x - s / 2, y - 1.5 * s, s, 3 * s); ctx.fillRect(x - 1.5 * s, y - s / 2, 3 * s, s); } }
  }
  function drawLava(ctx, W, zn, a) {
    const [sx, sy] = TS(W, zn.x, zn.z), R = zn.r * (0.75 + 0.25 * Math.min(1, zn.t * 5)), sd = zn.seed || (zn.seed = 1 + Math.random() * 9);
    const blob = (k, w) => { ctx.beginPath(); for (let i = 0; i <= 26; i++) { const t = i / 26 * G.TAU, r = R * k * (0.9 + 0.1 * Math.sin(t * 3 + sd) + 0.05 * Math.sin(t * 7 + sd * 2 + w)); ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r); } ctx.closePath(); };
    ctx.save(); ctx.globalAlpha = a; ctx.translate(sx, sy); ctx.scale(1, 1 / 1.6);
    blob(1.08, 0); ctx.fillStyle = 'rgba(60,14,6,.85)'; ctx.fill(); blob(0.94, zn.t * 2); ctx.fillStyle = '#e8420e'; ctx.fill(); blob(0.72, zn.t * 3); ctx.fillStyle = '#ff8a1e'; ctx.fill(); blob(0.42 + 0.05 * Math.sin(zn.t * 5), zn.t * 4); ctx.fillStyle = '#ffd84a'; ctx.fill();
    for (let i = 0; i < 5; i++) { const q = (zn.t * 1.1 + i * 0.2) % 1, b = i * 2.4 + sd, r = 11 * Math.sin(q * Math.PI); ctx.beginPath(); ctx.arc(Math.cos(b) * R * 0.55, Math.sin(b) * R * 0.55 - q * 26, r, 0, G.TAU); ctx.fillStyle = q > 0.75 ? 'rgba(255,240,170,.5)' : '#ffc23a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#a82a06'; ctx.stroke(); }
    ctx.restore();
  }
  // the shield that is still holding: a bubble, or slabs of rock circling the hero (one falls for every fifth lost)
  function drawShield(ctx, W, p, s, sx, sy, front) {
    const f = s.hp / s.max, cy = sy - p.h * 0.48;
    if (s.rock) {
      const n = Math.max(1, Math.ceil(f * 5));
      for (let i = 0; i < n; i++) { const a = W.t * 1.7 + i / n * G.TAU, z = Math.sin(a); if ((z > 0) !== front) continue; const x = sx + Math.cos(a) * 62, y = cy + z * 17 + Math.sin(W.t * 3 + i) * 5, k = 1 + 0.18 * z; ctx.save(); ctx.translate(x, y); ctx.rotate(0.12 * Math.sin(W.t + i)); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(-13, 24); ctx.lineTo(-15, -14); ctx.lineTo(-2, -29); ctx.lineTo(13, -16); ctx.lineTo(14, 20); ctx.closePath(); ctx.fillStyle = '#c08a4a'; ctx.fill(); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = '#4a2a10'; ctx.stroke(); ctx.fillStyle = '#ecc182'; ctx.beginPath(); ctx.moveTo(-11, 18); ctx.lineTo(-12, -13); ctx.lineTo(-2, -24); ctx.lineTo(-2, 21); ctx.fill(); ctx.restore(); }
      return;
    }
    const col = s.chill ? '#8ae0ff' : s.boom ? '#ff5a6e' : '#ffe08a', a = (0.35 + 0.45 * f) * (front ? 1 : 0.6);
    ctx.save(); ctx.translate(sx, cy);
    if (!front) { const g = ctx.createRadialGradient(0, -10, 20, 0, 0, 96); g.addColorStop(0, G.rgba(col, 0)); g.addColorStop(1, G.rgba(col, 0.4 * a)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 60, 92, 0, 0, G.TAU); ctx.fill(); }
    else { ctx.strokeStyle = G.rgba(col, a); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(0, 0, 60, 92, 0, 0, G.TAU); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * a).toFixed(2) + ')'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(0, 0, 50, 80, 0, Math.PI * 1.12, Math.PI * 1.42); ctx.stroke(); }
    ctx.restore();
  }
  // the log left behind by a body swap
  function drawLog(ctx, W, f, k) {
    const [sx, sy] = TS(W, f.x, f.z), drop = Math.min(1, f.t / 0.16);
    ctx.save(); ctx.globalAlpha = k < 0.78 ? 1 : (1 - k) / 0.22; ctx.translate(sx, sy - 6 - 26 * (1 - drop)); ctx.rotate(-0.16 + 0.22 * Math.sin(f.t * 26) * Math.exp(-f.t * 7));
    ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#2c160a'; ctx.fillStyle = '#8a5630'; ctx.beginPath(); ctx.moveTo(-27, -104); ctx.lineTo(-29, -4); ctx.quadraticCurveTo(0, 12, 29, -4); ctx.lineTo(27, -104); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a96e40'; ctx.fillRect(-22, -98, 13, 92); ctx.strokeStyle = 'rgba(44,22,10,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (const x of [-4, 8, 18]) { ctx.moveTo(x, -92 + x); ctx.lineTo(x + 2, -20 + x); } ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = '#2c160a'; ctx.fillStyle = '#e2b57a'; ctx.beginPath(); ctx.ellipse(0, -104, 27, 11, 0, 0, G.TAU); ctx.fill(); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#a5703c'; for (const r of [17, 9]) { ctx.beginPath(); ctx.ellipse(0, -104, r, r * 0.42, 0, 0, G.TAU); ctx.stroke(); }
    ctx.fillStyle = '#c4202e'; ctx.fillRect(-29, -62, 58, 9); ctx.fillStyle = '#ffe08a'; ctx.fillRect(4, -60, 15, 27); ctx.strokeStyle = '#7a2410'; ctx.strokeRect(4, -60, 15, 27);
    ctx.restore();
  }
  // the name of a reaction in its two elements' colours, with their badges on both sides
  function drawReactionName(ctx, n, sx, sy) {
    const pop = n.t < 0.14 ? 1.7 - 5 * n.t : 1; ctx.save(); ctx.translate(G.clamp(sx, 110, V.w - 110), Math.max(74, sy)); ctx.scale(pop, pop);
    ctx.font = '800 ' + n.size + 'px "Sarabun", sans-serif'; ctx.textAlign = 'center'; const w = ctx.measureText(n.text).width, g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    g.addColorStop(0, G.mix(n.col2, '#ffffff', 0.25)); g.addColorStop(1, G.mix(n.col, '#ffffff', 0.25)); ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(24,8,32,.92)'; ctx.strokeText(n.text, 0, 0); ctx.fillStyle = g; ctx.fillText(n.text, 0, 0);
    if (n.pair) { const s = 26; ctx.drawImage(G.badge(G.RX_ICON[n.pair[0]], n.col2), -w / 2 - s - 5, -n.size * 0.36 - s / 2, s, s); ctx.drawImage(G.badge(G.RX_ICON[n.pair[1]], n.col), w / 2 + 5, -n.size * 0.36 - s / 2, s, s); }
    ctx.restore();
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
      // a hit whitens small monsters fully, big ones only half: a whole screen of white would be hard on the eyes
      const fr = Math.floor(e.frame) % G.MON_FRAMES, soft = e.heavy && e.flash > 0, sp = G.monSprite(e.look, e.px, fr, e.flash > 0 && !soft);
      if (e.flinch > 0) e.flinch -= W.dt;
      ctx.translate(sx - (e.flinch > 0 ? e.face * 6 : 0), sy);
      if (e.flinch > 0) ctx.scale(1.06, 0.94);
      if (e.face < 0) ctx.scale(-1, 1);
      ctx.rotate(lean); ctx.scale(1 + (1 - squash) * 0.3, squash);
      if (e.windup > 0) { ctx.shadowColor = 'rgba(255,60,40,.9)'; ctx.shadowBlur = 14; }
      ctx.drawImage(sp.c, -sp.ox, -sp.oy);
      ctx.shadowBlur = 0;
      if (soft) { const w = G.monSprite(e.look, e.px, fr, true); ctx.globalAlpha = alpha * 0.4; ctx.drawImage(w.c, -w.ox, -w.oy); ctx.globalAlpha = alpha; }
      if (e.shieldUp) { ctx.strokeStyle = 'rgba(160,220,255,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -e.h * 0.5, e.h * 0.6, 0, G.TAU); ctx.stroke(); }
      if (e.immune > 0) { ctx.fillStyle = 'rgba(180,230,255,.25)'; ctx.beginPath(); ctx.arc(0, -e.h * 0.5, e.h * 0.65, 0, G.TAU); ctx.fill(); }
    }
    ctx.restore();
    if (e.dead) return;
    if (e.st.freeze > 0) iceBlock(ctx, sx, sy, e);
    if (e.st.root > 0) roots(ctx, sx, sy, e, W.t);
    // bars and names
    const top = sy - e.h - 14;
    if (e.kind === 'elite' || e.kind === 'miniboss') {
      ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)';
      const nm = e.name + (e.eliteNames && e.eliteNames.length ? ' · ' + e.eliteNames.join(' ') : '');
      ctx.strokeText(nm, sx, top - 12); ctx.fillStyle = e.kind === 'elite' ? '#ffb84a' : '#ff8a5a'; ctx.fillText(nm, sx, top - 12);
      bar(ctx, sx - 50, top - 6, 100, 7, e.hp / e.maxHp, '#ff5a4a');
    } else if (!e.boss && e.hp < e.maxHp) bar(ctx, sx - 22, top, 44, 5, e.hp / e.maxHp, '#ff5a4a');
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
    } else if (f.kind === 'puff') {
      const [sx, sy] = TS(W, f.x, f.z, 70), im = puffImg();
      for (let i = 0; i < 7; i++) { const a = i / 7 * G.TAU + 0.4, d = 14 + 54 * G.easeOut(k), r = 30 * (0.6 + 0.6 * G.easeOut(k)); ctx.globalAlpha = 0.85 * (1 - k * k); ctx.drawImage(im, sx + Math.cos(a) * d - r, sy + Math.sin(a) * d * 1.15 - r, r * 2, r * 2); }
      ctx.globalAlpha = 1;
    } else if (f.kind === 'log') drawLog(ctx, W, f, k);
    else if (f.kind === 'ring') {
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
      // between the left edge and the buttons at the top right, in the middle when there is room
      const free = G.UI && G.UI.hudRef && G.UI.hudRef.free || V.w, w = Math.min(560, free - 60), x = Math.min((V.w - w) / 2, Math.max(24, free - w - 24)), y = 22, mid = x + w / 2;
      ctx.fillStyle = 'rgba(10,6,16,.7)'; ctx.fillRect(x - 6, y - 6, w + 12, 40);
      bar(ctx, x, y + 14, w, 14, b.hp / b.maxHp, b.enraged ? '#ff2a2a' : '#e8463a');
      ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9c8';
      ctx.fillText(b.name + '  Lv ' + b.L + (b.enraged ? '  · คลั่ง' : ''), mid, y + 8);
      badges(ctx, W, b, mid, y + 50, 26);
    }
    if (W.kind === 'dummy' && W.meter.length > 1) {
      const a = W.meter[0], b = W.meter[W.meter.length - 1], dps = (b[1] - a[1]) / Math.max(0.5, b[0] - a[0]);
      const rx = W._rxl || (W._rxl = G.reactionsOf(W.player.st.cfg.gems));
      ctx.fillStyle = 'rgba(10,6,16,.72)'; ctx.beginPath(); ctx.roundRect(14, 12, 470, 100, 12); ctx.fill();
      ctx.font = 'bold 21px "Sarabun", sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9a8';
      ctx.fillText('ดาเมจต่อวิ (10 วิล่าสุด): ' + G.fmt(dps), 28, 40);
      ctx.fillStyle = '#d8d0ee'; ctx.font = '18px "Sarabun", sans-serif';
      ctx.fillText('ตัวเลขในหน้าสกิล: เป้าเดียว ' + G.fmt(W.player.st.dps) + ' · ฝูง ' + G.fmt(W.player.st.dpsPack), 28, 67);
      ctx.fillStyle = rx.length ? '#fff2a0' : '#b8aecb';
      ctx.fillText(rx.length ? 'คอมโบธาตุที่บิ้วนี้ทำได้: ' + rx.map(r => r.name).join(' ') : 'บิ้วนี้ยังไม่มีคอมโบธาตุ', 28, 95, 440);
    }
    if (W.kind === 'pit') {
      ctx.font = 'bold 20px "Sarabun", sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 4;
      const left = Math.max(0, W.timeLimit - W.t), pt = 'หลุมดาวตก ระดับ ' + W.pitTier + ' · เหลือ ' + Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0');
      ctx.strokeText(pt, 20, 34); ctx.fillText(pt, 20, 34);
      bar(ctx, 20, 44, 300, 10, W.guardian ? 1 : W.bar / W.barNeed, '#c8a0ff');
    }
    if (W.kind === 'floor') {
      const done = W.encounters.filter(e => e.done).length, n = W.encounters.length;
      ctx.font = 'bold 20px "Sarabun", sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 4;
      ctx.strokeText('ชั้น ' + W.floor + ' · กวาดล้าง ' + done + '/' + n, 20, 34); ctx.fillText('ชั้น ' + W.floor + ' · กวาดล้าง ' + done + '/' + n, 20, 34);
      const x0 = 20, w = 260; bar(ctx, x0, 44, w, 8, W.player ? W.player.x / W.length : 0, '#ffd23a');
      for (const e of W.encounters) { ctx.fillStyle = e.done ? '#6f6' : e.elite ? '#ffb84a' : e.mini ? '#ff6a4a' : '#ccc'; ctx.fillRect(x0 + e.x / W.length * w - 2, 41, 4, 14); }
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
