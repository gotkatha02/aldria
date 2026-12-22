// 65_sfx.js — the game's calls into game/audio: which sound a weapon, an element or a drop makes, from which side it
// comes, and which song plays where. Songs grow stronger by themselves while a fight goes on.
'use strict';
(function () {
  const A = () => window.AldriaAudio;
  const SAVE = 'aldria_volume';
  const vol = G.volume = Object.assign({ music: 0.55, sfx: 1, on: true }, G.store.get(SAVE, {}));
  G.setVolume = o => { Object.assign(vol, o); G.store.set(SAVE, vol); const a = A(); if (a) { a.volume({ music: vol.music, sfx: vol.sfx }); a.mute(!vol.on); } };
  const wake = () => { const a = A(); if (!a) return; a.unlock(); G.setVolume({}); G.song(); };
  for (const e of ['pointerdown', 'keydown']) window.addEventListener(e, wake, { passive: true });

  const EL = { 'ไฟ': 'fire', 'น้ำ': 'ice', 'ลม': 'wind', 'สายฟ้า': 'bolt', 'พิษ': 'poison', 'แสง': 'light', 'ศักดิ์สิทธิ์': 'light', 'มืด': 'dark', 'วิญญาณ': 'dark', 'ดิน': 'earth', 'เลือด': 'blood' };
  const elOf = g => { const e = ((g && g.element) || '').split('/')[0]; if (g && (g.rx || []).includes('สายฟ้า')) return 'bolt'; return EL[e] || 'steel'; };
  const weapon = () => (G.pl && G.weaponOf ? G.weaponOf(G.pl) : 'ดาบ');
  const play = (name, o) => { const a = A(); if (a && vol.on && name) a.sfx(name, o || {}); };
  const PLAIN = { skill: 1, swing: 1, drop: 1 }, ALIAS = { kill: 'kill', lose: 'die', zap: 'hit_bolt', ice: 'hit_ice', puff: 'summon' };
  G.sfx = (name, gap, x) => {
    if (name === 'swing') return play(A() && A().swingOf(weapon()));
    if (name === 'skill') return play('cast_' + elOf(x));
    if (!(name in PLAIN)) play(ALIAS[name] || name);
  };
  // something at a place: left or right of the hero, softer the farther away
  G.sfxAt = (W, name, at, o) => {
    const p = W.player; if (!at || !p) return play(name, o && o.dur ? { dur: o.dur } : null); const d = Math.hypot(at.x - p.x, at.z - p.z); if (d > 1100) return;
    if (name === 'drop') name = A() && A().dropOf(o); const q = { x: G.clamp((at.x - p.x) / 620, -1, 1), vol: G.clamp(1.15 - d / 1100, 0.15, 1) }; if (o && o.dur) q.dur = o.dur; play(name, q);
  };
  G.sfxHit = (W, e, el, crit) => { const a = A(); if (!a) return; G.sfxAt(W, a.hitOf(weapon(), el === 'กายภาพ' ? undefined : el), e); if (crit) G.sfxAt(W, 'crit', e); };

  let now = null;
  G.song = name => {
    if (name !== undefined) now = name; const a = A(); if (!a) return; if (!now) { a.music(null); return; }
    a.music(now === 'boss' ? a.bossSong(G.W && G.W.map && !G.W.pit ? G.W.map.dungeon : 0) : now);
  };
})();
