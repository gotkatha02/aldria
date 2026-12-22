// plug.js — เสียบเข้าเกมจริง: อ่าน W.warns W.zones W.proj และท่าที่มอนกำลังทำ แล้วส่งให้ foefx.js วาด   ไม่แตะกติกาเกมเลย
// 58_draw.js เรียก  FX.frame(W, dt) FX.ground(g) FX.actors() FX.mobBack/mobFront(g, e, sx, sy, s) FX.top(g)
// ท่าที่เกมไม่มีวงเตือนให้ (คลื่น ยิงพัด โฉบ เรียกพวก ซ่อม ลูกซอง รัวปืน หุ่นเชิด เพลงเสน่ห์ ตั้งโล่) อ่านจาก e.view.st แล้ววาดวงให้เอง
(function (root) {
  const A = root.AldriaFoeFx, { cos, sin, PI, min, max, abs, hypot, atan2, floor } = Math, cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  A.plug = function (G, R0) {
    const fx = A.create(), M = root.AldriaMaps; let R = R0, W = null, shots = new Map(), pigs = new Map(), seen = new Set(); fx.M.clear();
    const reach = (x, y, a, b) => W && W.map ? M.sweep(W.map, x, y, a, b, 0, true) : hypot(a - x, b - y);
    const moveOf = e => { const s = e && e.view && e.view.st; return s && s.mv && (s.clip === 'windup' || s.clip === 'attack') ? s : null; }, keyOf = s => s && s.mv.key ? String(s.mv.key).replace(/^boss:/, '') : '';
    const from = e => ({ x: e.x, y: e.z, z: e.h * 0.62 }), name = e => (e.mon ? e.mon.name : e.name) || '';
    const near = (v, a) => abs(v - a) < 0.02;

    // ---------- วงเตือนหนึ่งวงของเกม เป็นวงแบบไหนของใบนี้  อ่านครั้งเดียวตอนเห็นครั้งแรก
    function classify(w) {
      const e = w.src, st = moveOf(e), k = keyOf(st);
      if (w.breath) return 'ลมหายใจลาวา'; if (w.shape === 'room') return 'ดาวที่ร่วงหล่น';
      if (w.shape === 'circle') { if (!e && w.r === 75 && near(w.tele, 1.5)) return 'mod:frozen'; if (!e && w.r === 80 && near(w.tele, 1)) return 'mod:mortar'; if (w.r === 150 && near(w.tele, 1.5)) return 'mod:molten'; if (w.r === 90 && near(w.tele, 0.7)) return 'coinbomb'; if (w.r === 95 && k === 'กระทืบภูเขาไฟ') return 'geyser'; if (e && e.role === 'ระเบิด') return 'bomb'; if (w.r === 130 && near(w.tele, 0.25)) return 'shield'; }
      if (w.shape === 'line' && w.len === 840 && w.wid === 90) return 'ฟันแสงกากบาท'; if (w.shape === 'line' && w.wid === 46 && !w.dmg) return 'aim'; if (w.shape === 'cone' && w.dodgeable) return 'swing';
      if (A.LOOK[k]) return k; return w.shape === 'circle' ? 'slam' : w.shape === 'cone' ? 'swing' : 'charge';
    }
    function make(w) {
      const e = w.src, key = classify(w), L = A.lookOf(key, { mon: e && name(e), el: w.el }) || {}, el = L.el || w.el || (e && e.element); w.fxKey = key;
      const q = { x: w.x, y: w.z, r: w.r, r0: w.r0, angle: w.ang || 0, len: w.len, wid: w.wid, half: w.half, shape: w.shape, dur: w.tele, t: w.t, k: 0, left: w.tele, seed: floor(abs(w.x * 7 + w.z * 3)) % 997, el, element: el, status: L.icon, lethal: w.lethal || w.breath, breath: w.breath, omen: L.omen, mark: L.mark, move: key, from: e ? from(e) : null, er: e ? e.r : 30, hit: L.hit ? { kind: L.hit, style: L.style, el, pin: L.pin } : null, pool: !!L.leave, safe: w.safe ? w.safe.map(s => ({ x: s.x, y: s.z, r: s.r })) : null };
      if (!q.from && (key === 'mod:mortar' || key === 'mod:frozen')) { const o = W.ents.filter(o => !o.dead && o.mods && o.mods.includes(key.slice(4))).sort((a, b) => hypot(a.x - w.x, a.z - w.z) - hypot(b.x - w.x, b.z - w.z))[0]; if (o) q.from = { x: o.x, y: o.z, z: o.h + 40 }; }
      if (w.breath) q.poly = A.rays(q, reach);
      // ฟันกากบาทของเกมคือเส้นสองเส้น: รวมเป็นรูปเดียว อีกเส้นไม่ต้องวาด
      if (key === 'ฟันแสงกากบาท') { const mate = W.warns.find(o => o !== w && o.fq && o.fxKey === key && o.src === e && near(o.t, w.t) && !o.fq.skip); if (mate) q.skip = true; else { q.shape = 'cross'; q.x = w.x + cos(w.ang) * 420; q.y = w.z + sin(w.ang) * 420; q.angle = w.ang - PI / 4; q.len = 420; } }
      if (key === 'swing') q.hit = { kind: 'claw', n: e && /กรงเล็บ|หมี|หมูป่า|กระทิง|ราชสีห์|จิ้งจอก/.test(name(e)) ? 3 : 1, el };
      return q;
    }
    // วงที่ใบนี้เติมให้ท่าที่เกมไม่ได้เตือนบนพื้น  อยู่ได้เท่าที่มอนยังง้างอยู่
    function extra(e, p, L) {
      const st = moveOf(e), k = keyOf(st); if (!st || st.clip !== 'windup' || !st.dur) { e.fq = null; return; } if (!/^(wave|fan|swoop|summon|heal|ยิงลูกซองนอนอยู่|รัวปืนสองมือ|ร้อยเส้นด้าย)$/.test(k)) return;
      const id = k + st.dur, tk = cl(st.t / st.dur, 0, 0.999), a = e.dir; let q = e.fq; if (!q || q.id !== id || st.t < q.t0) { const S = A.lookOf(k, { el: e.element }) || {}; q = e.fq = { id, move: k, seed: e.id % 97, el: e.element, status: S.icon, dur: st.dur, er: e.r, from: from(e), mark: S.mark, omen: null }; if (!/^(summon|heal|ร้อยเส้นด้าย)$/.test(k) && G.sfxAt) G.sfxAt(W, e.boss && st.dur >= 0.8 ? 'warn_boss' : 'warn', e, { dur: st.dur }); }
      q.t0 = st.t; q.t = st.t; q.k = tk; q.left = st.dur - st.t; q.x = e.x; q.y = e.z; q.angle = a; const put = o => L.push(Object.assign({}, q, o));
      if (k === 'wave') put({ shape: 'line', len: 660, wid: 72 }); else if (k === 'fan') put({ shape: 'fan', n: 3, spread: 0.26, len: 640, wid: 36, r0: e.r }); else if (k === 'swoop') put({ shape: 'circle', x: p.x, y: p.z, r: 66 });
      else if (k === 'ยิงลูกซองนอนอยู่' || k === 'รัวปืนสองมือ') put({ shape: 'fan', n: 5, spread: 0.2, len: 820, wid: 34, r0: e.r });
      else if (k === 'heal') put({ shape: 'spot', harmless: 1, r: 160, omen: 'healring' }); else if (k === 'summon') { for (let i = 0; i < 2; i++) { const b = i * PI + 0.6; put({ shape: 'spot', harmless: 1, omen: 'portal', r: 46, x: e.x + cos(b) * (e.r + 66), y: e.z + sin(b) * (e.r + 66) }); } }
      else for (let i = 0; i < 5; i++) { const b = i / 5 * 2 * PI; put({ shape: 'spot', harmless: 1, omen: 'portal', r: 44, x: p.x + cos(b) * 230, y: p.z + sin(b) * 230 }); }
    }
    const lookOf = e => { const L = e.fxl || (e.fxl = { seed: (e.id || 1) * 0.73 % 6 }); L.r = e.r; L.h = e.h; L.t = W.t + L.seed; L.face = cos(e.dir || 0) < 0 ? -1 : 1; L.up = e.immune > 0 || e.shieldUp; L.hp = e.hp / e.maxHp; L.stack = e.eaten || 0; L.sing = e.singing > 0; L.guard = !!e.guarded; L.pull = e.m_vortex !== undefined && e.m_vortex < 0.6; return L; };
    // ม็อดของตัวนี้ รวมม็อดบาปถ้าเกมใส่มา (e.sin หรือชื่อใน e.mods)
    // ร่างกระจกของงู ถือเศษกระจก  กระทิงเลือดต่ำกว่าครึ่ง ไฟลุกท่วมหลัง
    const modsOf = e => { const rage = e.boss && e.hp < e.maxHp * 0.5 && (/กระทิงซามูไร/.test(name(e)) || (e.lend || []).includes('bull')), n = (e.mods ? e.mods.length : 0) + (e.sinMod ? 100 : 0) + (rage ? 1000 : 0) + (e.mirror ? 1e4 : 0); let K = e.fxm; if (!K || K.n !== n) { K = e.fxm = (e.mods || []).concat(e.sinMod || [], rage ? 'เดือดดาล' : [], e.mirror ? 'ลอกเลียน' : []).map(A.mods.key).filter(Boolean); K.n = n; } return K; };

    const api = {
      fx, classify, stats: { moves: new Set(), hits: new Set(), mods: new Set(), haz: new Set(), shots: new Set(), pairs: new Set() },      // เห็นอะไรไปแล้วบ้าง ไว้ให้เทสต์อ่าน
      use(r) { R = r; },
      // ครั้งเดียวต่อเฟรม ก่อนวาดแมพ
      frame(w, dt) {
        if (W !== w) { W = w; fx.clear(); shots = new Map(); pigs = new Map(); seen = new Set(); } fx.calm = !!G.calm; fx.detail = G.thrift ? 0 : 2; fx.update(max(0, dt)); fx.t = W.t; const S = api.stats, p = W.player, F = fx.feed = { warns: [], haz: [], shots: [], breaths: [], songs: [], safe: [] };
        for (const n of W.warns) {
          const q = n.fq || (n.fq = make(n)); if (q.skip) continue; q.t = n.t; q.k = cl(n.t / n.tele, 0, 1); q.left = n.tele - n.t; if (n.src && !n.src.dead && q.shape === 'circle' && q.move === 'shield') { q.x = n.x; q.y = n.z; }
          if (!n.fired) { F.warns.push(q); S.moves.add(q.move); if (!q.told) { q.told = true; if (n.src) S.pairs.add(name(n.src) + '|' + q.move); } } else if (!q.did) { q.did = true; if (n.t >= n.tele - 0.001) { fx.land(q); if (q.hit) S.hits.add(q.hit.kind); } }
        }
        for (const z of W.zones) if (z.team === 'm') { const h = z.fq || (z.fq = { kind: z.el === 'พิษ' ? (/c8e070/i.test(z.col || '') ? 'spore' : 'poison') : z.el === 'ไฟ' ? 'fire' : 'poison', seed: floor(abs(z.x * 3 + z.z * 7)) % 991 }); h.x = z.x; h.y = z.z; h.r = z.r; h.t = z.t; h.dur = z.life; F.haz.push(h); S.haz.add(h.kind); }
        for (const c of W.cages || []) { const h = c.fq || (c.fq = { kind: 'cage', seed: floor(abs(c.x)) % 97 }); h.x = c.x; h.y = c.z; h.r = c.r; h.t = W.t - c.t0; h.dur = c.until - c.t0; if (h.t < h.dur) F.haz.push(h); S.haz.add('cage'); }
        // ลูกยิง: ลูกที่หายไปจากเกม = โดนหรือหมดระยะ ให้แตกตรงนั้น
        const now = new Map(); for (const q of W.proj) if (q.team === 'm' && !q.vfx) { let s = shots.get(q); if (!s) s = { kind: q.kind === 'mon' ? (/ffd24a/i.test(q.col || '') ? 'bullet' : 'mon') : q.kind, el: q.kind === 'spark' ? 'สายฟ้า' : q.el || 'กายภาพ', r: q.r }; s.x = q.x; s.y = q.z; s.z = q.y; s.vx = q.vx; s.vy = q.vz; s.t = q.t; now.set(q, s); F.shots.push(s); S.shots.add(s.kind + ':' + s.el); }
        for (const [q, s] of shots) if (!now.has(q)) fx._pop(s); shots = now;
        if (W.breath) { const b = W.breath, q = b.fq || (b.fq = { x: b.x, y: b.z, angle: b.ang, half: b.half, len: 1500, dur: 2 }); if (!q.poly) q.poly = A.rays(q, reach); q.t = W.t - b.t0; if (q.t < q.dur) F.breaths.push(q); S.hits.add('breath'); }
        if (W.safeSpots) for (const s of W.safeSpots) F.safe.push({ x: s.x, y: s.z, r: s.r, bell: s.r > 100 });
        const boss = W.boss && !W.boss.dead ? W.boss : null; let puppets = null;
        for (const e of W.ents) {
          if (e.team !== 'm') continue; const nm = name(e);
          if (e.dead) { if (!e.fxDead) { e.fxDead = true; if (e.skills && e.skills.some(s => s.key === 'split') && !e.minion && e.view) { fx.hit({ kind: 'split', x: e.x, y: e.z, r: e.r, el: e.element }); S.moves.add('split'); S.pairs.add(nm + '|split'); } } continue; }
          // ตัวที่เพิ่งถูกเรียกออกมา
          if (e.minion && !seen.has(e)) { seen.add(e); if (e.wait > 0) { fx.hit({ kind: 'portal', x: e.x, y: e.z, r: max(40, e.r * 1.4), el: 'มืด' }); S.hits.add('portal'); } if (boss && boss.pigs && boss.pigs.includes(e)) pigs.set(e, W.t); }
          const n0 = F.warns.length; extra(e, p, F.warns); if (F.warns.length > n0) { S.moves.add(e.fq.move); if (!e.fq.told) { e.fq.told = true; S.pairs.add(nm + '|' + e.fq.move); } }
          const st = moveOf(e), k = keyOf(st); if (st && st.clip === 'attack' && e.fxA !== st) { e.fxA = st; const R1 = { swoop: 'feathers', heal: 'heal' }[k]; if (R1) { fx.hit({ kind: R1, x: k === 'swoop' ? p.x : e.x, y: k === 'swoop' ? p.z : e.z, r: k === 'heal' ? 90 : 60, el: e.element }); S.hits.add(R1); } if (k === 'ยิงลูกซองนอนอยู่') fx.hit({ kind: 'muzzle', x: e.x + cos(e.dir) * e.r, y: e.z + sin(e.dir) * e.r, r: 40, angle: e.dir, z: 60 }); }
          if (e.sprint > 1.5) { if (!e.fxT) { e.fxT = true; if (e.skills && e.skills.some(s => s.key === 'fire_trail')) { S.moves.add('fire_trail'); S.pairs.add(nm + '|fire_trail'); } } } else e.fxT = false;
          // มุดอยู่ใต้ดิน: หลุมที่มุดลงไปค้างไว้ และหลุมใหม่ตอนโผล่
          if (e.hidden && !e.fxHole && k !== 'hollow') { e.fxHole = fx.hazard({ kind: 'hole', x: e.x, y: e.z, r: e.r * 0.9 + 6, dur: 6 }); S.haz.add('hole'); } else if (!e.hidden && e.fxHole) { e.fxHole.q.dur = min(e.fxHole.q.dur, e.fxHole.q.t + 1); e.fxHole = null; fx.hazard({ kind: 'hole', x: e.x, y: e.z, r: e.r * 0.9 + 6, dur: 1.4 }); }
          // ตั้งโล่ 3 วิแล้วกระแทก: บอกวงล่วงหน้าตั้งแต่ยกโล่
          if (e.shieldUp) { if (e.fxSh === undefined || e.fxSh < 0) e.fxSh = W.t; const t = W.t - e.fxSh; F.warns.push({ shape: 'circle', x: e.x, y: e.z, r: 130, t, k: cl(t / 3.25, 0, 0.93), left: max(0.25, 3.25 - t), el: e.element, status: 'โล่', seed: e.id % 91, move: 'shield' }); S.moves.add('shield'); S.pairs.add(nm + '|shield'); } else e.fxSh = -1;
          if (e.singing > 0) { const n = e.fxSong || (e.fxSong = { t: 0, dur: 3, seed: 1 }); n.x = e.x; n.y = e.z; n.r = e.r + 46; n.h = e.h; n.t = 3 - e.singing; n.tx = p.pull ? p.x : undefined; n.ty = p.z; F.songs.push(n); S.moves.add('เพลงเสน่ห์'); S.pairs.add(nm + '|เพลงเสน่ห์'); } else if (e.fxSong) { fx.hit({ kind: 'hearts', x: e.x, y: e.z, r: 80, el: 'ราคะ' }); e.fxSong = null; }
          if (e.boss && !e.decoy && (/หมีนายอำเภอหลับใหล/.test(nm) || (e.lend || []).includes('bear'))) { F.haz.push({ kind: 'sleep', x: e.x, y: e.z, r: 600, t: W.t, dur: 1e9, seed: 3, a: min(1, (W.slowAura || 0) / 0.4) }); S.haz.add('sleep'); }
          if (boss && e.minion && nm === 'หุ่นอัศวินไร้หน้า' && e.ttl > 0 && /งูเชิดหุ่น/.test(name(boss))) (puppets = puppets || []).push({ x: e.x, y: e.z, h: e.h });
          for (const m of modsOf(e)) S.mods.add(m);
        }
        for (const [e, t0] of pigs) if (e.dead || W.t - t0 > 12) pigs.delete(e); else if (W.t - t0 > 4) { const u = (W.t - t0 - 4) / 8; F.warns.push({ shape: 'spot', harmless: 1, omen: 'bite', x: e.x, y: e.z + 2, r: e.r * 1.25, k: min(0.999, u), t: W.t, left: 12 - (W.t - t0), seed: 2 }); S.haz.add('bite'); }
        if (puppets && boss) { const n = boss.fxStr || (boss.fxStr = { str: 1, t: 0, dur: 1e9 }); n.x = boss.x; n.y = boss.z; n.h = boss.h; n.P = puppets; n.t += max(0, dt); F.songs.push(n); S.moves.add('ร้อยเส้นด้าย'); } else if (boss) boss.fxStr = null;
        // เหรียญที่คางคกทำร่วง: เลือดต่ำกว่า 30% แล้วจะระเบิดเมื่อครบ 8 วิ
        if (boss && /คางคก/.test(name(boss)) || boss && boss.lend && boss.lend.includes('toad')) for (const l of W.loot) if (l.spilt && !l.taken && l.t > 0.2) { const live = boss.hp / boss.maxHp < 0.3, t = W.t - l.spilt; F.haz.push({ kind: 'coins', x: l.x, y: l.z, r: 90, t: live ? min(7.9, t) : 0.5 + (t % 1) * 0.1, dur: 8, seed: 1 }); S.haz.add('coins'); }
        const vr = W.map && W.map.mechanics && W.map.mechanics.visionRadius; if (vr && boss) { F.haz.push({ kind: 'mist', x: p.x, y: p.z, r: vr * 0.8, t: W.t, dur: 1e9, seed: 5, a: 0.8 }); S.haz.add('mist'); }
      },
      ground(g) { fx.ground(g, R.ox, R.oy, R.s); g.setTransform(R.s, 0, 0, R.s, 0, 0); if (W) for (const e of W.ents) if (!e.dead && !e.hidden && e.team === 'm' && e.los !== false) { const K = modsOf(e); if (K.length) { g.save(); g.setTransform(R.s, 0, 0, R.s, R.ox + e.x * R.s, R.oy + e.z * 0.5 * R.s); g.lineJoin = g.lineCap = 'round'; A.mods.draw(g, K, lookOf(e), 'floor', fx.view); g.restore(); } } },
      actors: () => fx.actors(),
      mobBack(g, e, x, y, s) { layer(g, e, x, y, s, 'back'); }, mobFront(g, e, x, y, s) { layer(g, e, x, y, s, 'front'); },
      top(g) { fx.top(g, R.ox, R.oy, R.s); for (const e of W.ents) if (!e.dead && !e.hidden && e.team === 'm' && e.los !== false) { const K = modsOf(e); if (K.length && K.some(k => A.MOD[k].top)) { g.save(); g.setTransform(R.s, 0, 0, R.s, R.ox + e.x * R.s, R.oy + e.z * 0.5 * R.s); g.lineJoin = g.lineCap = 'round'; A.mods.draw(g, K, lookOf(e), 'top', fx.view); g.restore(); } } },
    };
    function layer(g, e, x, y, s, l) { const K = modsOf(e), up = (e.immune > 0 || e.shieldUp) && !K.includes('shielded'), nap = e.sleeping > 0; if (!K.length && !up && !nap) return; const m = lookOf(e); g.save(); g.setTransform(s, 0, 0, s, x, y); g.lineJoin = g.lineCap = 'round'; const o = fx.view || { t: W.t, calm: false, detail: 2 }; if (K.length) A.mods.draw(g, K, m, l, o); if (up) A.mods.dome(g, m, l === 'front'); if (nap && l === 'front') A.MOD['ง่วงงุน'].front(g, m, o); g.restore(); }
    return api;
  };
})(typeof self !== 'undefined' ? self : globalThis);
