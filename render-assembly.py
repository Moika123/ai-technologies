"""Render the home intro in Blender/Cycles. Run with Blender in background."""
import bpy, math, random, os
import importlib.util
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('intro_render_bounds',root/'intro-render-bounds.py')
bounds=importlib.util.module_from_spec(spec);spec.loader.exec_module(bounds)
bpy.ops.wm.open_mainfile(filepath=str(root/'logo-studio.blend'))
scene=bpy.context.scene
camera=scene.camera
camera.data.type='ORTHO';camera.data.ortho_scale=11
# Group the front-facing brand geometry without changing its world transform.
brand=[o for o in scene.objects if o.type=='MESH']
group=bpy.data.objects.new('Brand animation',None);scene.collection.objects.link(group)
for o in brand:
 o.parent=group
def key(obj,prop,frame,value):
 setattr(obj,prop,value);obj.keyframe_insert(data_path=prop,frame=frame)
key(group,'scale',1,(.001,)*3)
key(group,'scale',22,(.001,)*3)
key(group,'scale',27,(1,)*3)
key(group,'scale',32,(1,)*3)
key(group,'scale',43,(.26,)*3)
key(group,'location',32,(0,0,0))
key(group,'location',43,(-4.55,0,-2.25))
def material(name,c):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1)
 p.inputs['Metallic'].default_value=.25;p.inputs['Roughness'].default_value=.28
 return m
mats=[material('Sage',(.36,.62,.22)),material('Gold',(.76,.43,.14)),material('Coral',(.58,.13,.10)),material('Lilac',(.38,.25,.55))]
def cube(name,loc,scale,mat):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
 o=bpy.context.object;o.scale=scale;o.data.materials.append(mat)
 b=o.modifiers.new('Soft edge','BEVEL');b.width=.08;b.segments=3
 o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
# Hollow outline in the same front-facing X/Z plane.
border=[]
for x,z,w,h in [(0,1.48,3,.065),(0,-1.48,3,.065),(-1.48,0,.065,3),(1.48,0,.065,3)]:
 border.append(cube('Outline',(x,0,z),(w,.08,h),mats[0]))
for o in border:
 key(o,'scale',1,tuple(o.scale));key(o,'scale',22,tuple(o.scale))
 key(o,'scale',27,(.001,.001,.001))
rng=random.Random(28)
for i in range(18):
 side=i%4
 x,z=[(-5.8,rng.uniform(-2.5,2.5)),(5.8,rng.uniform(-2.5,2.5)),(rng.uniform(-4,4),3.8),(rng.uniform(-4,4),-3.8)][side]
 if i%3==0:
  bpy.ops.mesh.primitive_cone_add(vertices=3,radius1=.26,depth=.15,location=(x,-.3,z),rotation=(math.pi/2,0,0))
  o=bpy.context.object;o.data.materials.append(mats[i%4])
 elif i%3==1:
  o=cube('Tile',(x,-.3,z),(.32,.16,.32),mats[i%4])
 else:
  bpy.ops.object.text_add(location=(x,-.4,z),rotation=(math.pi/2,0,0))
  o=bpy.context.object;o.data.body=['+','AI','*','<>'][i%4];o.data.size=.30;o.data.materials.append(mats[i%4])
 start=1+i%7
 key(o,'location',start,tuple(o.location))
 key(o,'location',22,(rng.uniform(-.65,.65),-.35,rng.uniform(-.65,.65)))
 original=tuple(o.scale)
 key(o,'scale',start,original);key(o,'scale',23,original);key(o,'scale',27,(.001,)*3)
scene.frame_start=1;scene.frame_end=43
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=64
scene.cycles.use_denoising=True
scene.cycles.denoising_quality='HIGH';scene.cycles.denoising_prefilter='ACCURATE'
# Reuse Cycles scene data across frames in this render process.
scene.render.use_persistent_data=True
scene.render.resolution_x=1920;scene.render.resolution_y=1080;scene.render.resolution_percentage=100
scene.render.film_transparent=True
folder=Path.home()/'AppData'/'Local'/'Temp'/'ai-assembly-frames';folder.mkdir(parents=True,exist_ok=True)
scene.render.image_settings.file_format='PNG'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'intro-studio.blend'))
for f in range(1,44):
 scene.frame_set(f)
 bounds.set_intro_bounds(scene, enabled=os.environ.get('INTRO_FULL_FRAME') != '1')
 scene.render.filepath=str(folder/f'{f:03}.png')
 bpy.ops.render.render(write_still=True)
 print('INTRO_FRAME',f,flush=True)
