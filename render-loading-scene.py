"""Build the loading-scene preview from the same pixel coordinates as Godot."""
from pathlib import Path
from PIL import Image, ImageDraw
root=Path(__file__).resolve().parent
im=Image.open(root/"godot-village/landscape.webp").convert("RGB")
d=ImageDraw.Draw(im)
def rect(x,y,w,h,c):
    d.rectangle((x,y,x+w-1,y+h-1),fill=c)
homes=[18,48,78,108,138,168,198,228,258,288,352,382,412,442,472,502,532,562,592,622]
for x in homes:
    rect(x-13,202,26,12,"#956344")
    for row in range(5): rect(x-13,203+row*2,26,1,"#b27c52")
    for row in range(9): rect(x-2-row,193+row,5+row*2,1,"#d7b895" if row%2 else "#ead4b6")
    rect(x+7,193,3,6,"#76533e")
    rect(x-3,208,6,6,"#573d31")
    for dx in [-11,6]:
        rect(x+dx,205,5,5,"#5d4031")
        rect(x+dx+1,206,3,3,"#ffd279")
for x in homes:
    rect(x-2,210,4,3,"#dba875")
    rect(x-3,209,5,2,"#a44839")
    rect(x-2,213,4,4,"#668052")
    rect(x-2,217,1,2,"#503a34")
    rect(x+1,217,1,2,"#503a34")
im.save(root/"village-web/loading-scene.webp","WEBP",lossless=True,method=6)
