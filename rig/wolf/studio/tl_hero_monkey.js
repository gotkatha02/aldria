// tl_hero_monkey.js — ลิง (fire-spirit and stone-golem summoner, staff): his own pieces. TL units.
(function (root) {
  const TL = root.VFXTL || (typeof require !== 'undefined' ? require('./vfx_tl.js') : null); if (!TL) return;
  const { TLA } = TL;
  TL.art({
    // a little fire spirit: flame body (white-hot core → yellow → orange → red rim), glow, eyes, blush, a smile
    'monkey:imp': TL.SVG(60, 76,
      TL.rg('b', 0.5, 0.64, 0.62, [[0, '#fffbe0'], [0.32, '#ffd23a'], [0.68, '#ff7a1a'], [1, '#d8201c']]) + TL.rg('gl', 0.5, 0.5, 0.5, [[0, '#ff9a2a', 0.7], [1, '#ff4a1a', 0]]) + TL.blur('f', 3),
      `<ellipse cx="30" cy="48" rx="27" ry="27" fill="url(#gl)" filter="url(#f)"/>` +
      `<path d="M30 4 C36 16 50 26 50 46 C50 60 41 70 30 70 C19 70 10 60 10 46 C10 34 18 28 22 18 C24 26 27 28 28 30 C28 20 28 12 30 4Z" fill="url(#b)"/>` +
      `<path d="M44 12 C47 19 48 24 44 29 C42 24 42 19 44 12Z" fill="#ffb347"/><path d="M15 22 C13 27 13 31 16 34 C17 30 17 26 15 22Z" fill="#ff8a2a"/>` +
      `<ellipse cx="23" cy="47" rx="4.3" ry="5.8" fill="#3a0a06"/><ellipse cx="37" cy="47" rx="4.3" ry="5.8" fill="#3a0a06"/>` +
      `<circle cx="24.5" cy="44.8" r="1.7" fill="#ffffff"/><circle cx="38.5" cy="44.8" r="1.7" fill="#ffffff"/>` +
      `<path d="M26 56 Q30 60.5 34 56" stroke="#7a1a06" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="18.5" cy="53.5" rx="3.2" ry="1.9" fill="#ff5a7a" opacity=".55"/><ellipse cx="41.5" cy="53.5" rx="3.2" ry="1.9" fill="#ff5a7a" opacity=".55"/>`),
  });
  // the phoenix: Totem Legend's golden eagle in fire colours
  TLA.recolor('lion:eagle0', 'monkey:phoenix', { '#a8620e': '#a8140c', '#ffc23a': '#ff6a1a', '#fff3c0': '#fff3c8', '#ffe89a': '#ffd23a', '#5ac8ff': '#fff36a', '#ffb020': '#ff3a1a', '#2a1606': '#3a0604' });
  // stone pillar: the marble column in rough brown stone
  TLA.recolor('lion:column', 'monkey:pillar', { '#b8ac94': '#7a5a3a', '#ffffff': '#e8d4b0', '#ece4d2': '#b08a5a', '#a89f8e': '#5a3e24', '#fff3c0': '#d8b07a', '#ffc23a': '#a87a3a', '#a8620e': '#4a2a12' });
  // quicksand: the dragon's whirlpool in sand colours
  TLA.recolor('dra:whirl', 'monkey:sandwhirl', { '#04203a': '#3a2408', '#0b5fa8': '#8a5a1c', '#2fa8f0': '#d8a85a', '#bfe8ff': '#f6e2b0', '#020d18': '#1a1004', '#ffe08a': '#fff0c0' });
})(typeof window !== 'undefined' ? window : globalThis);
