// hud.js — หน้าจอระหว่างเล่น  window.AldriaHud.mount(el, opt)  โหลด data rules icons ก่อน แล้วต่อด้วย scenery screens
// เขียน DOM เฉพาะค่าที่เปลี่ยน และขยับด้วย transform จึงไม่บังคับให้เบราว์เซอร์จัดหน้าใหม่ระหว่างสู้
(function (root) {
  const K = root.AldriaHudKit, { clamp, fmt, frac, icon } = K, doc = document;
  const EL = { 'ไฟ': '#ff8a3c', 'น้ำ': '#5cc0f0', 'น้ำแข็ง': '#bfefff', 'ลม': '#a6e6c0', 'สายฟ้า': '#ffe14a', 'ดิน': '#d8a566', 'มืด': '#c39af5', 'แสง': '#ffe9a0', 'พิษ': '#a5dc5c', 'กายภาพ': '#fff1d2' }, RAR = ['#c9c4b8', '#5fb0ff', '#c77dff', '#ff9a3c', '#4fe08a'], RARN = ['ธรรมดา', 'หายาก', 'อีพิค', 'ตำนาน', 'เซ็ตบอส'], KIND = { elite: '#7dc4ff', miniboss: '#ffb03c' };
  const SINC = { 'เกียจคร้าน': '#4aa3bf', 'ตะกละ': '#df8338', 'โลภ': '#d6b233', 'ราคะ': '#d9608f', 'ริษยา': '#4aa364', 'โทสะ': '#cf4540', 'หยิ่งผยอง': '#8b72cf' }, STATUS = { 'หลบ': 'haste' };

  // ---------- เครื่องมือ DOM ----------
  function el(tag, cls, ...kids) { const e = doc.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null && k !== false)); return e; }
  const btn = (cls, label, fn, ...kids) => { const b = el('button', cls, ...kids); b.type = 'button'; if (label) b.setAttribute('aria-label', label); if (fn) b.addEventListener('click', fn); return b; };
  const ic = (tag, name, color, or) => { const e = el(tag); e.innerHTML = icon(name, color, { or }); return e; };
  // ภาพที่เกมส่งมา: canvas, <img>, ที่อยู่ภาพ, ข้อความ <svg>, หรือชื่อไอคอนในไฟล์ icons.js
  const copy = c => { const n = doc.createElement('canvas'); n.width = c.width; n.height = c.height; if (c.width && c.height) n.getContext('2d').drawImage(c, 0, 0); return n; };
  function pic(v, or, color) { if (typeof v === 'function') { v = v(); if (v && v.nodeType) return v; } if (v && v.nodeType) return v.tagName === 'CANVAS' ? copy(v) : v.cloneNode(true); if (typeof v === 'string' && /^\s*<svg/.test(v)) { const t = doc.createElement('template'); t.innerHTML = v.trim(); return t.content.firstChild; } if (typeof v === 'string' && !K.ICONS[v]) { const i = new Image(); i.alt = ''; i.src = v; return i; } const t = doc.createElement('template'); t.innerHTML = icon(K.ICONS[v] ? v : K.ICONS[or] ? or : 'up', color); return t.content.firstChild; }
  const txt = (e, t) => { if (e._t !== t) { e._t = t; e.textContent = t; } }, hide = (e, h) => { if (e._h !== h) { e._h = h; e.hidden = h; } }, cls = (e, c, on) => { const k = '_c' + c; if (e[k] !== !!on) { e[k] = !!on; e.classList.toggle(c, !!on); } };
  const sx = (e, f) => { f = Math.round(f * 500) / 500; if (e._f !== f) { e._f = f; e.style.transform = `scaleX(${f})`; } }, pos = (e, x, y) => { x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2; if (e._x !== x || e._y !== y) { e._x = x; e._y = y; e.style.transform = `translate(${x}px,${y}px)`; } };

  // ---------- ตัวเลขดาเมจ: อบตัวเลขทีละสี แล้ววาดเป็นภาพ ----------
  class Ink {
    constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.q = new K.Numbers(48); this.sheets = {}; this.words = new Map(); this.box = null; this.calm = false; }
    size(w, h, k, dpr) { this.w = w; this.h = h; this.k = k; this.dpr = dpr; this.cv.width = Math.max(1, Math.round(w * dpr)); this.cv.height = Math.max(1, Math.round(h * dpr)); this.sheets = {}; this.words.clear(); this.box = null; }
    pen(c, px) { const g = c.getContext('2d'); g.font = `600 ${px}px Mitr,"Noto Sans Thai",sans-serif`; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; return g; }
    sheet(color) {
      let s = this.sheets[color]; if (s) return s; const CH = '0123456789,.+-kMBT!', px = 34 * this.dpr * this.k, pad = Math.ceil(px * 0.16), c = doc.createElement('canvas'), m = this.pen(c, px), ws = [...CH].map(x => m.measureText(x).width); c.width = Math.ceil(ws.reduce((a, b) => a + b + pad * 2, 0)); c.height = Math.ceil(px * 1.2); const g = this.pen(c, px); s = { c, h: c.height, pad, at: {} }; let x = 0;
      [...CH].forEach((ch, i) => { const w = ws[i] + pad * 2, y = px * 0.95; g.lineWidth = pad * 2; g.strokeStyle = K.INK; g.strokeText(ch, x + pad, y); g.fillStyle = color; g.fillText(ch, x + pad, y); s.at[ch] = [x, w, ws[i]]; x += w; }); return this.sheets[color] = s;
    }
    word(t, color) { const k = t + color; let s = this.words.get(k); if (s) return s; if (this.words.size > 60) this.words.clear(); const px = 20 * this.dpr * this.k, c = doc.createElement('canvas'); c.width = Math.ceil(this.pen(c, px).measureText(t).width + px * 0.5); c.height = Math.ceil(px * 1.7); const g = this.pen(c, px); g.lineWidth = px * 0.3; g.strokeStyle = K.INK; g.strokeText(t, px * 0.25, px * 1.2); g.fillStyle = color; g.fillText(t, px * 0.25, px * 1.2); this.words.set(k, c); return c; }
    draw(dt) {
      const n = this.q.step(dt), g = this.g, b = this.box; if (b) { g.clearRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); this.box = null; } if (!n) return; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; const D = this.dpr;
      for (const q of this.q.a) {
        const u = q.t / q.life, X = q.x * D, Y = (this.calm ? q.y - 40 * u : q.y) * D; g.globalAlpha = u > 0.72 ? Math.max(0, (1 - u) / 0.28) : 1; let W, H;
        if (!q.num) { const c = this.word(q.s, q.color || '#fff1d2'); W = c.width; H = c.height; g.drawImage(c, X - W / 2, Y - H); }
        else { const pop = this.calm ? 1 : q.t < 0.07 ? 0.6 + q.t / 0.07 * 0.6 : q.t < 0.16 ? 1.2 - (q.t - 0.07) / 0.09 * 0.2 : 1, z = (q.crit ? 1 : q.kind === 'hurt' ? 0.72 : 0.62) * pop, s = this.sheet(q.color || (q.kind === 'hurt' ? '#ff6a5c' : q.kind === 'heal' ? '#86e08a' : '#fff1d2')), t = q.crit ? q.s + '!' : q.s; let w = 0; for (let i = 0; i < t.length; i++) w += s.at[t[i]] ? s.at[t[i]][2] : 0; W = w * z + s.pad * 2; H = s.h * z; let x = X - w * z / 2 - s.pad * z; for (let i = 0; i < t.length; i++) { const a = s.at[t[i]]; if (!a) continue; g.drawImage(s.c, a[0], 0, a[1], s.h, x, Y - H, a[1] * z, H); x += a[2] * z; } }
        x0 = Math.min(x0, X - W / 2); x1 = Math.max(x1, X + W / 2); y0 = Math.min(y0, Y - H); y1 = Math.max(y1, Y);
      }
      g.globalAlpha = 1; this.box = [Math.floor(x0) - 6, Math.floor(y0) - 6, Math.ceil(x1) + 6, Math.ceil(y1) + 6];
    }
  }

  // ---------- หน้าจอ ----------
  const KEY = 'aldria_hud', load = () => { try { return JSON.parse(root.localStorage.getItem(KEY)); } catch (e) { return null; } }, store = s => { try { root.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* โหมดส่วนตัว: จำแค่รอบนี้ */ } };
  class Hud {
    constructor(host, o) {
      this.o = o = o || {}; this.host = host; this.touch = o.touch != null ? o.touch : root.matchMedia('(pointer: coarse)').matches; this.t = 0; this.last = 0; this.st = {}; this.lootL = []; this.lootEl = new Map(); this.els = []; this.exits = []; this.bfs = []; this.lag = 1; this.blag = 1; this.off = [];
      const was = o.settings || load(); this.set0 = K.clean(was); if (!was || was.calm == null) this.set0.calm = root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const r = this.root = el('div', 'ah' + (this.touch ? ' touch' : ' pc')), s = this.sheet = el('div', 'sheet'), nums = el('canvas', 'nums'); this.low = el('div', 'low'); this.marks = el('div'); r.append(this.low, this.marks, nums, s); this.ink = new Ink(nums); this.build(); this.marks.className = 'sheet marks0'; host.append(r);
      this.on(root, 'resize', () => this.resize()); if (root.ResizeObserver) { this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host); } this.on(doc, 'pointerup', () => this.lift()); this.on(doc, 'pointerdown', () => r.classList.remove('kb'), true); this.on(doc, 'pointercancel', () => this.lift());
      this.on(root, 'keydown', e => { r.classList.add('kb'); if (this.screen && this.keyScreen) this.keyScreen(e); else if (this.fullOn && e.code === 'Escape') { this.bigMap(false); e.preventDefault(); e.stopImmediatePropagation(); } }, true);
      if (doc.fonts && doc.fonts.load) doc.fonts.load('600 30px Mitr', '0').then(() => { this.ink.sheets = {}; this.ink.words.clear(); }, () => {});
      this.apply(this.set0, true); this.resize();
    }
    on(t, e, f, c) { t.addEventListener(e, f, c); this.off.push(() => t.removeEventListener(e, f, c)); }
    sound(n) { if (this.o.onSound) this.o.onSound(n); else if (root.AldriaAudio && root.AldriaAudio.sfx) root.AldriaAudio.sfx(n); }

    build() {
      const s = this.play = el('div', 'play'), e = this.e = {}; this.sheet.append(s);
      const bar = c => { const b = { i: el('i'), s: el('s'), em: el('em'), u: el('u'), t: el('span', 'ol') }; b.box = el('div', 'bar ' + c, b.s, b.i, b.em, b.u, b.t); return b; };
      e.lv = el('b'); e.crest = el('div', 'crest'); e.hp = bar('hp'); e.sp = bar('sp'); e.ck = bar('ck'); for (const b of [e.sp, e.ck]) for (const k of ['em', 's']) hide(b[k], true); hide(e.hp.u, true); e.xp = el('i'); e.bars = el('div', 'bars', e.hp.box, e.sp.box, e.ck.box, el('div', 'xp', e.xp)); e.me = el('div', 'me', e.crest, e.bars); e.buffs = el('div', 'buffs');
      e.bn = el('span', 'ol'); e.bl = el('small', 'ol'); e.bi = el('i'); e.bs = el('s'); e.bt = el('span', 'ol'); e.cut = el('div'); e.pins = el('div', 'pins'); e.bm = el('div', 'marks'); e.boss = el('div', 'boss', el('div', 'nm', e.bn, e.bl), el('div', 'bb', e.bs, e.bi, e.cut, e.bt), e.pins, e.bm);
      e.pl = el('span', 'ol'); e.pt = el('b', 'ol'); e.pi = el('i'); e.pn = ic('div', 'meteor', '#d9b8ff'); e.pn.className = 'now'; e.pd = el('div', 'due'); e.ps = el('small', 'ol'); e.pit = el('div', 'pit', el('div', 'row', e.pl, e.pt), e.pbb = el('div', 'bb', e.pi, e.pd, e.pn), e.ps);
      e.en = el('b'); e.eg = el('span'); e.et = el('span'); e.ei = el('i'); e.event = el('div', 'event', el('div', '', e.en, ' ', e.eg, ' ', e.et), el('div', 'g', e.ei)); e.mid = el('div', 'mid', e.boss, e.pit, e.event);
      e.sayB = el('b', 'ol'); e.sayS = el('span', 'ol'); e.say = el('div', 'say', e.sayB, e.sayS); e.say.setAttribute('role', 'status'); e.say.addEventListener('animationend', v => { if (v.target === e.say) e.say.classList.remove('go'); });
      e.menu = btn('sq', 'เมนู', () => { this.sound('ui_open'); if (this.o.onMenu) this.o.onMenu(); }); e.menu.innerHTML = icon('menu'); e.menu.tabIndex = -1; e.side = el('div', 'side', e.menu); e.cv = el('canvas'); e.mini = btn('mini', 'เปิดแผนที่ใหญ่', () => this.bigMap(true), e.cv); e.mini.tabIndex = -1; e.pc = el('span'); e.pf = el('small'); e.place = el('div', 'place ol', e.pc, e.pf); e.mapbox = el('div', 'mapbox', e.mini, e.place); e.tr = el('div', 'tr', e.side, e.mapbox);
      e.loot = el('div', 'loot'); e.stick = el('div', 'stick', e.knob = el('i')); e.use = btn('use', '', () => { this.sound('ui_tap'); if (this.o.onUse) this.o.onUse(); }); e.use.tabIndex = -1;
      e.sk = Array.from({ length: 6 }, (_, i) => this.slot(i)); e.dodge = this.slot(-1); e.fcv = el('canvas'); e.full = btn('full', 'ปิดแผนที่ใหญ่', () => this.bigMap(false), e.fcv, el('span', 'ol', this.touch ? 'แตะเพื่อปิด' : 'คลิกหรือกด Esc เพื่อปิด')); e.full.hidden = true;
      s.append(e.me, e.buffs, e.loot, e.mid, e.say, e.stick, e.use, ...e.sk.map(q => q.b), e.dodge.b, e.tr, e.full); for (const x of [e.boss, e.pit, e.event, e.stick, e.use, e.ck.box, e.place]) hide(x, true); this.play.hidden = this.marks.hidden = true;
    }
    slot(i) {
      const q = { i, in: el('div', 'in'), cd: el('div', 'cd'), sec: el('div', 'sec ol'), cost: el('div', 'cost'), key: el('div', 'key'), n: el('div', 'n'), hot: el('div', 'hot'), tip: el('div', 'tip') }; q.b = btn('sk' + (i < 0 ? ' dodge' : ''), '', null, q.f = el('div', 'f', q.in, q.cd), q.sec, q.cost, q.key, q.n, q.hot, q.tip); q.b.tabIndex = -1; for (const x of [q.cost, q.key, q.n, q.hot]) hide(x, true); if (i < 0) { q.in.innerHTML = icon('boot', '#e8f8ff'); q.b.setAttribute('aria-label', 'หลบ'); txt(q.tip, 'หลบ'); }
      q.b.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); if (q.b.hasPointerCapture && q.b.hasPointerCapture(e.pointerId)) q.b.releasePointerCapture(e.pointerId); this.hit(q, e.pointerId); }); q.b.addEventListener('contextmenu', e => e.preventDefault()); return q;
    }
    hit(q, id) { q.b.classList.add('down'); q.id = id; if (q.no && !this.set0.calm && q.f.animate) q.f.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 140 }); if (q.i < 0) { if (this.o.onDodge) this.o.onDodge(); } else if (this.o.onSkill) this.o.onSkill(q.i); }
    lift() { for (const q of [...this.e.sk, this.e.dodge]) if (q.id != null) { q.id = null; q.b.classList.remove('down'); if (q.i >= 0 && this.o.onSkillUp) this.o.onSkillUp(q.i); } }
    // คีย์บอร์ดหรือจอยกดสกิล: ให้ปุ่มบนจอยุบตามด้วย  i = 0-5 หรือ 'dodge'
    press(i) { const q = i === 'dodge' ? this.e.dodge : this.e.sk[i]; if (!q) return; q.b.classList.add('down'); clearTimeout(q.tm); q.tm = setTimeout(() => q.b.classList.remove('down'), 110); }

    // ---------- วางของตามขนาดจอ ----------
    resize() {
      const w = this.host.clientWidth || 844, h = this.host.clientHeight || 390, cs = getComputedStyle(this.probe || (this.probe = this.root.appendChild(Object.assign(el('div'), { style: 'position:absolute;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)' })))), safe = this.o.safe || { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
      const L = this.L = K.layout(w, h, { touch: this.touch, size: this.set0.size, safe }), e = this.e, S = L.safe, put = (n, o) => { for (const k in o) n.style[k] = typeof o[k] === 'number' ? o[k] + 'px' : o[k]; }; this.w = w; this.h = h; this.dpr = Math.min(2, root.devicePixelRatio || 1); for (const s of [this.sheet, this.marks]) put(s, { width: L.W, height: L.H, transform: `scale(${L.scale})` });
      put(e.me, { left: 10 + S.l, top: 8 + S.t }); put(e.tr, { right: 10 + S.r, top: 8 + S.t }); const mw = L.tall ? L.W - 20 : Math.min(L.touch ? 340 : 460, L.W - 2 * (268 + Math.max(S.l, S.r))); e.buffs.classList.toggle('nar', !L.touch); this.root.classList.toggle('up', L.tall); this.midTop = L.tall ? 162 + S.t : 8 + S.t; put(e.mid, { left: L.W / 2, top: this.midTop, width: Math.max(200, mw) }); put(e.say, { top: L.tall ? L.H * 0.27 : 84 + S.t }); put(e.loot, L.touch ? { left: 10 + S.l, top: (L.tall ? 236 : 142) + S.t, bottom: 'auto' } : { left: 14 + S.l, bottom: 26 + S.b, top: 'auto' });
      put(e.use, { bottom: (L.tall ? 262 : L.touch ? 20 : 112) + S.b, left: L.W / 2 }); put(e.stick, { left: L.stick ? L.stick.x : 0, top: L.stick ? L.stick.y : 0, width: 104, height: 104 }); e.stick._x = null; L.skills.concat([L.dodge]).forEach((p, i) => { const q = i < 6 ? e.sk[i] : e.dodge; put(q.b, { left: p.x, top: p.y, width: p.r * 2, height: p.r * 2 }); q.sec.style.fontSize = Math.round(p.r * 0.78) + 'px'; });
      const k = this.dpr * L.scale; e.cv.width = Math.round(130 * k); e.cv.height = Math.round(78 * k); this.lootMax = L.touch ? 3 : 5; this.ink.size(w, h, L.scale, this.dpr); this.mapAt = -1; this.bfY = this.rmK = null; if (this.fullOn) this.sizeFull(); if (this.reflow) this.reflow(); if (this.o.onLayout) this.o.onLayout(L);
    }
    sizeFull() { const c = this.e.fcv; c.width = Math.round(this.w * this.dpr); c.height = Math.round(this.h * this.dpr); }
    bigMap(on) { if (on === undefined) on = !this.fullOn; if (on && !(this.st.map && this.st.map.draw)) return; this.fullOn = on; this.e.full.hidden = !on; if (on) { this.sizeFull(); this.mapAt = -1; if (this.st.map) this.st.map.draw(this.e.fcv.getContext('2d'), this.e.fcv.width, this.e.fcv.height, true); } this.sound(on ? 'ui_open' : 'ui_close'); }

    // ---------- ทุกเฟรม ----------
    update(st, dt) {
      const now = performance.now(); if (dt == null) dt = this.last ? (now - this.last) / 1000 : 0.016; this.last = now; dt = clamp(dt, 0, 0.1); this.t += dt; this.st = st = st || {}; if (this.play.hidden) this.play.hidden = this.marks.hidden = false; const e = this.e, slow = this.t - (this.at || -1) > 0.045; if (slow) this.at = this.t;
      this.me(st, dt, slow); this.skills(st, slow); if (slow) { this.buffs(st.buffs || []); this.mid(st); this.room(st); this.lootTick(); this.place(st); } if (st.boss) this.bossBar(st.boss, dt); this.elites(st.elites || [], dt); this.exitTick(st); this.map(st);
      const j = st.stick; hide(e.stick, !(j && this.L.touch)); if (j && this.L.touch) { if (j.x != null) { const X = j.x / this.L.scale, Y = j.y / this.L.scale; if (e.stick._x !== X || e.stick._y !== Y) { e.stick._x = X; e.stick._y = Y; e.stick.style.left = X + 'px'; e.stick.style.top = Y + 'px'; } } pos(e.knob, (j.dx || 0) * 40, (j.dy || 0) * 40); }
      this.ink.draw(dt);
    }
    me(st, dt, slow) {
      const e = this.e, f = frac(st.hp, st.maxHp), H = e.hp; sx(H.i, f); this.lag = this.lag < f ? f : Math.max(f, this.lag - dt * Math.max(0.12, (this.lag - f) * 2.2)); sx(H.s, this.lag); const sh = frac(st.shield || 0, st.maxHp); hide(H.em, !(sh > 0)); if (sh > 0) { const x = Math.min(f, 1 - sh), k = Math.round(x * 200) / 2 + '%'; if (H.em._l !== k) { H.em._l = k; H.em.style.left = k; } sx(H.em, sh); } cls(this.low, 'on', st.maxHp > 0 && f > 0 && f < 0.25);
      const S = e.sp; hide(S.box, !(st.maxSp > 0)); if (st.maxSp > 0) { sx(S.i, frac(st.sp, st.maxSp)); hide(S.u, !st.spHeld); if (st.spHeld) sx(S.u, st.spHeld); } const C = e.ck; hide(C.box, !(st.maxChakra > 0)); if (st.maxChakra > 0) { sx(C.i, frac(st.chakra, st.maxChakra)); hide(C.u, !st.chakraHeld); if (st.chakraHeld) sx(C.u, st.chakraHeld); }
      if (!slow) return; txt(H.t, `${fmt(Math.max(0, st.hp))} / ${fmt(st.maxHp)}${st.shield > 0 && !this.L.tall ? '  +' + fmt(st.shield) : ''}`); if (st.maxSp > 0) txt(S.t, `SP ${Math.floor(st.sp)} / ${Math.round(st.maxSp * (1 - (st.spHeld || 0)))}`); if (st.maxChakra > 0) txt(C.t, `จักระ ${Math.floor(st.chakra)} / ${Math.round(st.maxChakra * (1 - (st.chakraHeld || 0)))}`); txt(e.lv, String(st.level || 1)); hide(e.lv, !st.level); sx(e.xp, clamp(st.xp || 0, 0, 1));
      if (st.sin !== this.sin) { this.sin = st.sin; e.crest.innerHTML = icon(st.sin, '#fff1d2', { or: 'meteor' }); e.crest.append(e.lv); this.root.style.setProperty('--sin', SINC[st.sin] || '#8b72cf'); } const bars = (st.maxSp > 0) + (st.maxChakra > 0); if (this.bfY !== bars) { this.bfY = bars; e.buffs.style.left = 12 + this.L.safe.l + 'px'; e.buffs.style.top = 52 + Math.max(1, bars) * 15 + this.L.safe.t + 'px'; }
    }
    // กะพริบแถบพลังงานเมื่อกดสกิลแล้วไม่พอ  which = 'sp' | 'chakra' | 'hp'
    dry(which) { const b = this.e[{ sp: 'sp', chakra: 'ck', hp: 'hp' }[which] || 'sp'].box; b.classList.remove('dry'); void b.offsetWidth; b.classList.add('dry'); }
    skills(st, slow) {
      const L = st.skills || [], e = this.e, off = !st.skills, keys = this.o.keys || ['1', '2', '3', '4', '5', '6'];
      for (const q of e.sk) hide(q.b, off); hide(e.dodge.b, off); if (off) return;      // ในเมืองไม่มีปุ่มสกิล
      for (let i = 0; i < 6; i++) {
        const q = e.sk[i], s = L[i], id = s ? (s.id || s.name) + '|' + (s.iconKey || '') : s === null ? 'empty' : 'lock';
        if (q.id0 !== id || q.icon0 !== (s && s.icon)) { q.id0 = id; q.icon0 = s && s.icon; q.cd0 = null; const p = s ? pic(s.icon, s.element, s.color) : pic(id === 'lock' ? 'lock' : 'up', '', '#8d7f96'); q.in.replaceChildren(p); q.in.classList.toggle('own', !!(s && s.icon && !K.ICONS[s.icon])); cls(q.b, 'none', !s); q.b.setAttribute('aria-label', s ? s.name : id === 'lock' ? 'ช่องสกิลยังไม่ปลด' : 'ช่องสกิลว่าง'); txt(q.tip, s ? s.name : ''); q.b.style.setProperty('--ec', s ? s.color || EL[s.element] || '#b9a6c8' : ''); cls(q.b, 'auto', s && s.auto); hide(q.key, !s || this.touch || s.auto); txt(q.key, (s && s.key) || keys[i]); if (!s) { txt(q.sec, ''); hide(q.cost, true); hide(q.n, true); hide(q.hot, true); q.cd.style.setProperty('--f', '0%'); } }
        if (!s) continue; const left = s.cd || 0, f = Math.round(frac(left, s.cdMax || left) * 60); if (q.cd0 !== f) { const was = q.cd0; q.cd0 = f; q.cd.style.setProperty('--f', (f / 0.6).toFixed(1) + '%'); if (was > 0 && f === 0 && !this.set0.calm && q.f.animate) q.f.animate([{ transform: 'scale(1.17)', filter: 'brightness(1.8)' }, { transform: 'none', filter: 'none' }], { duration: 220 }); }
        if (!slow) continue; txt(q.sec, K.cdText(left)); const pay = Math.round(s.cost || 0); hide(q.cost, !pay && s.pool !== 'hp'); if (pay || s.pool === 'hp') { txt(q.cost, s.pool === 'hp' ? 'HP' : String(pay)); if (q.pool !== s.pool) { q.pool = s.pool; q.cost.className = 'cost ' + (s.pool || 'sp'); } } q.no = left > 0.15 || s.ok === false; cls(q.b, 'dry', s.ok === false); hide(q.n, !(s.count > 0)); if (s.count > 0) txt(q.n, String(s.count)); hide(q.hot, !s.hot); if (s.hot) txt(q.hot, s.hot); cls(q.b, 'isHot', !!s.hot);
      }
      const d = st.dodge || {}, q = e.dodge, f = Math.round(frac(d.cd || 0, d.cdMax || 1) * 60); if (q.cd0 !== f) { q.cd0 = f; q.cd.style.setProperty('--f', (f / 0.6).toFixed(1) + '%'); } q.no = f > 0; if (slow) { hide(q.n, !(d.count > 0)); if (d.count > 0) txt(q.n, String(d.count)); hide(q.key, this.touch); txt(q.key, d.key || this.o.dodgeKey || 'Space'); }
    }
    buffs(L) {
      const max = this.L.tall ? 6 : 7; let bad = L.filter(b => b.bad), good = L.filter(b => !b.bad); L = good.slice(0, Math.max(2, max - bad.length)).concat(bad.slice(0, 3)); let k = ''; for (const b of L) k += b.name + (b.bad ? '!' : '') + '|';
      if (k !== this.bfK) { this.bfK = k; this.bfs = L.map(b => { const p = el('p', '', pic(b.icon, STATUS[b.name] || (K.ICONS[b.name] ? b.name : b.bad ? 'skull' : 'up'), b.color || '#ffc23d')), t = el('b', 'ol'), n = el('q'), x = el('div', 'bf' + (b.bad ? ' bad' : ''), p, t, b.bad ? null : n); x.title = b.name; if (b.bad) t.dataset.n = b.name; return { x, p, t, n }; }); this.e.buffs.replaceChildren(...this.bfs.map(q => q.x)); }
      L.forEach((b, i) => { const q = this.bfs[i], inf = !isFinite(b.left) || b.left == null; txt(q.t, inf ? '' : String(Math.max(0, Math.ceil(b.left)))); hide(q.n, !(b.n > 1)); if (b.n > 1) txt(q.n, String(b.n)); const f = inf || !b.total ? 0 : Math.round((1 - frac(b.left, b.total)) * 20) / 20; if (q.f !== f) { q.f = f; q.p.style.setProperty('--f', b.bad ? 0 : f); } });
    }
    mid(st) {
      const e = this.e, b = st.boss, p = !b && st.pit, v = !b && st.event; hide(e.boss, !b); hide(e.pit, !p); hide(e.event, !v);
      if (b) { const id = b.name + '|' + (b.phases || []).join(); if (id !== this.bossId) { this.bossId = id; this.cut = K.cuts(b.phases); this.blag = 1; txt(e.bn, b.name); e.cut.replaceChildren(...this.cut.map(c => { const u = el('u'); u.style.left = c * 100 + '%'; return u; })); e.pins.replaceChildren(...this.cut.map(c => { const u = el('u'); u.style.left = c * 100 + '%'; return u; })); hide(e.pins, !this.cut.length); }
        const f = frac(b.hp, b.maxHp), ph = b.phase || K.phaseOf(f, this.cut); txt(e.bl, `Lv ${b.level || '?'}${this.cut.length ? ` · เฟส ${ph}` : ''}${b.enraged ? ' · คลั่ง' : ''}`); txt(e.bt, `${fmt(Math.max(0, b.hp))}  (${f > 0 && f < 0.01 ? '<1' : Math.floor(f * 100)}%)`); [...e.pins.children].forEach((u, i) => cls(u, 'past', ph > i + 1)); const col = ph === 1 ? '#d9483a' : ph === 2 ? '#e0672c' : '#c23a7c'; if (this.bcol !== col) { this.bcol = col; e.bi.style.setProperty('background', col); }
        const m = b.marks || [], mk = m.map(x => x.name || x).join(); if (mk !== this.bmk) { this.bmk = mk; e.bm.replaceChildren(...m.slice(0, 8).map(x => { const q = el('p', '', pic(x.icon, x.name || x, x.color)); q.title = x.name || x; return q; })); } }
      if (p) { txt(e.pl, 'หลุมดาวตก ระดับ ' + p.level); txt(e.pt, K.clock(p.left)); const f = clamp(p.progress || 0, 0, 1), ahead = K.pace(p); sx(e.pi, f); const X = Math.round(f * 500) / 5 + '%'; if (e.pn._l !== X) { e.pn._l = X; e.pn.style.left = X; } const due = Math.round((1 - p.left / (p.total || 900)) * 500) / 5 + '%'; if (e.pd._l !== due) { e.pd._l = due; e.pd.style.left = due; } cls(e.pit, 'late', ahead < 0 || p.left < 60); txt(e.ps, f >= 1 ? 'แถบเต็มแล้ว ผู้เฝ้าหลุมกำลังมา' : `ฆ่าแล้ว ${Math.floor(f * 100)}% · ${ahead >= 0 ? 'เร็วกว่า' : 'ช้ากว่า'}เวลา ${K.clock(Math.abs(ahead))}`); }
      if (v) { txt(e.en, v.name || ''); txt(e.eg, v.goal || ''); const bits = []; if (v.need) bits.push(`${v.n || 0}/${v.need}`); if (v.left > 0) bits.push(Math.ceil(v.left) + ' วิ'); txt(e.et, bits.join(' · ')); sx(e.ei, v.need ? frac(v.n || 0, v.need) : v.total ? frac(v.left, v.total) : 0); }
    }
    bossBar(b, dt) { const f = frac(b.hp, b.maxHp), e = this.e; sx(e.bi, f); this.blag = this.blag < f ? f : Math.max(f, this.blag - dt * Math.max(0.05, (this.blag - f) * 1.8)); sx(e.bs, this.blag); }
    place(st) {
      const m = st.map || {}, e = this.e; hide(e.mapbox, !m.draw && !m.name); hide(e.mini, !m.draw); hide(e.place, !m.name); if (m.name) { txt(e.pc, m.name); txt(e.pf, [m.floor === 'boss' ? 'ห้องบอส' : typeof m.floor === 'number' ? 'ชั้น ' + m.floor : m.floor, m.cleared != null ? `ปราบ ${Math.floor(clamp(m.cleared, 0, 1) * 100)}%` : ''].filter(Boolean).join(' · ')); }
      const T = st.toggles || [], k = T.map(t => t.id).join(); if (k !== this.tgK) { this.tgK = k; this.tgs = T.map(t => { const b = btn('tg', '', () => { this.sound('ui_tap'); if (this.o.onToggle) this.o.onToggle(t.id); }, t.label); b.tabIndex = -1; return b; }); e.side.replaceChildren(e.menu, ...this.tgs); } T.forEach((t, i) => { const v = String(!!t.on); if (this.tgs[i]._p !== v) { this.tgs[i]._p = v; this.tgs[i].setAttribute('aria-pressed', v); } });
      const u = st.use; hide(e.use, !u); if (u) { const s = (u.key || 'F') + u.label; if (e.use._u !== s) { e.use._u = s; e.use.replaceChildren(...(this.touch ? [] : [el('kbd', '', u.key || 'F')]), u.label); } cls(e.use, 'locked', u.locked); }
    }
    map(st) { const m = st.map; if (!m || !m.draw || this.t - (this.mapAt == null ? -1 : this.mapAt) < 0.12) return; this.mapAt = this.t; const c = this.fullOn ? this.e.fcv : this.e.cv, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); m.draw(g, c.width, c.height, !!this.fullOn); }
    elites(L, dt) {
      const k = this.L.scale, P = []; for (const q of L) { if (q.x < -60 || q.y < -20 || q.x > this.w + 60 || q.y > this.h + 40) continue; const mods = q.mods && q.mods.length; P.push({ q, x: q.x / k, y: q.y / k, w: 168, h: mods ? 46 : 30 }); } P.sort((a, b) => (b.q.kind === 'miniboss') - (a.q.kind === 'miniboss')); P.length = Math.min(P.length, this.L.touch ? 3 : 6); K.stack(P, this.L.W, this.L.H, 0);
      while (this.els.length < P.length) { const n = el('div', 'en ol'), m = el('div', 'em ol'), i = el('i'), x = el('div', 'el', n, m, el('div', 'bb', i)); this.marks.append(x); this.els.push({ x, n, m, i }); } this.els.forEach((v, i) => { const p = P[i]; hide(v.x, !p); if (!p) return; const q = p.q; pos(v.x, p.x - 84, p.y - p.h); txt(v.n, q.name); const m = (q.mods || []).map(a => a.name || a).join(' · '); txt(v.m, m); hide(v.m, !m); sx(v.i, frac(q.hp, q.maxHp)); const c = q.color || KIND[q.kind] || KIND.elite; if (v.c !== c) { v.c = c; v.x.style.setProperty('--c', c); } });
    }
    exitTick(st) {
      const m = st.map, L = this.L, E = (m && m.exits && m.at && !st.boss && m.exits) || []; let n = 0; for (let i = 0; i < E.length && n < 2; i++) { const s = (m.scale || 1) / L.scale, a = m.hero ? { x: m.hero.x / L.scale, y: m.hero.y / L.scale } : { x: L.W / 2, y: L.H / 2 + 30 }, r = K.exitArrow(m.at, E[i], s, a, L.W, L.H); if (!r) continue; const q = this.kp; if (q && r.x < q.r + 48 && r.y > q.t - 30 && r.y < q.b + 26) { if (this.e.say.classList.contains('go')) continue; const dx = q.r + 48 - r.x, dy = q.b + 26 - r.y; if (dy < dx) r.y += dy; else r.x += dx; } let v = this.exits[n]; if (!v) { v = this.exits[n] = { p: ic('p', 'arrow', '#ffc23d'), t: el('span', 'ol') }; v.x = el('div', 'exit', v.p, v.t); this.marks.append(v.x); } n++; hide(v.x, false); pos(v.x, r.x, r.y); const d = Math.round(r.a * 180 / Math.PI); if (v.d !== d) { v.d = d; v.p.style.transform = `rotate(${d}deg)`; } cls(v.x, 'above', r.a > 0.5 && r.a < 2.64); txt(v.t, E[i].name || 'ทางออก'); } for (let i = n; i < this.exits.length; i++) hide(this.exits[i].x, true);
    }
    // ป้ายของระบบอื่นที่มุมซ้ายบนบนมือถือ (o.keep) เช่นป้ายติดตามภารกิจ: ของที่เก็บได้ย้ายไปที่ว่าง ลูกศรทางออกไม่มุดอยู่ข้างใต้
    // วัดที่ว่างไม่เกิน 0.7 วิครั้ง (หรือเมื่อจอเปลี่ยน) เพราะการวัดบังคับให้เบราว์เซอร์จัดหน้าใหม่ทั้งหน้า เครื่องช้าเสียเฟรมละหลายมิลลิวินาที
    room(st) {
      const L = this.L, S = L.safe; if (this.rmK == null || !(this.t - this.kpAt < 0.7)) { this.kpAt = this.t; this.kp = L.touch && this.o.keep ? this.o.keep() : null; } const q = this.kp, one = q && !L.tall && q.b < 170, low = q && !one && (L.tall || !!st.skills), side = q && !one && !L.tall, k = [q && Math.round(q.r), one && Math.round(q.b), low, side].join(); if (!L.touch || k === this.rmK) return; this.rmK = k;
      const s = this.e.loot.style; s.left = (side ? (low ? 152 : q.r + 6) : 10) + S.l + 'px'; s.top = low ? 'auto' : (one ? q.b + 8 : (L.tall ? 236 : 142) + S.t) + 'px'; s.bottom = low ? (L.tall ? 188 : 12) + S.b + 'px' : 'auto'; cls(this.e.loot, 'nar', side);
    }
    lootTick() {
      const L = this.lootL; for (let i = L.length - 1; i >= 0; i--) if (this.t > L[i].until) L.splice(i, 1);
      for (const [q, x] of this.lootEl) if (!L.includes(q)) { x.x.remove(); this.lootEl.delete(q); }
      for (const q of L) { let v = this.lootEl.get(q); if (!v) { const it = q.it, top = q.r >= 3, t = el('b'), c = it.gold ? '#ffd34e' : it.color || RAR[q.r] || RAR[0]; v = { t, x: el('div', 'lt' + (top ? ' top' : ''), el('p', '', pic(it.icon, it.gold ? 'coin' : 'bag', c)), top ? el('span', '', el('small', '', it.kind || RARN[q.r]), it.name) : el('span', '', it.gold ? 'ทอง' : it.name), t, it.better ? Object.assign(ic('i', 'up', '#8fdc7a'), { className: 'up', title: 'ดีกว่าที่ใส่อยู่' }) : null) }; v.x.style.setProperty('--rc', c); this.lootEl.set(q, v); this.e.loot.append(v.x); } txt(v.t, q.it.gold ? '+' + fmt(q.n) : q.n > 1 ? '×' + q.n : ''); }
    }

    // ---------- เกมเรียก ----------
    number(x, y, v, o) { o = o || {}; this.ink.q.add(x, y, v, { crit: o.crit, key: o.key, kind: o.kind, color: o.color || (o.kind ? '' : o.crit && !o.element ? '#ffd34e' : EL[o.element] || '') }); }
    loot(it) { if (it) { K.addLoot(this.lootL, it, this.t, this.lootMax); this.lootTick(); } }
    // ป้ายกลางจอกว้างได้ถึงปุ่มข้างแผนที่เท่านั้น ข้อความยาวขึ้นบรรทัดใหม่แทนที่จะมุดใต้ปุ่ม
    say(t, sub) { const e = this.e, W = this.L.W, y0 = e.say.offsetTop, near = [...e.tr.querySelectorAll('button')].filter(b => b.offsetParent).map(b => { let x = 0, y = 0; for (let n = b; n && n !== this.sheet; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return { x, y, b: y + b.offsetHeight }; }).filter(q => q.b > y0 && q.y < y0 + 78), k = !this.L.tall && this.kp, x = Math.min(W - 12, k && k.b > y0 && k.t < y0 + 78 ? W - k.r - 6 : W, ...near.map(q => q.x - 6)); e.say.style.maxWidth = Math.round(Math.max(200, Math.min(560, 2 * x - W))) + 'px'; txt(e.sayB, t); txt(e.sayS, sub || ''); e.sayB.style.fontSize = ''; for (const px of [23, 20, 18]) if (e.sayB.offsetHeight > 44) e.sayB.style.fontSize = px + 'px'; e.say.style.animationDuration = Math.max(2.6, 1.2 + (t + (sub || '')).length * 0.05).toFixed(1) + 's'; e.say.classList.remove('go'); void e.say.offsetWidth; e.say.classList.add('go'); }
    clear() { this.ink.q.clear(); this.ink.draw(0); this.lootL.length = 0; this.lootTick(); this.e.say.classList.remove('go'); this.lag = this.blag = 1; this.bossId = null; if (this.fullOn) this.bigMap(false); this.play.hidden = this.marks.hidden = true; cls(this.low, 'on', false); }
    // ตั้งค่า: เปลี่ยนแล้วมีผลทันที จำไว้ในเครื่อง และแจ้งเกมทาง onSettings
    get settings() { return Object.assign({}, this.set0); }
    apply(s, first) { const was = this.set0; s = this.set0 = K.clean(Object.assign({}, was, s)); this.root.classList.toggle('calm', s.calm); this.ink.calm = s.calm; const A = root.AldriaAudio; if (A && A.volume) { A.volume({ music: s.music, sfx: s.sfx }); A.mute(s.mute); } if (!first) { if (!this.o.settings) store(s); if (was.size !== s.size) this.resize(); } if (this.o.onSettings) this.o.onSettings(Object.assign({}, s)); return this.settings; }
    destroy() { this.hide && this.hide(); this.off.forEach(f => f()); if (this.ro) this.ro.disconnect(); this.root.remove(); }
  }
  Object.assign(K, { Hud, el, btn, ic, pic, EL, RAR, RARN, SINC });
  root.AldriaHud = { mount: (host, o) => new Hud(host, o), kit: K };
})(window);
