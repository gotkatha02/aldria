# เล่นวงจรจริงด้วยนิ้วบนจอจำลอง: ของตก เก็บ เทียบ ใส่ ตีบวก เปลี่ยนค่า หลอม ย่อย ซื้อ แลก   แล้ววัดความลื่นของกระเป๋า 100 ชิ้น
# ใช้ (หลัง build.js):  python3 game/items/tools/browser.py [โฟลเดอร์เก็บภาพ]      ต้องมี Playwright
# เกณฑ์ความลื่นวัดตอนเลื่อนกระเป๋าที่หน่วง CPU 4 เท่า   เครื่องที่ไม่มีการ์ดจอปั้นไอคอนช้ากว่าเครื่องจริงมาก จึงรอไอคอนเสร็จก่อนวัด
import os, sys
from playwright.sync_api import sync_playwright
PAGE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'aldria_items.html')); OUT = sys.argv[1] if len(sys.argv) > 1 else None; bad = 0
def ok(c, m):
    global bad
    if not c: bad += 1; print('  ไม่ผ่าน:', m)
# ปุ่มเล็กเกินนิ้ว ตัวหนังสือเล็กเกินอ่าน และของล้นจอ
LOOK = '''() => { const out = [], b = document.querySelector('.ai'), B = b.getBoundingClientRect(); if (document.documentElement.scrollWidth > innerWidth) out.push('หน้าล้นด้านข้าง');
  for (const e of b.querySelectorAll('button,select')) { const r = e.getBoundingClientRect(); if (!r.width || e.closest('[hidden]')) continue; if (r.width < 43 || r.height < 43) out.push('ปุ่มเล็ก ' + (e.ariaLabel || e.textContent) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); if (e.scrollWidth > e.clientWidth + 2 && !e.matches('.ai-tile')) out.push('ข้อความล้นปุ่ม ' + e.textContent); if (!e.closest('.ai-ops,.ai-strip') && (r.left < B.left - 1 || r.right > B.right + 1)) out.push('ปุ่มหลุดจอ ' + e.textContent); }
  const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const p = w.currentNode.parentElement; if (w.currentNode.data.trim() && p.getClientRects().length && parseFloat(getComputedStyle(p).fontSize) < 13.9) out.push('ตัวหนังสือเล็ก ' + w.currentNode.data.trim()); } return [...new Set(out)].slice(0, 6); }'''
SCROLL = '''async () => { const w = n => new Promise(r => setTimeout(r, n)), sc = document.querySelector('.ai-scroll'), gap = []; let last = performance.now(), run = true; (function f() { const n = performance.now(); gap.push(n - last); last = n; if (run) requestAnimationFrame(f); })();
  for (let i = 0; i < 80; i++) { sc.scrollTop += i < 40 ? 24 : -24; await w(16); } run = false; gap.sort((a, b) => a - b); return [gap[gap.length >> 1], gap[Math.floor(gap.length * .9)]]; }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for name, w, h, dpr in [('มือถือแนวตั้ง', 390, 844, 2), ('มือถือเล็ก', 320, 640, 2), ('มือถือแนวนอน', 844, 390, 2), ('คอม', 1366, 768, 1)]:
        touch = w < 1000; c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=touch); g = c.new_page(); errs = []; g.set_default_timeout(15000)
        g.on('pageerror', lambda e: errs.append(str(e))); g.route('**/fonts.g*/**', lambda r: r.abort()); g.goto('file://' + PAGE); g.wait_for_function('window.DEMO')
        def tap(s, last=False):
            e = g.locator(s); e = e.last if last else e.first; e.tap() if touch else e.click()
        def shot(n):
            if OUT: g.screenshot(path=f'{OUT}/{w}_{n}.png')
        def look(n): r = g.evaluate(LOOK); ok(not r, f'{name} {n}: {r}'); shot(n)
        S = lambda q: g.evaluate('(() => { const S = DEMO.S, L = DEMO.L; return ' + q + '; })()')
        idle = lambda: (g.wait_for_timeout(500), g.wait_for_function('AldriaItemIcons.waiting === 0', timeout=90000))
        # ดรอปแล้วเดินไปเก็บ
        S('DEMO.act.cheat()'); tap('[data-kill=boss]'); g.wait_for_timeout(1500); ok(S('L.list.length') > 0, name + ' ไม่มีของตก'); shot('0_drop'); n = S('S.bag.length')
        for _ in range(40):
            q = S('(L.list.find(q => q.item) || null) && [L.list.find(q => q.item).x, L.list.find(q => q.item).y]')
            if not q: break
            g.evaluate('q => DEMO.go(...q)', q); g.wait_for_timeout(400)
        ok(S('S.bag.length') > n, name + ' เดินเก็บไม่ได้')
        # เทียบ ใส่ ตีบวก
        S('DEMO.act.hundred()'); idle(); g.wait_for_timeout(600); look('1_bag'); ok(g.locator('.ai-grid .ai-tile').count() == S('S.bag.length'), name + ' ของในกระเป๋าไม่ครบ'); ok(g.locator('.ai-grid .ai-arr').count() > 5, name + ' ไม่มีลูกศร')
        g.select_option('.ai-bar select >> nth=1', 'best'); g.wait_for_timeout(900); tap('.ai-grid .ai-tile'); g.wait_for_timeout(400); look('2_item'); ok(g.locator('.ai-ver .up').count() > 0, name + ' ชิ้นแรกไม่ดีขึ้น'); e = S('JSON.stringify(S.equip)'); tap('.ai-acts .go'); g.wait_for_timeout(300); ok(S('JSON.stringify(S.equip)') != e, name + ' ใส่ไม่ได้')
        tap('.ai-bar button:has-text("ใส่ดีสุด")'); g.wait_for_timeout(500); tap('.ai-stat button'); g.wait_for_timeout(200); look('3_stats'); tap('.ai-sheet .x') if w < 1200 else None
        tap('.ai-doll .ai-tile'); g.wait_for_timeout(300); tap('.ai-acts button:has-text("ตีบวก")'); g.wait_for_timeout(400); look('4_up'); q = S('DEMO.sys.find(S, DEMO.ui.state.forge).plus'); m = S('DEMO.sys.C.MAX_PLUS[DEMO.sys.find(S, DEMO.ui.state.forge).rar]')
        if m > q: tap('.ai-foot .go'); ok(S('DEMO.sys.find(S, DEMO.ui.state.forge).plus') == q + 1, name + ' ตีบวกไม่ขึ้น')
        # เปลี่ยนค่า สลัก หลอม
        S("(x => DEMO.ui.show('forge', x.id))(S.bag.find(x => x.rar === 2 && !x.rr))"); tap('.ai-ops button:has-text("เปลี่ยนค่า")'); look('5_re'); tap('.ai-foot .go'); g.wait_for_timeout(200); ok(g.locator('.ai-op .ai-opt').count() == 3, name + ' ไม่มีค่าให้เลือก'); look('5_re2'); tap('.ai-op .ai-opt', True); ok(not S('DEMO.sys.find(S, DEMO.ui.state.forge).offer'), name + ' เลือกค่าไม่ได้')
        S("(() => { for (const p of DEMO.sys.D.powers) S.codex[p.name] = 1; DEMO.ui.refresh(); })()"); tap('.ai-ops button:has-text("สลักพลัง")'); look('6_im'); tap('.ai-foot .go'); ok(S('DEMO.sys.find(S, DEMO.ui.state.forge).rar') == 3, name + ' สลักไม่ได้')
        tap('.ai-ops button:has-text("หลอม")'); tap('.ai-op button:has-text("เลือกให้")'); look('7_fuse'); n = S('S.bag.length'); tap('.ai-foot .go'); g.wait_for_timeout(300); ok(S('S.bag.length') == n - 2, name + ' หลอมไม่ได้'); look('7_fused'); tap('.ai-sheet .x')
        tap('.ai-ops button:has-text("ย่อย")'); look('8_scrap'); n = S('S.bag.length'); tap('.ai-foot .go'); tap('.ai-foot .go'); ok(S('S.bag.length') < n, name + ' ย่อยทั้งหมดไม่ได้')
        # ร้านกับแลกตรา
        S("DEMO.ui.show('shop')"); look('9_shop'); n = S('S.bag.length'); tap('.ai-foot .go'); g.wait_for_timeout(300); ok(S('S.bag.length') == n + 1, name + ' ซื้อไม่ได้'); tap('.ai-sheet .x'); tap('.ai-ops button:has-text("แลกตรา")'); idle(); look('9_token'); tap('.ai-foot .go'); ok(S('S.bag.length') == n + 2, name + ' แลกไม่ได้'); g.wait_for_timeout(300); look('9_got')
        # ย่อยชิ้นหายากต้องแตะสองครั้ง   Esc ปิดการ์ดก่อนปิดหน้า
        tap('.ai-acts button:has-text("ย่อย")'); ok(S('S.bag.length') == n + 2, name + ' ย่อยของหายากทันที'); tap('.ai-acts button:has-text("แตะอีกครั้ง")'); ok(S('S.bag.length') == n + 1, name + ' ย่อยไม่ได้')
        S("DEMO.ui.show('bag')"); tap('.ai-bar button:has-text("จัดการ")'); look('A_manage'); g.keyboard.press('Escape'); ok(S('DEMO.ui && DEMO.ui.state.open === null'), name + ' Esc ไม่ปิดการ์ด'); g.keyboard.press('Escape'); ok(S('DEMO.ui === null'), name + ' Esc ไม่ปิดหน้า'); S('DEMO.sys.load(DEMO.sys.save(S))')
        # ความลื่น
        S('DEMO.act.hundred()'); idle(); g.wait_for_timeout(500); cdp = c.new_cdp_session(g); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4 if touch else 1}); g.evaluate(SCROLL); mid, p90 = g.evaluate(SCROLL); ok(mid < 34, f'{name} เลื่อนกระเป๋า {mid:.0f} ms'); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1}); S('DEMO.closeBag()')
        # เสียบแบบที่เกมใช้: กล่องไม่มีความสูง ไม่มีแท็บ แล้วถอดออกเฉยๆ
        r = g.evaluate('''async () => { const e = document.createElement('div'); e.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:9'; document.body.append(e); let n = 0; const u = AldriaItemsUI.mount(e, { sys: DEMO.sys, S: DEMO.S, build: { sin: 'โทสะ', gems: [], runes: {}, nodes: [], asc: null, notables: [] }, page: 'smith', onChange() { n++; } }), h = u.el.clientHeight, t = e.querySelectorAll('[role=tab]').length, b = e.querySelector('.ai-foot .go'); b.click(); const f = u.el.isConnected; e.remove(); await new Promise(r => setTimeout(r, 200)); return [h > 300 && h <= innerHeight, t, n]; }'''); ok(r == [True, 0, 1], f'{name} เสียบในเกม {r}')
        ok(not errs, f'{name} ผิดพลาด {errs[:3]}'); print(f'{name} {w}x{h}: เล่นครบวงจร  เลื่อนกระเป๋า 100 ชิ้น เฟรมละ {mid:.0f} ms (ช้าสุด 1 ใน 10: {p90:.0f})'); c.close()
    b.close()
print('ผ่านทั้งหมด' if not bad else f'ไม่ผ่าน {bad}'); sys.exit(1 if bad else 0)
