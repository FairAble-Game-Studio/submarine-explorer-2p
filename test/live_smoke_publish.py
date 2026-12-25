import asyncio, json, sys, time
sys.path.insert(0, '/workspace/submarine-explorer-2p/test')
from h import *
FAILED = []
async def main():
    t0 = time.time()
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b); p = await c.new_page()
        p.on('pageerror', lambda e: ERR.append(('page', str(e)[:400])))
        p.on('console', lambda m: ERR.append((m.type, m.text[:300])) if m.type in ('error', 'warning') and 'GPU stall' not in m.text and 'GL Driver' not in m.text else None)
        p.on('request', lambda r: REQ.append(r.url))
        p.on('requestfailed', lambda r: FAILED.append((r.url, r.failure)))
        resp = await p.goto(LIVE); await p.wait_for_function('window.__sub', timeout=30000); await asyncio.sleep(2)
        out = {'status': resp.status, 'title': await p.title()}
        out['beginner_visible'] = await p.locator('#bTut').is_visible()
        out['beginner_text'] = (await p.locator('#bTut').inner_text()).strip()
        out['modes'] = [(await x.inner_text()).strip() for x in await p.locator('#gm button').all()]
        out['modes_visible'] = [await x.is_visible() for x in await p.locator('#gm button').all()]
        out['maps'] = [(await x.inner_text()).strip().replace('\n', ' ') for x in await p.locator('#maps button, #maps > *').all()]
        out['subs'] = [(await x.inner_text()).strip().replace('\n', ' ') for x in await p.locator('#subs button, #subs > *').all()]
        await p.screenshot(path='/workspace/submarine-explorer-2p/test/publish_menu.png')
        await p.locator('#bStart').tap(); await asyncio.sleep(4)
        info = await p.evaluate("""() => { const cs=[...document.querySelectorAll('canvas')]; const c=cs.find(c=>c.width>0);
          if(!c) return {canvas:false};
          const r=c.getBoundingClientRect();
          const gl=c.getContext('webgl2')||c.getContext('webgl');
          return {canvas:true, n:cs.length, w:c.width, h:c.height, rect:[r.width,r.height], visible: r.width>0 && r.height>0 && getComputedStyle(c).display!=='none'}; }""")
        out['canvas'] = info
        try: out['state'] = await st(p)
        except Exception as e: out['state'] = 'n/a: ' + str(e)[:100]
        await p.screenshot(path='/workspace/submarine-explorer-2p/test/publish_1p.png')
        await asyncio.sleep(2)
        ext = sorted(set(u for u in REQ if not u.startswith('https://fairable-game-studio.github.io/') and not u.startswith('blob:') and not u.startswith('data:')))
        out['requests'] = len(REQ); out['external'] = ext; out['failed'] = FAILED; out['errors'] = ERR
        out['secs'] = round(time.time() - t0, 1)
        print(json.dumps(out, ensure_ascii=False, indent=1, default=str))
        await b.close()
asyncio.run(main())
