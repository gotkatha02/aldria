// tl_gems.js — เม็ดทั่วไป (general gems any hero can socket): pieces and effects shared by the 96 gem skills. TL units (hero ≈ 72 px).
(function (root) {
  const TL = root.VFXTL || (typeof require !== 'undefined' ? require('./vfx_tl.js') : null); if (!TL) return;
  const { VK, K3, SH, TLA } = TL;
  const BONE = TL.lg('bn', 0, 0, 0, 1, [[0, '#ffffff'], [1, '#d6cdbb']]), WOOD = TL.lg('w', 0, 0, 0, 1, [[0, '#e8b070'], [1, '#9a5e2c']]), GOLD = TL.lg('gd', 0, 0, 1, 0, [[0, '#a86a18'], [0.5, '#ffe08a'], [1, '#a86a18']]);
  const STEEL = TL.lg('bl', 0, 0, 1, 0, [[0, '#7a8498'], [0.45, '#ffffff'], [1, '#9aa4b8']]), ROCK = TL.lg('rk', 0, 0, 0, 1, [[0, '#6a5a58'], [1, '#2a1e1e']]);
  const flameP = (cx, by, w, h, c) => `<path d="M${cx} ${by - h} C${cx + w * 0.2} ${by - h * 0.6} ${cx + w * 0.55} ${by - h * 0.45} ${cx + w * 0.5} ${by - h * 0.18} C${cx + w * 0.45} ${by} ${cx - w * 0.45} ${by} ${cx - w * 0.5} ${by - h * 0.18} C${cx - w * 0.55} ${by - h * 0.45} ${cx - w * 0.15} ${by - h * 0.62} ${cx} ${by - h}Z" fill="${c}"/>`;
  TL.art({
    // an ice spear pointing right: two facets, a white ridge, a glint at the point
    'gem:icicle': TL.SVG(64, 18, TL.lg('u', 0, 0, 0, 1, [[0, '#ffffff'], [1, '#8fd8ff']]) + TL.lg('d', 0, 0, 0, 1, [[0, '#4aa8e8'], [1, '#1a4f9a']]),
      `<path d="M2 9 L10 3 L40 4 L62 9 Z" fill="url(#u)"/><path d="M2 9 L62 9 L40 14 L10 15 Z" fill="url(#d)"/><path d="M10 3 L14 9 L10 15 L2 9 Z" fill="#c8f0ff" opacity=".7"/>` +
      `<path d="M13 7.6 L52 8.5" stroke="#ffffff" stroke-width="1.5" opacity=".9" stroke-linecap="round"/><path d="M56 6 L58 8.5 L56 11 L54 8.5 Z" fill="#ffffff"/>`),
    // a flaming rock falling down-left: the rock leads, a three-tone tail streams up-right
    'gem:meteor': TL.SVG(60, 60, TL.rg('r', 0.4, 0.35, 0.7, [[0, '#9a6a58'], [0.6, '#4a2a22'], [1, '#22100c']]),
      `<path d="M8 46 C10 28 30 10 58 2 C46 16 36 34 28 56 Z" fill="#ff5a1a" opacity=".92"/><path d="M12 45 C16 30 32 16 52 7 C42 20 34 34 27 51 Z" fill="#ffb02a"/><path d="M15 44 C20 33 32 23 46 13 C38 24 31 34 25 47 Z" fill="#fff0a0"/>` +
      `<path d="M8 40 L14 31 L24 30 L31 36 L30 47 L22 54 L11 52 L6 46 Z" fill="url(#r)"/><path d="M12 37 L17 42 L14 48 M21 35 L24 41 L29 40 M18 48 L23 46" stroke="#ff8a1a" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
      `<path d="M15 32 C20 30 25 31 29 35" stroke="#ffd08a" stroke-width="1.8" fill="none" opacity=".85" stroke-linecap="round"/>`),
    // an electric firefly flying right: dark body, glass wings, a glowing tail with a spark
    'gem:firefly': TL.SVG(30, 24, TL.rg('t', 0.4, 0.4, 0.6, [[0, '#ffffff'], [0.4, '#f0ff7a'], [1, '#7ad81a']]),
      `<ellipse cx="13" cy="7" rx="7" ry="4" transform="rotate(-25 13 7)" fill="#e8f6ff" opacity=".65"/><ellipse cx="17" cy="6.5" rx="6" ry="3.6" transform="rotate(20 17 6.5)" fill="#e8f6ff" opacity=".55"/>` +
      `<ellipse cx="11" cy="13" rx="5.5" ry="3.8" fill="#3a2a4a"/><circle cx="5.5" cy="13" r="3.2" fill="#2a1e38"/><path d="M4 10.5 L1 6 M6 10 L5 5" stroke="#3a2a4a" stroke-width="1"/><circle cx="4.6" cy="12.4" r=".9" fill="#ffffff"/>` +
      `<circle cx="21" cy="14" r="7" fill="url(#t)"/><path d="M19 14 L21.5 11 L21 14.5 L23.5 11.8" stroke="#ffffff" stroke-width="1.1" fill="none" stroke-linecap="round"/>`),
    // a burlap voodoo doll on a stick: stitched X eyes, a red heart patch (the target), a pin
    'gem:doll': TL.SVG(40, 60, TL.lg('b', 0, 0, 0, 1, [[0, '#f4dcb0'], [1, '#c09a64']]),
      `<rect x="18.5" y="42" width="3" height="18" rx="1" fill="#8a5a30"/><path d="M10 27 C10 23 30 23 30 27 L34 35 L28 37 L27 48 L22 48 L20 42 L18 48 L13 48 L12 37 L6 35 Z" fill="url(#b)"/>` +
      `<circle cx="20" cy="15" r="11" fill="url(#b)"/><g stroke="#5a3418" stroke-width="1.6" stroke-linecap="round"><path d="M13.5 11.5 L17.5 15.5 M17.5 11.5 L13.5 15.5"/><path d="M22.5 11.5 L26.5 15.5 M26.5 11.5 L22.5 15.5"/><path d="M14 20 L26 20"/></g>` +
      `<g stroke="#5a3418" stroke-width="1"><path d="M16 18.6 L16 21.4 M19 18.6 L19 21.4 M22 18.6 L22 21.4 M25 18.6 L25 21.4"/></g><rect x="11" y="24" width="18" height="2.4" rx="1" fill="#8a3a2a"/>` +
      `<path d="M20 34 C17 30 13 32 15 35.5 L20 40 L25 35.5 C27 32 23 30 20 34 Z" fill="#e8304a"/><path d="M17 32.5 C16.5 33 16.5 34 17.2 34.6" stroke="#ffb0b8" stroke-width="1" fill="none"/>` +
      `<path d="M26 9 L33 2" stroke="#c8d0dc" stroke-width="1.4"/><circle cx="33.5" cy="1.8" r="1.8" fill="#ff4a5a"/><path d="M9 30 L5 29 M31 30 L35 29" stroke="#c09a64" stroke-width="2" stroke-linecap="round"/>`),
    // a little wooden ballista on wheels with a bolt loaded, pointing right
    'gem:ballista': TL.SVG(74, 52, WOOD,
      `<circle cx="18" cy="44" r="7" fill="#6a4022"/><circle cx="18" cy="44" r="2.4" fill="#c8a060"/><circle cx="50" cy="44" r="7" fill="#6a4022"/><circle cx="50" cy="44" r="2.4" fill="#c8a060"/>` +
      `<rect x="8" y="34" width="50" height="6" rx="2" fill="url(#w)"/><path d="M30 34 L34 23 L38 34 Z" fill="#7a4a26"/><rect x="12" y="18" width="50" height="6" rx="2" fill="url(#w)"/>` +
      `<rect x="20" y="17.5" width="3" height="7" fill="#c8d0dc"/><rect x="40" y="17.5" width="3" height="7" fill="#c8d0dc"/>` +
      `<path d="M60 4 C68 11 68 31 60 38" stroke="#5a3418" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M60 4 L44 21 L60 38" stroke="#efe6d4" stroke-width="1.2" fill="none"/>` +
      `<path d="M38 21 L68 21" stroke="#8a5a30" stroke-width="2.4"/><path d="M73 21 L66 17.5 L66 24.5 Z" fill="#dfe6f0"/><path d="M38 21 L33 17 L37 21 L33 25 Z" fill="#e8404a"/>`),
    // a cartoon skeleton warrior: bone skull with blue-lit sockets, ribs, a rusty sword, a small shield
    'gem:skel': TL.SVG(46, 66, BONE + TL.lg('sw', 0, 0, 1, 0, [[0, '#8a7a6a'], [0.5, '#e8ecf2'], [1, '#9a8478']]),
      `<g stroke="url(#bn)" stroke-linecap="round"><path d="M18 49 L15 63" stroke-width="3"/><path d="M26 49 L28 63" stroke-width="3"/><path d="M19 30 L9 40" stroke-width="2.6"/><path d="M25 30 L33 38" stroke-width="2.6"/></g>` +
      `<ellipse cx="14" cy="64" rx="3.4" ry="1.6" fill="#e8e0d0"/><ellipse cx="29" cy="64" rx="3.4" ry="1.6" fill="#e8e0d0"/>` +
      `<rect x="20.5" y="27" width="3" height="20" rx="1.4" fill="#ebe3d3"/><g fill="none" stroke="#f2ead9" stroke-width="2.3" stroke-linecap="round"><path d="M15 31 C18 29 26 29 29 31"/><path d="M15.5 35 C18 33 26 33 28.5 35"/><path d="M16.5 39 C19 37.5 25 37.5 27.5 39"/></g>` +
      `<path d="M15 45 L29 45 L27 50 L17 50 Z" fill="#e3dacb"/>` +
      `<rect x="33.5" y="6" width="4.5" height="28" rx="1" fill="url(#sw)"/><path d="M33.5 6 L35.75 1 L38 6 Z" fill="#dfe6ee"/><rect x="30" y="33.5" width="11.5" height="2.8" rx="1" fill="#8a5a30"/><rect x="34.5" y="36" width="2.6" height="6" fill="#5a3418"/>` +
      `<circle cx="8" cy="40" r="6.5" fill="#7a5232"/><circle cx="8" cy="40" r="6.5" fill="none" stroke="#b8aca0" stroke-width="1.6"/><circle cx="8" cy="40" r="1.6" fill="#d8d0c4"/>` +
      `<circle cx="22" cy="14" r="10.5" fill="url(#bn)"/><rect x="16" y="20" width="12" height="6.5" rx="2.2" fill="#ebe3d3"/><path d="M18.5 22 L18.5 26 M21 22 L21 26 M23.5 22 L23.5 26 M26 22 L26 26" stroke="#9a9088" stroke-width=".9"/>` +
      `<ellipse cx="18" cy="14" rx="3.2" ry="3.6" fill="#2a2238"/><ellipse cx="26" cy="14" rx="3.2" ry="3.6" fill="#2a2238"/><circle cx="18.4" cy="14.4" r="1.4" fill="#7ad8ff"/><circle cx="26.4" cy="14.4" r="1.4" fill="#7ad8ff"/><path d="M22 17 L20.8 19.4 L23.2 19.4 Z" fill="#3a3040"/>`),
    // a fire golem: rock chunks held together by lava, burning head and shoulders, glowing eyes and core
    'gem:golem': TL.SVG(64, 78, ROCK,
      flameP(32, 14, 18, 16, '#ff7a1a') + flameP(32, 13, 11, 11, '#ffd23a') + flameP(16, 28, 10, 11, '#ff7a1a') + flameP(48, 28, 10, 11, '#ff7a1a') +
      `<path d="M20 60 L29 60 L28 75 L19 75 Z" fill="url(#rk)"/><path d="M35 60 L44 60 L45 75 L36 75 Z" fill="url(#rk)"/>` +
      `<path d="M14 32 L6 38 L4 52 L12 56 L17 46 Z" fill="url(#rk)"/><path d="M50 32 L58 38 L60 52 L52 56 L47 46 Z" fill="url(#rk)"/><circle cx="8" cy="56" r="6" fill="#4a3a38"/><circle cx="56" cy="56" r="6" fill="#4a3a38"/>` +
      `<path d="M14 31 L22 24 L42 24 L50 31 L52 54 L42 61 L22 61 L12 54 Z" fill="url(#rk)"/><path d="M24 12 L40 12 L44 21 L38 27 L26 27 L20 21 Z" fill="url(#rk)"/>` +
      `<g stroke="#ff7a1a" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M24 31 L30 39 L26 47 L32 56"/><path d="M41 29 L37 37 L43 45"/><path d="M8 42 L11 49"/><path d="M56 42 L53 49"/></g>` +
      `<g stroke="#ffe08a" stroke-width="1" fill="none" stroke-linecap="round"><path d="M24 31 L30 39 L26 47 L32 56"/><path d="M41 29 L37 37 L43 45"/></g>` +
      `<circle cx="33" cy="42" r="5" fill="#ffb02a"/><circle cx="33" cy="42" r="2.6" fill="#fff6c8"/><path d="M26 18 L31 19" stroke="#ffd23a" stroke-width="2.4" stroke-linecap="round"/><path d="M34 19 L39 18" stroke="#ffd23a" stroke-width="2.4" stroke-linecap="round"/>`),
    // a floating sword, point up
    'gem:sword': TL.SVG(16, 60, STEEL + GOLD,
      `<path d="M8 2 L11 9 L11 40 L5 40 L5 9 Z" fill="url(#bl)"/><path d="M8 9 L8 38" stroke="#c8d0dc" stroke-width="1"/><rect x="1" y="40" width="14" height="3.6" rx="1.6" fill="url(#gd)"/>` +
      `<rect x="6" y="43.5" width="4" height="11" fill="#5a3418"/><path d="M6 46 L10 47.5 M6 49.5 L10 51" stroke="#8a5a30" stroke-width="1"/><circle cx="8" cy="56.5" r="3" fill="url(#gd)"/>`),
    // a purple bat, wings spread, red eyes
    'gem:bat': TL.SVG(44, 26, TL.lg('v', 0, 0, 0, 1, [[0, '#6a3a8a'], [1, '#2a1640']]),
      `<path d="M22 12 C16 4 8 2 2 8 C6 9 7 12 6 15 C9 13 12 14 13 17 C15 14 18 14 22 16 Z" fill="url(#v)"/><path d="M22 12 C28 4 36 2 42 8 C38 9 37 12 38 15 C35 13 32 14 31 17 C29 14 26 14 22 16 Z" fill="url(#v)"/>` +
      `<path d="M20 12 C15 8 9 6 5 8 M24 12 C29 8 35 6 39 8" stroke="#9a6aba" stroke-width="1" fill="none"/>` +
      `<path d="M18.5 9 L19 4.5 L21 8 Z M25.5 9 L25 4.5 L23 8 Z" fill="#3a2050"/><ellipse cx="22" cy="14" rx="4.8" ry="5.6" fill="#3a2050"/>` +
      `<circle cx="20.2" cy="12.6" r="1.4" fill="#ff3a4a"/><circle cx="23.8" cy="12.6" r="1.4" fill="#ff3a4a"/><path d="M20.8 16.6 L21.4 18.4 L22 16.6 M22 16.6 L22.6 18.4 L23.2 16.6" fill="#ffffff"/>`),
    // a camping tent: canvas in two tones, an open flap with the dark inside, ropes, a little flag
    'gem:tent': TL.SVG(76, 62, '',
      `<path d="M38 8 L38 2" stroke="#6a4a2a" stroke-width="1.4"/><path d="M38 2 L46 4.5 L38 7 Z" fill="#e8404a"/>` +
      `<path d="M38 8 L4 58 L38 58 Z" fill="#ffb85a"/><path d="M38 8 L72 58 L38 58 Z" fill="#e0843a"/><path d="M38 26 L50 58 L26 58 Z" fill="#3a2418"/><path d="M38 26 L26 58 L32 58 Z" fill="#ffd08a"/>` +
      `<g stroke="#a8541a" stroke-width="1" stroke-dasharray="2 2" fill="none"><path d="M36 11 L6 56"/><path d="M40 11 L70 56"/></g><path d="M38 8 L38 26" stroke="#c86a2a" stroke-width="1.2"/>` +
      `<g stroke="#8a6a4a" stroke-width=".9"><path d="M14 43 L1 60"/><path d="M62 43 L75 60"/></g><rect x="0" y="59" width="2.4" height="3" fill="#6a4a2a"/><rect x="73.6" y="59" width="2.4" height="3" fill="#6a4a2a"/>`),
    // a campfire: a ring of stones round crossed logs, embers between them (the flames are code)
    'gem:campfire': TL.SVG(52, 30, TL.lg('s', 0, 0, 0, 1, [[0, '#b8b8c4'], [1, '#5a5a68']]),
      `<g fill="url(#s)"><ellipse cx="6" cy="22" rx="5" ry="3.6"/><ellipse cx="14" cy="27" rx="5" ry="3.2"/><ellipse cx="26" cy="28.5" rx="5.2" ry="3"/><ellipse cx="38" cy="27" rx="5" ry="3.2"/><ellipse cx="46" cy="22" rx="5" ry="3.6"/><ellipse cx="38" cy="16.5" rx="4.2" ry="2.8"/><ellipse cx="14" cy="16.5" rx="4.2" ry="2.8"/></g>` +
      `<path d="M9 23 L40 13 L43 17 L12 27 Z" fill="#8a5a30"/><path d="M12 13 L43 23 L40 27 L9 17 Z" fill="#6e4424"/><ellipse cx="41.5" cy="15" rx="2" ry="2.6" fill="#e8c89a"/><ellipse cx="10.5" cy="15" rx="2" ry="2.6" fill="#e8c89a"/>` +
      `<circle cx="22" cy="20" r="2.2" fill="#ff7a1a"/><circle cx="29" cy="21" r="1.8" fill="#ffd23a"/><circle cx="26" cy="18" r="1.4" fill="#fff0a0"/>`),
    // a market stall: striped awning, posts, a counter with potions, gems and coins
    'gem:stall': TL.SVG(96, 84, WOOD,
      `<rect x="8" y="24" width="4" height="58" fill="#8a5a30"/><rect x="84" y="24" width="4" height="58" fill="#8a5a30"/><path d="M2 12 L48 2 L94 12 Z" fill="#c8303a"/>` +
      `<g>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${4 + i * 11}" y="12" width="11" height="14" fill="${i % 2 ? '#ffffff' : '#e8404a'}"/><path d="M${4 + i * 11} 26 A5.5 5.5 0 0 0 ${15 + i * 11} 26 Z" fill="${i % 2 ? '#ffffff' : '#e8404a'}"/>`).join('')}</g>` +
      `<circle cx="48" cy="38" r="7" fill="url(#gd)"/><path d="M48 33 L49.5 36.5 L53 37 L50.4 39.3 L51.2 43 L48 41 L44.8 43 L45.6 39.3 L43 37 L46.5 36.5 Z" fill="#fff6c8"/><path d="M48 31 L48 26" stroke="#6a4a2a" stroke-width="1"/>` +
      `<rect x="4" y="56" width="88" height="10" rx="2" fill="url(#w)"/><rect x="6" y="66" width="84" height="16" fill="#a86a38"/><path d="M6 72 L90 72 M6 77 L90 77" stroke="#8a5428" stroke-width="1"/>` +
      `<g><rect x="15" y="46" width="6" height="10" rx="2" fill="#ff4a5a"/><rect x="25" y="44" width="6" height="12" rx="2" fill="#4a9aff"/><rect x="35" y="47" width="6" height="9" rx="2" fill="#3ad66a"/><path d="M15 48 L21 48 M25 46 L31 46" stroke="#ffffff" stroke-width="1" opacity=".7"/></g>` +
      `<path d="M58 56 L62 48 L66 56 Z" fill="#3ad6c4"/><path d="M64 56 L68 46 L72 56 Z" fill="#a86ae8"/><path d="M70 56 L73 50 L76 56 Z" fill="#3ad6c4"/>` +
      `<g fill="url(#gd)"><ellipse cx="84" cy="55" rx="4" ry="1.6"/><ellipse cx="84" cy="53" rx="4" ry="1.6"/><ellipse cx="84" cy="51" rx="4" ry="1.6"/></g>`),
    // a land mine: steel dome, spikes, a red light
    'gem:mine': TL.SVG(34, 22, TL.lg('m', 0, 0, 0, 1, [[0, '#c8d0dc'], [1, '#2a303a']]),
      `<ellipse cx="17" cy="17" rx="16" ry="4.4" fill="#3a4250"/><path d="M3 16 C3 6 31 6 31 16 Z" fill="url(#m)"/><path d="M5 14 L29 14" stroke="#1e242e" stroke-width="1.2" opacity=".6"/>` +
      `<g fill="#8a94a8"><path d="M8 9 L7 5.5 L10 8 Z"/><path d="M26 9 L27 5.5 L24 8 Z"/><path d="M14 6.5 L14 3 L16 6 Z"/></g><circle cx="17" cy="7.2" r="2.6" fill="#ff3a3a"/><circle cx="16.3" cy="6.5" r=".9" fill="#ffffff"/>`),
    // a teal gem stone
    'gem:stone': TL.SVG(22, 24, '',
      `<path d="M11 1 L20 7 L11 9.5 L2 7 Z" fill="#c8fff4"/><path d="M2 7 L11 9.5 L11 23 L2 17 Z" fill="#3ad6c4"/><path d="M20 7 L20 17 L11 23 L11 9.5 Z" fill="#18a898"/><path d="M2 17 L11 23 L20 17 L11 20 Z" fill="#0e6a6a" opacity=".6"/>` +
      `<path d="M5 9 L8 15" stroke="#ffffff" stroke-width="1.2" opacity=".75" stroke-linecap="round"/>`),
    // a crystal ball of dreams on a gold stand, an eye inside
    'gem:orb': TL.SVG(36, 44, GOLD + TL.rg('o', 0.38, 0.32, 0.75, [[0, '#f4e8ff'], [0.5, '#9a6ae0'], [1, '#3a1a7a']]),
      `<path d="M10 42 L26 42 L22 33 L14 33 Z" fill="url(#gd)"/><circle cx="18" cy="18" r="15" fill="url(#o)"/><path d="M8 22 C12 14 24 26 28 16" stroke="#e0c8ff" stroke-width="2" fill="none" opacity=".55"/>` +
      `<ellipse cx="18" cy="18" rx="7.5" ry="4.6" fill="#ffffff"/><circle cx="18" cy="18" r="3.2" fill="#6a2ad8"/><circle cx="18" cy="18" r="1.5" fill="#14082a"/><circle cx="16.8" cy="16.8" r=".8" fill="#ffffff"/>` +
      `<ellipse cx="12" cy="10" rx="5" ry="3" transform="rotate(-30 12 10)" fill="#ffffff" opacity=".55"/>`),
    // curse marks over the enemies: an ice hourglass, a cracked element orb, a broken sword
    'gem:hourglass': TL.SVG(26, 34, TL.lg('g', 0, 0, 1, 0, [[0, '#dff6ff'], [1, '#8ad0f0']]),
      `<path d="M5 4 L21 4 C21 12 15 15 13 17 C15 19 21 22 21 30 L5 30 C5 22 11 19 13 17 C11 15 5 12 5 4 Z" fill="url(#g)" opacity=".85"/><path d="M8 7 L18 7 C17 11 14 13 13 15 C12 13 9 11 8 7 Z" fill="#bff0ff"/>` +
      `<path d="M7 30 C9 25 17 25 19 30 Z" fill="#5ab8f0"/><path d="M13 16 L13 26" stroke="#bff0ff" stroke-width="1" stroke-dasharray="1.4 1.4"/><rect x="3" y="1" width="20" height="3.5" rx="1.2" fill="#4a6a98"/><rect x="3" y="29.5" width="20" height="3.5" rx="1.2" fill="#4a6a98"/>` +
      `<path d="M8 6 L9 12" stroke="#ffffff" stroke-width="1.1" opacity=".8" stroke-linecap="round"/>`),
    'gem:orbCrack': TL.SVG(28, 28, '',
      `<path d="M14 14 L14 2 A12 12 0 0 1 26 14 Z" fill="#ff6a2a"/><path d="M14 14 L26 14 A12 12 0 0 1 14 26 Z" fill="#6ad8ff"/><path d="M14 14 L14 26 A12 12 0 0 1 2 14 Z" fill="#ffe04a"/><path d="M14 14 L2 14 A12 12 0 0 1 14 2 Z" fill="#8ad84a"/>` +
      `<circle cx="14" cy="14" r="12" fill="none" stroke="#3a2a4a" stroke-width="1.4" opacity=".6"/><ellipse cx="10" cy="8" rx="4" ry="2.4" transform="rotate(-30 10 8)" fill="#ffffff" opacity=".55"/>` +
      `<path d="M6 4 L11 11 L9 14 L15 18 L13 21 L19 25" stroke="#1e1426" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="M6.6 4 L11.6 11 L9.6 14 L15.6 18 L13.6 21 L19.6 25" stroke="#ffffff" stroke-width=".8" fill="none" opacity=".7"/>`),
    'gem:swordBroken': TL.SVG(26, 40, STEEL + GOLD,
      `<path d="M10 15 L13 13 L16 16 L16 28 L10 28 Z" fill="url(#bl)"/><rect x="4" y="28" width="18" height="3.6" rx="1.6" fill="url(#gd)"/><rect x="11" y="31.5" width="4" height="7" fill="#5a3418"/>` +
      `<path d="M17 2 L21 6 L19 11 L15.5 9 Z" fill="url(#bl)"/><path d="M15.5 9 L17 7.5 M19 11 L18.5 8.6" stroke="#5a6474" stroke-width=".8"/><path d="M10 15 L13 13 L16 16" stroke="#5a6474" stroke-width="1" fill="none"/>`),
    // a snowflake
    'gem:flake': TL.SVG(24, 24, '', `<g stroke="#e8faff" stroke-width="2.4" stroke-linecap="round">${[0, 1, 2, 3, 4, 5].map(i => `<g transform="rotate(${i * 60} 12 12)"><path d="M12 12 L12 2.5 M12 6.5 L9.4 4.4 M12 6.5 L14.6 4.4"/></g>`).join('')}</g>` +
      `<g stroke="#6ac8f8" stroke-width=".9" stroke-linecap="round">${[0, 1, 2, 3, 4, 5].map(i => `<path transform="rotate(${i * 60} 12 12)" d="M12 11 L12 4"/>`).join('')}</g><circle cx="12" cy="12" r="2.4" fill="#bff0ff"/>`),
    // the two steel jaws of a bear trap (teeth down / teeth up)
    'gem:jawT': TL.SVG(44, 16, STEEL, `<path d="M2 4 C14 0 30 0 42 4 L42 8 C30 5 14 5 2 8 Z" fill="url(#bl)"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${5 + i * 5.3} 6.5 L${7.6 + i * 5.3} 15 L${10.2 + i * 5.3} 6.5 Z" fill="#e8ecf2"/><path d="M${7.6 + i * 5.3} 6.5 L${7.6 + i * 5.3} 15 L${10.2 + i * 5.3} 6.5 Z" fill="#8a94a8"/>`).join('')),
    'gem:jawB': TL.SVG(44, 16, STEEL, `<path d="M2 12 C14 16 30 16 42 12 L42 8 C30 11 14 11 2 8 Z" fill="url(#bl)"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${5 + i * 5.3} 9.5 L${7.6 + i * 5.3} 1 L${10.2 + i * 5.3} 9.5 Z" fill="#e8ecf2"/><path d="M${7.6 + i * 5.3} 9.5 L${7.6 + i * 5.3} 1 L${10.2 + i * 5.3} 9.5 Z" fill="#8a94a8"/>`).join('')),
  });
  TLA.recolor('gem:sword', 'gem:swordS', { '#7a8498': '#2a1640', '#ffffff': '#c8a0ff', '#9aa4b8': '#4a2a78', '#c8d0dc': '#e0c8ff' });
  TLA.recolor('dra:dome', 'gem:domeV', { '#bfe8ff': '#ecd8ff', '#2fa8f0': '#9a5ae0' });
  TLA.recolor('cat:hitodama', 'gem:wispF', { '#c8f2ff': '#fff0b0', '#5ab4ff': '#ff9a2a', '#2a6cff': '#e8401a', '#7fd0ff': '#ffc24a' });
  TLA.recolor('wolf:runeB0', 'gem:runeV', { '#1f5fc0': '#6a2ab8', '#8fd4ff': '#d8b8ff' });
  TLA.recolor('jag:spike', 'gem:spike', { '#4a2e86': '#7a6a5a', '#120a1c': '#2a221a', '#2a1846': '#4a3e32', '#8a4ae0': '#a8987e', '#7a5ac0': '#8a7a66', '#d8b8ff': '#e8dcc6', '#fff3c0': '#d8ccb6', '#ffc23a': '#9a8a72', '#a8620e': '#5a4a3a' });
  TLA.recolor('dra:fist', 'gem:fistP', { '#0b5fa8': '#a8186a', '#2fa8f0': '#ff6ab8', '#bfe8ff': '#ffd0ea' });
  TLA.recolor('dra:fist', 'gem:fistS', { '#0b5fa8': '#1a0a2e', '#2fa8f0': '#5a2a98', '#bfe8ff': '#c8a8f0' });
  TLA.recolor('axo:hand', 'gem:hand', { '#0c7c9a': '#1a0a2e', '#2fc4dc': '#4a2a78', '#9ef0ff': '#8a5ac8', '#e8fdff': '#d8c0ff', '#b8f6ff': '#9a6ad8', '#d8fbff': '#c8a8f0', '#8ae8f6': '#6a3aa8', '#5fd8ec': '#5a2a98' });
  TLA.recolor('rab:pool', 'gem:coals', { '#4a1a6a': '#2a1008', '#f0ff9a': '#ffe08a', '#b8ec3a': '#ff7a1a', '#6ab81a': '#a8200c', '#f6ffc0': '#fff0b0' });
  TLA.recolor('rab:pool', 'gem:ink', { '#4a1a6a': '#0a0814', '#f0ff9a': '#6a5a8a', '#b8ec3a': '#2a2238', '#6ab81a': '#14101e', '#f6ffc0': '#8a7aaa' });

  const FLAMES = ['cat:flame0', 'cat:flame1', 'cat:flame2'];
  const lerp3 = (A, B, k) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k];
  // a building / creature that stands on the ground and fires at targets in turn. art + tip/foot in picture units.
  // mode: drop (falls in), rise (grows out of the ground), hover (floats, bobbing). shot: 'bullet' (rab.shot) | 'orb' (orbshot) | 'arrow'
  const tower = (a, L) => {
    const art = L.art || 'rab:turret', [aw, ah] = TLA.size(art), w = L.w || 40, h = w * ah / aw, foot = L.foot == null ? ah : L.foot, ay = foot / ah, tip = L.tip || [88, 34];
    const tipX = (tip[0] / aw - 0.5) * w * (L.flip ? -1 : 1), tipZ = (ay - tip[1] / ah) * h, p = a.at(L.at || 'front:1.6', L); p[1] += L.oy || 0; const life = L.life || 2.6, every = L.every || 0.5, first = L.first || 0.5, tos = L.tos || ['t1.chest'], mode = L.mode || 'drop', hz = L.hz || 0;
    K3.sprite({ n: art, x: p[0], y: p[1], z: mode === 'drop' ? (L.drop || 90) : hz, w, life, fi: 0.02, fo: 0.25, ay, layer: 'top', sx: L.flip ? -1 : 1, sy2: mode === 'rise' ? 0.02 : 1, s0: mode === 'hover' ? 0.3 : 1, s1: 1, pop: mode === 'hover' ? 0.2 : 0,
      tick: (f, dt) => {
        if (!f.landed) {
          if (mode === 'drop') { f.vz -= 1800 * dt; if (f.z > 0) return; f.z = 0; f.vz = 0; }
          else if (mode === 'rise') { f.sy2 = Math.min(1, f.t / 0.28) * (1 + 0.15 * Math.sin(Math.PI * Math.min(1, f.t / 0.28))); if (f.t < 0.28) return; f.sy2 = 1; }
          f.landed = 1; if (mode !== 'hover') { K3.dust(p[0], p[1], 5, { size: w * 0.8, spd: 70, ring: 1, life: 0.6 }); K3.stones(p[0], p[1], 3, { spd: 100, up: 150 }); }
        }
        if (mode === 'hover') f.z = hz + Math.sin(f.t * 3.2) * 4;
        f.kick = Math.max(0, (f.kick || 0) - dt * 12); f.x = p[0] - f.kick * 3 * (L.flip ? -1 : 1);
        const k = f.n || 0; if (f.t >= first + k * every && f.t < life - 0.25) { f.n = k + 1; f.kick = 1; const from = [f.x + tipX, f.y, f.z + tipZ], to = tos[k % tos.length];
          if (L.shot === 'orb') TL.FX.orbshot(a, { _from: from, to, dur: L.dur || 0.24, R: L.R || 7, pal: L.pal || 'fire', n: L.sn, w: L.sw || 20, rot: L.srot, emb: L.emb || 0, arc: L.arc || 0, boom: L.boom || 50, sparks: L.sparks || 5 });
          else TL.FX['rab.shot'](a, { _from: from, to, n: L.sn || 'rab:bullet', w: L.sw || 12, dur: L.dur || 0.08, fw: L.fw || 18, fn: L.fn, fc: L.fc, flash: L.flash, pal: L.pal || 'gold', tl: 0.5, tracer: L.tracer, spark: L.spark }); }
        if (!f.poof && f.t > life - 0.22) { f.poof = 1; VK.G.smoke(VK.sys('top'), p[0], p[1], 0, 4, L.smoke || '#ffffff|#a8b0c0', w * 0.8, 40, 0.6, 20); VK.G.glints(VK.sys('top'), p[0], p[1], h * 0.5, 4, w * 0.8, '#ffe08a', 0.4); } } });
  };
  TL.fx({
    'gem.tower'(a, L) { tower(a, L); },
    // a wall of fire along a line for `life` s: flame columns flicker on a scorched glowing strip, embers rise
    'gem.firewall'(a, L) {
      const A = a.at(L.from || 'front:1.6,0', L), B = a.at(L.to || 'front:7.6,0', L), n = L.n || 8, life = L.life || 2.4, h = L.h || 34, P = TL.pal(L.pal || 'fire');
      K3.sprite({ x: A[0], y: A[1], z: 0, w: 1, life, fi: 0.2, fo: 0.5, layer: 'ground', paint: (f, x, y, s, al) => { const g = TL.ctx, q = a.P(B[0], B[1], 0), k = Math.min(1, f.t / 0.3);
        g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(x, y - 10, x, y + 10); gr.addColorStop(0, 'rgba(255,140,40,0)'); gr.addColorStop(0.5, 'rgba(255,140,40,' + (0.5 * al) + ')'); gr.addColorStop(1, 'rgba(255,140,40,0)');
        g.strokeStyle = gr; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (q[0] - x) * k, y + (q[1] - y) * k); g.stroke(); g.restore(); } });
      for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0, p = lerp3(A, B, k), ph = i * 1.7;
        K3.sprite({ n: FLAMES[i % 3], x: p[0] + a.R(-3, 3), y: p[1], z: 0, w: (L.w || 22) * a.R(0.85, 1.15), life: life - i * 0.03, fi: 0.12, fo: 0.35, ay: 0.95, delay: i * 0.035, layer: 'top', s0: 0.2, s1: 1, pop: 0.18,
          tick: (f) => { f.sy2 = 1 + 0.14 * Math.sin(f.t * 15 + ph); f.sx = 1 + 0.08 * Math.sin(f.t * 11 + ph); if (TL.RND() < 0.06) K3.embers(f.x, f.y, h * 0.6, 1, { spd: 20, up: 60 }); } }); }
    },
    // a flamethrower: flames stream out of the weapon in a widening cone for `life` s, embers, heat smoke at the end
    'gem.breath'(a, L) {
      const life = L.life || 1, len = L.len || 76, P = TL.pal(L.pal || 'fire'), spec = L.from || 'tip';
      SH.every(life, (f, dt) => { f.acc = (f.acc || 0) + dt; while (f.acc > 0.035) { f.acc -= 0.035; const A = a.at(spec, L), sp = a.R(-0.14, 0.14), dur = a.R(0.3, 0.4), ph = a.R(0, 6);
        K3.sprite({ n: FLAMES[(TL.RND() * 3) | 0], x: A[0] + 4, y: A[1], z: A[2], w: 12, life: dur, fi: 0.02, fo: 0.18, rot: 1.5708 + sp * 1.5, s0: 0.5, s1: 2.0, layer: 'top',
          tick: (q) => { const k = q.t / dur; q.x = A[0] + 4 + len * k; q.z = A[2] + len * k * sp + Math.sin(q.t * 20 + ph) * 2; } });
        if (TL.RND() < 0.35) K3.embers(A[0] + len * 0.6, A[1], A[2], 1, { spd: 60, up: 60 }); }
        if (f.t > (f.st || 0.2)) { f.st = f.t + 0.25; const A = a.at(spec, L); VK.G.smoke(VK.sys('top'), A[0] + len, A[1], A[2] + 6, 1, '#ffd8a0|#5a3a2a', 22, 20, 0.6, 26); } });
    },
    // a meteor: falls slanting out of the sky onto a point and lands `lead` s later — flash, broken ring, cracks, stones, embers, smoke
    'gem.meteor'(a, L) {
      const B = a.at(L.at || 't2.feet', L); B[0] += L.ox || 0; B[1] += L.oy || 0; const lead = L.lead || 0.45, dx = L.sl == null ? 70 : L.sl, H = L.H || 230, w = L.w || 34, P = TL.pal(L.pal || 'lava'), A = [B[0] + dx, B[1], B[2] + H], lt = L.lite ? 0.5 : 1;   // lite: half the trail and debris (many meteors at once)
      K3.sprite({ n: 'gem:meteor', x: A[0], y: A[1], z: A[2], w, life: lead, fi: 0.04, fo: 0.02, ax: 0.3, ay: 0.78, sx: dx < 0 ? -1 : 1, layer: 'top',
        tick: (f, dt) => { const k = Math.min(1, f.t / lead), e = k * k; f.x = A[0] + (B[0] - A[0]) * e; f.z = A[2] + (B[2] - A[2]) * e;
          if (TL.RND() < dt * 30 * lt) VK.sys('top').add({ im: VK.tx('smoke', '#ffd8a0|#5a3a2a', (TL.RND() * 4) | 0), x: f.x, y: f.y, z: f.z + 6, vz: 10, s0: w * 0.4, s1: w * 0.8, life: 0.5, fo: 0.8 });
          if (k >= 1 && !f.done) { f.done = 1; const S = VK.sys('top'), sc = w / 34;
            VK.G.flare(S, B[0], B[1], 8, 110 * sc, P[2], 0.26); K3.ring({ x: B[0], y: B[1], r0: 10, r1: 70 * sc, w: 6, pal: P, life: 0.4, segs: 4 });
            a.add(new VK.CCrack({ x: B[0], y: B[1], R: 40 * sc, n: 6, life: 1, hot: '#ff7a1a' })); K3.stones(B[0], B[1], L.lite ? 2 : 4, { spd: 160, up: 240, s: sc });
            K3.embers(B[0], B[1], 6, L.lite ? 3 : 6, { spd: 180, up: 200 }); VK.G.smoke(S, B[0], B[1], 0, L.lite ? 2 : 3, '#ffd27a|#3a2418', 50 * sc, 50, 0.9, 30); } } });
    },
    // bats: flutter out in wavy lines to the targets (wings beat by squashing), bite with a flash and drops
    'gem.bats'(a, L) {
      const A = a.at(L.from || 'chest', L), tos = L.tos || ['t1.chest'], n = L.n || 3, dur = L.dur || 0.5, gap = L.gap || 0.1;
      for (let i = 0; i < n; i++) { const B = a.at(tos[i % tos.length], L), ph = a.R(0, 6.283), amp = a.R(10, 18), d = i * gap;
        K3.sprite({ n: 'gem:bat', x: A[0], y: A[1], z: A[2], w: L.w || 22, life: dur + 0.12, fi: 0.04, fo: 0.12, delay: d, layer: 'top', sx: B[0] < A[0] ? -1 : 1,
          tick: (f) => { const k = Math.min(1, f.t / dur); const p = lerp3(A, B, k); f.x = p[0]; f.y = p[1]; f.z = p[2] + Math.sin(k * Math.PI * 3 + ph) * amp * (1 - k); f.sy2 = 0.5 + 0.5 * Math.abs(Math.cos(f.t * 24));
            if (k >= 1 && !f.bit) { f.bit = 1; const S = VK.sys('top'); VK.G.flare(S, B[0], B[1], B[2], 34, '#c070ff', 0.14); VK.G.sparks(S, B[0], B[1], B[2], 3, '#ff4a6a', 120, 60, 0.3);
              K3.sprite({ n: 'jag:bdrop', x: B[0], y: B[1], z: B[2], w: 6, life: 0.6, fo: 0.2, vx: a.R(-30, 30), vz: 60, layer: 'top', tick: (q, dt2) => { q.vz -= 500 * dt2; } }); } } }); }
    },
    // electric fireflies: zigzag to the targets leaving a light trail, then zap
    'gem.flies'(a, L) {
      const A = a.at(L.from || 'tip', L), tos = L.tos || ['t1.chest'], n = L.n || 5, dur = L.dur || 0.45, gap = L.gap || 0.08, P = TL.pal('bolt');
      for (let i = 0; i < n; i++) { const B = a.at(tos[i % tos.length], L), ph = a.R(0, 6), amp = a.R(8, 16), d = i * gap;
        K3.sprite({ n: 'gem:firefly', x: A[0], y: A[1], z: A[2], w: L.w || 14, life: dur + 0.05, fi: 0.04, fo: 0.05, delay: d, layer: 'top', sx: B[0] < A[0] ? -1 : 1,
          tick: (f, dt) => { const k = Math.min(1, f.t / dur), p = lerp3(A, B, k), zz = Math.round(Math.sin(k * 14 + ph)) * amp * (1 - k) * 0.6; f.x = p[0]; f.y = p[1] + zz * 0.6; f.z = p[2] + Math.sin(k * 9 + ph) * amp * (1 - k);
            f.acc = (f.acc || 0) + dt; while (f.acc > 0.05) { f.acc -= 0.05; VK.sys('top').add({ im: VK.tx('core', '#f0ff7a'), x: f.x, y: f.y, z: f.z, s0: 7, s1: 1, life: 0.2, fo: 0.8, add: 1 }); }
            if (k >= 1 && !f.hit2) { f.hit2 = 1; a.add(new VK.CBolt({ a: [B[0], B[1], B[2] + 26], b: [B[0], B[1], B[2]], life: 0.2, w: 3 })); VK.G.flare(VK.sys('top'), B[0], B[1], B[2], 36, P[2], 0.16); VK.G.sparks(VK.sys('top'), B[0], B[1], B[2], 4, P[3], 140, 70, 0.3); } } }); }
    },
    // puppet strings: glowing threads from the hand to the target (head and both arms) that sag and sway; a little cross of wood at the hand
    'gem.strings'(a, L) {
      const tid = L.tid || 0, life = L.life || 2, P = TL.pal(L.pal || 'dream'), e = a.ent(tid), H = a.at('t' + (tid + 1) + '.head', L);
      K3.sprite({ x: 0, y: 0, z: 0, w: 1, life, fi: 0.1, fo: 0.25, layer: 'top', paint: (f, x0, y0, s, al) => { const g = TL.ctx, h = a.at(L.from || 'hand', L), ex = e.x, ey = e.y, ez = e.z || 0;
        const hs = a.P(h[0], h[1], h[2] + 10), pts = [[0, H[2] - ez], [-9, H[2] * 0.62 - ez], [9, H[2] * 0.62 - ez]];
        g.save(); g.lineCap = 'round';
        for (let i = 0; i < 3; i++) { const q = a.P(ex + pts[i][0], ey, ez + pts[i][1]), sag = 14 + 4 * Math.sin(f.t * 3 + i), mx = (hs[0] + q[0]) / 2, my = (hs[1] + q[1]) / 2 + sag;
          g.globalAlpha = al * 0.45; g.strokeStyle = P[2]; g.lineWidth = 3.2; g.beginPath(); g.moveTo(hs[0] + (i - 1) * 5, hs[1]); g.quadraticCurveTo(mx, my, q[0], q[1]); g.stroke();
          g.globalAlpha = al; g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.moveTo(hs[0] + (i - 1) * 5, hs[1]); g.quadraticCurveTo(mx, my, q[0], q[1]); g.stroke(); }
        g.globalAlpha = al; g.strokeStyle = '#8a5a30'; g.lineWidth = 3; g.beginPath(); g.moveTo(hs[0] - 8, hs[1]); g.lineTo(hs[0] + 8, hs[1]); g.moveTo(hs[0], hs[1] - 6); g.lineTo(hs[0], hs[1] + 6); g.stroke(); g.restore(); } });
    },
    // a shadow vine lashes up out of the ground next to the target and whips it, then sinks back
    'gem.vine'(a, L) {
      const tid = L.tid || 0, e = a.ent(tid), sd = L.side || (TL.RND() < 0.5 ? -1 : 1), P = TL.pal(L.pal || 'shadow');
      K3.sprite({ x: e.x, y: e.y, z: 0, w: 1, life: 0.42, fi: 0, fo: 0.12, layer: 'top', paint: (f, x, y, s, al) => { const g = TL.ctx, t = f.t, grow = Math.min(1, t / 0.12), back = t > 0.22 ? Math.min(1, (t - 0.22) / 0.2) : 0, L2 = grow * (1 - back);
        const bx = x + sd * 22, by = y + 4, tx = x - sd * 4, ty = y - 34 - 6 * Math.sin(t * 20), cx2 = x + sd * 30, cy2 = y - 50;
        const pt = u => { const v = 1 - u; return [v * v * bx + 2 * v * u * cx2 + u * u * tx, v * v * by + 2 * v * u * cy2 + u * u * ty]; };
        g.save(); g.lineCap = 'round'; const N = 12; let last = pt(0);
        for (let i = 1; i <= N; i++) { const u = (i / N) * L2, q = pt(u); g.strokeStyle = i < N * 0.5 ? '#1a0a2e' : '#4a2a78'; g.lineWidth = 7 * (1 - (i / N) * 0.75); g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(q[0], q[1]); g.stroke();
          if (i % 3 === 0) { g.fillStyle = '#2a1640'; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0] + sd * 5, q[1] - 3); g.lineTo(q[0] + 1, q[1] - 1); g.fill(); } last = q; }
        g.strokeStyle = P[3] || '#b080ff'; g.lineWidth = 1.4; g.globalAlpha = al * 0.8; g.beginPath(); let p0 = pt(0); g.moveTo(p0[0], p0[1]); for (let i = 1; i <= N; i++) { const q = pt((i / N) * L2); g.lineTo(q[0] - sd * 1.2, q[1] - 1); } g.stroke();
        g.restore(); if (t > 0.12 && !f.hit2) { f.hit2 = 1; VK.G.flare(VK.sys('top'), e.x, e.y, 34, 36, '#b080ff', 0.14); VK.G.sparks(VK.sys('top'), e.x, e.y, 34, 3, '#d8b8ff', 120, 60, 0.3); } } });
      K3.dust(e.x + sd * 22, e.y, 2, { size: 20, spd: 30, life: 0.5 });
    },
    // flying blades: n swords hover over the hero's shoulders, take turns to dart at the next target, cut, and fly back
    'gem.blades'(a, L) {
      const n = L.n || 3, life = L.life || 2.4, every = L.every || 0.5, first = L.first || 0.4, tids = L.tids || [0], offs = L.offs || [[-16, 0, 66], [6, 0, 76], [24, 0, 62]], w = L.w || 16, P = TL.pal(L.pal || 'steel'), per = n * every;
      for (let i = 0; i < n; i++) { const o = offs[i % offs.length];
        K3.sprite({ n: L.art || 'gem:sword', x: a.hero.x + o[0], y: a.hero.y, z: o[2], w, life: life - i * 0.1, fi: 0.05, fo: 0.3, delay: i * 0.12, s0: L.ground ? 1 : 0.3, s1: 1, pop: L.ground ? 0 : 0.18, layer: 'top',
          tick: (f) => { const hx = a.hero.x + o[0], hy = a.hero.y + o[1], hz = o[2] + Math.sin(f.t * 3 + i) * 3, ph = f.t + i * 0.12 - first - i * every; let x = hx, y = hy, z = hz, rot = Math.sin(f.t * 2 + i) * 0.1;
            if (ph >= 0 && f.t < life - 0.4) { const k = Math.floor(ph / per), u = ph - k * per, j = i + k * n, tid = tids[j % tids.length], T = a.at('t' + (tid + 1) + '.chest', L);
              if (u < 0.3) { const q0 = a.P(hx, hy, hz), q1 = a.P(T[0], T[1], T[2]), ang = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]) + 1.5708, e2 = u < 0.1 ? u / 0.1 : u < 0.15 ? 1 : 1 - (u - 0.15) / 0.15, ee = e2 * e2 * (3 - 2 * e2);
                x = hx + (T[0] - hx) * ee * 0.92; y = hy + (T[1] - hy) * ee; z = hz + (T[2] - hz) * ee; rot = ang * Math.min(1, e2 * 3);
                if (u >= 0.1 && !f['c' + k]) { f['c' + k] = 1; const e = a.ent(tid); a.add(new K3.KLine({ e, x: e.x, y: e.y, z: 36, ang: (j % 2 ? 0.6 : -0.6), L: 52, w: 3.4, pal: P, hold: 0.05, fade: 0.14, ink: 0.4, delay: 0 })); VK.G.sparks(VK.sys('top'), T[0], T[1], T[2], 4, P[3], 150, 70, 0.3); } } }
            if (L.ground) { const rk = Math.min(1, f.t / 0.4), e3 = rk * rk * (3 - 2 * rk); if (rk < 1) {   // they first lie on the ground in front of him and lift off
              const gx = a.hero.x + 34 + i * 16, gy = a.hero.y + 10 - i * 8; x = gx + (x - gx) * e3; y = gy + (y - gy) * e3; z = 3 + (z - 3) * e3; rot = 1.5708 * (1 - e3) + rot * e3;
              if (!f.up) { f.up = 1; K3.dust(gx, gy, 2, { size: 18, spd: 40, life: 0.5 }); } } }
            f.x = x; f.y = y; f.z = z; f.rot = rot; } }); }
    },
    // a bear trap: lies open on the ground under the target, then its two steel jaws snap shut round the legs and hold
    'gem.trap'(a, L) {
      const e = a.ent(L.tid || 0), snap = L.snap || 0.4, hold = L.hold || 1.4, w = L.w || 30;
      SH.flat({ n: 'jag:trap', x: e.x, y: e.y, z: 0, w: w * 1.25, life: snap + 0.04, fi: 0.05, fo: 0.04, spin: 0, s0: 0.5, s1: 1 });
      for (const [n, sg, ay] of [['gem:jawT', -1, 0.9], ['gem:jawB', 1, 0.1]]) K3.sprite({ n, x: e.x - w * 0.5, y: e.y + 1, z: 9, w, life: hold, fi: 0.02, fo: 0.3, delay: snap - 0.07, ax: 0.03, ay, layer: 'top',
        tick: (f) => { const k = Math.min(1, f.t / 0.07); f.rot = sg * (1 - k * k) * 0.9; f.x = e.x - w * 0.5; if (k >= 1 && sg > 0 && !f.done) { f.done = 1; const S = VK.sys('top'); VK.G.flare(S, e.x, e.y, 10, 50, '#e8ecf2', 0.14); VK.G.sparks(S, e.x, e.y, 10, 6, '#ffe08a', 180, 80, 0.3); K3.dust(e.x, e.y, 2, { size: 24, spd: 40, life: 0.5 }); } } });
    },
    // a campfire that burns for `life` s: logs, flickering flames, a warm glow on the ground, embers and a thread of smoke
    'gem.campfire'(a, L) {
      const p = a.at(L.at || 'front:1', L), life = L.life || 2.6, w = L.w || 40, [aw, ah] = TLA.size('gem:campfire'), h = w * ah / aw;
      K3.sprite({ x: p[0], y: p[1], z: 0, w: 1, life, fi: 0.2, fo: 0.4, layer: 'ground', paint: (f, x, y, s, al) => { const g = TL.ctx, r = w * (1.3 + 0.06 * Math.sin(f.t * 9)); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, TL.K * 1.4);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(255,170,60,' + 0.45 * al + ')'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.fill(); g.restore(); } });
      K3.sprite({ n: 'gem:campfire', x: p[0], y: p[1], z: 0, w, life, fi: 0.1, fo: 0.3, ay: 0.72, layer: 'top', s0: 0.5, s1: 1, pop: 0.16 });
      for (let i = 0; i < 3; i++) K3.sprite({ n: FLAMES[i], x: p[0] + (i - 1) * w * 0.12, y: p[1] + 0.5, z: h * 0.1, w: w * (i === 1 ? 0.5 : 0.36), life: life - 0.1, fi: 0.15, fo: 0.4, ay: 0.95, layer: 'top', delay: 0.05 * i,
        tick: (f) => { f.sy2 = 1 + 0.18 * Math.sin(f.t * 13 + i * 2); f.sx = 1 + 0.1 * Math.sin(f.t * 9 + i); } });
      SH.every(life - 0.3, (f, dt) => { if (TL.RND() < dt * 8) K3.embers(p[0], p[1], h * 0.5, 1, { spd: 20, up: 70 }); if (f.t > (f.st || 0.3)) { f.st = f.t + 0.5; VK.G.smoke(VK.sys('top'), p[0], p[1], h * 1.6, 1, '#d8d0c8|#5a5048', 18, 8, 1.2, 34); } });
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
