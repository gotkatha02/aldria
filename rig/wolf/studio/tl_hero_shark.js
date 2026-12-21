// tl_hero_shark.js — ฉลาม (shark sea knight): pieces only he uses. TL units.
(function (root) {
  const TL = root.VFXTL || (typeof require !== 'undefined' ? require('./vfx_tl.js') : null); if (!TL) return;
  const { VK, K3, SH, TLA } = TL;
  // shark jaws: the crocodile jaws of Totem Legend in shark steel-blue
  const SHK = { '#2c5222': '#1c3448', '#4c7b30': '#3a6a8a', '#86ad4f': '#7aa8c8', '#d2d08a': '#d8e8f0', '#28461c': '#142838', '#557d33': '#3e6e8c', '#87a64c': '#80aac8', '#d9d08f': '#dce8f0', '#f5eec8': '#f4f8fc', '#e4f7b0': '#e0f0ff', '#fff3a0': '#e0f0ff', '#f0a020': '#2a3a4a', '#8a4606': '#0a1018', '#d8fff0': '#e0f6ff', '#2fd3a0': '#3ab8e8', '#0f6b55': '#0e4a70' };
  TLA.recolor('croc:jawUn', 'shark:jawU', SHK); TLA.recolor('croc:jawLn', 'shark:jawL', SHK);
  // the giant whale breaching upward (side view, head up-right), no outline: deep blue back, pale grooved belly, water running off
  TL.art({
    'shark:whale': TL.SVG(260, 170,
      TL.lg('bk', 0, 0, 0.35, 1, [[0, '#0b2a62'], [0.45, '#2462c0'], [1, '#56a6f0']]) + TL.lg('bl', 0, 0, 0, 1, [[0, '#ffffff'], [1, '#a6d6f8']]) +
      TL.rg('hl', 0.62, 0.3, 0.42, [[0, '#ffffff', 0.75], [1, '#ffffff', 0]]) + TL.blur('g', 2.2),
      `<path d="M44 148 C70 122 110 94 150 72 C182 55 214 41 236 35 C252 31 259 41 253 53 C245 71 226 89 200 103 C160 125 110 143 70 157 C57 161 45 158 44 148Z" fill="#7fc8ff" opacity=".35" filter="url(#g)"/>` +
      `<path d="M31 150 C19 139 8 145 3 158 C14 151 25 154 35 161 C41 150 53 148 64 152 C53 139 41 139 31 150Z" fill="url(#bk)"/>` +
      `<path d="M44 147 C70 121 110 93 150 71 C181 54 214 40 236 34 C252 30 258 40 252 52 C244 70 226 88 200 102 C160 124 110 142 70 156 C58 160 46 156 44 147Z" fill="url(#bk)"/>` +
      `<path d="M72 151 C112 137 158 119 198 99 C224 85 241 69 249 55 C247 71 231 89 205 105 C165 127 113 145 74 157Z" fill="url(#bl)"/>` +
      `<g stroke="#8fc4ec" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"><path d="M96 148 C130 136 170 120 206 100"/><path d="M110 149 C142 138 178 124 212 104"/><path d="M126 150 C156 140 188 128 218 108"/></g>` +
      `<path d="M210 74 C222 70 236 62 246 56" stroke="#0b2a62" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
      `<circle cx="214" cy="62" r="4.6" fill="#ffffff"/><circle cx="215" cy="62.6" r="2.6" fill="#0a1a30"/><circle cx="213.6" cy="61" r="1" fill="#ffffff"/>` +
      `<path d="M160 104 C169 122 177 137 168 147 C160 133 150 118 148 108Z" fill="url(#bk)"/>` +
      `<path d="M120 92 C150 72 190 52 228 42 C200 54 160 74 126 96Z" fill="url(#hl)"/>` +
      `<g fill="#e8f8ff"><path d="M236 28 C239 22 243 22 244 27 C245 31 240 33 236 28Z"/><path d="M60 132 C62 127 66 127 66 131 C66 135 61 136 60 132Z"/><path d="M128 64 C130 60 134 60 134 63 C134 67 129 67 128 64Z"/></g>`),
  });
  // jaws that open before the hit and snap shut exactly on it (Totem Legend croc Jaws idea): upper + lower piece hinged at the left
  TL.fx({
    'shark.jaws'(a, L) {
      const e = a.ent(L.tid || 0), lead = L.lead || 0.14, w = L.w || 90, hold = L.hold || 0.14, z = L.z == null ? 34 : L.z;
      const pieces = [['shark:jawU', -1, 0.9], ['shark:jawL', 1, 0.12]];
      for (const [n, sg, ay] of pieces) K3.sprite({ n, x: e.x - w * 0.42, y: e.y, z: z + sg * -2, w, life: lead + hold + 0.18, fi: 0.04, fo: 0.18, ax: 0.06, ay, layer: 'top',
        tick: f => { const k = Math.min(1, f.t / lead), open = f.t < lead ? (1 - k * k) * 0.55 + 0.05 : Math.max(0, 0.05 - (f.t - lead) * 0.4); f.rot = sg * open; f.x = e.x - w * 0.42; } });
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
