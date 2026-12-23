# 🤿 Submarine Explorer & Combat 3D (2P) — เกมซับมารีน 3D

เกมเรือดำน้ำ 3 มิติในเบราว์เซอร์: ดำน้ำสำรวจใต้ทะเล เก็บสมบัติ ลงจากเรือเป็นนักดำน้ำ เดินในท่าเรือโดมใต้น้ำ รับส่งผู้โดยสาร และทำสงครามใต้น้ำ เล่นคนเดียว, 2 คนจอเดียว หรือออนไลน์ 2–4 คน
A 3D browser submarine game: dive and explore the oceans, collect treasure, exit the sub as a scuba diver, walk inside underwater port domes, ferry passengers, and fight naval battles. Solo, 2 players on one screen, or 2–4 players online.

**▶️ เล่นเลย / Play:** https://fairable-game-studio.github.io/submarine-explorer-2p/

## 🎮 โหมด / Modes
| โหมด | Mode | |
|---|---|---|
| 🧳 ผู้โดยสาร | Passenger | ทะเลสงบ ไม่มีศัตรู รับส่งผู้โดยสาร เข้าร้าน ซ่อนอาวุธ / peaceful, passengers & shops, weapons hidden |
| ⚔️ รบ | Combat | ตอร์ปิโด มิสไซล์โซนาร์ แฟลร์ ☢️ นิวเคลียร์ สู้เรือดำน้ำ เรือรบ ทุ่นระเบิด ป้อม / torpedoes, sonar missiles, flares, nuke |
| 🌍 ผสม | All-in-One | ทุกอย่างรวมกัน / everything |
| 🎓 คนเล่นมือใหม่ | Beginner tutorial | สอนเล่นทีละขั้น 6 ขั้น / 6 guided steps |

## 🗺️ แผนที่ / Maps
🌍 ทัวร์มหาสมุทรโลก World Ocean Tour (BKK, SIN, DXB, CAI, SYD, HND, JFK, RIO, LHR) · 🐠 แนวปะการังและซากเรือ Coral Reef & Shipwreck · 🌋 ร่องสมุทรลึก Deep Abyss & Volcanoes · 🧊 มหาสมุทรอาร์กติก Arctic Icebergs · ⚓ ฐานทัพเรือใต้น้ำ Secret Naval Base

## 🚤 เรือดำน้ำ / Submarines
เรือดำน้ำสำรวจสีเหลือง · เรือวิจัยน้ำลึก · เรือกู้ภัยจิ๋ว · เรือดำน้ำจู่โจม · เรือดำน้ำนิวเคลียร์ · เรือดำน้ำฉลาม
Yellow Explorer · Deep-Sea Research · Fast Rescue Mini-Sub · Military Attack · Stealth Nuclear · Shark Sub

## 🕹️ วิธีเล่น / Controls
| ปุ่มบนจอ / Touch | คีย์บอร์ด / Keyboard | |
|---|---|---|
| จอยซ้าย / left stick | W A S D / ลูกศร · P2: I J K L | แล่น/ว่ายไปข้างหน้า เลี้ยว / move & steer |
| ↑ ลอยขึ้น / ว่ายขึ้น | R หรือ Shift | rise / swim up |
| ↓ ดำลง | C หรือ Ctrl | dive |
| 📡 โซนาร์ | Q | สแกนหาสมบัติ ฐาน ศัตรู / sonar scan |
| 🤿 ลงจากเรือ · 🔑 ขึ้นเรือดำน้ำ · 👋 เรียกผู้โดยสาร · 🛒 ร้าน | E หรือ Space | ลง/ขึ้นเรือ เรียกผู้โดยสาร เข้าร้าน / exit, board, call passengers, shops |
| 🎯 ตอร์ปิโด · 🚀 มิสไซล์ · 🫧 แฟลร์ · ☢️ นิวเคลียร์ · 🔱 ฉมวก | F G H N | อาวุธ (โหมดรบ/ผสม) / weapons |
| 🔄 หมุนจอ P2 | | นั่งตรงข้ามกัน / tabletop play |

## 📴 เล่นออฟไลน์ / Offline
เปิดลิงก์ครั้งแรกขณะมีเน็ต แล้วเพิ่มลงหน้าจอโฮม หรือดาวน์โหลด index.html ไฟล์เดียวแล้วเปิดได้เลย (file://) · โหมดออนไลน์ต้องใช้อินเทอร์เน็ต
Open the link once online and add to home screen, or open the single index.html directly. Online rooms need internet.

## 🌐 ออนไลน์ / Online
สร้างห้องแล้วส่งรหัส 4 ตัวหรือลิงก์ ?room=CODE ให้เพื่อน ถ้าหลุดหรือปิดหน้า เปิดใหม่ภายใน 2 ชั่วโมงจะกลับห้องเดิมเอง (Auto-Rejoin)
Create a room and share the code or ?room=CODE link. Reopening within 2 hours rejoins automatically.

## 🛠️ Build
src/ holds the modules; run `python3 src/build.py` to write index.html. Three.js r160 (MIT) is bundled. Tests: `python3 test/full.py [url]`, `python3 test/online.py [url]`.
