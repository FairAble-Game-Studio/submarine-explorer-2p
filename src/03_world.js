
// ======================= WORLD =======================
let W = null;
const DOME_R = 36, DOME_H = 24;
function noise2(x, z, s) { return Math.sin(x * 0.013 * s + 1.7) * Math.cos(z * 0.011 * s - 0.4) + 0.5 * Math.sin(x * 0.031 * s + z * 0.027 * s) + 0.25 * Math.cos(x * 0.07 * s - z * 0.05 * s); }
function buildWorld(mi) {
  if (W) { scene.remove(W.root); }
  const mp = MAPS[mi], R = mulberry(1000 + mi * 77), root = new THREE.Group(); scene.add(root);
  W = { mi, mp, root, ports: [], chests: [], pods: [], rocks: [], fish: [], whales: [], jellies: [], beams: [], mines: [], forts: [], solids: [], bound: mp.bound, islands: [] };
  const B = mp.bound;
  // ---- terrain ----
  const N = mi === 0 ? 110 : 80, size = B * 2.3;
  const geo = new THREE.PlaneGeometry(size, size, N, N); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, cols = [];
  const base = new THREE.Color(mp.sand), dark = new THREE.Color(mp.deep).lerp(base, 0.35);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i); const h = terrainRaw(mi, x, z); pos.setY(i, h);
    const c = base.clone().lerp(dark, clamp((mp.floor - h) / -40 + 0.0, 0, 0.6) + (h > mp.floor + 18 ? 0 : 0)); if (h > 2) c.set(mp.kind === 'arctic' ? 0xe8f4fa : 0x4f9a45); else if (h > -3) c.set(0xead9a0);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const terr = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); root.add(terr);
  W.terrain = terr;
  // ---- water surface ----
  const wg = new THREE.PlaneGeometry(size * 1.2, size * 1.2, 40, 40); wg.rotateX(-Math.PI / 2);
  const wm = new THREE.MeshLambertMaterial({ color: mp.water, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false });
  const water = new THREE.Mesh(wg, wm); water.position.y = 0; water.renderOrder = 3; root.add(water); W.water = water;
  // ---- ports (underwater domes / harbor terminals) ----
  mp.ports.forEach((p, i) => {
    const [code, name, flag, x, z] = p; const fy = terrainH(mi, x, z);
    const P = { i, code, name, flag, x, z, y: fy, shops: [], pax: [], group: new THREE.Group() };
    P.group.position.set(x, fy, z); root.add(P.group);
    buildPort(P, R, mp);
    W.ports.push(P);
  });
  // flatten check: ports sit on terrain; terrainRaw keeps port areas flat-ish via terrainH override
  // ---- decorations & content per map ----
  const put = (o, x, z, dy) => { o.position.set(x, terrainH(mi, x, z) + (dy || 0), z); root.add(o); return o; };
  const far = (x, z, d) => W.ports.every((p) => Math.hypot(p.x - x, p.z - z) > (d || 70)) && Math.hypot(x, z) > 40;
  const scatter = (n, fn, d) => { let k = 0, tries = 0; while (k < n && tries < n * 20) { tries++; const x = rnd2(R, -B, B), z = rnd2(R, -B, B); if (!far(x, z, d)) continue; if (terrainH(mi, x, z) > -4) continue; fn(x, z, k); k++; } };
  if (mp.kind === 'world' || mp.kind === 'reef') {
    scatter(mp.kind === 'reef' ? 1000 : 2200, (x, z) => { const c = makeCoral(R, Math.floor(R() * 3)); c.rotation.y = R() * 6; c.scale.setScalar(1.15); put(c, x, z, 0.3); if (R() > 0.6) W.rocks.push({ x, z, r: 3, y: terrainH(mi, x, z) }); });
    scatter(mp.kind === 'reef' ? 450 : 900, (x, z) => put(makeSeaweed(R), x, z));
  }
  if (mp.kind === 'reef') {
    const gx = 120, gz = 160; const gal = makeGalleon(); put(gal, gx, gz, -1); gal.rotation.y = 0.6; W.gal = gal; W.solids.push({ x: gx, z: gz, r: 16, y0: -100, y1: terrainH(mi, gx, gz) + 12 });
    // research dock
  }
  if (mp.kind === 'abyss') {
    scatter(14, (x, z) => { const v = makeVent(); put(v, x, z); W.solids.push({ x, z, r: 6, y0: -200, y1: terrainH(mi, x, z) + 10 }); for (let k = 0; k < 1; k++) W.beams.push({ vent: [x, terrainH(mi, x, z) + 10, z] }); });
    scatter(60, (x, z) => { const r = M(G_SPH, mat(0x2e2e38), 0, 0, 0, 3 + R() * 6, 2 + R() * 4, 3 + R() * 6); put(r, x, z, 1); });
    const ru = makeRuin(); put(ru, 200, 150, 0);
    for (let k = 0; k < 26; k++) { const j = makeJelly([0xff6bd6, 0x6bffea, 0xb46bff, 0x6bd6ff][k % 4]); const x = rnd2(R, -B, B), z = rnd2(R, -B, B); j.position.set(x, rnd2(R, mp.floor + 20, -20), z); root.add(j); W.jellies.push({ o: j, ph: R() * 6, y0: j.position.y }); }
  }
  if (mp.kind === 'arctic') {
    scatter(26, (x, z) => { const ib = makeIceberg(R, 14 + R() * 22); ib.position.set(x, 0, z); root.add(ib); W.solids.push({ x, z, r: 16, y0: -60, y1: 30 }); });
    // ice cave: arch of ice blocks
    const cx = -250, cz = -150, cy = terrainH(mi, cx, cz); const ice = new THREE.MeshLambertMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.8 });
    for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI; const b = M(G_BOX, ice, cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, cz, 7, 7, 50); root.add(b); }
    W.cave = { x: cx, z: cz };
    scatter(30, (x, z) => { const r = M(G_SPH, mat(0x8fa6b0), 0, 0, 0, 3 + R() * 5, 2 + R() * 3, 3 + R() * 5); put(r, x, z, 1); });
  }
  if (mp.kind === 'naval') {
    // steel docks & tunnels
    for (let k = 0; k < 3; k++) { const x = -200 + k * 200, z = 260; const y = terrainH(mi, x, z); const d = M(G_BOX, mat(0x59636b), x, y + 3, z, 40, 6, 90); root.add(d); for (const s of [-1, 1]) root.add(M(G_CYL, mat(0x3d454b), x + s * 22, y + 12, z, 3, 24, 3)); }
    const tun = new THREE.MeshLambertMaterial({ color: 0x6b747b });
    for (let k = 0; k < 8; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(20, 2.5, 6, 16, Math.PI), tun); t.position.set(250, terrainH(mi, 250, -300 + k * 30) + 0, -300 + k * 30); root.add(t); }
  }
  // islands above water
  if (mp.kind !== 'abyss') {
    const n = mp.kind === 'world' ? 16 : 6;
    scatter(n, (x, z) => { if (terrainH(mi, x, z) < -25) return; }, 120);
    let k = 0, tries = 0; while (k < n && tries < 400) { tries++; const x = rnd2(R, -B * 0.95, B * 0.95), z = rnd2(R, -B * 0.95, B * 0.95); if (!far(x, z, 160)) continue; const isl = makeIsland(R, 40 + R() * 50, 26 + R() * 20, mp.kind === 'arctic'); isl.position.set(x, 0, z); root.add(isl); W.islands.push({ x, z }); W.solids.push({ x, z, r: 40, y0: -3, y1: 60 }); k++; }
  }
  // surface ships (neutral) on world map
  if (mp.kind === 'world') for (let k = 0; k < 6; k++) { const s = makeWarship(false); s.scale.setScalar(0.8); const x = rnd2(R, -B, B), z = rnd2(R, -B, B); s.position.set(x, -0.5, z); s.rotation.y = R() * 6; root.add(s); }
  // ---- treasure chests & research pods ----
  const nCh = mp.kind === 'world' ? 40 : 26, nPod = mp.kind === 'world' ? 12 : 8;
  scatter(nCh, (x, z, k) => { const c = makeChest(k % 7 === 0); const y = terrainH(mi, x, z); c.position.set(x, y + 0.6, z); c.scale.setScalar(1.7); c.rotation.y = R() * 6; root.add(c); W.chests.push({ id: W.chests.length, x, y, z, o: c, got: 0, big: k % 7 === 0 }); });
  scatter(nPod, (x, z) => { const c = makePod(); const y = terrainH(mi, x, z); c.position.set(x, y + 0.4, z); c.scale.setScalar(1.4); root.add(c); W.pods.push({ id: W.pods.length, x, y, z, o: c, got: 0 }); });
  if (mp.kind === 'world' || mp.kind === 'reef') for (const ch of W.chests.concat(W.pods)) for (let k = 0; k < 7; k++) { const a = R() * 6.283, d = 7 + R() * 16; const x = ch.x + Math.cos(a) * d, z = ch.z + Math.sin(a) * d; if (terrainH(mi, x, z) > -4) continue; const o = R() > 0.35 ? makeCoral(R, Math.floor(R() * 3)) : makeSeaweed(R); o.rotation.y = R() * 6; o.scale.setScalar(1.0 + R() * 0.4); put(o, x, z, 0.3); }
  // ---- sea life ----
  const fc = mp.kind === 'reef' || mp.kind === 'world' ? [0xff9f1c, 0xffd23c, 0x3fa9f5, 0xff5f8f, 0x9be15d, 0xffffff] : [0x8fb3c9, 0xb0c4d6, 0x6f8fa8];
  for (let k = 0; k < (mp.kind === 'arctic' ? 20 : 48); k++) { const f = makeFish(fc[k % fc.length], 0.8 + R() * 1.2); root.add(f); W.fish.push({ o: f, cx: rnd2(R, -B, B), cz: rnd2(R, -B, B), r: 12 + R() * 30, y: rnd2(R, mp.floor + 12, -8), sp: rnd2(R, 0.2, 0.6) * (R() > 0.5 ? 1 : -1), ph: R() * 6 }); }
  if (mp.kind !== 'naval') for (let k = 0; k < 3; k++) { const w = makeWhale(); root.add(w); W.whales.push({ o: w, cx: rnd2(R, -B * 0.6, B * 0.6), cz: rnd2(R, -B * 0.6, B * 0.6), r: 120 + R() * 100, y: rnd2(R, -30, -14), ph: R() * 6 }); }
  // sunbeams
  if (mp.kind !== 'abyss') for (let k = 0; k < 14; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(3, 12, 70, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xdff8ff, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide })); b.position.set(rnd2(R, -B, B), -35, rnd2(R, -B, B)); b.rotation.z = 0.15; root.add(b); W.beams.push({ o: b }); }
  // bubbles ambient
  return W;
}
function terrainRaw(mi, x, z) {
  const mp = MAPS[mi];
  let h = mp.floor + noise2(x, z, mi === 0 ? 0.6 : 1) * (mp.kind === 'abyss' ? 16 : 7);
  if (mp.kind === 'abyss') { const d = Math.abs(x * 0.6 + z * 0.3); if (d < 120) h -= (120 - d) * 0.35; for (const [vx, vz] of [[-300, 200], [350, -250], [-100, 420]]) { const q = Math.hypot(x - vx, z - vz); if (q < 90) h += (90 - q) * 0.45; } }
  if (mp.kind === 'world' || mp.kind === 'reef' || mp.kind === 'arctic') { const isl = Math.sin(x * 0.0041 + mi) * Math.cos(z * 0.0037 - mi); if (isl > 0.72) h += (isl - 0.72) * 160; }
  if (mp.kind === 'naval') h += Math.sin(x * 0.01) * 3;
  return h;
}
function terrainH(mi, x, z) {
  const mp = MAPS[mi]; let h = terrainRaw(mi, x, z);
  // flatten around ports
  for (const p of mp.ports) { const d = Math.hypot(x - p[3], z - p[4]); if (d < 95) { const t = clamp((d - 60) / 35, 0, 1); const ph = terrainRaw(mi, p[3], p[4]); h = lerp(Math.min(ph, mp.floor + 6), h, t * t * (3 - 2 * t)); } }
  return h;
}
const ground = (x, z) => terrainH(W.mi, x, z);

function buildPort(P, R, mp) {
  const g = P.group;
  // base platform
  const plat = M(G_CYL, mat(mp.kind === 'naval' ? 0x6d7680 : 0xcfc6ae), 0, 0.6, 0, DOME_R + 8, 1.2, DOME_R + 8); g.add(plat);
  P.fy = P.y + 1.2;
  // glass dome with entrance gap facing +z (south): sphere cut
  const domeGeo = new THREE.SphereGeometry(DOME_R, 32, 14, Math.PI * 0.5 + 0.42, Math.PI * 2 - 0.84, 0, Math.PI / 2);
  const dome = new THREE.Mesh(domeGeo, new THREE.MeshLambertMaterial({ color: 0xa8ecff, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
  dome.position.y = 1.2; dome.renderOrder = 2; g.add(dome);
  // ribs
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; if (Math.abs(wrapA(a - Math.PI / 2)) < 0.5) continue; const rib = new THREE.Mesh(new THREE.TorusGeometry(DOME_R, 0.35, 4, 16, Math.PI / 2), mat(0xe6f6ff)); rib.position.y = 1.2; rib.rotation.y = a; rib.rotation.x = 0; g.add(rib); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(DOME_R, 0.7, 6, 40), mat(0xf2c21a)); ring.rotation.x = Math.PI / 2; ring.position.y = 1.3; g.add(ring);
  // entrance arch + airlock frame
  for (const s of [-1, 1]) g.add(M(G_BOX, mat(0xf2c21a), s * 14.5, 8, DOME_R - 2, 1.6, 14, 2));
  g.add(M(G_BOX, mat(0xf2c21a), 0, 15.2, DOME_R - 2, 31, 1.6, 2));
  // dock pad outside entrance for submarines
  P.dock = { x: P.x, z: P.z + DOME_R + 26 };
  const pad = M(G_CYL, mat(0x2f6f8f), 0, 0.3, DOME_R + 26, 15, 0.6, 15); g.add(pad);
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(13, 0.5, 6, 30), glow(0x59f2ff)); padRing.rotation.x = Math.PI / 2; padRing.position.set(0, 0.7, DOME_R + 26); g.add(padRing);
  for (const s of [-1, 1]) { const lp = M(G_CYL, mat(0xdddddd), s * 16, 4, DOME_R + 26, 0.4, 8, 0.4); g.add(lp); g.add(M(G_SPH, glow(0xfff3a0), s * 16, 8.4, DOME_R + 26, 0.9)); }
  // sign
  const sg = label(P.flag + ' ' + P.code + ' ' + P.name, '#ffd23c', 420, 70, 30); sg.position.set(0, 32, 0); sg.scale.multiplyScalar(0.075); g.add(sg);
  // ---- shops inside ----
  const defs = [['cafe', -20, -8, '🍔 คาเฟ่', 0xff8a3d], ['arms', 20, -8, '🔫 ร้านอาวุธ', 0x6b7a3a], ['dry', -14, 16, '🔧 อู่แห้ง', 0x3d7fb5], ['duty', 14, 16, '🛍️ ดิวตี้ฟรี', 0xc04fa8]];
  for (const [k, x, z, nm, c] of defs) {
    const s = new THREE.Group(); s.position.set(x, 1.2, z); g.add(s);
    s.add(M(G_BOX, mat(c), 0, 2.2, 0, 9, 4.4, 6));
    s.add(M(G_BOX, mat(0xfff4d6), 0, 2.0, 3.05, 7.6, 2.4, 0.1));
    const aw = M(G_BOX, mat(0xffffff), 0, 4.0, 3.8, 9.4, 0.3, 2.2); s.add(aw);
    s.add(M(G_BOX, mat(c), 0, 4.7, 0, 9.6, 0.6, 6.6));
    const keeper = makePerson(k.length * 31 + P.i, true); keeper.position.set(0, 0, 4.2); s.add(keeper);
    const lb = label(nm, '#ffffff', 256, 64, 34); lb.position.set(0, 7.2, 0); s.add(lb);
    // shop position (front counter) where the diver stands to use it
    const front = z > 0 ? -1 : 1; // counter faces dome center-ish
    P.shops.push({ k, x: P.x + x, z: P.z + z + (z > 0 ? -4.6 : 4.6), o: s });
  }
  // waiting passengers area near entrance
  P.gate = { x: P.x, z: P.z + 22 };
  const bench = M(G_BOX, mat(0x8a5a2b), -8, 1.8, 24, 6, 0.5, 1.6); g.add(bench);
  const gl = label('👋 จุดรอผู้โดยสาร', '#7dffb0', 300, 60, 30); gl.position.set(0, 9, 26); g.add(gl);
  spawnPortPax(P);
}
function spawnPortPax(P) {
  for (const q of P.pax) P.group.parent && P.group.parent.remove(q.o);
  P.pax = [];
  const n = 5;
  for (let k = 0; k < n; k++) {
    let dest = (P.i + 1 + Math.floor(Math.random() * Math.max(1, W.mp.ports.length - 1))) % W.mp.ports.length;
    const o = makePerson(P.i * 17 + k * 3 + 5); const lx = -6 + k * 3, lz = 21 + (k % 2) * 2.5;
    o.position.set(P.x + lx, P.fy, P.z + lz); W.root.add(o);
    P.pax.push({ o, dest, x: o.position.x, z: o.position.z, hx: o.position.x, hz: o.position.z, state: 'wait', ph: Math.random() * 6 });
  }
}
function updateWorldAnim(dt, t) {
  if (!W) return;
  for (const f of W.fish) { const a = t * f.sp + f.ph; f.o.position.set(f.cx + Math.cos(a) * f.r, f.y + Math.sin(t * 1.3 + f.ph) * 1.2, f.cz + Math.sin(a) * f.r); f.o.rotation.y = -a - (f.sp > 0 ? Math.PI / 2 : -Math.PI / 2) + (f.sp > 0 ? 0 : Math.PI); f.o.rotation.y = Math.atan2(-(Math.sin(a) * f.sp * f.r), -(-Math.cos(a) * f.sp * f.r)) * -1; const vx = -Math.sin(a) * f.sp, vz = Math.cos(a) * f.sp; f.o.rotation.y = Math.atan2(-vx, -vz); f.o.userData.tail.rotation.y = Math.sin(t * 12 + f.ph) * 0.5; }
  for (const w of W.whales) { const a = t * 0.05 + w.ph; w.o.position.set(w.cx + Math.cos(a) * w.r, w.y + Math.sin(t * 0.3 + w.ph) * 3, w.cz + Math.sin(a) * w.r); w.o.rotation.y = Math.atan2(Math.sin(a), -Math.cos(a)); w.o.userData.tail.rotation.x = Math.sin(t * 1.5 + w.ph) * 0.3; }
  for (const j of W.jellies) { j.o.position.y = j.y0 + Math.sin(t * 0.6 + j.ph) * 4; const s = 1 + Math.sin(t * 2 + j.ph) * 0.12; j.o.scale.set(s, 1 / s, s); }
  for (const c of W.chests) { if (c.got) { c.o.visible = false; } else { c.o.rotation.y += dt * 0.3; } }
  for (const p of W.pods) { p.o.visible = !p.got; p.o.userData.lamp.visible = Math.sin(t * 5) > 0; }
  for (const p of W.ports) for (const q of p.pax) { if (q.state === 'wait') { q.o.position.y = p.fy + Math.abs(Math.sin(t * 2 + q.ph)) * 0.15; q.o.rotation.y = Math.sin(t * 0.5 + q.ph) * 0.6; } }
  W.water.position.y = Math.sin(t * 0.8) * 0.25;
}
