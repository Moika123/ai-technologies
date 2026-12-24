"""Extend the Cycles foreground below the terrace in the final PNG."""
from PIL import Image, ImageFilter
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parent
im=Image.open(root/'village-master.png').convert('RGB')
w,h=im.size
rng=np.random.default_rng(418)
def noise(scale):
 a=rng.integers(0,256,(max(2,h//scale),max(2,w//scale)),dtype=np.uint8)
 return np.asarray(Image.fromarray(a).resize((w,h),Image.Resampling.BICUBIC),dtype=float)/255-.5
y,x=np.mgrid[0:h,0:w]
n=30*noise(80)+15*noise(24)+8*noise(7)+5*noise(2)+rng.normal(0,1.5,(h,w))
# Foreground has cool slate shadows and soft warm reflected light.
t=np.clip((y-445)/(h-445),0,1)
base=np.stack([152-35*t+n,139-31*t+n,130-21*t+n],axis=2)
base=np.uint8(np.clip(base,0,255))
src=np.asarray(im,dtype=float)
# Blend at the snowy walkway before the render's horizon edge.
alpha=np.clip((y-447)/22,0,1)[...,None]
out=np.uint8(np.clip(src*(1-alpha)+base*alpha,0,255))
Image.fromarray(out).save(root/'village-master.png')
