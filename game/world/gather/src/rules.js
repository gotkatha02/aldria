// src/rules.js — กติกาทั้งหมด ไม่แตะ DOM รันใน node ได้   สถานะเก็บใน player.gather (JSON ล้วน เซฟไปกับตัวละครได้เลย)
//   const act = AldriaGather.at(spot, player);   // จุด gather ของแมพ   act.update(dt) act.press() act.release() จน act.done แล้วอ่าน act.result
//   AldriaGather.on((ชื่อ, ข้อมูล) => ...)          // 'gather' ได้ของ · 'skill' เลื่อนระดับ · 'cook' · 'recipe' เจอสูตร · 'eat' · 'build'
(function (root) {
  const D = root.AldriaGatherData || (typeof require !== 'undefined' && require('./data.js')), C = D.CONFIG, clamp = (v, a, b) => v < a ? a : v > b ? b : v, R = root.AldriaGather = { D, C };
  R.clock = () => Date.now() / 1000; R.rng = Math.random;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h ^ h >>> 13) >>> 0) / 4294967296; };

  // ---------------- เหตุการณ์   ถ้าอยู่ในเกมจริง ส่งต่อให้ G.tell เองด้วย
  const ears = []; R.on = fn => { ears.push(fn); return () => { const i = ears.indexOf(fn); if (i >= 0) ears.splice(i, 1); }; };
  const emit = (what, d) => { for (const f of ears.slice()) f(what, d); const G = root.G; if (G && typeof G.tell === 'function') G.tell(what === 'gather' ? 'gather' : 'gather_' + what, d); };

  // ---------------- สถานะ   เซฟเก่าหรือตัวใหม่ที่ยังไม่มีช่องไหน เติมให้เอง
  R.state = player => {
    const s = player.gather = player.gather || {}, def = (k, v) => { if (s[k] === undefined || s[k] === null) s[k] = v; };
    def('bag', {}); def('skill', {}); for (const j in D.JOBS) if (!s.skill[j]) s.skill[j] = { lv: 1, xp: 0 };
    def('nodes', {}); def('school', {}); def('turn', {}); def('seen', {}); def('known', {}); def('tried', {}); def('rods', ['rod1']); def('rod', 'rod1'); def('baits', {}); def('bait', 'bait1'); def('decor', []); def('title', ''); def('dry', {}); def('casts', 0); def('buff', null); return s;
  };
  R.count = (player, id) => R.state(player).bag[id] || 0;
  const add = (s, id, n) => { const v = (s.bag[id] || 0) + n; if (v > 0) s.bag[id] = v; else delete s.bag[id]; };
  R.give = (player, id, n) => { const s = R.state(player); n = n === undefined ? 1 : n; add(s, id, n); if (n > 0 && D.GOODS[id]) (s.seen[id] = s.seen[id] || { n: 0 }).n += n; };
  R.item = id => D.GOODS[id] || D.RECIPES[id] || D.DECOR[id] || D.RODS.find(r => r.id === id) || D.BAITS.find(b => b.id === id) || null;

  // ---------------- ทักษะ   ให้แค่ฉายา แบบของแต่งบ้าน และเบ็ดกับเหยื่อ ไม่มีดาเมจ
  R.need = lv => C.SKILL_NEED[0] + C.SKILL_NEED[1] * (lv - 1);
  const train = (player, job, xp) => {
    const s = R.state(player), k = s.skill[job]; if (k.lv >= C.SKILL_MAX) return []; k.xp += xp; const ups = [];
    while (k.lv < C.SKILL_MAX && k.xp >= R.need(k.lv)) { k.xp -= R.need(k.lv); k.lv++; const open = R.opens(job, k.lv); ups.push({ job, lv: k.lv, open }); emit('skill', { job, lv: k.lv, open }); } if (k.lv >= C.SKILL_MAX) k.xp = 0; return ups;
  };
  R.opens = (job, lv) => Object.values(D.TITLES).concat(Object.values(D.DECOR)).filter(o => o.job === job && o.lv === lv).concat(job === 'fish' ? D.RODS.concat(D.BAITS).filter(o => o.lv === lv && lv > 1) : []).map(o => o.id);
  R.titles = player => { const s = R.state(player); return Object.values(D.TITLES).filter(t => s.skill[t.job].lv >= t.lv); };
  R.wearTitle = (player, id) => { if (id && !R.titles(player).some(t => t.id === id)) return false; R.state(player).title = id || ''; return true; };

  // ---------------- ราคา   อิงทองต่อนาทีของการล่ามอนเลเวลเดียวกัน ขายของป่าจึงไม่คุ้มกว่าล่ามอน
  R.goldPerMin = lv => { const H = C.HUNT, b = H.gold.find(q => lv <= q[0]) || H.gold[H.gold.length - 1]; return b[1] * H.killsPerMin * H.mix; };
  R.price = id => { const g = D.GOODS[id]; return g ? Math.max(1, Math.round(R.goldPerMin(g.lv) * C.WORTH[g.kind] * (C.TRIM[g.zone] || 1) / 60)) : 0; };
  // คืนทองที่ได้ เกมเอาไปบวกเอง
  R.sell = (player, id, n) => { const s = R.state(player); n = Math.min(n === undefined ? 1 : n, s.bag[id] || 0); if (!D.GOODS[id] || n <= 0) return 0; add(s, id, -n); return n * R.price(id); };

  // ---------------- จุดเก็บของ
  // โซนของจุด: spot.zone หรือแมพที่เกมบอกไว้ด้วย enter(map) หรือหาเองจากแมพที่โหลดอยู่ใน AldriaWorld
  let here = null; R.enter = map => { here = map; };
  const place = spot => { let m = here && here.spots && here.spots.includes(spot) ? here : null; if (!m && root.AldriaWorld && root.AldriaWorld.maps) m = Object.values(root.AldriaWorld.maps).find(q => q && q.spots && q.spots.includes(spot)); m = m || here; const zone = spot.zone || (m && m.zone) || 1; return { zone: clamp(zone, 1, 15), key: (spot.map || (m && m.id) || 'z' + zone) + ':' + (spot.id === undefined ? spot.gather : spot.id) }; };
  // spot.slot = 'herb1' หรือ 'herb2' ถ้าอยากกำหนดชนิดเอง   จุดนี้มีอะไร พร้อมเก็บไหม   { kind, id, name, ready, left (วินาที), zone, key }   ปลาไม่บอกล่วงหน้าว่าตัวไหน
  R.peek = (spot, player, now) => {
    const s = R.state(player), { zone, key } = place(spot), kind = spot.gather, t = now === undefined ? R.clock() : now, left = Math.max(0, (s.nodes[key] || 0) - t);
    const slot = kind === 'herb' && spot.slot ? spot.slot : kind === 'herb' ? 'herb' + (hash(key + '/' + (s.turn[key] || 0)) < 0.5 ? 1 : 2) : kind, g = kind === 'fish' ? null : D.of(zone, slot); return { kind, zone, key, ready: left <= 0, left, id: g ? g.id : null, name: g ? g.name : 'จุดตกปลา', verb: D.JOBS[kind] };
  };
  const rest = (s, key, now, rng) => { s.nodes[key] = Math.round(now + C.RESPAWN[0] + rng() * (C.RESPAWN[1] - C.RESPAWN[0])); s.turn[key] = (s.turn[key] || 0) + 1; for (const k in s.nodes) if (s.nodes[k] < now - 60) delete s.nodes[k]; };
  R.at = (spot, player, o) => {
    o = o || {}; const now = o.now === undefined ? R.clock() : o.now, q = R.peek(spot, player, now), rng = o.rng || R.rng; if (!D.JOBS[q.kind]) return { ok: false, why: 'kind', done: true };
    if (!q.ready) return { ok: false, why: 'rest', left: q.left, kind: q.kind, done: true, result: null }; const opt = { rng, now, spot, key: q.key }; return q.kind === 'fish' ? new Fishing(player, q.zone, opt) : new Harvest(player, q, opt);
  };

  // เก็บของที่ได้ลงกระเป๋า + สมุด + ค่าฝึก แล้วบอกเหตุการณ์
  const gain = (player, id, n, job, xp, more) => {
    const s = R.state(player), g = D.GOODS[id], b = s.seen[id], first = !b; add(s, id, n); const e = s.seen[id] = b || { n: 0 }; e.n += n; let best = false; if (more && more.size) { best = !e.best || more.size > e.best; if (best) e.best = more.size; if (more.medal) e.medal = Math.max(e.medal || 0, more.medal); }
    const ups = train(player, job, xp + (first ? C.SKILL_XP.first : 0)), d = Object.assign({ kind: g.kind, id, name: g.name, n, zone: g.zone, first, best: best && !first, xp: xp + (first ? C.SKILL_XP.first : 0), ups }, more); emit('gather', d); return d;
  };

  // ขุด ตัด เก็บ: วงแหวนหดเข้าหาเป้า กดตอนทับกันพอดีได้เพิ่ม 1   ไม่กดเลยก็ได้ของ   กดได้ครั้งเดียว
  class Harvest {
    constructor(player, q, o) { Object.assign(this, { ok: true, player, kind: q.kind, id: q.id, name: q.name, zone: q.zone, key: q.key, spot: o.spot, rng: o.rng, now: o.now, t: 0, dur: C.WORK[q.kind], done: false, hit: null, result: null }); this.beat = this.dur * (0.56 + o.rng() * 0.16); }
    get ring() { return clamp(1 - this.t / this.beat, -0.4, 1); }         // 1 = วงใหญ่สุด 0 = ทับเป้าพอดี
    press() { if (this.done || this.hit) return this.hit; const d = Math.abs(this.t - this.beat); this.hit = d <= C.PERFECT ? 'perfect' : d <= C.GOOD ? 'good' : 'miss'; this.hitAt = this.t; return this.hit; }
    release() {}
    cancel() { this.done = true; }
    update(dt) {
      if (this.done) return this.result; this.t += dt; if (this.t < this.dur) return null; const s = R.state(this.player), p = this.hit === 'perfect'; let n = 1 + (this.rng() < C.LUCK + R.boost(this.player, 'pick', this.now + this.t) / 100 ? 1 : 0); if (p) n++; else if (this.hit === 'good' && this.rng() < C.GOOD_BONUS) n++;
      this.done = true; rest(s, this.key, this.now + this.t, this.rng); return this.result = gain(this.player, this.id, n, this.kind, C.SKILL_XP.act + (p ? C.SKILL_XP.perfect : 0), { perfect: p });
    }
  }

  // ---------------- ตกปลา   นิ้วเดียว: แตะตอนทุ่นจม แล้วกดค้าง = ม้วน ปล่อย = ผ่อนสาย   ปลาดิ้นแล้วต้องปล่อย สายตึงเต็ม = ขาด
  // phase: cast เหวี่ยง → wait รอ → nib ตอด → bite จม (แตะ!) → reel ดึง → over
  class Fishing {
    constructor(player, zone, o) {
      const s = R.state(player), rng = o.rng; Object.assign(this, { ok: true, player, kind: 'fish', zone, key: o.key, spot: o.spot, rng, now: o.now, t: 0, pt: 0, phase: 'cast', done: false, result: null, holding: false, tension: 0, dist: 1, peak: 0, taps: 0 });
      this.rod = D.RODS.find(r => r.id === s.rod) || D.RODS[0]; let b = D.BAITS.find(q => q.id === s.bait) || D.BAITS[0]; if (!b.free && !(s.baits[b.id] > 0)) b = D.BAITS[0]; this.bait = b;
      this.guide = s.casts < 3; this.soft = s.casts === 0 ? 0.4 : s.casts < 3 ? 0.75 : 1;   // สามครั้งแรกมีมือชี้ และปลาแรงน้อยลง
      const dry = s.dry[zone] || 0, luck = C.KING * (this.rod.luck || 1) * (b.luck || 1) * (1 + R.boost(player, 'fish', o.now) / 100), king = !this.guide && (dry + 1 >= C.KING_SURE || rng() < luck), slot = king ? 'king' : rng() < (b.like === 'fish2' ? 0.68 : 0.35) ? 'fish2' : 'fish1', f = this.fish = D.of(zone, slot); this.king = king; this.id = f.id;
      const u = clamp((rng() + rng() + rng()) / 3 + (b.big || 0) * 0.5, 0, 1); this.grow = u; this.size = Math.round((f.size[0] + (f.size[1] - f.size[0]) * u) * 10) / 10;
      this.pull = f.pull * (0.85 + u * 0.3) * this.soft; this.calmK = (this.rod.calm || 1) * (b.calm || 1) * (this.soft < 1 ? this.soft : 1); this.waitT = (0.9 + rng() * 0.9) * (1 - (b.fast || 0)); this.chance = 0; this.beatI = Math.floor(rng() * f.beat.length); this.fight = false; this.left = 0; this.side = rng() < 0.5 ? -1 : 1;
      s.casts++; if (o.key) { if (!(s.school[o.key] > 0)) s.school[o.key] = C.SCHOOL[0] + Math.floor(rng() * (C.SCHOOL[1] - C.SCHOOL[0] + 1)); if (--s.school[o.key] <= 0) { delete s.school[o.key]; rest(s, o.key, o.now, rng); } }
    }
    get warn() { return this.phase === 'reel' && !this.fight && this.left < 0.3; }     // กำลังจะดิ้น: ภาพสั่นเตือนก่อน 0.3 วิ
    get timeLeft() { return Math.max(0, C.FISH_LIMIT - this.t); }
    to(p) { this.phase = p; this.pt = 0; }
    next(first) { const q = this.fish.beat[this.beatI % this.fish.beat.length], r = 0.85 + this.rng() * 0.3; if (first || this.fight) { this.fight = false; this.left = q[0] * r; } else { this.fight = true; this.left = q[1] * r * this.calmK; this.beatI++; this.side = -this.side; } }
    press() { if (this.done) return; this.holding = true; if (this.phase === 'bite') { this.quick = this.pt < 0.4; this.dist = this.quick ? 0.88 : 1; this.to('reel'); this.next(true); return 'hook'; } }
    release() { this.holding = false; }
    cancel() { if (!this.done) this.end('left'); }
    update(dt) {
      if (this.done) return this.result; this.t += dt; this.pt += dt; const P = this.phase;
      if (P === 'cast') { if (this.pt >= 0.7) this.to('wait'); } else if (P === 'wait') { if (this.pt >= this.waitT) this.to('nib'); } else if (P === 'nib') { if (this.pt >= 0.5) this.to('bite'); }
      else if (P === 'bite') { if (this.pt >= (this.guide ? 1.4 : 1.1)) { if (this.chance++ < 1) { this.waitT = 0; this.to('nib'); } else return this.end('away'); } }
      else if (P === 'reel') {
        this.left -= dt; if (this.left <= 0) this.next(); const f = this.fight, hold = this.rod.hold, reel = 0.34 * this.rod.reel;
        if (this.holding) { this.dist -= (f ? 0.2 : 1) * reel * dt; this.tension += (f ? (0.85 + 1.5 * this.pull) : (0.06 + 0.16 * this.pull)) / hold * dt; } else { this.dist += this.rod.lock ? 0 : (f ? 0.12 * this.pull : 0.02) * dt; this.tension -= 1.3 * dt; }
        this.dist = Math.min(1.05, this.dist); this.tension = Math.max(0, this.tension); this.peak = Math.max(this.peak, this.tension); if (this.dist <= 0) return this.end('caught'); if (this.tension >= 1) return this.end('snap');
      }
      if (this.t >= C.FISH_LIMIT) return this.end('away'); return null;
    }
    end(how) {
      const s = R.state(this.player), b = this.bait; this.done = true; this.phase = 'over'; this.pt = 0; this.how = how; if (!b.free && how !== 'left' && s.baits[b.id] > 0) { if (--s.baits[b.id] <= 0) delete s.baits[b.id]; }
      if (this.king && how !== 'left') s.dry[this.zone] = how === 'caught' ? 0 : Math.round(C.KING_SURE / 2);   // หลุดไปแล้วรออีกครึ่งทาง
      else if (how !== 'left') s.dry[this.zone] = Math.min(C.KING_SURE - 1, (s.dry[this.zone] || 0) + 1);
      if (how !== 'caught') { const ups = how === 'left' ? [] : train(this.player, 'fish', C.SKILL_XP.fail); return this.result = { kind: 'fish', how, id: null, was: this.id, king: this.king, ups }; }
      const medal = this.grow > 0.78 ? 3 : this.grow > 0.62 ? 2 : this.grow > 0.45 ? 1 : 0; return this.result = gain(this.player, this.id, 1, 'fish', this.king ? C.SKILL_XP.king : C.SKILL_XP.act + (this.quick ? C.SKILL_XP.perfect : 0), { how, size: this.size, medal, king: this.king, time: Math.round(this.t * 10) / 10 });
    }
  }
  R.Harvest = Harvest; R.Fishing = Fishing;
  R.cast = (player, zone, o) => new Fishing(player, zone, Object.assign({ rng: R.rng, now: R.clock() }, o));      // ตกปลาโดยไม่มีจุดบนแมพ (หน้าทดลอง ท่าเรือ)

  // ---------------- เบ็ด เหยื่อ ของแต่งบ้าน: ต้องมีระดับทักษะและของครบ   need ใส่ชื่อหมวด (herb fish) = อะไรก็ได้ในหมวดนั้น หยิบอย่างที่มีมากสุดให้
  const pickNeed = (s, need, times) => { const use = {}, left = id => (s.bag[id] || 0) - (use[id] || 0); for (const k of Object.keys(need).sort((a, b) => !!D.GOODS[b] - !!D.GOODS[a])) for (let i = 0; i < need[k] * times; i++) { let id = k; if (!D.GOODS[k]) id = Object.keys(s.bag).filter(q => D.GOODS[q] && D.GOODS[q].kind === k && left(q) > 0).sort((a, b) => left(b) - left(a) || (a < b ? -1 : 1))[0]; if (!id || left(id) <= 0) return null; use[id] = (use[id] || 0) + 1; } return use; };
  const make = (player, job, o, done) => { const s = R.state(player); if (s.skill[job].lv < o.lv) return { ok: false, why: 'lv', lv: o.lv, job }; const use = pickNeed(s, o.need, 1); if (!use) return { ok: false, why: 'need' }; for (const id in use) add(s, id, -use[id]); done(s); emit('build', { id: o.id, job }); return { ok: true, id: o.id, use }; };
  R.canMake = (player, id) => { const o = R.item(id), s = R.state(player); return !!o && !!o.need && !Array.isArray(o.need) && s.skill[o.job || 'fish'].lv >= o.lv && !!pickNeed(s, o.need, 1); };
  R.build = (player, id) => {
    const s = R.state(player), rod = D.RODS.find(r => r.id === id), bait = D.BAITS.find(b => b.id === id), dec = D.DECOR[id]; if (rod) return s.rods.includes(id) ? { ok: false, why: 'have' } : make(player, 'fish', rod, q => { q.rods.push(id); q.rod = id; });
    if (bait) return bait.free ? { ok: false, why: 'have' } : make(player, 'fish', bait, q => { q.baits[id] = (q.baits[id] || 0) + 5; q.bait = id; }); if (dec) return s.decor.includes(id) ? { ok: false, why: 'have' } : make(player, dec.job, dec, q => q.decor.push(id)); return { ok: false, why: 'kind' };
  };
  R.useRod = (player, id) => { const s = R.state(player); if (!s.rods.includes(id)) return false; s.rod = id; return true; };
  R.useBait = (player, id) => { const s = R.state(player), b = D.BAITS.find(q => q.id === id); if (!b || (!b.free && !(s.baits[id] > 0))) return false; s.bait = id; return true; };

  // ---------------- ครัว
  const BY = {}; for (const r of Object.values(D.RECIPES)) BY[r.need.join()] = r;
  const bagOf = L => { const o = {}; for (const id of L) o[id] = (o[id] || 0) + 1; return o; }, same = (a, b) => { const x = bagOf(a), y = bagOf(b); let n = 0; for (const k in x) n += Math.min(x[k], y[k] || 0); return n; };
  R.match = ids => BY[ids.slice().sort().join()] || null;
  // เข้าเมือง: คนในเมืองสอน 2 สูตรแรกของเมือง สูตรที่สามต้องลองเอง
  R.learn = (player, zone) => { const s = R.state(player), out = []; for (const r of Object.values(D.RECIPES)) if (r.zone === zone && !r.secret && !s.known[r.id]) { s.known[r.id] = 1; out.push(r.id); emit('recipe', { id: r.id, how: 'town' }); } return out; };
  R.canCook = (player, rid) => { const s = R.state(player), n = bagOf(D.RECIPES[rid].need); let k = 99; for (const id in n) k = Math.min(k, Math.floor((s.bag[id] || 0) / n[id])); return k; };
  // ใส่ของ 2-3 อย่างลงหม้อ   ตรงสูตร = ได้จานนั้น (สูตรที่ยังไม่รู้ก็รู้เลย)   ไม่ตรง = เสียของแค่ 1 อย่าง และบอกใบ้ว่าใกล้แค่ไหน   ส่วนผสมที่เคยลองแล้วไม่เสียของซ้ำ
  R.cook = (player, ids, o) => {
    const s = R.state(player), rng = (o && o.rng) || R.rng, n = bagOf(ids); if (ids.length < 2 || ids.length > 3) return { ok: false, why: 'count' }; for (const id in n) if ((s.bag[id] || 0) < n[id] || !D.GOODS[id]) return { ok: false, why: 'need' }; if (ids.some(id => D.GOODS[id].kind === 'king')) return { ok: false, why: 'king' };
    const r = R.match(ids), key = ids.slice().sort().join();
    if (r) { for (const id of ids) add(s, id, -1); add(s, r.id, 1); const learned = !s.known[r.id], job = r.kind === 'brew' ? 'brew' : 'cook', e = s.seen[r.id]; s.known[r.id] = 1; s.seen[r.id] = { n: (e ? e.n : 0) + 1 }; const ups = train(player, job, C.SKILL_XP.act + (e ? 0 : C.SKILL_XP.first) + (learned && r.secret ? C.SKILL_XP.first : 0)); if (learned) emit('recipe', { id: r.id, how: 'try' }); emit('cook', { id: r.id, kind: r.kind, learned, ups }); return { ok: true, id: r.id, recipe: r, learned, first: !e, ups }; }
    let best = null, bn = 0; for (const q of Object.values(D.RECIPES)) if (!s.known[q.id]) { const k = same(ids, q.need); if (k > bn || (k === bn && best && q.need.length < best.need.length)) { bn = k; best = q; } } const hint = { right: bn >= 2 || (bn && best.need.length === 2) ? bn : 0, of: best ? best.need.length : 0 }; if (s.tried[key]) return { ok: false, why: 'again', hint };
    s.tried[key] = 1; const lost = ids[Math.floor(rng() * ids.length)]; add(s, lost, -1); const ups = train(player, 'cook', C.SKILL_XP.fail); emit('cook', { id: null, ups }); return { ok: false, why: 'burn', lost, hint, ups };
  };

  // ---------------- บัฟ   ครั้งละ 1 อย่าง 10 นาที กินใหม่แทนของเดิม   ขั้น = ขั้นที่ต่ำกว่าระหว่างอาหารกับเลเวลคนกิน
  const tierAt = lv => lv >= C.TIER[1] ? 2 : lv >= C.TIER[0] ? 1 : 0; R.tierAt = tierAt;
  R.mods = (rid, lv) => { const r = D.RECIPES[rid], t = Math.min(tierAt(r.lv), lv === undefined ? 2 : tierAt(lv)), o = {}; for (const k in r.buff) o[k] = Math.round(r.buff[k] * D.BUFFS[k][1][t] * (k === 'leech' ? 100 : 10)) / (k === 'leech' ? 100 : 10); return o; };
  R.buffText = (rid, lv) => { const m = R.mods(rid, lv); return Object.keys(m).map(k => `${D.BUFFS[k][0]} ${D.BUFFS[k][3] === -1 ? '−' : '+'}${m[k]}%`); };
  R.eat = (player, rid, now) => { const s = R.state(player), t = now === undefined ? R.clock() : now; if (!D.RECIPES[rid] || !(s.bag[rid] > 0)) return null; add(s, rid, -1); s.buff = { id: rid, until: t + C.BUFF, lv: player.level || 1 }; const b = R.buff(player, t); emit('eat', b); return b; };
  R.buff = (player, now) => { const s = R.state(player), t = now === undefined ? R.clock() : now, b = s.buff; if (!b) return null; if (b.until <= t || b.until > t + C.BUFF + 5) { if (b.until <= t) s.buff = null; else b.until = t + C.BUFF; if (!s.buff) return null; } return { id: b.id, name: D.RECIPES[b.id].name, left: b.until - t, total: C.BUFF, mods: R.mods(b.id, b.lv), text: R.buffText(b.id, b.lv) }; };
  R.boost = (player, k, now) => { const b = R.buff(player, now); return b && b.mods[k] || 0; };
  // ปลาตำนานตัวไหนได้แล้ว ของป่าครบกี่อย่าง
  R.album = player => { const s = R.state(player), L = Object.values(D.GOODS), n = k => L.filter(g => k(g) && s.seen[g.id]).length; return { goods: n(g => g.kind !== 'king'), ofGoods: 90, kings: n(g => g.kind === 'king'), ofKings: 15, recipes: Object.keys(s.known).length, ofRecipes: 48, decor: s.decor.length, ofDecor: 24 }; };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof self !== 'undefined' ? self : globalThis);
