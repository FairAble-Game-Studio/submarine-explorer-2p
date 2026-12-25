
// ======================= MENU =======================
let menuWho = 0, previewT = 0;
const thumbCache = {};
function thumb(kind, i) {
  const key = kind + i; if (thumbCache[key]) return thumbCache[key];
  const c = document.createElement('canvas'); c.width = 160; c.height = 100; const g = c.getContext('2d');
  if (kind === 'sub') { const S2 = SUBS[i]; g.fillStyle = '#' + S2.c.toString(16).padStart(6, '0'); g.beginPath(); g.ellipse(80, 58, S2.k === 'mini' ? 42 : 58, 17, 0, 0, 7); g.fill(); g.fillRect(70, 26, 22, 20); g.fillStyle = '#' + S2.a.toString(16).padStart(6, '0'); g.fillRect(30, 62, 100, 5); g.fillStyle = '#8ff0ff'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(50 + k * 18, 54, 4, 0, 7); g.fill(); } if (S2.k === 'shark') { g.fillStyle = '#5f7f99'; g.beginPath(); g.moveTo(80, 40); g.lineTo(95, 12); g.lineTo(100, 42); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(22, 60); g.lineTo(40, 52); g.lineTo(40, 68); g.fill(); } g.fillStyle = '#d8b24a'; g.fillRect(136, 46, 5, 24); }
  else if (kind === 'dv') { const D = DIVERS[i]; g.fillStyle = '#' + D.suit.toString(16).padStart(6, '0'); g.fillRect(62, 40, 36, 40); g.fillStyle = '#' + D.skin.toString(16).padStart(6, '0'); g.beginPath(); g.arc(80, 28, 14, 0, 7); g.fill(); g.fillStyle = '#d9dde0'; g.fillRect(92, 42, 10, 30); g.fillStyle = '#ffd23c'; g.beginPath(); g.arc(86, 50, 5, 0, 7); g.fill(); g.font = '16px sans-serif'; g.fillText('🔑', 92, 80); g.fillStyle = '#' + D.helm.toString(16).padStart(6, '0'); g.fillRect(60, 80, 16, 5); g.fillRect(84, 80, 16, 5); }
  else { const m = MAPS[i]; const grd = g.createLinearGradient(0, 0, 0, 100); grd.addColorStop(0, '#' + m.water.toString(16).padStart(6, '0')); grd.addColorStop(1, '#' + m.deep.toString(16).padStart(6, '0')); g.fillStyle = grd; g.fillRect(0, 0, 160, 100); g.font = '44px sans-serif'; g.textAlign = 'center'; g.fillText(m.em, 80, 64); }
  return (thumbCache[key] = c.toDataURL());
}
function renderMenu() {
  $('maps').innerHTML = MAPS.map((m, i) => '<button class="cd' + (S.map === i ? ' on' : '') + '" data-m="' + i + '"><img src="' + thumb('map', i) + '" style="width:100%;height:56px;border-radius:8px;object-fit:cover">' + m.em + ' ' + m.n + '<small>' + m.e + '</small></button>').join('');
  const two = S.players === 2;
  $('who1').textContent = two ? '🔵 P1 เลือกเรือดำน้ำ' : '🚤 เรือดำน้ำ · Submarine';
  $('subs').innerHTML = SUBS.map((s, i) => '<button class="cd' + (S.sub[0] === i ? ' on' : '') + '" data-s="' + i + '"><img src="' + thumb('sub', i) + '" style="width:100%;height:56px;border-radius:8px">' + s.n + '<small>' + s.e + '</small></button>').join('');
  $('subs2').classList.toggle('hidden', !two); $('who2').textContent = two ? '🔴 P2 เลือกเรือดำน้ำ' : '';
  $('subs2').innerHTML = SUBS.map((s, i) => '<button class="cd' + (S.sub[1] === i ? ' on' : '') + '" data-s2="' + i + '"><img src="' + thumb('sub', i) + '" style="width:100%;height:56px;border-radius:8px">' + s.n + '<small>' + s.e + '</small></button>').join('');
  $('divers').innerHTML = DIVERS.map((d, i) => '<button class="cd' + (S.dv[0] === i ? ' on' : '') + '" data-d="' + i + '"><img src="' + thumb('dv', i) + '" style="width:100%;height:56px;border-radius:8px">' + d.em + ' ' + d.n + '<small>' + d.e + ' · 🔑</small></button>').join('');
  document.querySelectorAll('#players button').forEach((b) => b.classList.toggle('on', +b.dataset.p === S.players));
  document.querySelectorAll('#gm button').forEach((b) => b.classList.toggle('on', +b.dataset.g === S.gm));
  $('bStart').textContent = S.players === 3 ? '🌐 เล่นออนไลน์' : S.players === 2 ? '▶ เริ่ม 2P' : '▶ เริ่มเล่น';
}
$('maps').onclick = (e) => { const b = e.target.closest('[data-m]'); if (!b) return; S.map = +b.dataset.m; sfx.click(); renderMenu(); menuPreview(); };
$('subs').onclick = (e) => { const b = e.target.closest('[data-s]'); if (!b) return; S.sub[0] = +b.dataset.s; sfx.click(); renderMenu(); menuPreview(); };
$('subs2').onclick = (e) => { const b = e.target.closest('[data-s2]'); if (!b) return; S.sub[1] = +b.dataset.s2; sfx.click(); renderMenu(); };
$('divers').onclick = (e) => { const b = e.target.closest('[data-d]'); if (!b) return; S.dv[0] = +b.dataset.d; sfx.click(); renderMenu(); menuPreview(); };
$('players').onclick = (e) => { const b = e.target.closest('[data-p]'); if (!b) return; S.players = +b.dataset.p; sfx.click(); renderMenu(); };
$('gm').onclick = (e) => { const b = e.target.closest('[data-g]'); if (!b) return; S.gm = +b.dataset.g; sfx.click(); renderMenu(); };
$('bStart').onclick = () => { audioInit(); sfx.click(); if (S.players === 3) { $('onOv').classList.remove('hidden'); return; } startGame(S.players === 2 ? '2p' : '1p', S.map, S.gm); };
$('bTut').onclick = () => { audioInit(); sfx.click(); tutStart(); };
$('tutSkip').onclick = () => { audioInit(); tutNext(true); };
$('tutExit').onclick = () => { audioInit(); tutStop(false); };
$('celeOk').onclick = () => { audioInit(); tutStop(true); };
$('bMake').onclick = () => { audioInit(); makeRoom(); };
$('bJoin').onclick = () => { audioInit(); $('joinErr').textContent = ''; joinRoom($('codeIn').value); };
$('onBack').onclick = () => { $('onOv').classList.add('hidden'); };
$('lbStart').onclick = () => { audioInit(); if (!NET.isHost) return; NET.started = true; NET.sid = Math.floor(Math.random() * 1e9); startGame('online', S.map, S.gm); sendStart(); saveRJ(); };
$('lbLeave').onclick = () => { netSend({ t: 'bye' }); netClose(); clearRJ(); G.online = false; goMenu(true); };
$('rjBtn').onclick = () => { audioInit(); startRejoin(); };
$('rjCancel').onclick = () => cancelRejoin();
$('pzResume').onclick = () => { pause(false); };
$('pzFlip').onclick = () => { G.flipP2 = !G.flipP2; layoutPanes(); $('pzFlip').textContent = '🔄 หมุนจอ P2: ' + (G.flipP2 ? 'เปิดอยู่' : 'ปิดอยู่'); };
$('pzTut').onclick = () => { audioInit(); $('pauseOv').classList.add('hidden'); tutStart(); };
$('pzMenu').onclick = () => { goMenu(); };
$('shopX').onclick = () => { for (const p of locals()) p.shop = null; $('shopOv').classList.add('hidden'); };
function renderShop(p) {
  const k = p.shop; if (!k) { $('shopOv').classList.add('hidden'); return; }
  $('shopOv').classList.remove('hidden'); $('shopT').textContent = SHOPS[k].n; $('shopCoin').textContent = '🪙 เหรียญของคุณ: ' + p.coins;
  $('shopList').innerHTML = SHOPS[k].it.map((it) => { const pr = price(p, it); return '<div class="sit"><div class="tx">' + it[1] + '<small>' + it[2] + '</small></div><button data-i="' + it[0] + '">' + (pr == null ? '⭐ เต็มแล้ว' : '🪙 ' + pr) + '</button></div>'; }).join('');
  $('shopList').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) buyItem(p, b.dataset.i); };
}
let PREV = null;
function menuPreview() {
  if (G.state !== 'menu') return;
  if (!W || W.mi !== S.map) { buildWorld(S.map); clearCombat(); }
  if (PREV) { scene.remove(PREV.sub); scene.remove(PREV.dv); }
  PREV = { sub: makeSub(S.sub[0]), dv: makeDiver(S.dv[0]) }; scene.add(PREV.sub); scene.add(PREV.dv);
}

// ======================= CAMERA + RENDER =======================
const menuCam = new THREE.PerspectiveCamera(60, 1, 0.5, 9000);
function updateCam(pn, p, dt) {
  const c = pn.cam, s = subPos(p);
  let tx, ty, tz, lx, ly, lz;
  if (!p.out) {
    const back = 27, up = 9; tx = p.x - Math.sin(p.yaw) * back; tz = p.z + Math.cos(p.yaw) * back; ty = p.y + up - p.pitch * 8;
    lx = p.x + Math.sin(p.yaw) * 14; lz = p.z - Math.cos(p.yaw) * 14; ly = p.y + 1;
  } else {
    if (!p.camOk) { p.camYaw = p.yaw; p.camOk = true; }
    const mv = Math.hypot(p.in.x, p.in.y) > 0.1; if (mv) p.camYaw = wrapA(p.camYaw + wrapA(p.yaw - p.camYaw) * Math.min(1, dt * 2.5));
    const back = 13; tx = p.x - Math.sin(p.camYaw) * back; tz = p.z + Math.cos(p.camYaw) * back; ty = p.y + 6;
    lx = p.x; ly = p.y + 1.5; lz = p.z;
  }
  const fl = ground(tx, tz) + 2; if (ty < fl) ty = fl;
  if (!p.camInit || !p.camOk && !p.out) { }
  const k = p.camSnap ? 1 : 1 - Math.exp(-dt * 5); p.camSnap = false;
  if (!p.camPos) { p.camPos = new THREE.Vector3(tx, ty, tz); p.camLook = new THREE.Vector3(lx, ly, lz); }
  if (p.camReset) { p.camPos.set(tx, ty, tz); p.camLook.set(lx, ly, lz); p.camReset = false; }
  p.camPos.lerp(new THREE.Vector3(tx, ty, tz), k); p.camLook.lerp(new THREE.Vector3(lx, ly, lz), Math.min(1, k * 1.6));
  c.position.copy(p.camPos); c.up.set(0, 1, 0); c.lookAt(p.camLook);
  if (pn.i === 1 && G.flipP2 && G.mode === '2p') { c.up.set(0, -1, 0); c.lookAt(p.camLook); }
  // fog & colors by camera depth
  const depth = clamp(-c.position.y / 90, 0, 1), mp = W.mp;
  const under = c.position.y < 0.3;
  const col = new THREE.Color(mp.water).lerp(new THREE.Color(mp.deep), Math.pow(depth, 0.8));
  if (!under) col.set(mp.water).lerp(new THREE.Color(0x9fd8f0), 0.35);
  c.userData.fog = col; c.userData.dens = under ? 0.0035 + depth * 0.006 + (mp.kind === 'abyss' ? 0.004 : 0) : 0.0012;
  skyDome.visible = !under; W.water.material.opacity = under ? 0.55 : 0.8;
}
function renderAll(dt) {
  const Wd = innerWidth, H = innerHeight; renderer.setScissorTest(true);
  if (G.state !== 'play') {
    renderer.setViewport(0, 0, Wd, H); renderer.setScissor(0, 0, Wd, H);
    menuCam.aspect = Wd / H; menuCam.updateProjectionMatrix();
    const t = previewT; const P0 = W.ports[0];
    if (PREV) { PREV.sub.position.set(P0.dock.x + Math.sin(t * 0.2) * 6, P0.fy + 12 + Math.sin(t) * 0.6, P0.dock.z + 10); PREV.sub.rotation.y = t * 0.25; PREV.sub.userData.prop.rotation.z += dt * 3; PREV.dv.position.set(PREV.sub.position.x + 12, ground(PREV.sub.position.x + 12, P0.dock.z + 22) + 0.3, P0.dock.z + 22); PREV.dv.rotation.y = t * 0.25 + 0.6; }
    const cx = PREV ? PREV.sub.position.x : 0, cy = PREV ? PREV.sub.position.y : 0, cz = PREV ? PREV.sub.position.z : 0;
    menuCam.position.set(cx + Math.sin(t * 0.1) * 10 + 18, cy + 12, cz + 40); menuCam.up.set(0, 1, 0); menuCam.lookAt(cx + 4, cy + 1, cz);
    scene.fog.color.set(W.mp.water); scene.fog.density = 0.003; scene.background.copy(scene.fog.color); skyDome.visible = false;
    renderer.clear(); renderer.render(scene, menuCam); return;
  }
  renderer.clear();
  for (const pn of PANES) {
    const p = panePlayer(pn); if (!p) continue; updateCam(pn, p, dt);
    const r = pn.rect; renderer.setViewport(r.x, H - r.y - r.h, r.w, r.h); renderer.setScissor(r.x, H - r.y - r.h, r.w, r.h);
    scene.fog.color.copy(pn.cam.userData.fog); scene.fog.density = pn.cam.userData.dens; scene.background.copy(pn.cam.userData.fog);
    renderer.render(scene, pn.cam);
  }
}

// ======================= MAIN LOOP =======================
let last = performance.now(), frames = 0;
function loop(now) {
  requestAnimationFrame(loop); let dt = Math.min(0.05, (now - last) / 1000); last = now; frames++;
  previewT += dt;
  if (G.state === 'play' && !G.paused) {
    G.t += dt; keyInput();
    for (const p of G.P) stepPlayer(p, dt);
    stepCombat(dt, G.t); updateWorldAnim(dt, G.t); tutTick(dt); netTick(dt);
    for (const p of G.P) updateMeshes(p, dt, G.t);
    const me = locals()[0]; engineHum(me && !me.out ? 0.4 + me.thr : 0.1);
  } else if (G.state === 'menu' && W) { updateWorldAnim(dt, previewT); netTick(dt); }
  else netTick(dt);
  stepParts(dt);
  skyDome.position.copy(G.state === 'play' && PANES[0] ? PANES[0].cam.position : menuCam.position);
  renderAll(dt);
  if (G.state === 'play') updateHUD();
  if (G.flash > 0) { $('gl').style.filter = 'brightness(' + (1 + G.flash * 2.5) + ')'; } else if ($('gl').style.filter) $('gl').style.filter = '';
}
function boot() {
  renderMenu(); menuPreview(); renderRJ();
  const url = new URLSearchParams(location.search), rc = (url.get('room') || '').toUpperCase();
  if (rc && /^[A-Z0-9]{4}$/.test(rc)) { const o = loadRJ(); if (o && o.code === rc) bootRejoin(rc); else { $('menu').classList.add('hidden'); joinRoom(rc); } }
  else bootRejoin(null);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') { const mf = $('mf'); if (mf) mf.href = 'manifest.json'; navigator.serviceWorker.register('sw.js').catch(() => {}); } else { const mf = $('mf'); if (mf) mf.remove(); }
  requestAnimationFrame(loop);
}
window.__sub = { nukeBlast, G, S, NET, TUT, get W() { return W; }, get EN() { return EN; }, get PR() { return PR; }, SUBS, MAPS, MODES, startGame, goMenu, tutStart, st: () => G.P.map((p) => ({ slot: p.slot, local: p.local, x: p.x, y: p.y, z: p.z, yaw: p.yaw, out: p.out, pk: p.pk, walk: p.walk, score: p.score, hp: p.hp, torp: p.torp, mi: p.mi, nk: p.nk, kills: p.kills, tre: p.tre, pax: p.pax.length, fol: p.fol.length, deliv: p.deliv, sub: p.sub, spd: p.spd, coins: p.coins, shop: p.shop, dead: p.dead })), exitSub, boardSub, doAction, doSonar, useOf, frames: () => frames, dockedPort, insideDome };
boot();

// ======================= TEAM PvP (🔵 ทีมฟ้า vs 🔴 ทีมแดง / 🤝 ร่วมมือ) =======================
const TEAM_EM = ['🔵', '🔴'], TEAM_N = ['ทีมฟ้า', 'ทีมแดง'], TEAM_CSS = ['#1e88ff', '#ff3b3b'];
if (S.pvp == null) S.pvp = true; if (!Array.isArray(S.team)) S.team = [0, 1];
try { const q = JSON.parse(localStorage.getItem('subexp_pvp') || '{}'); if (q.pvp != null) S.pvp = !!q.pvp; if (Array.isArray(q.team)) S.team = [0, 1].map((i) => (q.team[i] ? 1 : 0)); } catch (e) {}
function savePvp() { try { localStorage.setItem('subexp_pvp', JSON.stringify({ pvp: !!S.pvp, team: S.team })); } catch (e) {} }
G.pvp = true;
const defTeam = (slot) => slot % 2;
const pvpLive = () => !!G.pvp && armed() && !TUT.on && !G.tut;
const isPlT = (o) => !!o && o.slot != null && o.ty == null;
function canHurtPlayer(a, v) { return !!a && !!v && a !== v && pvpLive() && !(v.dead > 0) && (a.team | 0) !== (v.team | 0); }
function pvpFoes(a) { return a ? G.P.filter((v) => canHurtPlayer(a, v)) : []; }
function pvpHit(a, v, d, w, x, y, z) {
  if (!canHurtPlayer(a, v) || !a.local) return false;
  burst(x, y, z, [0xffffff, 0xffe070, 0xff5050], 8, 6, 0.45);
  if (v.local) pvpApply(v, d, a.slot, w);
  else { if (G.online) netSend({ t: 'ph', to: v.slot, d, by: a.slot, w }); v.hp = Math.max(0, (v.hp == null ? mxHp(v) : v.hp) - d); if (v.hp <= 0) v.dead = 1; }
  sfx.hit(); say(a, '🎯 ยิงโดน P' + (v.slot + 1) + '! -' + Math.round(d), 1.2, 'ok');
  return true;
}
function pvpApply(v, d, by, w) {
  const a = G.P.find((q) => q.slot === by); if (!v.local || !a || a === v || !pvpLive() || v.dead > 0 || (a.team | 0) === (v.team | 0)) return;
  const before = v.hp, g = v.grace; v.grace = 0; hurt(v, d, 'pvp'); v.grace = g; if (v.hp >= before) return;
  say(v, '💥 โดน P' + (by + 1) + ' ' + TEAM_EM[a.team | 0] + ' ยิง! -' + Math.round(before - v.hp), 1.4, 'bad');
  if (v.hp <= 0) { if (G.online) netSend({ t: 'pk', by, v: v.slot }); if (a.local) pvpCredit(a, v); }
}
function pvpCredit(a, v) { if (!a || !a.local) return; a.kills++; a.score += 150; a.coins += 15; say(a, '🏆 จัดการผู้เล่นทีมตรงข้าม! P' + (v.slot + 1) + ' ' + TEAM_EM[v.team | 0] + ' +150', 2.2, 'ok'); }
// called from projectile step for player-owned projectiles; returns true if it hit an enemy-team player
function pvpProjHit(q) {
  const a = G.P.find((p) => p.slot === q.owner); if (!a || !a.local || !pvpLive()) return false;
  for (const v of G.P) { if (v === a || v.dead > 0 || (v.team | 0) === (a.team | 0)) continue; const rr = (v.out ? 2.6 : 7.5) + (q.kind === 'nuke' ? 2 : 0); if (dist3(v, q) < rr) { if (q.kind !== 'nuke') pvpHit(a, v, { torp: 22, mis: 45, harp: 14 }[q.kind] || 20, q.kind, q.x, q.y, q.z); return true; } }
  return false;
}
function pvpNuke(x, y, z, owner) {
  const a = G.P.find((p) => p.slot === owner); if (!a || !a.local) return;
  for (const v of pvpFoes(a)) { const d = dist3(v, { x, y, z }); if (d < 170 * 0.8) pvpHit(a, v, d < 60 ? 120 : 60, 'nuke', v.x, v.y, v.z); }
}
function pvpLockPlayers(p, range, best, bd) {
  const [fx, fy, fz] = p.out ? [Math.sin(p.yaw), 0, -Math.cos(p.yaw)] : dirOf(p);
  for (const e of pvpFoes(p)) { const dx = e.x - p.x, dy = e.y - p.y, dz = e.z - p.z, d = Math.hypot(dx, dy, dz); if (d > range || d < 1) continue; const dot = (dx * fx + dy * fy + dz * fz) / d; if (dot < 0.55) continue; if (d < bd) { bd = d; best = e; } }
  return best;
}
function assignTeams() {
  G.pvp = S.pvp !== false;
  for (const p of G.P) {
    if (G.online) { const r = NET.ros.find((q) => q.slot === p.slot); p.team = r && r.tm != null ? (r.tm ? 1 : 0) : defTeam(p.slot); }
    else if (G.mode === '2p') p.team = S.team[p.slot] ? 1 : 0;
    else p.team = 0;
    p.tagK = null;
  }
}
{ const _sg = startGame; startGame = function (mode, map, gm) { _sg(mode, map, gm); assignTeams(); }; }
{ const _sr = syncRoster; syncRoster = function () { _sr(); if (G.online) for (const p of G.P) { const r = NET.ros.find((q) => q.slot === p.slot); if (r && r.tm != null) p.team = r.tm ? 1 : 0; } }; }
function pvpTag(p) { const m = p.meshes; if (!m || !m.tag) return; const k = G.pvp && armed() && !TUT.on ? (p.team | 0) : -1; if (p.tagK === k) return; p.tagK = k; const c = m.tag.material.map.image, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.fillStyle = 'rgba(4,22,40,.78)'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = k < 0 ? '#' + PCOLS[p.slot].toString(16) : TEAM_CSS[k]; g.lineWidth = 5; g.strokeRect(2, 2, c.width - 4, c.height - 4); g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((k < 0 ? '' : TEAM_EM[k]) + 'P' + (p.slot + 1), c.width / 2, c.height / 2); m.tag.material.map.needsUpdate = true; }
function pvpHudTick() {
  if (G.P.length && G.P.some((p) => p.team == null)) assignTeams();
  for (const p of G.P) pvpTag(p);
  for (const pn of PANES) { const p = panePlayer(pn); if (!p || !pn.el) continue; let el = pn.el.querySelector('.pvpHud'); if (!el) { el = document.createElement('div'); el.className = 'pvpHud'; pn.el.appendChild(el); } const show = G.state === 'play' && armed() && G.P.length > 1 && !TUT.on; el.style.display = show ? '' : 'none'; if (!show) continue;
    const row = (q) => '<div class="pvpR" style="border-color:' + TEAM_CSS[q.team | 0] + '"><b>' + TEAM_EM[q.team | 0] + ' P' + (q.slot + 1) + (q === p ? ' (ฉัน)' : '') + '</b> ❤️ ' + Math.ceil(Math.max(0, q.hp || 0)) + '/' + Math.round(q.local ? mxHp(q) : (q.mhp || mxHp(q))) + (q.dead > 0 ? ' 💫' : '') + '</div>';
    const html = '<div class="pvpT">' + (G.pvp ? '⚔️ ทีมฟ้า vs ทีมแดง' : '🤝 ร่วมมือกัน') + '</div>' + [p].concat(G.P.filter((q) => q !== p).sort((a, b) => a.slot - b.slot)).map(row).join(''); if (el.innerHTML !== html) el.innerHTML = html; }
}
{ const _uh = updateHUD; updateHUD = function () { _uh(); pvpHudTick(); }; }
function pvpPaintMenus() {
  document.querySelectorAll('[data-pvp]').forEach((b) => { const on = (+b.dataset.pvp === 1) === !!S.pvp; b.style.background = on ? (+b.dataset.pvp ? '#b3261e' : '#1f6b52') : '#33404d'; b.style.opacity = on ? 1 : 0.7; b.style.outline = on ? '3px solid #fff' : ''; });
  document.querySelectorAll('[data-team]').forEach((b) => { const i = +b.dataset.team, t = S.team[i] | 0; b.querySelector('span').textContent = TEAM_EM[t] + ' ' + TEAM_N[t]; b.style.background = TEAM_CSS[t]; b.style.display = S.pvp ? '' : 'none'; });
  const lb = $('pvpLobby'); if (lb) { const me = NET.ros.find((q) => q.id === NET.id); const t = me ? (me.tm == null ? defTeam(me.slot) : me.tm) : 0; lb.querySelector('[data-myteam] span').textContent = TEAM_EM[t] + ' ' + TEAM_N[t]; lb.querySelector('[data-myteam]').style.background = TEAM_CSS[t]; const r = lb.querySelector('[data-lbpvp]'); r.textContent = S.pvp ? '⚔️ สู้กันเอง (ทีมฟ้า vs ทีมแดง)' : '🤝 ร่วมมือกัน (ไม่ยิงกันเอง)'; r.style.background = S.pvp ? '#b3261e' : '#1f6b52'; r.disabled = !NET.isHost; }
}
function pvpInitUI() {
  const css = document.createElement('style'); css.textContent = '.pvpBox{margin:6px 8px;padding:6px;border-radius:12px;background:#0003;color:#fff}.pvpBox .row{display:flex;gap:6px;margin:4px 0}.pvpBox button{flex:1;font:900 13px inherit;font-family:inherit;padding:8px 6px;color:#fff;border:0;border-radius:10px}.pvpNote{display:block;font-size:10.5px;opacity:.8;text-align:center}.pvpHud{position:absolute;left:6px;top:92px;z-index:4;font-size:11px;font-weight:900;color:#fff;pointer-events:none;text-shadow:0 1px 2px #000}.pvpHud .pvpT{font-size:10px;opacity:.9}.pvpHud .pvpR{background:#0008;border-left:5px solid;border-radius:6px;padding:1px 6px;margin:2px 0;white-space:nowrap}'; document.head.appendChild(css);
  const body = $('body'); if (body && !$('pvpMenu')) { const d = document.createElement('div'); d.className = 'pvpBox'; d.id = 'pvpMenu'; d.innerHTML = '<div class="gh">⚔️ สู้กันเองหรือร่วมมือกัน · Team PvP</div><div class="row"><button data-pvp="1">⚔️ สู้กันเอง (ทีมฟ้า vs ทีมแดง)</button><button data-pvp="0">🤝 ร่วมมือกัน (ไม่ยิงกันเอง)</button></div><div class="row"><button data-team="0">P1: <span></span></button><button data-team="1">P2: <span></span></button></div><small class="pvpNote">ใช้กับ 2P แบ่งจอ และออนไลน์ (โหมดรบ / ผสม) · ทีมเดียวกันยิงกันไม่เจ็บ</small>'; body.insertBefore(d, body.firstChild); }
  const lob = $('lbOv') && $('lbOv').querySelector('.box'); if (lob && !$('pvpLobby')) { const d = document.createElement('div'); d.id = 'pvpLobby'; d.className = 'pvpBox'; d.innerHTML = '<button data-lbpvp></button><div class="row"><button data-myteam>ทีมของฉัน: <span></span> (แตะเพื่อเปลี่ยน)</button></div>'; lob.insertBefore(d, $('lbStart')); }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-pvp],[data-team],[data-lbpvp],[data-myteam]'); if (!b) return; audioInit(); sfx.click();
    if (b.dataset.pvp != null) S.pvp = b.dataset.pvp === '1';
    else if (b.dataset.team != null) { const i = +b.dataset.team; S.team[i] = S.team[i] ? 0 : 1; }
    else if (b.dataset.lbpvp != null) { if (!NET.isHost) return; S.pvp = !S.pvp; sendLobby(); }
    else { const me = NET.ros.find((q) => q.id === NET.id); if (!me) return; me.tm = (me.tm == null ? defTeam(me.slot) : me.tm) ? 0 : 1; if (NET.isHost) sendLobby(); else netSend({ t: 'tm', tm: me.tm }); renderLobby(); }
    savePvp(); pvpPaintMenus(); });
  pvpPaintMenus();
}
{ const _rm = renderMenu; renderMenu = function () { _rm(); pvpPaintMenus(); }; }
{ const _rl = renderLobby; renderLobby = function () { _rl(); pvpPaintMenus(); const rows = $('lbList').children, rs = NET.ros; rs.forEach((r, i) => { if (rows[i] && rows[i].lastElementChild) { const t = r.tm == null ? defTeam(r.slot) : r.tm; rows[i].lastElementChild.textContent = TEAM_EM[t] + ' ' + TEAM_N[t]; } }); }; }
pvpInitUI();
