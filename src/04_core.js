
// ======================= RENDERER / SCENE =======================
const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.autoClear = false;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1d7fb0); scene.fog = new THREE.FogExp2(0x1d7fb0, 0.004);
const hemi = new THREE.HemisphereLight(0xdff6ff, 0x2a4a5a, 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4d8, 1.6); sun.position.set(80, 200, 60); scene.add(sun);
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(6000, 16, 10), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color(0x2a82e4) }, bot: { value: new THREE.Color(0xc4e7ff) } }, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 top;uniform vec3 bot;varying float h;void main(){gl_FragColor=vec4(mix(bot,top,clamp(h*1.6,0.,1.)),1.);}' }));
scene.add(skyDome);

// ======================= AUDIO (WebAudio, generated locally) =======================
const AU = { ctx: null, master: null, on: true, eng: null, engG: null };
function audioInit() { if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; } try { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); AU.master = AU.ctx.createGain(); AU.master.gain.value = 0.5; AU.master.connect(AU.ctx.destination); } catch (e) {} }
function tone(f, d, type, v, f2, delay) { if (!AU.ctx || !AU.on) return; const c = AU.ctx, t = c.currentTime + (delay || 0); const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.2, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(AU.master); o.start(t); o.stop(t + d + 0.05); }
function noise(d, v, f, delay) { if (!AU.ctx || !AU.on) return; const c = AU.ctx, t = c.currentTime + (delay || 0); const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(); s.buffer = b; const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = f || 800; const g = c.createGain(); g.gain.value = v || 0.3; s.connect(fl); fl.connect(g); g.connect(AU.master); s.start(t); }
const sfx = {
  click: () => tone(660, 0.07, 'square', 0.08),
  ping: () => { tone(1400, 0.9, 'sine', 0.25, 900); tone(1800, 0.6, 'sine', 0.08, 1200, 0.05); },
  torp: () => { noise(0.5, 0.25, 1200); tone(220, 0.4, 'sawtooth', 0.08, 120); },
  mis: () => { noise(0.7, 0.3, 2000); tone(300, 0.6, 'sawtooth', 0.1, 900); },
  boom: (s) => { noise(0.6 * (s || 1), 0.5, 400); tone(90, 0.5 * (s || 1), 'sine', 0.4, 30); },
  nuke: () => { noise(3.0, 0.8, 300); tone(60, 3, 'sine', 0.6, 20); tone(40, 2.5, 'sawtooth', 0.2, 18, 0.2); },
  coin: () => { tone(880, 0.1, 'square', 0.12); tone(1320, 0.18, 'square', 0.12, null, 0.09); },
  board: () => { tone(520, 0.12, 'triangle', 0.15); tone(780, 0.18, 'triangle', 0.15, null, 0.1); },
  bubble: () => tone(rnd(400, 900), 0.08, 'sine', 0.05, rnd(900, 1600)),
  hit: () => { noise(0.25, 0.35, 600); tone(140, 0.2, 'square', 0.12, 60); },
  win: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.18, null, i * 0.13)); },
  nope: () => tone(200, 0.15, 'square', 0.1, 150),
  harp: () => { tone(900, 0.12, 'square', 0.08, 300); noise(0.15, 0.15, 1500); },
  sonar: () => tone(1000, 1.2, 'sine', 0.2, 600),
};
function engineHum(level) { if (!AU.ctx) return; if (!AU.eng) { AU.eng = AU.ctx.createOscillator(); AU.eng.type = 'sawtooth'; AU.eng.frequency.value = 55; AU.engG = AU.ctx.createGain(); AU.engG.gain.value = 0; const fl = AU.ctx.createBiquadFilter(); fl.frequency.value = 180; AU.eng.connect(fl); fl.connect(AU.engG); AU.engG.connect(AU.master); AU.eng.start(); } AU.engG.gain.value = AU.on ? 0.035 * level : 0; AU.eng.frequency.value = 45 + 30 * level; }

// ======================= PARTICLES =======================
const PARTS = [];
const partGeo = new THREE.SphereGeometry(1, 6, 5);
function part(x, y, z, vx, vy, vz, life, size, color, grow, opac) {
  if (PARTS.length > 700) return null;
  const m = new THREE.Mesh(partGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opac == null ? 0.8 : opac, depthWrite: false }));
  m.position.set(x, y, z); m.scale.setScalar(size); scene.add(m);
  const p = { m, vx, vy, vz, life, t: life, size, grow: grow || 0 }; PARTS.push(p); return p;
}
function burst(x, y, z, colors, n, sp, life, size) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, b = rnd(-1, 1), s = rnd(0.3, 1) * sp; part(x, y, z, Math.cos(a) * s, b * s + sp * 0.3, Math.sin(a) * s, life * rnd(0.6, 1.2), (size || 0.6) * rnd(0.6, 1.4), colors[k % colors.length], 0.5); } }
function bubbles(x, y, z, n, col) { for (let k = 0; k < n; k++) part(x + rnd(-1, 1), y + rnd(-0.5, 0.5), z + rnd(-1, 1), rnd(-0.5, 0.5), rnd(2, 5), rnd(-0.5, 0.5), rnd(1.2, 2.4), rnd(0.15, 0.45), col || 0xdff8ff, 0.1, 0.55); }
function stepParts(dt) { for (let i = PARTS.length - 1; i >= 0; i--) { const p = PARTS[i]; p.t -= dt; if (p.t <= 0) { scene.remove(p.m); p.m.material.dispose(); PARTS.splice(i, 1); continue; } p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.vx *= 1 - dt * 1.2; p.vz *= 1 - dt * 1.2; const k = p.t / p.life; p.m.material.opacity = Math.min(p.m.material.opacity, k); p.m.scale.setScalar(p.size * (1 + p.grow * (1 - k) * 3)); } }

// ======================= GAME STATE =======================
// gm: 0 passenger (peaceful, weapons hidden) 1 combat 2 all-in-one
const G = { state: 'menu', mode: '1p', online: false, paused: false, flipP2: false, map: 0, gm: 2, P: [], t: 0, tut: false };
const S = { sub: [0, 3], dv: [0, 1], map: 0, gm: 2, players: 1 };
const armed = () => G.gm > 0;
const paxMode = () => G.gm !== 1;
const locals = () => G.P.filter((p) => p.local);
const isHost = () => !G.online || NET.isHost;
const PCOLS = [0x3fa9f5, 0xff5a5a, 0x4cd964, 0xffc93c];

function newP(slot, sub, dv, local, view) {
  const p = { slot, sub, dv, local, view, x: 0, y: -20, z: 0, yaw: 0, pitch: 0, roll: 0, spd: 0, vx: 0, vy: 0, vz: 0, thr: 0.6,
    hp: 100, o2: 100, bat: 100, out: false, pk: null, walk: false, score: 0, coins: 60, tre: 0, resc: 0, deliv: 0, kills: 0,
    torp: 30, mi: 4, fl: 3, nk: 1, torpT: 0, miT: 0, nkT: 0, harpT: 0, sonarT: 0, sonarCd: 0, dead: 0, grace: 0, hurtT: 0,
    pax: [], fol: [], dest: -1, up: {}, sv: { eng: 0, arm: 0, mis: 0, rapid: 0, paint: 0, bub: 0, crown: 0, gold: 0, juice: 0 },
    in: { x: 0, y: 0 }, btn: {}, msg: '', msgT: 0, msgC: '', camOk: false, camYaw: 0, shop: null, ph: 0, bubT: 0, snaps: [], off: 0, seen: false,
    meshes: null, lock: null, lockT: 0, cheer: 0 };
  p.hp = mxHp(p); return p;
}
const mxHp = (p) => SUBS[p.sub].hp + p.sv.arm * 30;
const mxMi = (p) => 4 + p.sv.mis * 2;
function say(p, m, t, c) { if (!p) return; p.msg = m; p.msgT = t || 2; p.msgC = c || 'info'; }
function pop(p, t) { say(p, t, 1.6, 'ok'); }

// meshes for a player
function makeMeshes(p) {
  const m = { sub: makeSub(p.sub, p.sv.paint ? 0xff5fd0 : null), dv: makeDiver(p.dv, { crown: p.sv.crown, suit: p.sv.gold ? 0xffc93c : null }), ring: null };
  scene.add(m.sub); scene.add(m.dv);
  const tag = label('P' + (p.slot + 1), '#' + PCOLS[p.slot].toString(16), 90, 56, 36); tag.scale.set(3.4, 2.1, 1); scene.add(tag); m.tag = tag;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 40), new THREE.MeshBasicMaterial({ color: 0x59f2ff, transparent: true, opacity: 0.8 })); ring.rotation.x = Math.PI / 2; ring.visible = false; scene.add(ring); m.ring = ring;
  p.meshes = m;
}
function freeMeshes(p) { if (!p.meshes) return; for (const k of ['sub', 'dv', 'tag', 'ring']) scene.remove(p.meshes[k]); p.meshes = null; }
function refit(p) { freeMeshes(p); makeMeshes(p); }

function spawnAt(p, port, slot) {
  const P = W.ports[port % W.ports.length]; const a = slot * 0.9;
  p.x = P.dock.x + Math.sin(a) * 22 + (slot ? 26 : 0); p.z = P.dock.z + 14 + slot * 4; p.y = Math.max(ground(p.x, p.z) + 7, P.fy + 6); p.yaw = 0; p.pitch = 0; p.spd = 0; p.out = false; p.pk = null; p.camOk = false; p.vx = p.vy = p.vz = 0;
}
function startGame(mode, map, gm) {
  audioInit(); G.mode = mode; G.online = mode === 'online'; G.map = map; G.gm = gm; G.paused = false; G.state = 'play'; G.t = 0;
  for (const p of G.P) freeMeshes(p); G.P = [];
  buildWorld(map); clearCombat();
  $('menu').classList.add('hidden'); hideAllOv();
  if (mode === '2p') { for (let i = 0; i < 2; i++) { const p = newP(i, S.sub[i], S.dv[i], true, i); spawnAt(p, 0, i); G.P.push(p); } }
  else if (mode === 'online') { for (const r of NET.ros) { const p = newP(r.slot, r.sub, r.dv, r.id === NET.id, 0); spawnAt(p, 0, r.slot); G.P.push(p); } if (!G.P.some((p) => p.local)) { const p = newP(NET.slot, S.sub[0], S.dv[0], true, 0); spawnAt(p, 0, NET.slot); G.P.push(p); } }
  else { const p = newP(0, S.sub[0], S.dv[0], true, 0); spawnAt(p, 0, 0); G.P.push(p); }
  for (const p of G.P) makeMeshes(p);
  buildEnemies();
  buildPanes();
  for (const p of locals()) say(p, G.gm === 0 ? '🧳 โหมดผู้โดยสาร: ลงจากเรือ เรียกผู้โดยสาร แล้วพาไปส่งที่ท่าปลายทาง!' : G.gm === 1 ? '⚔️ โหมดรบ: จัดการศัตรูด้วยตอร์ปิโดและมิสไซล์!' : '🌍 โหมดผสม: สำรวจ เก็บสมบัติ ส่งผู้โดยสาร และสู้รบ!', 4, 'info');
  history.replaceState && G.online && NET.code && history.replaceState(null, '', location.pathname + '?room=' + NET.code);
}
function goMenu(keepNet) {
  if (TUT.on) tutStop(false, true);
  if (G.online && !keepNet) { netSend({ t: 'bye' }); netClose(); clearRJ(); try { history.replaceState(null, '', location.pathname); } catch (e) {} }
  G.state = 'menu'; G.paused = false; G.online = keepNet ? G.online : false; hideAllOv(); $('shopOv').classList.add('hidden');
  $('menu').classList.remove('hidden'); $('panes').innerHTML = ''; $('divider').classList.add('hidden'); engineHum(0); renderRJ();
  for (const p of G.P) freeMeshes(p); G.P = [];
  menuPreview();
}
function hideAllOv() { for (const id of ['onOv', 'lbOv', 'rjOv', 'pauseOv', 'cele']) $(id).classList.add('hidden'); }
