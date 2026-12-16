import bpy as bpy,mathutils as M,math,os
s=bpy.context.scene;s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=176;s.render.resolution_percentage=100;s.cycles.samples=24;s.render.use_persistent_data=True
cam=s.camera;cam.data.ortho_scale=2.8
s.frame_set(1)
get=bpy.data.objects.get
root=get('Cabeca').parent
for ob in [root,get('Cabeca')]+[get(n+str(i)) for n in ['Perna','Braco'] for i in (-1,1)]:ob.animation_data_clear()
h=int(os.environ['H'])
# tilt, twist, left/right shoulder flexion, outward sweep, stance, lift
pose=[(-.06,-.42,-.85,.52,.26,.28,.025),(.15,.51,.34,-1.48,.04,-.46,.07),(.09,-.62,-1.52,.15,.18,.49,.1),(-.16,.14,-2.08,-2.08,.34,.12,.04),(.24,0,-1.51,-1.51,.06,.46,.075),(.32,.18,.73,.83,.26,.65,.16)]
if h==1:pose[3:5]=[(.04,-.82,-.86,.64,.44,.65,.14),(.12,.69,-.36,-1.96,.12,-.71,.19)]
if h==2:pose[3:5]=[(-.13,-.85,-.14,-.18,1.05,.39,.12),(.04,.85,-.75,-.36,1.16,-.68,.21)]
idle=(0,0,0,0,0,0,0)
def blend(a,b,t):return tuple(x*(1-t)+y*t for x,y in zip(a,b))
seq=[]
for a,b in [(pose[0],pose[1]),(pose[1],pose[2]),(pose[3],pose[4]),(idle,pose[5])]:
 seq.extend([a,blend(a,b,.46),b,blend(b,idle,.26),blend(b,idle,.70)])
for i,(lean,yaw,L,R,spread,stride,z) in enumerate(seq):
 root.rotation_euler=(lean,0,yaw);root.location.z=z;root.location.y=.69*math.sin(lean)
 get('Cabeca').rotation_euler=(-lean*.65,0,-yaw*.69)
 for k in (-1,1):
  get('Braco'+str(k)).rotation_euler=(L if k<0 else R,-k*spread,0)
  get('Perna'+str(k)).rotation_euler=(stride*k-lean,-k*.14,0)
 for j in range(8):
  a=math.pi*j/4;cam.location=(7*math.sin(a),-7*math.cos(a),4.8);cam.rotation_euler=(M.Vector((0,0,1.12))-cam.location).to_track_quat('-Z','Y').to_euler()
  s.render.filepath=os.path.abspath('poses/%d%d_%02d.png'%(h,j,i));bpy.ops.render.render(write_still=True)
