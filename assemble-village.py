from PIL import Image
from pathlib import Path
root=Path("godot-village")
src=Image.open(root/"cabins-render.png").convert("RGBA")
box=src.getbbox()
src=src.crop(box)
xs=[18,48,78,108,138,168,198,228,258,288,352,382,412,442,472,502,532,562,592,622]
out=Image.new("RGBA",(640,360))
# Rendered orthographic row is uniformly spaced in Blender world coordinates.
# Extract each house using the corresponding world-space midpoint.
world=[(x-320)/10 for x in xs]
scale=src.width/(world[-1]-world[0]+2.2)
for i,x in enumerate(xs):
 center=(world[i]-world[0]+1.1)*scale
 left=max(0,round(center-1.35*scale)); right=min(src.width,round(center+1.35*scale))
 tile=src.crop((left,0,right,src.height))
 tile=tile.resize((27,39),Image.Resampling.LANCZOS)
 out.alpha_composite(tile,(x-13,193))
out.save(root/"cabins.png")
base=Image.open(root/"landscape.webp").convert("RGBA")
base.alpha_composite(out)
base.convert("RGB").save("village-web/loading-scene.webp","WEBP",lossless=True,method=6)
