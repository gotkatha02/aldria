// tl_hero_lizard.js — กิ้งก่า (bow hunter: stealth, poison, traps): his own pieces. TL units.
(function (root) {
  const TL = root.VFXTL || (typeof require !== 'undefined' ? require('./vfx_tl.js') : null); if (!TL) return;
  const { TLA } = TL;
  // poison arrow: green venom head, violet fletching · golden arrow for the killing shot · acid arrow
  TLA.recolor('x:arrow', 'liz:arrowP', { '#ffffff': '#f0ffc8', '#cfe0f0': '#a8e040', '#6a84a8': '#3a6a1a', '#d81e2c': '#7a2ab8', '#ffc4c4': '#d8b0ff', '#8a0a14': '#3a0a5a' });
  TLA.recolor('x:arrow', 'liz:arrowG', { '#ffffff': '#fffbe0', '#cfe0f0': '#ffd84a', '#6a84a8': '#b8741a', '#d81e2c': '#ffb020', '#ffc4c4': '#fff3c0', '#8a0a14': '#a8620e', '#6a4020': '#5a3a10', '#c08a48': '#e8b860' });
  TLA.recolor('x:arrow', 'liz:arrowA', { '#ffffff': '#f6ffd0', '#cfe0f0': '#c8f040', '#6a84a8': '#5a8a10', '#d81e2c': '#4a9a1a', '#ffc4c4': '#d8ffa0', '#8a0a14': '#1a4a06' });
})(typeof window !== 'undefined' ? window : globalThis);
