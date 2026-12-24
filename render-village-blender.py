import bpy, math, random
from mathutils import Vector
random.seed(18)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def material(name,c,emit=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1)
 p.inputs['Roughness'].default_value=.72
 if emit:
  p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emit
 return m
wood=material('Cedar',(.32,.12,.045)); dark=material('Trim',(.12,.047,.023))
snow=material('Snow',(.78,.84,.88)); roof=material('Roof',(.30,.18,.12))
gold=material('Window light',(1,.48,.12),3)
def cube(loc,scale,mat):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
 o=bpy.context.object;o.scale=scale;o.data.materials.append(mat);return o
for n,x in enumerate([18,48,78,108,138,168,198,228,258,288,352,382,412,442,472,502,532,562,592,622]):
 xx=(x-320)/10
 cube((xx,0,1),(2.2,1.7,2),wood)
 for z in [.25,.6,.95,1.3,1.65]:
  cube((xx,-.87,z),(2.22,.08,.08),dark)
 for dx in [-.65,.65]:
  cube((xx+dx,-.91,1.12),(.48,.10,.62),dark)
  cube((xx+dx,-.98,1.12),(.34,.07,.46),gold)
  cube((xx+dx,-1.03,1.12),(.035,.04,.48),dark)
 cube((xx,-.92,.62),(.48,.12,1.24),dark)
 for side in [-1,1]:
  o=cube((xx+side*.62,0,2.27),(1.65,2.15,.18),roof);o.rotation_euler[1]=side*.48
  o=cube((xx+side*.62,0,2.40),(1.66,2.16,.13),snow);o.rotation_euler[1]=side*.48
 cube((xx+.55,.35,2.7),(.28,.30,.85),dark)
 cube((xx+.55,.35,3.13),(.39,.40,.13),snow)
bpy.ops.object.camera_add(location=(0,-80,36))
cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.3))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=64;bpy.context.scene.camera=cam
bpy.ops.object.light_add(type='AREA',location=(-12,-15,22))
l=bpy.context.object;l.data.energy=6500;l.data.color=(1,.74,.49);l.data.shape='DISK';l.data.size=18
l.rotation_euler=(Vector((0,0,0))-l.location).to_track_quat('-Z','Y').to_euler()
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=True
s.world.color=(.22,.28,.42)
s.render.resolution_x=1280;s.render.resolution_y=160;s.render.resolution_percentage=100
s.render.film_transparent=True;s.render.image_settings.file_format='PNG'
s.render.filepath="//godot-village/cabins-render.png"
bpy.ops.wm.save_as_mainfile(filepath=str(__import__('pathlib').Path('village-render.blend').resolve()))
bpy.ops.render.render(write_still=True)
