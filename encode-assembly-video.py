"""Encode the rendered intro as a 60 fps browser video.
Requires imageio-ffmpeg (or set FFMPEG to an ffmpeg executable).
Input: INTRO_FRAMES directory containing 001.png through 043.png.
"""
import os, subprocess
from pathlib import Path
import imageio_ffmpeg
root=Path(__file__).resolve().parent
folder=Path(os.environ.get('INTRO_FRAMES', str(Path.home()/'AppData/Local/Temp/intro-1080-frames')))
ffmpeg=os.environ.get('FFMPEG') or imageio_ffmpeg.get_ffmpeg_exe()
out=root/'assets/intros/assembly-intro-60.mp4'
out.parent.mkdir(parents=True,exist_ok=True)
subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-y',
 '-framerate','10','-i',str(folder/'%03d.png'),
 '-f','lavfi','-i','color=c=0x16191b:s=1920x1080:r=10',
 '-filter_complex_threads','2','-filter_complex',
 '[0:v]format=rgba[fg];[1:v][fg]overlay=format=auto:shortest=1,format=yuv420p,framerate=fps=60:interp_start=0:interp_end=255[v]',
 '-map','[v]','-an','-c:v','libx264','-preset','veryfast','-crf','19',
 '-pix_fmt','yuv420p','-movflags','+faststart','-t','4.3',str(out)],check=True)
print(out, out.stat().st_size)
