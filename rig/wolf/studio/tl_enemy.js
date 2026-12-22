// tl_enemy.js — ศัตรูและบอส (enemies and bosses) in the Totem Legend look, from the combat rules of the design doc:
//   · 32 statuses on an enemy: one looping set of pieces per status that follows its target until the status ends (replaces the old icons)
//   · the 16 elite affixes (each with its own look and a badge above the name), the boss crown
//   · stagger gauge and break, enemy death with potion-refill orbs, explode-on-death
//   · warnings of enemy and boss attacks: red ground shapes (circle, cone, line, donut, rain, instant-death), yellow / purple body flashes, aim lines
// TL units (hero ≈ 72 px, training dummy ≈ 63 px tall, 1 m = 24 px). Statuses are started by vfx.js hit() through TL.status.
(function (root) {
  const TL = root.VFXTL || (typeof require !== 'undefined' ? require('./vfx_tl.js') : null); if (!TL) return;
  const { VK, K3, SH, TLA } = TL;
  const M = 24, TAU = Math.PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = k => k * k * (3 - 2 * k), RND = () => TL.RND(), R = (a, b) => a + (b - a) * TL.RND();
  const sys = () => VK.sys('top'), pal = k => TL.pal(k);
  const rgba = (h, a) => { h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); return 'rgba(' + [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(',') + ',' + a + ')'; };
  const LG = (id, stops, x2, y2) => TL.lg(id, 0, 0, x2 == null ? 0 : x2, y2 == null ? 1 : y2, stops);

  // ---------------- pictures ----------------
  // a round badge for an elite affix (shown in a row above the name): a gradient disc in the affix colour with a white symbol
  const BADGE = (c1, c2, sym) => TL.SVG(26, 26, LG('bg', [[0, c1], [1, c2]]) + TL.rg('sh', 0.35, 0.25, 0.7, [[0, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']]),
    `<circle cx="13" cy="13" r="12.2" fill="url(#bg)"/><circle cx="13" cy="13" r="12.2" fill="url(#sh)"/><circle cx="13" cy="13" r="11.2" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="1"/>` + sym);
  const W = 'fill="#ffffff"', WS = (w) => `stroke="#ffffff" stroke-width="${w || 2.2}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  const SYM = {
    fast: `<path d="M7 8 L12 13 L7 18 M13 8 L18 13 L13 18" ${WS(2.8)}/>`,
    thick: `<path d="M13 19.6 C6.4 15 6 9.6 9.6 8.4 C11.4 7.9 12.6 9 13 10.2 C13.4 9 14.6 7.9 16.4 8.4 C20 9.6 19.6 15 13 19.6 Z" ${W}/><path d="M10.2 10.6 C9.4 11 9.2 12 9.5 12.8" stroke="#ff9aa0" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
    bomb: `<circle cx="12" cy="15.2" r="5.4" ${W}/><path d="M15.2 10.6 L17.6 8" ${WS(2)}/><path d="M19 4.6 L19.7 6.6 L21.7 7.2 L19.7 7.9 L19 9.9 L18.3 7.9 L16.3 7.2 L18.3 6.6 Z" fill="#fff4a0"/><circle cx="10.2" cy="13.6" r="1.4" fill="#ffb05a"/>`,
    fire: `<path d="M13 4.6 C15.6 8.4 18.2 10.6 18.2 14.6 C18.2 18.2 15.9 20.4 13 20.4 C10.1 20.4 7.8 18.2 7.8 15.1 C7.8 12.6 9.5 11.3 10.6 9.4 C11 11.6 12 12.4 12.8 12.6 C12.6 10 12.4 7.4 13 4.6 Z" ${W}/><path d="M13 13.6 C14.6 15 15.2 16.2 15.2 17.2 C15.2 18.6 14.2 19.4 13 19.4 C11.8 19.4 10.8 18.6 10.8 17.3 C10.8 15.9 12 15 13 13.6 Z" fill="#ffb05a"/>`,
    frost: `<path d="M13 4.6 L13 21.4 M5.7 8.8 L20.3 17.2 M5.7 17.2 L20.3 8.8" ${WS(2)}/><path d="M11 6.6 L13 8.4 L15 6.6 M11 19.4 L13 17.6 L15 19.4 M6.9 11.6 L9.4 11.1 L8.6 8.7 M19.1 14.4 L16.6 14.9 L17.4 17.3 M6.9 14.4 L9.4 14.9 L8.6 17.3 M19.1 11.6 L16.6 11.1 L17.4 8.7" ${WS(1.3)}/>`,
    spark: `<path d="M14.6 4.4 L8.4 14.2 L12.6 14.2 L11 21.6 L17.6 11.4 L13.4 11.4 Z" ${W}/>`,
    venom: `<path d="M7.6 6.6 C10 7.8 16 7.8 18.4 6.6 C17.4 10 15.4 13.4 13 18.6 C10.6 13.4 8.6 10 7.6 6.6 Z" ${W}/><path d="M13 18.8 C12 20.2 12 21.4 13 21.9 C14 21.4 14 20.2 13 18.8 Z" fill="#e8ffa0"/><path d="M10.2 8.6 L12 13" stroke="#a8e040" stroke-width="1.1" stroke-linecap="round"/>`,
    regen: `<path d="M6.6 18.6 C6.6 11.2 11.6 6.8 19.4 6.8 C19.4 14.2 15.2 19.4 7.6 19.4 Z" ${W}/><path d="M7.8 18.4 L15.6 10.8 M11 15.2 L11.2 12.4 M13.4 12.8 L13.8 10.6" stroke="#4a9a3a" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
    shield: `<path d="M13 4.8 L19.6 7.4 C19.6 13.6 17 18 13 20.8 C9 18 6.4 13.6 6.4 7.4 Z" ${W}/><path d="M13 7.6 L13 18" stroke="#7fd6ff" stroke-width="1.5" stroke-linecap="round"/><path d="M8.6 9 C8.8 12 9.6 14.4 11 16.4" stroke="#7fd6ff" stroke-width="1" fill="none" stroke-linecap="round"/>`,
    leader: `<path d="M8.6 4.6 L8.6 21.4" ${WS(2.2)}/><path d="M9.4 5.6 L19.6 8.2 L15.8 10.8 L19.6 13.4 L9.4 15.2 Z" ${W}/>`,
    summon: `<circle cx="13" cy="13" r="6.6" ${WS(1.8)}/><circle cx="13" cy="13" r="2.3" ${W}/><circle cx="13" cy="5.4" r="1.7" ${W}/><circle cx="19.6" cy="16.8" r="1.7" ${W}/><circle cx="6.4" cy="16.8" r="1.7" ${W}/>`,
    warp: `<path d="M13 13 C13 11.4 14.8 11.4 14.8 13 C14.8 15.4 11.2 15.4 11.2 13 C11.2 9.4 16.8 9.4 16.8 13 C16.8 17.6 9.2 17.6 9.2 13 C9.2 8 15 6.4 18.8 8.4" ${WS(1.9)}/>`,
    steady: `<path d="M13 8 L13 19.6 M9.4 10.8 L16.6 10.8 M7 15.2 C7.4 18.6 10 20.2 13 20.2 C16 20.2 18.6 18.6 19 15.2" ${WS(2)}/><circle cx="13" cy="6.2" r="1.9" ${WS(1.6)}/>`,
    invis: `<path d="M5.4 13 C8 8.8 18 8.8 20.6 13 C18 17.2 8 17.2 5.4 13 Z" ${WS(1.8)}/><circle cx="13" cy="13" r="2.4" ${W}/><path d="M7 19.2 L19 6.8" ${WS(2.1)}/>`,
    thorns: `<path d="M13 4.4 L15.2 13.4 L10.8 13.4 Z M4.8 18.4 L12 14.8 L12.8 18.8 Z M21.2 18.4 L14 14.8 L13.2 18.8 Z" ${W}/><circle cx="13" cy="16" r="2.6" ${W}/>`,
    boss: `<path d="M6 17 L6.6 8.6 L10.1 12.4 L13 6.4 L15.9 12.4 L19.4 8.6 L20 17 Z" ${W}/><rect x="6" y="17.6" width="14" height="2.6" rx="1.1" ${W}/><circle cx="13" cy="13.6" r="1.4" fill="#ff8a3a"/>`,
  };
  // the three-coloured 'resist all elements' badge: red / blue / yellow wedges round a white hexagon
  const wedge = (a0, a1, c) => { const p = a => [13 + Math.cos(a) * 12.2, 13 + Math.sin(a) * 12.2].map(v => v.toFixed(2)).join(' '); return `<path d="M13 13 L${p(a0)} A12.2 12.2 0 0 1 ${p(a1)} Z" fill="${c}"/>`; };
  const RESIST = TL.SVG(26, 26, TL.rg('sh', 0.35, 0.25, 0.7, [[0, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]),
    wedge(-Math.PI / 2, Math.PI / 6, '#ff5a3a') + wedge(Math.PI / 6, Math.PI * 5 / 6, '#3a9aff') + wedge(Math.PI * 5 / 6, Math.PI * 3 / 2, '#ffc83a') + `<circle cx="13" cy="13" r="12.2" fill="url(#sh)"/>` +
    `<path d="M13 8 L17.3 10.5 L17.3 15.5 L13 18 L8.7 15.5 L8.7 10.5 Z" fill="#ffffff" fill-opacity=".9"/>`);
  const AFF = {                         // affix: [Thai name, badge colours]
    fast: ['ว่องไว', '#a8f6ff', '#1a8ac8'], thick: ['เลือดหนา', '#ff9a9a', '#b8142a'], bomb: ['ระเบิดตอนตาย', '#ffc07a', '#c8400c'], fire: ['ไฟลุก', '#ffc85a', '#e0400c'],
    frost: ['หนาวเหน็บ', '#d8f6ff', '#2a7fc0'], spark: ['ประกายสายฟ้า', '#e8c0ff', '#7a2ad8'], venom: ['เขี้ยวพิษ', '#e0ff9a', '#4a9a1a'], regen: ['ฟื้นตัว', '#c8ffb8', '#2a8a3a'],
    shield: ['โล่วิญญาณ', '#f0fcff', '#3a9ac8'], leader: ['ผู้นำฝูง', '#ffe89a', '#b8741a'], summon: ['ผู้เรียก', '#d0a8ff', '#4a1a8a'], warp: ['วาร์ป', '#f6b0ff', '#8a1aa8'],
    steady: ['ไม่หวั่นไหว', '#fff2b8', '#c8901a'], invis: ['ล่องหน', '#eef0f6', '#6a7084'], thorns: ['หนามแหลม', '#f0c890', '#7a4a1a'], boss: ['บอส', '#ffc07a', '#d8601a'],
  };
  const art = {};
  for (const k in AFF) art['en:b_' + k] = BADGE(AFF[k][1], AFF[k][2], SYM[k]);
  art['en:b_resist'] = RESIST;
  Object.assign(art, {
    // weak: two violet chevrons pointing down
    'en:chev': TL.SVG(24, 28, LG('c', [[0, '#f0d8ff'], [0.5, '#b070f0'], [1, '#5a1a98']]),
      `<path d="M3 2.5 L12 10.5 L21 2.5 L21 8.5 L12 16.5 L3 8.5 Z" fill="url(#c)"/><path d="M3 12 L12 20 L21 12 L21 18 L12 26 L3 18 Z" fill="url(#c)"/>` +
      `<path d="M4.2 3.9 L12 10.8 M4.2 13.4 L12 20.3" stroke="#ffffff" stroke-width="1.2" opacity=".75" stroke-linecap="round"/>`),
    // taunt: the four-bracket anger mark, red with a pink inner line
    'en:anger': TL.SVG(26, 26, '',
      `<g fill="none" stroke-linecap="round"><path d="M4.5 10 C9 10 10 9 10 4.5 M16 4.5 C16 9 17 10 21.5 10 M21.5 16 C17 16 16 17 16 21.5 M10 21.5 C10 17 9 16 4.5 16" stroke="#e8203a" stroke-width="3.8"/>` +
      `<path d="M5 10 C9 10 10 9 10 5 M16 5 C16 9 17 10 21 10 M21 16 C17 16 16 17 16 21 M10 21 C10 17 9 16 5 16" stroke="#ffa0a8" stroke-width="1.2"/></g>`),
    // freeze: a faceted block of ice with white edges, streaks and inner cracks (drawn see-through over the frozen enemy)
    'en:ice': TL.SVG(64, 112, LG('f', [[0, 'rgba(230,250,255,0.34)'], [0.5, 'rgba(150,215,255,0.2)'], [1, 'rgba(90,180,250,0.36)']]) + LG('s', [[0, 'rgba(120,200,255,0.5)'], [1, 'rgba(40,110,200,0.55)']]) + LG('t', [[0, '#ffffff'], [1, '#c8f0ff']]),
      `<path d="M6 16 L13 7 L46 5 L58 14 L58 104 L46 110 L8 108 L6 100 Z" fill="url(#f)"/><path d="M46 5 L58 14 L58 104 L46 110 Z" fill="url(#s)"/><path d="M6 16 L13 7 L46 5 L58 14 L45 18 Z" fill="url(#t)" opacity=".8"/>` +
      `<path d="M45 18 L46 110" stroke="#ffffff" stroke-width="1.2" opacity=".8"/><path d="M6 16 L45 18 L58 14" stroke="#ffffff" stroke-width="1.4" fill="none" opacity=".9"/>` +
      `<path d="M12 30 L22 22 M10 46 L30 28 M14 60 L20 55" stroke="#ffffff" stroke-width="2.4" opacity=".55" stroke-linecap="round"/><path d="M50 30 L54 26 M51 44 L55 40" stroke="#ffffff" stroke-width="1.4" opacity=".6" stroke-linecap="round"/>` +
      `<path d="M28 108 L31 92 L26 84 L33 74 M31 92 L38 88" stroke="#e8fbff" stroke-width="1" fill="none" opacity=".7"/><path d="M8 108 L13 100 L20 108 L27 99 L34 108 L41 100 L46 110 Z" fill="#ffffff" opacity=".35"/>`),
    // confuse: a spinning violet-to-gold spiral
    'en:spiral': TL.SVG(26, 26, LG('g', [[0, '#ffe07a'], [1, '#a050e8']], 1, 0),
      `<path d="M13 13 C13 11.4 14.8 11.4 14.8 13 C14.8 15.6 11 15.6 11 13 C11 9.2 17 9.2 17 13 C17 17.8 9 17.8 9 13 C9 7.4 19 7.4 19 13 C19 18.4 12 20.6 7.4 18" stroke="url(#g)" stroke-width="2.6" fill="none" stroke-linecap="round"/>`),
    // confused: a question mark, violet
    'en:q': TL.SVG(16, 26, LG('q', [[0, '#f4d8ff'], [1, '#8a2ad8']]),
      `<path d="M2.4 7.6 C2.4 2.6 13.6 1.6 13.6 7.6 C13.6 11.6 9.6 12 9.4 16.4 L6.4 16.4 C6.2 10.6 10.4 10.4 10.4 7.6 C10.4 5 5.8 5.2 5.6 7.8 Z" fill="url(#q)"/><circle cx="7.9" cy="21.6" r="2.4" fill="url(#q)"/>` +
      `<path d="M4 6.6 C4.6 4.4 8 3.6 10 4.6" stroke="#ffffff" stroke-width="1.1" fill="none" opacity=".7" stroke-linecap="round"/>`),
    // light mark: a gold four-point star in a thin ring with four studs
    'en:sigil': TL.SVG(28, 28, LG('g', [[0, '#fff6c8'], [1, '#e8a01a']]),
      `<circle cx="14" cy="14" r="11" fill="none" stroke="url(#g)" stroke-width="1.6"/><path d="M14 4.5 L16 12 L23.5 14 L16 16 L14 23.5 L12 16 L4.5 14 L12 12 Z" fill="url(#g)"/><circle cx="14" cy="14" r="2.2" fill="#ffffff"/>` +
      `<circle cx="14" cy="2.6" r="1.3" fill="#ffe08a"/><circle cx="25.4" cy="14" r="1.3" fill="#ffe08a"/><circle cx="14" cy="25.4" r="1.3" fill="#ffe08a"/><circle cx="2.6" cy="14" r="1.3" fill="#ffe08a"/>`),
    // mark: a red marker pointing down at the enemy
    'en:diamond': TL.SVG(18, 24, LG('r', [[0, '#ffb0a8'], [0.5, '#ff3a3a'], [1, '#9a0a1a']]),
      `<path d="M9 1 L16.5 8 L9 23 L1.5 8 Z" fill="url(#r)"/><path d="M9 1 L1.5 8 L9 9.6 Z" fill="#ffffff" opacity=".55"/><path d="M9 9.6 L16.5 8 L9 23 Z" fill="#7a0612" opacity=".35"/>`),
    // fear: a trembling purple exclamation mark
    'en:excl': TL.SVG(12, 30, LG('p', [[0, '#f0c8ff'], [1, '#7a1ab8']]),
      `<path d="M2.6 3.6 C2.6 0.6 9.4 0.6 9.4 3.6 L8 19 C7.8 21 4.2 21 4 19 Z" fill="url(#p)"/><circle cx="6" cy="25.6" r="3.2" fill="url(#p)"/><path d="M4.2 3.6 L5 14" stroke="#ffffff" stroke-width="1.2" opacity=".7" stroke-linecap="round"/>`),
    // web: a sagging cobweb with dew drops
    'en:web': TL.SVG(60, 60, '',
      `<g stroke="#f2f4ff" stroke-width="1" fill="none" opacity=".85">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * TAU + 0.2; return `<path d="M30 30 L${(30 + Math.cos(a) * 29).toFixed(1)} ${(30 + Math.sin(a) * 29).toFixed(1)}"/>`; }).join('')}` +
      [8, 15, 22].map(r => { let d = ''; for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU + 0.2, b = (i + 0.5) / 8 * TAU + 0.2, x = 30 + Math.cos(a) * r, y = 30 + Math.sin(a) * r, cx = 30 + Math.cos(b) * r * 0.82, cy = 30 + Math.sin(b) * r * 0.82; d += i ? ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}`; } return `<path d="${d}"/>`; }).join('') +
      `</g><circle cx="44" cy="22" r="1.4" fill="#ffffff"/><circle cx="18" cy="41" r="1.2" fill="#ffffff"/><circle cx="37" cy="45" r="1" fill="#e8f4ff"/>`),
    // buff (enemy powered up): a chunky orange arrow pointing up
    'en:up': TL.SVG(20, 24, LG('u', [[0, '#ffe07a'], [1, '#e8401a']]),
      `<path d="M10 1 L19 11 L13.4 11 L13.4 23 L6.6 23 L6.6 11 L1 11 Z" fill="url(#u)"/><path d="M10 2.6 L3.6 9.6" stroke="#ffffff" stroke-width="1.3" opacity=".7" stroke-linecap="round"/>`),
    // thorns: one curved brown thorn, point up
    'en:thorn': TL.SVG(12, 30, LG('t', [[0, '#f6dcae'], [0.5, '#b07a3a'], [1, '#5a3414']]),
      `<path d="M1.5 30 C3.4 20 4.6 10 7 0 C8 10 9 20 10.5 30 Z" fill="url(#t)"/><path d="M6.6 3 C5.6 10 4.8 18 4 27" stroke="#fff2d0" stroke-width="1" fill="none" opacity=".6"/>`),
    // a heart orb (refills the health potion) and a mana orb
    'en:orbR': TL.SVG(24, 24, TL.rg('o', 0.38, 0.32, 0.7, [[0, '#ffffff'], [0.35, '#ff8a8a'], [0.8, '#d8102a'], [1, '#7a0010']]), `<circle cx="12" cy="12" r="10.5" fill="url(#o)"/><path d="M12 16.4 C8 13.6 7.8 10.4 9.8 9.7 C10.9 9.4 11.7 10 12 10.8 C12.3 10 13.1 9.4 14.2 9.7 C16.2 10.4 16 13.6 12 16.4 Z" fill="#ffffff" opacity=".85"/>`),
    'en:orbB': TL.SVG(24, 24, TL.rg('o', 0.38, 0.32, 0.7, [[0, '#ffffff'], [0.35, '#8ac8ff'], [0.8, '#1a5ad8'], [1, '#081a6a']]), `<circle cx="12" cy="12" r="10.5" fill="url(#o)"/><path d="M12 6.8 C13.6 9.4 15.2 11 15.2 13.2 C15.2 15.1 13.8 16.4 12 16.4 C10.2 16.4 8.8 15.1 8.8 13.2 C8.8 11 10.4 9.4 12 6.8 Z" fill="#ffffff" opacity=".85"/>`),
  });
  TL.art(art);

  // ---------------- the target's frame ----------------
  // tilt: how far a knocked-down dummy lies over (vfx.js draws the same angle); body point at `frac` dummy heights up and `side` px across → [dx, z]
  const tilt = T => (T.st.down > 0 ? Math.min(1.25, (2.2 - Math.min(2.2, T.st.down)) * 12) : 0);
  const bp = (e, T, frac, side) => { const th = tilt(T), h = e.h * frac, s = side || 0; return [s * Math.cos(th) + h * Math.sin(th), -s * Math.sin(th) + h * Math.cos(th)]; };
  // the dummy's outline in TL screen px around its feet point (x, y): post, cross bar, sack, head — used for glows, rims, ghosts and flashes
  function dummyPath(g, x, y, h, th) {
    g.save(); g.translate(x, y); g.rotate(th || 0);
    const rr = (x0, y0, w, hh, r) => { g.moveTo(x0 + r, y0); g.arcTo(x0 + w, y0, x0 + w, y0 + hh, r); g.arcTo(x0 + w, y0 + hh, x0, y0 + hh, r); g.arcTo(x0, y0 + hh, x0, y0, r); g.arcTo(x0, y0, x0 + w, y0, r); g.closePath(); };
    g.beginPath(); rr(-0.05 * h, -0.62 * h, 0.1 * h, 0.62 * h, 0.03 * h); rr(-0.47 * h, -0.95 * h, 0.94 * h, 0.1 * h, 0.04 * h); rr(-0.22 * h, -1.12 * h, 0.44 * h, 0.62 * h, 0.16 * h);
    g.moveTo(0.19 * h, -1.27 * h); g.arc(0, -1.27 * h, 0.19 * h, 0, TAU); g.restore();
  }
  const feetXY = (a, e) => a.P(e.x, e.y, e.z || 0);

  // the dummy's silhouette as a picture (cached per size, tilt and colour): solid fill, or only a rim `rw` px wide around it.
  // Drawn at 6 canvas px per TL px so it stays sharp at any zoom. Used for aura rims, the golden 'unflinching' edge, fast afterimages,
  // the see-through shimmer and the yellow / purple / red attack flashes.
  const hr = n => { const v = Math.sin(n * 12.9898 + 4.1414) * 43758.5453; return v - Math.floor(v); };   // a stable pseudo-random number for jitter drawn every frame
  const SIL = {}, SC = 6; let NSIL = 0;
  function sil(h, th, col, rw) {
    h = Math.max(4, Math.round(h / 2) * 2); const k = [h, Math.round(th * 20), col, rw || 0].join('|'); if (SIL[k]) return SIL[k]; if (++NSIL > 60) { for (const q in SIL) delete SIL[q]; NSIL = 1; }
    const pad = 4, w = Math.ceil((h * 1.25 + pad * 2) * SC), hh = Math.ceil((h * 1.55 + pad * 2) * SC), ox = w / 2, oy = hh - pad * SC - h * 0.08 * SC;
    const A = TL.canvas(w, hh), g = A.getContext('2d'); g.setTransform(SC, 0, 0, SC, ox, oy); g.fillStyle = col; dummyPath(g, 0, 0, h, th); g.fill();
    let out = A;
    if (rw) { const B = TL.canvas(w, hh), q = B.getContext('2d'), r = rw * SC; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; q.drawImage(A, Math.cos(a) * r, Math.sin(a) * r); } q.globalCompositeOperation = 'destination-out'; q.drawImage(A, 0, 0); out = B; }
    return (SIL[k] = { c: out, ox: ox / SC, oy: oy / SC, w: w / SC, h: hh / SC });
  }
  // draw a silhouette picture with its feet on screen point (x, y)
  const drawSil = (g, S, x, y) => g.drawImage(S.c, x - S.ox, y - S.oy, S.w, S.h);

  // ---------------- marks above the name ----------------
  // affix badges sit in a row just above the name; status marks stack above them. Marks slide into place when another one ends.
  const MK = (a, i) => { const st = a.st; st.mk = st.mk || [[], [], []]; return st.mk[i]; };
  function place(a, i, T, e, f, dt) {
    const L = MK(a, i); for (let j = L.length - 1; j >= 0; j--) if (!(L[j].t < L[j].life) || L[j]._end) L.splice(j, 1);
    const B = L.filter(q => q.badge), N = L.filter(q => !q.badge), base = (T.st.down > 0 ? 0.75 : 1.56) * e.h + 15.5;
    let tx = 0, tz = base;
    if (f.badge) tx = (Math.max(0, B.indexOf(f)) - (B.length - 1) / 2) * 11.5;
    else tz = base + (B.length ? 12.5 : 0) + Math.max(0, N.indexOf(f)) * 13;
    const k = f.bz == null ? 1 : Math.min(1, dt * 12); f.bx = f.bx == null ? tx : f.bx + (tx - f.bx) * k; f.bz = f.bz == null ? tz : f.bz + (tz - f.bz) * k;
    f.ox = f.bx + (f.dx2 || 0); f.z = f.bz + (f.dz || 0);
  }
  function mark(a, i, T, e, live, o) {
    const tk = o.tick, f = K3.sprite(Object.assign({ x: 0, y: 0, z: 0, follow: e, ox: 0, oy: 0, w: 11, life: 60, fi: 0.08, fo: 0.25, pop: 0.2, s0: 0.3, s1: 1, layer: 'top', until: live, under: '#140a1e', ua: 0.55 }, o, {
      tick: (q, dt) => { if (tk) tk(q, dt); place(a, i, T, e, q, dt); } }));
    MK(a, i).push(f); return f;
  }
  const badge = (a, i, T, e, live, k) => mark(a, i, T, e, live, { n: 'en:b_' + k, w: 10, badge: 1, pop: 0.22, s0: 0.2 });

  // ---------------- small building blocks ----------------
  // a piece glued to the body at `frac` heights up and `side` px across (it tilts with a knocked-down body)
  const stick = (e, T, live, frac, side, o) => { const tk = o.tick; return K3.sprite(Object.assign({ x: 0, y: 0, z: 0, follow: e, ox: 0, oy: 0.6, life: 60, fi: 0.08, fo: 0.25, layer: 'top', until: live }, o, {
    tick: (q, dt) => { const d = bp(e, T, frac, side); q.ox = d[0] + (q.dx2 || 0); q.z = d[1] + (q.dz || 0); if (tk) tk(q, dt); } })); };
  // a painted piece that follows the target: paint(g, x, y, f, al) with (x, y) = its feet on screen
  const paintOn = (e, live, layer, paint, o) => K3.sprite(Object.assign({ x: 0, y: 0, z: 0, follow: e, ox: 0, oy: 0, w: 1, life: 60, fi: 0.12, fo: 0.3, layer, until: live,
    paint: (f, x, y, s, al) => { const g = TL.ctx; g.save(); paint(g, x, y, f, al); g.restore(); } }, o || {}));
  // call fn every `gap` s (a number or a function giving the next gap) while the status lasts
  const emit = (live, gap, fn) => { const nx = () => (typeof gap === 'function' ? gap() : gap); let wait = nx() * R(0.2, 1);
    return SH.every(60, (f, dt) => { if (!live()) { f.life = 0; return; } wait -= dt; while (wait <= 0) { wait += nx(); fn(f); } }); };
  const at3 = (e, d) => [e.x + d[0], e.y + 0.6, (e.z || 0) + d[1]];
  // a soft coloured glow on the ground under the target
  const floorGlow = (e, live, col, r, a0, hz) => paintOn(e, live, 'ground', (g, x, y, f, al) => { const rr = r * (1 + 0.06 * Math.sin(f.t * (hz || 5))); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, TL.K * 1.25);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rr); gr.addColorStop(0, rgba(col, a0 * al)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rr, 0, TAU); g.fill(); });
  // a glowing rim round the whole body (the affix 'aura' colour)
  const rim = (e, T, live, col, rw, a0, hz) => paintOn(e, live, 'top', (g, x, y, f, al) => { const S = sil(e.h, tilt(T), col, rw); g.globalAlpha = al * a0 * (0.72 + 0.28 * Math.sin(f.t * (hz || 4))); g.globalCompositeOperation = 'lighter'; drawSil(g, S, x, y); });
  // a falling drop that lands on the ground (and calls land(x, y) there)
  const drop = (n, p, w, o, land) => K3.sprite(Object.assign({ n, x: p[0], y: p[1], z: p[2], w, life: 2, fi: 0.04, fo: 0.08, vz: 0, layer: 'top',
    tick: (q, dt) => { q.vz -= 260 * dt; if (q.z <= 0 && !q.hit) { q.hit = 1; q.z = 0; q.life = q.t + 0.06; if (land) land(q.x, q.y); } } }, o || {}));
  // an expanding ring on the ground (a splash, a ripple)
  const ripple = (x, y, r0, r1, col, life, wd) => K3.sprite({ x, y, z: 0, w: 1, life: life || 0.4, fi: 0.01, fo: 0.25, layer: 'ground', paint: (f, X, Y, s, al) => { const g = TL.ctx, k = f.t / f.life, r = r0 + (r1 - r0) * Math.sqrt(k);
    g.save(); g.translate(X, Y); g.scale(1, TL.K); g.globalAlpha = al * (1 - k); g.strokeStyle = col; g.lineWidth = (wd || 1.6) / TL.K * 0.6; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.restore(); } });
  // a little round bubble rising from (x, y, z) that pops at the end
  const bubble = (p, r, cols, life, o) => K3.sprite(Object.assign({ x: p[0], y: p[1], z: p[2], w: 1, life: life || 0.8, fi: 0.05, fo: 0.08, vz: 14, layer: 'top', ph: R(0, 6),
    tick: (q) => { q.dx3 = Math.sin(q.t * 7 + q.ph) * 1.4; if (q.t > q.life - 0.07 && !q.pop2) { q.pop2 = 1; const S = sys(); S.add({ im: VK.tx('core', cols[1]), x: q.x, y: q.y, z: q.z, s0: r * 2, s1: r * 4, life: 0.14, add: 1, fo: 0.9 }); } },
    paint: (q, x, y, s, al) => { const g = TL.ctx, rr = r * (0.6 + 0.4 * Math.min(1, q.t / 0.25)); x += q.dx3 || 0; g.save(); const gr = g.createRadialGradient(x - rr * 0.35, y - rr * 0.35, 0, x, y, rr); gr.addColorStop(0, rgba('#ffffff', 0.9 * al)); gr.addColorStop(0.35, rgba(cols[0], 0.75 * al)); gr.addColorStop(1, rgba(cols[1], 0.85 * al));
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill(); g.restore(); } }, o || {}));
  // a puddle on the ground: wobbling edge, darker rim, a light glint. cols = [middle, edge]
  const puddle = (e, live, r, cols, o) => paintOn(e, live, 'ground', (g, x, y, f, al) => { const k = Math.min(1, f.t / 0.35), rr = r * sm(k) * (o && o.grow ? o.grow(f) : 1); if (rr < 0.5) return;
    g.translate(x + ((o && o.dx) || 0), y + 1); g.scale(1, TL.K * 1.15); g.beginPath(); for (let j = 0; j <= 24; j++) { const a = j / 24 * TAU, w = 1 + 0.08 * Math.sin(a * 3 + f.t * 1.6) + 0.06 * Math.sin(a * 5 - f.t * 2.3); j ? g.lineTo(Math.cos(a) * rr * w, Math.sin(a) * rr * w) : g.moveTo(Math.cos(a) * rr * w, Math.sin(a) * rr * w); }
    const gr = g.createRadialGradient(-rr * 0.2, -rr * 0.2, 0, 0, 0, rr * 1.05); gr.addColorStop(0, rgba(cols[0], 0.85 * al)); gr.addColorStop(0.75, rgba(cols[0], 0.8 * al)); gr.addColorStop(1, rgba(cols[1], 0.9 * al)); g.fillStyle = gr; g.fill();
    g.globalAlpha = al * 0.7; g.strokeStyle = '#ffffff'; g.lineWidth = 0.9; g.beginPath(); g.ellipse(-rr * 0.25, -rr * 0.3, rr * 0.35, rr * 0.16, 0, Math.PI * 1.1, Math.PI * 1.75); g.stroke(); }, o);
  // a short lightning zap between two points (cyan-white, or another colour), jagged, re-jagged every frame
  let ZID = 0; const zap = (A, B, col, life, w) => K3.sprite({ x: A[0], y: A[1], z: A[2], w: 1, life: life || 0.1, fi: 0.005, fo: 0.05, layer: 'top', zid: ++ZID * 7.31, paint: (f, X, Y, s, al) => { const g = TL.ctx, b = TL.P(B[0], B[1], B[2]), dx = b[0] - X, dy = b[1] - Y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter'; const pts = []; const fr = Math.floor(f.t * 40); for (let j = 0; j <= 5; j++) { const u = j / 5, o = j && j < 5 ? (hr(f.zid + fr * 1.7 + j) - 0.5) * L * 0.35 : 0; pts.push([X + dx * u + nx * o, Y + dy * u + ny * o]); }
    for (const [lw, c, aa] of [[(w || 1.6) * 3, col || '#59cbff', 0.35], [(w || 1.6), col || '#9fe4ff', 0.9], [(w || 1.6) * 0.45, '#ffffff', 1]]) { g.strokeStyle = c; g.globalAlpha = al * aa; g.lineWidth = lw; g.beginPath(); pts.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
    g.restore(); } });
  // a soft smoke clump (TL smoke texture) — col = 'light|dark'
  const puff = (p, n, col, size, rise, life) => VK.G.smoke(sys(), p[0], p[1], p[2], n, col, size, 6, life || 1, rise == null ? 14 : rise);
  // a gradient hexagon (the resist scales)
  const hexP = (g, x, y, r) => { g.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + Math.PI / 6; j ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); };

  // ---------------- statuses ----------------
  // each spawner(a, e, T, i, live) builds the pieces of one status on target i; every piece ends (fades) when live() turns false
  const ST = {
    // burning: flame tongues lick up the sack, a warm glow on the ground, embers and a thread of smoke
    burn(a, e, T, i, live) {
      floorGlow(e, live, '#ff7a2a', 22, 0.42, 7);
      [[-5.6, 0.5, 10], [1.2, 0.58, 13], [6.4, 0.49, 9.4], [-1.4, 0.93, 7]].forEach(([sd, fr, w], j) => stick(e, T, live, fr, sd, { n: 'cat:flame' + (j % 3), w, ay: 0.95, delay: j * 0.05, fi: 0.12,
        tick: (q) => { q.rot = tilt(T) * 0.6 + Math.sin(q.t * 5 + j) * 0.08; q.sy2 = 1 + 0.2 * Math.sin(q.t * 13 + j * 2); q.sx = 1 + 0.12 * Math.sin(q.t * 9 + j); } }));
      emit(live, () => R(0.07, 0.14), () => { const d = bp(e, T, R(0.6, 1.1), R(-8, 8)); K3.embers(e.x + d[0], e.y, (e.z || 0) + d[1], 1, { spd: 16, up: 70, s: 0.8 }); });
      emit(live, 0.55, () => puff(at3(e, bp(e, T, 1.2, R(-3, 3))), 1, '#b0a49a|#3a302c', 15, 24, 1.1));
    },
    // poisoned: a bubbling green-violet puddle, bubbles rise off the body and pop, violet drops fall, a sour haze
    poison(a, e, T, i, live) {
      puddle(e, live, 15, ['#8ad83a', '#4a1a6a']);
      emit(live, () => R(0.16, 0.26), () => { const d = bp(e, T, R(0.55, 1.15), R(-9, 9)); bubble(at3(e, d), R(2.2, 3.4), ['#e8ffa0', '#6aa020'], R(0.6, 0.9)); });
      emit(live, () => R(0.35, 0.55), () => { const d = bp(e, T, 0.5, R(-6, 6)); drop('jag:vdrop', at3(e, d), 4.4, null, (x, y) => ripple(x, y, 1, 6, '#c8ff7a', 0.35)); });
      emit(live, () => R(0.5, 0.8), () => { bubble([e.x + R(-10, 10), e.y + R(-3, 3), 0.5], R(1.2, 2), ['#d8ff8a', '#4a8a1a'], R(0.25, 0.4), { vz: 0 }); });
      emit(live, 0.7, () => puff(at3(e, bp(e, T, R(0.3, 0.9), R(-6, 6))), 1, '#d8f0a0|#4a2a6a', 12, 10, 1));
    },
    // bleeding: red drops fall and build a pool, a small spurt with every heartbeat
    bleed(a, e, T, i, live) {
      let n = 0; puddle(e, live, 14, ['#c8102a', '#5a0010'], { dx: 2, grow: () => 0.35 + Math.min(0.65, n * 0.08) });
      emit(live, () => R(0.22, 0.34), () => { const d = bp(e, T, R(0.6, 1.05), R(-8, 8)); drop('jag:bdrop', at3(e, d), 4.2, null, (x, y) => { n++; ripple(x, y, 0.5, 5, '#ff5a6a', 0.3, 1.2); }); });
      emit(live, 0.85, () => { const p = at3(e, bp(e, T, 0.82, R(-4, 4))), S = sys(); for (let j = 0; j < 4; j++) { const ang = R(-0.6, 0.6) + (RND() < 0.5 ? 0 : Math.PI);
        S.add({ im: VK.tx('core', '#e8303c'), x: p[0], y: p[1], z: p[2], vx: Math.cos(ang) * R(40, 80), vy: 0, vz: R(20, 60), g: 300, dr: 2, s0: 4, s1: 1.5, life: R(0.3, 0.45), str: 2.4, fo: 0.4 }); } });
    },
    // slowed: frost spreads on the ground round the feet, flakes drift down, a cold mist
    slow(a, e, T, i, live) {
      paintOn(e, live, 'ground', (g, x, y, f, al) => { const k = sm(Math.min(1, f.t / 0.3)), r = 18 * k; g.translate(x, y + 1); g.scale(1, TL.K * 1.2); g.rotate(f.t * 0.25);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, rgba('#e8fbff', 0.55 * al)); gr.addColorStop(0.7, rgba('#9fdcff', 0.45 * al)); gr.addColorStop(1, rgba('#4aa8e8', 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
        g.strokeStyle = rgba('#ffffff', 0.75 * al); g.lineWidth = 0.9; g.lineCap = 'round'; for (let j = 0; j < 9; j++) { const an = j / 9 * TAU, r1 = r * 0.55, r2 = r * (0.86 + 0.1 * Math.sin(j * 3)); g.beginPath(); g.moveTo(Math.cos(an) * r1, Math.sin(an) * r1); g.lineTo(Math.cos(an) * r2, Math.sin(an) * r2);
          g.moveTo(Math.cos(an) * r2 * 0.8, Math.sin(an) * r2 * 0.8); g.lineTo(Math.cos(an + 0.12) * r2 * 0.7, Math.sin(an + 0.12) * r2 * 0.7); g.stroke(); } });
      emit(live, () => R(0.14, 0.22), () => K3.sprite({ n: 'gem:flake', x: e.x + R(-14, 14), y: e.y + R(-2, 4), z: R(52, 66), w: R(4.6, 6.6), life: 1.5, fi: 0.15, fo: 0.4, vz: -26, spin: R(-2, 2), layer: 'top', ph: R(0, 6),
        tick: (q, dt) => { q.x += Math.sin(q.t * 3 + q.ph) * 6 * dt; if (q.z < 1) q.vz = 0; } }));
      emit(live, 0.6, () => puff([e.x + R(-8, 8), e.y + 1, 2], 1, '#f0faff|#7fb0d8', 14, 4, 1.2));
    },
    // shocked: jagged zaps jump between points of the body, a flickering light at the chest, a few sparks
    shock(a, e, T, i, live) {
      const pts = [[0.1, 0], [0.62, 0], [0.9, -19], [0.9, 19], [0.6, -9], [1.05, 9], [1.05, -9], [1.27, -7], [1.36, 6]];
      emit(live, () => R(0.06, 0.13), () => { const A = pts[(RND() * pts.length) | 0], B = pts[(RND() * pts.length) | 0]; if (A === B) return; zap(at3(e, bp(e, T, A[0], A[1])), at3(e, bp(e, T, B[0], B[1])), null, R(0.07, 0.12), R(1.2, 1.8)); });
      paintOn(e, live, 'top', (g, x, y, f, al) => { const d = bp(e, T, 0.85, 0), fl = 0.08 + 0.22 * Math.abs(Math.sin(f.t * 37) * Math.sin(f.t * 13)); g.globalCompositeOperation = 'lighter';
        const gr = g.createRadialGradient(x + d[0], y - d[1], 0, x + d[0], y - d[1], 22); gr.addColorStop(0, rgba('#c8f0ff', fl * al)); gr.addColorStop(1, rgba('#2a5aff', 0)); g.fillStyle = gr; g.beginPath(); g.arc(x + d[0], y - d[1], 22, 0, TAU); g.fill(); });
      emit(live, () => R(0.3, 0.5), () => { const p = at3(e, bp(e, T, R(0.6, 1.3), R(-9, 9))); VK.G.sparks(sys(), p[0], p[1], p[2], 2, '#c8f0ff', 90, 60, 0.25); });
    },
    // stunned: three stars circle above the head (the far ones dimmer)
    stun(a, e, T, i, live) {
      for (let j = 0; j < 3; j++) stick(e, T, live, 1.4, 0, { n: 'peng:star', w: 7.5, pop: 0.2, s0: 0.2, s1: 1, under: '#1a1020', ua: 0.3,
        tick: (q) => { const an = q.t * 4.2 + j * TAU / 3, s = Math.sin(an); q.dx2 = Math.cos(an) * 11.5; q.dz = 1 - s * 2.8; q.oy = s * 2; q.a = s > 0 ? 1 : 0.55; q.rot = q.t * 2.6 + j; } });
    },
    // asleep: Z's float up off the head, a nose bubble swells and shrinks
    sleep(a, e, T, i, live) {
      emit(live, 0.62, () => { const d = bp(e, T, 1.42, 5); K3.sprite({ n: 'sheep:zzz', x: e.x + d[0], y: e.y + 0.6, z: (e.z || 0) + d[1], w: 4, life: 1.4, fi: 0.15, fo: 0.5, s0: 0.7, s1: 1.9, vx: 8, vz: 13, layer: 'top', under: '#140a1e', ua: 0.4,
        ph: R(0, 6), tick: (q, dt) => { q.x += Math.sin(q.t * 4 + q.ph) * 4 * dt; q.rot = Math.sin(q.t * 3) * 0.2; } }); });
      paintOn(e, live, 'top', (g, x, y, f, al) => { const d = bp(e, T, 1.19, 1.5), c = (f.t % 2.2) / 2.2, r = 1 + 3.2 * Math.sin(Math.min(1, c / 0.9) * Math.PI / 2) * (c < 0.92 ? 1 : 0); if (r < 1.2) return;
        const X = x + d[0] + r * 0.6, Y = y - d[1] + r * 0.5, gr = g.createRadialGradient(X - r * 0.35, Y - r * 0.35, 0, X, Y, r); gr.addColorStop(0, rgba('#ffffff', 0.55 * al)); gr.addColorStop(0.45, rgba('#a8dcff', 0.18 * al)); gr.addColorStop(1, rgba('#5aa8e8', 0.5 * al));
        g.fillStyle = gr; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); g.strokeStyle = rgba('#e8f6ff', 0.7 * al); g.lineWidth = 0.5; g.stroke(); });
    },
    // confused: a spiral spins over the head, two small stars chase each other round it
    // confused: spirals and question marks wobble round the head at eye level (the far ones dimmer)
    confuse(a, e, T, i, live) {
      for (let j = 0; j < 4; j++) stick(e, T, live, 1.3, 0, { n: j % 2 ? 'en:q' : 'en:spiral', w: j % 2 ? 4.6 : 7.4, pop: 0.2, s0: 0.2, s1: 1, under: '#140a1e', ua: 0.35, delay: j * 0.04,
        tick: (q) => { const an = -q.t * 3.2 + j * TAU / 4, s = Math.sin(an); q.dx2 = Math.cos(an) * 13; q.dz = 2 - s * 3 + Math.sin(q.t * 7 + j) * 0.8; q.oy = s * 2; q.a = s > 0 ? 1 : 0.5; q.rot = j % 2 ? Math.sin(q.t * 5 + j) * 0.3 : -q.t * 6; } });
    },
    // charmed: pink hearts float up off the head, a soft pink glow on the body
    charm(a, e, T, i, live) {
      rim(e, T, live, '#ff6ac8', 1.4, 0.5, 3);
      emit(live, () => R(0.26, 0.38), () => { const d = bp(e, T, 1.4, R(-7, 7)); K3.sprite({ n: 'sheep:heart', x: e.x + d[0], y: e.y + 0.6, z: (e.z || 0) + d[1], w: R(4.5, 6.5), life: 1.1, fi: 0.08, fo: 0.45, pop: 0.18, s0: 0.4, s1: 1, vz: 18, layer: 'top', ph: R(0, 6),
        tick: (q, dt) => { q.x += Math.sin(q.t * 5 + q.ph) * 6 * dt; } }); });
    },
    // taunted: a red anger mark throbs at the head, red steam, and a red line runs from its eyes to the hero who taunted it
    taunt(a, e, T, i, live) {
      stick(e, T, live, 1.36, 7.5, { n: 'en:anger', w: 9, pop: 0.18, s0: 0.3, s1: 1, under: '#1a0408', ua: 0.4, tick: (q) => { const b = Math.max(0, Math.sin(q.t * 10)); q.sx = q.sy2 = 1 + 0.22 * b * b; } });
      emit(live, 0.5, () => puff(at3(e, bp(e, T, 1.5, R(-4, 4))), 1, '#ffb8a8|#8a1a1a', 7, 22, 0.6));
      paintOn(e, live, 'ground', (g, x, y, f, al) => { const h = TL.P(a.hero.x, a.hero.y, 0), k = Math.min(1, f.t / 0.25); g.translate(0, 0); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        g.setLineDash([3, 3]); g.lineDashOffset = f.t * 14; g.strokeStyle = rgba('#ff3a3a', 0.55 * al * (0.7 + 0.3 * Math.sin(f.t * 8))); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (h[0] - x) * k, y + (h[1] - y) * k); g.stroke(); });
    },
    // weakened: violet chevrons slide down over and over (a mark above the name), violet mist sinks off the body
    weak(a, e, T, i, live) {
      mark(a, i, T, e, live, { n: 'en:chev', w: 8.5, tick: (q) => { const c = (q.t * 1.1) % 1; q.dz = 2 - c * 4; q.a = c < 0.8 ? 1 : 1 - (c - 0.8) / 0.2; } });
      emit(live, 0.45, () => { const p = at3(e, bp(e, T, R(0.7, 1.2), R(-8, 8))); VK.G.smoke(sys(), p[0], p[1], p[2], 1, '#d8b8ff|#3a1a5a', 10, 4, 0.9, -12); });
    },
    // bound: two bands of chain round the body with a padlock in front
    bind(a, e, T, i, live) {
      const flashAt = at3(e, bp(e, T, 0.85, 0)); VK.G.flare(sys(), flashAt[0], flashAt[1], flashAt[2], 30, '#e3eeff', 0.16); VK.G.sparks(sys(), flashAt[0], flashAt[1], flashAt[2], 4, '#ffe08a', 110, 60, 0.3);
      paintOn(e, live, 'top', (g, x, y, f, al) => { const th = tilt(T), k = sm(Math.min(1, f.t / 0.18)), sh = Math.sin(f.t * 30) * Math.max(0, 0.25 - f.t) * 6;
        for (const [fr, rx] of [[0.66, 12], [0.98, 11.5]]) { const d = bp(e, T, fr, 0), cx = x + d[0] + sh, cy = y - d[1], N = 11;
          for (let j = 0; j < N; j++) { const an = j / N * TAU + f.t * 0.15, s = Math.sin(an); if (s < -0.15 && Math.abs(Math.cos(an)) < 0.8) continue;
            const lx = cx + Math.cos(an) * rx * k * Math.cos(th), ly = cy + s * 3.2 * k - Math.cos(an) * rx * Math.sin(th) * k, ta = Math.atan2(Math.cos(an) * 3.2, -Math.sin(an) * rx) + th;
            g.save(); g.translate(lx, ly); g.rotate(ta); g.globalAlpha = al * (s > 0 ? 1 : 0.55); const face = j % 2 === 0, lw = face ? 2.9 : 3.2, lh = face ? 1.7 : 0.55;   // links alternate face-on and edge-on
            g.strokeStyle = s > 0 ? '#5a6478' : '#3a4050'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, lw, lh, 0, 0, TAU); g.stroke();
            g.strokeStyle = s > 0 ? '#e8eef8' : '#8a94a8'; g.lineWidth = 0.6; g.beginPath(); g.ellipse(0, -0.2, lw, lh, 0, Math.PI * 1.05, Math.PI * 1.85); g.stroke(); g.restore(); } }
        const d = bp(e, T, 0.66, 0), X = x + d[0] + sh, Y = y - d[1] + 3.6; g.globalAlpha = al; g.strokeStyle = '#c8d0dc'; g.lineWidth = 1.1; g.beginPath(); g.arc(X, Y - 1.8, 1.7, Math.PI, 0); g.stroke();
        const gr = g.createLinearGradient(X, Y - 1.8, X, Y + 2.6); gr.addColorStop(0, '#ffe89a'); gr.addColorStop(1, '#b8741a'); g.fillStyle = gr; g.fillRect(X - 2.3, Y - 1.8, 4.6, 4); g.fillStyle = '#5a3a10'; g.fillRect(X - 0.4, Y - 0.6, 0.8, 1.6); });
    },
    // frozen: a block of ice grows round the body (see-through), crystals at its foot, glints and a cold mist; it shatters when the freeze ends
    freeze(a, e, T, i, live) {
      const p0 = at3(e, [0, 30]); VK.G.flare(sys(), p0[0], p0[1], p0[2], 56, '#bff0ff', 0.2); VK.G.glints(sys(), p0[0], p0[1], p0[2], 4, 18, '#e8fbff', 0.5);
      K3.sprite({ n: 'en:ice', x: 0, y: 0, z: 0, follow: e, ox: 0, oy: 1, w: 43, ay: 0.985, a: 0.8, life: 60, fi: 0.04, fo: 0.07, pop: 0.16, s0: 0.65, s1: 1, layer: 'top', until: live,
        tick: (q) => { if (q._end && !q.shat) { q.shat = 1; const S = sys(); VK.G.flare(S, e.x, e.y + 1, 32, 60, '#d8f6ff', 0.2);
          for (let j = 0; j < 12; j++) { const an = R(0, TAU), v = R(60, 160); S.add({ im: VK.tx('shard', '#9fdcff', j % 5), x: e.x + R(-10, 10), y: e.y + 1, z: R(10, 60), vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.5, vz: R(60, 200), g: 700, dr: 0.6, s0: R(5, 9), s1: R(4, 7), life: R(0.5, 0.9), fo: 0.35, rot: R(0, 6), vr: R(-12, 12), bounce: 0.3 }); }
          puff([e.x, e.y + 1, 8], 3, '#f0faff|#8fb8d8', 22, 8, 0.8); } } });
      [[-17, -2.0, 11], [15, -1.2, 9], [19, -0.95, 7], [-12, -1.75, 7]].forEach(([ox, rot, w], j) => K3.sprite({ n: 'gem:icicle', x: 0, y: 0, z: 0, follow: e, ox, oy: 1.2, w, rot, ax: 0.05, ay: 0.5, life: 60, fi: 0.05, fo: 0.08, pop: 0.18, s0: 0.2, s1: 1, delay: 0.05 * j, layer: 'top', until: live }));
      emit(live, 0.5, () => puff([e.x + R(-14, 14), e.y + 1, 2], 1, '#f4fbff|#8fb8d8', 15, 3, 1.2));
      emit(live, () => R(0.5, 0.9), () => { const S = sys(); S.add({ im: VK.tx('star', '#e8fbff'), x: e.x + R(-16, 16), y: e.y + 1.5, z: R(8, 68), s0: 2, s1: 11, life: 0.4, fo: 0.6, add: 1, rot: R(0, 0.8) }); });
    },
    // caged: an iron cage drops round the enemy (bars in front bright, behind dim), gold bands, a lock; dust where it lands
    cage(a, e, T, i, live) {
      paintOn(e, live, 'top', (g, x, y, f, al) => { const drop2 = Math.max(0, 1 - f.t / 0.14), dz = 60 * drop2 * drop2, rx = 19, ry = 4.4, H = 64, N = 9, top = y - H - dz, bot = y - dz;
        if (f.t > 0.14 && !f.land) { f.land = 1; K3.dust(e.x, e.y, 5, { size: 22, spd: 60, life: 0.6 }); VK.G.sparks(sys(), e.x, e.y + 1, 4, 5, '#ffe08a', 120, 70, 0.3); }
        const bar = (j, back) => { const an = j / N * TAU + 0.15, s = Math.sin(an), X = x + Math.cos(an) * rx; if ((s >= 0) === back) return;
          const gr = g.createLinearGradient(X - 1.6, 0, X + 1.6, 0); gr.addColorStop(0, '#14161c'); gr.addColorStop(0.32, back ? '#22262e' : '#3a404c'); gr.addColorStop(0.42, back ? '#4a5060' : '#b8c0cc'); gr.addColorStop(0.56, back ? '#22262e' : '#3a404c'); gr.addColorStop(1, '#14161c');
          g.globalAlpha = al * (back ? 0.55 : 1); g.fillStyle = gr; g.fillRect(X - 1.4, top + s * ry, 2.8, H + 0.01); };
        const ring = (Y, back, wd) => { g.globalAlpha = al * (back ? 0.55 : 1); g.strokeStyle = back ? '#6a4a1a' : '#c8901a'; g.lineWidth = wd; g.beginPath(); g.ellipse(x, Y, rx, ry, 0, back ? Math.PI : 0, back ? TAU : Math.PI); g.stroke();
          if (!back) { g.strokeStyle = '#ffd86a'; g.lineWidth = wd * 0.35; g.beginPath(); g.ellipse(x, Y - wd * 0.2, rx, ry, 0, 0.2, Math.PI - 0.2); g.stroke(); } };
        ring(top, true, 2.6); ring(bot, true, 3); for (let j = 0; j < N; j++) bar(j, true);
        for (let j = 0; j < N; j++) bar(j, false); ring(top, false, 2.6); ring(top + H * 0.5, false, 1.4); ring(bot, false, 3);
        g.globalAlpha = al; const lx = x - 3, ly = y - dz - H * 0.45 + ry; g.strokeStyle = '#c8d0dc'; g.lineWidth = 1.2; g.beginPath(); g.arc(lx, ly - 2, 2.1, Math.PI, 0); g.stroke();
        const lg = g.createLinearGradient(lx, ly - 2, lx, ly + 3); lg.addColorStop(0, '#ffe89a'); lg.addColorStop(1, '#b8741a'); g.fillStyle = lg; g.fillRect(lx - 2.8, ly - 2, 5.6, 4.8); g.fillStyle = '#5a3a10'; g.fillRect(lx - 0.5, ly - 0.6, 1, 2); });
    },
    // rooted: roots burst out of the ground and wind up round the legs, a patch of torn earth
    root(a, e, T, i, live) {
      K3.dust(e.x, e.y, 4, { size: 20, spd: 40, life: 0.6 }); K3.stones(e.x, e.y, 4, { spd: 70, up: 120, s: 0.6 });
      paintOn(e, live, 'ground', (g, x, y, f, al) => { g.translate(x, y + 1); g.scale(1, TL.K * 1.2); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 16); gr.addColorStop(0, rgba('#3a2414', 0.7 * al)); gr.addColorStop(1, rgba('#3a2414', 0));
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.fill(); g.strokeStyle = rgba('#1e120a', 0.8 * al); g.lineWidth = 0.9; for (let j = 0; j < 5; j++) { const an = j * 1.3 + 0.4; g.beginPath(); g.moveTo(Math.cos(an) * 4, Math.sin(an) * 4); g.lineTo(Math.cos(an + 0.2) * 9, Math.sin(an + 0.2) * 9); g.lineTo(Math.cos(an - 0.1) * 14, Math.sin(an - 0.1) * 14); g.stroke(); } });
      const R6 = [[-13, 2, 14, 1], [-8, -2, 22, -1], [-3, 3, 18, 1], [4, -2, 24, -1], [9, 2, 16, 1], [13, -1, 12, -1]];
      paintOn(e, live, 'top', (g, x, y, f, al) => { const grow = sm(Math.min(1, f.t / 0.3)); g.lineCap = 'round';
        R6.forEach(([sx, sy, hz, dir], j) => { const bx = x + sx, by = y + sy * TL.K, wav = Math.sin(f.t * 2 + j) * 1.2, tx2 = x + dir * 3 + wav, ty2 = y - hz * grow, cx2 = bx + dir * 9, cy2 = y - hz * 0.55 * grow;
          const seg = 10; let px = bx, py = by; for (let s = 1; s <= seg; s++) { const u = s / seg, v = 1 - u, qx = v * v * bx + 2 * v * u * cx2 + u * u * tx2, qy = v * v * by + 2 * v * u * cy2 + u * u * ty2;
            g.globalAlpha = al; g.strokeStyle = s < seg * 0.5 ? '#4a2e16' : '#6a8a2a'; g.lineWidth = 3.4 * (1 - u * 0.75) + 0.4; g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy); g.stroke(); px = qx; py = qy; }
          g.strokeStyle = '#b8d878'; g.lineWidth = 0.6; g.globalAlpha = al * 0.7; g.beginPath(); g.moveTo(bx, by - 1); g.quadraticCurveTo(cx2 - dir, cy2, tx2 - dir * 0.6, ty2 + 1); g.stroke();
          if (j % 2 === 0 && grow > 0.8) K3.art(j % 4 ? 'jag:leaf1' : 'jag:leaf0', tx2, ty2 + 2, 3, { rot: dir * 0.7, a: al }); }); });
    },
    // stuck: a pink goo puddle with stretchy strands up the legs and popping bubbles
    sticky(a, e, T, i, live) {
      puddle(e, live, 17, ['#ff7ad0', '#9a1a6a']);
      paintOn(e, live, 'top', (g, x, y, f, al) => { g.lineCap = 'round'; [[-9, 9], [-4, 13], [3, 11], [8, 8]].forEach(([sx, hz], j) => { const st2 = 0.8 + 0.2 * Math.sin(f.t * 2.4 + j), top = y - hz * st2, X = x + sx;
        g.globalAlpha = al * 0.9; g.strokeStyle = '#ff6ac8'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(X, y + 1); g.quadraticCurveTo(X + (j % 2 ? 1.5 : -1.5), y - hz * 0.5, X * 0.6 + x * 0.4, top); g.stroke();
        g.strokeStyle = '#ffd0ee'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(X - 0.6, y); g.quadraticCurveTo(X + (j % 2 ? 0.9 : -2.1), y - hz * 0.5, X * 0.6 + x * 0.4 - 0.6, top + 1); g.stroke(); }); });
      emit(live, () => R(0.25, 0.45), () => bubble([e.x + R(-12, 12), e.y + R(-3, 4), 0.6], R(1.4, 2.4), ['#ffd0ee', '#c8288a'], R(0.25, 0.45), { vz: 0 }));
    },
    // turned to stone (vfx.js paints it grey): cracks spread over the body, grit trickles down, it crumbles when it ends
    petrify(a, e, T, i, live) {
      const p0 = at3(e, bp(e, T, 0.8, 0)); puff(p0, 3, '#e0dcd8|#6a625c', 22, 10, 0.8); VK.G.flare(sys(), p0[0], p0[1], p0[2], 40, '#e8e4dc', 0.16);
      const C = [[[0.55, -6], [0.7, -2], [0.78, -6], [0.92, -3]], [[0.62, 7], [0.8, 3], [0.95, 7], [1.08, 4]], [[1.15, -5], [1.27, -1], [1.38, -4]], [[0.3, 0], [0.45, 1.5]]];
      paintOn(e, live, 'top', (g, x, y, f, al) => { const k = sm(Math.min(1, f.t / 0.4)); g.lineCap = 'round'; g.lineJoin = 'round';
        C.forEach(line => { const n = Math.max(2, Math.round(line.length * k)); g.globalAlpha = al * 0.85; g.strokeStyle = '#2a2624'; g.lineWidth = 1.1; g.beginPath(); for (let j = 0; j < n; j++) { const d = bp(e, T, line[j][0], line[j][1]); j ? g.lineTo(x + d[0], y - d[1]) : g.moveTo(x + d[0], y - d[1]); } g.stroke();
          g.globalAlpha = al * 0.5; g.strokeStyle = '#f0ece4'; g.lineWidth = 0.5; g.beginPath(); for (let j = 0; j < n; j++) { const d = bp(e, T, line[j][0], line[j][1] + 0.7); j ? g.lineTo(x + d[0], y - d[1]) : g.moveTo(x + d[0], y - d[1]); } g.stroke(); }); });
      emit(live, () => R(0.3, 0.6), () => { const p = at3(e, bp(e, T, R(0.6, 1.2), R(-8, 8))); sys().add({ im: VK.tx('shard', '#9a948c', (RND() * 5) | 0), x: p[0], y: p[1], z: p[2], vx: R(-10, 10), vz: 0, g: 400, s0: R(2.5, 4), s1: 2, life: 0.8, fo: 0.3, rot: R(0, 6), vr: R(-6, 6), bounce: 0.2 }); });
      SH.every(60, (f) => { if (!live() && !f.done) { f.done = 1; f.life = 0; K3.stones(e.x, e.y, 7, { spd: 90, up: 160, s: 0.8, col: '#8a8480' }); puff([e.x, e.y + 1, 14], 3, '#e0dcd8|#6a625c', 24, 12, 0.8); } });
    },
    // knocked down: a burst of dust where it falls, small stars circle the head lying on the ground
    down(a, e, T, i, live) {
      SH.every(0.12, (f) => { if (f.t >= 0.1 && !f.done) { f.done = 1; const d = bp(e, T, 1.1, 0); K3.dust(e.x + d[0] * 0.6, e.y, 5, { size: 24, spd: 50, life: 0.7 }); K3.stones(e.x + d[0] * 0.5, e.y, 3, { spd: 60, up: 100, s: 0.5 }); } });
      for (let j = 0; j < 2; j++) stick(e, T, live, 1.27, 0, { n: 'peng:star', w: 5, delay: 0.15, pop: 0.2, s0: 0.2, s1: 1, tick: (q) => { const an = q.t * 4.5 + j * Math.PI, s = Math.sin(an); q.dx2 = Math.cos(an) * 8; q.dz = 9 - s * 2.4; q.a = s > 0 ? 1 : 0.5; q.rot = q.t * 3; } });
    },
    // dulled weapon: a broken sword above the name
    dull(a, e, T, i, live) { mark(a, i, T, e, live, { n: 'gem:swordBroken', w: 8.6, tick: (q) => { q.rot = 0.35 + Math.sin(q.t * 2) * 0.08; } }); },
    // armour broken: a cracked shield above the name, flakes of armour drop off the body
    crack(a, e, T, i, live) {
      mark(a, i, T, e, live, { n: 'wolf:shieldX', w: 11, tick: (q) => { q.dx2 = q.t < 0.25 ? Math.sin(q.t * 60) * 1.2 : 0; } });
      emit(live, () => R(0.6, 1), () => { const p = at3(e, bp(e, T, R(0.6, 1.1), R(-9, 9))); sys().add({ im: VK.tx('shard', '#9fbcee', (RND() * 5) | 0), x: p[0], y: p[1], z: p[2], vx: R(-20, 20), vz: R(10, 40), g: 420, s0: R(3, 4.5), s1: 2.5, life: 0.8, fo: 0.3, rot: R(0, 6), vr: R(-10, 10), bounce: 0.2 }); });
    },
    // marked by light: a gold sigil above the name, gold motes drift down onto the body
    light(a, e, T, i, live) {
      mark(a, i, T, e, live, { n: 'en:sigil', w: 11.5, tick: (q) => { q.rot = q.t * 0.8; } });
      emit(live, () => R(0.18, 0.3), () => { const S = sys(); S.add({ im: VK.tx('star', '#ffd84a'), x: e.x + R(-10, 10), y: e.y + 1, z: R(56, 70), vz: -24, s0: 2, s1: R(5, 8), life: 0.9, fo: 0.5, add: 1, rot: R(0, 0.8) }); });
    },
    // marked as prey: a red reticle turns on the chest and tightens with each pulse
    prey(a, e, T, i, live) { stick(e, T, live, 0.82, 0, { n: 'rab:reticle', w: 16, pop: 0.22, s0: 2, s1: 1, tick: (q) => { q.rot = q.t * 0.9; const p = (q.t * 1.6) % 1; q.sx = q.sy2 = 1 + 0.12 * (1 - p) * (1 - p); } }); },
    // cursed: a violet skull above the name, dark wisps rise off the body
    curse(a, e, T, i, live) {
      mark(a, i, T, e, live, { n: 'wolf:skull', w: 10, tint: 'shadow', tick: (q) => { q.dz = Math.sin(q.t * 2.4) * 1.1; } });
      emit(live, () => R(0.22, 0.34), () => { const p = at3(e, bp(e, T, R(0.5, 1.2), R(-9, 9))); VK.G.smoke(sys(), p[0], p[1], p[2], 1, '#b890ff|#1e0832', 9, 4, 0.9, 26); });
    },
    // a puppet: glowing strings hang from a wooden cross in the sky to its head and both arms, all swaying
    puppet(a, e, T, i, live) {
      paintOn(e, live, 'top', (g, x, y, f, al) => { const sw = Math.sin(f.t * 2.2) * 4, cx = x + sw, cy = y - 118, k = sm(Math.min(1, f.t / 0.3)), h = e.h, ends = [[0, -1.47 * h], [-0.47 * h, -0.9 * h], [0.47 * h, -0.9 * h]];
        g.lineCap = 'round'; ends.forEach(([ex, ey], j) => { const sx = cx + (j - 1) * 7, tx2 = x + ex + sw * 0.3, ty2 = y + ey, my = cy + (ty2 - cy) * k;
          for (const [lw, c, aa] of [[3, '#a8b8f0', 0.35], [0.9, '#ffffff', 0.95]]) { g.globalAlpha = al * aa; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(sx, cy); g.lineTo(sx + (tx2 - sx) * k, my); g.stroke(); } });
        g.globalAlpha = al; const wg = g.createLinearGradient(cx - 12, 0, cx + 12, 0); wg.addColorStop(0, '#7a4a26'); wg.addColorStop(0.5, '#d8a060'); wg.addColorStop(1, '#7a4a26'); g.fillStyle = wg;
        g.save(); g.translate(cx, cy); g.rotate(Math.sin(f.t * 2.2) * 0.12); g.fillRect(-12, -1.4, 24, 2.8); g.fillRect(-1.4, -7, 2.8, 12); g.restore(); });
    },
    // blinded: dark ink smoke swirls round the head over a black band across the eyes
    blind(a, e, T, i, live) {
      paintOn(e, live, 'top', (g, x, y, f, al) => { const d = bp(e, T, 1.29, 0), X = x + d[0], Y = y - d[1], gr = g.createRadialGradient(X, Y, 0, X, Y, 10); gr.addColorStop(0, rgba('#0c0814', 0.85 * al)); gr.addColorStop(0.55, rgba('#1e1430', 0.7 * al)); gr.addColorStop(1, rgba('#1e1430', 0));
        g.fillStyle = gr; g.save(); g.translate(X, Y); g.scale(1, 0.42); g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.restore(); });
      emit(live, () => R(0.1, 0.16), () => { const an = R(0, TAU), d = bp(e, T, 1.29 + Math.sin(an) * 0.08, Math.cos(an) * 9); VK.G.smoke(sys(), e.x + d[0], e.y + 0.6, (e.z || 0) + d[1], 1, '#5a4a6a|#08060e', 9, 3, 0.7, 4); });
    },
    // (not used by a skill yet) a red marker; floating notes; a spinning coin; a trembling '!'; a cobweb; an hourglass; orange arrows
    mark(a, e, T, i, live) { mark(a, i, T, e, live, { n: 'en:diamond', w: 6.6, tick: (q) => { q.dz = Math.abs(Math.sin(q.t * 4)) * 2.4; } }); },
    music(a, e, T, i, live) { emit(live, () => R(0.3, 0.45), () => { const d = bp(e, T, 1.4, R(-8, 8)); K3.sprite({ n: RND() < 0.5 ? 'sheep:noteAV' : 'sheep:noteBV', x: e.x + d[0], y: e.y + 0.6, z: (e.z || 0) + d[1], w: R(4, 5.4), life: 1.1, fi: 0.08, fo: 0.4, pop: 0.15, s0: 0.4, s1: 1, vz: 16, vx: R(-6, 6), layer: 'top', under: '#140a1e', ua: 0.4, tick: (q) => { q.rot = Math.sin(q.t * 6) * 0.25; } }); }); },
    coin(a, e, T, i, live) { mark(a, i, T, e, live, { n: 'x:coin', w: 9, tick: (q) => { q.sx = Math.cos(q.t * 5); if (Math.sin(q.t * 5) > 0.97) { const S = sys(), p = [e.x + q.ox, e.y + 1, (e.z || 0) + q.z]; S.add({ im: VK.tx('star', '#ffe89a'), x: p[0] + 2, y: p[1], z: p[2] + 2, s0: 2, s1: 8, life: 0.25, add: 1, fo: 0.7 }); } } }); },
    fear(a, e, T, i, live) {
      mark(a, i, T, e, live, { n: 'en:excl', w: 4.6, tick: (q) => { q.dx2 = Math.sin(q.t * 47) * 0.7; } });
      emit(live, () => R(0.5, 0.8), () => { const d = bp(e, T, 1.32, R(0, 1) < 0.5 ? -8 : 8); drop('axo:drop', at3(e, d), 2.6, { vz: 20, vx: d[0] > 0 ? 14 : -14 }); });
    },
    web(a, e, T, i, live) { stick(e, T, live, 0.82, 0, { n: 'en:web', w: 32, a: 0.92, pop: 0.18, s0: 0.4, s1: 1, tick: (q) => { q.rot = Math.sin(q.t * 1.3) * 0.05; } }); },
    clock(a, e, T, i, live) { mark(a, i, T, e, live, { n: 'gem:hourglass', w: 7.4, tick: (q) => { const c = q.t % 1.6; q.rot = c < 1.3 ? 0 : Math.PI * sm((c - 1.3) / 0.3); } }); },
    buff(a, e, T, i, live) {
      floorGlow(e, live, '#ff8a2a', 20, 0.3, 4);
      emit(live, () => R(0.22, 0.34), () => { const d = bp(e, T, 0.15, R(-12, 12)); K3.sprite({ n: 'en:up', x: e.x + d[0], y: e.y + 1, z: (e.z || 0) + d[1], w: R(4, 5.4), life: 0.9, fi: 0.1, fo: 0.4, vz: 46, layer: 'top', under: '#1a0a04', ua: 0.35 }); });
    },
  };

  // ---------------- elite affixes (design doc 'ค่าเสริมของศัตรู 16 แบบ'): a badge above the name + the look the doc names as the tell ----------------
  const AF = {
    // fast: two cyan afterimages trail it and shiver, wind streaks rush past
    fast(a, e, T, i, live) {
      paintOn(e, live, 'top', (g, x, y, f, al) => { const S = sil(e.h, tilt(T), '#7fe8ff', 0); for (const [o, aa] of [[12, 0.09], [6, 0.17]]) { g.globalAlpha = al * aa; drawSil(g, S, x + o + Math.sin(f.t * 11 + o) * 1.6, y); } });
      emit(live, () => R(0.09, 0.16), () => { const z = R(8, 66); sys().add({ im: VK.tx('core', '#c8f8ff'), x: e.x - 16, y: e.y + 1, z, vx: R(140, 220), s0: R(2.4, 3.4), s1: 1.4, life: 0.24, fo: 0.6, add: 1, str: 5 }); });
    },
    // thick (vfx.js draws it 15 % bigger): a crimson heartbeat on the ground
    thick(a, e, T, i, live) { floorGlow(e, live, '#e8303c', 24, 0.26, 6.5); K3.dust(e.x, e.y, 4, { size: 22, spd: 50, life: 0.6 }); },
    // explodes on death: a lit fuse fizzes on its head, an orange throb in the chest
    bomb(a, e, T, i, live) {
      emit(live, () => R(0.05, 0.09), () => { const d = bp(e, T, 1.5, 3), S = sys(); S.add({ im: VK.tx('core', RND() < 0.5 ? '#ffd84a' : '#ff8a2a'), x: e.x + d[0], y: e.y + 0.6, z: (e.z || 0) + d[1], vx: R(-30, 30), vz: R(10, 50), g: 140, s0: R(2.4, 3.6), s1: 0.8, life: R(0.2, 0.35), add: 1, fo: 0.5, str: 1.6 }); });
      paintOn(e, live, 'top', (g, x, y, f, al) => { const d = bp(e, T, 0.82, 0), b = Math.pow(Math.max(0, Math.sin(f.t * 7)), 6), X = x + d[0], Y = y - d[1]; g.globalCompositeOperation = 'lighter';
        const gr = g.createRadialGradient(X, Y, 0, X, Y, 14); gr.addColorStop(0, rgba('#ffb04a', (0.18 + 0.5 * b) * al)); gr.addColorStop(1, rgba('#ff4a1a', 0)); g.fillStyle = gr; g.beginPath(); g.arc(X, Y, 14, 0, TAU); g.fill(); });
    },
    // fire: an orange aura round the body, small flames at its feet, embers, a burnt patch
    fire(a, e, T, i, live) {
      rim(e, T, live, '#ff8a2a', 1.5, 0.75, 5); floorGlow(e, live, '#ff6a1a', 22, 0.36, 6);
      [[-11, 7], [-5, 9], [6, 8], [12, 6.5]].forEach(([ox, w], j) => K3.sprite({ n: 'cat:flame' + (j % 3), x: 0, y: 0, z: 0, follow: e, ox, oy: 1, w, ay: 0.95, life: 60, fi: 0.15, fo: 0.25, layer: 'top', until: live, delay: j * 0.05,
        tick: (q) => { q.sy2 = 1 + 0.25 * Math.sin(q.t * 12 + j * 2); } }));
      emit(live, () => R(0.12, 0.2), () => K3.embers(e.x + R(-12, 12), e.y, R(4, 30), 1, { spd: 18, up: 80, s: 0.8 }));
    },
    // frost: a blue aura and a 2 m ring of frost on the ground with crystal tufts, drifting flakes
    frost(a, e, T, i, live) {
      rim(e, T, live, '#7fd6ff', 1.5, 0.75, 3);
      paintOn(e, live, 'ground', (g, x, y, f, al) => { const k = sm(Math.min(1, f.t / 0.4)), r = 2 * M * k; g.translate(x, y + 1); g.scale(1, TL.K); g.rotate(f.t * 0.12);
        const gr = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r); gr.addColorStop(0, rgba('#9fdcff', 0.06 * al)); gr.addColorStop(0.85, rgba('#bff0ff', 0.22 * al)); gr.addColorStop(1, rgba('#ffffff', 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
        g.strokeStyle = rgba('#e8fbff', 0.7 * al); g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, r * 0.97, 0, TAU); g.stroke();
        g.strokeStyle = rgba('#ffffff', 0.8 * al); g.lineWidth = 1; for (let j = 0; j < 14; j++) { const an = j / 14 * TAU, c = Math.cos(an), s = Math.sin(an); g.beginPath(); g.moveTo(c * r * 0.9, s * r * 0.9); g.lineTo(c * r * 1.04, s * r * 1.04); g.moveTo(c * r * 0.97 - s * 3, s * r * 0.97 + c * 3); g.lineTo(c * r * 0.97 + s * 3, s * r * 0.97 - c * 3); g.stroke(); } });
      emit(live, () => R(0.16, 0.26), () => K3.sprite({ n: 'gem:flake', x: e.x + R(-40, 40), y: e.y + R(-6, 6), z: R(40, 62), w: R(3, 4.4), life: 1.4, fi: 0.15, fo: 0.4, vz: -30, spin: R(-2, 2), layer: 'top' }));
    },
    // spark: a violet aura with small violet zaps; every 3 s it lets go of three lightning balls that drift away and fizzle
    spark(a, e, T, i, live) {
      rim(e, T, live, '#c070ff', 1.5, 0.75, 6);
      emit(live, () => R(0.12, 0.25), () => { const A = bp(e, T, R(0.4, 1.4), R(-10, 10)), B = bp(e, T, R(0.4, 1.4), R(-10, 10)); zap(at3(e, A), at3(e, B), '#c070ff', 0.08, 1.1); });
      emit(live, 3, () => { const c = at3(e, bp(e, T, 0.9, 0)); for (let j = 0; j < 3; j++) { const an = j / 3 * TAU + R(0, 1), vx = Math.cos(an) * 26, vy = Math.sin(an) * 10;
        K3.sprite({ x: c[0], y: c[1], z: c[2], w: 1, life: 2, fi: 0.1, fo: 0.25, vx, vy, vz: R(-4, 4), layer: 'top', ph: R(0, 6), tick: (q, dt) => { q.vx *= Math.exp(-dt * 0.9); q.vy *= Math.exp(-dt * 0.9); if (q.t > q.life - 0.05 && !q.out) { q.out = 1; VK.G.flare(sys(), q.x, q.y, q.z, 22, '#c070ff', 0.14); VK.G.sparks(sys(), q.x, q.y, q.z, 3, '#e8c0ff', 80, 40, 0.25); } },
          paint: (q, x, y, s, al) => { const g = TL.ctx, r = 4.6 + 0.6 * Math.sin(q.t * 20); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.2); gr.addColorStop(0, rgba('#ffffff', al)); gr.addColorStop(0.3, rgba('#e0b0ff', 0.85 * al)); gr.addColorStop(1, rgba('#7a2ad8', 0));
            g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.2, 0, TAU); g.fill(); g.strokeStyle = rgba('#f4e0ff', al); g.lineWidth = 0.8; for (let m = 0; m < 3; m++) { const an2 = hr(Math.floor(q.t * 30) + m * 3.3 + q.ph) * TAU; g.beginPath(); g.moveTo(x + Math.cos(an2) * r * 0.6, y + Math.sin(an2) * r * 0.6); g.lineTo(x + Math.cos(an2 + 0.4) * r * 1.6, y + Math.sin(an2 + 0.4) * r * 1.6); g.stroke(); } g.restore(); } }); }
        VK.G.flare(sys(), c[0], c[1], c[2], 30, '#c070ff', 0.16); });
    },
    // venom: a green aura, green wisps rise, venom drips
    venom(a, e, T, i, live) {
      rim(e, T, live, '#a8e040', 1.5, 0.75, 4);
      emit(live, () => R(0.25, 0.4), () => { const p = at3(e, bp(e, T, R(0.4, 1.3), R(-9, 9))); VK.G.smoke(sys(), p[0], p[1], p[2], 1, '#e8ffa0|#2a6a10', 9, 4, 0.9, 22); });
      emit(live, () => R(0.5, 0.8), () => drop('rab:dropA', at3(e, bp(e, T, 0.5, R(-6, 6))), 2.8, null, (x, y) => ripple(x, y, 0.5, 4, '#c8ff7a', 0.3)));
    },
    // regeneration: leaves circle the body on a rising spiral, green '+' motes
    regen(a, e, T, i, live) {
      const LV = ['jag:leaf0', 'jag:leaf1', 'kit:leaf', 'jag:leaf2'];
      for (let j = 0; j < 4; j++) K3.sprite({ n: LV[j], x: 0, y: 0, z: 0, follow: e, w: j === 2 ? 5.6 : 3.4, life: 60, fi: 0.2, fo: 0.3, pop: 0.2, s0: 0.3, s1: 1, layer: 'top', until: live,
        tick: (q) => { const an = q.t * 2.6 + j * TAU / 4, s = Math.sin(an); q.ox = Math.cos(an) * 15; q.oy = s * 3; q.z = 14 + ((q.t * 9 + j * 13) % 44); q.a = s > -0.2 ? 1 : 0.5; q.rot = an + 1.2; } });
      emit(live, () => R(0.3, 0.5), () => { const p = at3(e, bp(e, T, R(0.5, 1.3), R(-9, 9))); sys().add({ im: VK.tx('star', '#9aff8a'), x: p[0], y: p[1], z: p[2], vz: 22, s0: 2, s1: 7, life: 0.6, add: 1, fo: 0.6 }); });
    },
    // spirit shield: a see-through bubble round it — bright at the edge, a light sweep, it flashes when hit
    shield(a, e, T, i, live) {
      paintOn(e, live, 'top', (g, x, y, f, al) => { const k = sm(Math.min(1, f.t / 0.25)), rx = 23 * k, ry = 38 * k, cy = y - 31, hitF = Math.max(0, T.flash || 0) / 0.12;
        const gr = g.createRadialGradient(x, cy, ry * 0.55, x, cy, ry); gr.addColorStop(0, rgba('#9fe8ff', 0)); gr.addColorStop(0.8, rgba('#7fd6ff', (0.03 + 0.08 * hitF) * al)); gr.addColorStop(1, rgba('#bff0ff', (0.14 + 0.2 * hitF) * al));
        g.fillStyle = gr; g.save(); g.translate(x, cy); g.scale(rx / ry, 1); g.beginPath(); g.arc(0, 0, ry, 0, TAU); g.fill(); g.restore();
        g.strokeStyle = rgba('#e8fbff', (0.45 + 0.35 * hitF) * al); g.lineWidth = 0.7; g.beginPath(); g.ellipse(x, cy, rx, ry, 0, 0, TAU); g.stroke();
        for (let j = 0; j < 6; j++) { const u = (j + 0.5) / 6, yy = cy - ry + 2 * ry * u, w2 = rx * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)); g.strokeStyle = rgba('#bff0ff', 0.12 * al); g.lineWidth = 0.4; g.beginPath(); g.ellipse(x, yy, w2, w2 * 0.18, 0, 0, Math.PI); g.stroke(); }
        const sw = (f.t * 0.5) % 1; g.strokeStyle = rgba('#ffffff', 0.7 * al * Math.sin(sw * Math.PI)); g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, cy, rx * 0.86, ry * 0.9, 0, Math.PI * (1.05 + sw * 0.5), Math.PI * (1.3 + sw * 0.5)); g.stroke();
        g.strokeStyle = rgba('#bff0ff', 0.3 * al); g.lineWidth = 0.6; g.beginPath(); g.ellipse(x, y - 1, rx * 0.9, 4, 0, 0, TAU); g.stroke(); });
    },
    // pack leader: a war banner stands up from its back above the head, gold links on the ground to the allies within 6 m
    leader(a, e, T, i, live) {
      paintOn(e, live, 'top', (g, x, y, f, al) => { const d = bp(e, T, 0.7, 11), X = x + d[0], Y = y - d[1], top = Y - 50, k = sm(Math.min(1, f.t / 0.25));
        g.globalAlpha = al; const pg = g.createLinearGradient(X - 1, 0, X + 1, 0); pg.addColorStop(0, '#6a4020'); pg.addColorStop(0.5, '#d8a060'); pg.addColorStop(1, '#6a4020'); g.fillStyle = pg; g.fillRect(X - 0.9, top + (1 - k) * 40, 1.8, 50 * k);
        if (k < 1) return; g.fillStyle = '#ffd25a'; g.beginPath(); g.arc(X, top - 1, 1.6, 0, TAU); g.fill();
        const N = 10, L = 13, wv = (u) => Math.sin(f.t * 6 - u * 5) * 1.6 * u; g.beginPath(); g.moveTo(X + 0.8, top + 1); for (let j = 1; j <= N; j++) { const u = j / N; g.lineTo(X + 0.8 + u * L, top + 1 + wv(u)); } g.lineTo(X + 0.8 + L - 3, top + 5.5 + wv(1)); g.lineTo(X + 0.8 + L, top + 10 + wv(1)); for (let j = N; j >= 0; j--) { const u = j / N; g.lineTo(X + 0.8 + u * L, top + 10 + wv(u)); } g.closePath();
        const fg = g.createLinearGradient(X, top, X, top + 10); fg.addColorStop(0, '#ff5a3a'); fg.addColorStop(1, '#a8141c'); g.fillStyle = fg; g.fill(); g.fillStyle = '#ffd25a'; g.fillRect(X + 0.8, top + 4.6, L - 2, 1.1); });
      paintOn(e, live, 'ground', (g, x, y, f, al) => { g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const o of a.ents) { if (o === e || a.vfx.targets[o.i].st.dead > 0) continue; const q = TL.P(o.x, o.y, 0); if (Math.abs(o.x - e.x) > 6 * M) continue;
        g.setLineDash([2.5, 3.5]); g.lineDashOffset = -f.t * 12; g.strokeStyle = rgba('#ffd25a', 0.5 * al); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(q[0], q[1]); g.stroke(); g.setLineDash([]);
        g.save(); g.translate(q[0], q[1]); g.scale(1, TL.K); g.strokeStyle = rgba('#ffd25a', 0.45 * al * (0.7 + 0.3 * Math.sin(f.t * 4))); g.lineWidth = 1.2 / TL.K * 0.6; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.stroke(); g.restore(); } });
    },
    // summoner: a violet circle turns under its feet, motes rise; now and then a small skeleton climbs out beside it
    summon(a, e, T, i, live) {
      SH.flat({ n: 'bas:ringV', x: e.x, y: e.y, z: 0, w: 44, life: 60, fi: 0.3, fo: 0.3, spin: 0.7, pulse: 0.15, follow: e, until: live });
      emit(live, () => R(0.15, 0.25), () => { const an = R(0, TAU); sys().add({ im: VK.tx('core', '#c8a0ff'), x: e.x + Math.cos(an) * 18, y: e.y + Math.sin(an) * 7, z: 1, vz: R(20, 36), s0: 2.6, s1: 0.8, life: 0.7, add: 1, fo: 0.6 }); });
      let side = 1; emit(live, 2.6, () => { side = -side; const x = e.x + side * 24, y = e.y + 3; VK.G.flare(sys(), x, y, 6, 30, '#b080ff', 0.18); K3.dust(x, y, 3, { size: 16, spd: 30, life: 0.5 });
        K3.sprite({ n: 'gem:skel', x, y, z: 0, w: 13, ay: 1, life: 1.5, fi: 0.05, fo: 0.35, pop: 0.3, s0: 0.15, s1: 1, layer: 'top', sx: side }); });
    },
    // warp: purple smoke gathers for half a second, then it blinks behind the hero and back
    warp(a, e, T, i, live) {
      const vfx = a.vfx, x0 = T.x0;
      const smoke = (x, y, n) => { VK.G.smoke(sys(), x, y + 1, 18, n, '#e8a8ff|#3a0a5a', 18, 20, 0.7, 8); VK.G.flare(sys(), x, y + 1, 24, 30, '#c070ff', 0.14); };
      let ph = 0, tt = 0.6; SH.every(60, (f, dt) => { if (!live()) { f.life = 0; if (Math.abs(T.dx) > 30) vfx.hit(i, { warp: [x0, 0.01], nonum: 1, noflash: 1 }); return; } tt -= dt;
        if (ph === 0 && tt <= 0.5 && !f.g0) { f.g0 = 1; for (let j = 0; j < 6; j++) { const an = j / 6 * TAU; sys().add({ im: VK.tx('smoke', '#e8a8ff|#3a0a5a', j % 4), x: e.x + Math.cos(an) * 20, y: e.y + Math.sin(an) * 6, z: R(10, 40), vx: -Math.cos(an) * 34, vy: -Math.sin(an) * 12, s0: 8, s1: 14, life: 0.5, fo: 0.5, a0: 0.7 }); } }
        if (tt <= 0) { f.g0 = 0; if (ph === 0) { smoke(e.x, e.y, 4); vfx.hit(i, { warp: [-300, 1.4], nonum: 1, noflash: 1 }); smoke((-300) / TL.S, e.y, 4); ph = 1; tt = 1.4; } else { smoke(e.x, e.y, 4); vfx.hit(i, { warp: [x0, 0.05], nonum: 1, noflash: 1 }); smoke(x0 / TL.S, e.y, 4); ph = 0; tt = 1.8; } } });
    },
    // unflinching: a golden edge round the whole body, glints run over it
    steady(a, e, T, i, live) {
      rim(e, T, live, '#ffd25a', 1.1, 1, 2.5);
      emit(live, () => R(0.3, 0.5), () => { const d = bp(e, T, R(0.2, 1.45), R(-12, 12)); sys().add({ im: VK.tx('star', '#fff2b8'), x: e.x + d[0], y: e.y + 1, z: (e.z || 0) + d[1], s0: 2, s1: 9, life: 0.35, add: 1, fo: 0.6, rot: R(0, 0.8) }); });
    },
    // invisible (vfx.js draws it see-through until it is hit): its outline shimmers like heat haze
    invis(a, e, T, i, live) {
      paintOn(e, live, 'top', (g, x, y, f, al) => { const S = sil(e.h, tilt(T), '#e8f0ff', 0.8), w = S.w, sx = ((f.t * 0.6) % 1.6 - 0.3) * w; g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (0.18 + 0.1 * Math.sin(f.t * 9)); drawSil(g, S, x + Math.sin(f.t * 13) * 0.4, y);
        g.save(); g.beginPath(); g.rect(x - S.ox + sx, y - S.oy, w * 0.18, S.h); g.clip(); g.globalAlpha = al * 0.55; drawSil(g, S, x, y); g.restore(); });
    },
    // resist all elements: three scales (fire red, ice blue, lightning yellow) circle the body
    resist(a, e, T, i, live) {
      const C = [['#ffb08a', '#e8401a'], ['#bfe4ff', '#2a7fd8'], ['#fff0a0', '#e0a010']];
      for (let j = 0; j < 3; j++) K3.sprite({ x: 0, y: 0, z: 0, follow: e, w: 1, life: 60, fi: 0.2, fo: 0.3, layer: 'top', until: live,
        tick: (q) => { const an = q.t * 1.8 + j * TAU / 3, s = Math.sin(an); q.ox = Math.cos(an) * 16; q.oy = s * 3; q.z = 34 + Math.sin(q.t * 2 + j) * 3; q.sh = Math.abs(Math.cos(an)); q.bk = s < 0; },
        paint: (q, x, y, s, al) => { const g = TL.ctx, r = 3.6, gr = g.createLinearGradient(x, y - r, x, y + r); gr.addColorStop(0, C[j][0]); gr.addColorStop(1, C[j][1]); g.save(); g.globalAlpha = al * (q.bk ? 0.5 : 1); g.translate(x, y); g.scale(0.45 + 0.55 * (1 - q.sh * 0.6), 1);
          hexP(g, 0, 0, r); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 0.6; g.stroke(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba('#ffffff', 0.35); hexP(g, -0.8, -0.8, r * 0.45); g.fill(); g.restore(); } });
    },
    // thorns: thorns stick out of the body all round; they flash red when it is hit
    thorns(a, e, T, i, live) {
      const TH = [[0.62, -9.6, -1.25], [0.82, -9.8, -1.45], [1.0, -9.4, -1.75], [0.62, 9.6, 1.25], [0.82, 9.8, 1.45], [1.0, 9.4, 1.75], [1.42, -5, -0.6], [1.45, 5, 0.6], [1.12, 0, 0.0]];
      TH.forEach(([fr, sd, rot], j) => stick(e, T, live, fr, sd, { n: 'en:thorn', w: 3.4, ay: 0.95, rot, pop: 0.18, s0: 0.2, s1: 1, delay: j * 0.02, oy: 0.4,
        tick: (q) => { q.rot = rot + tilt(T); const hf = Math.max(0, T.flash || 0) / 0.12; q.tint = hf > 0.3 ? 'blood' : undefined; } }));
    },
    // the boss: an orange glow ring turns slowly on the ground
    boss(a, e, T, i, live) {
      paintOn(e, live, 'ground', (g, x, y, f, al) => { g.translate(x, y + 1); g.scale(1, TL.K); g.rotate(f.t * 0.2); g.globalCompositeOperation = 'lighter'; const r = e.h * 0.62;
        g.strokeStyle = rgba('#ff9a3a', 0.45 * al); g.lineWidth = 1.6; g.setLineDash([6, 4]); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.setLineDash([]);
        const gr = g.createRadialGradient(0, 0, r * 0.4, 0, 0, r); gr.addColorStop(0, rgba('#ff7a1a', 0)); gr.addColorStop(1, rgba('#ff7a1a', 0.18 * al)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); });
    },
  };
  // stunned after a stagger break (bosses): the stun stars plus a crack and a '+20%' damage badge
  ST.stagger = (a, e, T, i, live) => {
    ST.stun(a, e, T, i, live);
    mark(a, i, T, e, live, { w: 1, under: null, paint: (q, x, y, s, al) => { const g = TL.ctx; g.save(); g.translate(x, y); g.scale(s, s); g.font = '700 7px Mitr, "Noto Sans Thai", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = '#3a0a10'; g.globalAlpha = al; g.strokeText('+20%', 0, 0); g.fillStyle = '#ffcf4a'; g.fillText('+20%', 0, 0); g.restore(); }, tick: (q) => { q.dz = Math.sin(q.t * 5) * 0.8; } });
    rim(e, T, live, '#ffd25a', 1.1, 0.9, 7);
  };

  // ---------------- start a status: called by vfx.js hit() when a status begins ----------------
  const KINDS = {}; for (const k in ST) KINDS[k] = 1; for (const k in AF) KINDS['aff_' + k] = 1; KINDS.boss = 1; KINDS.aff_resist = 1;
  TL.stKinds = KINDS;
  TL.status = function (vfx, i, kind, dur) {
    const fn = ST[kind] || (kind.indexOf('aff_') === 0 && AF[kind.slice(4)]) || (kind === 'boss' && AF.boss); if (!fn) return;
    TL.call(vfx, a => { const e = a.ent(i), T = vfx.targets[i]; if (!e || !T) return; const live = () => (T.st[kind] || 0) > 0 && !(T.st.dead > 0);
      fn(a, e, T, i, live); if (kind.indexOf('aff_') === 0) badge(a, i, T, e, live, kind.slice(4)); if (kind === 'boss') badge(a, i, T, e, live, 'boss'); });
  };
  TL.enemy = { tilt, bp, dummyPath, sil, drawSil, AFF, ST, AF, M, rgba, paintOn, emit, zap, puff, ripple, bubble, drop, mark };
})(typeof window !== 'undefined' ? window : globalThis);
