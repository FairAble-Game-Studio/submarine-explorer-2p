
p='head.html'; s=open(p).read()
import re
start=s.index('.btns{'); end=s.index('.top{')
new='''.btns{position:absolute;right:6px;bottom:8px;width:236px;height:262px;pointer-events:none}
.bt{position:absolute;pointer-events:auto;border-radius:50%;width:60px;height:60px;background:rgba(12,52,86,.62);border:2px solid rgba(255,255,255,.45);font-weight:800;font-size:10.5px;line-height:1.05;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 3px 10px #0006;padding:2px}
.bt b{font-size:19px;line-height:1}
.bt:active,.bt.pr{filter:brightness(1.5);transform:scale(.94)}
.bt[data-b=up]{right:64px;top:0;background:rgba(20,130,170,.7)}
.bt[data-b=nk]{right:0;top:0;width:56px;height:56px;background:rgba(120,40,40,.78);border-color:#ffe14d}
.bt[data-b=sonar]{right:150px;top:66px;background:rgba(40,160,120,.7)}
.bt[data-b=torp]{right:70px;top:66px;background:rgba(220,70,50,.8);width:68px;height:68px}
.bt[data-b=act]{right:0;top:66px;background:rgba(240,170,30,.82);width:66px;height:66px}
.bt[data-b=harp]{right:70px;top:66px;background:rgba(220,70,50,.8);width:68px;height:68px}
.bt[data-b=mis]{right:150px;top:140px;background:rgba(170,60,190,.75)}
.bt[data-b=down]{right:64px;top:140px;background:rgba(20,90,160,.7)}
.bt[data-b=flare]{right:0;top:140px;background:rgba(230,140,40,.75)}
.pane.combat .bt[data-b=act]{right:150px;top:206px;width:58px;height:58px;font-size:9.5px}
.pane.diver .bt[data-b=act]{right:0;top:66px}
'''
s=s[:start]+new+s[end:]
s=s.replace('.pane.small .btns{transform:scale(.82);transform-origin:100% 100%}','.pane.small .btns{transform:scale(.72);transform-origin:100% 100%}')
open(p,'w').write(s)
p='07_input_hud.js'; s=open(p).read()
s=s.replace("    drawMinimap(pn, p);","    el.classList.toggle('combat', war && !p.out); el.classList.toggle('diver', p.out);\n    drawMinimap(pn, p);")
open(p,'w').write(s)
