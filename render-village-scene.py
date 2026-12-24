"""Procedural Cycles winter village. Run in Blender background from this directory."""
import bpy, math, random, os
from mathutils import Vector, noise
from pathlib import Path
root=Path(__file__).resolve().parent
rng=random.Random(8429)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
s=bpy.context.scene
s.render.engine="CYCLES"
s.cycles.device="CPU"
s.cycles.samples=32
s.cycles.use_denoising=True
s.cycles.use_adaptive_sampling=True
s.render.threads_mode="AUTO"
s.render.resolution_x=1280
s.render.resolution_y=720
s.render.resolution_percentage=100
s.render.image_settings.file_format="PNG"
s.view_settings.view_transform="AgX"
s.view_settings.look="AgX - Medium High Contrast"
s.world.color=(.22,.17,.19)
s.world.use_nodes=True
bg=s.world.node_tree.nodes.get("Background")
bg.inputs["Color"].default_value=(.37,.27,.26,1)
bg.inputs["Strength"].default_value=.65
# Camera-only sky gradient; retain diffuse world illumination.
wn=s.world.node_tree.nodes; wl=s.world.node_tree.links
coord=wn.new("ShaderNodeTexCoord"); sep=wn.new("ShaderNodeSeparateXYZ")
wl.new(coord.outputs["Normal"],sep.inputs[0])
ramp=wn.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position=0
ramp.color_ramp.elements[0].color=(.42,.23,.19,1)
ramp.color_ramp.elements[1].position=.40
ramp.color_ramp.elements[1].color=(.075,.055,.12,1)
wl.new(sep.outputs["Z"],ramp.inputs[0])
sky=wn.new("ShaderNodeBackground"); wl.new(ramp.outputs[0],sky.inputs["Color"])
lp=wn.new("ShaderNodeLightPath"); mix=wn.new("ShaderNodeMixShader")
wl.new(lp.outputs["Is Camera Ray"],mix.inputs[0]); wl.new(bg.outputs[0],mix.inputs[1]); wl.new(sky.outputs[0],mix.inputs[2])
wl.new(mix.outputs[0],wn.get("World Output").inputs["Surface"])

def mat(name,c,rough=.75,metal=0,emit=0,grain=0):
 m=bpy.data.materials.new(name); m.diffuse_color=(*c,1); m.use_nodes=True
 n=m.node_tree.nodes; l=m.node_tree.links; p=n.get("Principled BSDF")
 p.inputs["Base Color"].default_value=(*c,1)
 p.inputs["Roughness"].default_value=rough
 p.inputs["Metallic"].default_value=metal
 if emit:
  p.inputs["Emission Color"].default_value=(*c,1)
  p.inputs["Emission Strength"].default_value=emit
 if grain:
  tex=n.new("ShaderNodeTexNoise");tex.inputs["Scale"].default_value=grain
  tex.inputs["Detail"].default_value=3
  bump=n.new("ShaderNodeBump");bump.inputs["Strength"].default_value=.19
  bump.inputs["Distance"].default_value=.035
  l.new(tex.outputs["Fac"],bump.inputs["Height"]);l.new(bump.outputs["Normal"],p.inputs["Normal"])
 return m
snow=mat("Snow • crystalline",(.43,.46,.44),.86,grain=95)
rock=mat("Mountain rock • plum",(.19,.13,.16),.88,grain=40)
midrock=mat("Mountain granite",(.29,.22,.22),.86,grain=54)
timber=mat("Cedar heartwood",(.29,.105,.045),.72,grain=25)
trim=mat("Dark oak",(.095,.038,.022),.74,grain=32)
roof=mat("Roof tile",(.24,.085,.055),.7)
gold=mat("Window amber",(.95,.40,.095),.28,emit=3.5)
glass=mat("Window frame",(.11,.045,.026))
stone=mat("Foundation slate",(.22,.19,.18),.86,grain=48)
pathmat=mat("Packed snow",(.49,.48,.44),.9,grain=110)
fir=mat("Fir needles",(.075,.19,.105),.9,grain=50)
fir2=mat("Fir needles sunlit",(.13,.25,.13),.9,grain=50)

def cube(loc,dim,material,bevel=0,rot=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
 o=bpy.context.object;o.scale=dim
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.rotation_euler.y=rot
 o.data.materials.append(material)
 if bevel:
  m=o.modifiers.new("Rounded edges","BEVEL");m.width=bevel;m.segments=3
  o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
 return o

# Smooth foreground snow joins a flat village terrace; far hills rise behind it.
def n2(x,y,scale=1):
 return noise.fractal(Vector((x*scale,y*scale,2.73)),1.0,2.0,4)
def ground(x,y):
 f=max(0,min(1,(-y-2.5)/5))
 return f*(.12*n2(x,y,.45)-.08)+.015*n2(x,y,1.3)
verts=[];faces=[]
nx,ny=145,145
for j in range(ny):
 y=-58+j*71/(ny-1)
 for i in range(nx):
  x=-34+i*68/(nx-1)
  verts.append((x,y,ground(x,y)))
for j in range(ny-1):
 for i in range(nx-1):
  a=j*nx+i;faces.append((a,a+1,a+1+nx,a+nx))
mesh=bpy.data.meshes.new("Continuous snow terrain");mesh.from_pydata(verts,[],faces);mesh.update()
obj=bpy.data.objects.new("Village terrain",mesh);bpy.context.collection.objects.link(obj);obj.data.materials.append(snow)
for p in mesh.polygons:p.use_smooth=True

# Multi-scale ridges with exposed rock on steep facets and snow above.
for layer,(y0,y1,height,phase) in enumerate([(9,29,4.1,2),(23,48,6.3,7)]):
 verts=[];faces=[]; nx,ny=177,53
 for j in range(ny):
  t=j/(ny-1);y=y0+(y1-y0)*t
  for i in range(nx):
   x=-55+110*i/(nx-1)
   ridge=(.52+.17*math.sin(x*.21+phase)+.12*math.sin(x*.47+phase)+.075*math.cos(x*.83)+.055*n2(x+phase,y,.19))
   envelope=math.sin(math.pi*t)**.75
   z=max(0,height*ridge*envelope+1.0*n2(x+phase,y,.33)*envelope)
   verts.append((x,y,z-.13))
 for j in range(ny-1):
  for i in range(nx-1):
   a=j*nx+i
   faces.extend([(a,a+1,a+nx),(a+1,a+nx+1,a+nx)])
 me=bpy.data.meshes.new("Ridge");me.from_pydata(verts,[],faces);me.update()
 ob=bpy.data.objects.new("Distant ridge "+str(layer),me);bpy.context.collection.objects.link(ob)
 for m in [snow,rock,midrock]:me.materials.append(m)
 for p in me.polygons:
  z=p.center.z; steep=p.normal.z
  p.material_index=0 if p.normal.z>.63 or p.center.z>height*.58 else 2
  p.use_smooth=True


# Rock and snow variation is continuous across the ridges.
for m in [rock,midrock,snow]:
 nodes=m.node_tree.nodes; links=m.node_tree.links
 bs=nodes.get("Principled BSDF")
 coord=nodes.new("ShaderNodeTexCoord")
 tex=nodes.new("ShaderNodeTexNoise");tex.inputs["Scale"].default_value=5
 tex.inputs["Detail"].default_value=5
 links.new(coord.outputs["Object"],tex.inputs["Vector"])
 ramp=nodes.new("ShaderNodeValToRGB")
 if m==snow:
  ramp.color_ramp.elements[0].color=(.24,.29,.30,1)
  ramp.color_ramp.elements[1].color=(.65,.61,.51,1)
 else:
  ramp.color_ramp.elements[0].color=(.11,.08,.09,1)
  ramp.color_ramp.elements[1].color=(.38,.29,.25,1)
 links.new(tex.outputs["Fac"],ramp.inputs[0]);links.new(ramp.outputs[0],bs.inputs["Base Color"])

# Backdrop is camera-visible only; a vertical emissive plane behind all terrain.
sky_mat=bpy.data.materials.new("Twilight sky");sky_mat.use_nodes=True
n=sky_mat.node_tree.nodes;l=sky_mat.node_tree.links;n.clear()
out=n.new("ShaderNodeOutputMaterial");em=n.new("ShaderNodeEmission")
tex=n.new("ShaderNodeTexCoord");sep=n.new("ShaderNodeSeparateXYZ")
l.new(tex.outputs["Generated"],sep.inputs[0])
r=n.new("ShaderNodeValToRGB")
r.color_ramp.elements[0].position=.20;r.color_ramp.elements[0].color=(.58,.27,.16,1)
r.color_ramp.elements[1].position=.83;r.color_ramp.elements[1].color=(.045,.035,.13,1)
e=r.color_ramp.elements.new(.53);e.color=(.24,.12,.19,1)
l.new(sep.outputs["Y"],r.inputs[0]);l.new(r.outputs[0],em.inputs["Color"]);l.new(em.outputs[0],out.inputs["Surface"])
bpy.ops.mesh.primitive_plane_add(size=2,location=(0,68,10),rotation=(math.pi/2,0,0))
o=bpy.context.object;o.scale=(85,45,1);o.data.materials.append(sky_mat)
moon=mat("Moon glow",(.95,.75,.46),.8,emit=2)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=1.25,location=(16,64,8.5))
bpy.context.object.data.materials.append(moon)
for i in range(95):
 x=rng.uniform(-48,48);z=rng.uniform(7,23)
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=rng.uniform(.018,.06),location=(x,65,z))
 bpy.context.object.data.materials.append(moon)

# Extend terrain below camera to avoid a visible horizon in foreground.
bpy.ops.mesh.primitive_plane_add(size=600,location=(0,0,-.25))
bpy.context.object.data.materials.append(mat("Foreground snow shadow",(.23,.22,.22),.88,grain=75))
# Winding walkway laid directly over the terrace.
v=[];f=[]
for i in range(131):
 x=-33+i*.5;y=-2.15+.20*math.sin(x*.65)
 v.extend([(x,y-.42,.045),(x,y+.42,.045)])
 if i: a=2*i;f.append((a-2,a,a+1,a-1))
me=bpy.data.meshes.new("Walkway");me.from_pydata(v,[],f);me.update()
ob=bpy.data.objects.new("Village path",me);bpy.context.collection.objects.link(ob);me.materials.append(pathmat)

# Separate, varied cabins, each on a low stone foundation.
for idx,x in enumerate([-17.5,-14.6,-11.7,-8.8,-5.9,-3.0,3.0,5.9,8.8,11.7,14.6,17.5]):
 y=.25+.26*math.sin(idx*1.8)
 width=1.78+(idx%3)*.08
 cube((x,y,.14),(width+.20,1.40,.28),stone,.045)
 cube((x,y,.78),(width,1.23,1.18),timber,.055)
 for k in range(5):
  cube((x,y-.625,.32+k*.21),(width+.015,.045,.034),trim,.009)
 cube((x,y-.655,.61),(.34,.09,.80),trim,.025)
 cube((x+.10,y-.71,.61),(.035,.035,.035),gold,.01)
 for dx in [-.57,.57]:
  cube((x+dx,y-.65,.89),(.37,.09,.43),glass,.025)
  cube((x+dx,y-.705,.89),(.27,.045,.32),gold,.012)
  cube((x+dx,y-.734,.89),(.025,.025,.33),trim)
  cube((x+dx,y-.734,.89),(.28,.025,.025),trim)
  bpy.ops.object.light_add(type="POINT",location=(x+dx,y-.93,.91))
  lamp=bpy.context.object;lamp.data.energy=5;lamp.data.color=(1,.46,.13);lamp.data.shadow_soft_size=.16
 slope=.56; half=width/2+.16
 for side in [-1,1]:
  xx=x+side*half/2
  cube((xx,y,1.47),(.0+half/math.cos(slope)+.10,1.58,.12),roof,.035,side*slope)
  cube((xx,y,1.58),(half/math.cos(slope)+.11,1.61,.11),snow,.045,side*slope)
 for k in range(4):
  for side in [-1,1]:
   xx=x+side*(.19+k*.23)
   cube((xx,y-.79,1.77-k*.14),(.055,.06,.045),snow,.01)
 cube((x+.47,y+.23,1.76),(.22,.26,.58),stone,.025)
 cube((x+.47,y+.23,2.06),(.30,.33,.09),snow,.025)

# Linked pine meshes, placed behind the village so roofs remain unobstructed.
def pine_mesh(name,material):
 v=[];f=[];mi=[]
 for tier in range(5):
  z=.20+tier*.30;r=.62*(1-tier*.145)
  start=len(v)
  for k in range(12):
   a=k*math.tau/12
   rr=r*(1 if k%2==0 else .84)
   v.append((rr*math.cos(a),rr*math.sin(a),z+(.035 if k%2 else 0)))
  v.append((0,0,z+.65))
  for k in range(12):
   f.append((start+k,start+(k+1)%12,start+12));mi.append(0)
  # Snow cap follows the upper portion of each branch tier.
  start=len(v)
  for k in range(12):
   a=k*math.tau/12;rr=r*.71
   v.append((rr*math.cos(a),rr*math.sin(a),z+.20))
  v.append((0,0,z+.66))
  for k in range(12):
   f.append((start+k,start+(k+1)%12,start+12));mi.append(1)
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update()
 me.materials.append(material);me.materials.append(snow)
 for p,i in zip(me.polygons,mi):p.material_index=i
 return me
pines=[pine_mesh("Snow pine A",fir),pine_mesh("Snow pine B",fir2)]
for i in range(270):
 x=rng.uniform(-34,34);y=rng.uniform(2.7,10.0)
 ob=bpy.data.objects.new("Forest pine",pines[i%2]);bpy.context.collection.objects.link(ob)
 ob.location=(x,y,0);sc=rng.uniform(.42,1.14)
 ob.scale=(sc,sc,sc*rng.uniform(.9,1.35));ob.rotation_euler.z=rng.random()*math.tau

# Warm street lamps illuminate the snow.
for x in [-16,-10,-4,4,10,16]:
 cube((x,-1.48,.40),(.065,.065,.80),trim,.015)
 cube((x,-1.48,.83),(.19,.19,.23),gold,.02)
 cube((x,-1.48,.96),(.25,.25,.065),trim,.018)
 bpy.ops.object.light_add(type="POINT",location=(x,-1.65,.91))
 bpy.context.object.data.energy=22
 bpy.context.object.data.color=(1,.51,.22)
 bpy.context.object.data.shadow_soft_size=.22

bpy.ops.object.light_add(type="AREA",location=(-8,-12,17))
o=bpy.context.object;o.data.energy=4500;o.data.shape="DISK";o.data.size=12;o.data.color=(1,.72,.50)
o.rotation_euler=(Vector((0,1,0))-o.location).to_track_quat("-Z","Y").to_euler()
bpy.ops.object.light_add(type="AREA",location=(12,7,12))
o=bpy.context.object;o.data.energy=2600;o.data.size=9;o.data.color=(.83,.66,.56)
o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat("-Z","Y").to_euler()
bpy.ops.object.camera_add(location=(0,-35,3.5))
cam=bpy.context.object
cam.rotation_euler=(Vector((0,0,2.5))-cam.location).to_track_quat("-Z","Y").to_euler()
cam.data.type="ORTHO";cam.data.ortho_scale=40;s.camera=cam
s.render.filepath=str(root/"village-master.png")
s.render.resolution_percentage=50 if os.environ.get("VILLAGE_PREVIEW") else 100
if os.environ.get("VILLAGE_PREVIEW"):
 s.cycles.samples=8
 s.render.filepath=str(root/"village-preview.png")
else:
 bpy.ops.wm.save_as_mainfile(filepath=str(root/"village-master.blend"))
bpy.ops.render.render(write_still=True)
