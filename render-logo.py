"""Front-facing Cycles brand mark matching favicon.svg geometry."""
import bpy, math
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parent
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
def mat(name,c,metal,rough):
    m=bpy.data.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*c,1)
    p.inputs["Metallic"].default_value=metal
    p.inputs["Roughness"].default_value=rough
    return m
dark=mat("Graphite",(.025,.034,.019),.15,.28)
sage=mat("Sage enamel",(.39,.62,.27),.12,.28)
rose=mat("Coral star",(.52,.10,.085),.25,.25)
def shape(name,points,front,back,material):
    # SVG coordinates mapped to a front-facing X/Z plane.
    verts=[((x-32)/16,y,(32-z)/16) for y in (front,back) for x,z in points]
    n=len(points)
    faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
    ob.data.materials.append(material)
    bevel=ob.modifiers.new("Edge polish","BEVEL");bevel.width=.012;bevel.segments=3
    ob.modifiers.new("Normals","WEIGHTED_NORMAL")
def rounded(x,y,w,h,r):
    pts=[]
    for cx,cy,start in [(x+w-r,y+r,-90),(x+w-r,y+h-r,0),(x+r,y+h-r,90),(x+r,y+r,180)]:
        for i in range(13):
            a=math.radians(start+i*90/12)
            pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return pts
shape("Rounded outer frame",rounded(0,0,64,64,19),-.10,.18,dark)
shape("Rounded sage face",rounded(8,8,48,48,15),-.15,-.09,sage)
for x,y,h in [(20,29,15),(29.5,20,24),(39,25,19)]:
    shape("Rounded vertical bar",rounded(x,y,5,h,2.5),-.20,-.14,dark)
shape("Four point star",[(47,13.8),(48.2,16.5),(50.9,17.7),(48.2,18.9),(47,21.6),(45.8,18.9),(43.1,17.7),(45.8,16.5)],-.205,-.14,rose)
bpy.ops.object.camera_add(location=(0,-10,0))
cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat("-Z","Y").to_euler()
cam.data.type="ORTHO";cam.data.ortho_scale=4.25
s=bpy.context.scene;s.camera=cam
for loc,color,power,size in [((0,-5,4),(1,.91,.78),450,5),((-4,-4,1),(.82,1,.81),220,4),((3,-3,-3),(1,.78,.58),160,3)]:
    bpy.ops.object.light_add(type="AREA",location=loc)
    o=bpy.context.object;o.data.energy=power;o.data.color=color;o.data.size=size
    o.rotation_euler=(-o.location).to_track_quat("-Z","Y").to_euler()
s.render.engine="CYCLES";s.cycles.device="CPU";s.cycles.samples=64
s.cycles.use_adaptive_sampling=True;s.cycles.use_denoising=True
s.render.resolution_x=1024;s.render.resolution_y=1024;s.render.resolution_percentage=100
s.render.film_transparent=True;s.render.image_settings.file_format="PNG"
s.render.filepath=str(root/"logo-master.png")
bpy.ops.wm.save_as_mainfile(filepath=str(root/"logo-studio.blend"))
bpy.ops.render.render(write_still=True)
print("LOGO_RENDER_COMPLETE",flush=True)
