"""Draw crisp, editable pixel-grid village decorations. PNGs open in Pixelorama."""
from PIL import Image, ImageDraw
import random, math
from pathlib import Path
ROOT=Path(__file__).resolve().parent/'godot-village'
rng=random.Random(8241)
tree=Image.new('RGBA',(640,360))
d=ImageDraw.Draw(tree)
def rect(x,y,w,h,c):
    if w>0 and h>0:d.rectangle((x,y,x+w-1,y+h-1),fill=c)
def poly(points,c):d.polygon(points,fill=c)
# Pixel-shaped stone foundation and trunk, all touching the ground at y=220.
rect(299,218,42,2,'#534438')
rect(301,216,38,3,'#8d7760')
for x in range(302,338,5):
    rect(x,216,4,1,'#c2a480')
rect(316,199,8,17,'#67402a')
rect(317,200,3,15,'#a56b3f')
rect(322,201,2,14,'#422b25')
# Layered boughs with stepped edges and directional highlights.
for tier in range(7):
    bottom=210-tier*9
    half=27-tier*3
    tip=bottom-19
    points=[(320,tip)]
    for dy in range(3,20,2):
        xx=max(1,round(half*dy/19))
        points.extend([(320-xx,tip+dy),(320-xx,tip+dy+1)])
    points.extend([(320-half+3,bottom+1),(320,bottom-1),(320+half,bottom)])
    for dy in range(17,1,-2):
        xx=max(1,round(half*dy/19))
        points.extend([(320+xx,tip+dy),(320+xx,tip+dy-1)])
    poly(points,'#193d32')
    for yy in range(tip+3,bottom):
        span=int(half*(yy-tip)/19)
        for xx in range(320-span,321+span):
            if rng.random()<.58:
                palette=['#24513c','#326746','#427e50','#57935b'] if xx<320 else ['#204a39','#285b42','#346b49']
                rect(xx,yy,1,1,rng.choice(palette))
    # Snow rests in short clumps along the left-facing edges.
    for k in range(3):
        x=320-half+3+k*max(2,half//3)
        y=bottom-3-k*2
        rect(x,y,max(2,half//5),1,'#b4c6a6')
        rect(x+1,y-1,max(1,half//7),1,'#e1d8b4')
# Garland follows stepped curves and decorations have distinct highlights.
for tier in range(6):
    yy=207-tier*9
    half=23-tier*3
    for dx in range(-half,half+1):
        y=yy+round(2*(1-(dx/half)**2))
        rect(320+dx,y,1,1,'#b48845')
    for dx in range(-half+2,half,6):
        y=yy+round(2*(1-(dx/half)**2))
        color=rng.choice(['#ed6844','#efae44','#ce4840','#e9d38a'])
        rect(319+dx,y,3,3,'#6f3d2a')
        rect(319+dx,y,2,2,color)
        rect(319+dx,y,1,1,'#ffe4a0')
# Star with crisp pixel silhouette, warm central facet.
star=[(320,139),(322,145),(328,145),(324,149),(326,155),(320,152),(314,155),(316,149),(312,145),(318,145)]
poly(star,'#ad6834')
poly([(320,140),(321,146),(326,146),(323,149),(324,153),(320,150),(316,153),(318,149),(314,146),(319,146)],'#f6c65c')
rect(319,146,2,3,'#fff0ad')
tree.save(ROOT/'tree.png',optimize=True)
# Separate optional transparent foreground ornaments; no full-screen opaque layer.
fg=Image.new('RGBA',(640,360)); d=ImageDraw.Draw(fg)
for x in [32,77,120,161,207,250,378,418,465,508,551,601]:
    y=229+rng.randrange(0,5)
    rect(x-4,y,9,1,'#4d493c')
    rect(x-3,y-2,7,2,'#65563c')
    rect(x-2,y-3,5,2,'#9c7044')
    # Lantern posts, caps and glints.
    rect(x,y-12,1,10,'#6e5040')
    rect(x-2,y-15,5,1,'#6f4434')
    rect(x-2,y-14,5,1,'#af8247')
    rect(x-1,y-13,3,3,'#ffd278')
    rect(x,y-13,1,2,'#fff0b0')
for x in range(8,633,17):
    if abs(x-320)<27: continue
    y=235+rng.randrange(0,6)
    rect(x,y,3,1,'#c1b391')
    rect(x+1,y-1,2,1,'#e3d6b0')
fg.save(ROOT/'village-ornaments.png',optimize=True)
