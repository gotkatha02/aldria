// play7.js — ข้อ 1: เริ่มเกมใหม่ครบ 7 อัศวิน เล่น 15 นาทีแรกด้วยการแตะจอเท่านั้น   ผู้เล่นทำตามป้ายแถวแรกเสมอ เลเวลไม่ถึงก็หาภารกิจคนอื่นในสมุด ไม่มีก็ไปสู้
//   node game/qa/78/tools/play7.js [นาที = 15] [กว้าง สูง = 844 390] [บาป ...]     ภาพทุกนาทีอยู่ใน $OUT (ค่าเริ่ม /tmp/q/play7)
'use strict';
const { start } = require('./uiplay'), fs = require('fs'), path = require('path'), min = +(process.argv[2] || 15), w = +(process.argv[3] || 844), h = +(process.argv[4] || 390), S = process.argv.slice(5), OUT = process.env.OUT || '/tmp/q/play7';
const FIGHT = /ฆ่า|ปราบ|จัดการ|ล้ม|หา.*จาก|ล่า|เก็บ.*จาก|ตัว/;
(async () => {
  const all = {}; for (const sin of S.length ? S : ['เกียจคร้าน', 'ตะกละ', 'โลภ', 'ราคะ', 'ริษยา', 'โทสะ', 'หยิ่งผยอง']) {
    const out = path.join(OUT, sin); fs.rmSync(out, { recursive: true, force: true }); const g = await start({ w, h, out, touch: true, dpr: 1.5 }), ui = g.ui, t0 = Date.now(); console.log('== ' + sin); await g.newGame(sin); let shotAt = 0, idle = 0, falls = 0;
    for (let n = 0; n < 500; n++) {
      const i = await ui.info(); if (i.T >= min * 60 || Date.now() - t0 > 12 * 60e3) break; if (i.T >= shotAt) { await g.shot(Math.round(i.T / 60) + 'นาที'); shotAt = i.T + 60; }
      const s = await ui.now(); if (s !== 'play') { const r = await ui.follow(); if (/^card/.test(r) && /ลุก|ตื่น|เมือง/.test(r)) { falls++; await g.note('ล้มแล้ว ' + r); } continue; }
      const T = await g.js(() => __ui.tracks()); if (!T.length) { await g.note('ไม่มีป้ายบอกว่าต้องทำอะไร', true); await g.js(() => __ui.run(10)); if (idle++ > 8) break; continue; }
      const lead = T.find(q => q.id === 'lead'), low = lead && /เรื่องหลักต่อที่/.test(lead.t), k = lead && !low ? lead : T.find(q => q.id !== 'lead') || lead; const was = JSON.stringify([i.done, i.on, i.map]);
      if (k === lead && low) {      // เลเวลไม่ถึง: ดูในสมุดก่อนว่ามีใครรออยู่ ไม่มีก็ไปสู้
        const id = await g.js(() => { const L = []; for (const m of Object.values(G.W.map.npcs)) if (m.quester && m.mark === '!') L.push(m); return L.length ? L[0].quester : null; });
        if (id && !(g.tried || (g.tried = {}))[id + i.lv]) { g.tried[id + i.lv] = 1; await g.js(q => { const n = G.W.map.npcs.find(v => v.quester === q), p = n.now || n; G.world.walkTo({ map: G.W.world.id, to: () => ({ x: p.x, y: p.y }) }); }, id); await g.js(() => __ui.walk(90)); const u = await g.js(() => __ui.use()); if (u && /คุยกับ/.test(u.t)) { await ui.tap(u); await g.wait(150); await ui.chat(); await g.note('คุยกับคนที่มี ! : ' + id); } else await g.note('เดินไปหาคนที่มี ! (' + id + ') แล้วไม่มีปุ่มคุย', true); continue; }
        await ui.tap(k); for (let m = 0; m < 6; m++) { const r = await g.js(() => __ui.walk(90)); if (r === 'changed') { await ui.settle(); continue; } break; } await ui.hunt(true); const L0 = i.lv; await g.js(v => __ui.run(60, 'G.pl.level > ' + v), L0); await ui.hunt(false); if ((await ui.info()).lv > L0) await g.note('เลเวลขึ้นจากการสู้'); continue;
      }
      const r = await ui.follow(k.id === 'lead' ? null : k.id), j = await ui.info(); if (r === 'step' || r === 'talk' || JSON.stringify([j.done, j.on, j.map]) !== was) { idle = 0; const v = await g.js(() => __ui.tracks()); await g.note((r === 'talk' ? 'คุย' : r === 'step' ? 'ทำขั้นผ่าน' : 'เดิน') + ' → ' + (v[0] ? v[0].t : 'ไม่มีป้าย')); continue; }
      if (k.id !== 'lead' && FIGHT.test(k.t)) { const f = await ui.fight(k.id, 60); if (f === 'step') { idle = 0; continue; } } else await g.js(() => __ui.run(2)); if (++idle > 6) { await g.note('ทำตามป้าย "' + k.t + '" แล้วไม่คืบหน้า (' + r + ')', true); await g.shot('ติด'); await ui.hunt(true); await g.js(() => __ui.run(30)); await ui.hunt(false); idle = 0; if ((g.stuck = (g.stuck || 0) + 1) > 6) break; }
    }
    const i = await ui.info(); await g.shot('จบ'); all[sin] = { lv: i.lv, gold: i.gold, done: i.done, falls, min: +(i.T / 60).toFixed(1), errors: g.errors, bad: g.log.filter(l => l.bad), log: g.log }; console.log(`== ${sin} จบที่ ${(i.T / 60).toFixed(1)} นาที Lv ${i.lv} ทอง ${i.gold} ภารกิจ ${i.done} ล้ม ${falls} ติดขัด ${all[sin].bad.length} error ${g.errors.length} ใช้จริง ${Math.round((Date.now() - t0) / 1000)} วิ`); if (g.errors.length) console.log(g.errors.slice(0, 3)); await g.end();
  }
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'result_' + w + '.json'), JSON.stringify(all, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
