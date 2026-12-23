
// ======================= MODELS (all procedural, no external assets) =======================
const MAT = {};
function mat(c, o) { const k = c + '|' + JSON.stringify(o || {}); if (!MAT[k]) MAT[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {})); return MAT[k]; }
function glow(c, i) { const k = 'g' + c + '|' + (i || 1); if (!MAT[k]) MAT[k] = new THREE.MeshBasicMaterial({ color: c }); return MAT[k]; }
function M(geo, m, x, y, z, sx, sy, sz) { const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); if (sx != null) o.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); return o; }
const G_SPH = new THREE.SphereGeometry(1, 14, 10), G_SPH2 = new THREE.SphereGeometry(1, 8, 6), G_BOX = new THREE.BoxGeometry(1, 1, 1);
const G_CYL = new THREE.CylinderGeometry(1, 1, 1, 14), G_CONE = new THREE.ConeGeometry(1, 1, 12), G_TOR = new THREE.TorusGeometry(1, 0.12, 6, 18);
function label(text, color, w, h, fs) {
  const c = document.createElement('canvas'); c.width = w || 256; c.height = h || 64; const g = c.getContext('2d');
  g.fillStyle = 'rgba(4,22,40,.78)'; g.beginPath(); g.roundRect ? g.roundRect(2, 2, c.width - 4, c.height - 4, 14) : g.rect(2, 2, c.width - 4, c.height - 4); g.fill();
  g.strokeStyle = color || '#ffd23c'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#ffffff'; g.font = 'bold ' + (fs || 30) + 'px "Noto Sans Thai",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 1);
  const t = new THREE.CanvasTexture(c); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set((w || 256) / 26, (h || 64) / 26, 1); s.renderOrder = 5; return s;
}
// Submarine. Nose points to -z. Length ~ 16 units.
function makeSub(i, tint) {
  const S = SUBS[i] || SUBS[0], g = new THREE.Group(), col = tint != null ? tint : S.c, body = mat(col), acc = mat(S.a);
  const L = S.k === 'mini' ? 0.72 : S.k === 'nuke' ? 1.25 : 1, R = S.k === 'mini' ? 2.1 : 2.5;
  const hull = M(G_CYL, body, 0, 0, 0, R, 11 * L, R); hull.rotation.x = Math.PI / 2; g.add(hull);
  const nose = M(G_SPH, body, 0, 0, -5.5 * L, R, R, R * 1.25); g.add(nose);
  const tail = M(new THREE.CylinderGeometry(R, R * 0.22, 3.6 * L, 16), body, 0, 0, 5.5 * L + 1.8 * L); tail.rotation.x = -Math.PI / 2; g.add(tail);
  const stripe = M(G_CYL, acc, 0, -R * 0.55, 0, R * 1.01, 10.5 * L, R * 0.75); stripe.rotation.x = Math.PI / 2; g.add(stripe);
  // sail / conning tower
  const sail = M(G_BOX, body, 0, R + 1.1, -0.8 * L, 1.5, 2.6, S.k === 'nuke' ? 4.2 : 3.2); g.add(sail);
  const sailTop = M(G_SPH, body, 0, R + 2.3, -0.8 * L, 0.76, 0.35, S.k === 'nuke' ? 2.1 : 1.6); g.add(sailTop);
  const sailPlane = M(G_BOX, acc, 0, R + 1.6, -0.8 * L, 5.2, 0.25, 1.2); g.add(sailPlane);
  const peri = M(G_CYL, mat(0x99a5ad), 0.3, R + 3.2, -1.2 * L, 0.16, 1.8, 0.16); g.add(peri);
  if (S.k === 'research') { const dome = M(G_SPH, new THREE.MeshLambertMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.6 }), 0, 0.2, -6.2 * L, 1.5, 1.4, 1.2); g.add(dome); const arm = M(G_BOX, acc, 0, -R - 0.4, -2, 0.4, 0.4, 3); g.add(arm); }
  if (S.k === 'mini') { const dome = M(G_SPH, new THREE.MeshLambertMaterial({ color: 0xbff3ff, transparent: true, opacity: 0.55 }), 0, 0.6, -3.2, 1.7, 1.5, 1.7); g.add(dome); }
  if (S.k === 'shark') {
    const fin = M(G_CONE, body, 0, R + 1.6, 1.2, 0.5, 3.4, 2.2); fin.rotation.x = -0.35; g.add(fin);
    for (const s of [-1, 1]) { const pf = M(G_CONE, body, s * (R + 1.6), -0.6, -2.6, 0.3, 4.2, 1.5); pf.rotation.z = s * Math.PI / 2; pf.rotation.x = 0.5; g.add(pf); }
    const jaw = M(G_SPH, mat(0x1a1a1a), 0, -0.9, -6.2 * L, R * 0.8, R * 0.45, R * 0.8); g.add(jaw);
    for (let k = -3; k <= 3; k++) { const t = M(G_CONE, mat(0xffffff), k * 0.55, -0.45, -7.0 * L, 0.16, 0.6, 0.16); t.rotation.x = Math.PI; g.add(t); }
    for (const s of [-1, 1]) { g.add(M(G_SPH, mat(0x111111), s * R * 0.8, 0.8, -5.6 * L, 0.42)); g.add(M(G_SPH, mat(0xffffff), s * R * 0.86, 0.92, -5.8 * L, 0.16)); }
    const tf = M(G_BOX, body, 0, 0, 7.6 * L, 0.3, 5.5, 1.8); g.add(tf);
  }
  // windows / portholes
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const w = M(G_CYL, glow(0x8ff0ff), s * R * 0.98, 0.5, (-3 + k * 1.8) * L, 0.42, 0.12, 0.42); w.rotation.z = Math.PI / 2; g.add(w); }
  // tail fins
  for (const s of [-1, 1]) { const f = M(G_BOX, acc, s * 1.9, 0, 6.2 * L, 3.4, 0.25, 1.6); g.add(f); }
  g.add(M(G_BOX, acc, 0, 1.9, 6.2 * L, 0.25, 3.2, 1.6));
  const prop = new THREE.Group(); prop.position.set(0, 0, 7.6 * L);
  for (let k = 0; k < 4; k++) { const b = M(G_BOX, mat(0xd8b24a), 0, 0, 0, 0.35, 2.6, 0.12); b.rotation.z = k * Math.PI / 2; prop.add(b); }
  prop.add(M(G_SPH, mat(0xd8b24a), 0, 0, 0.1, 0.35)); g.add(prop);
  // hatch on top behind sail + lights
  g.add(M(G_CYL, acc, 0, R + 0.05, 2.2 * L, 0.8, 0.2, 0.8));
  const lamp = M(G_SPH, glow(0xfff6b0), 0, -0.3, -6.6 * L, 0.45); g.add(lamp);
  if (S.k === 'attack' || S.k === 'nuke') for (const s of [-1, 1]) { const tb = M(G_CYL, acc, s * 1.1, -0.6, -6.4 * L, 0.32, 0.3, 0.32); tb.rotation.x = Math.PI / 2; g.add(tb); }
  g.userData = { prop, L, R, sail };
  return g;
}
// Diver / captain in scuba suit with oxygen tank, mask, flippers and a 🔑 captain key badge.
function makeDiver(i, opt) {
  opt = opt || {}; const D = DIVERS[i] || DIVERS[0], g = new THREE.Group();
  const suit = mat(opt.suit != null ? opt.suit : D.suit), skin = mat(D.skin);
  const body = M(G_CYL, suit, 0, 1.25, 0, 0.42, 1.1, 0.32); g.add(body);
  const head = M(G_SPH, skin, 0, 2.15, 0, 0.36); g.add(head);
  const hood = M(G_SPH, suit, 0, 2.22, 0.05, 0.39, 0.38, 0.37); g.add(hood);
  const mask = M(G_BOX, new THREE.MeshLambertMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.8 }), 0, 2.17, -0.32, 0.5, 0.22, 0.1); g.add(mask);
  const legs = [], arms = [];
  for (const s of [-1, 1]) {
    const lg = new THREE.Group(); lg.position.set(s * 0.2, 0.75, 0); const l = M(G_CYL, suit, 0, -0.36, 0, 0.15, 0.72, 0.15); lg.add(l);
    const fl = M(G_BOX, mat(D.helm), 0, -0.78, -0.25, 0.3, 0.06, 0.75); lg.add(fl); g.add(lg); legs.push(lg);
    const ar = new THREE.Group(); ar.position.set(s * 0.5, 1.7, 0); ar.add(M(G_CYL, suit, 0, -0.35, 0, 0.12, 0.7, 0.12)); ar.add(M(G_SPH, skin, 0, -0.74, 0, 0.13)); g.add(ar); arms.push(ar);
  }
  // oxygen tank
  const tank = M(G_CYL, mat(0xd9dde0), 0, 1.35, 0.45, 0.2, 0.95, 0.2); g.add(tank); g.add(M(G_CYL, mat(0x444a50), 0, 1.88, 0.45, 0.08, 0.16, 0.08));
  const hose = M(G_TOR, mat(0x222222), 0.1, 1.95, 0.2, 0.22); hose.rotation.x = 1.2; g.add(hose);
  // 🔑 captain key badge on chest
  if (!opt.noKey) { const badge = M(G_CYL, glow(0xffd23c), 0.16, 1.5, -0.33, 0.13, 0.05, 0.13); badge.rotation.x = Math.PI / 2; g.add(badge); const kk = M(G_BOX, glow(0xfff1a0), 0.16, 1.42, -0.36, 0.05, 0.16, 0.03); g.add(kk); }
  if (opt.crown) { const cr = M(G_CYL, glow(0xffd23c), 0, 2.62, 0, 0.26, 0.18, 0.26); g.add(cr); }
  g.userData = { legs, arms };
  return g;
}
// simple walking passenger (NPC)
const PAXC = [0xe74c3c, 0x3498db, 0x2ecc71, 0xf1c40f, 0x9b59b6, 0xe67e22, 0x1abc9c, 0xfd79a8];
function makePerson(seed, hat) {
  const R = mulberry(seed * 977 + 13), g = new THREE.Group(), shirt = mat(PAXC[Math.floor(R() * PAXC.length)]), skin = mat([0xf2c199, 0xe8b088, 0xc98a5b, 0x8d5a3b][Math.floor(R() * 4)]);
  g.add(M(G_CYL, shirt, 0, 1.15, 0, 0.36, 0.95, 0.26)); g.add(M(G_SPH, skin, 0, 1.95, 0, 0.32));
  const hair = M(G_SPH, mat([0x2b1d14, 0x111111, 0x6b4423, 0xd9b25a][Math.floor(R() * 4)]), 0, 2.06, 0.04, 0.33, 0.26, 0.32); g.add(hair);
  if (hat) g.add(M(G_CYL, mat(0xffffff), 0, 2.3, 0, 0.3, 0.18, 0.3));
  const legs = [];
  for (const s of [-1, 1]) { const lg = new THREE.Group(); lg.position.set(s * 0.17, 0.7, 0); lg.add(M(G_CYL, mat(0x2c3e50), 0, -0.35, 0, 0.12, 0.7, 0.12)); g.add(lg); legs.push(lg); const ar = M(G_CYL, shirt, s * 0.45, 1.15, 0, 0.1, 0.75, 0.1); g.add(ar); }
  g.userData = { legs, ph: R() * 6 };
  return g;
}
function makeChest(big) {
  const g = new THREE.Group(), s = big ? 1.5 : 1;
  g.add(M(G_BOX, mat(0x8a5a2b), 0, 0.6 * s, 0, 2.2 * s, 1.2 * s, 1.5 * s));
  const lid = M(G_CYL, mat(0x9c6630), 0, 1.2 * s, 0, 0.75 * s, 2.2 * s, 0.75 * s); lid.rotation.z = Math.PI / 2; lid.scale.z = 1; g.add(lid);
  for (const x of [-0.7, 0.7]) g.add(M(G_BOX, mat(0xd8b24a), x * s, 0.75 * s, 0, 0.18 * s, 1.6 * s, 1.56 * s));
  g.add(M(G_BOX, glow(0xffe066), 0, 1.0 * s, -0.78 * s, 0.35 * s, 0.35 * s, 0.1 * s));
  const gl = M(G_SPH, new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0.18 }), 0, 1, 0, 2.6 * s); g.add(gl);
  return g;
}
function makePod() { const g = new THREE.Group(); const b = M(G_CYL, mat(0xf28c1e), 0, 1.4, 0, 1.1, 2.8, 1.1); g.add(b); g.add(M(G_SPH, new THREE.MeshLambertMaterial({ color: 0xaeefff, transparent: true, opacity: 0.7 }), 0, 2.9, 0, 1.05)); g.add(M(G_CYL, mat(0x555), 0, 0.1, 0, 1.4, 0.25, 1.4)); const l = M(G_SPH, glow(0xff3030), 0, 3.9, 0, 0.25); g.add(l); g.userData = { lamp: l }; return g; }
function makeFish(c, s) {
  const g = new THREE.Group(); const b = M(G_SPH, mat(c), 0, 0, 0, 0.45 * s, 0.32 * s, 1.0 * s); g.add(b);
  const t = M(G_CONE, mat(c), 0, 0, 1.1 * s, 0.55 * s, 0.8 * s, 0.12 * s); t.rotation.x = Math.PI / 2; t.scale.y = 0.9; g.add(t);
  for (const q of [-1, 1]) g.add(M(G_SPH, mat(0x111111), q * 0.3 * s, 0.08 * s, -0.6 * s, 0.08 * s));
  g.userData = { tail: t }; return g;
}
function makeWhale() { const g = new THREE.Group(); g.add(M(G_SPH, mat(0x3c5a78), 0, 0, 0, 3.2, 2.8, 9)); g.add(M(G_SPH, mat(0xd6e4ee), 0, -1.4, -1, 2.6, 1.6, 7)); const t = new THREE.Group(); t.position.z = 8.5; for (const s of [-1, 1]) { const f = M(G_SPH, mat(0x3c5a78), s * 2, 0, 1, 2.4, 0.3, 1.4); f.rotation.y = s * 0.5; t.add(f); } g.add(t); for (const s of [-1, 1]) { const f = M(G_SPH, mat(0x34506b), s * 3.4, -1, -2, 2.6, 0.3, 1.2); f.rotation.z = s * 0.3; g.add(f); } g.userData = { tail: t }; return g; }
function makeJelly(c) { const g = new THREE.Group(); const bell = M(G_SPH, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.65 }), 0, 0, 0, 1.6, 1.2, 1.6); g.add(bell); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const t = M(G_CYL, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.45 }), Math.cos(a) * 0.9, -1.8, Math.sin(a) * 0.9, 0.07, 3, 0.07); g.add(t); } return g; }
function makeCoral(R, kind) {
  const g = new THREE.Group(); const cols = [0xff5f8f, 0xff9f43, 0xb46bff, 0x3ddc97, 0xffe066, 0xff6b6b, 0x4dc3ff];
  const c = cols[Math.floor(R() * cols.length)];
  if (kind === 0) { for (let k = 0; k < 5; k++) { const b = M(G_CYL, mat(c), rnd2(R, -1, 1), 1.5 + R() * 1.5, rnd2(R, -1, 1), 0.3, 3 + R() * 3, 0.3); b.rotation.z = rnd2(R, -0.4, 0.4); g.add(b); } }
  else if (kind === 1) { g.add(M(G_SPH, mat(c), 0, 1.2, 0, 2.2 + R() * 1.5, 1.4, 2.2 + R() * 1.5)); }
  else { const f = M(G_CYL, mat(c), 0, 2, 0, 2.6 + R() * 1.5, 0.35, 2.6 + R() * 1.5); g.add(f); g.add(M(G_CYL, mat(0xc9a06a), 0, 1, 0, 0.4, 2, 0.4)); }
  return g;
}
const rnd2 = (R, a, b) => a + R() * (b - a);
function makeSeaweed(R) { const g = new THREE.Group(); for (let k = 0; k < 4; k++) { const h = 4 + R() * 5; const b = M(G_BOX, mat(R() > 0.5 ? 0x2e8b57 : 0x3aa76d), rnd2(R, -1, 1), h / 2, rnd2(R, -1, 1), 0.35, h, 0.12); b.rotation.z = rnd2(R, -0.2, 0.2); g.add(b); } return g; }
function makeMine() { const g = new THREE.Group(); g.add(M(G_SPH, mat(0x2d3436), 0, 0, 0, 1.8)); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const s = M(G_CONE, mat(0x2d3436), Math.cos(a) * 1.9, Math.sin(a) * 1.9, 0, 0.3, 1.1, 0.3); s.rotation.z = -a + Math.PI / 2; g.add(s); } const l = M(G_SPH, glow(0xff3030), 0, 0, -1.8, 0.35); g.add(l); g.userData = { lamp: l }; return g; }
function makeWarship(enemy) {
  const g = new THREE.Group(), hull = mat(enemy ? 0x5a6268 : 0xe8ecef);
  const h = M(G_BOX, hull, 0, 1.2, 0, 7, 3, 30); g.add(h); const bow = M(G_CONE, hull, 0, 1.2, -17, 3.5, 6, 3.5); bow.rotation.x = -Math.PI / 2; bow.scale.x = 1; g.add(bow);
  g.add(M(G_BOX, mat(enemy ? 0x40484e : 0xcfd8dc), 0, 4.2, 1, 5.5, 3, 12)); g.add(M(G_BOX, mat(0x90a4ae), 0, 7, 2, 3.5, 2.6, 5));
  g.add(M(G_CYL, mat(0x555), 0.8, 9.5, 3, 0.15, 5, 0.15));
  for (const z of [-9, 10]) { g.add(M(G_CYL, mat(0x37474f), 0, 3.3, z, 1.6, 1.4, 1.6)); const b = M(G_CYL, mat(0x263238), 0, 3.8, z - 3, 0.3, 5, 0.3); b.rotation.x = Math.PI / 2 - 0.1; g.add(b); }
  if (enemy) { const f = M(G_BOX, mat(0xd32f2f), 1.2, 11.5, 3, 2.2, 1.3, 0.1); g.add(f); }
  return g;
}
function makeFort() {
  const g = new THREE.Group(); g.add(M(G_CYL, mat(0x4b5560), 0, 4, 0, 11, 8, 11)); g.add(M(G_SPH, mat(0x5d6a75), 0, 8, 0, 10, 5, 10));
  const tur = new THREE.Group(); tur.position.y = 11; tur.add(M(G_SPH, mat(0x374049), 0, 0, 0, 3.2, 2.2, 3.2)); for (const s of [-1, 1]) { const b = M(G_CYL, mat(0x222a30), s * 1.1, 0.6, -5, 0.45, 8, 0.45); b.rotation.x = Math.PI / 2; tur.add(b); } g.add(tur);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const w = M(G_BOX, glow(0xff6b4a), Math.cos(a) * 11, 4.5, Math.sin(a) * 11, 1.4, 1.2, 1.4); g.add(w); }
  g.userData = { tur }; return g;
}
function makeIsland(R, r, h, snow) { const g = new THREE.Group(); const c = M(G_CONE, mat(snow ? 0xeaf4f8 : 0x5aa84a), 0, h / 2 - 1, 0, r, h, r); g.add(c); const b = M(G_CYL, mat(0xf1e2a8), 0, 0.2, 0, r * 1.05, 1.6, r * 1.05); g.add(b); if (!snow) for (let k = 0; k < 5; k++) { const a = R() * 6.28, d = r * (0.45 + R() * 0.3); const t = M(G_CYL, mat(0x8a5a2b), Math.cos(a) * d, 2.5, Math.sin(a) * d, 0.3, 4, 0.3); g.add(t); const l = M(G_SPH, mat(0x2e9d4f), Math.cos(a) * d, 5, Math.sin(a) * d, 1.8, 0.8, 1.8); g.add(l); } return g; }
function makeIceberg(R, r) { const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.92 }); const top = M(G_CONE, m, 0, r * 0.5, 0, r, r * (0.8 + R()), r * 0.9); top.rotation.y = R() * 3; g.add(top); const bot = M(G_CONE, m, 0, -r * 1.1, 0, r * 1.3, r * 2.4, r * 1.2); bot.rotation.x = Math.PI; g.add(bot); return g; }
function makeGalleon() {
  const g = new THREE.Group(), w = mat(0x6b4423), d = mat(0x4a2e16);
  const h = M(G_SPH, w, 0, 3, 0, 6, 4.5, 20); g.add(h); g.add(M(G_BOX, d, 0, 6.5, 6, 9, 4, 9));
  for (const z of [-4, 6]) { const m = M(G_CYL, d, 0, 14, z, 0.6, 22, 0.6); m.rotation.z = z === 6 ? 0.25 : -0.12; g.add(m); }
  const mast = M(G_CYL, d, 0, 8, -14, 0.5, 16, 0.5); mast.rotation.x = -0.9; g.add(mast);
  g.rotation.z = 0.35; return g;
}
function makeRuin() { const g = new THREE.Group(), s = mat(0x8d8a7a); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const c = M(G_CYL, s, Math.cos(a) * 12, 5 + (k % 2) * 2, Math.sin(a) * 12, 1.4, 10 + (k % 2) * 4, 1.4); g.add(c); } g.add(M(G_CYL, s, 0, 0.6, 0, 17, 1.2, 17)); g.add(M(G_BOX, s, 0, 4, 0, 6, 8, 6)); return g; }
function makeVent() { const g = new THREE.Group(); const c = M(G_CONE, mat(0x2b2b30), 0, 5, 0, 6, 10, 6); g.add(c); const top = M(G_CYL, glow(0xff6a1a), 0, 10, 0, 2, 0.6, 2); g.add(top); return g; }
