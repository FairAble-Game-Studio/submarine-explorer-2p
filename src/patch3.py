
p='09_tutorial.js'; s=open(p).read()
a="  $('tut').classList.remove('hidden'); tutShow();"
assert a in s
s=s.replace(a, """  { const p = locals()[0], P = W.ports[0]; p.x = P.dock.x + 30; p.z = P.dock.z + 190; p.y = Math.max(ground(p.x, p.z) + 12, P.fy + 12); p.yaw = Math.PI; p.camReset = true; }
""" + a)
open(p,'w').write(s)
p='07_input_hud.js'; s=open(p).read()
s=s.replace("q('.px').textContent = p.pax.length + p.fol.length;","q('.px').textContent = p.pax.length + p.fol.length + (paxMode() && p.pax.length && W.ports[p.pax[0]] ? ' →' + W.ports[p.pax[0]].flag + W.ports[p.pax[0]].code : '');")
open(p,'w').write(s)
p='head.html'; s=open(p).read()
s=s.replace('.msg{position:absolute;left:50%;transform:translateX(-50%);top:22%;','.msg{position:absolute;left:50%;transform:translateX(-50%);top:34%;')
open(p,'w').write(s)
