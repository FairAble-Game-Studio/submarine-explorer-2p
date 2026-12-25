
// ======================= NETWORK (Supabase Realtime Broadcast) =======================
const SB_HOST = 'gnekmucmrbhgroogcask.supabase.co', SB_KEY = 'sb_publishable_rz5UJIdh7vr_IALCYRppHQ_Bpcrj27j';
const NET = { ws: null, code: null, id: 'c' + Math.random().toString(36).slice(2, 10), isHost: false, joined: false, ref: 0, joinRef: null, hb: null, ros: [], status: 'off', retry: 0, want: false, wd: null, lastRx: 0, slot: -1, cb: null, helloT: null, sendA: 0, worldA: 0, joinAt: 0, started: false, sid: 0, dirty: false, inbox: [], he: 0, hostId: '', seen: {}, rj: null, dup: false, tickAt: 0, hidAt: 0, offline: false, enA: 0, wakeAt: 0 };
const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function genCode() { let s = ''; for (let i = 0; i < 4; i++) s += CHARS[Math.floor(Math.random() * CHARS.length)]; return s; }
const topic = () => 'realtime:sub2p-' + NET.code;
function dot(s) { NET.status = s; $('netDot').className = 'dot ' + (s === 'ok' ? 'ok' : s === 'bad' ? 'bad' : ''); }
function netConnect(cb) {
  NET.want = true; try { if (NET.ws) { NET.ws.onclose = null; NET.ws.close(); } } catch (e) {} clearInterval(NET.hb); NET.joined = false; dot('wait'); let ws;
  try { ws = new WebSocket('wss://' + SB_HOST + '/realtime/v1/websocket?apikey=' + SB_KEY + '&vsn=1.0.0'); } catch (e) { dot('bad'); return; } NET.ws = ws;
  if (cb) NET.cb = cb;
  ws.onopen = () => { NET.retry = 0; NET.lastRx = Date.now(); NET.hb = setInterval(() => { if (ws.readyState === 1) ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++NET.ref) })); }, 8000); netJoin(); };
  ws.onmessage = (ev) => { NET.lastRx = Date.now(); let m; try { m = JSON.parse(ev.data); } catch (e) { return; } if (m.event === 'phx_reply' && m.ref === NET.joinRef) { if (m.payload && m.payload.status === 'ok') { NET.joined = true; dot('ok'); freshSeen(); const c = NET.cb; NET.cb = null; if (c) c(); else rejoined(); } else { dot('bad'); setTimeout(() => { if (NET.want && !NET.joined) netJoin(); }, 1500); } return; } if (m.event === 'broadcast' && m.payload && m.payload.payload) NET.inbox.push([performance.now(), m.payload.payload]); if (document.hidden || G.state !== 'play') drain(); };
  ws.onclose = () => { if (NET.ws !== ws) return; clearInterval(NET.hb); NET.joined = false; if (!NET.want) return; dot('bad'); NET.retry++; setTimeout(() => { if (NET.want && NET.ws === ws) netConnect(null); }, Math.min(4000, 600 * NET.retry)); };
  ws.onerror = () => {};
  if (!NET.wd) NET.wd = setInterval(() => { if (!NET.want) return; const w = NET.ws; if (!w || w.readyState === 3) { netConnect(null); return; } if (w.readyState === 1 && Date.now() - NET.lastRx > 20000) { try { w.close(); } catch (e) {} return; } if (w.readyState === 1 && !NET.joined && Date.now() - NET.joinAt > 8000) netJoin(); }, 3000);
}
function netJoin() { const ws = NET.ws; if (!ws || ws.readyState !== 1) return; NET.joinRef = String(++NET.ref); NET.joinAt = Date.now(); ws.send(JSON.stringify({ topic: topic(), event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: NET.id } } }, ref: NET.joinRef, join_ref: NET.joinRef })); }
function netSend(m) { const ws = NET.ws; if (!ws || ws.readyState !== 1 || !NET.joined) return false; m.from = NET.id; ws.send(JSON.stringify({ topic: topic(), event: 'broadcast', payload: { type: 'broadcast', event: 'msg', payload: m }, ref: String(++NET.ref) })); return true; }
function rejoined() { if (!NET.code) return; if (NET.isHost) { sendLobby(); if (NET.started) sendStart(); } else hello(); }
const freshSeen = () => { const n = Date.now(); for (const r of NET.ros) NET.seen[r.id] = n; NET.tickAt = n; };
const wake = (force) => { if (NET.offline && G.state === 'menu') { NET.offline = false; startRejoin(); return; } if (!NET.want || !NET.code) return; const w = NET.ws; if (!w || w.readyState > 1 || (force && Date.now() - (NET.wakeAt || 0) > 1500)) { NET.wakeAt = Date.now(); freshSeen(); netConnect(null); } else if (NET.joined) rejoined(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { NET.hidAt = Date.now(); saveRJ(); } else wake(NET.hidAt && Date.now() - NET.hidAt > 6000); });
window.addEventListener('pageshow', (e) => wake(e.persisted)); window.addEventListener('online', () => wake(true)); window.addEventListener('pagehide', () => { if (NET.want && NET.code && NET.slot >= 0 && !NET.rj) { saveRJ(); netSend({ t: 'bye', tmp: 1 }); } });
function netClose() { NET.want = false; clearInterval(NET.hb); clearInterval(NET.helloT); try { if (NET.ws) { NET.ws.onclose = null; NET.ws.close(); } } catch (e) {} NET.ws = null; NET.joined = false; NET.code = null; NET.ros = []; NET.isHost = false; NET.started = false; NET.inbox = []; NET.sid = 0; NET.he = 0; NET.hostId = ''; NET.seen = {}; NET.slot = -1; NET.rj = null; NET.cb = null; }
function hello() { netSend({ t: 'hello', sub: S.sub[0], dv: S.dv[0], rj: NET.rj ? 1 : 0, wh: NET.rj && NET.rj.wasHost ? 1 : 0 }); }
function sendLobby() { const g = NET.started; netSend({ t: 'lobby', he: NET.he, ros: NET.ros, map: g ? G.map : S.map, gm: g ? G.gm : S.gm, st: g ? 1 : 0, pvp: S.pvp ? 1 : 0 }); }
function sendStart() { netSend({ t: 'start', he: NET.he, sid: NET.sid, ros: NET.ros, map: G.map, gm: G.gm, pvp: S.pvp ? 1 : 0, w: worldMsg() }); }
function worldDirty() { NET.dirty = true; }
function openLobby(msg) { hideAllOv(); $('menu').classList.add('hidden'); $('lbOv').classList.remove('hidden'); $('lbCode').textContent = NET.code || '----'; $('lbMsg').textContent = msg || ''; renderLobby(); }
function roomLink() { return location.origin && location.protocol !== 'file:' ? location.origin + location.pathname + '?room=' + NET.code : '?room=' + NET.code; }
function renderLobby() {
  $('lbList').innerHTML = NET.ros.map((r) => '<div><span>' + (r.slot === 0 ? '👑 ' : '') + 'P' + (r.slot + 1) + ' · ' + SUBS[r.sub].n + ' · ' + DIVERS[r.dv].em + (r.id === NET.id ? ' (คุณ)' : '') + '</span><span>' + ['🔵', '🔴', '🟢', '🟡'][r.slot] + '</span></div>').join('');
  $('lbLink').textContent = '🔗 ลิงก์ห้อง: ' + roomLink();
  $('lbStart').classList.toggle('hidden', !NET.isHost); $('lbSet').textContent = MAPS[S.map].em + ' ' + MAPS[S.map].n + ' · ' + MODES[S.gm].em + ' ' + MODES[S.gm].n + (NET.isHost ? '' : ' · รอหัวหน้าห้องเริ่มเกม');
  if (NET.started) $('lbMsg').textContent = 'เกมเริ่มแล้ว กำลังเข้าเกม...';
}
function makeRoom() {
  netClose(); G.online = true; G.mode = 'online'; NET.isHost = true; NET.he = 1; NET.hostId = NET.id; NET.code = genCode(); NET.slot = 0; NET.ros = [{ id: NET.id, slot: 0, sub: S.sub[0], dv: S.dv[0] }]; openLobby(''); netConnect(sendLobby); saveRJ();
}
function joinRoom(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4); if (code.length !== 4) { $('joinErr').textContent = 'ใส่รหัสให้ครบ 4 ตัวนะ'; return; }
  netClose(); const o = loadRJ(); if (o && o.code === code && !NET.dup) NET.id = o.clientId; G.online = true; G.mode = 'online'; NET.isHost = false; NET.code = code; NET.slot = -1; openLobby('กำลังเข้าห้อง...'); let n = 0; netConnect(hello);
  NET.helloT = setInterval(() => { if (NET.slot >= 0) { clearInterval(NET.helloT); return; } n++; if (NET.joined) hello(); if (n === 6) $('lbMsg').textContent = 'ยังไม่เจอห้องนี้ ลองเช็กรหัสอีกครั้งนะ'; }, 1500);
}
// ---- rejoin memory (2 hours) ----
const RJK = 'sub2p_rejoin_v1', RJ_MS = 2 * 3600e3;
function loadRJ() { try { const o = JSON.parse(localStorage.getItem(RJK) || 'null'), age = o ? Date.now() - Number(o.savedAt) : -1; if (o && /^[A-Z0-9]{4}$/.test(o.code) && typeof o.clientId === 'string' && /^\w{3,24}$/.test(o.clientId) && age > -60000 && age < RJ_MS) return o; if (o) localStorage.removeItem(RJK); } catch (e) {} return null; }
function putRJ(o) { try { localStorage.setItem(RJK, JSON.stringify(o)); } catch (e) {} }
function saveRJ() { if (!NET.want || !NET.code || NET.slot < 0 || NET.rj) return; const prev = loadRJ(); putRJ({ code: NET.code, clientId: NET.id, sub: S.sub[0], dv: S.dv[0], wasHost: NET.isHost, savedAt: Date.now(), auto: true, map: G.state === 'play' ? G.map : S.map, gm: G.state === 'play' ? G.gm : S.gm, st: snapMe() || (prev && prev.code === NET.code ? prev.st : null) }); }
function clearRJ() { if (NET.dup) return; try { localStorage.removeItem(RJK); } catch (e) {} }
function renderRJ(msg) { const o = NET.dup ? null : loadRJ(); $('rjRow').classList.toggle('hidden', !o); if (o) $('rjBtn').textContent = '🔄 กลับเข้าห้องเดิม ' + o.code; if (msg != null) $('rjMsg').textContent = msg; }
function startRejoin() {
  const o = loadRJ(); if (!o) { renderRJ(''); return; } netClose(); NET.offline = false; NET.id = o.clientId; S.sub[0] = ci(o.sub, SUBS.length); S.dv[0] = ci(o.dv, DIVERS.length); G.online = true; G.mode = 'online'; NET.code = o.code; NET.wasRj = true; NET.rj = { code: o.code, wasHost: !!o.wasHost, t0: Date.now(), at: 0, ext: 0, peers: {} };
  $('rjCode').textContent = o.code; hideAllOv(); $('rjOv').classList.remove('hidden'); netConnect(() => { if (NET.rj) NET.rj.at = Date.now(); hello(); });
  NET.helloT = setInterval(() => { const r = NET.rj; if (!r) { clearInterval(NET.helloT); return; } const n = Date.now(); if (NET.joined) { if (!r.at) r.at = n; hello(); } if (r.at && n - r.at > 5000 + r.ext) { const c = Object.keys(r.peers).map((id) => ({ id, wh: r.peers[id] })); if (c.length) { c.push({ id: NET.id, wh: r.wasHost ? 1 : 0 }); c.sort((a, b) => b.wh - a.wh || (a.id < b.id ? -1 : 1)); if (c[0].id === NET.id) { reopenRoom(); return; } if (!r.ext) { r.ext = 5000; return; } } else { const oo = loadRJ(); if (oo && oo.st) { reopenRoom(true); return; } } endRejoin('ห้อง ' + r.code + ' ปิดไปแล้ว'); } else if (!r.at && n - r.t0 > 12000) { endRejoin('📶 ยังต่ออินเทอร์เน็ตไม่ได้ ลองกดกลับเข้าห้องอีกครั้งนะ'); NET.offline = true; } }, 700);
}
function reopenRoom(lone) { clearInterval(NET.helloT); NET.rj = null; NET.isHost = true; NET.he = lone ? 0 : 1; NET.hostId = NET.id; NET.slot = 0; NET.ros = [{ id: NET.id, slot: 0, sub: S.sub[0], dv: S.dv[0] }]; const o = loadRJ(); if (o && o.map != null) { S.map = ci(o.map, MAPS.length); S.gm = ci(o.gm, 3); } if (o && o.st) { NET.sid = Math.floor(Math.random() * 1e9); NET.started = true; startGame('online', S.map, S.gm); restore(o.st); sendStart(); } else openLobby(''); saveRJ(); sendLobby(); }
function endRejoin(msg) { netClose(); G.online = false; goMenu(true); renderRJ(msg); }
function cancelRejoin() { const o = loadRJ(); if (o) { o.auto = false; putRJ(o); } endRejoin(''); }
function bootRejoin(urlCode) { const o = loadRJ(); if (!o) return; if (urlCode && urlCode !== o.code) { renderRJ(''); return; } if (o.auto === false && !urlCode) { renderRJ(''); return; } startRejoin(); }
setInterval(() => {
  if (!NET.want || !NET.code || NET.rj) return; const n = Date.now(); saveRJ(); if (n - NET.tickAt > 6000) freshSeen(); NET.tickAt = n; if (!NET.joined || NET.slot < 0) return;
  if (NET.isHost) { let ch = false; for (const r of NET.ros.slice()) if (r.id !== NET.id && n - (NET.seen[r.id] || n) > 20000) { dropPlayer(r.id); ch = true; } if (ch) sendLobby(); sendLobby(); }
  else { netSend({ t: 'hi' }); if (NET.hostId && n - (NET.seen[NET.hostId] || n) > 14000) { // host silent: elect new host
      const ids = NET.ros.map((r) => r.id).filter((id) => id !== NET.hostId && (id === NET.id || n - (NET.seen[id] || 0) < 14000)).sort(); if (ids[0] === NET.id) { NET.ros = NET.ros.filter((r) => r.id !== NET.hostId); NET.isHost = true; NET.he++; NET.hostId = NET.id; const me = NET.ros.find((r) => r.id === NET.id); sendLobby(); if (NET.started) sendStart(); syncRoster(); const p = locals()[0]; if (p) say(p, '👑 คุณเป็นหัวหน้าห้องต่อแล้ว', 2.5); saveRJ(); } } }
}, 2500);
function setRos(r) { NET.ros = (r || []).slice(0, 4).map((q) => ({ id: String(q.id), slot: ci(q.slot, 4), sub: ci(q.sub, SUBS.length), dv: ci(q.dv, DIVERS.length), tm: q.tm == null ? ci(q.slot, 4) % 2 : (q.tm ? 1 : 0) })); }
function dropPlayer(id) { NET.ros = NET.ros.filter((r) => r.id !== id); delete NET.seen[id]; if (G.state === 'play') syncRoster(); renderLobby(); }
function onMsg(m, at) {
  if (!m || m.from === NET.id) return; NET.seen[m.from] = Date.now();
  const r = NET.rj;
  if (r) {
    if (m.t === 'hello' || m.t === 'here') { if (m.t === 'hello' && m.rj) r.peers[m.from] = m.wh ? 1 : 0; if (m.t === 'here') r.peers[m.from] = m.wh ? 1 : 0; netSend({ t: 'here', wh: r.wasHost ? 1 : 0, rj: 1 }); }
    if (m.t === 'lobby' || m.t === 'start' || m.t === 'welcome') { /* fallthrough */ } else return;
  }
  switch (m.t) {
    case 'hello': {
      if (!NET.isHost) return; let e = NET.ros.find((q) => q.id === m.from);
      if (!e) { if (NET.ros.length >= 4) { netSend({ t: 'full', to: m.from }); return; } let slot = 0; while (NET.ros.some((q) => q.slot === slot)) slot++; e = { id: m.from, slot, sub: ci(m.sub, SUBS.length), dv: ci(m.dv, DIVERS.length) }; NET.ros.push(e); }
      netSend({ t: 'welcome', to: m.from, slot: e.slot, he: NET.he, host: NET.id }); sendLobby(); if (NET.started) { sendStart(); syncRoster(); } renderLobby(); break; }
    case 'hi': if (NET.isHost && !NET.ros.some((q) => q.id === m.from) && NET.ros.length < 4) { let slot = 0; while (NET.ros.some((q) => q.slot === slot)) slot++; NET.ros.push({ id: m.from, slot, sub: 0, dv: 0 }); sendLobby(); if (NET.started) sendStart(); syncRoster(); } break;
    case 'welcome': if (m.to !== NET.id || NET.isHost) return; clearInterval(NET.helloT); NET.slot = m.slot; NET.he = m.he; NET.hostId = m.host; if (NET.rj) { NET.rj = null; clearInterval(NET.helloT); } saveRJ(); break;
    case 'full': if (m.to === NET.id) { $('lbMsg').textContent = 'ห้องเต็มแล้ว (4 คน)'; } break;
    case 'lobby': {
      if (NET.isHost || m.he < NET.he) return; NET.he = m.he; NET.hostId = m.from; setRos(m.ros); const me = NET.ros.find((q) => q.id === NET.id); if (me) NET.slot = me.slot;
      if (NET.rj) { NET.rj = null; clearInterval(NET.helloT); }
      if (m.st) { if (G.state !== 'play' || !NET.started) { NET.started = true; if (m.pvp != null) S.pvp = !!m.pvp; startGame('online', ci(m.map, MAPS.length), ci(m.gm, 3)); const sv = loadRJ(); if (NET.wasRj && sv && sv.st && sv.code === NET.code) { restore(sv.st); NET.wasRj = false; } else NET.needRestore = true; } }
      else if (G.state !== 'play') { S.map = ci(m.map, MAPS.length); S.gm = ci(m.gm, 3); if (m.pvp != null) S.pvp = !!m.pvp; openLobby(''); }
      if (G.state === 'play') syncRoster(); renderLobby(); saveRJ(); break; }
    case 'start': {
      if (NET.isHost || m.he < NET.he) return; if (NET.rj) { NET.rj = null; clearInterval(NET.helloT); } NET.he = m.he; NET.hostId = m.from; setRos(m.ros); const me = NET.ros.find((q) => q.id === NET.id); if (me) NET.slot = me.slot;
      const fresh = !NET.started || NET.sid !== m.sid || G.state !== 'play'; NET.started = true; NET.sid = m.sid; if (m.pvp != null) S.pvp = !!m.pvp;
      if (fresh) { const sv = loadRJ(); startGame('online', ci(m.map, MAPS.length), ci(m.gm, 3)); if (sv && sv.st && sv.code === NET.code) restore(sv.st); } else if (NET.needRestore) { const sv = loadRJ(); if (sv && sv.st && sv.code === NET.code) restore(sv.st); } NET.needRestore = false;
      syncRoster(); applyWorld(m.w); saveRJ(); break; }
    case 'bye': if (NET.isHost) { if (!m.tmp) dropPlayer(m.from); sendLobby(); } else if (m.from === NET.hostId && !m.tmp) { NET.seen[m.from] = 0; } if (G.state === 'play' && !NET.isHost) syncRoster(); break;
    case 's': { const p = G.P.find((q) => q.slot === m.s && !q.local); if (p) rxState(p, m, at); break; }
    case 'w': if (!NET.isHost && m.he >= NET.he) applyWorld(m.w); break;
    case 'e': if (!NET.isHost && Array.isArray(m.l)) for (const a of m.l) { const e = EN.find((q) => q.id === a[0]); if (e) { e.x = a[1]; e.y = a[2]; e.z = a[3]; e.vx = a[4]; e.vz = a[5]; e.yaw = a[6]; } } break;
    case 'ch': { const c = W && W.chests[m.id]; if (c) { c.got = 1; c.o.visible = false; } if (NET.isHost) netSend(m); worldDirty(); break; }
    case 'pd': { const c = W && W.pods[m.id]; if (c) { c.got = 1; c.o.visible = false; } if (NET.isHost) netSend(m); worldDirty(); break; }
    case 'kd': { const e = EN.find((q) => q.id === m.id); if (e && !e.dead) { killEnemy(e, m.by); if (NET.isHost) netSend(m); } break; }
    case 'eh': { const e = EN.find((q) => q.id === m.id); if (e && !e.dead) { e.hp -= m.d; if (e.hp <= 0) killEnemy(e, m.by); else if (NET.isHost) netSend(m); } break; }
    case 'rs': { const e = EN.find((q) => q.id === m.id); if (e) { e.dead = 0; e.hp = e.mhp; e.o.visible = true; } break; }
    case 'ef': if (m.a && m.d) fireProj(m.k, m.a[0], m.a[1], m.a[2], m.d[0], m.d[1], m.d[2], -1, null); break;
    case 'ph': { const v = locals()[0]; if (v && m.to === v.slot && Number.isFinite(m.d)) pvpApply(v, clamp(m.d, 0, 99999), m.by | 0, m.w); break; }
    case 'pk': { const a = locals()[0], v = G.P.find((q) => q.slot === m.v); if (a && a.slot === m.by && v) pvpCredit(a, v); break; }
    case 'tm': { if (NET.isHost) { const r = NET.ros.find((q) => q.id === m.from); if (r) { r.tm = m.tm ? 1 : 0; sendLobby(); renderLobby(); } } break; }
    case 'fp': case 'so': case 'ex': break;
  }
}
function worldMsg() { return { ch: W.chests.map((c) => c.got), pd: W.pods.map((c) => c.got), en: EN.map((e) => [e.dead, Math.round(e.hp)]) }; }
function applyWorld(w) { if (!w || !W) return; if (Array.isArray(w.ch)) w.ch.forEach((g, i) => { const c = W.chests[i]; if (c && g) { c.got = 1; c.o.visible = false; } }); if (Array.isArray(w.pd)) w.pd.forEach((g, i) => { const c = W.pods[i]; if (c && g) { c.got = 1; c.o.visible = false; } }); if (Array.isArray(w.en)) w.en.forEach((a, i) => { const e = EN[i]; if (!e) return; e.dead = a[0] ? 1 : 0; e.hp = a[1]; e.o.visible = !e.dead; }); }
// state: [x y z yaw pitch roll vx vy vz] + flags
function sendState(p) { const k = p.pk || { x: 0, y: 0, z: 0, yaw: 0 }; netSend({ t: 's', s: p.slot, ts: Math.round(performance.now()), a: [r2(p.x), r2(p.y), r2(p.z), r3(p.yaw), r3(p.pitch), r3(p.roll), r2(p.vx), r2(p.vy), r2(p.vz)], o: p.out ? 1 : 0, k: [r2(k.x), r2(k.y), r2(k.z), r3(k.yaw)], d: p.dead > 0 ? 1 : 0, w: p.walk ? 1 : 0, sc: p.score, sb: p.sub, dv: p.dv, px: p.pax.length + p.fol.length, so: p.sonarT > 0 ? 1 : 0, hp: Math.round(p.hp), mh: Math.round(mxHp(p)), tm: p.team | 0 }); }
function rxState(p, m, at) {
  if (!Array.isArray(m.a) || !m.a.every(Number.isFinite)) return; const off = at - m.ts; if (!p.snaps.length || Math.abs(off - p.off) > 400) p.off = off; else p.off = lerp(p.off, off, 0.05);
  const last = p.snaps[p.snaps.length - 1]; if (last && m.ts <= last.ts) return;
  p.snaps.push({ t: at - p.off, ts: m.ts, a: m.a, o: m.o, k: m.k, d: m.d, w: m.w }); if (p.snaps.length > 20) p.snaps.shift();
  p.score = m.sc | 0; p.walk = !!m.w; if ((m.o ? true : false) !== p.out) { p.out = !!m.o; } if (m.o && Array.isArray(m.k)) p.pk = { x: m.k[0], y: m.k[1], z: m.k[2], yaw: m.k[3] }; if (!m.o) p.pk = null;
  if (m.sb !== p.sub || m.dv !== p.dv) { p.sub = ci(m.sb, SUBS.length); p.dv = ci(m.dv, DIVERS.length); refit(p); }
  p.npx = m.px | 0; if (Number.isFinite(m.hp)) p.hp = m.hp; if (Number.isFinite(m.mh)) p.mhp = m.mh; if (m.tm != null) p.team = m.tm ? 1 : 0; if (m.so && p.sonarT <= 0) p.sonarT = 6;
}
function remoteStep(p, dt) {
  const Q = p.snaps; if (p.sonarT > 0) p.sonarT -= dt; if (!Q.length) return;
  // playout clock that only moves forward, so network jitter never drags the remote backwards
  const nowP = performance.now(); let rt = nowP - p.off - 130; if (p.rtLast != null) { const adv = Math.max(0, nowP - p.rtNow); rt = Math.max(rt, p.rtLast + adv * 0.5); rt = Math.min(rt, p.rtLast + adv * 1.5 + 1); } p.rtLast = rt; p.rtNow = nowP;
  let i = Q.length - 1; while (i > 0 && Q[i].t > rt) i--; const a = Q[i], b = Q[i + 1], A = a.a; let x, y, z, yaw;
  if (b && rt >= a.t) { const u = clamp((rt - a.t) / (b.t - a.t), 0, 1); x = lerp(A[0], b.a[0], u); y = lerp(A[1], b.a[1], u); z = lerp(A[2], b.a[2], u); yaw = A[3] + wrapA(b.a[3] - A[3]) * u; p.pitch = lerp(A[4], b.a[4], u); }
  else { const L = Q[Q.length - 1]; if (a === L) { const e = clamp((rt - a.t) / 1000, 0, 0.3); x = A[0] + A[6] * e; y = A[1] + A[7] * e; z = A[2] + A[8] * e; } else { x = A[0]; y = A[1]; z = A[2]; } yaw = A[3]; p.pitch = A[4]; }
  const far = Math.hypot(x - p.x, y - p.y, z - p.z) > 60, k = far || !p.seen ? 1 : 1 - Math.exp(-dt * 20); p.seen = true;
  let nx = lerp(p.x, x, k), ny = lerp(p.y, y, k), nz = lerp(p.z, z, k);
  const sp2 = A[6] * A[6] + A[8] * A[8]; if (sp2 > 1 && !far) { const bx = nx - p.x, bz = nz - p.z; if (bx * A[6] + bz * A[8] < 0 && Math.hypot(bx, bz) < 4) { nx = p.x; nz = p.z; } }
  if (A[7] * A[7] > 1 && !far && (ny - p.y) * A[7] < 0 && Math.abs(ny - p.y) < 4) ny = p.y;
  p.x = nx; p.y = ny; p.z = nz; p.yaw = wrapA(p.yaw + wrapA(yaw - p.yaw) * k); p.spd = Math.hypot(A[6], A[8]); p.dead = Q[Q.length - 1].d ? 1 : 0; p.ph += p.spd * dt * 1.4;
  p.roll = lerp(p.roll, A[5], k);
}
function drain() { const q = NET.inbox; if (!q.length) return; NET.inbox = []; for (const [at, m] of q) onMsg(m, at); }
function netTick(dt) {
  drain(); if (!G.online || !NET.joined) return;
  if (G.state !== 'play') return;
  NET.sendA += dt; if (NET.sendA >= 1 / 15) { NET.sendA = Math.min(NET.sendA - 1 / 15, 1 / 15); const p = locals()[0]; if (p) sendState(p); }
  if (NET.isHost) { NET.worldA += dt; if (NET.dirty || NET.worldA > 1.5) { NET.worldA = 0; NET.dirty = false; netSend({ t: 'w', he: NET.he, w: worldMsg() }); }
    NET.enA += dt; if (NET.enA > 0.2 && EN.length) { NET.enA = 0; netSend({ t: 'e', l: EN.filter((e) => !e.dead && e.ty < 2).map((e) => [e.id, r2(e.x), r2(e.y), r2(e.z), r2(e.vx), r2(e.vz), r3(e.yaw)]) }); } }
}
function syncRoster() {
  if (!G.online || G.state !== 'play') return;
  { const me = locals()[0]; if (me && NET.slot >= 0 && me.slot !== NET.slot) { const o = G.P.find((q) => !q.local && q.slot === NET.slot); if (o) { freeMeshes(o); G.P.splice(G.P.indexOf(o), 1); } me.slot = NET.slot; refit(me); } }
  for (const p of G.P.slice()) { const r = NET.ros.find((q) => q.slot === p.slot); if (!r) { if (p.local) continue; freeMeshes(p); G.P.splice(G.P.indexOf(p), 1); } }
  for (const r of NET.ros) if (!G.P.some((p) => p.slot === r.slot)) { const p = newP(r.slot, r.sub, r.dv, r.id === NET.id, 0); spawnAt(p, 0, r.slot); makeMeshes(p); G.P.push(p); }
}
function snapMe() { const p = locals()[0]; if (!p || G.state !== 'play') return null; return { sc: p.score, co: p.coins, x: r2(p.x), y: r2(p.y), z: r2(p.z), yaw: r3(p.yaw), out: p.out ? 1 : 0, pk: p.pk ? [r2(p.pk.x), r2(p.pk.y), r2(p.pk.z), r3(p.pk.yaw)] : null, sub: p.sub, dv: p.dv, px: p.pax, hp: Math.round(p.hp) }; }
function restore(o) { const p = locals()[0]; if (!o || !p) return; p.score = o.sc | 0; p.coins = o.co | 0; if (o.sub !== p.sub || o.dv !== p.dv) { p.sub = ci(o.sub, SUBS.length); p.dv = ci(o.dv, DIVERS.length); refit(p); } p.pax = (Array.isArray(o.px) ? o.px : []).filter((d) => d >= 0 && d < W.ports.length); if (![o.x, o.y, o.z, o.yaw].every(Number.isFinite)) return; p.x = o.x; p.y = o.y; p.z = o.z; p.yaw = o.yaw; p.hp = clamp(o.hp || mxHp(p), 20, mxHp(p)); if (o.out && Array.isArray(o.pk)) { p.out = true; p.pk = { x: o.pk[0], y: o.pk[1], z: o.pk[2], yaw: o.pk[3] }; } p.camOk = false; p.grace = 5; say(p, '🔄 กลับเข้าห้องเดิมแล้ว!', 2.4, 'ok'); }
