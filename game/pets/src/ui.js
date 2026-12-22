// ui.js: หน้าเลือกสัตว์เลี้ยง   const ui = AldriaPetsUI.mount(element, { S, onChange })   ui.refresh(); ui.destroy();   ใช้กับ pets.css
// ตัวเลือก: cleared ผ่านถึงดันไหน  town อยู่ในเมือง (แลกได้)  mats ชื่อวัสดุ { powder: 'ผงเวท' }  sfx(ชื่อ)  say(ข้อความ)  calm ลดการเคลื่อนไหว
(function (root) {
  'use strict';
  const X = root.AldriaPets, FLOOR = ['#cfa766', '#9aa58c', '#b99a74', '#8d8478', '#8f86a0', '#b98a88', '#9aa3cc'], SIN = ['ไร่ร้าง', 'ป่าไผ่', 'เหมืองทอง', 'หมู่บ้านหมอก', 'โรงหุ่น', 'ภูเขาไฟ', 'หอระฆัง'], MATS = { powder: 'ผงเวท', crystal: 'ผลึก' };
  function el(tag, at, ...kids) { const e = document.createElement(tag); for (const k in at || {}) { const v = at[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); } e.append(...kids.flat().filter(x => x != null && x !== false)); return e; }
  const PIC = new Map();      // รูปเล็ก: ตัวละรูปต่อสี ตัวที่ยังไม่มีเป็นเงา
  function pic(d, color, have) {
    const id = d.id + '|' + color + have; let u = PIC.get(id); if (u) return u; const c = document.createElement('canvas'), k = Math.min(2, root.devicePixelRatio || 1); c.width = c.height = 88 * k; const g = c.getContext('2d'); g.scale(k, k); X.portrait(g, d.name, color, 42, 78 + (X.FLY[d.gait] ? 6 : 0), 0.98);
    if (!have) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2b1d33'; g.fillRect(0, 0, 88, 88); } PIC.set(id, u = c.toDataURL()); return u;
  }
  function mount(host, o) {
    const S = o.S, mats = Object.assign({}, MATS, o.mats), say = o.say || (() => {}), sfx = o.sfx || (() => {}), list = el('div', { class: 'pets-list' }), side = el('div', { class: 'pets-side' }), box = el('div', { class: 'pets' }, list, side); host.append(box); let on = true, sel = (X.current(S) || {}).name || (X.DATA.find(d => X.has(S, d.name)) || X.DATA[0]).name, col = X.view(S).color[sel] || 0, show = null, raf = 0;
    const done = (r, t) => { if (!r.ok) { say(r.msg); sfx('ui_error'); return false; } if (t) say(t); if (o.onChange) o.onChange(S); draw(); return true; };
    function draw() {
      const q = X.view(S), T = X.total(S), cur = X.current(S), y = list.scrollTop; list.replaceChildren(el('p', { class: 'pets-sum' }, 'มี ' + T.pets + '/' + T.of + ' ตัว · ' + T.colors + '/' + T.ofColors + ' สี'));
      for (let no = 1; no <= 7; no++) list.append(el('h4', {}, 'ดัน ' + no + ' ' + SIN[no - 1]), el('div', { class: 'pets-row' }, X.DATA.filter(d => d.no === no).map(d => { const have = X.has(S, d.name), c = q.color[d.name] || 0; return el('button', { type: 'button', class: 'pets-cell' + (d.name === sel ? ' sel' : '') + (have ? '' : ' no'), style: '--f:' + FLOOR[no - 1], 'data-n': d.id, 'aria-label': d.name + (have ? '' : ' ยังไม่มี'), 'aria-pressed': String(d.name === sel) }, el('img', { src: pic(d, have ? c : 0, have), alt: '', width: 80, height: 80, draggable: 'false' }), cur && cur.name === d.name ? el('span', { class: 'tag' }, 'ตามอยู่') : d.from === 'boss' && !have ? el('span', { class: 'tag b' }, 'บอส') : null); }))); list.scrollTop = y; detail();
    }
    list.addEventListener('click', e => { const b = e.target.closest('.pets-cell'); if (!b) return; sfx('ui_tap'); sel = X.DATA[+b.dataset.n - 1].name; col = X.view(S).color[sel] || 0; draw(); });
    const text = c => Object.entries(c).map(([m, n]) => (mats[m] || m) + ' ' + n + ' (มี ' + ((S.mats || {})[m] || 0) + ')').join(' · ');
    function detail() {
      const d = X.byName.get(sel), have = X.has(S, sel), cur = X.current(S), mine = have && X.has(S, sel, col), active = cur && cur.name === sel, cv = el('canvas', { 'aria-hidden': 'true' }), acts = []; show = null;
      if (mine) acts.push(active && cur.color === col ? el('button', { type: 'button', onclick: () => { sfx('ui_tap'); done(X.choose(S, null)); } }, 'ให้พักก่อน') : el('button', { type: 'button', class: 'go', onclick: () => { sfx('equip'); done(X.choose(S, sel, col)); } }, active ? 'ใช้สีนี้' : 'พาไปด้วย'));
      else { const ck = X.check(S, sel, have ? col : 0, o.cleared || 0), c = X.price(S, sel); acts.push(el('p', { class: 'dim' }, (have ? 'แลกสีนี้: ' : 'แลกตัวนี้: ') + text(c))); acts.push(el('button', { type: 'button', class: 'go', disabled: !(ck.ok && o.town), onclick: () => { const r = X.trade(S, sel, have ? col : 0, o.cleared || 0); if (r.ok) { sfx('quest'); if (!have) col = 0; } done(r, r.ok ? 'ได้' + (r.got.isNew ? sel : 'สี' + d.colors[col][0]) + 'แล้ว' : ''); } }, 'แลก')); const why = !o.town ? 'แลกได้ตอนอยู่ในเมือง' : ck.ok ? '' : ck.msg; if (why) acts.push(el('p', { class: 'dim' }, why)); }
      side.replaceChildren(el('div', { class: 'pets-stage', style: '--f:' + FLOOR[d.no - 1] }, cv), el('h3', {}, d.name), el('p', {}, have ? d.joke : 'หาได้จาก' + (d.from === 'boss' ? 'บอสดัน ' : 'มอนทุกตัวในดัน ') + d.no),
        el('div', { class: 'pets-colors', role: 'radiogroup', 'aria-label': 'สี' }, d.colors.map((c, i) => el('button', { type: 'button', role: 'radio', 'aria-checked': String(i === col), class: X.has(S, sel, i) ? '' : 'no', onclick: () => { sfx('ui_tap'); col = i; detail(); } }, el('i', { style: `background:linear-gradient(135deg,${c[1]} 50%,${c[2]} 50%)` }), c[0]))), el('div', { class: 'pets-acts' }, acts));
      const p = have || col ? X.load(sel, { color: col }) : null; show = { cv, p, d, t: 1.2, n: 0 };
    }
    let last = 0; const loop = t => {
      if (!on) return; raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; if (!show || !show.cv.isConnected) return; const { cv, p, d } = show, r = cv.getBoundingClientRect(), k = Math.min(2, root.devicePixelRatio || 1), w = Math.round(r.width * k), h = Math.round(r.height * k); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; show.done = false; }
      const g = cv.getContext('2d'), s = h / 100; if (!p) { if (show.done) return; show.done = true; g.clearRect(0, 0, w, h); X.portrait(g, d.name, 0, w / 2, h * 0.86, s); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2b1d33'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; return; }
      if (o.calm && show.done) return; show.done = true; if (!p.busy && (show.t -= dt) < 0) { const A = ['habit', 'walk', 'cheer', 'habit', 'nap']; const c = A[show.n++ % A.length]; if (c === 'cheer') p.play('cheer', { mood: 'heart', for: 1.5 }); else p.play(c); show.t = c === 'walk' || c === 'nap' ? 2 : 1; } else if (!p.busy && show.t < 0.3 && p.clip !== 'idle') p.play('idle'); p.update(dt); g.clearRect(0, 0, w, h); p.draw(g, w / 2, h * 0.86, s);
    }; raf = requestAnimationFrame(loop); draw(); const c0 = list.querySelector('.sel'); if (c0) c0.scrollIntoView({ block: 'nearest' });
    return { refresh: draw, destroy() { on = false; cancelAnimationFrame(raf); box.remove(); } };
  }
  root.AldriaPetsUI = X.UI = { mount };
})(window);
