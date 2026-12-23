
p='head.html'; s=open(p).read()
a='''  <div class="seg" id="gm"><button data-g="0" class="on">🧭 โหมดสำรวจ</button><button data-g="1">⚔️ โหมดรบ</button></div>'''
assert a in s
s=s.replace(a,'''  <div class="seg" id="gm"><button data-g="0">🧳 โหมดผู้โดยสาร</button><button data-g="1">⚔️ โหมดรบ</button><button data-g="2" class="on">🌍 โหมดผสม</button></div>''')
s=s.replace('<div class="gh">🤿 นักดำน้ำ · Diver</div>','<div class="gh" id="divH">🤿 กัปตัน / นักดำน้ำ · Captain &amp; Diver</div>')
s=s.replace('</style>',"""#gm button.on[data-g="0"]{background:#178a6a}#gm button.on[data-g="2"]{background:#7a4fd1}
#shopOv{position:fixed;inset:0;z-index:45;background:rgba(2,12,24,.6);display:flex;align-items:center;justify-content:center;padding:12px}
#shopOv .box{background:#0a2a46;border-radius:18px;padding:14px;width:min(94%,400px)}
#shopOv h2{margin:0 0 4px;text-align:center;font-size:20px}
.sit{display:flex;align-items:center;gap:8px;background:#0f3a5c;border-radius:11px;padding:7px 9px;margin-top:6px}
.sit .tx{flex:1;font-weight:800;font-size:13px}.sit .tx small{display:block;font-weight:700;opacity:.8;font-size:11px}
.sit button{background:#22a35a;border-radius:9px;padding:7px 10px;font-weight:900;font-size:12px}
</style>""",1)
s=s.replace('<div id="pauseOv"','<div id="shopOv" class="hidden"><div class="box"><h2 id="shopT"></h2><div class="note" id="shopCoin"></div><div id="shopList"></div><button class="big grey" id="shopX" style="width:100%;margin-top:10px">✖ ปิดร้าน</button></div></div>\n<div id="pauseOv"',1)
open(p,'w').write(s)
