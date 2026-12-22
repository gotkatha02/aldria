#!/usr/bin/env python3
"""เปิดหน้าทดลองจริงในเบราว์เซอร์ กดครบทุกหน้า วัดการเลื่อนคลัง 288 ชิ้น และลองโค้ดบิ้วกับหน้าวางแผนจริง
  python3 game/saves/tools/browser.py [โฟลเดอร์รูป]      ต้องมี: pip install playwright   ใช้ Chrome อื่นได้ด้วย CHROME=ที่อยู่"""
import os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
out = sys.argv[1] if len(sys.argv) > 1 else None
if out: os.makedirs(out, exist_ok=True)
bad = 0
def ok(c, t):
    global bad
    if not c: bad += 1; print('  ไม่ผ่าน:', t)
SCROLL = """async()=>{const g=document.querySelector('section[data-side=stash] .asv-scroll'),T=[];let last=performance.now();const max=g.scrollHeight-g.clientHeight;
for(let i=0;i<150;i++){await new Promise(r=>requestAnimationFrame(r));const n=performance.now();T.push(n-last);last=n;g.scrollTop=max*(0.5-0.5*Math.cos(i/150*Math.PI*4))}T.sort((a,b)=>a-b);return [T[75],T[142],T[149],g.querySelectorAll('button.asv-cell').length,max]}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--enable-unsafe-swiftshader'])
    for name, w, h, touch in [('แนวนอน', 844, 390, True), ('แนวตั้ง', 390, 844, True), ('เล็ก', 320, 568, True), ('คอม', 1280, 760, False)]:
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if touch else 1, has_touch=touch, is_mobile=touch, accept_downloads=True); g = c.new_page(); er = []
        g.on('pageerror', lambda e: er.append(str(e)[:300])); g.on('console', lambda m: er.append(m.text[:300]) if m.type in ('error', 'warning') and 'ERR_' not in m.text and 'GL' not in m.text else None)
        g.goto('file://' + ROOT + '/game/saves/demo/aldria_saves.html'); shot = lambda n: out and g.screenshot(path=f'{out}/{w}_{n}.png')
        T = lambda t: g.get_by_role('tab', name=t, exact=True).click(); B = lambda t: g.get_by_role('button', name=t).first.click()
        g.wait_for_timeout(2500); shot('1_heroes'); ok(g.locator('.asv-hero').count() == 12, name + ' ตัวละครไม่ครบ')
        if touch: ok(g.evaluate("[...document.querySelectorAll('.asv button,.asv select')].filter(e=>e.offsetParent&&!e.matches('.asv-cell')&&(e.getBoundingClientRect().height<43)).length") == 0, name + ' ปุ่มเล็กไป')
        g.locator('.asv-hero').nth(3).click(); g.locator('.asv-foot .go').click(); g.wait_for_timeout(250); shot('2_stash')
        g.locator('.asv-trays button').last.click(); n0 = g.evaluate('V.stash.count'); ok(n0 == 288, f'{name} คลัง {n0}')
        cdp = c.new_cdp_session(g)
        if touch: cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        t = g.evaluate(SCROLL); print(f'  {name} เลื่อน 288 ชิ้น' + (' หน่วง CPU 4 เท่า' if touch else '') + f': เฟรมกลาง {t[0]:.1f} ms ช้าสุด 5% {t[1]:.1f} ms'); ok(t[3] == 288 and t[4] > 0 and t[1] < 34, f'{name} เลื่อนไม่ลื่น {t}')
        if touch: cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
        g.locator('button.asv-cell[data-from=stash]').nth(5).click(); g.wait_for_timeout(120); shot('3_item'); B('หยิบเข้ากระเป๋า'); ok(g.evaluate('V.stash.count') == 287, name + ' หยิบทีละชิ้น')
        ok('null' not in g.evaluate('document.body.innerText.toLowerCase()'), name + ' มีคำว่า null')
        g.locator('input[type=search]').fill('ตำนาน'); g.wait_for_timeout(120); shot('4_search'); ok(g.evaluate("[...document.querySelectorAll('button.asv-cell[data-from=stash]')].every(e=>V.stash.find(+e.dataset.id).rar===3||V.stash.match(V.stash.find(+e.dataset.id),'ตำนาน'))&&document.querySelector('button.asv-cell[data-from=stash]')!==null"), name + ' ค้นหา'); g.locator('input[type=search]').fill('')
        g.locator('.asv-trays button').nth(1).click(); B('ชื่อกับสี'); g.locator('.asv-box input').fill('ของดี <b>'); g.locator('.asv-dots button').nth(4).click(); shot('5_tab'); B('บันทึก'); ok(g.evaluate('V.stash.tabs[1].name') == 'ของดี <b>', name + ' ตั้งชื่อแท็บ')
        T('โค้ดบิ้ว'); shot('6_build'); T('สำรองเซฟ'); g.wait_for_timeout(100); shot('7_backup')
        with g.expect_download() as d: B('บันทึกเป็นไฟล์')
        f = d.value.path(); before = g.evaluate('V.exportAll().length'); g.locator('#lab button[data-do=wipe]').click(); ok(g.evaluate('V.heroes().length') == 0, name + ' ล้าง'); T('สำรองเซฟ'); g.locator('input[type=file]').set_input_files(str(f)); g.wait_for_timeout(200); shot('8_import'); g.locator('.asv-box .go').click(); ok(g.evaluate('V.heroes().length') == 12 and g.evaluate('V.stash.count') == 287, name + ' นำเข้าไฟล์')
        T('ตัวละคร'); B('ลบ'); shot('9_delete'); g.locator('.asv-box .warn').click(); ok(g.locator('.asv-box .warn').is_disabled(), name + ' ปุ่มลบชั้นสองต้องรอ'); g.wait_for_timeout(800); g.locator('.asv-box .warn').click(); ok(g.evaluate('V.heroes().length') == 11, name + ' ลบ')
        for i in range(4): g.locator('#lab button[data-do=crash]').click(); ok(g.evaluate('V.heroes().length') in (0, 11) and g.locator('.asv-hero').count() >= 11, name + ' หลังปิดกลางเซฟ')
        g.locator('#lab button[data-do=old]').click(); ok(g.evaluate('V.heroes()[0].level') == 47, name + ' เซฟเดิม'); g.reload(); g.wait_for_timeout(500); ok(g.evaluate('V.heroes()[0].level') == 47, name + ' โหลดหน้าใหม่')
        ok(g.evaluate('document.documentElement.scrollWidth<=innerWidth'), name + ' หน้าล้นจอ')
        for e in er[:5]: bad += 1; print('  ', name, 'ERROR', e)
        c.close()
    # หน้าวางแผนบิ้วจริง: รหัสจากเกมใส่ได้ และรหัสจากหน้านั้นใส่ในเกมได้
    g = b.new_page(); g.goto('file://' + ROOT + '/game/saves/demo/aldria_saves.html'); g.wait_for_timeout(800); mine = g.evaluate("(()=>{V.pick(V.heroes().sort((a,b)=>b.level-a.level)[0].id);return [V.buildCode(),V.live.gems,V.live.nodes.length,V.live.sin]})()")
    q = b.new_page(); q.goto('file://' + ROOT + '/design/planner/aldria_planner.html'); q.wait_for_timeout(500); q.evaluate("c=>{document.getElementById('code').click();document.getElementById('codein').value=c;document.getElementById('load').click();document.getElementById('code').click()}", mine[0]); err = q.evaluate("document.getElementById('loaderr').textContent"); code = q.evaluate("document.getElementById('codeout').value")
    r = g.evaluate('c=>V.readBuild(c)', code); ok(not err and r['ok'] and r['build']['gems'] == mine[1] and len(r['build']['nodes']) == mine[2] and r['build']['sin'] == mine[3], 'โค้ดบิ้วกับหน้าวางแผน ' + err); b.close()
print('หน้าทดลองผ่านทุกจอ' if not bad else f'{bad} ข้อไม่ผ่าน'); sys.exit(1 if bad else 0)
