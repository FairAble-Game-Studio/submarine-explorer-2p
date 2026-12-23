import asyncio, json, os
from playwright.async_api import async_playwright
D = '/workspace/submarine-explorer-2p/'
FILE = 'file://' + D + 'index.html'
LIVE = 'https://fairable-game-studio.github.io/submarine-explorer-2p/'
UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36'
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox']
ERR = []; REQ = []
async def launch(pw): return await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
async def ctx(b, w=390, h=844, dpr=1, mobile=True): return await b.new_context(viewport={'width': w, 'height': h}, has_touch=mobile, is_mobile=mobile, user_agent=UA if mobile else None, device_scale_factor=dpr)
async def page(c, url, name='p'):
    p = await c.new_page()
    p.on('pageerror', lambda e: ERR.append((name, 'page', str(e)[:400])))
    p.on('console', lambda m: ERR.append((name, m.type, m.text[:300])) if m.type in ('error', 'warning') and 'GPU stall' not in m.text and 'GL Driver' not in m.text else None)
    p.on('request', lambda r: REQ.append(r.url))
    await p.goto(url); await p.wait_for_function('window.__sub', timeout=60000); return p
class Touch:
    def __init__(s, p): s.p = p; s.c = None; s.t = {}
    async def _s(s, ty, pts):
        if not s.c: s.c = await s.p.context.new_cdp_session(s.p)
        await s.c.send('Input.dispatchTouchEvent', {'type': ty, 'touchPoints': pts})
    async def down(s, i, x, y): s.t[i] = (x, y); await s._s('touchStart', [{'x': x, 'y': y, 'id': i}])
    async def move(s, i, x, y): s.t[i] = (x, y); await s._s('touchMove', [{'x': x, 'y': y, 'id': i}])
    # touchEnd releases the listed points only, so other fingers stay held (true multi-touch)
    async def up(s, i):
        x, y = s.t.pop(i, (0, 0)); await s._s('touchEnd', [{'x': x, 'y': y, 'id': i}])
st = lambda p: p.evaluate('__sub.st()')
async def mid(p, sel):
    b = await p.locator(sel).bounding_box(); return (b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
