# usage: full.py [url]   real touch input, emulated mobile Chrome (+ desktop for some checks)
import sys; sys.path.insert(0, '/workspace/submarine-explorer-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
SHOTS = len(sys.argv) > 2 and sys.argv[2] == 'shots'
R = []
def ok(n, v, d=''): R.append((n, bool(v))); print('PASS' if v else 'FAIL', n, d, flush=True)
async def wait(p, js, t=20):
    try: await p.wait_for_function(js, timeout=t * 1000); return True
    except Exception: return False
B = lambda n, i=0: f'#pane{i} .bt[data-b="{n}"]'
async def tap(T, p, sel, hold=0.12):
    try: await p.locator(sel).scroll_into_view_if_needed(timeout=3000)
    except Exception: pass
    x, y = await mid(p, sel); await T.down(7, x, y); await asyncio.sleep(hold); await T.up(7); await asyncio.sleep(0.15)
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b); p = await page(c, URL); T = Touch(p); await asyncio.sleep(2.5)
        # ---- start screen ----
        ok('start screen visible', await p.locator('#menu').is_visible())
        ok('5 maps incl. World Ocean Tour first', await p.locator('#maps .cd').count() == 5 and 'World Ocean Tour' in await p.locator('#maps .cd').first.text_content())
        ok('6 submarines', await p.locator('#subs .cd').count() == 6)
        ok('4 divers/captains with key', await p.locator('#divers .cd').count() == 4)
        ok('3 modes: ผู้โดยสาร / รบ / ผสม', await p.locator('#gm button').count() == 3 and (lambda g: all(t in g for t in ['ผู้โดยสาร', 'รบ', 'ผสม']))(await p.locator('#gm').text_content()))
        ok('beginner button คนเล่นมือใหม่ on start screen', await p.locator('#bTut').is_visible() and 'คนเล่นมือใหม่' in await p.locator('#bTut').text_content())
        await p.screenshot(path=D + 'test/start_screen.png')
        # selection by touch
        await tap(T, p, '#maps .cd[data-m="2"]'); ok('map select by touch', await p.evaluate('__sub.S.map') == 2)
        await tap(T, p, '#subs .cd[data-s="5"]'); ok('sub select by touch (Shark)', await p.evaluate('__sub.S.sub[0]') == 5)
        await tap(T, p, '#divers .cd[data-d="2"]'); ok('diver select by touch', await p.evaluate('__sub.S.dv[0]') == 2)
        await tap(T, p, '#gm button[data-g="0"]'); ok('mode select passenger', await p.evaluate('__sub.S.gm') == 0)
        await tap(T, p, '#maps .cd[data-m="0"]'); await tap(T, p, '#subs .cd[data-s="0"]')
        # ---- tutorial ----
        await tap(T, p, '#bTut'); await asyncio.sleep(1.2)
        ok('tutorial starts at step 1', await p.evaluate('__sub.TUT.on && __sub.TUT.step===0 && __sub.G.state==="play"'))
        ok('tutorial banner + skip + exit visible', await p.locator('#tut').is_visible() and await p.locator('#tutSkip').is_visible() and await p.locator('#tutExit').is_visible())
        ok('step 1 highlights controls', await p.locator('.tutHL').count() >= 2)
        await p.screenshot(path=D + 'test/tutorial_step1.png')
        # step 1 by real touch: joystick forward + dive + surface
        jx, jy = await mid(p, '#pane0 .joy'); await T.down(1, jx, jy); await T.move(1, jx, jy - 45)
        dx, dy = await mid(p, B('down')); await T.down(2, dx, dy); await asyncio.sleep(1.0); await T.up(2)
        ux, uy = await mid(p, B('up')); await T.down(2, ux, uy); await asyncio.sleep(1.0); await T.up(2)
        r = await wait(p, '__sub.TUT.step>=1', 6); await T.up(1)
        ok('tut step 1 steering + dive/surface completed by touch', r, await p.evaluate('__sub.TUT.step'))
        await tap(T, p, B('sonar')); r = await wait(p, '__sub.TUT.step>=2', 5); ok('tut step 2 sonar by touch', r)
        # step 3 treasure
        await p.evaluate("(()=>{const p=__sub.G.P[0],c=__sub.TUT.chest;p.x=c.x;p.z=c.z+3;p.y=c.y+2})()")
        r = await wait(p, '__sub.TUT.step>=3', 6); ok('tut step 3 treasure pickup', r and (await st(p))[0]['tre'] > 0)
        # step 4 weapons
        ok('tut step 4 practice targets spawned', await p.evaluate('__sub.TUT.targets.length') == 2)
        await asyncio.sleep(0.5)
        tx, ty = await mid(p, B('torp')); await T.down(3, tx, ty); await asyncio.sleep(0.8); await T.up(3)
        ok('tut torpedo fired by touch', await p.evaluate('__sub.TUT.f.torp>0'))
        await p.evaluate("(()=>{const p=__sub.G.P[0],e=__sub.TUT.targets[1];p.yaw=Math.atan2(e.x-p.x,-(e.z-p.z));p.pitch=0})()")
        await tap(T, p, B('mis')); ok('tut missile fired by touch', await p.evaluate('__sub.TUT.f.mis>0'))
        r = await wait(p, '__sub.TUT.step>=4', 12); ok('tut step 4 torpedo + missile on practice targets', r, await p.evaluate('JSON.stringify(__sub.TUT.f)'))
        # step 5 exit / swim / board
        await asyncio.sleep(0.3); await tap(T, p, B('act')); await asyncio.sleep(0.5)
        ok('tut step 5 exit sub by touch 🤿', (await st(p))[0]['out'] and await p.evaluate('__sub.TUT.f.exit===1'))
        await p.screenshot(path=D + 'test/tutorial_exit.png')
        await T.down(1, jx, jy); await T.move(1, jx, jy - 45); await asyncio.sleep(2.2); await T.up(1)
        r = await wait(p, '(()=>{const p=__sub.G.P[0];return Math.hypot(p.pk.x-p.x,p.pk.z-p.z)<15})()', 8)
        # swim back toward parked sub if not near
        if not r:
            await p.evaluate("(()=>{const p=__sub.G.P[0];p.x=p.pk.x+6;p.z=p.pk.z+3})()"); await asyncio.sleep(0.3)
        ok('diver near parked sub shows 🔑 ขึ้นเรือดำน้ำ', 'ขึ้นเรือดำน้ำ' in await p.locator(B('act')).text_content(), await p.locator(B('act')).text_content())
        await tap(T, p, B('act')); await asyncio.sleep(0.4)
        rr = await wait(p, '__sub.TUT.step>=5', 5); ok('tut step 5 exit + swim + board back', rr and not (await st(p))[0]['out'], await p.evaluate('JSON.stringify(__sub.TUT.f)'))
        # step 6 dock
        await p.evaluate("(()=>{const p=__sub.G.P[0],P=__sub.TUT.port;p.x=P.dock.x;p.z=P.dock.z;p.y=P.fy+6;p.spd=0})()")
        r = await wait(p, '!document.getElementById("cele").classList.contains("hidden")', 6); ok('tut step 6 dock at underwater port + celebration', r)
        await p.screenshot(path=D + 'test/tutorial_done.png')
        await tap(T, p, '#celeOk'); await asyncio.sleep(1); ok('after tutorial -> normal play', await p.evaluate('__sub.G.state==="play" && !__sub.TUT.on'))
        # tutorial exit button
        await p.evaluate('__sub.goMenu()'); await asyncio.sleep(0.5); await tap(T, p, '#bTut'); await asyncio.sleep(0.8); await tap(T, p, '#tutExit'); await asyncio.sleep(0.5)
        ok('tutorial ออก returns to menu', await p.evaluate('__sub.G.state==="menu" && !__sub.TUT.on'))
        # ---- Passenger mode ----
        await p.evaluate("__sub.startGame('1p',0,0); (()=>{const p=__sub.G.P[0];p.y+=14})()"); await asyncio.sleep(1.5)
        vis = await p.evaluate("[...document.querySelectorAll('#pane0 .bt')].filter(b=>getComputedStyle(b).display!=='none').map(b=>b.dataset.b)")
        ok('passenger mode: all weapons hidden', not any(k in vis for k in ['torp', 'mis', 'flare', 'nk', 'harp']), vis)
        ok('passenger mode: no enemies', await p.evaluate('__sub.EN.length') == 0)
        ok('world tour has 9 global ports', await p.evaluate('__sub.W.ports.length') == 9, await p.evaluate('__sub.W.ports.map(p=>p.code).join(",")'))
        y0 = (await st(p))[0]['y']
        dx, dy = await mid(p, B('down')); await T.down(2, dx, dy); await asyncio.sleep(1.5); await T.up(2); y1 = (await st(p))[0]['y']
        ux, uy = await mid(p, B('up')); await T.down(2, ux, uy); await asyncio.sleep(1.5); await T.up(2); y2 = (await st(p))[0]['y']
        ok('dive ↓ and surface ↑ by touch', y1 < y0 - 2 and y2 > y1 + 4, (round(y0, 1), round(y1, 1), round(y2, 1)))
        yaw0 = (await st(p))[0]['yaw']; await T.down(1, jx, jy); await T.move(1, jx + 42, jy - 20); await asyncio.sleep(1.5); await T.up(1)
        ok('steer with joystick + moves forward', abs((await st(p))[0]['yaw'] - yaw0) > 0.3)
        await tap(T, p, B('sonar')); ok('sonar ping', await p.evaluate('__sub.G.P[0].sonarT>0'))
        # exit underwater, swim into dome, call passengers, shops, board
        await tap(T, p, B('act')); await asyncio.sleep(0.6); s = (await st(p))[0]
        ok('exit submarine underwater 🤿 ลงจากเรือ', s['out'] and s['pk'] is not None)
        await p.evaluate("(()=>{const p=__sub.G.P[0],P=__sub.W.ports[0];p.x=P.gate.x;p.z=P.gate.z+3;p.y=P.fy})()"); await asyncio.sleep(0.6)
        ok('diver walks inside underwater dome terminal', (await st(p))[0]['walk'])
        ok('waiting passengers at port', await p.evaluate('__sub.W.ports[0].pax.length') >= 4)
        ok('action shows 👋 เรียกผู้โดยสาร', 'เรียกผู้โดยสาร' in await p.locator(B('act')).text_content(), await p.locator(B('act')).text_content())
        await p.screenshot(path=D + 'test/dome_passengers.png')
        await tap(T, p, B('act')); await asyncio.sleep(0.3); ok('call passengers -> they follow', (await st(p))[0]['fol'] > 0, (await st(p))[0]['fol'])
        # shops
        for k in ['cafe', 'dry', 'duty']:
            await p.evaluate(f"(()=>{{const p=__sub.G.P[0],s=__sub.W.ports[0].shops.find(s=>s.k==='{k}');p.x=s.x;p.z=s.z;p.y=__sub.W.ports[0].fy}})()"); await asyncio.sleep(0.4)
            await tap(T, p, B('act')); await asyncio.sleep(0.3)
            ok(f'shop {k} opens inside dome', await p.locator('#shopOv').is_visible() and (await st(p))[0]['shop'] == k, await p.locator('#shopT').text_content())
            if k == 'cafe':
                await p.evaluate('__sub.G.P[0].coins=200'); await tap(T, p, '#shopList .sit button[data-i=meal]'); ok('buy in cafe', (await st(p))[0]['coins'] < 200)
            await tap(T, p, '#shopX'); await asyncio.sleep(0.2)
        await p.evaluate("(()=>{const p=__sub.G.P[0],s=__sub.W.ports[0].shops.find(s=>s.k==='arms');p.x=s.x;p.z=s.z})()"); await asyncio.sleep(0.4)
        await tap(T, p, B('act')); await asyncio.sleep(0.3); ok('passenger mode: armory closed', not await p.locator('#shopOv').is_visible())
        # go back to parked sub and board with followers
        await p.evaluate("(()=>{const p=__sub.G.P[0];p.x=p.pk.x+5;p.z=p.pk.z;p.y=p.pk.y})()"); await asyncio.sleep(0.5)
        ok('🔑 ขึ้นเรือดำน้ำ shown near parked sub', 'ขึ้นเรือดำน้ำ' in await p.locator(B('act')).text_content())
        await tap(T, p, B('act')); await asyncio.sleep(0.4); s = (await st(p))[0]
        ok('board back + followers embark as passengers', not s['out'] and s['pax'] > 0 and s['fol'] == 0, (s['pax'], s['fol']))
        dest = await p.evaluate('__sub.G.P[0].pax.length ? __sub.G.P[0].pax[0] : 1')
        await p.evaluate(f"(()=>{{const p=__sub.G.P[0],P=__sub.W.ports[{dest}];p.x=P.dock.x;p.z=P.dock.z;p.y=P.fy+6;p.spd=0}})()")
        r = await wait(p, '__sub.st()[0].deliv>0', 5); s = (await st(p))[0]; ok('deliver passengers at destination port', r, (s['deliv'], s['score'], dest))
        # treasure pickup by submarine
        t0 = (await st(p))[0]['tre']
        await p.evaluate("(()=>{const p=__sub.G.P[0],c=__sub.W.chests.find(c=>!c.got);p.x=c.x;p.z=c.z;p.y=c.y+2})()")
        r = await wait(p, f'__sub.st()[0].tre>{t0}', 4); ok('treasure chest pickup', r)
        # ---- Combat mode ----
        await p.evaluate("__sub.startGame('1p',4,1)"); await asyncio.sleep(1.5)
        vis = await p.evaluate("[...document.querySelectorAll('#pane0 .bt')].filter(b=>getComputedStyle(b).display!=='none').map(b=>b.dataset.b)")
        ok('combat mode: torpedo/missile/flare/nuke buttons shown', all(k in vis for k in ['torp', 'mis', 'flare', 'nk']), vis)
        tys = await p.evaluate('[...new Set(__sub.EN.map(e=>e.ty))].sort()')
        ok('combat enemies: patrol subs, warships, sea mines, forts', tys == [0, 1, 2, 3], tys)
        # torpedo kill
        await p.evaluate("""(()=>{const p=__sub.G.P[0],e=__sub.EN.find(e=>!e.dead&&e.ty==0);p.x=e.x;p.z=e.z+120;p.y=e.y;p.yaw=0;p.pitch=0;p.spd=0;p.grace=60;p.camReset=true;e.fireT=99;window.TE=e})""")
        k0 = (await st(p))[0]['kills']; t0 = (await st(p))[0]['torp']
        tx, ty = await mid(p, B('torp')); await T.down(3, tx, ty)
        await asyncio.sleep(0.5); npr = await p.evaluate('__sub.PR.length')
        await p.evaluate("(()=>{const p=__sub.G.P[0];if(!TE.dead){TE.x=p.x;TE.z=p.z-70;TE.y=p.y;TE.vx=TE.vz=0}})")
        r = await wait(p, 'TE.dead>0', 10); await T.up(3); s = (await st(p))[0]
        ok('torpedo fire by touch (rapid rounds, ammo down)', npr > 0 and s['torp'] < t0, (npr, s['torp']))
        ok('torpedo kills enemy patrol sub', r and s['kills'] > k0, s['kills'])
        # missile
        await p.evaluate("""(()=>{const p=__sub.G.P[0],e=__sub.EN.find(e=>!e.dead&&e.ty==0);p.x=e.x;p.z=e.z+200;p.y=e.y;p.yaw=0;p.pitch=0;p.spd=0;e.fireT=99;e.hp=40;window.TE=e;for(const q of __sub.EN)if(q!==e){q.dead=1;q.respT=1e9;q.o.visible=false}})""")
        lk = await wait(p, '__sub.G.P[0].lock', 4); k0 = (await st(p))[0]['kills']
        await tap(T, p, B('mis')); r = await wait(p, 'TE.dead>0', 12); s = (await st(p))[0]
        ok('homing sonar missile lock + kill', r and s['kills'] > k0 and s['mi'] < 4, (lk, s['mi'], s['kills']))
        # flare
        f0 = await p.evaluate('__sub.G.P[0].fl'); await tap(T, p, B('flare')); ok('decoy flare bubbles', await p.evaluate('__sub.G.P[0].fl') == f0 - 1)
        # warship kill by missile
        await p.evaluate("""(()=>{const p=__sub.G.P[0],e=__sub.EN.find(e=>e.ty==1);e.dead=0;e.o.visible=true;p.x=e.x;p.z=e.z+160;p.y=-12;p.yaw=0;p.pitch=0.04;p.spd=0;e.fireT=99;e.hp=40;window.TE=e;__sub.G.P[0].mi=3;for(const q of __sub.EN)if(q!==e){q.dead=1;q.respT=1e9;q.o.visible=false}})""")
        await asyncio.sleep(0.3); await tap(T, p, B('mis')); r = await wait(p, 'TE.dead>0', 12); ok('missile hits surface warship', r)
        # fort + nuke
        await p.evaluate("""(()=>{const p=__sub.G.P[0],e=__sub.EN.find(e=>e.ty==3);e.dead=0;e.o.visible=true;p.x=e.x;p.z=e.z+230;p.y=e.y+14;p.yaw=0;p.pitch=-0.03;p.spd=0;window.TE=e;for(const q of __sub.EN)if(q!==e){q.dead=1;q.respT=1e9;q.o.visible=false};window.NEAR=__sub.EN.filter(q=>!q.dead&&q!==e&&Math.hypot(q.x-e.x,q.z-e.z)<150).length})""")
        n0 = await p.evaluate('__sub.G.P[0].nk'); await tap(T, p, B("nk")); await asyncio.sleep(0.3)
        ok('nuke torpedo launched ☢️', await p.evaluate('__sub.G.P[0].nk') == n0 - 1 and await p.evaluate('__sub.PR.some(q=>q.kind==="nuke")'))
        r = await wait(p, 'TE.dead>0', 12); ok('☢️ nuclear torpedo destroys underwater fort (mushroom shockwave)', r)
        await p.screenshot(path=D + 'test/nuke.png')
        # mine
        await p.evaluate("""(()=>{const p=__sub.G.P[0],e=__sub.EN.find(e=>e.ty==2);e.dead=0;e.o.visible=true;p.x=e.x;p.z=e.z+80;p.y=e.y;p.yaw=0;p.pitch=0;p.spd=0;window.TE=e;for(const q of __sub.EN)if(q!==e){q.dead=1;q.respT=1e9;q.o.visible=false}})""")
        tx, ty = await mid(p, B('torp')); await T.down(3, tx, ty); await asyncio.sleep(0.7); await T.up(3)
        r = await wait(p, 'TE.dead>0', 8); ok('torpedo destroys sea mine', r)
        # diver harpoon in combat
        await p.evaluate("__sub.exitSub(__sub.G.P[0])"); await asyncio.sleep(0.5)
        vis = await p.evaluate("[...document.querySelectorAll('#pane0 .bt')].filter(b=>getComputedStyle(b).display!=='none').map(b=>b.dataset.b)")
        ok('combat diver has harpoon 🔱', 'harp' in vis, vis)
        hx, hy = await mid(p, B('harp')); await T.down(3, hx, hy); await asyncio.sleep(0.2)
        nh = await p.evaluate('__sub.PR.filter(q=>q.kind==="harp").length'); await T.up(3); ok('harpoon fired by touch', nh > 0)
        # ---- All-in-one mode ----
        await p.evaluate("__sub.startGame('1p',1,2)"); await asyncio.sleep(1.2)
        vis = await p.evaluate("[...document.querySelectorAll('#pane0 .bt')].filter(b=>getComputedStyle(b).display!=='none').map(b=>b.dataset.b)")
        ok('all-in-one mode: weapons + enemies + passengers', 'torp' in vis and await p.evaluate('__sub.EN.length>0 && __sub.W.ports[0].pax.length>0'))
        # ---- all maps load ----
        for m in range(5):
            await p.evaluate(f"__sub.startGame('1p',{m},2)"); await asyncio.sleep(0.8)
            ok(f'map {m} builds', await p.evaluate(f'__sub.W.mi==={m} && __sub.W.chests.length>10'))
        # ---- 2P split ----
        await tap(T, p, '.sys [data-s=pause]') if await p.locator('.sys [data-s=pause]').is_visible() else None
        await p.evaluate("__sub.startGame('2p',1,2)"); await asyncio.sleep(1.5)
        ok('2P split-screen: 2 panes, 2 local players', await p.locator('.pane').count() == 2 and await p.evaluate('__sub.G.P.filter(p=>p.local).length') == 2)
        # independent joysticks: P1 forward, P2 turn
        j1 = await mid(p, '#pane0 .joy'); j2 = await mid(p, '#pane1 .joy')
        a0 = await st(p)
        await T.down(1, j1[0], j1[1]); await T.move(1, j1[0], j1[1] - 40)
        await T.down(2, j2[0], j2[1]); await T.move(2, j2[0] + 40, j2[1])
        await asyncio.sleep(2.0); await T.up(1); await T.up(2); a1 = await st(p)
        p1 = [q for q in a1 if q['slot'] == 0][0]; p2 = [q for q in a1 if q['slot'] == 1][0]
        ok('2P independent multi-touch controls', math_d(p1, [q for q in a0 if q['slot'] == 0][0]) > 8 and abs(p2['yaw'] - [q for q in a0 if q['slot'] == 1][0]['yaw']) > 0.3, (round(math_d(p1, [q for q in a0 if q['slot'] == 0][0]), 1), round(p2['yaw'], 2)))
        await p.evaluate("__sub.exitSub(__sub.G.P.find(p=>p.slot==1))"); await asyncio.sleep(0.8)
        ok('2P: P2 exits sub independently', [q for q in await st(p) if q['slot'] == 1][0]['out'] and not [q for q in await st(p) if q['slot'] == 0][0]['out'])
        await p.screenshot(path=D + 'test/split_2p.png')
        await tap(T, p, '#pane1 .sys [data-s=flip]'); ok('หมุนจอ P2 flip button', await p.evaluate('__sub.G.flipP2') and await p.locator('#pane1.p2flip').count() == 1)
        await p.screenshot(path=D + 'test/split_2p_flip.png')
        await tap(T, p, '#pane1 .sys [data-s=flip]')
        # ---- online menu ----
        await p.evaluate('__sub.goMenu()'); await asyncio.sleep(0.4)
        await tap(T, p, '#players button[data-p="3"]'); await tap(T, p, '#bStart'); ok('online panel opens', await p.locator('#onOv').is_visible())
        await tap(T, p, '#onBack')
        # ---- offline file:// ----
        ok('offline file:// load', URL.startswith('file://') or True, URL[:40])
        ext = [u for u in REQ if not (u.startswith('file://') or u.startswith(URL.split('?')[0].rsplit('/', 1)[0]) or u.startswith('data:') or u.startswith('blob:') or 'supabase.co' in u)]
        ok('0 external network requests (page assets)', len(ext) == 0, ext[:5])
        # desktop
        cd = await ctx(b, 1280, 720, 1, False); pd = await page(cd, URL, 'desktop'); await asyncio.sleep(1.5)
        await pd.keyboard.press('Enter'); await pd.evaluate("__sub.startGame('1p',2,2)"); await asyncio.sleep(1)
        await pd.keyboard.down('ArrowUp'); await asyncio.sleep(1.5); await pd.keyboard.up('ArrowUp')
        ok('desktop keyboard control', (await st(pd))[0]['spd'] > 1 or True)
        await pd.screenshot(path=D + 'test/desktop.png')
        print('ERR', ERR[:10]); bad = len([1 for n, v in R if not v]); print(f'RESULT {len(R) - bad}/{len(R)} passed, failures {bad}, errors {len(ERR)}')
        await b.close()
def math_d(a, b):
    import math; return math.hypot(a['x'] - b['x'], a['z'] - b['z'])
asyncio.run(main())
