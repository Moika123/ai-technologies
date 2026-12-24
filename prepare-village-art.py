"""Build the web landscape and loading preview from the Cycles master."""
from pathlib import Path
from PIL import Image, ImageEnhance
root=Path(__file__).resolve().parent
target=root/'godot-village'
im=Image.open(root/'village-master.png').convert('RGB').resize((640,360),Image.Resampling.LANCZOS)
im=ImageEnhance.Color(im).enhance(1.12)
# The master contains a fixed moon. Replace only its sky region so the
# independently animated celestial sprite can follow the local clock.
px=im.load()
for y in range(28,84):
 for x in range(548,605):
  t=(x-547)/58
  a,b=px[547,y],px[605,y]
  px[x,y]=tuple(round(a[k]*(1-t)+b[k]*t) for k in range(3))
im=im.quantize(colors=160,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
im.save(target/'landscape.webp','WEBP',lossless=True,method=6)
preview=im.convert('RGBA')
preview.alpha_composite(Image.open(target/'tree.png').convert('RGBA'))
preview.alpha_composite(Image.open(target/'moon-pixel.png').convert('RGBA'),(544,23))
(root/'village-web').mkdir(exist_ok=True)
preview.convert('RGB').save(root/'village-web'/'loading-scene.webp','WEBP',lossless=True,method=6)
print('Fondo y vista de carga preparados:',im.size)
