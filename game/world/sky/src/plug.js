// plug.js — ต่อฟ้ากับอากาศเข้าโลกเปิดของเกมจริง: เวลาเดินเมื่อเล่นอยู่ เก็บในเซฟ นอนโรงแรมแล้วเช้า หน้าปัดบนแผนที่ย่อ เสียง และช่องให้ใบอื่นถามเวลา
//   AldriaSky.now()  -> { hour, day, part: 'night' | 'dawn' | 'day' | 'dusk', kind, name, night 0-1, rain, snow, ... } หรือ null ถ้าไม่ได้อยู่ในโลกเปิด
(function () {
  'use strict'; const G = window.G, X = G && G.world, S = window.AldriaSky; if (!X || !S || !S.attach || !X.baker || !G.stage) return; const B = X.baker, C = S.C, save = () => X.save(G.pl), T0 = S.at(1, C.START);
  const on = () => (G.W && G.W.world && !G.W.gone ? G.W : null), P = S.play = { force: null, ground: null, where: null, last: null };
  const OFF = 'aldria_sky', get = () => { try { return localStorage.getItem(OFF) === 'off'; } catch (e) { return false; } }; P.off = get(); P.setOff = v => { P.off = v; try { if (v) localStorage.setItem(OFF, 'off'); else localStorage.removeItem(OFF); } catch (e) { /* จำไม่ได้ก็แค่รอบนี้ */ } P.where = null; };
  P.time = t => { const w = save(); if (t !== undefined) w.clock = Math.round(t * 100) / 100; return typeof w.clock === 'number' && w.clock >= 0 ? w.clock : (w.clock = T0); };

  // ------------------------------------------------------------ สภาพตอนนี้ของแมพที่ยืนอยู่
  const NOON = { kind: 'clear', hour: 11 }; const state = () => {
    const W = on(), R = G.stageR; if (!W || !R || W.map !== R.map) return null; const t = P.time(), z = W.map.zone | 0, f = P.off ? NOON : P.force; if (P.where !== W.map.id) { P.where = W.map.id; P.ground = f ? { wet: 0, cover: 0 } : S.ground(z, t); }
    const o = S.state(z, t, f), k = P.ground; o.wet = k.wet; o.cover = z === 7 ? 0 : k.cover; o.soon = { lamp: o.hour > 16.4 }; return P.last = o;      // ทุ่งน้ำแข็งขาวอยู่แล้ว
  };
  let beat = 0, struck = null; X.ticks.push((W, sec) => {
    const go = !G.paused && G.UI.cur === 'play'; sec = Math.min(0.25, sec); if (go && !P.off) P.time(P.time() + sec); if (go && P.ground && P.last) S.soak(P.ground, P.last, sec); if ((beat += sec) > 0.5) { beat = 0; if (S.sound) S.sound(P.off ? null : P.last); if (dial) dial.tick(); }
    const b = S.bolt && S.bolt(); if (b && struck !== b.n) { struck = b.n; if (S.thunder) S.thunder(b.y, b.x); }
  });
  setInterval(() => { const W = G.W, play = G.UI && G.UI.cur === 'play'; if (W && !W.world && play && !G.paused && G.pl && !P.off) P.time(P.time() + 1); if (dial && !(on() && play)) dial.tick(); }, 1000);      // อยู่ในดันเวลาก็เดิน

  // นอนโรงแรม: ตื่นตอนเช้า
  const sleep = X.sleep; if (sleep) X.sleep = async (...a) => { const W = on(); if (W && !P.off) setTimeout(() => { P.time(S.morning(P.time())); P.where = null; }, 500); return sleep(...a); };

  // ------------------------------------------------------------ แสงจากสกิล: ตอนกลางคืนท่าไฟกับสายฟ้าส่องพื้นรอบๆ
  const casts = [], HUE = [[/ไฟ|ลาวา|ระเบิด/, '#ff9a3c'], [/น้ำแข็ง|หิมะ|น้ำ/, '#8fd8ff'], [/สายฟ้า|ฟ้าผ่า/, '#cbb0ff'], [/พิษ/, '#a8ec5a'], [/เงา|คำสาป|เลือด/, '#ff7a9a'], [/แสง|ฮีล|ศักดิ์สิทธิ์/, '#fff0a8']], hue = g => { const t = [g.element, g.el, g.name].concat(g.tags || []).filter(q => typeof q === 'string').join(' '); for (const [re, c] of HUE) if (re.test(t)) return c; return '#ffe2b4'; };
  const V = G.Vfx; if (V && V.cast) { const cast = V.cast; V.cast = (W, gem, o) => { const c = cast(W, gem, o); if (c && W && W.world) { casts.push([c, hue(gem)]); if (casts.length > 14) casts.shift(); } return c; }; }
  const flashes = () => { const L = []; for (let i = casts.length - 1; i >= 0; i--) { const [c, col] = casts[i], k = c.K; if (!k || c.t >= k.T || c.W !== G.W) { casts.splice(i, 1); continue; } let a = 0; for (const h of k.hs) if (c.t >= h) a = Math.max(a, 1 - (c.t - h) * 2.6); if (a > 0.03) L.push({ x: c.tx, y: c.tz * 0.5 - 24, r: 250, a: Math.min(1, a) * 0.95, c: col }); else if (c.t < k.hs[0]) L.push({ x: c.ox, y: c.oz * 0.5 - 50, r: 130, a: 0.55 * Math.min(1, c.t / Math.max(0.05, k.hs[0])), c: col }); if (L.length > 7) break; } return L; };

  // ------------------------------------------------------------ ต่อเข้าตัววาด
  const stage = G.stage; G.stage = cv => { const R = stage(cv); S.attach(R, { state, flashes, calm: () => !!G.calm, lean: () => !!G.thrift || R.quality > 2, ask: (i, j, want) => (B.sky ? B.sky(R.map.id, R.s, i, j, want) : null) || new Promise((ok, no) => setTimeout(() => { try { ok(R.map && R.chunks ? S.bake(R, i, j, want) : null); } catch (e) { no(e); } }, 30)) }); return R; };
  X.floor.push((g, W, at, s) => { if (S.floor) S.floor(g, s, G.stageR.ox, G.stageR.oy); });
  const dial = S.dial && S.dial({ box: () => (on() && G.UI.cur === 'play' ? document.querySelector('.ah .mapbox') : null), state: () => (on() ? P.last || state() : null), next: () => S.next((G.W.map.zone | 0), P.time()), time: () => P.time(), off: () => P.off, toggle: () => { P.setOff(!P.off); state(); if (G.sfx) G.sfx('ui_tap'); }, tap: () => { if (G.sfx) G.sfx('ui_tap'); } }); P.dial = dial;
  S.now = () => { const o = on() ? P.last || state() : null; return o && Object.assign({ part: S.part(o.hour) }, o); };
})();
