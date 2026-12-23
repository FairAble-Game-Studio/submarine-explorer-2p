import sys; sys.path.insert(0, '/workspace/submarine-explorer-2p/test')
from h import *
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b); p = await page(c, FILE); await asyncio.sleep(2)
        await p.screenshot(path='/tmp/menu.png')
        await p.evaluate("__sub.S.gm=2;__sub.startGame('1p',1,2)"); await asyncio.sleep(2)
        await p.screenshot(path='/tmp/play.png')
        print(await st(p)); print('ERR', ERR)
asyncio.run(main())
