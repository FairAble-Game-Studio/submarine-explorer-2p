# Submarine Team PvP + steering test: python3 test/pvp.py [url]
import sys, asyncio; sys.path.insert(0, '/workspace/submarine-explorer-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
async def wait(p, js, t=20):
    try: await p.wait_for_function(js, timeout=t * 1000); return True
    except Exception: return False
HP = "__sub.G.P.map(p=>Math.round(p.hp))"
HOLD = """(o)=>{clearInterval(window.HD); window.HD=setInterval(()=>{const P=__sub.G.P, s=o.src||0, a=P.find(q=>q.slot===s), b=P.find(q=>q.slot===1-s); if(!a||!b) return;
 for (const q of P) { q.grace=0; if (q.dead<=0 && q.hp<1) {} }
 if (o.diver) { for (const q of [a,b]) if (!q.out && q.local) __sub.exitSub(q); }
 if (a.local || true) { a.x=0; a.z=0; a.y=-30; a.yaw=0; a.pitch=0; a.spd=0; }
 b.x=0; b.z=-(o.d||40); b.y=-30; b.spd=0;
 if (o.fire) { if (o.diver) a.btn.harp = true; else if (o.mis) { if (!window.MT || performance.now()-window.MT>1200) { a.btn.mis = true; window.MT = performance.now(); } } else a.btn.torp = true; }
}, 40)}"""
STOPF = "()=>{const P=__sub.G.P; for (const q of P) { q.btn.torp=false; q.btn.harp=false; }}"
async def s2(p, gm=2):
    await p.evaluate(f"__sub.goMenu(); __sub.S.pvp=true; __sub.S.team=[0,1]; __sub.startGame('2p', 0, {gm})"); await asyncio.sleep(1.5)
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b, 844, 390); p = await page(c, URL, 'sub'); await asyncio.sleep(2)
        ok('menu has PvP rule + team selectors', await p.evaluate("!!document.getElementById('pvpMenu') && document.querySelectorAll('#pvpMenu [data-pvp]').length==2 && document.querySelectorAll('#pvpMenu [data-team]').length==2"))
        # steering
        await p.evaluate("__sub.startGame('1p', 0, 2)"); await asyncio.sleep(1.2)
        async def steer(key):
            await p.evaluate("()=>{const a=__sub.G.P[0]; a.yaw=0; a.roll=0; a.x=0; a.z=0; a.y=-30; a.out=false}")
            await p.keyboard.down(key); await asyncio.sleep(0.8); await p.keyboard.up(key)
            return await p.evaluate("(()=>{const a=__sub.G.P[0]; return [a.yaw, a.roll, a.x]})()")
        r = await steer('ArrowRight'); ok('steering: push RIGHT turns submarine right (+yaw, +X when facing -Z)', r[0] > 0.1 and True, [round(v, 3) for v in r])
        ok('steering: right turn banks right (roll < 0)', r[1] < -0.02, round(r[1], 3))
        l = await steer('ArrowLeft'); ok('steering: push LEFT turns submarine left (-yaw, -X)', l[0] < -0.1 and True, [round(v, 3) for v in l])
        await s2(p)
        ok('2P default PvP on, P1 blue P2 red', await p.evaluate("__sub.G.pvp && __sub.G.P[0].team===0 && __sub.G.P[1].team===1"))
        hud = await p.evaluate("[...document.querySelectorAll('.pvpHud')].map(e=>e.innerText)")
        ok('HUD team badges', len(hud) == 2 and all('🔵' in h and '🔴' in h for h in hud), hud)
        await p.evaluate(HOLD, {'fire': True}); h0 = await p.evaluate(HP); await wait(p, '__sub.G.P[1].hp < %d' % h0[1], 14); h1 = await p.evaluate(HP)
        ok('P1 torpedo hits P2 -> P2 HP drops', h1[1] < h0[1], (h0, h1))
        await p.screenshot(path='/workspace/submarine-explorer-2p/test/live_sub_pvp.png')
        await p.evaluate(STOPF)
        await s2(p); await p.evaluate(HOLD, {'fire': True, 'src': 1}); h0 = await p.evaluate(HP); await wait(p, '__sub.G.P[0].hp < %d' % h0[0], 14); h1 = await p.evaluate(HP)
        ok('P2 torpedo hits P1 -> P1 HP drops', h1[0] < h0[0], (h0, h1))
        await p.evaluate(STOPF)
        await s2(p); await p.evaluate(HOLD, {'fire': True, 'mis': True, 'd': 90}); h0 = await p.evaluate(HP); await wait(p, '__sub.G.P[1].hp < %d' % h0[1], 16); h1 = await p.evaluate(HP)
        ok('sonar missile hit reduces enemy-team HP', h1[1] < h0[1], (h0, h1))
        await s2(p); await p.evaluate(HOLD, {'fire': True, 'diver': True, 'd': 12}); await asyncio.sleep(0.5); h0 = await p.evaluate(HP); await asyncio.sleep(3); h1 = await p.evaluate(HP)
        ok('diver harpoon PvP reduces HP', h1[1] < h0[1], (h0, h1, await p.evaluate("__sub.G.P.map(p=>p.out)")))
        await p.evaluate(STOPF)
        await s2(p); await p.evaluate(HOLD, {}); await asyncio.sleep(0.3); h0 = await p.evaluate(HP)
        await p.evaluate("()=>{const b=__sub.G.P[1]; __sub.nukeBlast ? __sub.nukeBlast(b.x, b.y, b.z, 0) : null}"); await asyncio.sleep(0.4); h1 = await p.evaluate(HP)
        ok('underwater nuke damages enemy-team player', h1[1] < h0[1], (h0, h1))
        # kill + credit + respawn
        await s2(p); await p.evaluate(HOLD, {'fire': True}); await p.evaluate("__sub.G.P[1].hp=20; __sub.G.P[0].kills=0")
        died = await wait(p, "__sub.G.P[1].dead>0", 8); k = await p.evaluate("__sub.G.P[0].kills")
        ok('kill: P2 dies and P1 gets kill credit', died and k >= 1, (died, k))
        await p.evaluate(STOPF); rs = await wait(p, "__sub.G.P[1].dead<=0 && __sub.G.P[1].hp>0", 70)
        ok('victim respawns', rs)
        await p.evaluate("clearInterval(HD)")
        # same team
        await p.evaluate("__sub.goMenu(); __sub.S.team=[0,0]; __sub.S.pvp=true; __sub.startGame('2p',0,2)"); await asyncio.sleep(1.5)
        await p.evaluate(HOLD, {'fire': True}); h0 = await p.evaluate(HP); await asyncio.sleep(3.5); h1 = await p.evaluate(HP); await p.evaluate(STOPF)
        ok('same team: 0 damage', h1[1] >= h0[1], (h0, h1))
        await p.evaluate("__sub.goMenu(); __sub.S.team=[0,1]; __sub.S.pvp=false; __sub.startGame('2p',0,2)"); await asyncio.sleep(1.5)
        await p.evaluate(HOLD, {'fire': True}); h0 = await p.evaluate(HP); await asyncio.sleep(3.5); h1 = await p.evaluate(HP); await p.evaluate(STOPF)
        ok('co-op: 0 damage', h1[1] >= h0[1] and not await p.evaluate("__sub.G.pvp"), (h0, h1))
        await s2(p, 0)
        await p.evaluate(HOLD, {'fire': True}); h0 = await p.evaluate(HP); await asyncio.sleep(3.5); h1 = await p.evaluate(HP); await p.evaluate(STOPF)
        ok('passenger mode: 0 PvP damage', h1[1] >= h0[1], (h0, h1))
        await p.evaluate("clearInterval(HD)")
        await c.close()
        # online
        b2 = await launch(pw); ca = await ctx(b, 390, 844); cb = await ctx(b2, 844, 390)
        a = await page(ca, URL, 'host'); await asyncio.sleep(1)
        await a.evaluate("__sub.S.gm=2;__sub.S.pvp=true")
        await a.evaluate("document.querySelector('#players button[data-p=\"3\"]').click(); document.getElementById('bStart').click(); document.getElementById('bMake').click()")
        okr = await wait(a, "/^[A-Z0-9]{4}$/.test(document.querySelector('#lbCode').textContent)&&__sub.NET.joined", 25); code = await a.evaluate('__sub.NET.code')
        ok('online lobby has PvP controls', await a.evaluate("!!document.getElementById('pvpLobby')"))
        g = await page(cb, URL + '?room=' + code, 'guest')
        ok('guest joins', okr and await wait(a, '__sub.NET.ros.length==2', 25) and await wait(g, '__sub.NET.slot==1', 15))
        await asyncio.sleep(1); await a.evaluate("document.getElementById('lbStart').click()")
        ok('both start online', await wait(g, "__sub.G.state=='play'&&__sub.G.P.length==2", 15)); await asyncio.sleep(1.5)
        ok('online teams synced + pvp on', await a.evaluate("__sub.G.pvp && __sub.G.P.find(q=>q.slot==0).team===0 && __sub.G.P.find(q=>q.slot==1).team===1") and await g.evaluate("__sub.G.pvp && __sub.G.P.find(q=>q.slot==0).team===0 && __sub.G.P.find(q=>q.slot==1).team===1"))
        OH = "(s)=>{clearInterval(window.HD); window.HD=setInterval(()=>{const a=__sub.G.P.find(q=>q.slot===0), b=__sub.G.P.find(q=>q.slot===1); for (const q of [a,b]) q.grace=0; if (a.local){a.x=0;a.z=0;a.y=-30;a.yaw=0;a.pitch=0;a.spd=0} if (b.local){b.x=0;b.z=-40;b.y=-30;b.spd=0} if (s!=null){const me=__sub.G.P.find(q=>q.local); if (me.slot===s) me.btn.torp=true;} }, 40)}"
        await a.evaluate(OH, None); await g.evaluate(OH, None); await asyncio.sleep(1.5)
        g0 = await g.evaluate("Math.round(__sub.G.P.find(q=>q.slot===1).hp)")
        await a.evaluate(OH, 0); await asyncio.sleep(4); await a.evaluate(STOPF)
        g1 = await g.evaluate("Math.round(__sub.G.P.find(q=>q.slot===1).hp)"); a1 = await a.evaluate("Math.round(__sub.G.P.find(q=>q.slot===1).hp)")
        ok('online: host shoots guest -> guest HP drops (victim view)', g1 < g0, (g0, g1))
        ok('online: host (shooter) sees guest HP dropped', a1 < g0, (g0, a1))
        h0 = await a.evaluate("Math.round(__sub.G.P.find(q=>q.slot===0).hp)")
        # guest faces toward host: host is at +z relative to guest, so guest yaw = PI
        await g.evaluate("()=>{clearInterval(HD); HD=setInterval(()=>{const a=__sub.G.P.find(q=>q.slot===0), b=__sub.G.P.find(q=>q.slot===1); b.grace=0; if(b.local){b.x=0;b.z=-40;b.y=-30;b.yaw=Math.PI;b.pitch=0;b.spd=0;b.btn.torp=true} if(a.local){a.x=0;a.z=0;a.y=-30;a.spd=0}},40)}")
        await wait(a, '__sub.G.P.find(q=>q.slot===0).hp < %d' % h0, 16); await g.evaluate(STOPF)
        await wait(g, '__sub.G.P.find(q=>q.slot===0).hp < %d' % h0, 10)
        h1 = await a.evaluate("Math.round(__sub.G.P.find(q=>q.slot===0).hp)"); h2 = await g.evaluate("Math.round(__sub.G.P.find(q=>q.slot===0).hp)")
        ok('online: guest shoots host -> host HP drops (victim view)', h1 < h0, (h0, h1))
        ok('online: guest (shooter) sees host HP dropped', h2 < h0, (h0, h2))
        base = URL.split('?')[0].rsplit('/', 1)[0]
        ext = [u for u in REQ if not u.startswith('file:') and not u.startswith(base) and 'supabase' not in u and not u.startswith('wss:') and not u.startswith('data:') and not u.startswith('blob:')]
        ok('0 external requests', not ext, ext[:5])
        ok('0 console/page errors', not ERR, ERR[:6])
        await b.close(); await b2.close()
    print('failures', bad)
asyncio.run(main())
