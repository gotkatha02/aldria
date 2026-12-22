// tl_hero_rabbit.js — กระต่าย (gunner + field alchemist): bullets, capsules, shells, muzzle flashes, cannonball, vials, bubble gum,
// crosshair, ball-and-chain, a field lab table and a little gun turret. TL units (hero ≈ 72 px).
(function (root) {
  const TL = root.VFXTL || (typeof require !== 'undefined' ? require('./vfx_tl.js') : null); if (!TL) return;
  const { VK, K3, SH, TLA } = TL;
  const f2 = v => +v.toFixed(2);
  const blob = (cx, cy, r, n, jit, seed) => { let d = ''; for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = 1 + jit * Math.sin(i * 2.3 + seed) * Math.cos(i * 1.7 + seed * 2); d += (i ? 'L' : 'M') + f2(cx + Math.cos(a) * r * k) + ' ' + f2(cy + Math.sin(a) * r * k); } return d + 'Z'; };
  // a comic muzzle flash pointing right: orange jagged rim, yellow body, white-hot core (no outline)
  const flash = (() => { const pts = (r1, r2, n, k) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, r = (i % 2 ? r2 : r1) * (1 + 0.35 * Math.cos(a)) * k; d += (i ? 'L' : 'M') + f2(16 + Math.cos(a) * r * 1.45) + ' ' + f2(22 + Math.sin(a) * r); } return d + 'Z'; };
    return TL.SVG(64, 44, '', `<path d="${pts(20, 9, 7, 1)}" fill="#ff6a1a"/><path d="${pts(15, 7, 7, 0.95)}" fill="#ffd23a"/><path d="${pts(9, 4, 7, 0.9)}" fill="#fff8d8"/><ellipse cx="18" cy="22" rx="6" ry="4.5" fill="#ffffff"/>`); })();
  // a puddle seen from above (drawn flat): dark rim, glossy liquid, light spots, bubbles
  const pool = TL.SVG(120, 120, TL.rg('a', 0.42, 0.4, 0.62, [[0, '#f0ff9a'], [0.55, '#b8ec3a'], [1, '#6ab81a']]),
    `<path d="${blob(60, 60, 56, 18, 0.12, 1)}" fill="#4a1a6a"/><path d="${blob(60, 59, 50, 18, 0.1, 2)}" fill="url(#a)"/>` +
    `<path d="${blob(48, 46, 16, 12, 0.18, 3)}" fill="#f6ffc0" opacity=".55"/><ellipse cx="78" cy="74" rx="9" ry="6" fill="#f6ffc0" opacity=".35"/>` +
    `<g fill="none" stroke="#f6ffc0" stroke-width="2.2" opacity=".85"><circle cx="38" cy="72" r="6"/><circle cx="74" cy="40" r="4.5"/><circle cx="86" cy="62" r="3.2"/><circle cx="56" cy="86" r="3.6"/></g>` +
    `<g fill="#ffffff" opacity=".8"><circle cx="36" cy="70" r="1.6"/><circle cx="73" cy="39" r="1.2"/></g>`);
  TL.art({
    'rab:bullet': TL.SVG(40, 14, TL.lg('b', 0, 0, 0, 1, [[0, '#fff3b8'], [0.45, '#e0a030'], [1, '#8a5410']]) + TL.lg('t', 0, 0, 0, 1, [[0, '#ffd0a8'], [0.5, '#d86a30'], [1, '#7a2a0e']]),
      `<path d="M2 3 L24 3 L24 11 L2 11 Z" fill="url(#b)"/><path d="M24 3 C32 3 38 5 39 7 C38 9 32 11 24 11 Z" fill="url(#t)"/><rect x="2" y="3" width="3" height="8" fill="#a86a18"/><path d="M6 4.6 L30 4.6" stroke="#ffffff" stroke-width="1.2" opacity=".7" stroke-linecap="round"/>`),
    'rab:shell': TL.SVG(12, 24, TL.lg('s', 0, 0, 1, 0, [[0, '#8a5410'], [0.4, '#ffe08a'], [1, '#b8781a']]), `<rect x="2" y="3" width="8" height="19" rx="1.5" fill="url(#s)"/><rect x="1" y="19" width="10" height="3" rx="1" fill="#a86a18"/><ellipse cx="6" cy="3.5" rx="3.2" ry="1.4" fill="#5a3408"/>`),
    // a red shotgun shell: ribbed plastic hull, brass head
    'rab:sshell': TL.SVG(12, 26, TL.lg('r', 0, 0, 1, 0, [[0, '#8a1410'], [0.45, '#ff5a4a'], [1, '#b0201a']]) + TL.lg('s', 0, 0, 1, 0, [[0, '#8a5410'], [0.4, '#ffe08a'], [1, '#b8781a']]),
      `<rect x="2" y="2" width="8" height="15.5" rx="1.4" fill="url(#r)"/><path d="M3.2 5 L8.8 5 M3.2 8 L8.8 8 M3.2 11 L8.8 11 M3.2 14 L8.8 14" stroke="#ffc0b8" stroke-width=".8" opacity=".55"/>` +
      `<rect x="1.5" y="16.5" width="9" height="7.5" rx="1" fill="url(#s)"/><rect x="1" y="22.6" width="10" height="2.6" rx="1" fill="#a86a18"/><ellipse cx="6" cy="2.6" rx="3.6" ry="1.3" fill="#ffb0a0"/>`),
    'rab:pellet': TL.SVG(16, 16, TL.rg('p', 0.35, 0.3, 0.7, [[0, '#ffffff'], [0.35, '#b8c4d8'], [1, '#3a4658']]), `<circle cx="8" cy="8" r="6.5" fill="url(#p)"/>`),
    'rab:muzzle': flash,
    'rab:cannon': TL.SVG(44, 44, TL.rg('c', 0.35, 0.3, 0.75, [[0, '#8a96aa'], [0.35, '#3a4250'], [1, '#0e1218']]),
      `<circle cx="20" cy="24" r="16" fill="url(#c)"/><path d="M10 16 C14 11 20 10 24 11" stroke="#ffffff" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"/><path d="M30 12 C33 9 35 7 37 6" stroke="#8a5a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
      `<path d="M37 1 L39 5 L43 6 L39 7.5 L38 11 L36 7.5 L32 6.5 L36 5 Z" fill="#ffd23a"/><circle cx="37.5" cy="6" r="1.8" fill="#ffffff"/>`),
    // a medicine capsule bullet: coloured front half, white back half (recoloured below for each ammo)
    'rab:pillG': TL.SVG(30, 14, TL.lg('g', 0, 0, 0, 1, [[0, '#b8ffcf'], [0.5, '#2ad06a'], [1, '#0e7a3a']]) + TL.lg('w', 0, 0, 0, 1, [[0, '#ffffff'], [0.6, '#e8eef4'], [1, '#a8b4c4']]),
      `<path d="M15 2 L23 2 A5 5 0 0 1 23 12 L15 12 Z" fill="url(#g)"/><path d="M15 2 L7 2 A5 5 0 0 0 7 12 L15 12 Z" fill="url(#w)"/><rect x="14.4" y="2" width="1.2" height="10" fill="#0e5a2a" opacity=".35"/>` +
      `<path d="M8 4.4 L24 4.4" stroke="#ffffff" stroke-width="1.3" opacity=".8" stroke-linecap="round"/><circle cx="25" cy="5" r="1" fill="#ffffff"/>`),
    // a round flask: thin glass, coloured liquid with a highlight, cork; recoloured below for each brew
    'rab:vialG': TL.SVG(30, 42, TL.lg('l', 0, 0, 0, 1, [[0, '#9affb0'], [1, '#1a9a4a']]) + TL.rg('g', 0.35, 0.3, 0.8, [[0, '#ffffff', 0.55], [1, '#dff8ff', 0.15]]),
      `<path d="M11 4 L19 4 L19 13 C25 15 28 20 28 26 C28 34 22 40 15 40 C8 40 2 34 2 26 C2 20 5 15 11 13 Z" fill="url(#g)"/><path d="M4 27 C8 24 22 24 26 27 C26 34 21 38 15 38 C9 38 4 34 4 27 Z" fill="url(#l)"/>` +
      `<ellipse cx="15" cy="27" rx="11" ry="2.4" fill="#d8ffe0" opacity=".7"/><circle cx="11" cy="31" r="1.6" fill="#ffffff" opacity=".7"/><circle cx="18" cy="34" r="1.1" fill="#ffffff" opacity=".6"/>` +
      `<rect x="10" y="1" width="10" height="5" rx="1.5" fill="#b8824a"/><rect x="10" y="1" width="10" height="2" rx="1" fill="#e0b07a"/><path d="M6 20 C7 17 9 16 11 15.5" stroke="#ffffff" stroke-width="1.6" fill="none" opacity=".8" stroke-linecap="round"/>`),
    'rab:gum': TL.SVG(60, 40, TL.rg('p', 0.4, 0.35, 0.7, [[0, '#ffe0f0'], [0.5, '#ff8ac8'], [1, '#d8388a']]),
      `<path d="M8 30 C2 26 6 18 14 20 C14 12 24 10 28 16 C32 8 44 10 44 18 C52 16 58 24 52 30 C56 36 46 40 40 36 C34 40 24 40 20 36 C14 40 4 36 8 30Z" fill="url(#p)"/><circle cx="40" cy="14" r="9" fill="#ffc4e4" opacity=".75"/><circle cx="37" cy="11" r="2.4" fill="#ffffff" opacity=".8"/><path d="M14 24 C18 21 22 21 25 23" stroke="#ffffff" stroke-width="1.6" fill="none" opacity=".6" stroke-linecap="round"/>`),
    'rab:reticle': TL.SVG(60, 60, '',
      `<circle cx="30" cy="30" r="20" fill="none" stroke="#ff3a4a" stroke-width="3"/><circle cx="30" cy="30" r="20" fill="none" stroke="#ffd0d4" stroke-width="1" opacity=".8"/>` +
      `<g stroke="#ff3a4a" stroke-width="3.2" stroke-linecap="round"><path d="M30 2 L30 14"/><path d="M30 46 L30 58"/><path d="M2 30 L14 30"/><path d="M46 30 L58 30"/></g><circle cx="30" cy="30" r="3" fill="#ffd23a"/>` +
      `<g fill="#ffd23a"><path d="M30 0 L33 5 L27 5Z"/><path d="M30 60 L27 55 L33 55Z"/><path d="M0 30 L5 27 L5 33Z"/><path d="M60 30 L55 33 L55 27Z"/></g>`),
    'rab:pool': pool,
    // a buff arrow: two stacked chevrons pointing up
    'rab:up': TL.SVG(36, 42, TL.lg('u', 0, 0, 0, 1, [[0, '#fffbe0'], [0.45, '#ffd23a'], [1, '#d88a10']]),
      `<path d="M18 2 L34 18 L25 18 L18 11 L11 18 L2 18 Z" fill="url(#u)"/><path d="M18 21 L34 37 L25 37 L18 30 L11 37 L2 37 Z" fill="url(#u)" opacity=".8"/>` +
      `<path d="M18 4.5 L30 16.5" stroke="#ffffff" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>`),
    // ball and chain: an iron cuff on the leg, three links, the ball lying on the ground
    'rab:shackle': TL.SVG(48, 30, TL.rg('b', 0.35, 0.3, 0.75, [[0, '#f4f7fc'], [0.4, '#9aa4b8'], [1, '#3a4250']]) + TL.lg('c', 0, 0, 1, 0, [[0, '#6a7486'], [0.5, '#dfe6f0'], [1, '#6a7486']]),
      `<rect x="2" y="4" width="11" height="17" rx="3" fill="url(#c)"/><rect x="2" y="7.5" width="11" height="2" fill="#2a303a" opacity=".6"/><circle cx="7.5" cy="16" r="1.3" fill="#e0e6f0"/>` +
      `<g fill="none" stroke-width="2.6"><ellipse cx="18" cy="19" rx="4.4" ry="2.8" stroke="#9aa4b8"/><ellipse cx="25" cy="22" rx="2.8" ry="4" stroke="#c8d0dc"/><ellipse cx="31" cy="23" rx="4.2" ry="2.6" stroke="#9aa4b8"/></g>` +
      `<circle cx="39.5" cy="21" r="8" fill="url(#b)"/><path d="M35 17 C36.5 15.2 38.5 14.6 40.5 14.8" stroke="#ffffff" stroke-width="1.6" fill="none" opacity=".55" stroke-linecap="round"/>`),
    // a field lab table: wooden top and crossed legs, a round flask, a conical flask and a rack of three test tubes
    'rab:lab': TL.SVG(150, 104, TL.lg('w', 0, 0, 0, 1, [[0, '#f0c07a'], [1, '#b0703a']]) + TL.lg('d', 0, 0, 0, 1, [[0, '#8a5a30'], [1, '#5a3418']]) + TL.rg('g', 0.35, 0.3, 0.8, [[0, '#ffffff', 0.6], [1, '#dff8ff', 0.18]]) +
      TL.lg('lg', 0, 0, 0, 1, [[0, '#9affb0'], [1, '#14904a']]) + TL.lg('ly', 0, 0, 0, 1, [[0, '#fff3a0'], [1, '#e8901a']]),
      `<g stroke="url(#d)" stroke-width="6" stroke-linecap="round"><path d="M22 62 L48 100"/><path d="M48 62 L22 100"/><path d="M102 62 L128 100"/><path d="M128 62 L102 100"/></g>` +
      `<rect x="6" y="52" width="138" height="10" rx="3" fill="url(#w)"/><rect x="8" y="60" width="134" height="7" rx="2" fill="#7a4620"/><path d="M10 54 L140 54" stroke="#fff0d0" stroke-width="1.4" opacity=".6"/>` +
      `<circle cx="75" cy="64" r="7.5" fill="#ffffff"/><path d="M73 59.5 L77 59.5 L77 62 L79.5 62 L79.5 66 L77 66 L77 68.5 L73 68.5 L73 66 L70.5 66 L70.5 62 L73 62 Z" fill="#2ad06a"/>` +
      // round flask
      `<path d="M30 8 L38 8 L38 19 C46 21 51 27 51 35 C51 45 43 52 34 52 C25 52 17 45 17 35 C17 27 22 21 30 19 Z" fill="url(#g)"/><path d="M19 37 C24 33 44 33 49 37 C48 46 42 50 34 50 C26 50 20 46 19 37 Z" fill="url(#lg)"/>` +
      `<ellipse cx="34" cy="37" rx="15" ry="2.6" fill="#d8ffe0" opacity=".7"/><circle cx="29" cy="42" r="2" fill="#ffffff" opacity=".7"/><circle cx="38" cy="45" r="1.3" fill="#ffffff" opacity=".6"/><circle cx="34" cy="27" r="1.6" fill="#ffffff" opacity=".5"/><circle cx="31" cy="15" r="1.2" fill="#ffffff" opacity=".45"/>` +
      `<rect x="29" y="4" width="10" height="6" rx="1.5" fill="#b8824a"/><path d="M22 28 C23 25 26 23 29 22" stroke="#ffffff" stroke-width="1.8" fill="none" opacity=".8" stroke-linecap="round"/>` +
      // conical flask
      `<path d="M69 13 L79 13 L79 24 L91 51 L57 51 L69 24 Z" fill="url(#g)"/><path d="M63 38 L85 38 L91 51 L57 51 Z" fill="url(#ly)"/><path d="M63 38 L85 38" stroke="#fffbe0" stroke-width="1.4" opacity=".8"/>` +
      `<circle cx="70" cy="45" r="1.6" fill="#ffffff" opacity=".7"/><circle cx="78" cy="42" r="1.1" fill="#ffffff" opacity=".6"/><rect x="68" y="9" width="12" height="5" rx="1.5" fill="#b8824a"/><path d="M72 26 L64 44" stroke="#ffffff" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>` +
      // tube rack
      `<rect x="100" y="34" width="40" height="6" rx="1.5" fill="url(#w)"/><rect x="102" y="46" width="36" height="5" rx="1.5" fill="url(#d)"/>` +
      `<g><rect x="104.5" y="15" width="7" height="34" rx="3.5" fill="url(#g)"/><rect x="104.5" y="30" width="7" height="19" rx="3.5" fill="#ff4a5a"/>` +
      `<rect x="116.5" y="15" width="7" height="34" rx="3.5" fill="url(#g)"/><rect x="116.5" y="24" width="7" height="25" rx="3.5" fill="#9a4ae0"/>` +
      `<rect x="128.5" y="15" width="7" height="34" rx="3.5" fill="url(#g)"/><rect x="128.5" y="33" width="7" height="16" rx="3.5" fill="#3ac8e8"/>` +
      `<path d="M106.5 18 L106.5 44 M118.5 18 L118.5 44 M130.5 18 L130.5 44" stroke="#ffffff" stroke-width="1.2" opacity=".75" stroke-linecap="round"/></g>`),
    // a little gun turret: tripod, round steel body with a gold cog, long barrel to the right, two bunny-ear antennas
    'rab:turret': TL.SVG(90, 76, TL.lg('s', 0, 0, 0, 1, [[0, '#e0e6f0'], [0.45, '#8a94a8'], [1, '#3a4250']]) + TL.lg('b', 0, 0, 0, 1, [[0, '#9aa4b4'], [0.5, '#4a5262'], [1, '#1e242e']]) + TL.lg('g', 0, 0, 1, 0, [[0, '#a86a18'], [0.5, '#ffe08a'], [1, '#a86a18']]),
      `<g stroke="#4a5262" stroke-width="5.5" stroke-linecap="round"><path d="M40 50 L14 73"/><path d="M40 50 L40 74"/><path d="M40 50 L66 73"/></g><g stroke="#b8c2d2" stroke-width="1.8" stroke-linecap="round"><path d="M38.5 51 L15.5 71.5"/><path d="M41.5 51 L64.5 71.5"/><path d="M39 52 L39 72"/></g>` +
      `<ellipse cx="31" cy="11" rx="4" ry="10" transform="rotate(-18 31 11)" fill="#f4f6fa"/><ellipse cx="31" cy="12" rx="1.8" ry="6.5" transform="rotate(-18 31 12)" fill="#ffb0d0"/>` +
      `<ellipse cx="45" cy="9" rx="4" ry="10" transform="rotate(14 45 9)" fill="#f4f6fa"/><ellipse cx="45" cy="10" rx="1.8" ry="6.5" transform="rotate(14 45 10)" fill="#ffb0d0"/>` +
      `<rect x="52" y="29" width="31" height="10" rx="2" fill="url(#b)"/><rect x="80" y="27" width="8" height="14" rx="2" fill="url(#g)"/><path d="M60 29 L60 39 M66 29 L66 39 M72 29 L72 39" stroke="#1e242e" stroke-width="1.4" opacity=".6"/><path d="M54 31 L80 31" stroke="#e0e6f0" stroke-width="1.2" opacity=".6"/>` +
      `<rect x="20" y="20" width="40" height="32" rx="12" fill="url(#s)"/><rect x="20" y="40" width="40" height="5" fill="url(#g)"/><path d="M26 24 C32 21 44 21 52 23" stroke="#ffffff" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>` +
      `<g transform="translate(40 32)"><circle r="7" fill="#ffd23a"/><g fill="#ffd23a">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="-1.8" y="-9.5" width="3.6" height="4" transform="rotate(${i * 45})"/>`).join('')}</g><circle r="3" fill="#a86a18"/></g>`),
  });
  TLA.recolor('rab:vialG', 'rab:vialY', { '#9affb0': '#fff3a0', '#1a9a4a': '#e8a01a', '#d8ffe0': '#fffbe0' });
  TLA.recolor('rab:vialG', 'rab:vialA', { '#9affb0': '#d8ff6a', '#1a9a4a': '#6a2aa8', '#d8ffe0': '#f0ffc8' });
  TLA.recolor('rab:vialG', 'rab:vialR', { '#9affb0': '#ffb08a', '#1a9a4a': '#d8201c', '#d8ffe0': '#ffe0d0' });
  TLA.recolor('rab:pillG', 'rab:pillY', { '#b8ffcf': '#fff3a0', '#2ad06a': '#ffc21a', '#0e7a3a': '#b8740a', '#0e5a2a': '#7a4a08' });
  TLA.recolor('rab:pillG', 'rab:pillA', { '#b8ffcf': '#f0ff9a', '#2ad06a': '#a8e02a', '#0e7a3a': '#5a1a7a', '#0e5a2a': '#3a1458' });
  TLA.recolor('rab:pillG', 'rab:pillR', { '#b8ffcf': '#ffd8a0', '#2ad06a': '#ff5a1a', '#0e7a3a': '#a8180c', '#0e5a2a': '#7a0e06' });
  TLA.recolor('rab:muzzle', 'rab:muzzleG', { '#ff6a1a': '#14a85a', '#ffd23a': '#8affb0', '#fff8d8': '#f0fff4' });
  TLA.recolor('rab:muzzle', 'rab:muzzleP', { '#ff6a1a': '#d8388a', '#ffd23a': '#ff9ad0', '#fff8d8': '#fff0f8' });
  TLA.recolor('rab:pellet', 'rab:gumball', { '#b8c4d8': '#ff9ad0', '#3a4658': '#c0287a' });
  TLA.recolor('rab:pool', 'rab:poolP', { '#4a1a6a': '#a8205a', '#f0ff9a': '#ffe0f0', '#b8ec3a': '#ff8ac8', '#6ab81a': '#e0489a', '#f6ffc0': '#fff0f8' });
  TLA.recolor('lion:slab0', 'rab:slab0', { '#ffffff': '#eceef2', '#ece4d2': '#b4b6c2', '#b8ac94': '#7c7e8c', '#8a8070': '#4a4c5a', '#a89f8e': '#646674' });
  TLA.recolor('lion:slab2', 'rab:slab2', { '#ffffff': '#eceef2', '#ece4d2': '#b4b6c2', '#b8ac94': '#7c7e8c', '#8a8070': '#4a4c5a', '#a89f8e': '#646674' });
  TLA.recolor('rab:up', 'rab:upF', { '#fffbe0': '#fff0d0', '#ffd23a': '#ff7a2a', '#d88a10': '#c0200c' });
  TLA.recolor('axo:crownM', 'rab:crownA', { '#d8ffe6': '#f0ffb8', '#6ff0a8': '#b8ec3a', '#17a865': '#5a1a7a' });
  TLA.recolor('axo:crownM', 'rab:crownP', { '#d8ffe6': '#ffe0f2', '#6ff0a8': '#ff8ac8', '#17a865': '#c0287a' });
  TLA.recolor('axo:dropM', 'rab:dropA', { '#d8ffe6': '#f0ffb8', '#6ff0a8': '#b8ec3a', '#17a865': '#5a1a7a' });
  TLA.recolor('axo:bubbleM', 'rab:bubbleG', { '#c8f6ff': '#e8ffb0', '#effdff': '#f6ffe0', '#d8fbff': '#efffd0' });
  TLA.recolor('axo:bubbleM', 'rab:bubbleP', { '#c8f6ff': '#ffd0ea', '#effdff': '#fff0f8', '#3ad69a': '#ff6ab8', '#d8fbff': '#ffe0f2' });

  const lerp3 = (A, B, k) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k];
  // one gunshot: muzzle flash + flare at the weapon, the bullet (turned along its path, optional arc / spin), a hot tracer line, the casing thrown out.
  // from/to (or _from: a world point), mx = muzzle distance in front of the hand (TL px), tz = height added at the end point,
  // n = bullet picture, w, dur, arc, spin, flash 0 = none, fn/fw = flash picture/size, tracer 0 = none, shell = casing picture or 0, spark = sparks on arrival
  const shot = (a, L) => {
    const A = L._from || a.at(L.from || 'hand_b', L), B1 = a.at(L.to || 't1.chest', L), B = [B1[0] + (L.tx || 0), B1[1], B1[2] + (L.tz || 0)], dir = Math.sign(B[0] - A[0]) || 1;
    const mx = L._from ? 0 : (L.mx == null ? 22 : L.mx), M0 = [A[0] + mx * dir, A[1], A[2] + (L.mz || 0)], dur = L.dur || 0.09, P = TL.pal(L.pal || 'gold'), arc = L.arc || 0;
    const q0 = a.P(M0[0], M0[1], M0[2]), q1 = a.P(B[0], B[1], B[2]), ang = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]), S = VK.sys('top');
    if (L.flash !== 0) {
      K3.sprite({ n: L.fn || 'rab:muzzle', x: M0[0], y: M0[1], z: M0[2], w: L.fw || 26, life: 0.08, fi: 0, fo: 0.05, pop: 0.03, s0: 0.45, s1: 1, rot: ang, ax: 0.25, ay: 0.5, layer: 'top' });
      VK.G.flare(S, M0[0], M0[1], M0[2], (L.fw || 26) * 1.05, L.fc || '#ffd86a', 0.1);
    }
    const at = k => { const p = lerp3(M0, B, k); p[2] += Math.sin(Math.PI * k) * arc; return p; };
    K3.sprite({ n: L.n || 'rab:bullet', x: M0[0], y: M0[1], z: M0[2], w: L.w || 16, life: dur + 0.01, fi: 0, fo: 0.01, rot: ang, layer: 'top',
      tick: f => { const k = Math.min(1, f.t / dur), p = at(k); const s0 = a.P(f.x, f.y, f.z), s1 = a.P(p[0], p[1], p[2]); f.x = p[0]; f.y = p[1]; f.z = p[2];
        if (L.spin) f.rot = ang + L.spin * f.t; else if (Math.hypot(s1[0] - s0[0], s1[1] - s0[1]) > 0.2) f.rot = Math.atan2(s1[1] - s0[1], s1[0] - s0[0]);
        if (k >= 1 && !f.done) { f.done = 1; if (L.spark !== 0) { VK.G.flare(S, p[0], p[1], p[2], L.boom || 34, P[2], 0.12); VK.G.sparks(S, p[0], p[1], p[2], L.spark || 4, P[3], 170, 80, 0.3); } } } });
    if (L.tracer !== 0) {     // a hot streak that follows the bullet and thins away behind it
      const tl0 = L.tl || 0.4;
      K3.sprite({ x: M0[0], y: M0[1], z: M0[2], w: 1, life: dur + 0.08, fi: 0, fo: 0.08, layer: 'top', paint: (f, x, y, s, al) => {
        const kh = Math.min(1, f.t / dur), kt = f.t <= dur ? Math.max(0, (f.t - tl0 * dur) / dur) : Math.min(1, 1 - tl0 + (f.t - dur) / 0.08 * tl0), h = a.P(...at(kh)), t = a.P(...at(kt)), g = TL.ctx;
        if (Math.hypot(h[0] - t[0], h[1] - t[1]) < 1) return; const gr = g.createLinearGradient(t[0], t[1], h[0], h[1]); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, P[2]); gr.addColorStop(1, '#ffffff');
        g.globalCompositeOperation = 'lighter'; g.strokeStyle = gr; g.lineCap = 'round'; g.lineWidth = L.tw || 2.4; g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(h[0], h[1]); g.stroke(); } });
    }
    if (L.shell !== 0 && !L._from) {
      const v = 60 + 40 * TL.RND();
      K3.sprite({ n: L.shell || 'rab:shell', x: A[0], y: A[1], z: A[2], w: L.sw || 5, life: 0.75, fi: 0, fo: 0.2, rot: TL.RND() * 6, spin: (TL.RND() < 0.5 ? -1 : 1) * 16, vx: -dir * v, vy: (TL.RND() - 0.5) * 30, vz: 150 + 60 * TL.RND(), layer: 'top',
        tick: (f, dt) => { f.vz -= 700 * dt; if (f.z < 0) { f.z = 0; f.vz = -f.vz * 0.3; f.vx *= 0.4; f.vy *= 0.4; f.spin *= 0.4; } } });
    }
  };
  TL.fx({
    'rab.shot'(a, L) { shot(a, L); },
    // a vial thrown in a spinning arc that shatters where it lands: glass shards, a crown of liquid, drops, a wet ring
    'rab.bottle'(a, L) {
      const n = L.n || 'rab:vialG', P = TL.pal(L.pal || 'heal'), A0 = a.at(L.from || 'hand', L), B0 = a.at(L.to || 't2.feet', L), dur = L.dur || 0.4;
      K3.sprite({ n, x: A0[0], y: A0[1], z: A0[2], w: L.w || 20, life: dur + 0.02, fi: 0.02, fo: 0.02, layer: 'top',
        tick: f => { const k = Math.min(1, f.t / dur); f.x = A0[0] + (B0[0] - A0[0]) * k; f.y = A0[1] + (B0[1] - A0[1]) * k; f.z = A0[2] * (1 - k) + B0[2] * k + Math.sin(Math.PI * k) * (L.arc || 70); f.rot = f.t * 14;
          if (k >= 1 && !f.done) { f.done = 1; const S2 = VK.sys('top');
            VK.G.flare(S2, B0[0], B0[1], 8, 60, P[2], 0.25); VK.G.shards(S2, B0[0], B0[1], 10, 8, 160, 200, 0.8);
            K3.sprite({ n: L.crown || 'axo:crownM', x: B0[0], y: B0[1], z: 0, w: L.cw || 56, life: 0.5, pop: 0.1, s0: 0.4, fo: 0.25, ay: 0.95, layer: 'top' });
            K3.ring({ x: B0[0], y: B0[1], r0: 8, r1: L.r1 || 70, w: 5, pal: P, life: 0.4, segs: 4 }); } } });
    },
    // a vial shaken in the hand before a throw (it rattles side to side)
    'rab.shake'(a, L) {
      const life = L.life || 0.25, spec = L.at || 'hand';
      K3.sprite({ n: L.n || 'rab:vialG', w: L.w || 16, life, fi: 0.03, fo: 0.02, layer: 'top', ay: 0.7,
        tick: f => { const p = a.at(spec, L); f.x = p[0] + 4; f.y = p[1]; f.z = p[2] + 6 + Math.abs(Math.sin(f.t * 40)) * 3; f.rot = Math.sin(f.t * 38) * 0.5;
          if (TL.RND() < 0.25) VK.sys('top').add({ im: VK.tx('core', TL.pal(L.pal || 'heal')[2]), x: f.x, y: f.y, z: f.z + 6, vz: 30, s0: 4, s1: 1, life: 0.25, fo: 0.8, add: 1 }); } });
    },
    // bubbles that swell and pop over a pool (acid, gum)
    'rab.boil'(a, L) {
      const p = a.at(L.at || 't1.feet', L), R = L.R || 40, life = L.life || 1.6, ev = L.every || 0.14, n = L.n || 'rab:bubbleG', P = TL.pal(L.pal || 'acid');
      SH.every(life, (f, dt) => { f.acc = (f.acc || 0) + dt; while (f.acc > ev) { f.acc -= ev; const an = a.R(0, 6.283), r = R * Math.sqrt(a.R(0.05, 1));
        K3.sprite({ n, x: p[0] + Math.cos(an) * r, y: p[1] + Math.sin(an) * r, z: 1, w: a.R(5, 9), life: a.R(0.35, 0.6), fi: 0.04, fo: 0.05, s0: 0.3, s1: 1.15, vz: a.R(6, 16), layer: 'top',
          tick: (q) => { if (q.t >= q.life - 0.03 && !q.pop2) { q.pop2 = 1; VK.sys('top').add({ im: VK.tx('core', P[2]), x: q.x, y: q.y, z: q.z, s0: q.w * 1.4, s1: 1, life: 0.12, fo: 0.8, add: 1 }); } } }); } });
    },
    // the field lab: a folding table drops in on a turning healing sigil; bubbles rise from its flasks, steam curls from the big one
    'rab.lab'(a, L) {
      const p = a.at(L.at || 'front:-1.6', L), life = L.life || 2.6, w = L.w || 56, [aw, ah] = TLA.size('rab:lab'), h = w * ah / aw, P = TL.pal(L.pal || 'heal');
      const off = (sx, sy) => [p[0] + (sx / aw - 0.5) * w, p[1], (1 - sy / ah) * h], mouths = [off(34, 6), off(74, 12), off(108, 16), off(120, 16), off(132, 16)], bub = ['rab:bubbleG', 'axo:bubble', 'rab:bubbleG', 'rab:bubbleP', 'axo:bubble'];
      SH.flat({ n: L.sigil || 'axo:sigil', x: p[0], y: p[1], z: 0, w: (L.R || 80) * 2, life, fi: 0.25, fo: 0.5, spin: 0.35, s0: 0.4, s1: 1, a: 0.8 });
      K3.sprite({ n: 'rab:lab', x: p[0], y: p[1], z: 70, w, life, fi: 0.02, fo: 0.3, ay: 1, layer: 'top', sortOff: 2,
        tick: (f, dt) => {
          if (!f.landed) { f.vz -= 1700 * dt; if (f.z <= 0) { f.z = 0; f.vz = 0; f.landed = 1; K3.dust(p[0], p[1], 5, { size: 40, spd: 70, ring: 1, life: 0.7 }); K3.ring({ x: p[0], y: p[1], r0: 10, r1: 60, w: 5, pal: P, life: 0.4, segs: 4 }); } return; }
          if (f.t > life - 0.35) return;
          f.acc = (f.acc || 0) + dt; while (f.acc > 0.11) { f.acc -= 0.11; f.k = (f.k || 0) + 1; const i = f.k % mouths.length, m = mouths[i];
            K3.sprite({ n: bub[i], x: m[0] + a.R(-1.5, 1.5), y: m[1], z: m[2], w: a.R(4, 7), life: a.R(0.5, 0.8), fi: 0.05, fo: 0.15, s0: 0.4, s1: 1.1, vz: a.R(24, 40), layer: 'top' }); }
          if (f.t > (f.st || 0)) { f.st = f.t + 0.45; VK.G.smoke(VK.sys('top'), mouths[0][0], mouths[0][1], mouths[0][2] + 3, 1, '#ffffff|#9adcb8', 16, 10, 0.9, 26); } } });
    },
    // a little gun turret drops in (dust), then every `every` s turns its barrel to the next target and fires; poofs away at the end
    'rab.turret'(a, L) {
      const p = a.at(L.at || 'front:1.2', L); p[1] += L.oy || 0; const life = L.life || 2.6, w = L.w || 34, every = L.every || 0.35, first = L.first || 0.45, tos = L.tos || ['t1.chest', 't2.chest', 't3.chest'];
      const [aw, ah] = TLA.size('rab:turret'), h = w * ah / aw, ay = 74 / 76, tipX = (88 / aw - 0.5) * w, tipZ = (ay - 34 / ah) * h;
      K3.sprite({ n: 'rab:turret', x: p[0], y: p[1], z: 90, w, life, fi: 0.02, fo: 0.2, ay, layer: 'top',
        tick: (f, dt) => {
          if (!f.landed) { f.vz -= 1800 * dt; if (f.z <= 0) { f.z = 0; f.vz = 0; f.landed = 1; K3.dust(p[0], p[1], 5, { size: 34, spd: 70, ring: 1, life: 0.6 }); K3.stones(p[0], p[1], 3, { spd: 100, up: 140 }); } return; }
          f.kick = Math.max(0, (f.kick || 0) - dt * 12); f.x = p[0] - f.kick * 3;
          const k = f.n || 0; if (f.t >= first + k * every && f.t < life - 0.25) { f.n = k + 1; f.kick = 1; shot(a, { _from: [p[0] + tipX, p[1], tipZ], to: tos[k % tos.length], w: 12, dur: 0.08, fw: 18, pal: L.pal || 'gold', tl: 0.5 });
            K3.sprite({ n: 'rab:shell', x: p[0], y: p[1], z: tipZ * 0.7, w: 4, life: 0.6, fo: 0.2, rot: a.R(0, 6), spin: 14, vx: -50 - a.R(0, 30), vy: a.R(-15, 15), vz: 140, layer: 'top', tick: (q, dt2) => { q.vz -= 700 * dt2; if (q.z < 0) { q.z = 0; q.vz = -q.vz * 0.3; q.vx *= 0.4; q.vy *= 0.4; } } }); }
          if (!f.poof && f.t > life - 0.22) { f.poof = 1; VK.G.smoke(VK.sys('top'), p[0], p[1], 0, 4, '#ffffff|#a8b0c0', 30, 40, 0.6, 20); VK.G.glints(VK.sys('top'), p[0], p[1], 14, 4, 30, '#ffe08a', 0.4); } } });
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
