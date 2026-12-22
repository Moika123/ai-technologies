"""VBR1: signed 16-bit weights with per-tensor scales, little endian."""
import struct
import io
from pathlib import Path
import numpy as np

def save(path,A,W,C,D):
    # Training matrices use input x hidden and hidden x output.
    groups=[A.T,W.T,C,D]
    scales=[float(np.max(np.abs(g)))/32767 or 1 for g in groups]
    H,I=A.T.shape
    O=W.shape[1]
    with Path(path).open("wb") as f:
        f.write(struct.pack("<4sIII4f",b"VBR1",H,I,O,*scales))
        for g,s in zip(groups,scales):
            f.write(np.clip(np.rint(g/s),-32767,32767).astype("<i2").tobytes())

def load(path):
    path=Path(path)
    parts=[path.with_name(f"{path.stem}.part{i}{path.suffix}") for i in range(4)]
    source=path.open("rb") if path.exists() else io.BytesIO(b"".join(p.read_bytes() for p in parts))
    with source as f:
        magic,H,I,O,*scales=struct.unpack("<4sIII4f",f.read(32))
        if magic!=b"VBR1": raise ValueError("Invalid VBR1")
        arrays=[np.frombuffer(f.read(n*2),dtype="<i2").astype(np.float32)*s
                for n,s in zip([H*I,O*H,H,O],scales)]
        if f.read(1): raise ValueError("Unexpected trailing bytes")
    a,b,c,d=arrays
    return np.ascontiguousarray(a.reshape(H,I).T),np.ascontiguousarray(b.reshape(O,H).T),c,d
