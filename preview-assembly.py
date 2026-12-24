"""Create a contact sheet of rendered intro frames using OpenCL when available.
Optional dependency: pip install opencv-python numpy
Usage: python preview-assembly.py [--cpu] [--input DIR] [--output FILE]
"""
import argparse
import time
from pathlib import Path
import cv2
import numpy as np

parser = argparse.ArgumentParser()
parser.add_argument("--cpu", action="store_true")
parser.add_argument("--input", type=Path, default=Path.home() / "AppData/Local/Temp/ai-assembly-frames")
parser.add_argument("--output", type=Path, default=Path.home() / "AppData/Local/Temp/ai-assembly-preview.png")
args = parser.parse_args()
files = sorted(args.input.glob("*.png"))
if not files:
    raise SystemExit("No hay fotogramas PNG en la carpeta indicada")
cv2.ocl.setUseOpenCL(not args.cpu and cv2.ocl.haveOpenCL())
gpu = cv2.ocl.useOpenCL()
start = time.perf_counter()
tiles = []
for file in files:
    image = cv2.imread(str(file), cv2.IMREAD_UNCHANGED)
    if image is None or image.ndim != 3 or image.shape[2] != 4:
        raise ValueError(f"Se necesita un PNG con transparencia: {file}")
    # Resize premultiplied colors to avoid dark fringes on transparent edges.
    image = image.astype(np.float32) / 255
    image[:, :, :3] *= image[:, :, 3:4]
    data = cv2.UMat(image) if gpu else image
    data = cv2.resize(data, (320, 180), interpolation=cv2.INTER_AREA)
    if gpu:
        data = data.get()
    rgb = data[:, :, :3] + (1 - data[:, :, 3:4]) * 0.12
    tile = np.uint8(np.clip(rgb * 255, 0, 255))
    cv2.putText(tile, file.stem, (8, 20), cv2.FONT_HERSHEY_SIMPLEX, .5, (230, 230, 230), 1, cv2.LINE_AA)
    tiles.append(tile)
columns = 4
rows = (len(tiles) + columns - 1) // columns
sheet = np.full((rows * 180, columns * 320, 3), 30, dtype=np.uint8)
for i, tile in enumerate(tiles):
    y, x = divmod(i, columns)
    sheet[y*180:(y+1)*180, x*320:(x+1)*320] = tile
args.output.parent.mkdir(parents=True, exist_ok=True)
if not cv2.imwrite(str(args.output), sheet):
    raise OSError("No se pudo guardar la vista previa")
print(f"{'OpenCL' if gpu else 'CPU'} | {len(tiles)} frames | {time.perf_counter()-start:.2f}s | {args.output}")
