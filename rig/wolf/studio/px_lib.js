// px_lib.js — the pixelfx effect library inside the Pose Studio.
// px_fx.js holds pixelfx's effects (https://github.com/patch-gg/pixelfx, MIT) drawn by our toon core
// (work/pxtoon): the same motion, timing and physics, painted as smooth flat-colour cartoon shapes.
// This file adds the recipe layer type 'px' to vfx.js, gives every effect a Thai name, and decides where it
// stands (on the hero, on a target, flying between them, over the whole scene) and which move the hero plays.
(function (root) {
  'use strict';
  const PX = root.PXFX, V = root.VFX;
  if (!PX || !V || !V.TY) return;
  const C = PX.core, M = V.M || 240;

  const CATS = [
    ['melee', 'ระยะประชิด'], ['impacts', 'โดนตี'], ['moves', 'ท่าเต็ม'], ['fire', 'ไฟ'], ['ice', 'น้ำแข็ง'], ['lightning', 'สายฟ้า'],
    ['water', 'น้ำ'], ['nature', 'ธรรมชาติ'], ['holy', 'แสง'], ['shadow', 'เงา'], ['arcane', 'เวท'], ['explosions', 'ระเบิด'],
    ['projectiles', 'กระสุน'], ['spawn', 'เกิด · ตาย'], ['weather', 'สภาพอากาศ'],
  ];
  const TH = {
    'arcane/arcane-beam': 'ลำแสงเวท', 'arcane/arcane-missiles': 'กระสุนเวทนำวิถี', 'arcane/arcane-orb': 'ลูกแก้วเวท', 'arcane/blink-in': 'วาร์ปมา',
    'arcane/blink-out': 'วาร์ปหาย', 'arcane/magic-circle-cast': 'วงเวทร่าย', 'arcane/mana-burst': 'มานาระเบิด', 'arcane/portal': 'ประตูมิติ',
    'arcane/rune-circle': 'วงอักษรรูน', 'arcane/spell-charge': 'ชาร์จเวท', 'arcane/star-fall': 'ดาวตกถล่ม', 'arcane/time-stop': 'หยุดเวลา',
    'explosions/barrel-explosion': 'ถังระเบิด', 'explosions/big-explosion': 'ระเบิดใหญ่', 'explosions/cartoon-pow': 'ตูม! แบบการ์ตูน', 'explosions/dirt-explosion': 'ระเบิดดินกระจาย',
    'explosions/firework-burst': 'พลุแตก', 'explosions/firework-rocket': 'จรวดพลุ', 'explosions/grenade': 'ระเบิดมือ', 'explosions/implosion': 'ยุบตัวแล้วระเบิด',
    'explosions/nuke': 'ระเบิดดอกเห็ด', 'explosions/plasma-explosion': 'ระเบิดพลาสมา', 'explosions/small-explosion': 'ระเบิดเล็ก', 'explosions/smoke-bomb': 'ระเบิดควัน',
    'fire/brazier': 'กระถางไฟ', 'fire/campfire': 'กองไฟ', 'fire/candle': 'เทียน', 'fire/fire-breath': 'พ่นไฟ', 'fire/fire-ring': 'วงแหวนไฟ', 'fire/fire-tornado': 'พายุไฟ',
    'fire/fireball': 'ลูกไฟ', 'fire/flame-pillar': 'เสาไฟ', 'fire/flamethrower': 'ไฟพ่นต่อเนื่อง', 'fire/meteor': 'อุกกาบาต', 'fire/spirit-flame': 'ไฟวิญญาณ', 'fire/torch': 'คบเพลิง',
    'holy/blessing': 'พรศักดิ์สิทธิ์', 'holy/divine-shield': 'โล่ศักดิ์สิทธิ์', 'holy/feather-burst': 'ขนนกแสงแตก', 'holy/halo': 'วงแหวนเทวดา', 'holy/heal-aoe': 'ฮีลวงกว้าง',
    'holy/heal': 'ฮีล', 'holy/holy-pillar': 'เสาแสง', 'holy/resurrection': 'คืนชีพ', 'holy/smite': 'ทัณฑ์สวรรค์', 'holy/sunburst': 'ตะวันฉาย',
    'ice/blizzard-vortex': 'พายุหิมะหมุน', 'ice/freeze': 'แช่แข็ง', 'ice/frost-breath': 'ลมหายใจน้ำแข็ง', 'ice/frost-nova': 'ระเบิดน้ำแข็งรอบตัว', 'ice/ice-crystal': 'ผลึกน้ำแข็ง',
    'ice/ice-lance': 'หอกน้ำแข็ง', 'ice/ice-shatter': 'น้ำแข็งแตกกระจาย', 'ice/ice-spikes': 'หนามน้ำแข็งพุ่ง', 'ice/icicle-fall': 'แท่งน้ำแข็งร่วง', 'ice/snowflake-burst': 'เกล็ดหิมะแตก',
    'impacts/blunt-hit': 'ทุบโดน', 'impacts/bullet-impact': 'กระสุนกระทบ', 'impacts/crit-hit': 'คริติคอล', 'impacts/ground-slam': 'ทุบพื้น', 'impacts/heavy-landing': 'ลงพื้นหนัก',
    'impacts/hit-flash': 'แฟลชโดนตี', 'impacts/hit-spark': 'ประกายโดนตี', 'impacts/impact-frame': 'เฟรมกระแทก', 'impacts/parry': 'ปัดป้อง', 'impacts/ricochet': 'กระสุนแฉลบ', 'impacts/shield-block': 'โล่รับ',
    'lightning/ball-lightning': 'ลูกบอลสายฟ้า', 'lightning/chain-lightning': 'สายฟ้าลูกโซ่', 'lightning/charge-up': 'ชาร์จไฟฟ้า', 'lightning/electrified': 'ไฟช็อต',
    'lightning/lightning-strike': 'ฟ้าผ่า', 'lightning/plasma-ball': 'ลูกแก้วพลาสมา', 'lightning/spark-arc': 'ประกายไฟฟ้า', 'lightning/storm-cloud': 'เมฆพายุ',
    'lightning/tesla-coil': 'ขดลวดสายฟ้า', 'lightning/thunderclap': 'ฟ้าคำราม', 'lightning/zap-hit': 'ช็อตโดน',
    'melee/claw-swipe': 'ข่วน', 'melee/dagger-flurry': 'มีดรัว', 'melee/double-slash': 'ฟันคู่', 'melee/hammer-smash': 'ทุบค้อน', 'melee/heavy-cleave': 'ฟันหนัก',
    'melee/scythe-reap': 'เคียวเกี่ยว', 'melee/spear-sweep': 'กวาดหอก', 'melee/spin-slash': 'ฟันหมุน', 'melee/sword-slash': 'ฟันดาบ', 'melee/thrust': 'แทง',
    'melee/uppercut': 'ฟันเสย', 'melee/whip-crack': 'แส้ฟาด',
    'moves/arrow-shot': 'ยิงธนู', 'moves/dash-strike': 'พุ่งฟัน', 'moves/earth-stomp': 'กระทืบพื้น', 'moves/fireball-throw': 'ขว้างลูกไฟ', 'moves/ground-pound': 'กระโดดทุบพื้น',
    'moves/holy-smite': 'ทัณฑ์แสง', 'moves/ice-lance-throw': 'ขว้างหอกน้ำแข็ง', 'moves/lightning-call': 'เรียกฟ้าผ่า', 'moves/meteor-call': 'เรียกอุกกาบาต',
    'moves/pistol-shots': 'ยิงปืนรัว', 'moves/rocket-launcher': 'ยิงจรวด', 'moves/sword-combo': 'คอมโบดาบ',
    'nature/acid-splash': 'กรดสาด', 'nature/boulder': 'หินกลิ้ง', 'nature/earth-spike': 'หนามดิน', 'nature/healing-bloom': 'ดอกไม้ฮีล', 'nature/leaf-storm': 'พายุใบไม้',
    'nature/poison-cloud': 'หมอกพิษ', 'nature/quake': 'แผ่นดินไหว', 'nature/root-snare': 'รากรัด', 'nature/spore-burst': 'สปอร์ระเบิด', 'nature/thorns': 'หนามพุ่ง',
    'nature/tornado': 'ทอร์นาโด', 'nature/toxic-puddle': 'บ่อพิษ', 'nature/vine-whip': 'เถาวัลย์ฟาด',
    'projectiles/arrow': 'ลูกธนู', 'projectiles/bullet-tracer': 'กระสุนส่องวิถี', 'projectiles/cannonball': 'ลูกปืนใหญ่', 'projectiles/energy-disc': 'จานพลังงาน',
    'projectiles/flare': 'พลุส่องสว่าง', 'projectiles/homing-missile': 'มิสไซล์นำวิถี', 'projectiles/laser-bolt': 'ลำเลเซอร์', 'projectiles/magic-missile': 'กระสุนเวท',
    'projectiles/muzzle-pistol': 'ไฟปากกระบอกปืนพก', 'projectiles/muzzle-shotgun': 'ไฟปากกระบอกลูกซอง', 'projectiles/muzzle-smg': 'ไฟปากกระบอกปืนกล',
    'projectiles/plasma-shot': 'ยิงพลาสมา', 'projectiles/rocket': 'จรวด',
    'shadow/black-hole': 'หลุมดำ', 'shadow/curse': 'คำสาป', 'shadow/dark-explosion': 'ระเบิดมืด', 'shadow/eclipse': 'สุริยุปราคา', 'shadow/grasping-hands': 'มือเงาคว้า',
    'shadow/hex-sigil': 'ตราสาป', 'shadow/life-steal': 'ดูดชีวิต', 'shadow/necro-skulls': 'หัวกะโหลกวิญญาณ', 'shadow/shadow-flames': 'ไฟเงา',
    'shadow/shadow-tendrils': 'หนวดเงา', 'shadow/soul-drain': 'ดูดวิญญาณ', 'shadow/void-orb': 'ลูกแก้วสุญญตา',
    'spawn/coin-drop': 'เหรียญร่วง', 'spawn/disintegrate': 'สลายเป็นผง', 'spawn/dissolve-burn': 'มอดไหม้', 'spawn/egg-hatch': 'ไข่ฟัก', 'spawn/poof': 'ควันปุ๊ฟ',
    'spawn/respawn-beam': 'ลำแสงเกิดใหม่', 'spawn/shatter-death': 'แตกสลาย', 'spawn/soul-rise': 'วิญญาณลอยขึ้น', 'spawn/spawn-portal': 'ประตูเรียกมอน', 'spawn/summon-rise': 'อัญเชิญจากพื้น',
    'water/bubbles': 'ฟองน้ำ', 'water/drip': 'หยดน้ำ', 'water/fountain': 'น้ำพุ', 'water/geyser': 'น้ำพุร้อนพุ่ง', 'water/rain-splash': 'ฝนกระเซ็น', 'water/ripples': 'ระลอกน้ำ',
    'water/splash': 'น้ำกระเซ็น', 'water/water-jet': 'ลำน้ำพุ่ง', 'water/water-orb': 'ลูกแก้วน้ำ', 'water/waterfall': 'น้ำตก', 'water/wave-crash': 'คลื่นซัด', 'water/whirlpool': 'น้ำวน',
    'weather/aurora': 'แสงเหนือ', 'weather/blizzard': 'พายุหิมะ', 'weather/cherry-blossoms': 'ซากุระร่วง', 'weather/clouds': 'เมฆลอย', 'weather/falling-leaves': 'ใบไม้ร่วง',
    'weather/fireflies': 'หิ่งห้อย', 'weather/fog': 'หมอก', 'weather/god-rays': 'แสงส่องลงมา', 'weather/rain': 'ฝน', 'weather/shooting-stars': 'ฝนดาวตก', 'weather/snow': 'หิมะ', 'weather/storm': 'พายุฝน',
  };
  // where an effect stands, when pixelfx's own data does not say (its act tells for melee, moves and casts)
  const SELF = new Set(['arcane/blink-in', 'arcane/blink-out', 'arcane/magic-circle-cast', 'arcane/mana-burst', 'arcane/rune-circle', 'arcane/spell-charge', 'arcane/time-stop',
    'holy/blessing', 'holy/divine-shield', 'holy/halo', 'holy/heal', 'holy/heal-aoe', 'holy/resurrection', 'lightning/charge-up', 'nature/healing-bloom', 'nature/leaf-storm',
    'impacts/heavy-landing', 'impacts/shield-block', 'impacts/parry', 'spawn/respawn-beam', 'water/water-orb', 'fire/spirit-flame']);
  const TRAVEL = new Set(['fire/fireball', 'ice/ice-lance', 'projectiles/arrow', 'projectiles/bullet-tracer', 'projectiles/energy-disc', 'projectiles/laser-bolt', 'projectiles/plasma-shot', 'projectiles/rocket']);
  const HEAVY = new Set(['melee/hammer-smash', 'melee/heavy-cleave', 'moves/ground-pound', 'moves/earth-stomp', 'impacts/ground-slam', 'nature/quake']);
  const SWEEP = new Set(['melee/spear-sweep', 'melee/spin-slash', 'melee/scythe-reap', 'melee/whip-crack', 'melee/double-slash']);
  const SKIN = { ice: 'ice', shock: 'bolt', poison: 'poison', holy: 'holy', shadow: 'shadow', red: 'blood', char: 'ember' };

  const ids = Object.keys(PX.FX).filter(id => TH[id]);
  const catOf = id => id.split('/')[0];

  /** how an effect is staged: { at, hero, travel, scene, move, t, life, u } */
  function rule(id) {
    const m = PX.FX[id], me = m.meta, act = m.act || {}, c = catOf(id), ox = me.origin[0] / me.size[0], oy = me.origin[1] / me.size[1];
    const hits = act.hits || [], first = hits.length ? hits[0].t : 0, oneShot = !me.loop;
    const R = { id, at: 't2.feet', hero: false, travel: false, scene: false, move: 'attack1', t: 0, life: oneShot ? me.duration + 0.15 : Math.min(6, Math.max(2.4, me.duration * 2)) };
    if (c === 'weather') return Object.assign(R, { at: 'scene', scene: true, move: 'idle', life: 6, u: 9 });
    if (TRAVEL.has(id)) return Object.assign(R, { at: 'hand', hero: true, travel: true, life: 0.55 });
    if (act.target || act.targets) Object.assign(R, { at: 'feet', hero: true, t: -first });
    else if (SELF.has(id)) Object.assign(R, { at: 'feet', hero: true, move: 'idle' });
    else if (ox < 0.3 && oy < 0.75) Object.assign(R, { at: 'hand', hero: true });                 // breath, jets, beams from the hand
    else if (ox < 0.32) Object.assign(R, { at: 'feet', hero: true });                              // ground waves from the feet
    else if (oy < 0.66) Object.assign(R, { at: 't2' });                                             // mid-air: at the target's body
    else R.t = oneShot ? -Math.min(0.6, me.duration * 0.15) : 0;                                    // on the ground at the target: lands with the blow
    if (R.hero && R.move === 'attack1') R.move = HEAVY.has(id) ? 'attack3' : SWEEP.has(id) ? 'attack2' : 'attack1';
    if (R.hero && !hits.length && R.move !== 'idle') R.move = 'attack1';
    if (me.actor && !R.hero && !(act.target || act.targets)) R.at = 't2.feet';                      // body effects stand on the target
    return R;
  }

  // ---- silhouettes the body effects wrap (a straw dummy or the hero's pose), at art-pixel size
  const mkC = (vfx, w, h) => vfx.host && vfx.host.makeCanvas ? vfx.host.makeCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  function actorOf(w, h, x, y, at, chest) {
    const data = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) data[j * w + i] = at(i, j) ? 1 : 0;
    let top = 0;
    while (top < h - 1 && !data.subarray(top * w, top * w + w).some(v => v)) top++;
    return { mask: { w, h, data }, pixels: new Uint32Array(w * h), x, y, w, h, k: 2, head: [0, y + top], chest: [0, chest] };
  }
  const DUMMY = {};
  function dummyActor(s, U) {
    const key = Math.round(s) + '|' + U.toFixed(2);
    if (DUMMY[key]) return DUMMY[key];
    const w = Math.ceil((1.24 * s) / U), h = Math.ceil((1.48 * s) / U), x = -Math.floor(w / 2), y = -h;
    const inside = (i, j) => {
      const X = (x + i + 0.5) * U, Y = -(y + j + 0.5) * U;                                         // rig units, y up
      if (Math.abs(X) <= 0.05 * s && Y >= 0 && Y <= 0.62 * s) return true;                         // post
      if (Math.abs(X) <= 0.5 * s && Y >= 0.86 * s && Y <= 0.94 * s) return true;                   // cross bar
      if (Math.abs(X) <= 0.22 * s && Y >= 0.5 * s && Y <= 1.12 * s) return true;                   // sack
      return Math.hypot(X, Y - 1.27 * s) <= 0.19 * s;                                             // head
    };
    return (DUMMY[key] = actorOf(w, h, x, y, inside, -Math.round((0.82 * s) / U)));
  }
  function heroActor(vfx, U) {
    const H = vfx.host;
    if (!H || !H.ghost) return null;
    const G = H.ghost(), w = Math.max(4, Math.round((G.x1 - G.x0) / U)), h = Math.max(4, Math.round((G.y1 - G.y0) / U));
    const c = mkC(vfx, w, h), g = c.getContext('2d');
    g.drawImage(G.img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    return actorOf(w, h, Math.round(G.x0 / U), -Math.round(G.y1 / U), (i, j) => d[(j * w + i) * 4 + 3] > 110, -Math.round((G.y1 - G.y0) * 0.45 / U));
  }

  // ---- the recipe layer: { type: 'px', fx, at, u, life, t, travel, palette, seed, hits }
  V.TY.px = function (L) {
    const mod = PX.FX[L.fx];
    if (!mod) return;
    const me = mod.meta, act = mod.act || {}, R = Object.assign(rule(L.fx), L);
    const onTarget = /^t[123]/.test(R.at) || R.at === 'tNear', tid = onTarget ? +R.at[1] - 1 : -1;
    let p;
    if (R.scene) p = [(this.hx() + this.tpos(2, 'feet')[0]) / 2, 0];
    else p = this.pos(R.at, L);
    const U = (R.u || (onTarget ? 22 : 24)) * (R.hero ? this.hs() : 1) * (L.size || 1);
    C.LOOK.ss = this.low ? 1 : 2;
    const opts = { seed: L.seed || 1 + Math.floor(this.time * 997) % 97 };
    if (L.palette) opts.palette = L.palette;
    if (me.actor) opts.actor = R.hero ? heroActor(this, U) || undefined : onTarget ? dummyActor(this.targets[tid].h, U) : undefined;
    const inst = C.createFx(mod, opts), pad = 24;
    const frame = C.createFrame(me.size[0] + pad * 2, me.size[1] + pad * 2, -me.origin[0] - pad, -me.origin[1] - pad);
    const hits = (act.hits || []).slice().sort((a, b) => a.t - b.t);
    if (L.noHit) hits.length = 0;
    else if (!hits.length && onTarget && !me.loop) hits.push({ t: Math.min(0.6, me.duration * 0.15), push: 1.2 });   // a blow at the target lands when it lands
    const S = { inst, frame, U, hits, hi: 0, tids: (act.targets || [act.target]).filter(Boolean).map(T => T.x), from: p, to: R.travel ? this.tpos(1) : null };
    const mk = (w, h) => mkC(this, w, h), self = this;
    function react(h) {
      if (h.stop && self.host && self.host.hitstop) self.host.hitstop(Math.min(0.12, h.stop * 0.8));
      if (h.shake && self.host && !self.reduced) self.host.shake(4 + (h.amp || 1) * 4, h.shake);
      if (h.target === false) return;
      let i = tid;
      if (i < 0 && S.tids.length > 1) i = Math.min(2, h.at || 0);                                   // several targets: first, second, third dummy
      if (i < 0) {                                                                                // one target: the dummy nearest to where the blow reaches
        const want = p[0] + (S.tids[0] || 60) * U * 0.8;
        let best = 1e9;
        self.targets.forEach((T, k) => { const d = Math.abs(self.tpos(k)[0] - want); if (d < best) { best = d; i = k; } });
      }
      if (i < 0) return;
      self.hit(i, { knock: ((h.push || 0) * U * 0.5) / M, tint: SKIN[h.skin] || undefined, tintT: 1.2 });
    }
    const draw = layer => function (g, it) {
      g.scale(S.U, -S.U);
      S.inst.draw(S.frame, layer);
      C.painterOf(S.frame).flush(g, mk);
    };
    const front = this.add({ x: p[0], y: p[1], life: R.life, pal: 'phys', draw: draw('front'),
      step(it, dt) {
        S.inst.update(dt);
        while (S.hi < S.hits.length && S.inst.t >= S.hits[S.hi].t) react(S.hits[S.hi++]);
        if (S.to) {                                                                                 // a projectile flies hand → target
          const k = Math.min(1, it.age / R.life);
          it.x = S.from[0] + (S.to[0] - S.from[0]) * k; it.y = S.from[1] + (S.to[1] - S.from[1]) * k;
          if (k >= 1 && !S.landed) { S.landed = true; react({ push: 1.5 }); }
        }
        back.x = it.x; back.y = it.y;
        if (!me.loop && S.inst.done()) it.dead = back.dead = true;
      } });
    const back = this.add({ x: p[0], y: p[1], life: R.life, pal: 'phys', draw: draw('back') }, true);
    if (R.travel && L.then !== false) {                                                             // where it lands: a small spark
      if (PX.FX['impacts/hit-spark']) setTimeoutFx(this, R.life, () => V.TY.px.call(this, { fx: 'impacts/hit-spark', at: 't2', noHit: true }));
    }
  };
  // delayed spawn on the engine clock
  function setTimeoutFx(vfx, delay, fn) { vfx.add({ x: 0, y: 0, life: delay + 0.02, draw() {}, step(it) { if (!it.fired && it.age >= delay) { it.fired = true; fn(); } } }); }

  /** a Pose Studio recipe that plays one library effect with the right move */
  function recipe(id) {
    const R = rule(id), L = { type: 'px', t: R.t, fx: id };
    const rec = { id: 'px:' + id, move: R.move, queue: [], set: '', pal: 'phys', layers: [L] };
    if (R.move === 'idle') rec.hitT = 0.2;
    return rec;
  }
  root.PXLIB = {
    CATS, TH, rule, recipe, ids,
    list: CATS.flatMap(([c, th]) => ids.filter(id => catOf(id) === c).map(id => ({ id, th: TH[id], cat: c, catTh: th }))),
    name: id => TH[id] || id,
    cat: id => (CATS.find(c => c[0] === catOf(id)) || [, ''])[1],
  };
})(typeof self !== 'undefined' ? self : this);
