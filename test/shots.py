# usage: shots.py [url]  captures the 3 showcase screenshots (emulated phone, landscape)
import sys; sys.path.insert(0, '/workspace/submarine-explorer-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b, 844, 390); p = await page(c, URL); await asyncio.sleep(1.5)
        # explore: coral reef, diver swimming to a treasure chest, parked sub nearby
        await p.evaluate("__sub.startGame('1p',1,2)"); await asyncio.sleep(1)
        await p.evaluate("""(()=>{const q=__sub.G.P[0];const c=__sub.W.chests.filter(c=>!c.got).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0];
          q.out=true;q.pk={x:c.x-30,y:c.y+7,z:c.z-8,yaw:1.2};q.x=c.x+8;q.z=c.z+16;q.y=c.y+2.5;q.yaw=Math.atan2(c.x-q.x,-(c.z-q.z));q.camYaw=q.yaw;q.vx=0;q.vz=-2;q.camReset=true;__sub.doSonar(q)})()""")
        await asyncio.sleep(4.6); await p.screenshot(path=D + 'test/live_sub_explore.png')
        # combat: enemy sub ahead, torpedoes + missile in flight
        await p.evaluate("__sub.startGame('1p',0,1)"); await asyncio.sleep(1)
        await p.evaluate("""(()=>{const q=__sub.G.P[0];const e=__sub.EN.filter(e=>!e.dead&&e.ty==0)[0];q.x=e.x;q.z=e.z+55;q.y=e.y+4;q.x=e.x+14;q.yaw=0;q.pitch=-0.02;q.grace=60;q.camReset=true;q.btn.torp=true;q.msgT=0})()""")
        await asyncio.sleep(0.45); await p.evaluate("__sub.G.P[0].btn.torp=false;__sub.G.P[0].btn.mis=true")
        await asyncio.sleep(0.2)
        await p.screenshot(path=D + 'test/live_sub_combat.png')
        # 2p
        await p.evaluate("__sub.startGame('2p',1,2)"); await asyncio.sleep(1)
        await p.evaluate("""(()=>{const [a,b]=__sub.G.P;const cs=__sub.W.chests;const c=cs[3];a.x=c.x+3;a.z=c.z+42;a.y=c.y+8;a.yaw=Math.atan2(c.x-a.x,-(c.z-a.z));a.camReset=true;
           const d=cs[5];b.x=d.x-4;b.z=d.z+40;b.y=d.y+8;b.yaw=Math.atan2(d.x-b.x,-(d.z-b.z));b.camReset=true;a.msgT=0;b.msgT=0})()""")
        await asyncio.sleep(4.6); await p.screenshot(path=D + 'test/live_sub_2p.png')
        print('shots ok', ERR)
        await b.close()
asyncio.run(main())
