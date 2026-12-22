// demo/app.js — หน้าทดลอง: ของตั้งต้นพอทำอาหารได้ทันที เซฟในเครื่อง   ?tab=fish&zone=6
(async function () {
  const R = AldriaGather, D = R.D, KEY = 'aldria_gather_demo', Q = new URLSearchParams(location.search); let skip = 0, sound = false; const real = R.clock; R.clock = () => real() + skip;
  const fresh = () => { const p = { level: 12, gold: 0 }; for (const z of [0, 1, 2]) R.learn(p, z); for (const g of Object.values(D.GOODS)) if (g.kind !== 'king' && g.zone <= 3) { R.give(p, g.id, 4); } return p; };
  let player; try { player = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { player = fresh(); } const save = () => { try { localStorage.setItem(KEY, JSON.stringify(player)); } catch (e) { /* โหมดส่วนตัวเก็บไม่ได้ เล่นต่อได้ */ } };
  let hero = null; try { hero = await AldriaHeroes.load({ sin: 'โทสะ', weapon: 'ดาบ' }); } catch (e) { console.warn('ไม่มีตัวอัศวิน', e); }
  addEventListener('pointerdown', () => { if (!sound && window.AldriaAudio) { sound = true; AldriaAudio.unlock(); } }, true); const sfx = n => { if (sound) try { AldriaAudio.sfx(n); } catch (e) { /* ไม่มีเสียงก็เล่นได้ */ } };
  const lvl = z => { player.level = Math.max(player.level, D.ZONES[z].lv[1]); for (const q of [z]) R.learn(player, q); }; const zone = Math.min(15, Math.max(1, +Q.get('zone') || 1)); lvl(zone);
  document.getElementById('boot').remove(); const mount = () => window.UI = AldriaGatherUI.mount(document.getElementById('app'), { player, hero, zone, pick: true, tab: Q.get('tab') || 'fish', sound: sfx, onChange: save, onZone: z => { lvl(z); save(); }, onGold: n => { player.gold = (player.gold || 0) + n; save(); }, skip: () => { skip += 1200; }, reset: () => { player = fresh(); save(); UI.destroy(); mount(); } }); mount(); window.DEMO = { get player() { return player; }, hero };
})();
