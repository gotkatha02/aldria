// tl_hero_cat.js — แมว (lucky gambler + shadow assassin, twin daggers): cards, dice, the wheel of fortune, steel knives. TL units.
(function (root) {
  const TL = root.VFXTL || (typeof require !== 'undefined' ? require('./vfx_tl.js') : null); if (!TL) return;
  const { VK, K3, TLA } = TL;
  const f2 = v => +v.toFixed(2);
  // steel throwing knife: Totem Legend's obsidian dagger in steel with a pink gem; pink crescent of the cat's arc
  TLA.recolor('jag:dagger', 'kitty:knife', { '#4a2e7a': '#6a7a90', '#1c1030': '#3a4658', '#0a0612': '#1a2230', '#2a1846': '#4a5668', '#8a4ae0': '#c8d6e8', '#b48aff': '#eef4ff', '#5a3a9a': '#8a9ab0', '#38e0d0': '#ff5a9a' });
  TLA.recolor('dra:windS', 'kitty:crescent', { '#0b5fa8': '#c8288a', '#2fa8f0': '#ff6ac8', '#bfe8ff': '#ffc4ec', '#04203a': '#3a0a2a' });
  // symbols for the card faces (unit size, centred on 0,0)
  const star5 = (r1, r2) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; d += (i ? 'L' : 'M') + f2(Math.cos(a) * r) + ' ' + f2(Math.sin(a) * r); } return d + 'Z'; };
  const SYM = {
    A: `<path d="M0 -0.6 L0.15 -0.42 L0.15 0.12 L-0.15 0.12 L-0.15 -0.42 Z" fill="url(#bl)"/><path d="M0 -0.54 L0.05 -0.42 L0.05 0.08 L0 0.08 Z" fill="#ffffff" opacity=".85"/><rect x="-0.36" y="0.1" width="0.72" height="0.12" rx="0.05" fill="#ffc23a"/><rect x="-0.08" y="0.22" width="0.16" height="0.24" rx="0.04" fill="#c8202c"/><circle cx="0" cy="0.52" r="0.1" fill="#ffc23a"/>`,
    H: `<path d="M0 0.38 C-0.55 0 -0.6 -0.46 -0.27 -0.52 C-0.09 -0.55 0 -0.42 0 -0.31 C0 -0.42 0.09 -0.55 0.27 -0.52 C0.6 -0.46 0.55 0 0 0.38Z" fill="url(#hr)"/><path d="M-0.3 -0.38 C-0.2 -0.44 -0.1 -0.4 -0.08 -0.3" stroke="#ffffff" stroke-width="0.07" fill="none" stroke-linecap="round" opacity=".85"/>`,
    S: `<path d="${star5(0.56, 0.24)}" fill="url(#st)"/><path d="${star5(0.3, 0.13)}" fill="#fffbe0" opacity=".75"/>`,
    G: `<path d="M-0.5 -0.14 L-0.3 -0.4 L0.3 -0.4 L0.5 -0.14 L0 0.5 Z" fill="url(#gm)"/><path d="M-0.5 -0.14 L0.5 -0.14 M-0.3 -0.4 L-0.12 -0.14 L0 0.5 L0.12 -0.14 L0.3 -0.4" stroke="#dff4ff" stroke-width="0.04" fill="none" opacity=".9"/><path d="M-0.3 -0.4 L-0.12 -0.14 L-0.5 -0.14Z" fill="#ffffff" opacity=".55"/>`,
  };
  const DEFS = TL.lg('bl', 0, 0, 1, 0, [[0, '#9aa8c0'], [0.5, '#f4f8ff'], [1, '#8a98b0']]) + TL.lg('hr', 0, 0, 0, 1, [[0, '#7aea8a'], [1, '#1a8a4a']]) + TL.lg('st', 0, 0, 0, 1, [[0, '#fff36a'], [1, '#ff9a1a']]) + TL.lg('gm', 0, 0, 0, 1, [[0, '#9ae0ff'], [1, '#1a5ac8']]);
  const face = k => TL.SVG(40, 56, DEFS + TL.lg('cf', 0, 0, 0, 1, [[0, '#ffefc8'], [1, '#e8c47e']]),
    `<rect x="1" y="1" width="38" height="54" rx="4.5" fill="url(#cf)" stroke="#a8620e" stroke-width="1.8"/><rect x="4" y="4" width="32" height="48" rx="2.5" fill="none" stroke="#c8861a" stroke-width=".8"/>` +
    `<g transform="translate(20 28) scale(17)">${SYM[k]}</g><g transform="translate(8.5 10) scale(5.5)">${SYM[k]}</g><g transform="translate(31.5 46) rotate(180) scale(5.5)">${SYM[k]}</g>` +
    `<path d="M3 7 C12 3 26 3 37 6 L37 12 C26 8 12 9 3 13Z" fill="#ffffff" opacity=".35"/>`);
  // the fortune wheel: 8 coloured slices, gold rim with pegs, a hub with a pink gem
  const wheel = (() => { const cols = ['#e8404a', '#ffc83a', '#2fc0b0', '#8a5aff', '#ff7a2a', '#4ab8ff', '#ff5ab0', '#7ad84a']; let s = '';
    for (let i = 0; i < 8; i++) { const a0 = (i / 8) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / 8) * 2 * Math.PI - Math.PI / 2;
      s += `<path d="M40 40 L${f2(40 + Math.cos(a0) * 33)} ${f2(40 + Math.sin(a0) * 33)} A33 33 0 0 1 ${f2(40 + Math.cos(a1) * 33)} ${f2(40 + Math.sin(a1) * 33)}Z" fill="${cols[i]}"/>`;
      s += `<circle cx="${f2(40 + Math.cos(a0) * 35.5)}" cy="${f2(40 + Math.sin(a0) * 35.5)}" r="1.5" fill="#fff8e0"/>`; }
    return TL.SVG(80, 80, TL.rg('rim', 0.5, 0.5, 0.5, [[0.8, '#ffe08a'], [0.9, '#d8961a'], [1, '#8a520e']]) + TL.rg('hub', 0.4, 0.35, 0.6, [[0, '#ffffff'], [0.5, '#ff8ac8'], [1, '#a8186a']]),
      `<circle cx="40" cy="40" r="39" fill="url(#rim)"/>` + s + `<circle cx="40" cy="40" r="33" fill="none" stroke="#fff3c0" stroke-width="1.2" opacity=".8"/>` +
      `<g stroke="#fff6dc" stroke-width=".9" opacity=".7">${[0, 1, 2, 3].map(i => { const a = i * Math.PI / 4 - Math.PI / 2; return `<line x1="${f2(40 - Math.cos(a) * 33)}" y1="${f2(40 - Math.sin(a) * 33)}" x2="${f2(40 + Math.cos(a) * 33)}" y2="${f2(40 + Math.sin(a) * 33)}"/>`; }).join('')}</g>` +
      `<circle cx="40" cy="40" r="7.5" fill="#ffc23a"/><circle cx="40" cy="40" r="5" fill="url(#hub)"/><path d="M14 22 C24 10 44 6 60 13" stroke="#ffffff" stroke-width="3" fill="none" opacity=".25" stroke-linecap="round"/>`); })();
  TL.art({
    'kitty:cardB': TL.SVG(40, 56, TL.lg('bk', 0, 0, 1, 1, [[0, '#6a2a8a'], [1, '#2a0c40']]),
      `<rect x="1" y="1" width="38" height="54" rx="4.5" fill="url(#bk)" stroke="#ffc23a" stroke-width="1.6"/><rect x="4" y="4" width="32" height="48" rx="2.5" fill="none" stroke="#ffd86a" stroke-width=".8"/>` +
      `<g fill="#ffd86a" opacity=".22">${[8, 16, 24, 32, 40, 48].map(y => [8, 16, 24, 32].map(x => `<path d="M${x} ${y - 2.2} L${x + 2.2} ${y} L${x} ${y + 2.2} L${x - 2.2} ${y}Z"/>`).join('')).join('')}</g>` +
      `<circle cx="20" cy="28" r="10" fill="#2a0c40" stroke="#ffc23a" stroke-width="1.2"/><g fill="#ffd23a"><ellipse cx="20" cy="31" rx="4.6" ry="3.8"/><circle cx="15.2" cy="25.6" r="1.9"/><circle cx="18.2" cy="23.4" r="1.9"/><circle cx="21.8" cy="23.4" r="1.9"/><circle cx="24.8" cy="25.6" r="1.9"/></g>` +
      `<path d="M3 7 C12 3 26 3 37 6 L37 12 C26 8 12 9 3 13Z" fill="#ffffff" opacity=".14"/>`),
    'kitty:cardA': face('A'), 'kitty:cardH': face('H'), 'kitty:cardS': face('S'), 'kitty:cardG': face('G'),
    'kitty:wheel': wheel,
    'kitty:pointer': TL.SVG(20, 24, TL.lg('p', 0, 0, 0, 1, [[0, '#ff6a6a'], [1, '#b8101c']]), `<path d="M10 23 L2 6 C2 2 6 1 10 1 C14 1 18 2 18 6Z" fill="url(#p)" stroke="#fff0c0" stroke-width="1.2"/><circle cx="10" cy="7" r="2.4" fill="#ffe08a"/>`),
    // a die in 3/4 view: five on top (red middle pip), three on the left face, two on the right
    'kitty:die': TL.SVG(64, 62, TL.lg('dt', 0, 0, 0, 1, [[0, '#ffffff'], [1, '#efeaff']]) + TL.lg('dl', 0, 0, 1, 1, [[0, '#e4def4'], [1, '#c8c0e0']]) + TL.lg('dr', 0, 0, 1, 1, [[0, '#c4bcdc'], [1, '#9a90bc']]),
      `<path d="M32 6 L56 18 L32 30 L8 18Z" fill="url(#dt)"/><path d="M8 18 L32 30 L32 58 L8 44Z" fill="url(#dl)"/><path d="M32 30 L56 18 L56 44 L32 58Z" fill="url(#dr)"/>` +
      `<path d="M32 6 L56 18 L56 44 L32 58 L8 44 L8 18Z M8 18 L32 30 L56 18 M32 30 L32 58" fill="none" stroke="#5a4a7a" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<g fill="#2a2440"><ellipse cx="32" cy="11.6" rx="2.6" ry="1.5"/><ellipse cx="45" cy="18" rx="2.6" ry="1.5"/><ellipse cx="32" cy="24.4" rx="2.6" ry="1.5"/><ellipse cx="19" cy="18" rx="2.6" ry="1.5"/>` +
      `<ellipse cx="14" cy="27.5" rx="2" ry="2.6" transform="rotate(27 14 27.5)"/><ellipse cx="20" cy="37" rx="2" ry="2.6" transform="rotate(27 20 37)"/><ellipse cx="26" cy="46.5" rx="2" ry="2.6" transform="rotate(27 26 46.5)"/>` +
      `<ellipse cx="39.2" cy="34.8" rx="2" ry="2.6" transform="rotate(-27 39.2 34.8)"/><ellipse cx="48.8" cy="41.2" rx="2" ry="2.6" transform="rotate(-27 48.8 41.2)"/></g>` +
      `<ellipse cx="32" cy="18" rx="3" ry="1.8" fill="#e0303a"/><path d="M14 16.5 L30 8.6" stroke="#ffffff" stroke-width="2" opacity=".7" stroke-linecap="round"/>`),
  });
  TL.fx({
    // a card above a point flips over: the back turns edge-on, the face turns back out, holds, floats up and fades
    'kitty.reveal'(a, L) {
      const p = a.at(L.at || 't1.top', L), w = L.w || 30, life = L.life || 0.9, x = p[0] + (L.ox || 0);
      K3.sprite({ n: 'kitty:cardB', x, y: p[1], z: p[2] + 24 + (L.dz || 0), w, life: 0.11, fi: 0.02, fo: 0.01, layer: 'top', tick: f => { f.sx = Math.max(0.02, 1 - f.t / 0.1); } });
      K3.sprite({ n: L.face || 'kitty:cardA', x, y: p[1], z: p[2] + 24 + (L.dz || 0), w, life, fi: 0.01, fo: 0.3, layer: 'top', delay: 0.1, vz: 8,
        tick: f => { f.sx = Math.min(1, f.t / 0.08); if (f.t > 0.08 && !f.done) { f.done = 1; VK.G.flare(VK.sys('top'), f.x, f.y, f.z, w * 1.1, '#ffc23a', 0.16); VK.G.glints(VK.sys('top'), f.x, f.y, f.z, 5, w, '#ffd86a', 0.5); } } });
    },
    // a die is tossed in an arc, tumbling, bounces twice where it lands, rests, then pops away in a flash
    'kitty.die'(a, L) {
      const A0 = a.at(L.from || 'hand', L), B0 = a.at(L.to || 'front:1.4,0', L), dur = L.dur || 0.42, w = L.w || 24, rest = L.rest || 0.5;
      K3.sprite({ n: 'kitty:die', x: A0[0], y: A0[1], z: A0[2], w, life: dur + rest + 0.1, fi: 0.02, fo: 0.12, layer: 'top', ay: 0.9,
        tick: f => { const k = Math.min(1, f.t / dur), x = A0[0] + (B0[0] - A0[0]) * k, y = A0[1] + (B0[1] - A0[1]) * k;
          let z = A0[2] * (1 - k) + Math.sin(Math.PI * k) * (L.arc || 60); if (k >= 1) { const t2 = f.t - dur; z = Math.max(0, Math.abs(Math.sin(t2 * 18)) * 10 * Math.exp(-t2 * 9)); }
          f.x = x; f.y = y; f.z = z; f.rot = k < 1 ? f.t * 16 : Math.sin((f.t - dur) * 30) * 0.15 * Math.exp(-(f.t - dur) * 8);
          if (k >= 1 && !f.landed) { f.landed = 1; K3.dust(x, y, 2, { size: 26, spd: 40, life: 0.4 }); } } });
    },
    // the wheel of fortune pops up over a point, spins fast and slows to a stop under its pointer, then flashes
    'kitty.wheel'(a, L) {
      const p = a.at(L.at || 't1.top', L), w = L.w || 54, life = L.life || 1.3, spin = L.spin || 1.0, z = p[2] + (L.dz || 26);
      K3.sprite({ n: 'kitty:wheel', x: p[0], y: p[1], z, w, life, fi: 0.04, fo: 0.25, s0: 0.3, s1: 1, pop: 0.12, layer: 'top', ay: 0.5,
        tick: f => { const k = Math.min(1, f.t / spin); f.rot = (1 - Math.pow(1 - k, 3)) * (L.turns || 3.4) * 6.283; if (k >= 1 && !f.done) { f.done = 1; VK.G.flare(VK.sys('top'), f.x, f.y, f.z, w * 2.2, '#ffe08a', 0.3); } } });
      K3.sprite({ n: 'kitty:pointer', x: p[0], y: p[1], z: z + w * 0.5 + 4, w: w * 0.22, life, fi: 0.04, fo: 0.25, s0: 0.3, s1: 1, pop: 0.12, layer: 'top', ay: 0.9 });
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
