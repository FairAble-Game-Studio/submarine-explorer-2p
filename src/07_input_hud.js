
// ======================= INPUT + HUD PANES =======================
let PANES = [];
const KEYS = {};
function buildPanes() {
  const root = $('panes'); root.innerHTML = ''; PANES = [];
  const n = G.mode === '2p' ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div'); d.className = 'pane' + (n === 2 ? ' small' : ''); d.id = 'pane' + i;
    d.innerHTML = '<div class="joy hud"><div class="kn"></div></div>' +
      '<div class="btns">' +
      '<button class="bt" data-b="up"><b>↑</b><span class="lu">ลอยขึ้น</span></button>' +
      '<button class="bt" data-b="down"><b>↓</b><span class="ld">ดำลง</span></button>' +
      '<button class="bt" data-b="sonar"><b>📡</b>โซนาร์</button>' +
      '<button class="bt" data-b="act" data-act="1">🤿<span>ลงจากเรือ</span></button>' +
      '<button class="bt" data-b="torp"><b>🎯</b>ตอร์ปิโด</button>' +
      '<button class="bt" data-b="mis"><b>🚀</b>มิสไซล์</button>' +
      '<button class="bt" data-b="flare"><b>🫧</b>แฟลร์</button>' +
      '<button class="bt" data-b="nk"><b>☢️</b>นิวเคลียร์</button>' +
      '<button class="bt" data-b="harp"><b>🔱</b>ฉมวก</button>' +
      '</div>' +
      '<div class="top hud"><div class="chip"><span class="dep">DEPTH 0 m</span></div><div class="chip">❤️ ตัวเรือ<span class="bar"><u class="hp"></u></span></div><div class="chip"><span class="o2l">🫧 ออกซิเจน</span><span class="bar mbar"><u class="o2"></u></span></div></div>' +
      '<div class="score hud chip">⭐ <span class="sc">0</span> · 🪙 <span class="co">0</span> · 👥 <span class="px">0</span></div>' +
      '<canvas class="mm hud" width="168" height="168"></canvas>' +
      '<div class="sys"><button data-s="pause">⏸</button><button data-s="snd">🔊</button>' + (n === 2 && i === 1 ? '<button data-s="flip" title="หมุนจอ P2">🔄</button>' : '') + '</div>' +
      '<div class="msg hud"></div>' + (n === 2 ? '<div class="tag hud">' + (i === 0 ? '🔵 P1' : '🔴 P2') + '</div>' : '') +
      '<div class="lock hud"></div>';
    root.appendChild(d);
    const pn = { el: d, i, cam: new THREE.PerspectiveCamera(62, 1, 0.5, 9000), joyId: null, joyC: null, btns: {}, mm: d.querySelector('.mm') };
    PANES.push(pn);
    bindPane(pn);
  }
  $('divider').classList.toggle('hidden', n !== 2);
  layoutPanes();
}
function layoutPanes() {
  const H = innerHeight, Wd = innerWidth, n = PANES.length;
  PANES.forEach((pn, i) => {
    const top = n === 2 && i === 1 ? 0 : n === 2 ? H / 2 : 0, h = n === 2 ? H / 2 : H;
    pn.el.style.top = top + 'px'; pn.el.style.height = h + 'px'; pn.rect = { x: 0, y: top, w: Wd, h };
    pn.cam.aspect = Wd / h; pn.cam.updateProjectionMatrix();
    pn.el.classList.toggle('p2flip', n === 2 && i === 1 && G.flipP2);
  });
}
window.addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); layoutPanes(); });
function panePlayer(pn) { return G.mode === '2p' ? G.P.find((p) => p.view === pn.i && p.local) : locals()[0]; }
function bindPane(pn) {
  const joy = pn.el.querySelector('.joy'), kn = joy.querySelector('.kn');
  const setJoy = (e) => { const p = panePlayer(pn); if (!p) return; const r = joy.getBoundingClientRect(); let cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = e.clientX - cx, dy = e.clientY - cy; if (pn.el.classList.contains('p2flip')) { dx = -dx; dy = -dy; } const R = r.width * 0.42, d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; } p.in.x = dx / R; p.in.y = -dy / R; const sx = pn.el.classList.contains('p2flip') ? -dx : dx, sy = pn.el.classList.contains('p2flip') ? -dy : dy; kn.style.transform = 'translate(' + sx + 'px,' + sy + 'px)'; };
  joy.addEventListener('pointerdown', (e) => { e.preventDefault(); audioInit(); if (pn.joyId != null) return; pn.joyId = e.pointerId; try { joy.setPointerCapture(e.pointerId); } catch (x) {} setJoy(e); });
  joy.addEventListener('pointermove', (e) => { if (e.pointerId === pn.joyId) setJoy(e); });
  const endJoy = (e) => { if (e.pointerId !== pn.joyId) return; pn.joyId = null; const p = panePlayer(pn); if (p) { p.in.x = 0; p.in.y = 0; } kn.style.transform = ''; };
  joy.addEventListener('pointerup', endJoy); joy.addEventListener('pointercancel', endJoy); joy.addEventListener('lostpointercapture', endJoy);
  pn.el.querySelectorAll('.bt').forEach((b) => {
    const name = b.dataset.b, ids = new Set();
    const press = (e) => { e.preventDefault(); audioInit(); ids.add(e.pointerId); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('pr'); const p = panePlayer(pn); if (!p) return; if (name === 'act') { doAction(p); return; } if (name === 'sonar') { doSonar(p); return; } p.btn[name] = true; };
    const rel = (e) => { if (!ids.has(e.pointerId)) return; ids.delete(e.pointerId); if (!ids.size) { b.classList.remove('pr'); const p = panePlayer(pn); if (p && name !== 'torp' && name !== 'harp') p.btn[name] = false; if (p && (name === 'torp' || name === 'harp')) p.btn[name] = false; } };
    b.addEventListener('pointerdown', press); b.addEventListener('pointerup', rel); b.addEventListener('pointercancel', rel); b.addEventListener('lostpointercapture', rel);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });
  pn.el.querySelectorAll('.sys button').forEach((b) => b.addEventListener('click', () => { audioInit(); const s = b.dataset.s; if (s === 'pause') pause(true); if (s === 'snd') { AU.on = !AU.on; document.querySelectorAll('[data-s=snd]').forEach((x) => x.textContent = AU.on ? '🔊' : '🔇'); if (!AU.on) engineHum(0); } if (s === 'flip') { G.flipP2 = !G.flipP2; layoutPanes(); } }));
}
// keyboard (desktop)
const KMAP1 = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
window.addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return; audioInit(); KEYS[e.code] = true;
  const p = G.mode === '2p' ? G.P.find((q) => q.view === 0) : locals()[0]; if (!p || G.state !== 'play') return;
  if (e.code === 'KeyE' || e.code === 'Space') doAction(p);
  if (e.code === 'KeyQ') doSonar(p);
  if (e.code === 'KeyF') p.btn.torp = true; if (e.code === 'KeyG') p.btn.mis = true; if (e.code === 'KeyH') p.btn.flare = true; if (e.code === 'KeyN') p.btn.nk = true;
  if (e.code === 'Escape') pause(!G.paused);
});
window.addEventListener('keyup', (e) => { KEYS[e.code] = false; const p = G.mode === '2p' ? G.P.find((q) => q.view === 0) : locals()[0]; if (!p) return; if (e.code === 'KeyF') p.btn.torp = false; });
function keyInput() {
  if (G.mode === '2p') { const p2 = G.P.find((q) => q.view === 1); if (p2) { const x = (KEYS.KeyL ? 1 : 0) - (KEYS.KeyJ ? 1 : 0), y = (KEYS.KeyI ? 1 : 0) - (KEYS.KeyK ? 1 : 0); if (x || y || p2.kb) { p2.in.x = x; p2.in.y = y; p2.kb = !!(x || y); } p2.btn.up = !!KEYS.KeyO; p2.btn.down = !!KEYS.KeyU; } }
  const p = G.mode === '2p' ? G.P.find((q) => q.view === 0) : locals()[0]; if (!p) return;
  const x = (KEYS.KeyD || KEYS.ArrowRight ? 1 : 0) - (KEYS.KeyA || KEYS.ArrowLeft ? 1 : 0), y = (KEYS.KeyW || KEYS.ArrowUp ? 1 : 0) - (KEYS.KeyS || KEYS.ArrowDown ? 1 : 0);
  if (x || y || p.kb) { p.in.x = x; p.in.y = y; p.kb = !!(x || y); }
  if (KEYS.KeyR || KEYS.ShiftLeft) p.btn.up = true; else if (p.kup) p.btn.up = false; p.kup = !!(KEYS.KeyR || KEYS.ShiftLeft);
  if (KEYS.KeyC || KEYS.ControlLeft) p.btn.down = true; else if (p.kdn) p.btn.down = false; p.kdn = !!(KEYS.KeyC || KEYS.ControlLeft);
}
// anti-zoom
document.addEventListener('gesturestart', (e) => e.preventDefault()); document.addEventListener('dblclick', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && !e.target.closest('#body')) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', (e) => { if (!e.target.closest('input')) e.preventDefault(); });

function pause(on) { if (G.state !== 'play') return; if (G.online && on) { } G.paused = on && !G.online; $('pauseOv').classList.toggle('hidden', !on); $('pzFlip').classList.toggle('hidden', G.mode !== '2p'); $('pzFlip').textContent = '🔄 หมุนจอ P2: ' + (G.flipP2 ? 'เปิดอยู่' : 'ปิดอยู่'); if (G.online && on) $('pzResume').textContent = '▶ เล่นต่อ (ออนไลน์ไม่หยุดเวลา)'; else $('pzResume').textContent = '▶ เล่นต่อ'; }

// ======================= HUD UPDATE =======================
function updateHUD() {
  for (const pn of PANES) {
    const p = panePlayer(pn); if (!p) continue; const el = pn.el, q = (s) => el.querySelector(s);
    const depth = Math.max(0, Math.round(-p.y * 2));
    q('.dep').textContent = (p.y > -1.5 ? '🌊 SURFACE ' : '🌊 DEPTH ') + depth + ' m';
    q('.hp').style.width = clamp(p.hp / mxHp(p) * 100, 0, 100) + '%'; q('.hp').style.background = p.hp < mxHp(p) * 0.3 ? '#ff5a5a' : '#3ddc97';
    q('.o2').style.width = clamp(p.out ? p.o2 : p.bat, 0, 100) + '%'; q('.o2l').textContent = p.out ? '🫧 ออกซิเจน' : '🔋 แบตเตอรี่';
    q('.sc').textContent = p.score; q('.co').textContent = p.coins; q('.px').textContent = p.pax.length + p.fol.length + (paxMode() && p.pax.length && W.ports[p.pax[0]] ? ' →' + W.ports[p.pax[0]].flag + W.ports[p.pax[0]].code : '');
    const msg = q('.msg'); msg.textContent = p.msgT > 0 ? p.msg : ''; msg.style.opacity = p.msgT > 0 ? 1 : 0; msg.className = 'msg hud ' + p.msgC;
    // buttons visibility
    const B = (n) => el.querySelector('.bt[data-b="' + n + '"]');
    const war = armed() || TUT.on;
    B('up').querySelector('span').textContent = p.out ? 'ว่ายขึ้น' : 'ลอยขึ้น'; B('down').querySelector('span').textContent = p.out ? 'ดำลง' : 'ดำลง';
    B('torp').style.display = war && !p.out ? '' : 'none'; B('mis').style.display = war && !p.out ? '' : 'none'; B('flare').style.display = war && !p.out ? '' : 'none'; B('nk').style.display = war && !p.out ? '' : 'none';
    B('harp').style.display = war && p.out ? '' : 'none';
    B('torp').innerHTML = '<b>🎯</b>ตอร์ปิโด ' + p.torp; B('mis').innerHTML = '<b>🚀</b>มิสไซล์ ' + p.mi; B('nk').innerHTML = '<b>☢️</b>นิวเคลียร์ ' + p.nk; B('flare').innerHTML = '<b>🫧</b>แฟลร์ ' + p.fl;
    const act = B('act'), u = useOf(p); act.style.display = war && p.out && u && u.k !== 'board' && u.k !== 'exit' ? '' : '';
    let txt = '🤿<span>ลงจากเรือ</span>';
    if (u) { const ic = { exit: p.out ? '🚤' : '🤿', board: '🔑', shop: '🛒', call: '👋', deliver: '🧳', deliverFol: '🧳', chest: '💰', pod: '🛟' }[u.k]; txt = ic + '<span>' + u.t.replace(/^\S+\s/, '') + '</span>'; }
    if (war && p.out && (!u || u.k === 'exit')) { act.style.display = 'none'; } else act.style.display = '';
    if (p.out && u && u.k === 'board') txt = '🔑<span>ขึ้นเรือดำน้ำ</span>';
    if (act.dataset.t !== txt) { act.innerHTML = txt; act.dataset.t = txt; }
    act.style.background = u && u.k === 'board' ? 'rgba(60,200,90,.85)' : '';
    // separate exit button when diver combat (harp uses act spot?) -> place act elsewhere if hidden; keep act always visible for board
    if (p.out && war) { act.style.display = ''; }
    el.classList.toggle('combat', war && !p.out); el.classList.toggle('diver', p.out);
    drawMinimap(pn, p);
  }
}
function drawMinimap(pn, p) {
  const c = pn.mm, g = c.getContext('2d'), S2 = c.width, h = S2 / 2; g.clearRect(0, 0, S2, S2);
  g.save(); g.beginPath(); g.arc(h, h, h - 2, 0, 7); g.clip(); g.fillStyle = 'rgba(2,20,40,.55)'; g.fillRect(0, 0, S2, S2);
  const R = 520, sc = (h - 4) / R;
  const pt = (x, z) => { const dx = x - p.x, dz = z - p.z; return [h + dx * sc, h + dz * sc]; };
  for (const P of W.ports) { const [x, y] = pt(P.x, P.z); g.fillStyle = '#59f2ff'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText(P.code, x, y - 7); }
  const sonar = p.sonarT > 0;
  for (const ch of W.chests) { if (ch.got) continue; const d = Math.hypot(ch.x - p.x, ch.z - p.z); if (!sonar && d > 90) continue; const [x, y] = pt(ch.x, ch.z); g.fillStyle = '#ffd23c'; g.fillRect(x - 3, y - 3, 6, 6); }
  for (const ch of W.pods) { if (ch.got) continue; const d = Math.hypot(ch.x - p.x, ch.z - p.z); if (!sonar && d > 90) continue; const [x, y] = pt(ch.x, ch.z); g.fillStyle = '#ff8a3d'; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); }
  if (armed()) for (const e of EN) { if (e.dead) continue; const d = Math.hypot(e.x - p.x, e.z - p.z); if (!sonar && d > 160) continue; const [x, y] = pt(e.x, e.z); g.fillStyle = '#ff4040'; g.beginPath(); g.arc(x, y, e.ty === 3 ? 5 : 3.5, 0, 7); g.fill(); }
  for (const e of TUT.targets) { if (e.dead) continue; const [x, y] = pt(e.x, e.z); g.fillStyle = '#ff4040'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  if (p.out && p.pk) { const [x, y] = pt(p.pk.x, p.pk.z); g.strokeStyle = '#ffe14d'; g.lineWidth = 2; g.strokeRect(x - 5, y - 5, 10, 10); }
  for (const o of G.P) { if (o === p) continue; const [x, y] = pt(o.x, o.z); g.fillStyle = '#' + PCOLS[o.slot].toString(16); g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  if (sonar) { const k = 1 - p.sonarT / 6; g.strokeStyle = 'rgba(90,255,200,' + (1 - k) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(h, h, k * h, 0, 7); g.stroke(); }
  // destination hint for passengers
  if (paxMode() && p.pax.length) { const P = W.ports[p.pax[0]]; if (P) { const [x, y] = pt(P.x, P.z); g.strokeStyle = '#7dffb0'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 9 + Math.sin(G.t * 5) * 2, 0, 7); g.stroke(); } }
  // self arrow
  g.translate(h, h); g.rotate(-p.yaw); g.fillStyle = p.out ? '#ffe14d' : '#ffffff'; g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 6); g.lineTo(-6, 6); g.closePath(); g.fill();
  g.restore();
}
