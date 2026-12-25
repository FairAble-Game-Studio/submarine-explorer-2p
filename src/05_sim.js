
// ======================= SIMULATION =======================
const portAt = (x, z) => W.ports.find((P) => Math.hypot(P.x - x, P.z - z) < DOME_R + 8) || null;
const insideDome = (x, z) => W.ports.find((P) => Math.hypot(P.x - x, P.z - z) < DOME_R - 1) || null;
function subPos(p) { return p.out && p.pk ? p.pk : p; }
function exitSub(p) {
  if (p.out || p.dead > 0) return;
  const rx = Math.cos(p.yaw), rz = Math.sin(p.yaw);
  p.pk = { x: p.x, y: p.y, z: p.z, yaw: p.yaw };
  p.out = true; p.x += rx * 5; p.z += rz * 5; p.spd = 0; p.vx = p.vz = p.vy = 0; p.camOk = false; p.grace = Math.max(p.grace, 2);
  bubbles(p.x, p.y, p.z, 14); sfx.board(); say(p, '🤿 ลงจากเรือแล้ว! ว่ายเล่นได้เลย กด 🔑 เพื่อขึ้นเรือกลับ', 2.6, 'ok');
  if (p.local && G.online) netSend({ t: 'ex', s: p.slot });
  tutEvent(p, 'exit');
}
function canBoard(p) { if (!p.out || !p.pk) return false; return Math.hypot(p.pk.x - p.x, p.pk.z - p.z) < 17 && Math.abs(p.pk.y - p.y) < 12; }
function boardSub(p) {
  if (!canBoard(p)) { say(p, '🔑 ว่ายเข้าไปใกล้เรือดำน้ำก่อนนะ', 1.6); sfx.nope(); return; }
  const k = p.pk; p.out = false; p.x = k.x; p.y = k.y; p.z = k.z; p.yaw = k.yaw; p.pk = null; p.spd = 0; p.vx = p.vy = p.vz = 0; p.pitch = 0; p.camOk = false;
  loadFol(p); bubbles(p.x, p.y + 2, p.z, 10); sfx.board(); say(p, '🔑 ขึ้นเรือดำน้ำแล้ว! ออกเดินทางกันเลย', 2, 'ok');
  tutEvent(p, 'board');
}
const freeSeats = (p) => SUBS[p.sub].cap - p.pax.length - p.fol.length;
function loadFol(p) { let n = 0; while (p.fol.length && p.pax.length < SUBS[p.sub].cap) { p.pax.push(p.fol.pop().dest); n++; } for (const f of p.fol) { f.state = 'wait'; } p.fol = []; if (n) { sfx.board(); say(p, '👥 ผู้โดยสารขึ้นเรือดำน้ำ +' + n + ' (' + p.pax.length + '/' + SUBS[p.sub].cap + ')', 2.2, 'ok'); } if (n) tutEvent(p, 'escort'); }
function nearestPort(x, z) { let b = null, d = 1e9; for (const P of W.ports) { const q = Math.hypot(P.x - x, P.z - z); if (q < d) { d = q; b = P; } } return b; }
function dockedPort(p) { const s = subPos(p); for (const P of W.ports) { if (Math.hypot(P.dock.x - s.x, P.dock.z - s.z) < 34 && Math.abs(P.fy - s.y) < 22) return P; } return null; }

// context action for the big action button when diver / explore
function useOf(p) {
  if (p.dead > 0) return null;
  if (!p.out) {
    const P = dockedPort(p); if (P && paxMode() && p.pax.some((d) => d === P.i)) return { k: 'deliver', P, t: '🧳 ส่งผู้โดยสาร' };
    return { k: 'exit', t: '🤿 ลงจากเรือ' };
  }
  if (canBoard(p)) return { k: 'board', t: '🔑 ขึ้นเรือดำน้ำ' };
  const P = insideDome(p.x, p.z);
  if (P) {
    for (const s of P.shops) if (Math.hypot(s.x - p.x, s.z - p.z) < 6.5) return { k: 'shop', s, P, t: SHOPS[s.k].n.split(' ')[0] + ' เข้าร้าน' };
    if (paxMode()) { const waiting = P.pax.filter((q) => q.state === 'wait').length; if (waiting && Math.hypot(P.gate.x - p.x, P.gate.z - p.z) < 18) return { k: 'call', P, t: '👋 เรียกผู้โดยสาร' }; }
    if (paxMode() && p.fol.some((f) => f.dest === P.i)) return { k: 'deliverFol', P, t: '🧳 ส่งผู้โดยสาร' };
  }
  // treasure up close
  for (const c of W.chests) if (!c.got && Math.hypot(c.x - p.x, c.z - p.z) < 7 && Math.abs(c.y + 1 - p.y) < 7) return { k: 'chest', c, t: '💰 เปิดหีบสมบัติ' };
  for (const c of W.pods) if (!c.got && Math.hypot(c.x - p.x, c.z - p.z) < 8 && Math.abs(c.y + 1 - p.y) < 8) return { k: 'pod', c, t: '🛟 ช่วยแคปซูลวิจัย' };
  return { k: 'exit', t: '🔑 กลับไปที่เรือ' , far: 1 };
}
function doAction(p) {
  const u = useOf(p); if (!u) return;
  if (u.k === 'exit') { if (!p.out) exitSub(p); else { say(p, '🚤 เรือดำน้ำจอดอยู่ตรงนี้ ว่ายกลับไปใกล้ๆ แล้วกด 🔑', 2); pingParked(p); } return; }
  if (u.k === 'board') return boardSub(p);
  if (u.k === 'shop') { if (SHOPS[u.s.k].w && !armed()) { say(p, '🕊️ โหมดผู้โดยสาร ร้านอาวุธปิดนะ ไปร้านอื่นกัน', 2.2); return; } openShop(p, u.s.k); return; }
  if (u.k === 'call') { const n = Math.min(u.P.pax.filter((q) => q.state === 'wait').length, freeSeats(p)); if (n <= 0) { say(p, '👥 เรือเต็มแล้ว (' + SUBS[p.sub].cap + ' ที่นั่ง)', 2); sfx.nope(); return; } let k = 0; for (const q of u.P.pax) { if (k >= n) break; if (q.state !== 'wait') continue; q.state = 'follow'; q.owner = p.slot; p.fol.push(q); k++; } sfx.board(); say(p, '👋 ผู้โดยสาร ' + n + ' คนตามมาแล้ว! พาไปขึ้นเรือดำน้ำ 🔑', 3, 'ok'); tutEvent(p, 'call'); return; }
  if (u.k === 'deliver' || u.k === 'deliverFol') { deliver(p, u.P); return; }
  if (u.k === 'chest') { takeChest(p, u.c); return; }
  if (u.k === 'pod') { takePod(p, u.c); return; }
}
function pingParked(p) { if (p.pk) { p.meshes.ring.visible = true; } }
function deliver(p, P) {
  let n = 0; p.pax = p.pax.filter((d) => { if (d === P.i) { n++; return false; } return true; });
  const keep = []; for (const f of p.fol) { if (f.dest === P.i) { n++; f.state = 'wait'; f.x = f.hx; f.z = f.hz; } else keep.push(f); } p.fol = keep;
  if (!n) return;
  p.deliv += n; const pts = n * 40; p.score += pts; p.coins += n * 15; sfx.win(); say(p, '🎉 ส่งผู้โดยสารถึง ' + P.flag + ' ' + P.name + ' +' + n + ' คน! +' + pts + ' คะแนน', 3, 'ok');
  burst(p.x, p.y + 2, p.z, [0xffd23c, 0x7dffb0, 0xff6bd6], 24, 8, 1.2);
  if (p.local && G.online) netSend({ t: 'dl', s: p.slot, i: P.i });
}
function takeChest(p, c) { if (c.got) return; c.got = 1; c.o.visible = false; p.tre++; const pts = c.big ? 100 : 40; p.score += pts; p.coins += c.big ? 40 : 15; sfx.coin(); burst(c.x, c.y + 1.5, c.z, [0xffd23c, 0xfff1a0, 0xffffff], 22, 7, 1.1); say(p, (c.big ? '👑 หีบสมบัติใบใหญ่! +' : '💰 ได้หีบสมบัติ! +') + pts + ' คะแนน', 2, 'ok'); if (p.local && G.online) netSend({ t: 'ch', id: c.id }); tutEvent(p, 'chest'); }
function takePod(p, c) { if (c.got) return; c.got = 1; c.o.visible = false; p.resc++; p.score += 60; p.coins += 20; sfx.win(); burst(c.x, c.y + 2, c.z, [0xff8a3d, 0xffffff], 18, 6, 1); say(p, '🛟 ช่วยแคปซูลวิจัยสำเร็จ! +60', 2, 'ok'); if (p.local && G.online) netSend({ t: 'pd', id: c.id }); }

// shop
function openShop(p, k) { p.shop = k; sfx.click(); if (p.view === 0 || G.mode !== '2p') renderShop(p); else renderShop(p); }
function price(p, it) { const id = it[0]; if ((id === 'eng' || id === 'arm' || id === 'mis') && p.sv[id] >= 3) return null; if (id === 'rapid' && p.sv.rapid) return null; return it[3]; }
function buyItem(p, id) {
  const it = SHOPS[p.shop] && SHOPS[p.shop].it.find((q) => q[0] === id); if (!it) return; const pr = price(p, it); if (pr == null) { say(p, 'อัปเกรดเต็มแล้ว ⭐', 1.4); return; }
  if (p.coins < pr) { say(p, '🪙 เหรียญไม่พอ เก็บสมบัติหรือส่งผู้โดยสารก่อนนะ', 2, 'bad'); sfx.nope(); return; }
  p.coins -= pr; sfx.coin();
  if (id === 'meal' || id === 'fix') { p.hp = mxHp(p); if (id === 'fix') p.bat = 100; }
  if (id === 'o2') p.o2 = 100;
  if (id === 'juice') p.sv.juice = 90;
  if (id === 'full') { p.torp = 40; p.mi = mxMi(p); p.fl = 3; p.nk = Math.max(p.nk, 1); }
  if (id === 'torp') p.torp += 10;
  if (id === 'nuke') p.nk += 1;
  if (id === 'rapid' || id === 'eng' || id === 'arm' || id === 'mis' || id === 'paint' || id === 'bub' || id === 'crown' || id === 'gold') { p.sv[id] = (p.sv[id] || 0) + 1; if (id === 'mis') p.mi = mxMi(p); if (id === 'arm') p.hp = mxHp(p); }
  if (['paint', 'crown', 'gold'].includes(id)) refit(p);
  say(p, '✅ ' + it[1], 1.6, 'ok'); renderShop(p);
}

function hurt(p, d, by) { if (!p.local || p.dead > 0 || p.grace > 0 || !armed()) return; p.hp -= d; p.hurtT = 0.3; sfx.hit(); if (p.hp <= 0) die(p); }
function die(p) { p.hp = 0; p.dead = 3; explode(p.x, p.y, p.z, 1.6); say(p, '💫 ไม่เป็นไรนะ! กลับมาใหม่ใน 3 วิ', 3, 'bad'); }
function respawn(p) { p.dead = 0; p.hp = mxHp(p); p.o2 = 100; p.grace = 4; const P = nearestPort(p.x, p.z); if (p.out) { p.out = false; p.pk = null; } spawnAt(p, P.i, p.slot); }

function stepPlayer(p, dt) {
  if (!p.local) return remoteStep(p, dt);
  if (p.dead > 0) { p.dead -= dt; if (p.dead <= 0) respawn(p); return; }
  p.grace = Math.max(0, p.grace - dt); p.msgT -= dt; p.hurtT -= dt;
  for (const k in p.sv) if (k === 'juice' && p.sv.juice > 0) p.sv.juice -= dt;
  const I = p.in, B = p.btn, m = Math.min(1, Math.hypot(I.x, I.y));
  const vert = (B.up ? 1 : 0) - (B.down ? 1 : 0);
  if (!p.out) {
    // ---- submarine ----
    const A = SUBS[p.sub], vmax = A.v * (1 + 0.1 * p.sv.eng);
    if (Math.abs(I.x) > 0.08) p.yaw = wrapA(p.yaw + I.x * dt * 1.25); // I.x > 0 = push right = turn right (+yaw, toward +X when facing -Z)
    const want = m < 0.06 ? 0.0 : (I.y > 0 ? I.y : I.y * 0.45) * vmax;
    p.spd = lerp(p.spd, want, 1 - Math.exp(-dt * 1.8));
    const vyT = vert * 11; p.vy = lerp(p.vy, vyT, 1 - Math.exp(-dt * 3));
    const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw);
    p.vx = fx * p.spd; p.vz = fz * p.spd;
    p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt;
    p.pitch = lerp(p.pitch, clamp(p.vy / 14, -0.5, 0.5), 1 - Math.exp(-dt * 4));
    p.roll = lerp(p.roll, clamp(-I.x * 0.35, -0.4, 0.4), 1 - Math.exp(-dt * 4)); // bank into the turn
    const fl = ground(p.x, p.z) + 3.2; if (p.y < fl) { p.y = fl; if (p.vy < 0) p.vy = 0; }
    if (p.y > 1.2) { p.y = 1.2; if (p.vy > 0) p.vy = 0; }
    // oxygen/battery: battery drains slowly underwater, recharges at surface or dock
    const dk = dockedPort(p);
    if (dk || p.y > -2) { p.bat = Math.min(100, p.bat + dt * 8); p.hp = Math.min(mxHp(p), p.hp + dt * (dk ? 6 : 1)); if (dk && armed()) { p.torp = Math.max(p.torp, 30); } }
    else p.bat = Math.max(0, p.bat - dt * 0.25);
    p.o2 = Math.min(100, p.o2 + dt * 5);
    // treasures by sub
    for (const c of W.chests) if (!c.got && Math.hypot(c.x - p.x, c.z - p.z) < 9 && Math.abs(c.y + 1 - p.y) < 8) takeChest(p, c);
    for (const c of W.pods) if (!c.got && Math.hypot(c.x - p.x, c.z - p.z) < 10 && Math.abs(c.y + 1 - p.y) < 8) takePod(p, c);
    if (dk && paxMode() && p.pax.some((d) => d === dk.i) && Math.abs(p.spd) < 3) deliver(p, dk);
    p.bubT -= dt; if (p.bubT <= 0 && Math.abs(p.spd) > 2) { p.bubT = 0.12; const L = SUBS[p.sub].k === 'nuke' ? 10 : 8; bubbles(p.x - fx * L, p.y + 1, p.z - fz * L, 1, p.sv.bub ? [0xff6bd6, 0x6bffea, 0xffe066][Math.floor(Math.random() * 3)] : 0xdff8ff); }
    if (dk) tutEvent(p, 'dock');
    p.thr = Math.abs(p.spd) / vmax;
  } else {
    // ---- diver outside ----
    const P = insideDome(p.x, p.z); p.walk = !!P;
    const sp = (P ? 9 : 11) * (1 + (p.sv.juice > 0 ? 0.35 : 0)) * m;
    if (m > 0.06) { const a = p.camYaw + Math.atan2(I.x, I.y); const tx = Math.sin(a) * sp, tz = -Math.cos(a) * sp; p.vx = lerp(p.vx, tx, 1 - Math.exp(-dt * 8)); p.vz = lerp(p.vz, tz, 1 - Math.exp(-dt * 8)); p.yaw = wrapA(p.yaw + wrapA(a - p.yaw) * Math.min(1, dt * 8)); }
    else { p.vx *= Math.exp(-dt * 6); p.vz *= Math.exp(-dt * 6); }
    p.x += p.vx * dt; p.z += p.vz * dt;
    const gh = ground(p.x, p.z);
    if (P) { // walking inside the air-filled dome
      const fy = P.fy; if (p.y < fy) p.y = fy; p.vy = lerp(p.vy, 0, 1 - Math.exp(-dt * 6)); if (vert > 0 && p.y <= fy + 0.1) p.vy = 7; p.vy -= 18 * dt; p.y += p.vy * dt; if (p.y < fy) { p.y = fy; p.vy = 0; }
      p.o2 = Math.min(100, p.o2 + dt * 12); p.hp = Math.min(mxHp(p), p.hp + dt * 3);
    } else {
      p.vy = lerp(p.vy, vert * 7, 1 - Math.exp(-dt * 4)); p.y += p.vy * dt;
      if (p.y < gh + 0.2) { p.y = gh + 0.2; if (p.vy < 0) p.vy = 0; }
      if (p.y > 0.2) { p.y = 0.2; if (p.vy > 0) p.vy = 0; }
      p.o2 -= dt * 0.6; if (p.o2 <= 0) { p.o2 = 0; p.y = Math.min(0.2, p.y + dt * 3); if (armed()) p.hp -= dt * 2; if (p.hp <= 0) die(p); }
      p.bubT -= dt; if (p.bubT <= 0) { p.bubT = 0.7; bubbles(p.x, p.y + 2.2, p.z, 2); if (Math.random() < 0.3) sfx.bubble(); }
    }
    p.spd = Math.hypot(p.vx, p.vz); p.pitch = 0; p.roll = 0;
    p.ph += p.spd * dt * 1.4;
    for (const c of W.chests) if (!c.got && Math.hypot(c.x - p.x, c.z - p.z) < 3.6 && Math.abs(c.y + 1 - p.y) < 5) takeChest(p, c);
    for (const c of W.pods) if (!c.got && Math.hypot(c.x - p.x, c.z - p.z) < 4.5 && Math.abs(c.y + 1 - p.y) < 6) takePod(p, c);
  }
  // dome collision for submarines: subs cannot enter domes
  if (!p.out) for (const P of W.ports) { const d = Math.hypot(P.x - p.x, P.z - p.z); if (d < DOME_R + 7 && p.y < P.fy + DOME_H) { const a = Math.atan2(p.z - P.z, p.x - P.x); p.x = P.x + Math.cos(a) * (DOME_R + 7); p.z = P.z + Math.sin(a) * (DOME_R + 7); } }
  // solids (islands, icebergs, galleon)
  for (const s of W.solids) { if (p.y < s.y0 || p.y > s.y1) continue; const d = Math.hypot(s.x - p.x, s.z - p.z), rr = s.r + (p.out ? 1 : 5); if (d < rr) { const a = Math.atan2(p.z - s.z, p.x - s.x); p.x = s.x + Math.cos(a) * rr; p.z = s.z + Math.sin(a) * rr; } }
  const Bd = W.bound + 40; p.x = clamp(p.x, -Bd, Bd); p.z = clamp(p.z, -Bd, Bd);
  // followers
  let prev = p;
  p.fol.forEach((f, i) => { const tx = prev.x !== undefined ? (i === 0 ? p.x - Math.sin(p.yaw) * 3.2 : prev.x) : p.x, tz = i === 0 ? p.z + Math.cos(p.yaw) * 3.2 : prev.z; const dx = tx - f.x, dz = tz - f.z, d = Math.hypot(dx, dz); if (d > 1.6) { const s = Math.min(d, dt * (p.out ? 10 : 0)); f.x += dx / d * s; f.z += dz / d * s; f.moving = s > 0.01; f.yaw = Math.atan2(dx, dz); } else f.moving = false; f.o.position.set(f.x, f.y || 0, f.z); if (f.yaw != null) f.o.rotation.y = f.yaw; prev = f; });
  for (const f of p.fol) { const Q = insideDome(f.x, f.z); f.y = Q ? Q.fy : ground(f.x, f.z) + 0.2; if (!p.out) { f.o.visible = false; } else f.o.visible = true; f.o.position.y = f.y; const lg = f.o.userData.legs; f.ph += dt * 9; lg[0].rotation.x = f.moving ? Math.sin(f.ph) * 0.6 : 0; lg[1].rotation.x = f.moving ? -Math.sin(f.ph) * 0.6 : 0; }
  // sonar timer
  if (p.sonarT > 0) p.sonarT -= dt; if (p.sonarCd > 0) p.sonarCd -= dt;
  stepPlayerWeapons(p, dt);
}
function doSonar(p) {
  if (p.sonarCd > 0) return; p.sonarCd = 1.2; p.sonarT = 6; sfx.sonar(); tutEvent(p, 'sonar');
  const found = [];
  for (const c of W.chests) if (!c.got && dist3(c, p) < 420) found.push(c);
  for (const c of W.pods) if (!c.got && dist3(c, p) < 420) found.push(c);
  say(p, '📡 โซนาร์! เจอสมบัติ ' + found.filter((c) => W.chests.includes(c)).length + ' หีบ · แคปซูล ' + found.filter((c) => W.pods.includes(c)).length + (armed() ? ' · ศัตรู ' + EN.filter((e) => !e.dead && dist3(e, p) < 500).length : ''), 2.4, 'info');
  if (p.local && G.online) netSend({ t: 'so', s: p.slot });
}
function updateMeshes(p, dt, t) {
  const m = p.meshes; if (!m) return; const dead = p.dead > 0;
  m.sub.visible = !dead; m.dv.visible = p.out && !dead;
  const s = subPos(p); m.sub.position.set(s.x, s.y + (p.out ? Math.sin(t * 1.2) * 0.3 : 0), s.z); m.sub.rotation.set(0, 0, 0); m.sub.rotation.y = -s.yaw; m.sub.rotateX(p.out ? 0 : p.pitch); m.sub.rotateZ(p.out ? 0 : p.roll);
  m.sub.userData.prop.rotation.z += dt * (p.out ? 0.5 : 2 + Math.abs(p.spd) * 0.8);
  if (p.out) {
    m.dv.position.set(p.x, p.y, p.z); m.dv.rotation.set(0, -p.yaw + Math.PI, 0);
    const u = m.dv.userData, sw = Math.sin(p.ph * 2.2);
    if (p.walk) { m.dv.rotation.x = 0; u.legs[0].rotation.x = sw * 0.6 * Math.min(1, p.spd / 4); u.legs[1].rotation.x = -sw * 0.6 * Math.min(1, p.spd / 4); u.arms[0].rotation.x = -sw * 0.4; u.arms[1].rotation.x = sw * 0.4; }
    else { m.dv.rotation.x = -1.25; m.dv.position.y += 1.0; u.legs[0].rotation.x = sw * 0.5; u.legs[1].rotation.x = -sw * 0.5; u.arms[0].rotation.x = -0.3; u.arms[1].rotation.x = -0.3; }
  }
  m.tag.visible = !p.local || G.mode !== '1p'; m.tag.position.set(p.x, p.y + (p.out ? 4 : 7), p.z);
  // sonar ring
  if (p.sonarT > 0) { const k = 1 - p.sonarT / 6; m.ring.visible = true; m.ring.position.set(p.x, p.y, p.z); m.ring.scale.setScalar(4 + k * 420); m.ring.material.opacity = 0.9 * (1 - k); }
  else m.ring.visible = false;
}
