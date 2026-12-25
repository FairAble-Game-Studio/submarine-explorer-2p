
// ======================= FRIEND BOARDING: ride another real player's submarine (p.ride = host slot) =======================
const riding = (p) => !!p && p.ride != null && p.ride >= 0;
const rideHost = (p) => riding(p) ? G.P.find((q) => q.slot === p.ride && q !== p) || null : null;
function rideSub(h) { if (!h) return null; if (riding(h)) return null; return h.out ? h.pk : h; }
function rideTarget(p) {
  if (!p || !p.out || riding(p) || p.dead > 0 || G.P.length < 2) return null; let b = null, bd = 22;
  for (const h of G.P) { if (h === p || h.dead > 0) continue; const c = rideSub(h); if (!c) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd && Math.abs(c.y - p.y) < 16) { bd = d; b = h; } }
  return b;
}
function rideFollow(p) { const c = rideSub(rideHost(p)); if (!c) return false; p.x = c.x; p.y = c.y; p.z = c.z; p.yaw = c.yaw; p.vx = p.vy = p.vz = 0; p.spd = 0; p.o2 = 100; return true; }
function rideBoard(p, h) { h = h || rideTarget(p); if (!p || !h || !p.out || riding(p)) return false; p.ride = h.slot; p.shop = null; if (!p.pk) p.pk = { x: p.x, y: p.y, z: p.z, yaw: p.yaw }; rideFollow(p); p.camOk = false; sfx.board(); say(p, '🚤 ขึ้นเรือของ P' + (h.slot + 1) + ' แล้ว! นั่งไปด้วยกันได้เลย', 2.6, 'ok'); if (h.local) say(h, '👥 P' + (p.slot + 1) + ' ขึ้นมาบนเรือของคุณแล้ว!', 2.4, 'ok'); return true; }
function rideLeave(p, why) { if (!riding(p)) return; const c = rideSub(rideHost(p)) || p; p.ride = -1; p.out = true; const rx = Math.cos(c.yaw || 0), rz = Math.sin(c.yaw || 0); p.x = c.x + rx * 7; p.z = c.z + rz * 7; p.y = c.y; p.vx = p.vy = p.vz = 0; p.spd = 0; p.camOk = false; bubbles(p.x, p.y, p.z, 12); sfx.board(); say(p, why || '🤿 ออกจากเรือเพื่อนแล้ว! ว่ายต่อได้เลย', 2.2, 'ok'); }
function rideTick() {
  if (G.state !== 'play') return;
  for (const p of G.P) { if (!riding(p)) continue; if (p.local && p.dead > 0) { p.ride = -1; continue; } const h = rideHost(p);
    if (!h || h.dead > 0 || riding(h) || !rideSub(h)) { if (p.local) rideLeave(p, '🤿 เรือของเพื่อนไม่อยู่แล้ว! กลับมาว่ายน้ำแล้ว'); else p.ride = -1; continue; }
    if (p.local) { if (!p.out) p.out = true; rideFollow(p); } }
}
{ const _sp = stepPlayer; stepPlayer = function (p, dt) { if (p.local && riding(p) && !(p.dead > 0)) { p.msgT -= dt; p.grace = Math.max(0, p.grace - dt); rideFollow(p); return; } _sp(p, dt); }; }
{ const _um = updateMeshes; updateMeshes = function (p, dt, t) { _um(p, dt, t); if (riding(p) && p.meshes) p.meshes.dv.visible = false; }; }
{ const _ns = netSend; netSend = function (m) { if (m && m.t === 's') { const p = G.P.find((q) => q.local && q.slot === m.s); if (p) m.rd = riding(p) ? p.ride : -1; } return _ns(m); }; }
{ const _rx = rxState; rxState = function (p, m, at) { _rx(p, m, at); p.ride = m.rd == null ? -1 : m.rd | 0; }; }
function rideMk(pn, cls, css, fn) { let b = pn.el.querySelector('.' + cls); if (!b) { b = document.createElement('button'); b.className = cls; b.style.cssText = 'position:absolute;z-index:7;font:900 16px Tahoma,sans-serif;color:#fff;border:3px solid #fff;border-radius:14px;padding:10px 16px;pointer-events:auto;touch-action:none;' + css; b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); const p = panePlayer(pn); if (p) fn(p); }); pn.el.appendChild(b); } return b; }
function rideHud() {
  rideTick(); if (G.state !== 'play' || typeof PANES === 'undefined') return;
  PANES.forEach((pn) => { const p = panePlayer(pn); if (!pn || !pn.el) return;
    const go = rideMk(pn, 'rideGo', 'left:50%;bottom:190px;transform:translateX(-50%);background:linear-gradient(180deg,#36c46a,#1b8a43)', (q) => rideBoard(q));
    const ex = rideMk(pn, 'rideExit', 'left:50%;bottom:190px;transform:translateX(-50%);background:linear-gradient(180deg,#ff8a3c,#d4551a)', (q) => rideLeave(q));
    let bg = pn.el.querySelector('.rideB'); if (!bg) { bg = document.createElement('div'); bg.className = 'rideB'; bg.style.cssText = 'position:absolute;left:50%;top:70px;transform:translateX(-50%);z-index:6;font:900 14px Tahoma,sans-serif;color:#fff;background:#0009;border:2px solid #fff8;border-radius:12px;padding:4px 10px;pointer-events:none;white-space:nowrap'; pn.el.appendChild(bg); }
    const t = rideTarget(p); go.style.display = t ? '' : 'none'; if (t) go.textContent = '🚤 ขึ้นเรือของ P' + (t.slot + 1);
    const r = riding(p); ex.style.display = r ? '' : 'none'; ex.textContent = '🤿 ออกจากเรือเพื่อน';
    const pals = G.P.filter((q) => q !== p && riding(q) && q.ride === p.slot).map((q) => 'P' + (q.slot + 1));
    const txt = r ? '🚤 นั่งเรือของ P' + (p.ride + 1) : pals.length ? '👥 เพื่อนอยู่บนเรือ (' + pals.join(', ') + ')' : '';
    bg.textContent = txt; bg.style.display = txt ? '' : 'none';
  });
}
setInterval(rideHud, 60);
Object.assign(window.__sub, { rideTarget, rideBoard, rideLeave, rideHost, riding, exitSub });
