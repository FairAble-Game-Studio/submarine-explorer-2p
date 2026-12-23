
// ======================= BEGINNER TUTORIAL (🎓 คนเล่นมือใหม่) =======================
const TUT = { on: false, step: 0, t: 0, f: {}, targets: [], chest: null, port: null, cele: false };
const TUT_STEPS = [
  { t: '🕹️ บังคับทิศทางและดำน้ำ / ลอยขึ้น', d: 'ใช้จอยซ้ายเลื่อนขึ้นเพื่อว่ายไปข้างหน้า เลื่อนซ้าย-ขวาเพื่อเลี้ยว แล้วกดปุ่ม ↓ ดำลง และ ↑ ลอยขึ้น', hl: ['joy', 'down', 'up'] },
  { t: '📡 กดโซนาร์สแกนหาสมบัติ', d: 'กดปุ่ม 📡 โซนาร์ คลื่นโซนาร์จะเผยหีบสมบัติ ฐาน และศัตรูบนแผนที่เล็ก', hl: ['sonar'] },
  { t: '💰 เก็บหีบสมบัติใต้น้ำ', d: 'ขับเรือดำน้ำไปที่หีบสมบัติสีทองที่เรืองแสง หรือลงจากเรือแล้วว่ายไปเก็บก็ได้', hl: ['joy'] },
  { t: '🎯 ทดลองยิงตอร์ปิโดและมิสไซล์ใส่เป้าฝึก', d: 'หันหัวเรือไปทางเป้าฝึกสีแดง กด 🎯 ตอร์ปิโด และ 🚀 มิสไซล์โซนาร์ เพื่อทำลายเป้า', hl: ['torp', 'mis'] },
  { t: '🤿 ลงจากเรือ ว่ายน้ำ แล้วขึ้นเรือกลับ', d: 'กด 🤿 ลงจากเรือ แล้วใช้จอยว่ายน้ำไปรอบๆ จากนั้นว่ายกลับมาใกล้เรือ แล้วกด 🔑 ขึ้นเรือดำน้ำ', hl: ['act'] },
  { t: '⚓ เข้าจอดที่ท่าเรือโดมใต้น้ำ', d: 'ขับเรือไปที่แท่นจอดเรืองแสงหน้าโดมท่าเรือ แล้วจอดนิ่งๆ หรือลงจากเรือแล้วเดินเข้าไปในโดม', hl: ['joy'] },
];
function tutStart() {
  S.gm = S.gm === 0 ? 2 : S.gm;
  startGame('1p', S.map, S.gm === 1 ? 1 : 2); G.tut = true; TUT.on = true; TUT.step = 0; TUT.cele = false; TUT.f = {};
  for (const e of EN) scene.remove(e.o); EN = [];
  clearTargets();
  { const p = locals()[0], P = W.ports[0]; p.x = P.dock.x + 30; p.z = P.dock.z + 190; p.y = Math.max(ground(p.x, p.z) + 12, P.fy + 12); p.yaw = 0; p.camReset = true; }
  $('tut').classList.remove('hidden'); tutShow();
}
function clearTargets() { for (const e of TUT.targets) scene.remove(e.o); TUT.targets = []; }
function tutShow() {
  const s = TUT_STEPS[TUT.step]; $('tutN').textContent = 'ขั้นที่ ' + (TUT.step + 1) + '/' + TUT_STEPS.length;
  $('tutDots').innerHTML = TUT_STEPS.map((_, i) => '<i class="' + (i <= TUT.step ? 'on' : '') + '"></i>').join('');
  $('tutT').textContent = s.t; $('tutD').textContent = s.d; TUT.t = 0; TUT.f = { y0: null };
  const p = locals()[0]; if (!p) return;
  if (TUT.step === 2) { // spawn a chest ahead
    if (TUT.chest && !TUT.chest.got) { }
    const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw); let c = W.chests.filter((c) => !c.got).sort((a, b) => dist3(a, p) - dist3(b, p))[0];
    if (!c || dist3(c, p) > 160) { const o = makeChest(false); const x = p.x + fx * 70, z = p.z + fz * 70, y = Math.max(ground(x, z), p.y - 3); o.position.set(x, y, z); W.root.add(o); c = { id: W.chests.length, x, y, z, o, got: 0 }; W.chests.push(c); }
    TUT.chest = c; TUT.f.tre0 = p.tre;
  }
  if (TUT.step === 3) {
    clearTargets(); if (p.out) boardSub(p);
    const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw);
    for (let k = 0; k < 2; k++) { const o = new THREE.Group(); o.add(M(G_SPH, mat(0xe03a2f), 0, 0, 0, 4)); const rg = new THREE.Mesh(G_TOR, glow(0xffffff)); rg.scale.setScalar(4.5); o.add(rg); const rg2 = new THREE.Mesh(G_TOR, glow(0xffffff)); rg2.scale.setScalar(2.2); o.add(rg2); const x = p.x + fx * 150 + (k - 0.5) * 40, z = p.z + fz * 150, y = clamp(p.y, ground(x, z) + 10, -6); o.position.set(x, y, z); scene.add(o); TUT.targets.push({ o, x, y, y0: y, z, hp: k ? 45 : 30, dead: 0, practice: 1, ph: k, ty: 9, id: 100 + k }); }
    TUT.f.torp = 0; TUT.f.mis = 0; TUT.f.killed = 0; p.torp = Math.max(p.torp, 30); p.mi = Math.max(p.mi, 4);
  }
  if (TUT.step === 4) { TUT.f.exit = 0; TUT.f.swam = 0; TUT.f.board = 0; TUT.f.sx = p.x; TUT.f.sz = p.z; }
  if (TUT.step === 5) { TUT.port = nearestPort(p.x, p.z); }
}
function killTarget(e, by) { if (e.dead) return; e.dead = 1; e.o.visible = false; explode(e.x, e.y, e.z, 1.2); TUT.f.killed = (TUT.f.killed || 0) + 1; const p = locals()[0]; if (p) { p.score += 20; say(p, '🎯 โดนเป้าฝึก! +20', 1.5, 'ok'); } }
function tutEvent(p, ev) {
  if (!TUT.on || !p || !p.local) return;
  if (ev === 'torp') TUT.f.torp = (TUT.f.torp || 0) + 1;
  if (ev === 'mis') TUT.f.mis = (TUT.f.mis || 0) + 1;
  if (ev === 'sonar') TUT.f.sonar = 1;
  if (ev === 'exit') TUT.f.exit = 1;
  if (ev === 'board') TUT.f.board = 1;
}
function tutTick(dt) {
  if (!TUT.on || TUT.cele || TUT.step >= TUT_STEPS.length) return; const p = locals()[0]; if (!p) return; TUT.t += dt;
  document.querySelectorAll('.tutHL').forEach((e) => e.classList.remove('tutHL'));
  const s = TUT_STEPS[TUT.step]; for (const h of s.hl) { const el = h === 'joy' ? document.querySelector('#pane0 .joy') : document.querySelector('#pane0 .bt[data-b="' + h + '"]'); if (el && getComputedStyle(el).display !== 'none') el.classList.add('tutHL'); }
  let done = false; const f = TUT.f;
  if (TUT.step === 0) { if (Math.hypot(p.in.x, p.in.y) > 0.3) f.moved = (f.moved || 0) + dt; if (p.btn.down) f.down = (f.down || 0) + dt; if (p.btn.up) f.up = (f.up || 0) + dt; done = f.moved > 1.2 && f.down > 0.5 && f.up > 0.5; }
  if (TUT.step === 1) done = !!f.sonar;
  if (TUT.step === 2) { done = p.tre > (f.tre0 || 0); if (TUT.chest && !TUT.chest.got) guideArrow(p, TUT.chest); }
  if (TUT.step === 3) { done = f.torp > 0 && f.mis > 0 && (f.killed > 0 || TUT.t > 60); const tg = TUT.targets.find((e) => !e.dead); if (tg) guideArrow(p, tg); }
  if (TUT.step === 4) { if (p.out) { f.swim = (f.swim || 0) + Math.hypot(p.vx, p.vz) * dt; if (canBoard(p)) { const el = document.querySelector('#pane0 .bt[data-b="act"]'); if (el) el.classList.add('tutHL'); } } done = f.exit && f.swim > 6 && f.board && !p.out; }
  if (TUT.step === 5) { const P = TUT.port || nearestPort(p.x, p.z); guideArrow(p, P.dock.x != null ? { x: P.dock.x, y: P.fy + 5, z: P.dock.z } : P); done = !!dockedPort(p) || (p.out && !!insideDome(p.x, p.z)); }
  if (done) tutNext(false);
}
let GUIDE = null;
function guideArrow(p, t) { if (!GUIDE) { GUIDE = new THREE.Mesh(new THREE.ConeGeometry(1.6, 4, 4), new THREE.MeshBasicMaterial({ color: 0xffe14d })); scene.add(GUIDE); } GUIDE.visible = TUT.on; const a = Math.atan2(t.x - p.x, -(t.z - p.z)); GUIDE.position.set(p.x + Math.sin(a) * 16, p.y + 7 + Math.sin(G.t * 4) * 0.6, p.z - Math.cos(a) * 16); GUIDE.rotation.set(Math.PI / 2, 0, 0); GUIDE.rotateY(0); GUIDE.rotation.z = 0; GUIDE.lookAt(t.x, (t.y || 0) + 2, t.z); GUIDE.rotateX(Math.PI / 2); }
function tutNext(skip) {
  if (!TUT.on) return; sfx.win(); burst(locals()[0].x, locals()[0].y + 3, locals()[0].z, [0xffe14d, 0x7dffb0], 14, 6, 1);
  TUT.step++; if (TUT.step >= TUT_STEPS.length) { tutFinish(); return; } tutShow();
}
function tutFinish() { TUT.cele = true; $('tut').classList.add('hidden'); $('cele').classList.remove('hidden'); sfx.win(); document.querySelectorAll('.tutHL').forEach((e) => e.classList.remove('tutHL')); if (GUIDE) GUIDE.visible = false; for (let k = 0; k < 5; k++) setTimeout(() => { const p = locals()[0]; if (p) burst(p.x + rnd(-10, 10), p.y + rnd(0, 10), p.z + rnd(-10, 10), [0xffe14d, 0xff6bd6, 0x7dffb0, 0x59f2ff], 20, 10, 1.5); }, k * 300); }
function tutStop(play, silent) { TUT.on = false; G.tut = false; $('tut').classList.add('hidden'); $('cele').classList.add('hidden'); clearTargets(); if (GUIDE) GUIDE.visible = false; document.querySelectorAll('.tutHL').forEach((e) => e.classList.remove('tutHL')); if (silent) return; if (play) { startGame('1p', S.map, S.gm); } else goMenu(); }
