import bpy,mathutils as M,math,os
V=M.Vector
s=bpy.context.scene;s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=176;s.render.resolution_percentage=100;s.cycles.samples=14;s.render.use_persistent_data=True
cam=s.camera;cam.data.ortho_scale=3.25
s.frame_set(1)
get=bpy.data.objects.get
root=get('Cabeca').parent
h=int(os.environ['H'])
def rgb(n):
 return tuple((v/255)**2.2 for v in bytes.fromhex(n))+(1.,)
def setmat(m,n,e):
 m.use_nodes=True;b=m.node_tree.nodes.get('Principled BSDF')
 if b:
  b.inputs['Base Color'].default_value=rgb(n);b.inputs['Metallic'].default_value=.35;b.inputs['Roughness'].default_value=.3
  b.inputs['Emission Color'].default_value=rgb(n);b.inputs['Emission Strength'].default_value=e
 return m
A,B,C=['1957b9 19e5ff bfffff','b62039 ff6c11 ffea67','135964 22f5a3 d6ff84'][h].split()
pa=[setmat(bpy.data.materials.new('Asa'+str(j)),n,e) for j,(n,e) in enumerate([(A,.25),(B,.68),(C,1.3),('ffbd39',.3)])]
for name,col in [('Cabelo',B),('Mechas',C),('Raiz',A),('Sol','f9faff'),('Acafrao',A),('Marinho',A),('Petroleo',A),('Turquesa','ffbf29'),('Lima',C),('Ouro','ffcc42'),('Couro','281c41')]:
 m=bpy.data.materials.get(name)
 if m:setmat(m,col,.24)
def leaf(a,b,r,i,parent=root):
 a,b=V(a),V(b);v=b-a;m=a+v*.44;u=V((v.z,0,-v.x)).normalized()*r
 vs=[a,m+u,b,m-u,m+V((0,-r*.86,0)),m+V((0,r*.86,0))]
 fs=[(k,(k+1)%4,j) for j in [4,5] for k in range(4)]
 mesh=bpy.data.meshes.new('Prisma');mesh.from_pydata(vs,[],fs);mesh.update()
 ob=bpy.data.objects.new('Pluma',mesh);s.collection.objects.link(ob);ob.parent=parent
 for p in pa:mesh.materials.append(p)
 for k,f in enumerate(mesh.polygons):f.material_index=[0,i,2,1][k%4]
for sign in [-1,1]:
 for j in range(6):
  x,z=[[(.77,2.05),(1.03,1.77),(1.22,1.42),(1.05,1.08),(.88,.84),(.72,.55)],[(.93,2.1),(1.22,1.94),(1.32,1.63),(1.2,1.31),(1.03,1.03),(.95,.6)],[(1.24,1.84),(1.36,1.55),(1.28,1.23),(1.16,.95),(.91,.68),(.71,.39)]][h][j]
  leaf((sign*.16,.18,.88),(sign*x,.42+j*.03,z),.142,1 if j%2 else 3)
  leaf((sign*.2,.13,.84),(sign*x*.77,.19,z*.84),.096,0)
 leaf((sign*.32,-.19,1.68),(sign*.62,-.12,2.25),.094,3)
 leaf((sign*.18,-.29,1.07),(sign*.53,-.24,1.23),.094,3)
leaf((0,-.47,1.62),(0,-.44,1.97),.098,3)
def render(i):
 for j in range(8):
  a=math.pi*j/4;cam.location=(7*math.sin(a),-7*math.cos(a),4.8);cam.rotation_euler=(V((0,0,1.12))-cam.location).to_track_quat('-Z','Y').to_euler()
  s.render.filepath=os.path.abspath('formas/%d%d_%02d.png'%(h,j,i));bpy.ops.render.render(write_still=True)
for i,f in enumerate([1,4,6,14,16]):
 s.frame_set(f);render(i)
s.frame_set(1)
for ob in [root,get('Cabeca')]+[get(n+str(i)) for n in ['Perna','Braco'] for i in (-1,1)]:ob.animation_data_clear()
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
 render(i+5)
