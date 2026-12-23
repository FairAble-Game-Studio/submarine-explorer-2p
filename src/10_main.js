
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
window.__sub = { G, S, NET, TUT, get W() { return W; }, get EN() { return EN; }, get PR() { return PR; }, SUBS, MAPS, MODES, startGame, goMenu, tutStart, st: () => G.P.map((p) => ({ slot: p.slot, local: p.local, x: p.x, y: p.y, z: p.z, yaw: p.yaw, out: p.out, pk: p.pk, walk: p.walk, score: p.score, hp: p.hp, torp: p.torp, mi: p.mi, nk: p.nk, kills: p.kills, tre: p.tre, pax: p.pax.length, fol: p.fol.length, deliv: p.deliv, sub: p.sub, spd: p.spd, coins: p.coins, shop: p.shop, dead: p.dead })), exitSub, boardSub, doAction, doSonar, useOf, frames: () => frames, dockedPort, insideDome };
boot();
