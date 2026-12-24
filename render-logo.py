import bpy
from mathutils import Vector
from pathlib import Path
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def mat(name,color,metal,rough):
 m=bpy.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*color,1)
 p.inputs['Metallic'].default_value=metal
 p.inputs['Roughness'].default_value=rough
 return m
jade=mat('Jade enamel',(.24,.52,.19),.35,.23)
gold=mat('Champagne edge',(.70,.48,.18),.72,.22)
base=mat('Graphite',(.026,.038,.023),.48,.28)
def block(loc,dim,m,bevel):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
 o=bpy.context.object;o.scale=dim
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.append(m)
 b=o.modifiers.new('Rounded edge','BEVEL');b.width=bevel;b.segments=8
 o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
block((0,0,0),(4,4,.7),base,.55)
block((0,0,.32),(3.78,3.78,.12),gold,.45)
block((0,0,.43),(3.6,3.6,.15),jade,.4)
for x,h in [(-.75,1.05),(0,1.75),(.75,1.35)]:
 block((x,0,.52+h/2),(.36,.5,h),base,.17)
bpy.ops.object.camera_add(location=(0,-0.001,10))
cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,.4))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=6.2
s=bpy.context.scene;s.camera=cam
for pos,col,power,size in [((1,-4,7),(1,.85,.65),750,5),((-5,1,5),(.7,1,.65),650,4),((3,4,5),(1,.55,.3),500,3)]:
 bpy.ops.object.light_add(type='AREA',location=pos)
 o=bpy.context.object;o.data.energy=power;o.data.color=col;o.data.size=size
 o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=True
s.render.resolution_x=768;s.render.resolution_y=768;s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.filepath=str(Path('logo-master.png').resolve())

bpy.ops.render.render(write_still=True)


