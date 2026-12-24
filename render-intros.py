"""Create prerendered, lightweight animated intros from the Cycles brand render."""
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
import math, random
root=Path(__file__).resolve().parent
out=root/'assets'/'intros';out.mkdir(parents=True,exist_ok=True)
logo=Image.open(root/'logo-master.png').convert('RGBA')
logo=logo.crop(logo.getbbox())
logo.save(out/'brand-master.webp',lossless=True,method=6)
W,H=960,540
rng=random.Random(92)
particles=[(rng.uniform(0,math.tau),rng.uniform(.28,.72),rng.uniform(.3,1),rng.uniform(1,3)) for _ in range(54)]
for mode in ('home','assistant'):
 frames=[]
 for i in range(36):
  t=i/36; ease=(1-math.cos(math.pi*min(1,t*2)))/2
  tint=(72,89,43) if mode=='home' else (82,66,97)
  small=Image.new('RGB',(160,90),(15,17,21))
  pix=small.load()
  for y in range(90):
   for x in range(160):
    d=((x-80)/90)**2+((y-45)/62)**2
    v=max(0,1-d)*(.48+.18*math.sin(t*math.tau))
    pix[x,y]=tuple(int((15,17,21)[k]+tint[k]*v) for k in range(3))
  base=small.resize((W,H),Image.Resampling.BICUBIC)
  d=ImageDraw.Draw(base,'RGBA')
  cx,cy=W//2,H//2
  for j in range(3):
   r=85+j*24+int(9*math.sin(t*math.tau+j))
   d.arc((cx-r,cy-r,cx+r,cy+r),int(t*180+j*90),int(t*180+j*90+100),fill=(189,211,132,75) if mode=='home' else (181,151,206,85),width=2)
  for a,r,v,s in particles:
   angle=a+t*v*(1 if mode=='home' else -1)
   x=cx+math.cos(angle)*r*W*.52;y=cy+math.sin(angle)*r*H*.8
   d.ellipse((x,y,x+s,y+s),fill=(231,211,163,int(75+90*math.sin(t*math.pi)**2)))
  size=int(130+22*ease+5*math.sin(t*math.tau))
  mark=logo.resize((size,size),Image.Resampling.LANCZOS)
  base.paste(mark,(cx-size//2,cy-size//2),mark)
  frames.append(base)
 frames[0].save(out/(mode+'.webp'),save_all=True,append_images=frames[1:],duration=83,loop=0,quality=83,method=4)
 print(mode,(out/(mode+'.webp')).stat().st_size)
