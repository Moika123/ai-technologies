"""Pack the full 1080p Cycles sequence for the homepage."""
from pathlib import Path
import os
from PIL import Image
root=Path(__file__).resolve().parent
folder=Path(os.environ['TEMP'])/'intro-1080-frames'
out=root/'assets/intros/assembly'
out.mkdir(parents=True,exist_ok=True)
for f in range(1,44):
 with Image.open(folder/f'{f:03}.png') as src:
  if src.size!=(1920,1080): raise ValueError((f,src.size))
  src.convert('RGBA').save(out/f'{f:03}.webp',quality=94,method=2)
print('Packed 43 frames at 1080p')

