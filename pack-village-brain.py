import argparse
from village_weights import load,save
p=argparse.ArgumentParser(description="Requantize a VBR1 model")
p.add_argument("input")
p.add_argument("output")
a=p.parse_args()
save(a.output,*load(a.input))
