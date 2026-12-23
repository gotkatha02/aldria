/* หน้าไอเท็มของเกม: ตัวละคร กระเป๋า เทียบของ โรงตีเหล็ก ร้านเลือกประเภท แลกตรา   โหลดหลัง items.js icons.js game/heroes game/gear
 *   const ui = AldriaItemsUI.mount(element, { sys, S, build, onChange });
 *   ui.refresh({ S, build })   หลังเกมแก้ S เอง     ui.show('bag' | 'forge' | 'shop', id)     ui.destroy()
 * ตัวเลือกอื่นอยู่ใน README   กติกาทั้งหมดอยู่ใน items.js ไฟล์นี้มีแค่หน้าจอ
 */
(function (root) {
  'use strict';
  const CSS = `
.ai{--ink:#2b1d24;--paper:#fff7e6;--card:#fffdf6;--sun:#ffd24a;--red:#c23a36;--mute:#6a5760;--ok:#26703f;--line:3px solid var(--ink);container:ai/size;position:relative;width:100%;height:100%;min-height:0;background:var(--paper);color:var(--ink);font:16px/1.4 "Noto Sans Thai","Sarabun","Leelawadee UI",Thonburi,sans-serif;overflow:hidden;-webkit-tap-highlight-color:transparent;text-align:left;-webkit-user-select:none;user-select:none}
.ai *{box-sizing:border-box;min-width:0}.ai p,.ai h3,.ai ul{margin:0;padding:0}.ai ul{list-style:none}.ai button,.ai select{font:inherit;font-weight:600;color:var(--ink);background:var(--card);border:var(--line);border-radius:99px;padding:5px 14px;min-height:44px;cursor:pointer;touch-action:manipulation;transform:none}
.ai button:hover:not([disabled]){background:#fff3cf;transform:none}.ai button[aria-pressed=true],.ai button[aria-selected=true],.ai button[aria-pressed=true]:hover{background:var(--sun)}.ai button.go,.ai button.go:hover:not([disabled]){background:var(--red);color:#fff}.ai button:focus-visible,.ai select:focus-visible,.ai canvas:focus-visible{outline:3px solid #2f7fd0;outline-offset:2px}.ai button:disabled{opacity:.5;cursor:default}
.ai select{border-radius:14px;padding:5px 8px;max-width:100%;width:100%}.ai canvas{display:block}.ai .dim{color:var(--mute)}.ai .up{color:var(--ok)}.ai .down{color:var(--red)}.ai small{font-size:14px}
.ai-in{display:grid;height:100%;grid-template:auto auto minmax(0,1fr)/minmax(0,1fr)}
.ai-top{display:flex;gap:6px;align-items:center;padding:7px 10px;border-bottom:var(--line)}.ai-tabs{display:flex;gap:6px;flex:1}.ai .ai-tabs button{padding:5px 13px;white-space:nowrap}.ai .ai-top .x{padding:0;width:44px;flex:none}
.ai-purse{display:flex;gap:4px 12px;padding:4px 12px;border-bottom:var(--line);background:#f6e7c6;font-weight:700;font-variant-numeric:tabular-nums;justify-content:space-between}.ai-purse span{display:flex;align-items:center;gap:3px;white-space:nowrap}.ai-purse canvas{width:24px;height:24px}
.ai-page{display:grid;min-height:0;position:relative;grid-template:minmax(0,1fr)/minmax(0,1fr)}.ai-page.bag{grid-template:minmax(236px,41%) minmax(0,1fr)/minmax(0,1fr)}
.ai-doll{position:relative;border-bottom:var(--line);background:#d8cfba;overflow:hidden;min-height:0}.ai-doll>canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:pan-y}
.ai-side{position:absolute;top:0;bottom:44px;display:flex;flex-direction:column;justify-content:center;gap:6px;left:10px}.ai-side.r{left:auto;right:10px}
.ai .ai-tile{position:relative;padding:0;border:0;border-radius:15px;background:none;min-height:0;width:100%;aspect-ratio:1;display:block}.ai .ai-tile:hover:not([disabled]){background:none;filter:brightness(1.06)}.ai .ai-tile canvas{width:100%;height:100%}.ai .ai-tile[aria-pressed=true]{background:none;box-shadow:0 0 0 3px var(--paper),0 0 0 6px var(--red)}
.ai .ai-side .ai-tile{width:clamp(50px,17cqmin,68px)}.ai-none{display:grid;place-items:center;width:100%;height:100%;border:3px dashed #7a6a5e;border-radius:15px;color:#5a4a44;font-size:14px;line-height:1.15;text-align:center;background:rgba(255,247,230,.4)}
.ai-arr{position:absolute;right:0;top:0;width:36%;height:36%;pointer-events:none}.ai-new{position:absolute;left:-3px;top:-3px;width:14px;height:14px;border-radius:50%;background:var(--red);border:2.5px solid var(--ink)}
.ai-stat{position:absolute;left:0;right:0;bottom:0;height:44px;display:flex;gap:4px 14px;align-items:center;justify-content:center;background:rgba(255,247,230,.92);border-top:var(--line);font-weight:700;white-space:nowrap;padding:0 8px}.ai-stat b{font-size:19px;font-variant-numeric:tabular-nums}.ai .ai-stat button{min-height:44px;border:0;background:none;padding:0 8px;text-decoration:underline;text-underline-offset:3px}
.ai .ai-ward{position:absolute;left:50%;top:6px;transform:translateX(-50%)}.ai .ai-ward:hover:not([disabled]){transform:translateX(-50%)}.ai .ai-ward[hidden]{display:none}
.ai-list{display:flex;flex-direction:column;min-height:0}.ai-bar{display:flex;gap:6px;padding:7px 10px;align-items:center}.ai .ai-bar select{flex:1;width:0}.ai .ai-bar button{white-space:nowrap;padding:5px 11px}
.ai-scroll{overflow-y:auto;overflow-x:hidden;min-height:0;flex:1;padding:4px 12px 16px;overscroll-behavior:contain}.ai-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:9px}.ai-empty{padding:26px 12px;text-align:center;color:var(--mute)}
.ai-sheet{position:absolute;z-index:4;left:0;right:0;bottom:0;max-height:88%;background:var(--card);border-top:var(--line);border-radius:22px 22px 0 0;display:flex;flex-direction:column;box-shadow:0 -6px 0 rgba(43,29,36,.16)}.ai-sheet[hidden],.ai-shade[hidden]{display:none}.ai-shade{position:absolute;inset:0;z-index:3;background:rgba(43,29,36,.42)}
.ai-body{overflow-y:auto;padding:12px 14px;min-height:0;flex:1;overscroll-behavior:contain}.ai-acts{display:flex;gap:7px;padding:9px 12px;border-top:var(--line);background:var(--paper)}.ai .ai-acts button{flex:1 1 auto;padding:5px 8px}.ai .ai-acts .go{flex:1.7 1 auto}
.ai-head{display:grid;grid-template-columns:64px minmax(0,1fr) 44px;gap:11px;align-items:center}.ai-head.bare{grid-template-columns:minmax(0,1fr) 44px}.ai-head canvas{width:64px;height:64px}.ai-head h3{font-size:18px;line-height:1.25;color:var(--c)}.ai .ai-head .x{padding:0;width:44px;align-self:start}
.ai-ver{display:flex;flex-wrap:wrap;gap:2px 16px;margin:10px 0 0;padding:8px 12px;border:var(--line);border-radius:14px;background:var(--paper);font-weight:700;align-items:center}.ai-ver .big{font-size:19px}.ai-ver p{width:100%;font-weight:500;font-size:15px}
.ai-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px;margin-top:10px}.ai-pair.one{grid-template-columns:minmax(0,1fr)}.ai-pair h4{margin:0 0 3px;font-size:15px;border-bottom:2px solid var(--ink);padding-bottom:3px;line-height:1.3}.ai-pair h4 span{color:var(--c)}.ai-pair li{padding:2px 0;line-height:1.35;font-size:15px;overflow-wrap:anywhere}.ai-pair li.g{font-weight:700;color:#8a5200}.ai-pair li.a{border-top:1px dashed #c9b9a4}.ai-pair li small{color:var(--mute);white-space:nowrap}
.ai-pow{margin-top:8px;padding:8px 12px;border:2px solid var(--ink);border-radius:12px;background:#ffefc9;font-size:15px}.ai-pow.set{background:#dcf7e4}.ai-pow b{display:block;font-size:16px}
.ai h3.h{font-size:17px;margin:0 0 6px}.ai-row{display:flex;flex-wrap:wrap;gap:6px}.ai .ai-row button{padding:4px 13px}.ai-note{color:var(--mute);font-size:15px}.ai-ops{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;scrollbar-width:none;flex:none}.ai-ops::-webkit-scrollbar{display:none}.ai .ai-ops button{flex:none;padding:4px 13px}
.ai-forge{display:flex;flex-direction:column;min-height:0}.ai-strip{display:flex;gap:8px;overflow-x:auto;padding:9px 14px 7px;flex:none;border-bottom:var(--line);background:#efe3c8;scrollbar-width:none}.ai-strip::-webkit-scrollbar{display:none}.ai .ai-strip .ai-tile{width:58px;flex:none}.ai-strip i{flex:none;width:3px;background:var(--ink);border-radius:3px;margin:6px 0}
.ai-op{flex:1;overflow-y:auto;padding:4px 14px 14px;min-height:0;overscroll-behavior:contain}.ai-op>*+*{margin-top:9px}.ai-foot{display:flex;gap:10px;align-items:center;padding:8px 12px;border-top:var(--line);background:var(--card);flex:none}.ai-foot .cost{flex:1;display:flex;flex-wrap:wrap;gap:2px 10px;font-weight:700;font-variant-numeric:tabular-nums}.ai-cost{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}.ai-cost canvas{width:26px;height:26px}.ai-cost.lack{color:var(--red)}.ai-foot .cost p{width:100%;font-size:14px;font-weight:600;line-height:1.25}.ai .ai-foot button{flex:none;padding:5px 18px;max-width:58%}
.ai .ai-opt{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;text-align:left;border-radius:14px;padding:6px 12px;margin-top:6px;font-weight:600;line-height:1.3}.ai-opt small{color:var(--mute);font-weight:500;display:block}.ai-opt canvas{width:40px;height:40px}.ai-opt em{font-style:normal;color:var(--mute);font-size:15px;white-space:nowrap}
.ai-was{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:center}.ai-was canvas{width:64px;height:64px}.ai-op .ai-was{margin-bottom:12px}.ai-was h3{color:var(--c);font-size:17px}.ai-op li b{color:var(--ok)}
.ai-three{display:flex;gap:9px;align-items:center;justify-content:center;padding:4px 0}.ai-three>div,.ai .ai-three .ai-tile{width:62px;flex:none}.ai-three>div{aspect-ratio:1}.ai-three>b{font-size:22px}
.ai-kv{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 12px}.ai-kv span:nth-child(even){text-align:right;font-weight:700;font-variant-numeric:tabular-nums}.ai label{display:block;font-size:15px;color:var(--mute);font-weight:600}.ai label select{display:block;margin-top:3px;max-width:440px}.ai-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ai-codex{columns:2;column-gap:14px;font-size:15px}.ai-codex li{break-inside:avoid}
.ai-toast{position:absolute;left:50%;bottom:74px;transform:translateX(-50%);width:max-content;max-width:calc(100% - 24px);background:var(--ink);color:#fff7e6;border-radius:16px;padding:9px 16px;font-size:15px;opacity:0;pointer-events:none;transition:opacity .16s;z-index:9;text-align:center}.ai-toast.on{opacity:1}.ai-over{position:absolute;inset:0;z-index:8;background:var(--paper)}
.ai-mid{display:contents}
@container ai (min-width:640px){.ai-in{grid-template:auto minmax(0,1fr)/minmax(0,1fr) auto}.ai-top{border-bottom:var(--line)}.ai-purse{align-items:center;padding:0 14px 0 6px;background:none}.ai-x .ai-purse{padding-right:66px}.ai .ai-top .x{position:absolute;right:10px;top:7px}.ai-page{grid-column:1/3}
 .ai-page.bag{grid-template:minmax(0,1fr)/minmax(280px,40%) minmax(0,1fr)}.ai-doll{border-bottom:0;border-right:var(--line)}.ai-sheet{left:max(280px,40%);top:0;max-height:none;border-top:0;border-left:var(--line);border-radius:0;box-shadow:none}.ai-shade{display:none}
 .ai-page.forge .ai-sheet,.ai-page.shop .ai-sheet{left:auto;width:min(420px,60%)}.ai .ai-side .ai-tile{width:clamp(50px,19cqh,84px)}
 .ai-forge{display:grid;grid-template:auto minmax(0,1fr) auto/minmax(200px,34%) minmax(0,1fr)}.ai-strip{grid-row:1/4;flex-wrap:wrap;align-content:flex-start;overflow-y:auto;border-bottom:0;border-right:var(--line);padding:12px}.ai-strip i{width:100%;height:3px;margin:0}.ai-op{padding:6px 18px 14px}}
@container ai (min-width:640px) and (max-height:460px){.ai-top{padding:3px 10px}.ai .ai-top .x{top:3px}.ai-bar{padding:4px 10px}.ai-foot,.ai-acts{padding:4px 12px}.ai-body{padding:8px 14px}.ai-ops{padding:5px 12px}.ai-toast{bottom:62px}}
@container ai (min-width:1040px){.ai-page.bag{grid-template-columns:minmax(300px,30%) minmax(0,1fr) 400px}.ai-page.bag .ai-sheet{position:static;display:flex;grid-column:3}.ai-page.bag .ai-sheet .ai-head .x{visibility:hidden}.ai-grid{grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:11px}.ai-strip .ai-tile{width:64px}.ai-pair li{font-size:16px}}
@container ai (max-width:370px){.ai-purse{padding:4px 8px;font-size:14px}.ai-purse canvas{width:19px;height:19px}.ai-top{padding:7px 7px;gap:4px}.ai .ai-tabs{gap:4px}.ai .ai-tabs button{padding:5px 9px;font-size:15px}.ai-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}.ai .ai-bar button{padding:5px 8px}.ai .ai-bar select{appearance:none;padding:5px 4px;text-align:center;text-align-last:center}.ai-body,.ai-op{padding-left:10px;padding-right:10px}}
@media(prefers-reduced-motion:reduce){.ai-toast{transition:none}}`;

  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k of kids) if (k !== null && k !== undefined && k !== false) e.append(k); return e; };
  const num = x => { x = Math.round(x); const a = Math.abs(x); return a >= 1e7 ? (x / 1e6).toFixed(0) + 'M' : a >= 999500 ? (x / 1e6).toFixed(1) + 'M' : a >= 1e5 ? (x / 1e3).toFixed(0) + 'k' : x.toLocaleString('en-US'); };
  const pct = x => (x === Infinity ? 'ใหม่' : (x > 0 ? '+' : '') + (x * 100).toFixed(Math.abs(x) < 0.1 ? 1 : 0) + '%');
  const tone = x => (x > 0.0005 ? 'up' : x < -0.0005 ? 'down' : 'dim');
  const ARROW = { up: ['#4fc46f', 'M12 2.5L21.5 13H16v8.5H8V13H2.5z'], down: ['#e0695f', 'M12 21.5L2.5 11H8V2.5h8V11h5.5z'] };
  const arrowSvg = k => `<svg class="ai-arr" viewBox="0 0 24 24" aria-hidden="true"><path d="${ARROW[k][1]}" fill="${ARROW[k][0]}" stroke="#2b1d24" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
  const PAGES = { bag: 'กระเป๋า', forge: 'ตีเหล็ก', shop: 'ร้านค้า' }, ALIAS = { smith: 'forge', items: 'bag', craft: 'forge' };
  const OPS = [['up', 'ตีบวก'], ['re', 'เปลี่ยนค่า'], ['im', 'สลักพลัง'], ['fu', 'หลอม 3 ชิ้น'], ['sa', 'ย่อย']];

  function mount(host, o) {
    const { sys } = o, { C, D, SLOT } = sys, I = root.AldriaItemIcons, H = root.AldriaHeroes, Gear = root.AldriaGear, DPR = Math.min(2, root.devicePixelRatio || 1);
    const SHORT = { [SLOT.b]: 'กางเกง', [SLOT.s]: 'โล่', [SLOT.a]: 'เครื่องประดับ' }, sn = s => SHORT[s] || s, text = r => I.RARITY[r].text;
    let S = o.S, build = o.build, dead = false; const totals = () => (o.totals || (q => q))(sys.stats(S, build));      // o.totals: ค่ารวมที่เกมเพิ่มให้นอกจากของที่ใส่ เช่นดาวบาป
    if (!document.getElementById('ai-css')) { const c = el('style'); c.id = 'ai-css'; c.textContent = CSS; document.head.append(c); }
    const st = { page: PAGES[ALIAS[o.page] || o.page] ? ALIAS[o.page] || o.page : 'bag', open: null, sure: 0, slot: '', sort: 'new', limit: 120, op: 'up', forge: null, aff: 0, pow: '', fuse: [], below: 2, shop: 'type', shopSlot: SLOT.w, type: {}, sin: null, setSlot: SLOT.w, more: false };
    const newFrom = S.seen === undefined ? Infinity : S.seen; S.seen = S.nextId - 1;           // ของที่ได้หลังเปิดกระเป๋าครั้งก่อนมีจุดแดง

    // ---------------- โครงหน้า
    const box = el('div', 'ai'), inn = el('div', 'ai-in'), top = el('div', 'ai-top'), tabs = el('div', 'ai-tabs'), purse = el('div', 'ai-purse'), page = el('div', 'ai-page'), shade = el('div', 'ai-shade'), sheet = el('div', 'ai-sheet'), toast = el('div', 'ai-toast');
    tabs.setAttribute('role', 'tablist'); toast.setAttribute('role', 'status'); sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'รายละเอียดไอเท็ม'); sheet.hidden = shade.hidden = true;
    const btn = (t, f, cls, on) => { const b = el('button', cls, t); b.type = 'button'; if (on !== undefined) b.setAttribute('aria-pressed', Boolean(on)); b.onclick = f; return b; };
    const opts = (list, sel, f, name) => { const s = el('select'); for (const q of list) { const add = (to, [v, t]) => { const x = el('option', '', t); x.value = v; x.selected = String(v) === String(sel); to.append(x); }; if (q.group) { const g = el('optgroup'); g.label = q.group; q.list.forEach(z => add(g, z)); s.append(g); } else add(s, q); } s.onchange = () => f(s.value); if (name) s.setAttribute('aria-label', name); return s; };
    const field = (t, s) => el('label', '', t, s);
    const own = o.tabs !== undefined ? o.tabs : !o.page, home = st.page;                       // เกมมีแท็บของตัวเอง (ส่ง page มา) ก็ไม่โชว์แท็บซ้ำ
    top.append(tabs); if (o.onClose) { const x = btn('✕', () => o.onClose(), 'x'); x.setAttribute('aria-label', 'ปิด'); top.append(x); inn.classList.add('ai-x'); }
    inn.append(top, purse, page); box.append(inn, toast); host.textContent = ''; host.append(box);
    // element ที่ไม่มีความสูงเอง ใช้พื้นที่ที่เหลือของจอ
    const fit = () => { box.style.height = ''; box.style.display = 'none'; const free = host.clientHeight; box.style.display = ''; if (free < 260) box.style.height = Math.max(Math.min(420, root.innerHeight - 8), root.innerHeight - Math.max(0, box.getBoundingClientRect().top) - 14) + 'px'; };
    fit(); root.addEventListener('resize', fit);
    let tt = 0; const say = m => { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2400); };
    const sound = n => { if (o.onSound) o.onSound(n); };

    // ---------------- เทียบของ: จำผลไว้จนกว่าของที่ใส่หรือบิ้วจะเปลี่ยน
    let ctx = ''; const memo = new Map(), sign = it => it.id + '|' + it.plus + '|' + it.rar + '|' + (it.pow || '') + '|' + JSON.stringify(it.aff);
    const known = it => memo.get(sign(it)), cmp = it => { const k = sign(it); if (!memo.has(k)) { let c; try { c = sys.compare(S, it, build); } catch (e) { console.warn(e); c = { ok: false, msg: 'เทียบไม่ได้', arrow: null }; } memo.set(k, c); } return memo.get(k); };
    const fresh = () => { const k = JSON.stringify([S.equip, S.player, build]); if (k !== ctx) { ctx = k; memo.clear(); } };

    // ---------------- ช่องไอเท็ม: ใช้ปุ่มเดิมซ้ำ วาดเฉพาะที่เห็น
    const paintJobs = new Map(), eye = new IntersectionObserver(L => { for (const e of L) if (e.isIntersecting) { eye.unobserve(e.target); const it = paintJobs.get(e.target); paintJobs.delete(e.target); if (it) I.paint(e.target, it); } }, { root: null, rootMargin: '120px' });
    // canvas ที่วาดแล้วใช้ซ้ำ หน้าจอจึงไม่กะพริบตอนวาดใหม่
    let gen = 0; const pics = new Map();
    const pic = (it, n) => { const k = n + '|' + it.lock + '|' + it.name + '|' + it.type + '|' + sign(it); let L = pics.get(k); if (!L) { if (pics.size > 500) pics.clear(); pics.set(k, L = []); } let c = L.find(q => q._gen !== gen && !q.isConnected); if (!c) { c = el('canvas'); c.width = c.height = Math.round(n * DPR); c.setAttribute('aria-hidden', 'true'); L.push(c); paintJobs.set(c, it); eye.observe(c); } c._gen = gen; return c; };
    const small = (k, n) => { const s = I.small(k, n * DPR), c = el('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); c.setAttribute('aria-hidden', 'true'); return c; };
    const nameOf = it => it.name + (it.plus ? ' +' + it.plus : ''), says = it => `${nameOf(it)} ${C.RARITY[it.rar]} ${it.type && it.slot === SLOT.w ? it.type : sn(it.slot)} เลเวล ${it.lv}${it.lock ? ' ล็อกอยู่' : ''}`;
    function tile(it, n, click, on) { const b = btn('', click, 'ai-tile', on); b.append(pic(it, n)); b.setAttribute('aria-label', says(it)); b.title = nameOf(it); return b; }
    const kept = new Map();
    function bagTile(it) {
      const k = [it.plus, it.rar, it.lock, it.pow, it.aff.filter(a => a.g).length].join(); let b = kept.get(it.id);
      if (!b || b._k !== k) { b = tile(it, 72, () => openItem(it.id)); b._k = k; kept.set(it.id, b); if (it.id > newFrom) b.append(el('i', 'ai-new')); }
      b.setAttribute('aria-pressed', st.open === it.id); return b;
    }
    const mark = (b, c) => { if (b._a === c) return; b._a = c; const a = b.querySelector('.ai-arr'); if (a) a.remove(); if (c && ARROW[c.arrow]) { b.insertAdjacentHTML('beforeend', arrowSvg(c.arrow)); } };

    // ---------------- อัศวินใส่ของจริง
    const view = { dir: 1.12 }; let hero = null, cv = null;
    if (H) { const h = o.hero || {}, sin = (h.look && h.look.sin) || h.sin || (build && build.sin) || 'โทสะ'; hero = new H.Hero({ sin, weapon: S.player.weapon }); hero.trail = false; if (h.look) hero.set({ hair: h.look.hair, hairColor: h.look.hairColor, color: h.look.color, sex: h.look.sex }); }
    let wore = '';
    function dress() { if (!hero || !Gear) return; const w = Gear.from(S), k = JSON.stringify([w, S.player.weapon]); if (k === wore) return; if (wore) { hero.combat = 0; hero.play('ready'); clearTimeout(view.rest); view.rest = setTimeout(() => { if (!dead) { hero.play('idle'); view.dirty = 8; } }, 1800); } wore = k; hero.set({ weapon: S.player.weapon }); Gear.wear(hero, w); view.dirty = 8; }
    let last = 0, raf = 0, drag = null, slow = 0, hush = 0; box.addEventListener('scroll', () => { hush = performance.now() + 160; }, { capture: true, passive: true }); const still = root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches;
    function frame(now) {
      if (dead) return; if (!box.isConnected) { destroy(); return; } raf = requestAnimationFrame(frame);
      if (!hero || !cv || st.page !== 'bag' || document.hidden || now - last < 30 + slow || now < hush) return;         // 30 เฟรมพอ และหยุดระหว่างเลื่อนกระเป๋า
      const wide = box.clientWidth >= 640; if (!sheet.hidden && !wide) return;
      const w = Math.round(cv.clientWidth * DPR), h = Math.round(cv.clientHeight * DPR); if (w < 2 || h < 2) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; view.dirty = 2; }
      const dt = Math.min(0.06, (now - last) / 1000 || 0.03); last = now; if ((still || slow > 180) && !view.dirty && !drag) return;         // เครื่องที่วาดไม่ทันจริงๆ วาดเฉพาะตอนมีอะไรเปลี่ยน
      if (view.dirty) view.dirty--;
      const t0 = performance.now(), g = cv.getContext('2d'), s = Math.min((h - 44 * DPR) / 176, w / 210), x = w / 2, y = h - 44 * DPR - 20 * s; hero.face(view.dir); hero.update(dt);
      g.fillStyle = '#d8cfba'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,247,230,.34)'; g.beginPath(); g.ellipse(x, y, 62 * s, 25 * s, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(43,29,36,.24)'; g.beginPath(); g.ellipse(x, y, 25 * s, 11 * s, 0, 0, 7); g.fill(); hero.draw(g, x, y, s);
      slow = Math.min(400, slow * 0.6 + (performance.now() - t0) * 0.9);
      const tight = y - 152 * s < 52 * DPR, b = tight !== view.tight && cv.parentNode && cv.parentNode.querySelector('.ai-ward'); view.tight = tight; if (b) b.hidden = tight;         // กรอบเตี้ย (มือถือ): ปุ่มแต่งตัวบังหน้ากับหมวก จึงซ่อน เข้าทางแท็บตู้เสื้อผ้าแทน
    }

    // ---------------- หน้าจอ
    function drawTop() {
      tabs.textContent = ''; if (own) for (const k in PAGES) { const b = btn(PAGES[k] + (k === 'bag' && box.clientWidth > 360 ? ' ' + S.bag.length : ''), () => show(k)); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', st.page === k); tabs.append(b); } else if (st.page !== home) tabs.append(btn('‹ ' + PAGES[home], () => show(home)));
      top.style.display = tabs.childNodes.length || o.onClose ? '' : 'none';
      purse.textContent = ''; for (const [k, v, n] of [['gold', S.gold, 'ทอง']].concat(Object.keys(C.MATS).map(m => [m, S.mats[m], C.MATS[m]]))) { const s = el('span', '', small(k, 24), num(v)); s.title = n + ' ' + v.toLocaleString('en-US'); s.setAttribute('aria-label', s.title); purse.append(s); }
    }
    function draw() {
      if (dead) return; gen++; fresh(); const act = document.activeElement, inside = act && box.contains(act) ? act.getAttribute('aria-label') || act.textContent : null, sc = {}; for (const q of ['.ai-scroll', '.ai-strip', '.ai-op', '.ai-ops']) { const e = page.querySelector(q); if (e) sc[q] = [e.scrollTop, e.scrollLeft]; }
      drawTop(); const same = page.dataset.k === st.page; page.dataset.k = st.page; page.className = 'ai-page ' + st.page; page.textContent = '';
      ({ bag: drawBag, forge: drawForge, shop: drawShop })[st.page](); page.append(shade, sheet); drawSheet();
      if (same) for (const q in sc) { const e = page.querySelector(q); if (e) { e.scrollTop = sc[q][0]; e.scrollLeft = sc[q][1]; } }
      if (inside && document.activeElement !== act) { const b = [...box.querySelectorAll('button,select')].find(x => (x.getAttribute('aria-label') || x.textContent) === inside); if (b) b.focus({ preventScroll: true }); }
    }
    // หลังทุกอย่างที่แก้เซฟ: บอกเกมก่อน (บิ้วอาจเปลี่ยนตามอาวุธ ส่งกลับมาได้) แล้ววาดใหม่
    function changed(r) { for (const id of kept.keys()) if (!S.bag.some(x => x.id === id)) kept.delete(id); if (o.onChange) { const b = o.onChange(S, r); if (b && b.gems) build = b; } draw(); }
    const run = (r, ok, snd) => { if (!r.ok) { say(r.msg); sound('ui_error'); return false; } if (snd) sound(snd); if (ok) say(typeof ok === 'function' ? ok(r) : ok); changed(r); return true; };
    const gain = g => Object.entries(g).map(([k, v]) => (C.MATS[k] || 'ตรา' + k) + ' ' + num(v)).join(' ');
    const line = w => D.armourLine[w];

    // ---- กระเป๋า
    let job = 0;
    function doll() {
      const d = el('div', 'ai-doll'); if (!cv) { cv = el('canvas'); cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'อัศวินใส่ของที่เลือก ลากหรือกดลูกศรเพื่อหมุน'); cv.onpointerdown = e => { drag = [e.clientX, view.dir]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (drag) view.dir = drag[1] - (e.clientX - drag[0]) * 0.014; }; cv.onpointerup = cv.onpointercancel = () => { drag = null; view.dirty = 2; }; cv.onkeydown = e => { const t = { ArrowLeft: 0.35, ArrowRight: -0.35 }[e.key]; if (t) { view.dir += t; view.dirty = 2; e.preventDefault(); e.stopPropagation(); } }; }
      d.append(cv); const st0 = totals();
      [[SLOT.h, SLOT.t, SLOT.b], [SLOT.w, SLOT.s, SLOT.a]].forEach((col, i) => { const c = el('div', 'ai-side' + (i ? ' r' : '')); for (const s of col) { const it = S.equip[s]; if (it) c.append(tile(it, 76, () => openItem(it.id), st.open === it.id)); else { const off = s === SLOT.s && !sys.usesShield(st0.weapon), b = btn('', () => { if (off) { say(st0.weapon + ' ใช้โล่ไม่ได้'); return; } st.slot = s; draw(); }, 'ai-tile'); b.append(el('span', 'ai-none', off ? 'ไม่ใช้โล่' : s === SLOT.a ? 'ประดับ' : sn(s))); b.setAttribute('aria-label', 'ช่อง' + sn(s) + 'ว่าง'); c.append(b); } } d.append(c); });
      const m = btn('ดูค่า', () => { st.open = 'stats'; drawSheet(true); }); m.setAttribute('aria-label', 'ดูค่าทั้งหมดของตัวละคร'); d.append(el('div', 'ai-stat', el('span', '', 'DPS ', el('b', '', num(st0.dps))), el('span', '', 'ทนทาน ', el('b', '', num(st0.ehp))), m)); if (canWardrobe()) { const b = btn('แต่งตัว', () => wardrobe('look'), 'ai-ward'); b.hidden = !!view.tight; d.append(b); } return d;
    }
    function drawBag() {
      dress(); const list = el('div', 'ai-list'), bar = el('div', 'ai-bar'), sc = el('div', 'ai-scroll'), grid = el('div', 'ai-grid'); page.append(doll(), list); list.append(bar, sc); sc.append(grid);
      const count = s => S.bag.filter(x => !s || x.slot === s).length; bar.append(opts([['', 'ทุกช่อง']].concat(sys.SLOTS.map(s => [s, sn(s) + ' ' + count(s)])), st.slot, v => { st.slot = v; st.limit = 120; draw(); }, 'ช่อง'), opts([['new', 'ล่าสุด'], ['best', 'ดีกว่า'], ['rar', 'หายาก'], ['lv', 'เลเวล']], st.sort, v => { st.sort = v; draw(); }, 'เรียงตาม'), btn('ใส่ดีสุด', wearBest), btn('จัดการ', () => { st.open = 'manage'; drawSheet(true); }));
      const L = S.bag.filter(x => !st.slot || x.slot === st.slot).reverse(), val = x => { const c = known(x); return c && c.ok ? c.score : c ? -2 : -1; };
      if (st.sort === 'rar') L.sort((a, b) => b.rar - a.rar || b.lv - a.lv); if (st.sort === 'lv') L.sort((a, b) => b.lv - a.lv || b.rar - a.rar); if (st.sort === 'best') L.sort((a, b) => val(b) - val(a));
      if (!L.length) sc.append(el('p', 'ai-empty', S.bag.length ? 'ไม่มีของช่องนี้' : 'กระเป๋าว่าง ลงดันแล้วเดินเก็บของที่ตก'));
      const shown = L.slice(0, st.limit); grid.append(...shown.map(it => { const b = bagTile(it); mark(b, known(it)); return b; }));
      if (L.length > shown.length) { const e = el('p', 'ai-empty', 'เลื่อนลงเพื่อดูอีก ' + (L.length - shown.length) + ' ชิ้น'); sc.append(e); const w = new IntersectionObserver(q => { if (!q[0].isIntersecting) return; w.disconnect(); if (!e.isConnected) return; st.limit += 120; draw(); }, { root: sc, rootMargin: '200px' }); w.observe(e); }
      // คิดลูกศรทีละชุดสั้นๆ หน้าจอไม่ค้าง   เรียงตามดีกว่าต้องรู้ครบทุกชิ้นก่อน
      const todo = (st.sort === 'best' ? L : shown).filter(x => !known(x)), my = ++job, step = () => { if (my !== job || dead) return; const end = performance.now() + 7; while (todo.length && performance.now() < end) { const it = todo.shift(), c = cmp(it), b = kept.get(it.id); if (b) mark(b, c); } if (todo.length) setTimeout(step, 8); else if (st.sort === 'best' && st.page === 'bag') draw(); };
      if (todo.length) setTimeout(step, 8);
    }
    function wearBest() {
      let n = 0; for (const s of sys.SLOTS) { fresh(); let best = null, bv = 0.004; for (const it of S.bag) if (it.slot === s) { const c = cmp(it); if (c.ok && !c.lostGems.length && c.score > bv) { bv = c.score; best = it; } } if (best && sys.equip(S, best.id).ok) n++; }
      if (n) { sound('equip'); say('เปลี่ยนให้ ' + n + ' ชิ้น'); changed({ ok: true, best: n }); } else say('ที่ใส่อยู่ดีที่สุดแล้ว');
    }

    // ---- การ์ดของ
    function openItem(id) { st.open = id; st.sure = 0; for (const [k, b] of kept) b.setAttribute('aria-pressed', k === id); drawSheet(true); }
    function closeSheet() { const id = st.open; st.open = null; st.sure = 0; for (const b of kept.values()) b.setAttribute('aria-pressed', false); drawSheet(); const b = kept.get(id); if (b && b.isConnected) b.focus({ preventScroll: true }); }
    shade.onclick = closeSheet;
    const lines = (it, d) => { const u = el('ul'); for (const t of d.base) u.append(el('li', '', t)); for (const a of d.affixes) { const li = el('li', 'a' + (a.greater ? ' g' : ''), (a.greater ? '★ ' : '') + a.text + ' ', el('small', '', a.quality + '%' + (a.boost ? ' ตีบวก' : ''))); u.append(li); } return u; };
    const powers = (d, tag) => { const L = []; if (d.power) L.push(el('div', 'ai-pow', el('b', '', (tag || '') + d.power.name + ' ' + d.power.tier), d.power.text)); if (d.set) L.push(el('div', 'ai-pow set', el('b', '', (tag || '') + d.set.name), '2 ชิ้น: ' + d.set.two, el('br'), '3 ชิ้น: ' + d.set.three)); return L; };
    function head(it, title, sub, icon, r) { const h = el('div', 'ai-head' + (icon ? '' : ' bare')), t = el('div'), x = btn('✕', closeSheet, 'x'); x.setAttribute('aria-label', 'ปิดรายละเอียด'); if (r !== undefined) h.style.setProperty('--c', text(r)); t.append(el('h3', '', title), el('small', 'dim', sub)); h.append(...(icon ? [icon] : []), t, x); return h; }
    function drawSheet(open) {
      const it = typeof st.open === 'number' ? sys.find(S, st.open) : null; if (typeof st.open === 'number' && !it) st.open = null;
      const wide = box.clientWidth >= 1040 && st.page === 'bag'; gen++; sheet.textContent = ''; sheet.hidden = st.open === null && !wide; shade.hidden = st.open === null; if (sheet.hidden) return; const body = el('div', 'ai-body'), acts = el('div', 'ai-acts'); sheet.append(body);
      if (st.open === null) { body.append(el('p', 'ai-empty', 'แตะไอเท็มเพื่อดูและเทียบกับที่ใส่อยู่')); return; }
      if (st.open === 'stats') return sheetStats(body); if (st.open === 'manage') return sheetManage(body, acts);
      const on = S.equip[it.slot] === it, worn = on ? null : S.equip[it.slot], d = sys.describe(it); body.append(head(it, d.title, `${d.rarity} · ${it.slot === SLOT.w ? it.type : sn(it.slot) + (it.type ? ' ' + it.type : '')} · Lv ${it.lv}${d.quality === null ? '' : ' · คุณภาพ ' + d.quality + '%'}`, pic(it, 64), it.rar));
      if (!on) {
        const c = cmp(it), v = el('div', 'ai-ver'); if (!c.ok) v.append(el('span', 'down', c.msg)); else { v.append(el('span', 'big ' + (c.arrow === 'same' ? 'dim' : c.arrow), c.arrow === 'same' ? 'เท่าเดิม' : (c.arrow === 'up' ? '▲ ดีขึ้น ' : '▼ แย่ลง ') + pct(c.score).replace('-', '')), el('span', tone(c.dps), 'DPS ' + pct(c.dps)), el('span', tone(c.ehp), 'ทนทาน ' + pct(c.ehp))); if (c.dropsShield) v.append(el('p', '', 'ใส่แล้วโล่จะกลับเข้ากระเป๋า')); if (c.lostGems.length) v.append(el('p', 'down', 'ใช้สกิลกับอาวุธนี้ไม่ได้: ' + c.lostGems.join(', '))); } body.append(v);
      }
      const pair = el('div', 'ai-pair' + (worn ? '' : ' one')), col = (x, dd, t) => { const h = el('h4', '', t); if (x !== it) { const s = el('span', '', ' ' + dd.title); s.style.setProperty('--c', text(x.rar)); h.append(s); } return el('div', '', h, lines(x, dd)); }; pair.append(col(it, d, on ? 'ใส่อยู่' : 'ชิ้นนี้')); let wd = null; if (worn) { wd = sys.describe(worn); pair.append(col(worn, wd, 'ใส่อยู่:')); }
      body.append(pair, ...powers(d), ...(wd ? powers(wd, 'ใส่อยู่: ') : []));
      const sure = st.sure === it.id, main = on ? btn('ถอด', () => run(sys.unequip(S, it.slot), 'ถอดแล้ว', 'equip')) : btn('ใส่', () => { if (run(sys.equip(S, it.id), 'ใส่ ' + nameOf(it) + ' แล้ว', 'equip')) closeSheet(); }, 'go'); if (!on && !cmp(it).ok) main.disabled = true;
      const lock = btn(it.lock ? 'ปลดล็อก' : 'ล็อก', () => run(sys.setLock(S, it.id, !it.lock), it.lock ? 'ปลดล็อกแล้ว' : 'ล็อกแล้ว ชิ้นนี้ย่อยและหลอมไม่ได้')), scrap = btn(sure ? 'แตะอีกครั้ง' : 'ย่อย', () => { if ((it.rar >= 3 || it.plus) && !sure) { st.sure = it.id; drawSheet(); return; } if (run(sys.salvage(S, it.id), r => 'ย่อยได้ ' + gain(r.gain), 'salvage')) closeSheet(); }); scrap.disabled = on || Boolean(it.lock);
      acts.append(scrap, lock); if (st.page !== 'forge') acts.append(btn('ตีบวก', () => { st.open = null; toForge(it.id, 'up'); show('forge'); })); acts.append(main); sheet.append(acts); if (open) main.focus({ preventScroll: true });
    }
    function sheetStats(body) {
      const q = totals(), kv = el('div', 'ai-kv'), set = q.set && D.sets.find(s => s.name === q.set[0]); for (const [k, v] of [['เลเวล', S.player.lv], ['อาวุธ', q.weapon], ['DPS เป้าเดียว', num(q.dps_st)], ['DPS ฝูง', num(q.dps_pk)], ['ความทนทาน', num(q.ehp)], ['HP', num(q.hp)], ['DEF', num(q.def)], ['MDEF', num(q.mdef)], ['FLEE', num(q.flee)], ['HIT', num(q.hit)], ['บล็อก', num(q.block * 100) + '%'], ['ลดดาเมจที่รับ', num(q.dr * 100) + '%'], ['ความเร็วเดิน', '+' + num(q.move) + '%']]) kv.append(el('span', '', k), el('span', '', String(v)));
      body.append(head(null, 'ค่าของตัวละคร', 'รวมของที่ใส่ บิ้ว และต้นไม้สกิล'), el('br'), kv); if (set) body.append(el('div', 'ai-pow set', el('b', '', set.name + ' ' + q.set[1] + '/3'), '2 ชิ้น: ' + set.two, q.set[1] === 3 ? el('br') : null, q.set[1] === 3 ? '3 ชิ้น: ' + set.three[q.set[2]] : null)); if (q.lostGems.length) body.append(el('p', 'down', 'อาวุธนี้ใช้สกิลไม่ได้: ' + q.lostGems.join(', ')));
    }
    const below = [[1, 'ธรรมดา'], [2, 'ถึงหายาก'], [3, 'ถึงอีพิค']], scrapN = () => S.bag.filter(x => x.rar < st.below && !x.lock).length;
    const autoField = () => field('ย่อยเองตอนเก็บ', opts([[0, 'ปิด']].concat(below), S.auto, v => { sys.setAuto(S, Number(v)); changed({ ok: true }); }, 'ย่อยเองตอนเก็บ'));
    function sheetManage(body, acts) {
      body.append(head(null, 'จัดการกระเป๋า', S.bag.length + ' ชิ้น ล็อกไว้ ' + S.bag.filter(x => x.lock).length)); const f = el('div', 'ai-two'); f.style.marginTop = '12px'; const L = (root.AldriaLoot && root.AldriaLoot.CFG.FILTER) || ['ทุกชิ้น', 'หายากขึ้นไป', 'อีพิคขึ้นไป', 'ตำนานกับเซ็ตบอส'];
      f.append(field('ย่อยทั้งหมดที่เป็น', opts(below, st.below, v => { st.below = Number(v); drawSheet(); }, 'ย่อยทั้งหมดที่เป็น')), autoField(), field('ป้ายของตกพื้น', opts(L.map((t, i) => [i, t]), S.lootMin || 0, v => { S.lootMin = Number(v); changed({ ok: true, lootMin: S.lootMin }); }, 'ป้ายของตกพื้น'))); body.append(f); const n = scrapN(), sure = st.sure === 'below', b = btn(sure ? `แตะอีกครั้ง ย่อย ${n} ชิ้น` : `ย่อย ${n} ชิ้น`, () => { if (!sure) { st.sure = 'below'; drawSheet(); return; } st.sure = 0; if (run(sys.salvageBelow(S, st.below), r => `ย่อย ${r.count} ชิ้นได้ ${gain(r.gain)}`, 'salvage')) closeSheet(); }, 'go'); b.disabled = !n; body.append(el('p', 'ai-note', 'ของที่ล็อก ของที่ใส่ และตำนานขึ้นไปไม่ถูกย่อย'));
      acts.append(b); sheet.append(acts);
    }

    // ---- ตู้เสื้อผ้าและทำชุดจากมอน (ใบ 19): เปิดทับหน้านี้เองถ้าโหลดไว้   เกมส่ง onWardrobe(แท็บ) มาเปิดเองก็ได้
    const canWardrobe = () => Boolean(o.onWardrobe || (root.AldriaWardrobeUI && root.AldriaWardrobe)); let over = null;
    function wardrobe(tab) {
      if (o.onWardrobe) { o.onWardrobe(tab); return; } if (over) return; const e = el('div', 'ai-over'), W = o.wardrobe || root.AldriaWardrobe.create(sys); if (W.open) W.open(S); box.append(e);
      const u = root.AldriaWardrobeUI.mount(e, { sys, S, wardrobe: W, tab, hero: hero || undefined, onChange: (s, r) => { wore = ''; if (o.onChange) o.onChange(S, r); }, onClose: () => { u.destroy(); e.remove(); over = null; draw(); } }); over = { e, u };
    }

    // ---- โรงตีเหล็ก
    const costEl = cost => Object.entries(cost).map(([k, v]) => { const t = k === 'token', need = t ? v.n : v, have = t ? S.tokens[v.sin] : k === 'gold' ? S.gold : S.mats[k], e = el('span', 'ai-cost' + (have < need ? ' lack' : ''), small(t ? v.sin : k, 26), num(need)); e.title = (t ? 'ตรา' + v.sin : k === 'gold' ? 'ทอง' : C.MATS[k]) + ' ใช้ ' + need.toLocaleString('en-US') + ' มี ' + have.toLocaleString('en-US'); e.setAttribute('aria-label', e.title); return e; });
    function foot(cost, label, f, off, why) { const F = el('div', 'ai-foot'), c = el('div', 'cost'), lack = cost ? sys.missing(S, cost) : []; if (cost) c.append(...costEl(cost)); if (lack.length) c.append(el('p', 'down', 'ขาด ' + lack.join(' '))); else if (why) c.append(el('p', 'dim', why)); const b = btn(label, f, 'go'); b.disabled = Boolean(off || lack.length); F.append(c, b); return F; }
    function toForge(id, op) { st.forge = id; st.aff = 0; st.pow = ''; if (op) st.op = op; }
    const option = (on, f, a, b, c) => { const e = btn('', f, 'ai-opt', on); e.append(a || el('span'), b, c || el('span')); return e; };
    function drawForge() {
      const all = sys.SLOTS.map(s => S.equip[s]).filter(Boolean), bag = S.bag.slice().sort((a, b) => b.rar - a.rar || b.lv - a.lv), it = (st.forge && sys.find(S, st.forge)) || all[0] || bag[0] || null; if (it && st.forge !== it.id) toForge(it.id);
      const F = el('div', 'ai-forge'), strip = el('div', 'ai-strip'), ops = el('div', 'ai-ops'), op = el('div', 'ai-op'); page.append(F); for (const [k, t] of OPS) ops.append(btn(t, () => { st.op = k; st.sure = 0; draw(); }, '', st.op === k)); if (canWardrobe()) ops.append(btn('ทำชุดจากมอน', () => wardrobe('craft')));
      const pickTile = x => tile(x, 64, () => { toForge(x.id); draw(); }, it === x);
      if (st.op === 'fu') return forgeFuse(F, strip, ops, op); if (st.op === 'sa') return forgeScrap(F, ops, op);
      const keepBag = st.op === 'im' ? bag.filter(x => x.rar === 2 || x.rar === 3) : st.op === 're' ? bag.filter(x => x.aff.length) : bag; strip.append(...all.map(pickTile)); if (all.length && keepBag.length) strip.append(el('i')); strip.append(...keepBag.slice(0, 80).map(pickTile)); if (it && !all.includes(it) && !keepBag.slice(0, 80).includes(it)) strip.prepend(pickTile(it)); F.append(strip, ops, op);
      if (!it) { op.append(el('p', 'ai-empty', 'ยังไม่มีไอเท็ม')); return; } if (st._shown !== it.id + st.page) { st._shown = it.id + st.page; setTimeout(() => { const b = strip.querySelector('[aria-pressed=true]'); if (b) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); }
      const d = sys.describe(it), was = el('div', 'ai-was'); was.style.setProperty('--c', text(it.rar)); const info = el('div', '', el('h3', '', d.title), el('small', 'dim', d.rarity + ' · Lv ' + it.lv + (S.equip[it.slot] === it ? ' · ใส่อยู่' : ''))); const pb = btn('', () => openItem(it.id), 'ai-tile'); pb.style.width = '64px'; pb.append(pic(it, 64)); pb.setAttribute('aria-label', 'ดูรายละเอียด ' + d.title); was.append(pb, info); op.append(was);
      ({ up: forgeUp, re: forgeRe, im: forgeIm })[st.op](F, op, it, d);
    }
    const affLine = (it, a, i, on, f, more) => option(on, f, el('b', '', a.g ? '★' : String(i + 1)), el('span', '', sys.affixText(it, a), more ? el('small', '', more) : null), el('em', '', Math.round(a.q * (1 + C.PLUS_AFFIX * (a.b || 0)) * 100) + '%'));
    function forgeUp(F, op, it, d) {
      const cost = sys.costs.upgrade(it), max = C.MAX_PLUS[it.rar]; if (!cost) { op.append(el('p', 'ai-note', `${C.RARITY[it.rar]}ตีได้สูงสุด +${max} ชิ้นนี้เต็มแล้ว`)); F.append(foot(null, 'เต็มแล้ว', null, true)); return; }
      const next = sys.describe(Object.assign({}, it, { plus: it.plus + 1 })), u = el('ul'); d.base.forEach((t, i) => { if (next.base[i] !== t) u.append(el('li', '', t + ' → ', el('b', '', next.base[i].replace(/^.*?([+\d][\d.,]*%?)$/, '$1')))); }); op.append(el('h3', 'h', `+${it.plus} → +${it.plus + 1}`), u); const boost = C.PLUS_AFFIX_AT.includes(it.plus + 1) && it.aff.length;
      if (boost) { st.aff = Math.min(st.aff, it.aff.length - 1); op.append(el('p', 'ai-note', 'ขั้นนี้เลือกค่าสุ่ม 1 บรรทัดให้แรงขึ้น 25%')); it.aff.forEach((a, i) => { const more = sys.affixText(it, Object.assign({}, a, { b: (a.b || 0) + 1 })); op.append(affLine(it, a, i, st.aff === i, () => { st.aff = i; draw(); }, 'เป็น ' + more)); }); } else op.append(el('p', 'ai-note', `ค่าพื้นฐาน +5% ทุกขั้น ไม่มีวันพลาด${max >= 5 ? ' ที่ +5 และ +10 เลือกค่าสุ่มให้แรงขึ้นได้' : ''}`));
      F.append(foot(cost, `ตีเป็น +${it.plus + 1}`, () => run(sys.upgrade(S, it.id, boost ? st.aff : undefined), r => `สำเร็จ +${r.item.plus}`, 'forge')));
    }
    function forgeRe(F, op, it) {
      if (!it.aff.length) { op.append(el('p', 'ai-note', 'ของธรรมดาไม่มีค่าสุ่มให้เปลี่ยน')); F.append(foot(null, 'เปลี่ยนค่า', null, true)); return; }
      if (it.offer) { const b = it.aff[it.rr.i].b; op.append(el('h3', 'h', 'เลือกค่าที่อยากได้')); const pickIt = (i, t) => run(sys.rerollPick(S, it.id, i), t, 'forge'); op.append(affLine(it, it.aff[it.rr.i], 0, false, () => pickIt(-1, 'เก็บค่าเดิมไว้'), 'ค่าเดิม')); it.offer.forEach((a, i) => op.append(affLine(it, Object.assign({}, a, b ? { b } : null), i + 1, false, () => pickIt(i, 'เปลี่ยนค่าแล้ว'), 'ค่าใหม่'))); return; }
      if (it.rr) st.aff = it.rr.i; st.aff = Math.min(st.aff, it.aff.length - 1); op.append(el('p', 'ai-note', it.rr ? 'ชิ้นนี้เปลี่ยนได้เฉพาะบรรทัดที่เคยเลือกไว้' : 'เลือกบรรทัดที่จะเปลี่ยน เลือกแล้วชิ้นนี้จะเปลี่ยนบรรทัดอื่นไม่ได้อีก')); it.aff.forEach((a, i) => { const e = affLine(it, a, i, st.aff === i, () => { st.aff = i; draw(); }); e.disabled = Boolean(it.rr && it.rr.i !== i); op.append(e); });
      F.append(foot(sys.costs.reroll(it), 'สุ่มค่าใหม่ 2 แบบ', () => run(sys.reroll(S, it.id, st.aff), null, 'forge')));
    }
    function forgeIm(F, op, it) {
      if (it.rar !== 2 && it.rar !== 3) { op.append(el('p', 'ai-note', 'สลักได้เฉพาะอีพิคและตำนาน')); F.append(foot(null, 'สลัก', null, true)); return; }
      const L = sys.imprintable(S, it), n = Object.keys(S.codex).length; op.append(el('p', 'ai-note', it.rar === 2 ? 'สลักแล้วอีพิคกลายเป็นตำนาน' : 'พลังใหม่แทนพลังเดิม: ' + it.pow[0] + ' ' + sys.TIER[it.pow[1]])); if (!L.length) { op.append(el('p', 'ai-empty', n ? 'ในสมุดยังไม่มีพลังที่ใส่ช่องนี้ได้' : 'ย่อยของตำนานเพื่อจดพลังลงสมุดก่อน')); F.append(foot(null, 'สลัก', null, true)); return; }
      if (!L.some(p => p.name === st.pow)) st.pow = L[0].name; for (const p of L) op.append(option(st.pow === p.name, () => { st.pow = p.name; draw(); }, null, el('span', '', p.name + ' ' + sys.TIER[p.tier], el('small', '', D.powers.find(x => x.name === p.name).tiers[p.tier])))); F.append(foot(sys.costs.imprint(it), 'สลักพลัง', () => run(sys.imprint(S, it.id, st.pow), 'สลัก' + st.pow + 'แล้ว', 'forge')));
    }
    function forgeFuse(F, strip, ops, op) {
      const groups = new Map(); for (const x of S.bag) if (x.rar < 3 && !x.lock) { const k = x.rar + x.slot; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(x); } const can = S.bag.filter(x => x.rar < 3 && !x.lock && groups.get(x.rar + x.slot).length >= C.FUSE_COUNT).sort((a, b) => b.rar - a.rar || sys.SLOTS.indexOf(a.slot) - sys.SLOTS.indexOf(b.slot) || a.lv - b.lv);
      st.fuse = st.fuse.filter(id => can.some(x => x.id === id)); const got = st.fuse.map(id => sys.find(S, id)), a = got[0], show = a ? can.filter(x => x.slot === a.slot && x.rar === a.rar) : can;
      strip.append(...show.slice(0, 90).map(x => tile(x, 64, () => { const i = st.fuse.indexOf(x.id); if (i >= 0) st.fuse.splice(i, 1); else if (st.fuse.length < C.FUSE_COUNT) st.fuse.push(x.id); draw(); }, st.fuse.includes(x.id)))); F.append(strip, ops, op); if (!can.length) strip.append(el('p', 'ai-note', 'ยังไม่มีของที่หลอมได้'));
      const three = el('div', 'ai-three'); for (let i = 0; i < C.FUSE_COUNT; i++) three.append(got[i] ? tile(got[i], 62, () => { st.fuse.splice(i, 1); draw(); }) : el('div', '', el('span', 'ai-none', String(i + 1)))); if (a) { three.append(el('b', '', '→')); const c = el('canvas'); c.width = c.height = 62 * DPR; c.style.cssText = 'width:62px;height:62px'; I.frame(c.getContext('2d'), a.rar + 1, 62 * DPR); three.append(c); }
      op.append(el('p', 'ai-note', 'เลือก 3 ชิ้นที่ช่องและระดับเดียวกัน ได้ชิ้นใหม่ระดับสูงขึ้น 1 ขั้น เลเวลเท่าชิ้นที่ต่ำสุด'), three); const row = el('div', 'ai-row'); if (can.length) row.append(btn(a ? 'เติมให้ครบ' : 'เลือกให้', () => { const L = a ? show : groups.get(can[can.length - 1].rar + can[can.length - 1].slot).slice().sort((x, y) => x.lv - y.lv); for (const x of L) if (st.fuse.length < C.FUSE_COUNT && !st.fuse.includes(x.id)) st.fuse.push(x.id); draw(); })); if (a) row.append(btn('ล้าง', () => { st.fuse = []; draw(); })); op.append(row);
      F.append(foot(a ? sys.costs.fuse(got) : null, 'หลอม ' + got.length + '/3', () => { const r = sys.fuse(S, st.fuse); if (r.ok) { st.fuse = []; st.open = r.item.id; } run(r, x => 'ได้ ' + x.item.name, 'forge'); }, got.length !== C.FUSE_COUNT));
    }
    function forgeScrap(F, ops, op) {
      const codex = Object.keys(S.codex).sort(); F.style.display = 'flex'; F.append(ops, op); const f = el('div', 'ai-two'); f.append(field('ย่อยทั้งหมดที่เป็น', opts(below, st.below, v => { st.below = Number(v); st.sure = 0; draw(); }, 'ย่อยทั้งหมดที่เป็น')), autoField()); op.append(f, el('p', 'ai-note', 'ของที่ล็อกและของที่ใส่ไม่ถูกย่อย ตำนานต้องย่อยทีละชิ้นจากกระเป๋า')); op.append(el('h3', 'h', `สมุดพลังตำนาน ${codex.length}/${D.powers.length}`)); if (codex.length) { const u = el('ul', 'ai-codex'); for (const k of codex) u.append(el('li', '', k + ' ' + sys.TIER[S.codex[k]])); op.append(u); } else op.append(el('p', 'ai-note', 'ย่อยของตำนานเพื่อจดพลัง แล้วนำไปสลักลงชิ้นอื่นได้'));
      const n = scrapN(), sure = st.sure === 'below', ft = foot(null, sure ? 'แตะอีกครั้ง' : `ย่อย ${n} ชิ้น`, () => { if (!sure) { st.sure = 'below'; draw(); return; } st.sure = 0; run(sys.salvageBelow(S, st.below), r => `ย่อย ${r.count} ชิ้นได้ ${gain(r.gain)}`, 'salvage'); }, !n); F.append(ft);
    }

    // ---- ร้าน
    const typeSel = slot => { const T = sys.typesFor(slot); if (T.length < 2) return null; const now = T.includes(st.type[slot]) ? st.type[slot] : slot === SLOT.w ? S.player.weapon : line(S.player.weapon); st.type[slot] = now; return field(slot === SLOT.w ? 'ประเภทอาวุธ' : 'สายเกราะ', opts(slot === SLOT.w ? D.weapons.map(g => ({ group: g.group, list: g.types.map(t => [t, t]) })) : T.map(t => [t, t]), now, v => { st.type[slot] = v; draw(); }, 'ประเภท')); };
    const chosen = slot => (sys.typesFor(slot).length > 1 ? st.type[slot] : null);
    function buy(r, t) { if (r.ok) st.open = r.item.id; run(r, x => t + ' ' + x.item.name, 'pickup'); }
    // ภาพตัวอย่างของชิ้น ยังไม่มีค่าสุ่ม
    const sample = (slot, type, set) => ({ id: 0, slot, type: type || null, name: set ? set.pieces[sys.SET_SLOTS.indexOf(slot)].replace(/^อาวุธ/, type || '') : '', lv: S.player.lv, rar: set ? 4 : 2, aff: [], pow: null, set: set ? set.name : null, plus: 0 });
    function drawShop() {
      const F = el('div', 'ai-forge'), ops = el('div', 'ai-ops'), op = el('div', 'ai-op'); F.style.display = 'flex'; page.append(F); F.append(ops, op); for (const [k, t] of [['type', 'ร้านเลือกประเภท'], ['token', 'แลกตราบอส']]) ops.append(btn(t, () => { st.shop = k; draw(); }, '', st.shop === k));
      const pieces = (slots, cur, f, set) => { const g = el('div', 'ai-grid'); g.style.maxWidth = '620px'; for (const s of slots) { const b = btn('', () => { f(s); draw(); }, 'ai-tile', cur === s); if (set) b.append(pic(sample(s, s === SLOT.w ? chosen(s) || S.player.weapon : line(S.player.weapon), set), 72)); else { const it = sample(s, s === SLOT.w ? chosen(s) || S.player.weapon : s === SLOT.h || s === SLOT.s ? null : chosen(s) || line(S.player.weapon)); it.name = sys.typesFor(s)[0] === null ? '' : it.type; b.append(pic(it, 72)); } b.setAttribute('aria-label', sn(s)); const w = el('div', '', b, el('p', '', s === SLOT.a ? 'ประดับ' : sn(s))); w.style.cssText = 'text-align:center;font-weight:600;font-size:15px'; g.append(w); } return g; };
      if (st.shop === 'type') {
        const s = st.shopSlot, sel = typeSel(s); op.append(el('p', 'ai-note', `ได้อีพิคแน่นอน มีโอกาส ${Math.round(C.SHOP_LEGENDARY * 100)}% เป็นตำนาน เลเวล ${S.player.lv}`), pieces(sys.SLOTS, s, v => { st.shopSlot = v; })); if (sel) op.append(sel); if (s === SLOT.s && !sys.usesShield(S.player.weapon)) op.append(el('p', 'down', S.player.weapon + ' ใช้โล่ไม่ได้')); F.append(foot(sys.costs.shop(), 'สุ่ม 1 ชิ้น', () => buy(sys.shop(S, s, chosen(s)), 'ได้'))); return;
      }
      if (!st.sin) st.sin = D.sets.slice().sort((a, b) => S.tokens[b.sin] - S.tokens[a.sin])[0].sin; const set = D.sets.find(x => x.sin === st.sin), row = el('div', 'ai-row'); for (const x of D.sets) { const b = btn('', () => { st.sin = x.sin; draw(); }, '', st.sin === x.sin); b.style.cssText = 'display:flex;align-items:center;gap:5px;padding:3px 12px 3px 5px'; const c = small(x.sin, 34); c.style.cssText = 'width:34px;height:34px'; b.append(c, String(S.tokens[x.sin])); b.setAttribute('aria-label', `ตรา${x.sin} มี ${S.tokens[x.sin]}`); row.append(b); } const sel = typeSel(st.setSlot);
      op.append(row, el('h3', 'h', set.name), pieces(sys.SET_SLOTS, st.setSlot, v => { st.setSlot = v; }, set)); if (sel) op.append(sel); op.append(el('div', 'ai-pow set', '2 ชิ้น: ' + set.two, el('br'), '3 ชิ้น: ' + set.three[sys.tierAt(S.player.lv)])); F.append(foot(sys.costs.exchange(st.sin, st.setSlot), 'แลก', () => buy(sys.exchange(S, st.sin, st.setSlot, chosen(st.setSlot)), 'แลกได้')));
    }

    function show(k, id) { k = ALIAS[k] || k; if (!PAGES[k]) return; st.page = k; st.sure = 0; st.open = null; if (id && k === 'forge') toForge(id); draw(); if (id && k !== 'forge') openItem(id); }
    // Esc ปิดการ์ดก่อน แล้วค่อยถึงคิวของเกม
    const key = e => { if (e.key !== 'Escape' || over || st.open === null) return; closeSheet(); e.stopPropagation(); e.preventDefault(); }; root.addEventListener('keydown', key, true);
    let was = 0; const watch = new ResizeObserver(() => { const w = box.clientWidth >= 1040; if (w !== was) { was = w; drawSheet(); } }); watch.observe(box);
    function destroy() { if (dead) return; dead = true; job++; cancelAnimationFrame(raf); clearTimeout(tt); clearTimeout(view.rest); eye.disconnect(); watch.disconnect(); root.removeEventListener('resize', fit); root.removeEventListener('keydown', key, true); if (over) over.u.destroy(); box.remove(); }
    draw(); raf = requestAnimationFrame(frame);
    return { el: box, state: st, show, say, destroy, hero, get build() { return build; }, refresh(q) { q = q || {}; if (q.S && q.S !== S) { S = q.S; kept.clear(); st.open = null; st.forge = null; st.fuse = []; } if (q.build) build = q.build; draw(); } };
  }
  root.AldriaItemsUI = { mount };
})(typeof window !== 'undefined' ? window : globalThis);
