// title.js — หน้าแรก: เปิดมาเห็นคืนดาวตกทันที (ภาพวาดของใบ 13 ใน game/hud/src/scenery.js) แล้วจางเป็นเมืองหลวงจริง เจ็ดอัศวินยืนหน้าหลุมดาว
//   ฉากเมืองทำในเธรดหลังบ้านทั้งหมด หน้าแรกจึงกดปุ่มได้ตลอด ไม่ค้าง   เครื่องที่เปิดช่างไม่ได้ หรือยังไม่มีเมืองหลวงของใบ 34 ใช้ฉากเมืองเดิม
(function () {
  'use strict'; const G = window.G, X = G && G.world, UI = G && G.UI, A = window.AldriaMaps, K = window.AldriaHudKit; if (!X || !X.baker || !UI || !G.titleScene || !A || typeof document === 'undefined') return;
  const B = X.baker, C = X.C, old = G.titleScene, PIT = [85, 79], RING = [[0, 6.3], [-1.8, 6.05], [1.8, 6.05], [-3.55, 5.2], [3.5, 5.2], [-5, 3.8], [4.95, 3.6]];      // กลางหลุมดาว (ก้าว) และที่ยืนของเจ็ดคนรอบขอบหน้า   คนแรกคือตัวที่เล่นล่าสุด
  let map = null, job = null, plain = false, sky = null;

  // ------------------------------------------------------------ คืนดาวตก: แผ่นภาพทับฉากไว้ จนกว่าเมืองจะพร้อม
  const paint = () => { if (!sky || !K || !K.scenery) return; const d = G.thrift ? 1 : Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight; sky.width = Math.round(w * d); sky.height = Math.round(h * d); K.scenery.title(sky.getContext('2d'), sky.width, sky.height, h > w); };
  const night = on => { if (!on) { if (sky) { const q = sky; sky = null; q.classList.add('out'); setTimeout(() => q.remove(), 1200); } return; } if (sky) return; sky = document.createElement('canvas'); sky.id = 'wsky'; document.getElementById('cv').after(sky); const q = sky; requestAnimationFrame(() => requestAnimationFrame(() => { if (sky === q) paint(); })); };      // ปุ่มขึ้นก่อน ฟ้าตามมาเฟรมถัดไป
  addEventListener('resize', paint);

  // ------------------------------------------------------------ เมืองหลวงรอบหลุมดาว   กล้องเลื่อนให้หลุมอยู่กลางที่ว่างข้างปุ่ม
  X.poster = () => job || (job = (async () => { if (map && B.ready(C.CAPITAL, eye(), true)) return; if (!(await B.start()) || !X.has(C.CAPITAL) || X.oldTown()) { plain = true; return; } map = await B.prepare(C.CAPITAL, eye(), null, true); if (!map) plain = true; })().catch(() => { plain = true; }).finally(() => { job = null; }));
  const eye = () => { const R = G.stageR, wide = innerWidth > innerHeight, px = R && R.s ? (R.dpr || 1) / R.s / 64 : 0.016; return { x: PIT[0] - (wide ? Math.min(150, innerWidth * 0.16) : 0) * px, y: PIT[1] + 1.1 + (wide ? 0 : 80 * px), plain: true }; };
  // เจ็ดคนกระโดดลงมายืนทีละคน   บวกคนล่องหนหนึ่งคนไว้ให้กล้องมอง
  const land = k => { let age = 0; return { h: k.h, play: c => k.play(c), update(dt) { age += Math.min(dt, 0.05); k.update(dt); }, draw(g, x, y, s) { const a = G.calm ? 1 : Math.min(1, age / 0.34), up = (1 - a) * (1 - a) * 130; g.globalAlpha = a; g.fillStyle = 'rgba(25,12,30,.3)'; g.beginPath(); g.ellipse(x, y, 25 * s * (0.5 + a / 2), 11 * s * (0.5 + a / 2), 0, 0, 7); g.fill(); g.globalAlpha = Math.min(1, a * 2.2); k.draw(g, x, y - up * s, s); g.globalAlpha = 1; } }; };
  const nobody = { draw() {}, update() {}, play() {}, h: { busy: false } };
  function stand() {
    const last = G.saves.heroes().find(h => h.current), sins = G.D.sins.map(s => s.name), first = last && sins.includes(last.sin) ? last.sin : 'โทสะ', order = [first, ...sins.filter(s => s !== first)], fog = new A.Fog(map), at = (x, y) => (map.at ? map.at(x, y) : { x: map.org.x + x * 64, y: map.org.y + y * 64 }); fog.all();
    return { map, fog, bare: true, get x() { return at(eye().x, 0).x; }, get y() { return at(0, eye().y).y; }, figures: [{ k: nobody, t: 1e9, x: 0, z: 0 }], n: 0,
      tick(dt) {
        const n = this.figures.length - 1; if (++this.n === 3) night(false);
        if (n < 7 && this.n > 3) { const s = order[n], st = G.stylesOf(s)[n % 2], k = new G.Knight({ sin: s, weapon: st.weapon, gear: { helmet: null, top: null, bottom: null, shield: st.items && st.items.shield ? 'อัศวิน' : null } }), q = at(PIT[0] + RING[n][0], PIT[1] + RING[n][1]); k.play('idle_gd'); k.h.face(Math.PI / 2 - RING[n][0] * 0.05, true); this.figures.push({ k: land(k), x: q.x, z: q.y, t: 1.6 + n * 1.7 }); }
        for (const f of this.figures) { f.t -= dt; if (f.t <= 0 && !f.k.h.busy) { f.t = 5 + Math.random() * 6; f.k.play(['attack1', 'attack3', 'cast', 'attack2'][Math.floor(Math.random() * 4)]); } f.k.update(dt); }
      } };
  }
  const stage = G.stage; G.stage = cv => { const R = stage(cv), draw = R.draw; R.draw = o => { if (G.scene && G.scene.bare && UI.cur === 'title') o.size = 0; return draw.call(R, o); }; return R; };      // คนล่องหนไม่มีเงา
  G.titleScene = () => { if (X.moving()) return null; if (plain) { const S = old(); if (S) setTimeout(() => night(false), 60); return S; } return map && !job && B.ready(C.CAPITAL, eye(), true) ? stand() : null; };
  const title = UI.title; UI.title = () => { title(); if (!G.scene) night(true); }; const show = UI.show; UI.show = k => { if (k !== 'title') night(false); return show(k); };
})();
