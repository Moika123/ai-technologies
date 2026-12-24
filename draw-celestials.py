from PIL import Image,ImageDraw
from pathlib import Path
import math,random
root=Path(__file__).resolve().parent/'godot-village'
for kind in ('sun','moon'):
 im=Image.new('RGBA',(64,64)); d=ImageDraw.Draw(im)
 rng=random.Random(73)
 cx=cy=32
 for y in range(64):
  for x in range(64):
   r=math.hypot(x-cx,y-cy)
   if r>21 and r<30:
    a=int(65*(1-(r-21)/9)**2)
    d.point((x,y),fill=(255,175,75,a) if kind=='sun' else (222,195,150,a))
   if r<=21:
    if kind=='sun':
     c=(255,211,112) if r<16 else (241,157,66)
     if y<27 and x<35:c=(255,231,151)
    else:
     c=(222,211,183) if r<18 else (175,161,145)
     if x+y>81:c=(190,177,157)
    d.point((x,y),fill=(*c,255))
 if kind=='moon':
  for x,y,r in [(22,23,4),(38,22,3),(31,35,5),(43,39,3),(19,36,2)]:
   d.ellipse((x-r,y-r,x+r,y+r),fill=(171,156,141,255))
   d.line((x-r,y-r+1,x+r-1,y-r+1),fill=(238,222,190,255))
 else:
  for i in range(12):
   a=i*math.tau/12
   x=round(cx+26*math.cos(a));y=round(cy+26*math.sin(a))
   d.rectangle((x,y,x+1,y+1),fill=(255,205,102,170))
 im.save(root/(kind+'-pixel.png'))

