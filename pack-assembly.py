"""Pack the Cycles assembly keyframes at 720p for the web."""
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parent
folder=Path.home()/'AppData'/'Local'/'Temp'/'ai-assembly-frames'
frames=[1,4,7,10,13,16,19,22,25,27,30,32,36,40,43]
# Separate images allow the browser to release each decoded frame.
out=root/'assets/intros/assembly';out.mkdir(parents=True,exist_ok=True)
for f in frames:
 im=Image.open(folder/f'{f:03}.png').convert('RGBA')
 if im.size!=(1280,720): raise ValueError(im.size)
 im.save(out/f'{f:03}.webp',quality=92,method=6)
print('Packed',len(frames),'720p frames')
