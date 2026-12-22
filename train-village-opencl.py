import argparse, json, subprocess, time
from pathlib import Path
import numpy as np

parser=argparse.ArgumentParser()
parser.add_argument("--examples",type=int,default=120000)
parser.add_argument("--output",default="village-brain.js")
args=parser.parse_args()
if args.examples<32: raise SystemExit("At least 32 examples required")
import pyopencl as cl
devices=[d for p in cl.get_platforms() for d in p.get_devices() if d.type & cl.device_type.GPU]
if not devices: raise SystemExit("No OpenCL GPU found; use node train-village.cjs for CPU.")
dev=devices[0]
ctx=cl.Context([dev]);q=cl.CommandQueue(ctx)
B,I,H,O=32,50,2000,50
source=r"""
#define I 50
#define H 2000
#define O 50
#define B 32
__kernel void hidden(__global const float*x,__global const float*a,__global const float*c,__global float*h){
 int i=get_global_id(0), b=get_global_id(1);float v=c[i];
 for(int k=0;k<I;k++)v+=x[b*I+k]*a[k*H+i];h[b*H+i]=tanh(v);
}
__kernel void err(__global const float*h,__global const float*w,__global const float*d,__global const float*t,__global float*e){
 int o=get_global_id(0), b=get_global_id(1);float v=d[o];
 for(int k=0;k<H;k++)v+=h[b*H+k]*w[k*O+o];e[b*O+o]=clamp(v-t[b*O+o],-1.0f,1.0f);
}
__kernel void back(__global const float*h,__global const float*w,__global const float*e,__global float*g){
 int i=get_global_id(0), b=get_global_id(1);float v=0;
 for(int o=0;o<O;o++)v+=e[b*O+o]*w[i*O+o];float z=h[b*H+i];g[b*H+i]=v*(1-z*z);
}
__kernel void ua(__global const float*x,__global const float*g,__global float*a,float lr){
 int i=get_global_id(0), k=get_global_id(1);float v=0;
 for(int b=0;b<B;b++)v+=x[b*I+k]*g[b*H+i];a[k*H+i]-=lr*v/B;
}
__kernel void uc(__global const float*h,__global const float*e,__global float*w,float lr){
 int o=get_global_id(0), i=get_global_id(1);float v=0;
 for(int b=0;b<B;b++)v+=h[b*H+i]*e[b*O+o];w[i*O+o]-=lr*v/B;
}
__kernel void bias(__global const float*g,__global const float*e,__global float*c,__global float*d,float lr){
 int i=get_global_id(0);float v=0;
 for(int b=0;b<B;b++)v+=g[b*H+i];c[i]-=lr*v/B;
 if(i<O){float u=0;for(int b=0;b<B;b++)u+=e[b*O+i];d[i]-=lr*u/B;}
}
"""
p=cl.Program(ctx,source).build()
kh,ke,kg,ka,kw,kb=p.hidden,p.err,p.back,p.ua,p.uc,p.bias
rng=np.random.default_rng(42)
A=((rng.random((I,H),dtype=np.float32)-.5)*.16).astype("float32")
W=((rng.random((H,O),dtype=np.float32)-.5)*.16).astype("float32")
C=np.zeros(H,np.float32);D=np.zeros(O,np.float32)
mf=cl.mem_flags
def buf(a):return cl.Buffer(ctx,mf.READ_WRITE|mf.COPY_HOST_PTR,hostbuf=a)
a,w,c,d=map(buf,(A,W,C,D))
x=cl.Buffer(ctx,mf.READ_ONLY,B*I*4);t=cl.Buffer(ctx,mf.READ_ONLY,B*O*4)
h=cl.Buffer(ctx,mf.READ_WRITE,B*H*4);e=cl.Buffer(ctx,mf.READ_WRITE,B*O*4);g=cl.Buffer(ctx,mf.READ_WRITE,B*H*4)
raw=subprocess.check_output(["node","village-examples.cjs",str(args.examples)])
samples=np.frombuffer(raw,dtype="<f4").reshape(args.examples,I+O)
start=time.perf_counter()
steps=args.examples//B
for step in range(steps):
 batch=samples[step*B:(step+1)*B]
 cl.enqueue_copy(q,x,np.ascontiguousarray(batch[:,:I]))
 cl.enqueue_copy(q,t,np.ascontiguousarray(batch[:,I:]))
 lr=np.float32(.00024*(1-.7*step/steps))
 kh(q,(H,B),None,x,a,c,h)
 ke(q,(O,B),None,h,w,d,t,e)
 kg(q,(H,B),None,h,w,e,g)
 ka(q,(H,I),None,x,g,a,lr)
 kw(q,(O,H),None,h,e,w,lr)
 kb(q,(H,),None,g,e,c,d,lr)
q.finish()
for host,device in [(A,a),(W,w),(C,c),(D,d)]:cl.enqueue_copy(q,host,device)
q.finish()
data={"a":A.T.tolist(),"b":W.T.tolist(),"c":C.tolist(),"d":D.tolist()}
data={k:np.round(v,5).tolist() for k,v in data.items()}
Path(args.output).write_text("globalThis.VillageBrain="+json.dumps(data,separators=(",",":"))+";\n",encoding="utf-8")
print(f"GPU {dev.name.strip()}: {steps} batches, {time.perf_counter()-start:.2f} seconds")
