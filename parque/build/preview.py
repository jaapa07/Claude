import bpy,json,numpy as np,sys,math
O=sys.argv[1]; back=len(sys.argv)>3; R=json.load(open(O+'/raw.json')); B=open(O+'/raw.bin','rb').read(); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def mat(n,img=None,col=(.05,.2,.5),alpha=False,ro=.5):
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=ro; b.inputs['Base Color'].default_value=(*col,1)
    if img: t=N.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img); N.links.new(t.outputs[0],b.inputs['Base Color']); alpha and N.links.new(t.outputs[1],b.inputs['Alpha'])
    return m
import colorsys
for c in R['cast']:
    i=c['id']
    for n,g in c['parts'].items():
        o=g['o']; V,T=g['v'],g['t']; f=lambda k,t,s: np.frombuffer(B,t,k,s); p=f(V*3,'f4',o).reshape(-1,3); uv=f(V*2,'f4',o+24*V).reshape(-1,2); t=f(T*3,'u4',o+24*V+8*V+16*V+16*V).reshape(-1,3)
        m=bpy.data.meshes.new(n); q=np.c_[p[:,0],-p[:,2],p[:,1]]; m.from_pydata(q.tolist(),[],t.tolist()); u=m.uv_layers.new(); u.data.foreach_set('uv',uv[t.ravel()].astype('f4').ravel()); m.shade_smooth(); ob=bpy.data.objects.new(n,m); sc.collection.objects.link(ob); ob.location=((i%7-3)*1.15,(i//7)*1.6,(i//7)*.0+(.95 if i>6 else 0)); ob.rotation_euler[2]=math.pi if back else 0
        m.materials.append(mat(n,f"{O}/skin_{c['skin']}.webp",ro=.45) if n=='skin' else mat(n,f'{O}/hair{i}.png',alpha=True,ro=.6) if n=='hair' else mat(n,col=colorsys.hsv_to_rgb(i*.29%1,.75,.45),ro=.8))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.68,.85,1); w.node_tree.nodes['Background'].inputs[1].default_value=.8
l=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); l.data.energy=3; l.rotation_euler=(.8,.3,-.5); sc.collection.objects.link(l)
c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(c); sc.camera=c; c.location=(0,-9,1.6); c.rotation_euler=(math.pi/2-.02,0,0); c.data.lens=42
sc.render.engine='CYCLES'; sc.cycles.samples=16; sc.cycles.use_denoising=False; sc.render.resolution_x=1500; sc.render.resolution_y=950; sc.view_settings.view_transform='AgX'; sc.render.filepath=sys.argv[2]; bpy.ops.render.render(write_still=True)
