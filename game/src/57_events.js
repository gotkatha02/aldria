// 57_events.js — the one place where parts made by other orders listen to the game. The rules tell what happens once,
// with G.tell(what, data) (the list is in game/README.md); a part whose script is loaded is connected here.
'use strict';
(function () {
  const dun = W => (W && W.map && W.map.dungeon >= 1 && W.map.dungeon <= 7 ? G.dunInfo(W.map.dungeon) : null);
  // where it happened, the same words for every message
  G.whereNow = W => { const d = dun(W); return { dungeon: d ? d.no : 0, sin: d ? d.sin : null, floor: (W && W.run && W.run.floor) || 0, kind: W ? W.kind : null, pit: (W && W.run && W.run.pit) || 0, difficulty: (W && W.run && W.run.difIndex) || 0, hero: G.pl && G.pl.sin, level: G.pl && G.pl.level, t: W ? +W.t.toFixed(1) : 0 }; };
  // the end of a floor, however it came
  G.floorOver = W => {
    if (W.toldOver || !W.over) return; W.toldOver = true; const o = W.over, at = G.whereNow(W); if (W.kind === 'town' || W.kind === 'dummy') return; const R = W.run; R.clock = (R.clock || 0) + W.t;      // the whole run so far
    if (!o.win) { if (!o.left) G.tell('death', Object.assign(at, { reason: o.reason, by: Object.entries(W.hurtBy || {}).sort((a, b) => b[1] - a[1]).map(q => q[0]).slice(0, 3), blow: W.lastBlow || null })); return; }
    if (o.boss) G.tell('clear', Object.assign(at, { first: at.dungeon > (G.pl.cleared || 0), time: Math.round(R.clock) })); else if (o.pit) G.tell('pit', at); else G.tell('floorDone', at);
  };

  let CLS = null; G.classOf = g => { if (!CLS) { CLS = {}; for (const k in G.GEM_CLASS) for (const id of G.GEM_CLASS[k].split(' ')) CLS[id] = k; } return CLS[g.id] || null; };

  // ------------------------------------------------------------------ order 19: parts of monsters, the book of looks, dyes
  const A = window.AldriaWardrobe, ward = G.ward = A ? A.create(G.sys) : null, NEW = { look: 'หน้าตาใหม่', dye: 'ปลดสีย้อม', costume: 'ปลดชุดแต่งตัว' };
  if (ward) G.listen((what, d) => {
    const pl = G.pl, S = pl && pl.inv; if (!S) return; let r = null;
    if (what === 'open') r = ward.open(S);
    else if (what === 'kill') { r = ward.onKill(S, { name: d.name, kind: d.kind, sin: d.sin }); const W = G.W; if (W && r.parts) for (const n in r.parts) { W.parts = W.parts || {}; W.parts[n] = (W.parts[n] || 0) + r.parts[n]; } if (r.parts) G.tell('parts', r.parts); }
    else if (what === 'loot') r = ward.onLoot(S, d);
    else if (what === 'clear') r = ward.onClear(S, { sin: d.sin, hero: pl.sin, difficulty: d.difficulty });
    else if (what === 'pit') r = ward.onPit(S, d.pit);
    else if (what === 'skill') r = ward.onSkill(S, { from_class: G.classOf(d.gem), ninja_school: d.gem.school });
    const big = what === 'open' ? [] : ((r && r.news) || []).filter(n => n.kind !== 'look'); if (big.length && G.say) G.say(big.slice(0, 2).map(n => NEW[n.kind] + ' ' + n.name).join(' · ') + (big.length > 2 ? ' และอีก ' + (big.length - 2) : ''));
  });
  G.partName = n => (A && A.PARTS && A.PARTS[n] ? A.PARTS[n][1] : n);

  // ------------------------------------------------------------------ orders 23 and 24 listen under these names
  for (const k of ['AldriaJournal', 'AldriaGuide']) if (window[k] && typeof window[k].on === 'function') G.listen((what, d) => window[k].on(what, d));
})();
