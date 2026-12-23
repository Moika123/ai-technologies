from PIL import Image, ImageDraw
from pathlib import Path
import random
root=Path("godot-village")
im=Image.new("RGBA",(640,360))
d=ImageDraw.Draw(im)
def rect(box,c): d.rectangle(box,fill=c)
for n,x in enumerate([18,48,78,108,138,168,198,228,258,288,352,382,412,442,472,502,532,562,592,622]):
 y=213
 # Pixel shaded timber, snowy roof, chimney and illuminated windows.
 rect((x-13,y-1,x+13,y+1),(48,34,38,160))
 rect((x-12,y-13,x+12,y-2),(113,63,40,255))
 rect((x+5,y-13,x+12,y-2),(79,43,32,255))
 for k in range(5):
  rect((x-11,y-12+k*2,x+4,y-12+k*2),(167-k*5,97-k*3,58,255))
  rect((x+5,y-12+k*2,x+11,y-12+k*2),(105,58,39,255))
 rect((x+6,y-22,x+9,y-15),(94,63,57,255))
 rect((x+5,y-23,x+10,y-22),(181,160,143,255))
 for k in range(10):
  rect((x-2-k,y-23+k,x+2+k,y-23+k),(107,70,57,255))
  rect((x-2-k,y-24+k,x+1+k,y-24+k),(239-k*3,214-k*3,180-k*2,255))
 rect((x-3,y-8,x+1,y-2),(64,39,30,255))
 rect((x,y-5,x,y-5),(245,180,85,255))
 for wx in [x-10,x+4]:
  rect((wx,y-10,wx+5,y-5),(66,42,32,255))
  rect((wx+1,y-9,wx+4,y-6),(255,186,83,255))
  rect((wx+1,y-9,wx+2,y-8),(255,231,155,255))
  rect((wx+3,y-9,wx+3,y-6),(142,79,38,255))
 # Soft light is quantized to the same pixel grid.
 for yy in range(y-6,y+6):
  for xx in range(x-15,x+16):
   if yy>=y and abs(xx-x)<13:
    d.point((xx,yy),fill=(255,173,71,max(0,65-abs(xx-x)*3)))
im.save(root/"cabins.png")
base=Image.open(root/"landscape-original.webp").convert("RGB")
# Move ground and settlement down into the lower soil area.
out=base.copy()
out.paste(base.crop((0,0,640,190)).resize((640,214),Image.Resampling.NEAREST),(0,0))
out.paste(base.crop((0,190,640,220)).resize((640,30),Image.Resampling.NEAREST),(0,214))
out.paste(base.crop((0,220,640,360)).resize((640,116),Image.Resampling.NEAREST),(0,244))
out.save(root/"landscape.webp","WEBP",lossless=True,method=6)
