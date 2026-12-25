
// ======================= COMBAT =======================
// EN types: 0 patrol sub, 1 warship (surface), 2 sea mine, 3 underwater fort
let EN = [], PR = [], FX = [];
function clearCombat() { for (const e of EN) scene.remove(e.o); for (const q of PR) scene.remove(q.o); for (const f of FX) scene.remove(f.o); EN = []; PR = []; FX = []; }
function addEnemy(ty, x, z, id) {
  let o, y, hp;
  const g = ground(x, z);
  if (ty === 0) { o = makeSub(3, 0x8a2f2f); y = g + 14 + Math.random() * 14; hp = 60; }
  else if (ty === 1) { o = makeWarship(true); y = -0.6; hp = 110; }
  else if (ty === 2) { o = makeMine(); y = g + 6 + Math.random() * 16; hp = 10; }
  else { o = makeFort(); y = g; hp = 260; }
  o.position.set(x, y, z); scene.add(o);
  const e = { id: id != null ? id : EN.length, ty, x, y, z, y0: y, hx: x, hz: z, yaw: Math.random() * 6.28, hp, mhp: hp, o, dead: 0, fireT: rnd(2, 5), ph: Math.random() * 6, respT: 0, vx: 0, vz: 0 };
  EN.push(e); return e;
}
function buildEnemies() {
  clearCombat(); if (!armed() || G.tut) return;
  const B = W.bound, R = mulberry(77 + W.mi), n = W.mi === 0 ? 1 : 1.2;
  const spots = []; let tries = 0;
  while (spots.length < 22 && tries < 500) { tries++; const x = rnd2(R, -B * 0.9, B * 0.9), z = rnd2(R, -B * 0.9, B * 0.9); if (Math.hypot(x, z) < 170) continue; if (W.ports.some((P) => Math.hypot(P.x - x, P.z - z) < 150)) continue; spots.push([x, z]); }
  spots.forEach(([x, z], k) => { const ty = W.mi === 4 ? [0, 2, 0, 3, 2, 1][k % 6] : [0, 0, 2, 1, 0, 2, 3][k % 7]; addEnemy(ty, x, z); });
}
function explode(x, y, z, s) {
  burst(x, y, z, [0xffb13b, 0xff5a2a, 0xfff1a0, 0xffffff], Math.floor(18 * s), 10 * s, 0.9, 0.9 * s);
  bubbles(x, y, z, Math.floor(12 * s));
  const ball = new THREE.Mesh(G_SPH, new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.85, depthWrite: false })); ball.position.set(x, y, z); scene.add(ball); FX.push({ o: ball, t: 0.45, T: 0.45, k: 'ball', s });
  sfx.boom(s);
}
function killEnemy(e, by) {
  if (e.dead) return; e.dead = 1; e.respT = 25; e.o.visible = false; explode(e.x, e.y + (e.ty === 3 ? 6 : 0), e.z, e.ty === 3 ? 2.4 : e.ty === 1 ? 2 : 1.3);
  const p = G.P.find((q) => q.slot === by); if (p) { p.kills++; const pts = [50, 80, 20, 200][e.ty]; p.score += pts; p.coins += Math.round(pts / 4); if (p.local) say(p, ['💥 จัดการเรือดำน้ำศัตรู!', '💥 จมเรือรบศัตรู!', '💥 ระเบิดทุ่นระเบิด!', '🏆 ทำลายป้อมใต้น้ำ!'][e.ty] + ' +' + pts, 2, 'ok'); }
  if (G.online) netSend({ t: 'kd', id: e.id, by });
}
function fireProj(kind, x, y, z, dx, dy, dz, owner, tgt) {
  let o;
  if (kind === 'nuke') { o = new THREE.Group(); const b = M(G_CYL, mat(0x3a3a3a), 0, 0, 0, 0.9, 5, 0.9); b.rotation.x = Math.PI / 2; o.add(b); o.add(M(G_SPH, glow(0xffe14d), 0, 0, -2.6, 0.9)); const s = label('☢️', '#ffe14d', 64, 64, 44); s.position.y = 2.5; s.scale.set(2.4, 2.4, 1); o.add(s); }
  else if (kind === 'mis') { o = new THREE.Group(); const b = M(G_CYL, mat(0xdfe6ea), 0, 0, 0, 0.38, 3.4, 0.38); b.rotation.x = Math.PI / 2; o.add(b); const n = M(G_CONE, mat(0xe03a2f), 0, 0, -2, 0.38, 0.9, 0.38); n.rotation.x = -Math.PI / 2; o.add(n); }
  else if (kind === 'harp') { o = M(G_CYL, mat(0xd0d6da), 0, 0, 0, 0.12, 2.2, 0.12); o.rotation.x = Math.PI / 2; const gg = new THREE.Group(); gg.add(o); o = gg; }
  else if (kind === 'eshot') { o = M(G_SPH, glow(0xff4040), 0, 0, 0, 0.6); }
  else { o = new THREE.Group(); const b = M(G_CYL, mat(kind === 'etor' ? 0x553333 : 0x3d4a3a), 0, 0, 0, 0.42, 3.2, 0.42); b.rotation.x = Math.PI / 2; o.add(b); const n = M(G_SPH, mat(0xc0392b), 0, 0, -1.6, 0.42); o.add(n); }
  o.position.set(x, y, z); scene.add(o);
  const sp = { torp: 62, mis: 70, nuke: 42, harp: 55, eshot: 48, etor: 40 }[kind];
  const q = { kind, o, x, y, z, dx, dy, dz, sp, owner, tgt: tgt || null, life: kind === 'nuke' ? 9 : kind === 'mis' ? 7 : 4.5, t: 0 };
  PR.push(q); return q;
}
function dirOf(p) { const cp = Math.cos(p.pitch); return [Math.sin(p.yaw) * cp, Math.sin(p.pitch), -Math.cos(p.yaw) * cp]; }
function findLock(p, range) {
  let b = null, bd = range; const [fx, fy, fz] = p.out ? [Math.sin(p.yaw), 0, -Math.cos(p.yaw)] : dirOf(p);
  const list = EN.filter((e) => !e.dead).concat(TUT.targets.filter((e) => !e.dead));
  for (const e of list) { const dx = e.x - p.x, dy = e.y - p.y, dz = e.z - p.z, d = Math.hypot(dx, dy, dz); if (d > range || d < 1) continue; const dot = (dx * fx + dy * fy + dz * fz) / d; if (dot < 0.55) continue; if (d < bd) { bd = d; b = e; } }
  b = pvpLockPlayers(p, range, b, b ? bd : range);
  return b;
}
function stepPlayerWeapons(p, dt) {
  p.torpT -= dt; p.miT -= dt; p.nkT -= dt; p.harpT -= dt;
  if (!armed() && !TUT.on) return;
  const B = p.btn;
  if (!p.out) {
    if (B.torp && p.torpT <= 0) { if (p.torp > 0) { p.torpT = p.sv.rapid ? 0.16 : 0.32; p.torp--; const [dx, dy, dz] = dirOf(p); fireProj('torp', p.x + dx * 8, p.y + dy * 8, p.z + dz * 8, dx, dy, dz, p.slot); sfx.torp(); bubbles(p.x + dx * 8, p.y, p.z + dz * 8, 3); tutEvent(p, 'torp'); if (G.online) netSend({ t: 'fp', k: 'torp', s: p.slot }); } else { p.torpT = 0.6; sfx.nope(); say(p, 'ตอร์ปิโดหมด! ไปเติมพลังที่ท่าเรือ', 1.5, 'bad'); } }
    if (B.mis && p.miT <= 0) { B.mis = false; fireMissile(p); }
    if (B.nk && p.nkT <= 0) { B.nk = false; fireNuke(p); }
    if (B.flare) { B.flare = false; dropFlare(p); }
  } else {
    if (B.harp && p.harpT <= 0) { p.harpT = 0.35; const dx = Math.sin(p.yaw), dz = -Math.cos(p.yaw); fireProj('harp', p.x + dx * 1.5, p.y + 1.2, p.z + dz * 1.5, dx, p.walk ? 0 : 0, dz, p.slot); sfx.harp(); }
  }
}
function fireMissile(p) {
  if (p.mi <= 0) { sfx.nope(); say(p, '🚀 มิสไซล์หมดแล้ว', 1.4, 'bad'); return; }
  p.miT = 0.9; p.mi--; const [dx, dy, dz] = dirOf(p); let tgt = p.lock || findLock(p, 520); if (!tgt) { let bd = 560; const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw); for (const e of EN) { if (e.dead) continue; const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, e.y - p.y, dz); if (d < bd && d > 1 && (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1) > 0.3) { bd = d; tgt = e; } } }
  fireProj('mis', p.x + dx * 7, p.y + 1.5, p.z + dz * 7, dx, dy, dz, p.slot, tgt); sfx.mis(); tutEvent(p, 'mis'); if (G.online) netSend({ t: 'fp', k: 'mis', s: p.slot });
}
function fireNuke(p) {
  if (p.nk <= 0) { sfx.nope(); say(p, '☢️ ไม่มีตอร์ปิโดนิวเคลียร์ ไปซื้อที่ร้านอาวุธ', 1.8, 'bad'); return; }
  p.nkT = 3; p.nk--; const [dx, dy, dz] = dirOf(p); fireProj('nuke', p.x + dx * 9, p.y, p.z + dz * 9, dx, dy * 0.5, dz, p.slot); sfx.mis(); say(p, '☢️ ยิงตอร์ปิโดนิวเคลียร์!', 1.6, 'bad'); if (G.online) netSend({ t: 'fp', k: 'nuke', s: p.slot });
}
function dropFlare(p) { if (p.fl <= 0) { sfx.nope(); return; } p.fl--; p.flareT = 5; for (let k = 0; k < 40; k++) part(p.x + rnd(-2, 2), p.y + rnd(-2, 2), p.z + rnd(-2, 2), rnd(-6, 6), rnd(-3, 6), rnd(-6, 6), rnd(2, 4), rnd(0.4, 1.1), 0xffffff, 0.2, 0.7); sfx.bubble(); say(p, '🫧 ปล่อยฟองอากาศลวง! ศัตรูสับสน', 1.6, 'ok'); }
function nukeBlast(x, y, z, owner) {
  sfx.nuke();
  // shockwave ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 48), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.9 })); ring.rotation.x = Math.PI / 2; ring.position.set(x, y, z); scene.add(ring); FX.push({ o: ring, t: 2.2, T: 2.2, k: 'shock' });
  const ring2 = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: 0.5, depthWrite: false })); ring2.position.set(x, y, z); scene.add(ring2); FX.push({ o: ring2, t: 1.2, T: 1.2, k: 'sphere' });
  // mushroom cloud: stem + cap, rising
  const cloud = new THREE.Group(); const stm = M(G_CYL, new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.85 }), 0, 0, 0, 1, 1, 1); stm.position.y = 0; cloud.add(stm);
  const cap = M(G_SPH, new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.85 }), 0, 1, 0, 1, 0.55, 1); cloud.add(cap);
  const cap2 = M(G_SPH, new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.7 }), 0, 1.1, 0, 0.6, 0.4, 0.6); cloud.add(cap2);
  cloud.position.set(x, y, z); scene.add(cloud); FX.push({ o: cloud, t: 6, T: 6, k: 'mush', y0: y, surf: Math.max(y, -2) });
  burst(x, y, z, [0xfff1a0, 0xffa030, 0xffffff, 0xff5020], 60, 40, 2, 2.5);
  for (let k = 0; k < 80; k++) part(x + rnd(-8, 8), y + rnd(-4, 4), z + rnd(-8, 8), rnd(-4, 4), rnd(6, 22), rnd(-4, 4), rnd(2, 5), rnd(0.6, 2), 0xeafaff, 0.3, 0.6);
  const R = 170;
  for (const e of EN.concat(TUT.targets)) if (!e.dead && dist3(e, { x, y, z }) < R) { e.hp -= 400; if (e.hp <= 0) { if (e.practice) killTarget(e, owner); else killEnemy(e, owner); } }
  for (const p of G.P) if (p.local && p.slot === owner && dist3(p, { x, y, z }) < R * 0.8 && dist3(p, { x, y, z }) > 25) hurt(p, 20);
  for (const p of G.P) if (p.local && p.slot !== owner && !(G.pvp && armed()) && dist3(p, { x, y, z }) < R * 0.8 && dist3(p, { x, y, z }) > 25) hurt(p, 20);
  pvpNuke(x, y, z, owner);
  G.flash = 1;
}
function stepCombat(dt, t) {
  // enemies
  if (armed() && !G.tut) for (const e of EN) {
    if (e.dead) { if (isHost()) { e.respT -= dt; if (e.respT <= 0) { e.dead = 0; e.hp = e.mhp; e.o.visible = true; if (G.online) netSend({ t: 'rs', id: e.id }); } } continue; }
    if (!isHost()) { e.x += e.vx * dt; e.z += e.vz * dt; e.o.position.set(e.x, e.y, e.z); e.o.rotation.y = -e.yaw; continue; }
    // nearest player
    let tp = null, td = 1e9; for (const p of G.P) { if (p.dead > 0) continue; const d = dist3(p, e); if (d < td) { td = d; tp = p; } }
    const aggro = tp && td < (e.ty === 3 ? 260 : 230) && !(tp.flareT > 0);
    if (e.ty === 0) {
      let want = e.yaw; if (aggro) want = Math.atan2(tp.x - e.x, -(tp.z - e.z)); else { e.ph += dt * 0.25; want = e.ph + Math.atan2(e.hx - e.x, -(e.hz - e.z)) * 0; want = Math.atan2(e.hx + Math.cos(e.ph) * 60 - e.x, -(e.hz + Math.sin(e.ph) * 60 - e.z)); }
      e.yaw = wrapA(e.yaw + clamp(wrapA(want - e.yaw), -dt * 0.8, dt * 0.8)); const sp = aggro ? 13 : 8; e.vx = Math.sin(e.yaw) * sp; e.vz = -Math.cos(e.yaw) * sp; e.x += e.vx * dt; e.z += e.vz * dt;
      if (aggro) e.y = lerp(e.y, tp.y, dt * 0.5); e.y = clamp(e.y, ground(e.x, e.z) + 6, -4);
      if (W.ports.some((P) => Math.hypot(P.x - e.x, P.z - e.z) < DOME_R + 10)) { e.yaw += Math.PI; }
    } else if (e.ty === 1) { e.ph += dt * 0.08; e.x = e.hx + Math.cos(e.ph) * 90; e.z = e.hz + Math.sin(e.ph) * 90; e.yaw = Math.atan2(-Math.sin(e.ph), -Math.cos(e.ph)); e.vx = 0; e.vz = 0; }
    else if (e.ty === 2) { e.y = e.y0 + Math.sin(t * 0.8 + e.ph) * 1.5; e.o.rotation.y += dt * 0.4; if (tp && td < 9) { e.hp = 0; killEnemy(e, -1); hurt(tp, 30); } }
    if (e.ty === 3) { const tur = e.o.userData.tur; if (tp) tur.rotation.y = -Math.atan2(tp.x - e.x, -(tp.z - e.z)); }
    if (e.ty !== 2 && aggro) { e.fireT -= dt; if (e.fireT <= 0) { e.fireT = e.ty === 3 ? 2.2 : rnd(3, 4.5); const dx = tp.x - e.x, dy = tp.y - e.y, dz = tp.z - e.z, d = Math.hypot(dx, dy, dz) || 1; const k = e.ty === 1 ? 'eshot' : 'etor'; fireProj(k, e.x, e.y + (e.ty === 3 ? 11 : e.ty === 1 ? 3 : 0), e.z, dx / d, dy / d, dz / d, -1, e.ty === 0 ? tp : null); if (G.online) netSend({ t: 'ef', k, a: [r2(e.x), r2(e.y), r2(e.z)], d: [r3(dx / d), r3(dy / d), r3(dz / d)] }); } }
    e.o.position.set(e.x, e.y, e.z); if (e.ty !== 2) e.o.rotation.y = -e.yaw;
    if (e.ty === 0) e.o.userData.prop.rotation.z += dt * 8;
  }
  for (const e of TUT.targets) { if (!e.dead) { e.o.position.y = e.y0 + Math.sin(t * 1.5 + e.ph) * 1.2; e.o.rotation.y += dt * 0.6; } }
  // projectiles
  for (let i = PR.length - 1; i >= 0; i--) {
    const q = PR[i]; q.life -= dt; q.t += dt; let dead = q.life <= 0;
    const enemy = q.kind === 'eshot' || q.kind === 'etor';
    if ((q.kind === 'mis' || q.kind === 'etor') && q.tgt && !q.tgt.dead) { const tg = q.tgt; const dx = tg.x - q.x, dy = (tg.y + (tg.ty === 3 ? 6 : 0)) - q.y, dz = tg.z - q.z, d = Math.hypot(dx, dy, dz) || 1; const k = Math.min(1, dt * 3.2); q.dx = lerp(q.dx, dx / d, k); q.dy = lerp(q.dy, dy / d, k); q.dz = lerp(q.dz, dz / d, k); const n = Math.hypot(q.dx, q.dy, q.dz) || 1; q.dx /= n; q.dy /= n; q.dz /= n; }
    if (q.kind === 'mis' && (!q.tgt || q.tgt.dead || (isPlT(q.tgt) && q.tgt.dead > 0))) { const f = findLock({ x: q.x, y: q.y, z: q.z, yaw: Math.atan2(q.dx, -q.dz), pitch: 0, out: true }, 200); if (f) q.tgt = f; }
    q.x += q.dx * q.sp * dt; q.y += q.dy * q.sp * dt; q.z += q.dz * q.sp * dt;
    q.o.position.set(q.x, q.y, q.z); q.o.rotation.set(0, -Math.atan2(q.dx, -q.dz), 0); q.o.rotateX(Math.asin(clamp(q.dy, -1, 1)));
    if (q.t > 0.05) { if (q.kind === 'nuke') bubbles(q.x, q.y, q.z, 2, 0xfff1a0); else if (q.kind === 'mis') part(q.x, q.y, q.z, 0, 0.5, 0, 0.6, 0.35, 0xdff8ff, 0.5, 0.6); else if (!enemy && Math.random() < 0.5) part(q.x, q.y, q.z, 0, 0.6, 0, 0.5, 0.2, 0xdff8ff, 0.3, 0.5); }
    if (q.y < ground(q.x, q.z) + 0.5 || q.y > (q.kind === 'mis' ? 8 : 3)) { dead = true; if (q.kind === 'nuke') nukeBlast(q.x, q.y, q.z, q.owner); else if (q.kind !== 'harp') explode(q.x, q.y, q.z, 0.5); }
    if (!dead && !enemy) {
      const dmg = { torp: 22, mis: 45, nuke: 999, harp: 14 }[q.kind], rad = q.kind === 'nuke' ? 7 : 5.5;
      for (const e of EN) { if (e.dead) continue; const rr = rad + (e.ty === 3 ? 10 : e.ty === 1 ? 9 : e.ty === 2 ? 2.5 : 6); if (dist3(e, q) < rr) { dead = true; if (q.kind === 'nuke') break; e.hp -= dmg; burst(q.x, q.y, q.z, [0xffd27a, 0xffffff], 8, 6, 0.5); if (e.hp <= 0) killEnemy(e, q.owner); else { sfx.hit(); const p = G.P.find((x) => x.slot === q.owner); if (p && p.local && G.online) netSend({ t: 'eh', id: e.id, d: dmg, by: q.owner }); if (p && p.local && !G.online) {} } break; } }
      if (!dead || q.kind === 'nuke') for (const e of TUT.targets) { if (e.dead) continue; if (dist3(e, q) < rad + 5) { dead = true; if (q.kind === 'nuke') break; e.hp -= dmg; if (e.hp <= 0) killTarget(e, q.owner); else burst(q.x, q.y, q.z, [0xffd27a], 6, 5, 0.4); break; } }
      if (q.kind === 'nuke' && dead && q.life > 0) { nukeBlast(q.x, q.y, q.z, q.owner); }
      if (!dead && pvpProjHit(q)) dead = true;
      // friendly fire off; mines etc done
    } else if (!dead && enemy) {
      for (const p of G.P) { if (!p.local || p.dead > 0) continue; if (p.flareT > 0) continue; const rr = p.out ? 2.5 : 7; if (dist3(p, q) < rr) { dead = true; explode(q.x, q.y, q.z, 0.7); hurt(p, q.kind === 'eshot' ? 10 : 16); break; } }
    }
    if (dead) { scene.remove(q.o); PR.splice(i, 1); }
  }
  for (const p of G.P) { if (p.flareT > 0) p.flareT -= dt; if (p.local && !p.out && armed()) { p.lock = findLock(p, 520); } else p.lock = null; }
  // fx
  for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i]; f.t -= dt; const k = 1 - f.t / f.T; if (f.t <= 0) { scene.remove(f.o); FX.splice(i, 1); continue; }
    if (f.k === 'ball') { f.o.scale.setScalar(1 + k * 9 * f.s); f.o.material.opacity = 0.85 * (1 - k); }
    if (f.k === 'shock') { f.o.scale.set(10 + k * 260, 10 + k * 260, 10 + k * 260); f.o.material.opacity = 0.9 * (1 - k); }
    if (f.k === 'sphere') { f.o.scale.setScalar(5 + k * 90); f.o.material.opacity = 0.55 * (1 - k); }
    if (f.k === 'mush') { const s = 6 + k * 22; f.o.scale.set(s, s * (0.6 + k * 1.6), s); const rise = Math.min(1, k * 2.2); f.o.position.y = f.y0 + rise * (f.surf - f.y0 + 10) + k * 30; f.o.children.forEach((c) => { c.material.opacity = Math.max(0, 0.85 * (1 - k * k)); }); if (Math.random() < 0.5) part(f.o.position.x + rnd(-s, s), f.o.position.y + s, f.o.position.z + rnd(-s, s), rnd(-3, 3), rnd(1, 4), rnd(-3, 3), 1.5, rnd(1, 3), 0xffc080, 0.5, 0.5); }
  }
  if (G.flash > 0) G.flash -= dt * 1.2;
}
