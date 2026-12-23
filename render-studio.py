"""Build the decorative site artwork with Blender in background mode."""
import bpy, math
from mathutils import Vector
from pathlib import Path

root = Path(__file__).resolve().parent
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.render.resolution_x = 1000
scene.render.resolution_y = 850
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.view_settings.view_transform = "AgX"
scene.world.color = (0.16, 0.16, 0.16)

def material(name, color, metal, rough, emission=0):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*color,1)
    m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1)
    p.inputs["Metallic"].default_value=metal
    p.inputs["Roughness"].default_value=rough
    if emission:
        p.inputs["Emission Color"].default_value=(*color,1)
        p.inputs["Emission Strength"].default_value=emission
    return m

gold=material("Champagne",(.65,.32,.09),.78,.24)
dark=material("Graphite",(.032,.038,.048),.72,.25)
coral=material("Coral",(.62,.095,.06),.54,.28)
mint=material("Jade",(.15,.55,.32),.55,.22)
light=material("Light",(.8,.53,.24),.4,.23,1.5)

def finish(obj, mat, bevel=0):
    obj.data.materials.append(mat)
    if bevel:
        mod=obj.modifiers.new("Soft edges","BEVEL")
        mod.width=bevel
        mod.segments=4
        obj.modifiers.new("Normals","WEIGHTED_NORMAL")
    if obj.type=="MESH":
        for p in obj.data.polygons: p.use_smooth=True
    return obj

def slab(loc, scale, mat, angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object
    o.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler[2]=angle
    return finish(o,mat,.16)

slab((0,0,-.85),(4.5,3.3,.42),dark,-.2)
slab((0,0,-.56),(4.32,3.12,.12),gold,-.2)
slab((-.25,.1,-.1),(3.45,2.45,.72),dark,.12)
slab((-.25,.1,.28),(3.23,2.25,.12),coral,.12)
for i,(mat,z,tilt) in enumerate([(gold,.9,.32),(mint,1.12,-.3)]):
    bpy.ops.mesh.primitive_torus_add(major_radius=1.02,minor_radius=.115,major_segments=96,minor_segments=16,location=(0,0,z))
    o=bpy.context.object
    o.rotation_euler=(.5+tilt,.25,tilt)
    finish(o,mat)
for i in range(16):
    a=i*math.tau/16
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.035,location=(1.8*math.cos(a),1.3*math.sin(a),-.43))
    finish(bpy.context.object,light)
for loc, color, power, size in [
    ((1,-4,7),(1,.78,.52),650,5),
    ((-4,1,4),(.38,.65,1),500,4),
    ((3,4,3),(.55,1,.71),450,3)]:
    bpy.ops.object.light_add(type="AREA",location=loc)
    o=bpy.context.object
    o.data.energy=power
    o.data.color=color
    o.data.shape="DISK"
    o.data.size=size
    o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat("-Z","Y").to_euler()
bpy.ops.object.camera_add(location=(5,-7,5.6))
camera=bpy.context.object
camera.rotation_euler=(Vector((0,0,0))-camera.location).to_track_quat("-Z","Y").to_euler()
camera.data.type="ORTHO"
camera.data.ortho_scale=7.1
scene.camera=camera
scene.render.image_settings.file_format="PNG"
scene.render.filepath=str(root/"assets/studio-hero.png")
bpy.ops.render.render(write_still=True)
