#!/usr/bin/env node
// pairs.js — ถ่ายอาการเดียวกันบนเกมก่อนแก้กับหลังแก้ แล้วต่อเป็นภาพคู่ใน game/qa/79/pics/<เลข>.jpg (ซ้ายก่อน ขวาหลัง)
//   node game/qa/79/tools/pairs.js ก่อน.html หลัง.html [เลขข้อ,เลขข้อ]
'use strict';
const path = require('path'), { execFileSync } = require('child_process'), { open, ROOT } = require('./lib.js'), { HOOK, SIZE } = require('./pages.js'), [A, B, only] = process.argv.slice(2), OUT = path.join(ROOT, 'game/qa/79/pics'), TMP = '/tmp/qa79/pairs', want = only ? only.split(',') : null;
const PAGE = `Q79.quest = (id, i) => { const o = Q79.link.Q.own(G.pl.inv); o.on[id] = { i: i || 0, n: 0, got: 0 }; o.track = [id]; }; Q79.go = id => { Q79.page.journal('quests', -1, id); const b = [...document.querySelectorAll('.aq .dt .acts .bt')].find(b => /ไปที่หมาย/.test(b.textContent)); if (b) b.click(); else Q79.page.close(); }; Q79.click = (s, r) => { const b = [...document.querySelectorAll(s)].filter(b => b.offsetParent).find(b => !r || new RegExp(r).test(b.textContent)); if (b) b.click(); return !!b; }; Q79.wipe = () => { const o = Q79.link.Q.own(G.pl.inv); o.on = {}; o.track = []; };`;
// [เลข, จอ, แมพ, ขั้นที่ทำ (หน่วง ms คั่น), ตัดกรอบ]
const S = [
  ['01', 'wide', 'z15_f1', ["Q79.quest('z15-1',0)", 900, "G.UI.town('hero')", 500]],
  ['02', 'wide', 'z00_city', ['G.openFarm(3)', 400, "document.querySelector('.eg-pow').scrollIntoView({block:'center'})", 100, "document.querySelectorAll('.eg-pow')[1].click()", 350]],
  ['03', 'wide', 'z15_town', ["G.world.cabin(['book'])", 900]],
  ['04', 'wide', 'z15_town', ["Q79.page.talk('z15.penny',{hello:'สวัสดีค่ะ'})", 700]],
  ['05', 'wide', 'z12_town', ["(()=>{const W=G.W;const n=W.map.npcs.find(v=>v.role!=='talk'&&v.quester)||W.map.npcs.find(v=>v.role==='smithy');for(let k=0;k<16;k++){const x=n.x+Math.cos(1.57+k*.4)*66,y=n.y-Math.sin(1.57+k*.4)*66;if(!AldriaMaps.walkable(W.map,x,y))continue;const a=[W.player.x,W.player.z];W.player.x=x;W.player.z=y;const s=AldriaMaps.spotAt(W.map,x,y);if(!s)break;}G.stageR.cam.set=false})()", 900]],
  ['06', 'tall', 'z15_town', ["G.UI.town('shop')", 300, "Q79.click('.wsseg button','ขายของ')", 700]],
  ['07', 'wide', 'z12_town', ["Q79.quest('z12-5',2)", 200, "(()=>{const W=G.W,w=Q79.link.Q.view(G.pl.inv,'z12-5').who,n=W.map.npcs.find(v=>v.quester===w),a=n.now||n;for(let k=0;k<12;k++){const x=a.x+Math.cos(k*.52+1.2)*64,y=a.y+Math.sin(k*.52+1.2)*64;if(AldriaMaps.walkable(W.map,x,y)){W.player.x=x;W.player.z=y;break}}G.stageR.cam.set=false})()", 900]],
  ['08', 'wide', 'z08_f1', ["(()=>{const L=G.world.lordList(G.pl).find(v=>v.zone===8);G.world.save(G.pl).boss[L.name]=G.world.now()+535e3;const q=Q79.link.Q.LIST.find(v=>v.steps.some(s=>s.mob===L.name));Q79.quest(q.id,q.steps.findIndex(s=>s.mob===L.name));Q79.qid=q.id})()", 100, "void G.world.go('z08_f2')", 4500, 'Q79.go(Q79.qid)', 700]],
  ['10', 'wide', 'z00_city', ["Q79.quest('late-1',0)", 900, "Q79.go('late-1')", 800]],
  ['15', 'wide', 'z15_f1', [3800, "G.UI.say('ไร่ร้างชายแดน · ชั้นอีลิท','ตื่นกันทั้งบ้าน: มอนตื่นจากไกลและวิ่งเข้ามาเอง ของเฉพาะดัน +10%')", 450]],
  ['37', 'pc', 'z15_town', ["(()=>{for(const d of AldriaMounts.DATA)AldriaMounts.rules.grant(G.pl.inv,d.id)})()", "G.UI.town('mounts')", 1100]],
  ['25', 'wide', 'z15_town', ["void G.startDummy()", 7000, "G.botOn=true", 2600, "G.botOn=false", 500]],
  ['16', 'wide', 'z15_town', ["void G.jumpTo(3,4,0)", 6000, "(()=>{if(G.cine)G.cine.skip();const W=G.W;W.run.eg=W.run.eg||{};})()", 100, "G.UI.results({kind:'dungeon',title:'ปราบคางคกมือปืนทองคำแล้ว!',sub:'อีก 9 รอบเลือกของได้ 1 ชิ้น',items:[],damage:[['อุกกาบาตเงา',34e6],['ฟันประหาร',21e6]],rows:[['รางวัล','×1.10'],['เหรียญดัน','+1 (มี 1)'],['เศษดาว','+2 (มี 2)'],['กุญแจใหม่','กุญแจขั้น 2 · บอสพาเพื่อนมา, ดาวร่วงไม่หยุด'],['เรื่องรอบนี้','ตื่นกันทั้งบ้าน'],['เวลา','7 นาที 12 วิ']],onTown(){},onAgain(){},againLabel:'ลงซ้ำ'})", 900]],
];
(async () => {
  for (const [side, file] of [['a', A], ['b', B]]) { const by = {}; for (const q of S) if (!want || want.includes(q[0])) (by[q[1]] = by[q[1]] || []).push(q);
    for (const size in by) { const g = await open(Object.assign({ file, init: HOOK, shots: TMP }, SIZE[size])); await g.js(() => { G.upright(true); }); await g.until(() => window.AldriaQuestsUI && window.AldriaStory, 60); await g.js(c => { (0, eval)(c); }, PAGE); await g.enter('หยิ่งผยอง', 99, 0, { at: 'z15_town', seen: true, cleared: 7, pit: 70, gold: 1284000 }); await g.js(() => { G.pl.seen = Object.assign({ end: 1 }, G.pl.seen); for (let i = 1; i < 8; i++) G.pl.seen['gate' + i] = 1; const r = []; for (let i = 0; i < 40; i++) for (const it of G.sys.rollDrop(G.pl.inv, { kind: ['elite', 'miniboss'][i % 2], level: 99, difficulty: 3, sin: G.D.sins[i % 7].name }).items) if (r.length < 60) { G.sys.put(G.pl.inv, it); r.push(1); } });
      for (const [id, , map, steps] of by[size]) { try { await g.js(() => { Q79.wipe(); if (G.W) G.W.player.iframe = 1e9; }); await g.go(map); await g.js(() => { G.W.player.iframe = 1e9; }); await g.wait(500); for (const s of steps) if (typeof s === 'number') await g.wait(s); else await g.js(c => { void (0, eval)(c); }, s); await g.shot(id + '_' + side); } catch (e) { console.log(side, id, String(e).slice(0, 200)); await g.shot(id + '_' + side).catch(() => {}); } await g.js(() => { try { G.UI.closeModal(); if (Q79.page && Q79.page.screen) Q79.page.close(); if (G.UI.cur === 'town') G.UI.closePage(); const x = document.getElementById('wcabin'); if (x) x.remove(); while (G.world.busy() && x) break; } catch (e) { /* ข้าม */ } }); if (id === '03' && side === 'a') { await g.page.keyboard.press('Escape'); await g.wait(300); } }
      await g.close(); } }
  execFileSync('python3', [path.join(__dirname, 'pairs.py'), TMP, OUT], { stdio: 'inherit' }); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
