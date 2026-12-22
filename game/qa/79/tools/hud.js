#!/usr/bin/env node
// hud.js — ตรวจป้ายและปุ่มบนจอระหว่างเล่นจริง: สู้ในทุ่ง เจ้าถิ่น ดันฟาร์ม บอสดัน หลุม ผู้เฝ้าหลุม ขี่สัตว์ ล้ม หน้าแรก สร้างตัว ประตูเมืองหลวง
//   node game/qa/79/tools/hud.js [wide|tall|pc|all] [คำในชื่อสถานะ] [--file=ไฟล์เกม]      ภาพอยู่ที่ /tmp/qa79/hud
'use strict';
const { open, build } = require('./lib.js'), { SIZE, CHECK, HOOK } = require('./pages.js'), arg = process.argv.slice(2).filter(a => !a.startsWith('--')), file = (process.argv.find(a => a.startsWith('--file=')) || '').slice(7) || null;
const INIT = HOOK + CHECK, TRACK = `(()=>{const o=Q79.link.Q.own(G.pl.inv);o.on={'z15-1':{i:0,n:0,got:0},'late-1':{i:0,n:0,got:0},'z15-5':{i:0,n:0,got:0}};o.track=['z15-1','late-1','z15-5']})()`, SICK = `(()=>{const p=G.W.player;p.slow=9;p.curse=9;p.iframe=1e9})()`, SAFE = `(()=>{const p=G.W.player;p.iframe=1e9;G.botOn=false})()`;
// [ชื่อ, ขั้นที่ทำ: ข้อความ = โค้ดในหน้า  ตัวเลข = รอ ms  { until: เงื่อนไข, sec }]
const V = [
  ['town', [TRACK, "void G.world.go('z15_town')", { play: 1 }, 700]],
  ['field', [TRACK, "void G.world.go('z15_f1')", { play: 1 }, SAFE, "(()=>{const W=G.W,m=W.map.monsters.filter(m=>!m.dead).map(m=>[m,Math.hypot(m.x-W.player.x,m.y-W.player.z)]).sort((a,b)=>a[1]-b[1])[0][0];W.player.x=m.x-150;W.player.z=m.y;G.stageR.cam.set=false})()", 900, SICK, 700]],
  ['ride', ["void G.world.go('z15_f1')", { play: 1 }, SAFE, 400, "(()=>{const b=document.getElementById('rideBtn');if(b)b.click()})()", 1200]],
  ['lord', [TRACK, "void G.world.go('z15_f2')", { play: 1 }, SAFE, "(()=>{const W=G.W,L=W.map.lords[0];W.player.x=L.hx-240;W.player.z=L.hy;G.stageR.cam.set=false})()", 2600, SICK, 500]],
  ['dun', ["G.UI.closePage();void G.jumpTo(3,2,0)", { play: 1 }, SAFE, 1500, SICK, 400]],
  ['dunboss', ["(()=>{const s=AldriaEndgame.open(G.pl);s.keys=[{id:900,tier:5,dif:5,mods:['meteor','giant','bolt','norest'],seed:3,swaps:0}];G.eg.ask({no:3,key:900,dif:5});void G.jumpTo(3,4,5)})()", { play: 1 }, SAFE, 1800, SICK, 1200]],
  ['pit', ['void G.startPit(60)', { play: 1 }, SAFE, 2200, SICK, 600]],
  ['guard', ["(()=>{G.run.pitGame.points=1e6;const W=G.W;W.kills+=1})()", { boss: 1 }, SAFE, 2600]],
  ['dead', ["(()=>{const p=G.W.player;p.iframe=0;p.hp=1;const r=Math.random;G.hurtPlayer(G.W,1e9,{})})()", 2600]],
];
(async () => {
  if (!file) build(); let bad = 0; const only = arg[1], sizes = !arg[0] || arg[0] === 'all' ? Object.keys(SIZE) : [arg[0]];
  for (const size of sizes) { const S = SIZE[size], g = await open(Object.assign({ file, init: INIT, shots: '/tmp/qa79/hud' }, S)), look = async (name, scope) => { const L = await g.js(([s, t]) => Q79check(s, t), [scope || 'body', S.touch]); console.log(`${size} ${name}: ${L.length ? '' : 'เรียบร้อย'}`); for (const q of L) { bad++; console.log('   ' + q.join(' | ')); } await g.shot(size + '_' + name); };
    if (!only || 'title new gate'.includes(only)) {      // หน้าแรก สร้างตัว ก้าวแรกที่ประตูเมืองหลวง
      await g.js(() => G.upright && G.upright(true)); await g.wait(500); await look('title'); await g.js(() => { const b = [...document.querySelectorAll('button')].filter(b => b.offsetParent).find(b => /เริ่ม|สร้าง|ใหม่/.test(b.textContent)); if (b) b.click(); }); await g.wait(900); await look('new'); for (let i = 0; i < 6; i++) { const go = await g.js(() => { const b = [...document.querySelectorAll('button')].filter(b => b.offsetParent && !b.disabled).find(b => /ออกเดินทาง|เริ่มเล่น|ต่อไป|เลือก|ตกลง|เริ่ม/.test(b.textContent)); if (b) { b.click(); return b.textContent.trim(); } return G.UI.cur; }); await g.wait(900); if (go === 'play' || await g.js(() => !!(G.W && G.UI.cur === 'play'))) break; await look('new' + (i + 2)); }
      await g.until(() => { if (G.cine) G.cine.skip(); return G.W && G.UI.cur === 'play' && document.getElementById('load').hidden && !document.getElementById('wlate'); }, 90); await g.wait(1200); await look('gate'); await g.until(() => !!document.querySelector('.ah .say.go'), 8); await g.wait(500); await look('gate2');
    }
    await g.enter('โทสะ', 99, 0, { at: 'z15_town', seen: true, cleared: 7, pit: 70, gold: 50000 }); await g.js(() => { G.upright && G.upright(true); G.pl.seen = Object.assign({ end: 1 }, G.pl.seen); for (let i = 1; i < 8; i++) G.pl.seen['gate' + i] = 1; });
    for (const [name, steps] of V) { if (only && !name.includes(only) && !(only === 'guard' && name === 'pit')) continue; try { for (const s of steps) { if (typeof s === 'number') await g.wait(s); else if (typeof s === 'string') await g.js(c => { void (0, eval)(c); }, s); else if (s.play) { if (!(await g.until(() => { if (G.cine) G.cine.skip(); return window.Q79 && G.W && G.UI.cur === 'play' && !G.paused && !G.cine && document.getElementById('load').hidden && !document.getElementById('wlate') && !(G.world.moving && G.world.moving()); }, 90))) { console.log(size, name, 'ไม่ถึงสถานะ'); break; } await g.wait(700); } else if (s.boss) await g.until(() => { if (G.cine) G.cine.skip(); return G.W && G.W.boss && !G.W.boss.dead && document.getElementById('load').hidden; }, 60); } await look(name); } catch (e) { console.log(size, name, String(e).slice(0, 300)); await g.shot(size + '_' + name + '_err').catch(() => {}); } }
    if (g.errs.length) { bad++; console.log('ข้อผิดพลาดบนหน้า', g.errs.slice(0, 3)); } await g.close(); }
  console.log('รวม ' + bad); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
