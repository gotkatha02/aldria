// live.js — ส่วนที่เล่นจริงของเสียงโลกเปิด ต่อเพิ่มจาก game/audio/src/player.js   โหลดเป็นไฟล์สุดท้าย
//   AldriaAudio.zone('z05_town', { map })   เข้าแมพ: เปลี่ยนเพลงใน 1.2 วิ และเริ่มเสียงบรรยากาศ   zone(null) ออกจากโลกเปิด
//   AldriaAudio.zone(id, { boss: true })    สู้เจ้าถิ่น        AldriaAudio.hear(x, y)   ตำแหน่งผู้เล่น (พิกัดโลก) เรียกบ่อยแค่ไหนก็ได้
//   AldriaAudio.step()                      ก้าวเท้าตามพื้นที่ยืนอยู่    step('snow') สั่งเอง
(function (root) {
  const A = root.AldriaAudio, K = root.AldriaAudioKit, Q = K.worldAudio, P = A._in, { db, clamp } = K.dsp, IDLE = db(-14), NEAR = db(-10);
  const s = { id: null, mood: null, list: [], map: null, x: null, y: null, now: {}, amb: 1, beds: new Map(), wait: {}, pre: null, boss: false, keptBoss: null, last: 0 };
  const lands = () => { const w = s.id && Q.where(s.id), M = root.AldriaMaps; return w && M && M.ART && M.ART['zone' + w.n] ? M.ART['zone' + w.n].lands : null; };

  function zone(id, o = {}) {
    if (!id) { s.id = s.mood = s.map = s.x = null; s.list = []; s.now = {}; s.boss = false; return null; } const song = Q.songOf(id, o.boss); if (!song) { console.warn('AldriaAudio: ไม่รู้จักแมพ', id); return null; }
    if (id !== s.id) { s.x = null; s.now = {}; s.map = null; s.list = []; s.mood = Q.moodOf(id); s.wait = {}; s.fresh = true; } s.id = id; s.boss = !!o.boss; if (o.map && o.map !== s.map) { s.map = o.map; s.list = Q.emitters(o.map); }
    if (o.emit) s.list = o.emit; if (o.x != null) hear(o.x, o.y); if (o.music !== false) A.music(song, o.fade == null ? {} : { fade: o.fade }); s.pre = Q.nextSong(id); return song;
  }
  // เสียงใกล้ไกล และเพลงเมืองคึกคักขึ้นเมื่อเข้าใกล้ตลาด
  function hear(x, y) { s.x = x; s.y = y; const t = P.ctx ? P.ctx.currentTime : 0; if (t && Math.abs(t - s.last) < .09 && !s.fresh) return s.now; s.last = t; s.fresh = false; s.now = Q.hear(s.list, x, y); const w = Q.where(s.id); if (w && w.kind === 'town' && P.want === Q.songOf(s.id)) { const c = s.now.crowd ? s.now.crowd.g / Q.EMIT.crowd.v : 0; A.music(P.want, { intensity: .4 + .35 * clamp(c * 1.2, 0, 1) }); } return s.now; }
  function step(kind, o) { const k = kind || (s.map && s.x != null ? Q.surfaceAt(s.map, s.x, s.y, lands()) : s.id ? Q.ZONES[Q.where(s.id).n].ground : 'grass'); return A.sfx('step_' + (Q.SURF.includes(k) ? k : 'grass'), o); }
  const ride = (n, o) => A.sfx('ride_' + (Q.RIDE[n] || n || 'hoof'), o);

  const CORE = ['gate', 'gather_ore', 'gather_wood', 'gather_herb', 'gather_ok', 'chest_wild', 'fish_bite', 'field_boss'];
  // เตรียมเฉพาะเสียงที่แมพนี้ใช้ แล้วทิ้งเสียงสัตว์ของโซนก่อน หน่วยความจำจะได้ไม่บานเมื่อเดินรอบโลก
  function ready(id) {
    const calls = s.mood.call.map(c => c[0]).concat(s.list.some(e => e.k === 'anvil') ? 'amb_anvil' : [], s.list.some(e => e.k === 'mill') ? 'amb_mill' : []), steps = new Set(['step_grass', 'step_stone', 'step_wood', 'step_' + Q.ZONES[Q.where(id).n].ground, 'step_' + Q.ZONES[Q.where(id).n].road]); if (s.map && (s.map.land.waters || []).some(w => w.wade)) steps.add('step_water');
    for (const k of P.store.keys()) if (k.startsWith('s|amb_') && !calls.includes(k.split('|')[1])) P.store.delete(k); A.preload([...steps, ...calls, ...CORE]);
  }

  function bed(name, lv, pan) {
    let b = s.beds.get(name); if (!b) { if (lv < .004) return; b = { lv: 0 }; s.beds.set(name, b); const j = P.need(`b|bed_${name}|60`, 6); j.p.then(() => { if (!j.ok || s.beds.get(name) !== b) return; const c = P.ctx, src = c.createBufferSource(); b.g = P.gain(0); src.buffer = j.buf; src.loop = true; src.connect(b.g); if (c.createStereoPanner) { b.p = c.createStereoPanner(); b.g.connect(b.p); b.p.connect(P.N.sfx); } else b.g.connect(P.N.sfx); src.start(0, Math.random() * j.buf.duration); b.src = src; }); }
    if (!b.g) return; const t = P.ctx.currentTime; if (Math.abs(lv - b.lv) > .003 || lv < .004 && b.lv) { P.ease(b.g.gain, lv, lv > b.lv ? .35 : .5); b.lv = lv < .004 ? 0 : lv; } if (b.p) P.ease(b.p.pan, clamp(pan || 0, -1, 1), .2);
    if (b.lv) b.off = 0; else if (!b.off) b.off = t + 4; else if (t > b.off) { b.src.stop(); b.src.disconnect(); b.g.disconnect(); if (b.p) b.p.disconnect(); s.beds.delete(name); P.store.delete(`b|bed_${name}|60`); }
  }
  let made = null; function tick(now) {
    if (s.id && made !== s.id + (s.map ? '+' : '')) { made = s.id + (s.map ? '+' : ''); ready(s.id); }
    if (s.pre && P.playing === P.want && P.want === Q.songOf(s.id, s.boss) && A.state().wait < 3) { P.keep(s.pre); s.pre = null; } const b = s.now.boss; if (b && !s.boss && s.keptBoss !== s.id && P.playing === P.want) { s.keptBoss = s.id; P.keep(Q.songOf(s.id, true)); }
    const quiet = P.muted || !s.amb, L = {}, add = (k, v, pan) => { const q = L[k] || (L[k] = { v: 0, pan: 0 }); if (v > q.v) q.pan = pan; q.v = Math.max(q.v, v); }; if (s.mood && !quiet) {
      const loud = P.I > .75 && Q.where(s.id).kind !== 'town'; if (!loud) for (const [k, v] of s.mood.bed) add(k, v * IDLE, 0);      // สู้หนักแล้วเพลงกลบเสียงพื้นอยู่แล้ว ไม่ต้องเปลืองเครื่อง
      for (const k of Object.keys(s.now).filter(k => Q.EMIT[k].bed && s.now[k].g > .02).sort((a, b) => s.now[b].g - s.now[a].g).slice(0, loud ? 1 : 3)) add(Q.EMIT[k].bed, s.now[k].g * NEAR, s.now[k].pan);
    }
    for (const k in L) bed(k, L[k].v * s.amb, L[k].pan); for (const k of [...s.beds.keys()]) if (!L[k]) bed(k, 0, 0);
    // เสียงเป็นครั้งคราว: เว้นช่วงสุ่ม และเงียบลงตอนกำลังสู้ (สัตว์ตกใจหนี)
    if (!s.mood || quiet) return; const calm = P.I < .6 || Q.where(s.id).kind === 'town'; for (const [k, n] of s.mood.call) { const w = 60 / n; if (s.wait[k] == null) s.wait[k] = now + w * Math.random(); if (now > s.wait[k]) { s.wait[k] = now + w * (.45 + 1.1 * Math.random()); if (calm) A.sfx(k, { x: Math.random() * 2 - 1, vol: (.35 + .65 * Math.random()) * s.amb }); } }
    for (const k in s.now) { const E = Q.EMIT[k]; if (!E.call) continue; if (s.wait[k] == null) s.wait[k] = now + Math.random(); if (now > s.wait[k] && s.now[k].g > .04) { s.wait[k] = now + E.every * (.85 + .3 * Math.random()); A.sfx(E.call, { x: s.now[k].pan, vol: Math.min(1.5, s.now[k].g * 1.7) * s.amb }); } }
  }
  P.onTick.push(tick);

  Object.assign(A, { zone, hear, step, ride, zoneSong: Q.songOf, surfaceAt: Q.surfaceAt, ambience(v) { if (v != null) s.amb = clamp(+v || 0, 0, 1); return s.amb; }, zoneState: () => ({ id: s.id, boss: s.boss, near: s.now, beds: [...s.beds].filter(([, b]) => b.lv).map(([k, b]) => [k, b.lv]) }) });
})(window);
