"""Generate the original ferrite receiver. Run with blender --background --factory-startup --python tools/forge.py."""
import bpy, math
from pathlib import Path
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
def alloy(name,c,m):
    x=bpy.data.materials.new(name)
    x.diffuse_color=(*c,1)
    x.metallic=m
    x.roughness=.38
    return x
iron=alloy('Basalto',(.08,.14,.18),.56)
copper=alloy('Ottone',(.73,.32,.11),.47)
white=alloy('Gesso',(.64,.73,.68),.22)
def block(loc,size,mat,bevel=.024,angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=(0,0,angle))
    o=bpy.context.object
    o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('Raccordi','BEVEL')
    b.width=bevel
    b.segments=2
    o.data.materials.append(mat)
    bpy.ops.object.modifier_apply(modifier=b.name)
for z,w,h,m in [(.09,.65,.18,iron),(.22,.54,.10,copper),(.53,.44,.55,iron),(.87,.49,.11,white),(.98,.6,.11,iron),(1.05,.51,.04,copper)]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=10,radius=w,depth=h,location=(0,0,z))
    o=bpy.context.object
    o.data.materials.append(m)
    b=o.modifiers.new('Tornitura','BEVEL')
    b.width=.014
    bpy.ops.object.modifier_apply(modifier=b.name)
for i in range(10):
    a=math.tau*i/10
    for z,r,w,h,m in [(.51,.43,.115,.45,white if i%2 else iron),(.57,.497,.06,.25,copper),(1.07,.545,.102,.22,iron)]:
        block((r*math.cos(a),r*math.sin(a),z),(.135,w,h),m,.013,a)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.join()
bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
bpy.context.object.name='Ricevitore_Ferrite'
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'src/receiver.glb'),export_format='GLB',export_cameras=False,export_lights=False)
