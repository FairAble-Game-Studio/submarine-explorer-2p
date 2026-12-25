import sys, asyncio; sys.path.insert(0, '/workspace/submarine-explorer-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
async def wait(p, js, t=15):
    try: await p.wait_for_function(js, timeout=t * 1000); return True
    except Exception: return False
async def tapc(p, sel):
    await p.locator(sel).first.dispatch_event('pointerdown', {'pointerId': 77}); await asyncio.sleep(0.4)
VIS = lambda sel: f"(()=>{{const e=document.querySelector('{sel}'); return !!e && e.style.display!=='none'}})()"
TXT = lambda sel: f"(()=>{{const e=document.querySelector('{sel}'); return e ? e.textContent : ''}})()"
SETUP2 = """()=>{const P=__sub.G.P, a=P.find(q=>q.slot===0), b=P.find(q=>q.slot===1);
 if (b.ride>=0) __sub.rideLeave(b); a.out=false; a.pk=null; a.x=0; a.z=0; a.y=-30; a.yaw=0; a.spd=0;
 if (!b.out) __sub.exitSub(b); b.x=a.x+9; b.z=a.z+4; b.y=a.y; b.o2=40; a.grace=b.grace=60;}"""
async def main():
    async with async_playwright() as pw:
        br = await launch(pw); c = await ctx(br, 844, 390); p = await page(c, URL, 'sub'); await asyncio.sleep(1.5)
        await p.evaluate("__sub.startGame('2p', 0, 2)"); await asyncio.sleep(1.5)
        await p.evaluate(SETUP2); await asyncio.sleep(0.6)
        print('DBG', await p.evaluate("[...document.querySelectorAll('.rideGo')].map(e=>[e.parentElement.id,e.style.display,e.textContent])"), await p.evaluate("__sub.G.P.map(q=>[q.slot,q.out,q.ride,q.x,q.z,q.y])"))
        ok('2P: P2 swimming near P1 sub sees 🚤 ขึ้นเรือของ P1', await p.evaluate(VIS('#pane1 .rideGo')) and 'ขึ้นเรือของ P1' in await p.evaluate(TXT('#pane1 .rideGo')), await p.evaluate(TXT('#pane1 .rideGo')))
        await tapc(p, '#pane1 .rideGo')
        ok('2P: P2 boards P1 sub', await p.evaluate("__sub.G.P.find(q=>q.slot===1).ride") == 0)
        await asyncio.sleep(0.3)
        ok('2P: passenger badge 🚤 นั่งเรือของ P1', 'นั่งเรือของ P1' in await p.evaluate(TXT('#pane1 .rideB')), await p.evaluate(TXT('#pane1 .rideB')))
        ok('2P: pilot badge 👥 เพื่อนอยู่บนเรือ', 'เพื่อนอยู่บนเรือ' in await p.evaluate(TXT('#pane0 .rideB')), await p.evaluate(TXT('#pane0 .rideB')))
        await p.evaluate("()=>{const a=__sub.G.P.find(q=>q.slot===0); window.FL=setInterval(()=>{a.z-=20/30; a.y-=3/30; a.vz=-20; a.vy=-3; a.spd=20},33)}")
        await asyncio.sleep(2.5); await p.evaluate("clearInterval(FL)")
        d = await p.evaluate("(()=>{const a=__sub.G.P.find(q=>q.slot===0), b=__sub.G.P.find(q=>q.slot===1); return [Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z), a.z, b.o2, b.ride]})()")
        ok('2P: P2 rides along as P1 drives/dives', d[0] < 2 and d[1] < -3 and d[3] == 0, [round(v, 1) for v in d])
        ok('2P: oxygen refilled to 100% while aboard', d[2] >= 99.9, d[2])
        await p.screenshot(path='/workspace/submarine-explorer-2p/test/live_ride.png')
        ok('2P: exit button 🤿 ออกจากเรือเพื่อน', await p.evaluate(VIS('#pane1 .rideExit')) and 'ออกจากเรือเพื่อน' in await p.evaluate(TXT('#pane1 .rideExit')))
        await tapc(p, '#pane1 .rideExit')
        s = await p.evaluate("(()=>{const a=__sub.G.P.find(q=>q.slot===0), b=__sub.G.P.find(q=>q.slot===1); return [b.ride, b.out, Math.hypot(a.x-b.x,a.z-b.z)]})()")
        ok('2P: P2 exits back to swimming beside P1 sub', s[0] == -1 and s[1] and s[2] < 15, [round(v, 1) if isinstance(v, float) else v for v in s])
        await c.close()
        b1 = await launch(pw); b2 = await launch(pw); ca = await ctx(b1, 844, 390); cb = await ctx(b2, 844, 390)
        a = await page(ca, URL, 'host'); await asyncio.sleep(1)
        await a.evaluate("__sub.S.gm=2;__sub.S.map=0")
        await a.click('#players button[data-p="3"]'); await a.click('#bStart'); await a.click('#bMake')
        ok('online: room created', await wait(a, "/^[A-Z0-9]{4}$/.test(document.querySelector('#lbCode').textContent)&&__sub.NET.joined", 25))
        code = await a.evaluate('__sub.NET.code'); g = await page(cb, URL + '?room=' + code, 'guest')
        ok('online: guest joins', await wait(a, '__sub.NET.ros.length==2', 25)); await asyncio.sleep(0.8); await a.click('#lbStart')
        ok('online: both start', await wait(g, "__sub.G.state=='play'&&__sub.G.P.length==2", 15) and await wait(a, "__sub.G.state=='play'&&__sub.G.P.length==2", 15)); await asyncio.sleep(1)
        await a.evaluate("()=>{const q=__sub.G.P.find(q=>q.local); q.out=false; q.pk=null; q.x=0; q.z=0; q.y=-30; q.yaw=0; q.spd=0; q.grace=60}")
        await asyncio.sleep(0.8)
        await g.evaluate("()=>{const q=__sub.G.P.find(q=>q.local), h=__sub.G.P.find(q=>!q.local); if(!q.out) __sub.exitSub(q); window.GP=setInterval(()=>{const h=__sub.G.P.find(q=>!q.local); if(!q.out) __sub.exitSub(q); q.x=h.x+9; q.z=h.z+4; q.y=h.y; q.vx=q.vy=q.vz=0;},50); q.grace=60}")
        await asyncio.sleep(1.0); await g.evaluate("clearInterval(GP)")
        await asyncio.sleep(1.0)
        print('DBG2', await g.evaluate("__sub.G.P.map(q=>[q.slot,q.local,q.out,q.ride,q.x,q.z,q.y])"), await a.evaluate("__sub.G.P.map(q=>[q.slot,q.local,q.out,q.x,q.z,q.y])"), await g.evaluate("[...document.querySelectorAll('.rideGo')].map(e=>[e.parentElement.id,e.style.display,e.textContent])"))
        ok('online: guest swimming near host sub sees 🚤 ขึ้นเรือของ P1', await g.evaluate(VIS('#pane0 .rideGo')), await g.evaluate(TXT('#pane0 .rideGo')))
        await tapc(g, '#pane0 .rideGo')
        ok('online: guest boards host sub', await g.evaluate("__sub.G.P.find(q=>q.local).ride") == 0)
        ok('online: host sees guest ride synced (rd)', await wait(a, "__sub.G.P.find(q=>!q.local).ride===0", 8))
        await asyncio.sleep(0.3)
        ok('online: host badge 👥 เพื่อนอยู่บนเรือ', 'เพื่อนอยู่บนเรือ' in await a.evaluate(TXT('#pane0 .rideB')), await a.evaluate(TXT('#pane0 .rideB')))
        await a.evaluate("()=>{const a=__sub.G.P.find(q=>q.local); window.FL=setInterval(()=>{a.z-=20/30; a.y-=2/30},33)}")
        await asyncio.sleep(3); await a.evaluate("clearInterval(FL)")
        d = await g.evaluate("(()=>{const h=__sub.G.P.find(q=>!q.local), q=__sub.G.P.find(q=>q.local); return [Math.hypot(h.x-q.x,h.y-q.y,h.z-q.z), q.z]})()")
        ok('online: guest moves with host sub', d[0] < 15 and d[1] < -1.5, [round(v, 1) for v in d])
        await tapc(g, '#pane0 .rideExit')
        s = await g.evaluate("(()=>{const q=__sub.G.P.find(q=>q.local); return [q.ride, q.out]})()")
        ok('online: guest exits back to swimming', s[0] == -1 and s[1], s)
        ok('online: host sees guest ride cleared', await wait(a, "__sub.G.P.find(q=>!q.local).ride===-1", 8))
        # host disconnect/leave safety: host dies -> guest freed
        await g.evaluate("()=>{const q=__sub.G.P.find(q=>q.local), h=__sub.G.P.find(q=>!q.local); q.x=h.x+6; q.z=h.z+3; q.y=h.y}")
        await asyncio.sleep(0.8); await g.evaluate("__sub.rideBoard(__sub.G.P.find(q=>q.local))")
        ok('online: guest boards again', await g.evaluate("__sub.G.P.find(q=>q.local).ride") == 0)
        await a.evaluate("__sub.G.P.find(q=>q.local).dead=3")
        ok('online: host dies -> guest safely back swimming', await wait(g, "(()=>{const q=__sub.G.P.find(q=>q.local); return q.ride===-1 && q.out})()", 6))
        errs = [e for e in ERR if 'net::' not in e[2] and 'favicon' not in e[2]]
        ok('0 console/page errors', not errs, errs[:5])
        print('RESULT', 'ALL PASS' if not bad else f'{bad} FAIL')
asyncio.run(main())
