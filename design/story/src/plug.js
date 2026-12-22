// plug.js — เสียบเรื่องเข้าเกมจริงด้วยการโหลดไฟล์เดียว ไม่แก้ไฟล์ของใคร   ส่วนไหนของเกมยังไม่มี ส่วนนั้นก็แค่ไม่ทำงาน
//   โหลด data.js story.js plug.js ต่อจาก game/scenes/src/*.js กับ game/world/quests/src/*.js และก่อน AldriaQuests.connect(G)
//   ได้ทันที: ข้อความฉากเปิดเกม เปิดตัวบอส ฉากจบ ป้ายดัน · บอสพูดระหว่างสู้ (เปิดตัว เปลี่ยนเฟส ใกล้ตาย ตาย เราแพ้) · คนในเมืองหลวงทักตามเรื่อง · คำแนะนำหน้าโหลด · ภารกิจ 69 อันในตัวเล่นของใบ 57
(function (root) {
  'use strict';
  const S = root.AldriaStory; if (!S || S.plugged) return; S.plugged = true;
  if (root.AldriaScenes && root.AldriaScenes.useText) root.AldriaScenes.useText(JSON.parse(JSON.stringify(S.scenes))); if (root.AldriaQuests && root.AldriaQuests.create) S.install();
  const G = root.G; if (!G || !G.listen || typeof document === 'undefined') return;
  const inv = () => (G.pl && G.pl.inv) || {}, memo = () => { const v = inv(); return v.story && typeof v.story === 'object' ? v.story : (v.story = {}); };
  const css = document.createElement('style'); css.textContent = `#s16say{position:fixed;left:0;right:0;margin:0 auto;width:fit-content;bottom:calc(env(safe-area-inset-bottom,0px) + clamp(14px,3.6vh,34px));z-index:24;max-width:min(52vw,540px);transform:translateY(-8px) scale(.96);opacity:0;transition:opacity .14s,transform .14s;pointer-events:none;text-wrap:balance;background:#fff;color:#21161f;border:3px solid #21161f;border-radius:16px;padding:9px 18px 8px;text-align:center;font:600 clamp(16px,2.3vmax,20px)/1.45 Mitr,Sarabun,sans-serif}#s16say.on{opacity:1;transform:none}body:not(.playing) #s16say{opacity:0}@media (orientation:portrait){#s16say{bottom:auto;top:calc(env(safe-area-inset-top,0px) + clamp(92px,28.5vh,250px));max-width:88vw}}.cine #s16say{top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 13vh);max-width:88vw}#s16say b{position:absolute;left:14px;top:-15px;background:#21161f;color:#ffd23c;border-radius:8px;padding:2px 10px 1px;font:600 13px/1.5 Mitr,Sarabun,sans-serif;white-space:nowrap}.s16tip{text-wrap:balance;max-width:min(84vw,560px);margin:18px auto 0;text-align:center;color:#ffe9b0;font:500 clamp(15px,2.2vmax,19px)/1.55 Mitr,Sarabun,sans-serif}@media (prefers-reduced-motion:reduce){#s16say{transition:none}}`; document.head.append(css);

  // ---------------- ฟองคำพูดของบอส จอนอนอยู่ล่างกลางระหว่างนิ้วสองข้าง จอตั้งอยู่ใต้แถบเลือด ไม่บังตัวบอส พูดทีละบรรทัด
  let box = null, text = null, who = null, queue = [], busy = 0; const quiet = () => { busy = 0; if (box) box.classList.remove('on'); };
  function pump() {
    if (busy || !queue.length) return; const [n, t, over] = queue[0]; if (G.cine && !over) return; queue.shift(); if (!box) { box = document.createElement('div'); box.id = 's16say'; box.setAttribute('role', 'status'); who = document.createElement('b'); text = document.createElement('span'); box.append(who, text); document.body.append(box); }
    who.textContent = n; text.textContent = t; box.classList.add('on'); busy = setTimeout(() => { quiet(); setTimeout(pump, 160); }, 1300 + 45 * t.length);
  }
  function speak(n, L, o) { if (!L.length) return; if (o && o.now) { queue = []; clearTimeout(busy); quiet(); } const short = S.scenes.boss[n].split.split('|')[0]; for (const t of L) queue.push([short, t, !!(o && o.over)]); pump(); }

  // ---------------- บอส: ดูจากเลือดกับเฟสของเกม ข้ามหลายช่วงในทีเดียวพูดแค่ช่วงล่าสุด
  let now = null; const nameOf = e => (S.BOSS.includes(e.look) ? e.look : S.BOSS.includes(e.name) ? e.name : null);
  function boss(W) {
    const e = W.boss; if (!e || e.decoy || W.safe || W.pit || !nameOf(e)) return; const n = nameOf(e), hp = e.hp / (e.maxHp || 1);
    if (!now || now.e !== e) { const m = memo(), met = m.met || (m.met = {}), k = S.data.boss[n].no, was = met[k] || 0; now = { e, W, n, met: was, at: 1 }; met[k] = was + 1; speak(n, S.boss(n, 'intro', { met: was }), { now: true }); }
    const at = e.dead || e.hp <= 0 ? 5 : hp < 0.12 ? 4 : Math.max(1, Math.min(3, e.phase || 1)); if (at <= now.at) return; now.at = at; speak(n, S.boss(n, ['', '', 'phase2', 'phase3', 'low', 'die'][at], { n: now.met }), { now: true, over: at === 5 });
  }

  // ---------------- คนในเมืองหลวง: ตั้งคำทัก (npc.hello) ตอนเข้าแมพ จำว่าเล่าแล้วเมื่อเกมบอกว่าได้คุยกันจริง (W.met)
  let place = null, folk = []; const ctx = () => ({ sin: G.pl.sin, cleared: G.pl.cleared || 0, pit: (G.pl.pit || 0) > 0 });
  function enter(W) { place = W; folk = ((W.map && W.map.npcs) || []).filter(n => S.CITY.includes(n.name)).map(n => { const v = S.peek(n.name, inv(), ctx()); n.hello = v.text; return { n, v }; }); }
  const greet = W => { if (W.met) for (const f of folk) if (f.v && W.met.has(f.n)) { S.told(inv(), f.v); f.v = null; } };

  // ---------------- หน้าโหลด: ของเกม (#load) และของโลกเปิด (G.world.pages.late)
  const tip = b => { let p = b.querySelector('.s16tip'); if (!p) { p = document.createElement('p'); p.className = 's16tip'; b.append(p); } p.textContent = S.tip(); }, load = document.getElementById('load'); if (load && root.MutationObserver) new MutationObserver(() => { if (!load.hidden) tip(load); }).observe(load, { attributes: true, attributeFilter: ['hidden'] });
  function late() { const P = G.world && G.world.pages; if (!P || !P.late || P.late.s16) return; const f = P.late; P.late = (a, b) => { const r = f(a, b), q = document.getElementById('wlate'); if (q && b !== 'zZz') tip(q); return r; }; P.late.s16 = true; }

  G.listen((what, d) => { if (what === 'death' && now && now.at < 5 && now.W === (G.W || now.W)) speak(now.n, S.boss(now.n, 'win', { n: now.met }), { now: true, over: true }); });
  setInterval(() => { late(); const W = G.W; if (!W || !G.pl) return; if (W !== place) enter(W); greet(W); boss(W); pump(); }, 120);
})(typeof self !== 'undefined' ? self : globalThis);
