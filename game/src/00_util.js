// 00_util.js — shared helpers: seeded random, math, easing, Thai number text, safe storage.
'use strict';
const G = window.G = window.G || {};

G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
G.lerp = (a, b, t) => a + (b - a) * t;
G.smooth = t => t * t * (3 - 2 * t);
G.easeOut = t => 1 - (1 - t) * (1 - t);
G.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
G.TAU = Math.PI * 2;
// modules of the other folders (maps, monsters, knights, items): script tags in the browser, files in node
G.lib = (name, file) => {
  const g = typeof globalThis !== 'undefined' ? globalThis : window;
  if (!g[name] && typeof module !== 'undefined' && module.exports && typeof require === 'function') g[name] = require(file);
  return g[name] || null;
};

// mulberry32: small seeded random (runs, drops and tests are repeatable with a seed)
G.makeRng = seed => {
  let s = seed >>> 0;
  const f = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (a, b) => a + (b - a) * f();
  f.int = (a, b) => Math.floor(a + (b - a + 1) * f());
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.chance = p => f() < p;
  f.weighted = pairs => {          // [[item, weight], ...]
    let tot = 0; for (const [, w] of pairs) tot += w;
    let r = f() * tot;
    for (const [it, w] of pairs) { r -= w; if (r <= 0) return it; }
    return pairs[pairs.length - 1][0];
  };
  return f;
};
G.rng = G.makeRng(Date.now() & 0xffffffff);

// numbers in the UI: 1,234 / 12.3k / 1.2M (Thai readers use the same digits)
G.fmt = v => {
  if (!isFinite(v)) return '-';
  const a = Math.abs(v);
  if (a >= 1e9) return (v / 1e9).toFixed(a >= 1e10 ? 0 : 1) + 'B';
  if (a >= 1e6) return (v / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M';
  if (a >= 1e4) return (v / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'k';
  if (a >= 100) { const n = String(Math.round(a)); return (v < 0 ? '-' : '') + (n.length > 3 ? n.slice(0, -3) + ',' + n.slice(-3) : n); }
  if (a >= 10 || Number.isInteger(v)) return v.toFixed(0);
  return v.toFixed(a >= 1 ? 1 : 2);
};
G.pct = (v, d) => (v * 100).toFixed(d == null ? 0 : d) + '%';

// storage that never throws (private mode, sandboxed frames)
G.store = {
  get(k, def) { try { const v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
};

G.el = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    if (attrs[k] == null || attrs[k] === false) continue;
    if (k === 'class') e.className = attrs[k];
    else if (k === 'style') e.style.cssText = attrs[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
    else if (k === 'html') e.innerHTML = attrs[k];
    else e.setAttribute(k, attrs[k]);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
};
G.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// what happens in the game, told once to whoever listens (57_events.js): G.listen((what, data) => …)
G.ears = []; G.listen = f => { G.ears.push(f); return f; };
G.tell = (what, d) => { for (const f of G.ears) { try { f(what, d || {}); } catch (e) { console.error(e); } } };

// colour helpers
G.hex2rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
G.rgba = (h, a) => { const [r, g, b] = G.hex2rgb(h); return `rgba(${r},${g},${b},${a})`; };
G.mix = (h1, h2, t) => { const a = G.hex2rgb(h1), b = G.hex2rgb(h2); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
G.shade = (h, k) => (k >= 0 ? G.mix(h, '#ffffff', k) : G.mix(h, '#000000', -k));
// phones with an older browser have no roundRect on the canvas
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(Array.isArray(r) ? r[0] : r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
}
