# usage: online.py [url]   two browser contexts over Supabase Realtime
import sys; sys.path.insert(0, '/workspace/submarine-explorer-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
async def wait(p, js, t=20):
    try: await p.wait_for_function(js, timeout=t * 1000); return True
    except Exception: return False
REM = lambda slot: f"__sub.G.P.find(q=>q.slot=={slot})"
async def sample(p, slot, secs):
    return await p.evaluate(f"""new Promise(res=>{{const L=[];const t0=performance.now();function f(){{const q={REM(slot)};if(q)L.push([q.x,q.y,q.z]);if(performance.now()-t0<{secs * 1000})requestAnimationFrame(f);else res(L)}}requestAnimationFrame(f)}})""")
def backwards(L):
    # direction of travel from a smoothed window; count frames moving against it
    n = b = 0
    for i in range(6, len(L)):
        dx, dz = L[i][0] - L[i - 1][0], L[i][2] - L[i - 1][2]
        wx, wz = L[i - 1][0] - L[i - 6][0], L[i - 1][2] - L[i - 6][2]; w = (wx * wx + wz * wz) ** .5
        if w > 1.0: n += 1; b += (dx * wx + dz * wz) / w < -0.02
    return b, n
async def main():
    async with async_playwright() as pw:
        b1 = await launch(pw); b2 = await launch(pw); ca = await ctx(b1, 390, 844); cb = await ctx(b2, 844, 390)
        a = await page(ca, URL, 'host'); await asyncio.sleep(1)
        await a.evaluate("__sub.S.sub[0]=3;__sub.S.gm=2;__sub.S.map=0")
        await a.click('#players button[data-p="3"]'); await a.click('#bStart'); await a.click('#bMake')
        ok('room created', await wait(a, "/^[A-Z0-9]{4}$/.test(document.querySelector('#lbCode').textContent)&&__sub.NET.joined", 25))
        code = await a.evaluate('__sub.NET.code'); print('room', code)
        g = await page(cb, URL + '?room=' + code, 'guest')
        ok('guest joins via ?room= link', await wait(a, '__sub.NET.ros.length==2', 25) and await wait(g, '__sub.NET.slot==1', 15))
        await asyncio.sleep(0.8); await a.screenshot(path=D + 'test/online_lobby.png')
        await a.click('#lbStart')
        ok('both start online game', await wait(g, "__sub.G.state=='play'&&__sub.G.P.length==2", 15) and await wait(a, "__sub.G.state=='play'&&__sub.G.P.length==2", 5))
        await asyncio.sleep(1)
        ok('host submarine choice synced to guest', await g.evaluate(REM(0) + '.sub') == 3, await g.evaluate(REM(0) + '.sub'))
        # host swims forward: smooth remote on guest
        await a.evaluate("(()=>{const q=__sub.G.P[0];q.x=0;q.z=300;q.y=-30;q.yaw=0.3;q.camReset=true})()"); await asyncio.sleep(1.5)
        await a.keyboard.down('ArrowUp'); L = await sample(g, 0, 6); await a.keyboard.up('ArrowUp'); await asyncio.sleep(0.8)
        r = backwards(L); ok('remote host motion on guest: 0 backward frames', r[0] == 0 and r[1] > 15, r)
        x = [q for q in await st(a) if q['slot'] == 0][0]; y = [q for q in await st(g) if q['slot'] == 0][0]
        ok('sub position synced', abs(x['x'] - y['x']) + abs(x['z'] - y['z']) < 25, round(abs(x['x'] - y['x']) + abs(x['z'] - y['z']), 1))
        # guest exits submarine and swims
        await g.evaluate("__sub.exitSub(__sub.G.P.find(q=>q.local))")
        ok('guest diver exit synced (out + parked sub)', await wait(a, f"{REM(1)}.out && !!{REM(1)}.pk", 6))
        await asyncio.sleep(0.5)
        await g.keyboard.down('ArrowUp'); L = await sample(a, 1, 5); await g.keyboard.up('ArrowUp'); await asyncio.sleep(0.8)
        r = backwards(L); ok('swimming diver guest seen by host: 0 backward frames', r[0] == 0 and r[1] > 15, r)
        x = [q for q in await st(g) if q['slot'] == 1][0]; y = [q for q in await st(a) if q['slot'] == 1][0]
        ok('diver position synced', abs(x['x'] - y['x']) + abs(x['z'] - y['z']) < 6, round(abs(x['x'] - y['x']) + abs(x['z'] - y['z']), 2))
        ok('parked submarine position synced', await a.evaluate(f"Math.hypot({REM(1)}.pk.x-{REM(1)}.pk.x,{REM(1)}.pk.z-{REM(1)}.pk.z)") == 0 and abs((await g.evaluate("__sub.G.P.find(q=>q.local).pk.x")) - (await a.evaluate(REM(1) + '.pk.x'))) < 0.1)
        await a.screenshot(path=D + 'test/online_diver_sync.png')
        await g.evaluate("(()=>{const q=__sub.G.P.find(q=>q.local);q.x=q.pk.x+4;q.z=q.pk.z+2;q.y=q.pk.y})()"); await asyncio.sleep(0.4)
        await g.evaluate("__sub.boardSub(__sub.G.P.find(q=>q.local))")
        ok('guest boards back -> synced', await wait(a, f"!{REM(1)}.out", 6))
        # treasure sync
        await a.evaluate("(()=>{const q=__sub.G.P[0],c=__sub.W.chests.find(c=>!c.got);window.TC=c.id;q.x=c.x;q.z=c.z;q.y=c.y+2})()")
        tcid = await a.evaluate("TC"); ok('treasure pickup synced to guest', await wait(g, f"__sub.W.chests[{tcid}].got==1", 6))
        # combat sync: guest kills enemy
        eid = await g.evaluate("(()=>{const e=__sub.EN.find(e=>!e.dead&&e.ty==0);return e?e.id:-1})()")
        await g.evaluate(f"(()=>{{const q=__sub.G.P.find(q=>q.local),e=__sub.EN.find(e=>e.id=={eid});for(const o of __sub.EN)if(o!==e){{o.dead=1;o.respT=1e9;o.o.visible=false}};q.x=e.x;q.z=e.z+90;q.y=e.y;q.yaw=0;q.pitch=0;q.spd=0;e.fireT=99;e.hp=20;window.TE=e}})()")
        await asyncio.sleep(0.5)
        hold = "(()=>{const q=__sub.G.P.find(q=>q.local);if(!TE.dead){q.x=TE.x;q.z=TE.z+70;q.y=TE.y;q.yaw=0;q.pitch=0}return true})()"
        await g.evaluate(hold); await g.evaluate("(()=>{const q=__sub.G.P.find(q=>q.local);q.btn.torp=true})()")
        for _ in range(16):
            await asyncio.sleep(0.5); await g.evaluate(hold)
            if await g.evaluate('TE.dead>0'): break
        await g.evaluate("(()=>{const q=__sub.G.P.find(q=>q.local);q.btn.torp=false})()")
        r = await wait(g, 'TE.dead>0', 8); r2 = await wait(a, f"__sub.EN.find(e=>e.id=={eid}).dead>0", 6)
        ok('enemy kill by guest synced to host', r and r2, (r, r2, eid))
        await asyncio.sleep(5.5)
        # guest closes -> auto rejoin
        s0 = [q for q in await st(g) if q['slot'] == 1][0]
        await g.close(); await asyncio.sleep(3)
        g = await page(cb, URL, 'guest2'); r = await wait(g, "__sub.G.state=='play'&&__sub.G.P.length==2", 30); await asyncio.sleep(1.5)
        s1 = [q for q in await st(g) if q['slot'] == 1] if r else []
        ok('guest auto-rejoin, no typing', r and s1 and s1[0]['score'] == s0['score'] and abs(s1[0]['x'] - s0['x']) < 30, (s0['score'], s1 and (s1[0]['score'], round(s1[0]['x'] - s0['x']))))
        ok('same room code after rejoin', await g.evaluate('__sub.NET.code') == code)
        ok('rejoin restored diver/sub choice', s1 and s1[0]['sub'] == s0['sub'])
        # host closes -> guest becomes host; old host returns
        await a.close(); r = await wait(g, '__sub.NET.isHost', 40); ok('host migration', r)
        a = await page(ca, URL, 'host2'); r = await wait(a, "__sub.G.state=='play'&&__sub.G.P.length==2", 30)
        ok('old host auto-rejoins as player', r and not await a.evaluate('__sub.NET.isHost'), await a.evaluate('__sub.NET.slot'))
        await asyncio.sleep(1.5); ok('back in one room', await g.evaluate('__sub.NET.ros.length') == 2 and await g.evaluate('__sub.G.P.length') == 2, (await g.evaluate('__sub.NET.ros.length'), await g.evaluate('__sub.G.P.length')))
        # leaving on purpose clears memory
        await a.evaluate('__sub.goMenu()'); ok('leave clears memory', await a.evaluate("!localStorage.sub2p_rejoin_v1"))
        await asyncio.sleep(2); ok('peer removed after leave', await g.evaluate('__sub.G.P.length') == 1, await g.evaluate('__sub.G.P.length'))
        # lone player comes back to same room
        await asyncio.sleep(5); await g.close(); await asyncio.sleep(1)
        g = await page(cb, URL, 'guest3'); r = await wait(g, "__sub.G.state=='play'", 45)
        ok('lone player reopens same room', r and await g.evaluate('__sub.NET.code') == code)
        await b1.close(); await b2.close(); print('ERR', ERR[:10]); print('failures', bad + len(ERR))
asyncio.run(main())
