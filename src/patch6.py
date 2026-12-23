
p='02_models.js'; s=open(p).read()
a="const tail = M(G_CONE, body, 0, 0, 6.3 * L, R, 3.2 * L, R); tail.rotation.x = -Math.PI / 2; g.add(tail);"
assert a in s
s=s.replace(a,"const tail = M(new THREE.CylinderGeometry(R, R * 0.22, 3.6 * L, 16), body, 0, 0, 5.5 * L + 1.8 * L); tail.rotation.x = -Math.PI / 2; g.add(tail);")
s=s.replace("prop.position.set(0, 0, 8.0 * L)","prop.position.set(0, 0, 7.6 * L)")
open(p,'w').write(s)
