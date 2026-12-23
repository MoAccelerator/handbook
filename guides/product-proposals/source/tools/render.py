import bpy as b, math, sys
from mathutils import Vector, Matrix
from pathlib import Path
from math import pi
here=Path(__file__).resolve().parents[1]
cfg=sys.argv[sys.argv.index('--')+1:]
typ=cfg[0]
res=int(cfg[1])
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=18 if res>=950 else 6
scene.cycles.use_denoising=True
scene.cycles.max_bounces=5
scene.render.resolution_x=res
scene.render.resolution_y=res
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.film_transparent=True
scene.world=b.data.worlds.new("Studio")
scene.world.use_nodes=True
scene.world.node_tree.nodes["Background"].inputs[0].default_value=(.67,.71,.79,1)
scene.world.node_tree.nodes["Background"].inputs[1].default_value=.50
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - High Contrast'
def mat(name,col,rough=.4,metal=0):
 m=b.data.materials.new(name); m.use_nodes=True
 p=m.node_tree.nodes['Principled BSDF']
 p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 return m
def cyl(x,y,z,r,d,m,v=96,bevel=.05):
 b.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=d,location=(x,y,z))
 o=b.context.object
 o.data.materials.append(m)
 if bevel:
  mod=o.modifiers.new('machined edge','BEVEL');mod.width=bevel;mod.segments=3
  o.modifiers.new('normals','WEIGHTED_NORMAL')
 return o
def light(name,loc,power,size,col):
 l=b.data.lights.new(name,'AREA');l.energy=power;l.shape='DISK';l.size=size;l.color=col
 o=b.data.objects.new(name,l);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,1))-o.location).to_track_quat('-Z','Y').to_euler()
light('Softbox',(-45,-48,74),62000,52,(1,.98,.95))
light('Side',(42,0,45),26000,45,(.86,.91,1))
light('Strip',(-5,55,50),47000,28,(1,1,1))
board=here/'assets/board.glb'
b.ops.import_scene.gltf(filepath=str(board))
for o in list(scene.objects):
 if o.parent is None and o.type!='LIGHT':
  o.matrix_world=Matrix.Rotation(pi,4,'Z') @ o.matrix_world
b.context.view_layer.update()
for o in scene.objects:
 if o.type=='MESH' and o.name in ('J_USB','Box0','U1','J1'):print('EXTENT',o.name,o.matrix_world.translation[:],o.dimensions[:])
for m in b.data.materials:
 if not m.use_nodes:continue
 p=m.node_tree.nodes.get('Principled BSDF')
 if p and m.name.startswith('OBJ_'):
  v=p.inputs['Base Color'].default_value
  p.inputs['Base Color'].default_value=tuple(max(.012,v[i]**1.95) for i in range(3))+(1,)
  if v[0]>.23 and v[0]<.89:p.inputs['Metallic'].default_value=.65
  p.inputs['Roughness'].default_value=.38
steel=mat('brushed nickel',(.41,.44,.46),.31,.75)
graph=mat('graphite',(.022,.024,.029),.36,.65)
black=mat('black',(.009,.011,.013),.58)
import json
db=json.loads((here/'dist/product/circuit.json').read_text())
names={d['source_component_id']: d['name'] for d in db if d['type']=='source_component'}
cad={names[c['source_component_id']]: c for c in db if c['type']=='cad_component'}
travel={a['cad_component_id']:m['translation']['z'] for m in db if m['type']=='cad_explosion_move' for a in m['targets'] if a['type']=='cad_component'}
def height(c):
 return c['position']['z']+(travel.get(c['cad_component_id'],0) if typ=='explode' else 0)
# This component is absent from the released GLB. Show a simplified can within
# the checked rectangular keepout at its maximum seated height.
cap=cad['C_MOTOR_BULK']['position']
al=mat('Aluminium',(.58,.62,.64),.32,.67)
cyl(cap['x'],cap['y'],cap['z']+.32,3.29,.64,black)
cyl(cap['x'],cap['y'],cap['z']+4.16,3.15,7.06,al,96,.14)
cyl(cap['x'],cap['y'],cap['z']+7.69,2.78,.02,steel,96,0)
if typ in ('explode','fit','front'):
 cover=cad['COVER']
 b.ops.wm.stl_import(filepath=str(here/cover['model_stl_url']))
 o=b.context.object
 for v in o.data.vertices:
  v.co.y=-v.co.y; v.co.z=height(cover)-v.co.z
 o.data.update()
 o.data.materials.append(mat('polymer',(.52,.52,.52),.56))
 bevel=o.modifiers.new('Edge highlights','BEVEL');bevel.width=.12;bevel.segments=3
 o.modifiers.new('normals','WEIGHTED_NORMAL')
 guide=mat('centre lines',(.012,.012,.012),.9)
 for name,m in cad.items():
  if not name.startswith("B_MH"):continue
  x,y,z=m['position']['x'],m['position']['y'],height(m)
  length=12 # visual proxy only, see screw.py
  head=cyl(x,y,z+1.5,2.74,3,graph,80,.15)
  cutter=cyl(x,y,z+2.66,1.46,2.73,black,6,0)
  cutter.rotation_euler.z=(x-y)*.07
  cut=head.modifiers.new('hex','BOOLEAN');cut.operation='DIFFERENCE';cut.object=cutter;cutter.hide_render=True
  cyl(x,y,z-length/2,1.45,length,steel,48,.14)
  for i in range(int(length/.5)-1):
   cyl(x,y,z-length+.4+i*.5,1.515,.17,graph,32,.04)
  if typ=="explode":
   for start,end in [(1,height(cover)-10.2),(height(cover)-1,z-length)]:
    while start<end-.35:
     cyl(x,y,start+.48,.092,min(.96,end-start),guide,8,0);start+=1.8
c=b.data.cameras.new('Ortho')
cam=b.data.objects.new('Camera',c);scene.collection.objects.link(cam);scene.camera=cam;c.type='ORTHO';c.clip_end=900
def lookat(direction,center,scale,roll=0):
 dir=Vector(direction).normalized()
 cam.location=Vector(center)+dir*200
 cam.rotation_euler=(dir.to_track_quat('Z','Y').to_matrix() @ Matrix.Rotation(roll,3,'Z')).to_euler()
 c.ortho_scale=scale
if typ=='explode':
 for lamp in [o for o in scene.objects if o.type=='LIGHT']:
  lamp.location.z+=65;lamp.data.energy*=2.4
  lamp.rotation_euler=(Vector((0,0,39))-lamp.location).to_track_quat('-Z','Y').to_euler()
 light("Board fill", (-55,44,28),37000,42,(1,1,1))
 scene.render.resolution_y=int(1.88*res)
 lookat((.56,.85,.477),(0,0,44),111.5)
elif typ=='front':
 scene.render.resolution_y=int(.42*res)
 lookat((0,1,.001),(0,0,2.9),47)
elif typ=='top':
 cam.location=(0,0,190);cam.rotation_euler=(0,0,0);c.ortho_scale=46
else:
 lookat((.54,.76,1.27),(0,0,3 if typ=='hero' else 5.5),59)
scene.render.filepath=str(here/'generated'/(typ+'.png'))
b.ops.render.render(write_still=True)
