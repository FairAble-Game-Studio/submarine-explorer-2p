
p='04_core.js'; s=open(p).read()
a="p.yaw = Math.PI; p.pitch = 0; p.spd = 0; p.out = false;"
assert a in s
s=s.replace(a,"p.yaw = 0; p.pitch = 0; p.spd = 0; p.out = false;")
open(p,'w').write(s)
p='09_tutorial.js'; s=open(p).read()
s=s.replace("p.yaw = Math.PI; p.camReset = true; }","p.yaw = 0; p.camReset = true; }")
open(p,'w').write(s)
