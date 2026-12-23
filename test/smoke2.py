import sys; sys.path.insert(0, '/workspace/submarine-explorer-2p/test')
from h import *
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b); p = await page(c, FILE); await asyncio.sleep(1)
        await p.evaluate("__sub.startGame('1p',1,0)"); await asyncio.sleep(1.5)
        await p.screenshot(path='/tmp/explore.png')
        await p.evaluate("__sub.exitSub(__sub.G.P[0])"); await asyncio.sleep(2)
        await p.screenshot(path='/tmp/diver.png')
        await p.evaluate("__sub.startGame('2p',0,2)"); await asyncio.sleep(2)
        await p.screenshot(path='/tmp/2p.png')
        print('ERR', ERR)
asyncio.run(main())
