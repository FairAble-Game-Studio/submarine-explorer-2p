
// ======================= UTIL + DATA =======================
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const wrapA = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000;
const ci = (v, n) => clamp(v | 0, 0, n - 1);
const rnd = (a, b) => a + Math.random() * (b - a);
const dist3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const dist2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function mulberry(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const MODES = [
  { n: 'โหมดผู้โดยสาร', e: 'Passenger', em: '🧳', d: 'ทะเลสงบ ไม่มีศัตรู รับ–ส่งผู้โดยสาร เดินท่าเรือโดม เข้าร้าน (ซ่อนอาวุธ)' },
  { n: 'โหมดรบ', e: 'Combat', em: '⚔️', d: 'ตอร์ปิโด มิสไซล์โซนาร์ แฟลร์ลวง นิวเคลียร์ สู้เรือดำน้ำ เรือรบ ทุ่นระเบิด ป้อมใต้น้ำ' },
  { n: 'โหมดผสม', e: 'All-in-One', em: '🌍', d: 'ส่งผู้โดยสาร + เก็บสมบัติ + เข้าร้าน + สู้รบ ครบทุกอย่าง' },
];
const SUBS = [
  { n: 'เรือดำน้ำสำรวจสีเหลือง', e: 'Yellow Explorer', c: 0xffcc22, a: 0x2b2b2b, v: 24, hp: 110, cap: 6, k: 'classic' },
  { n: 'เรือวิจัยน้ำลึก', e: 'Deep-Sea Research', c: 0xf2f5f8, a: 0xff7a1a, v: 20, hp: 140, cap: 8, k: 'research' },
  { n: 'เรือกู้ภัยจิ๋ว', e: 'Fast Rescue Mini-Sub', c: 0xff6a1f, a: 0xffffff, v: 32, hp: 85, cap: 3, k: 'mini' },
  { n: 'เรือดำน้ำจู่โจม', e: 'Military Attack Sub', c: 0x3b4650, a: 0x1b2228, v: 28, hp: 150, cap: 4, k: 'attack' },
  { n: 'เรือดำน้ำนิวเคลียร์', e: 'Stealth Nuclear Sub', c: 0x1d2530, a: 0x394756, v: 26, hp: 180, cap: 5, k: 'nuke' },
  { n: 'เรือดำน้ำฉลาม', e: 'Shark Sub', c: 0x5f7f99, a: 0xe8eef2, v: 30, hp: 120, cap: 4, k: 'shark' },
];
const DIVERS = [
  { n: 'กัปตันนักดำน้ำ', e: 'Captain Diver', em: '🧑‍✈️', suit: 0x1f5fbf, helm: 0xf2c21a, skin: 0xf2c199 },
  { n: 'นักวิทย์ใต้ทะเล', e: 'Marine Scientist', em: '🧑‍🔬', suit: 0xf28c1e, helm: 0xf4f4f4, skin: 0xe8b088 },
  { n: 'นักประดาน้ำกู้ภัย', e: 'Rescue Diver', em: '🦸', suit: 0xd8322a, helm: 0xffe14d, skin: 0xc98a5b },
  { n: 'นักดำน้ำทหารเรือ', e: 'Navy Frogman', em: '🥷', suit: 0x243024, helm: 0x3a4a3a, skin: 0xf2c199 },
];
const SHOPS = {
  cafe: { n: '🍔 ร้านอาหาร / คาเฟ่', it: [['meal', '🍔 อาหารชุดใต้ทะเล', 'เติม ❤️ เต็ม', 10], ['juice', '🥤 น้ำสาหร่าย', 'ว่ายเร็วขึ้น 90 วิ', 15], ['o2', '🫧 ถังออกซิเจน', 'เติมออกซิเจนเต็ม', 8]] },
  arms: { n: '🔫 ร้านอาวุธ Armory', w: 1, it: [['full', '☢️ เติมอาวุธเต็ม', 'ตอร์ปิโด มิสไซล์ แฟลร์ นิวเคลียร์', 20], ['torp', '🎯 ตอร์ปิโดเพิ่ม', 'ตอร์ปิโด +10', 25], ['rapid', '🔥 ยิงรัว', 'ยิงตอร์ปิโดเร็วขึ้น', 50], ['nuke', '☢️ นิวเคลียร์ +1', 'เพิ่มตอร์ปิโดนิวเคลียร์', 60]] },
  dry: { n: '🔧 อู่แห้ง Drydock', it: [['fix', '🔧 ซ่อม + ชาร์จแบต', 'เต็ม 100%', 10], ['eng', '⚡ เครื่องยนต์', 'ว่ายเร็วขึ้น', 50], ['arm', '🛡️ เกราะตัวเรือ', '❤️ เพิ่ม 30', 50], ['mis', '🚀 ช่องมิสไซล์', 'มิสไซล์ +2', 50]] },
  duty: { n: '🛍️ ร้านดิวตี้ฟรี Duty-Free', it: [['paint', '🎨 สีเรือพิเศษ', 'เปลี่ยนสีเรือ', 40], ['bub', '🌈 ฟองอากาศสีรุ้ง', 'มีฟองสีสวยๆ', 40], ['crown', '👑 มงกุฎทอง', 'ใส่บนหัวกัปตัน', 50], ['gold', '✨ ชุดนักดำน้ำทอง', 'ชุดสีทองวิบวับ', 60]] },
};
const MAPS = [
  { n: 'ทัวร์มหาสมุทรโลก', e: 'World Ocean Tour', em: '🌍', d: 'ท่าเรือโดม 8 เมืองทั่วโลก', kind: 'world', bound: 1500, floor: -70,
    water: 0x1f86b8, deep: 0x06243c, sand: 0xd8c48a, fogNear: 0x1d7fb0,
    ports: [['BKK', 'กรุงเทพฯ อ่าวไทย', '🇹🇭', -900, 520], ['SIN', 'สิงคโปร์', '🇸🇬', -520, 980], ['DXB', 'ดูไบ', '🇦🇪', -1250, -380], ['CAI', 'ไคโร ทะเลแดง', '🇪🇬', -760, -1000],
      ['SYD', 'ซิดนีย์', '🇦🇺', 900, 1000], ['HND', 'โตเกียว อ่าวโตเกียว', '🇯🇵', 1180, 120], ['JFK', 'นิวยอร์ก', '🇺🇸', 520, -980], ['RIO', 'รีโอเดจาเนโร', '🇧🇷', -80, -120], ['LHR', 'ลอนดอน', '🇬🇧', 180, 900]] },
  { n: 'แนวปะการังและซากเรือ', e: 'Coral Reef & Shipwreck', em: '🐠', d: 'ปะการังสีสด เรือโจรสลัดจม สมบัติ', kind: 'reef', bound: 900, floor: -60, water: 0x22a6c8, deep: 0x07304a, sand: 0xefe0a8,
    ports: [['REEF', 'สถานีวิจัยปะการัง', '🔬', -420, 200], ['DOCK', 'ท่าเรือเกาะสวรรค์', '🏝️', 420, -260]] },
  { n: 'ร่องสมุทรลึก', e: 'Deep Abyss & Volcanoes', em: '🌋', d: 'ปล่องน้ำร้อน แมงกะพรุนเรืองแสง ซากโบราณ', kind: 'abyss', bound: 900, floor: -130, water: 0x123a62, deep: 0x020a18, sand: 0x3a3a48,
    ports: [['DEEP', 'ฐานวิจัยร่องลึก', '🛰️', 0, -520]] },
  { n: 'มหาสมุทรอาร์กติก', e: 'Arctic Icebergs', em: '🧊', d: 'ภูเขาน้ำแข็ง ถ้ำน้ำแข็ง สถานีขั้วโลก', kind: 'arctic', bound: 900, floor: -70, water: 0x4a9cc4, deep: 0x0a2a44, sand: 0xb9c9cf,
    ports: [['POLAR', 'สถานีวิจัยขั้วโลก', '🐧', 380, 300]] },
  { n: 'ฐานทัพเรือใต้น้ำ', e: 'Secret Naval Base', em: '⚓', d: 'อุโมงค์ใต้น้ำ ท่าเรือเหล็ก ทุ่นระเบิด ป้อม', kind: 'naval', bound: 900, floor: -75, water: 0x1b5f80, deep: 0x041a2a, sand: 0x6d7060,
    ports: [['BASE', 'ฐานทัพเรือลับ', '⚓', -450, 0]] },
];
