"""Luz do parque no Cycles. uso: python bake.py <trabalho> <texturas> amb|sol|junta|pano|ref [res] [amostras] [vista]
amb: céu + rebatidos (cor); sol: visibilidade direta do sol, para sombras distantes; pano: reflexo 360"""
import bpy,json,sys,os,math,numpy as np; from mathutils import Vector,Matrix,Euler
W,T,mode=os.path.abspath(sys.argv[1]),os.path.abspath(sys.argv[2]),sys.argv[3]; res=int(sys.argv[4]) if len(sys.argv)>4 else 1024; spp=int(sys.argv[5]) if len(sys.argv)>5 else 32
SUN=(-.50,-.46,.734); SUNC=(1,.93,.82); SUNI=21.
if mode=='junta':
    import pyoidn as o; from PIL import Image
    a=np.ascontiguousarray(np.load(W+'/amb.npy').astype('f4')); d=o.Device(); d.commit(); n=a.shape[0]; out=np.zeros_like(a); f=o.Filter(d,'RTLightmap'); f.set_image('color',a,o.OIDN_FORMAT_FLOAT3,n,n); f.set_image('output',out,o.OIDN_FORMAT_FLOAT3,n,n); f.commit(); f.execute()
    E=np.clip(out,0,None)*math.pi; m=a.sum(2)>0; mx=float(np.percentile(E[m],99.9)); print('E media',E[m].mean(0),'max',mx); s=np.clip(E/mx,0,1); s=np.where(s<=.0031308,s*12.92,1.055*s**(1/2.4)-.055); Image.fromarray((s*255+np.random.rand(*s.shape)*.98).clip(0,255).astype('u1')[::-1]).save(W+'/lm.webp',quality=92,method=5)
    s=np.load(W+'/sol.npy')[...,0]*math.pi; k=SUNI; print('sol',np.percentile(s,99.5)); Image.fromarray((np.clip(s/k,0,1)*255).astype('u1')[::-1]).save(W+'/sol.webp',quality=80,method=5); json.dump(dict(max=mx,sun=SUN,sunc=SUNC,suni=SUNI,avg=float(E[m].mean())),open(W+'/light.json','w')); sys.exit()
bpy.ops.wm.open_mainfile(filepath=W+'/park.blend'); sc=bpy.context.scene; lv=bpy.data.objects['level']; J=json.load(open(W+'/park.json')); M=json.load(open(T+'/mats.json')); M.update(leaf=dict(tex='folhas'),fabric=dict(color=[.75,.72,.66]),tube=dict(color=[.8,.3,.1]))
with bpy.data.libraries.load(W+'/props.blend') as (a,b): b.objects=[n for n in a.objects]
PR={o.name:o for o in b.objects}
for k,l in J['ins'].items():
    if k=='grass': continue
    for i,q in enumerate(l):
        n=f'palm{i%2}' if k=='palm' else k; o=bpy.data.objects.new(k,PR[n].data); sc.collection.objects.link(o); o.matrix_world=Matrix.Translation(q[:3])@Matrix.Rotation(q[3],4,'Z')@Matrix.Scale(q[4],4)
# água só nas vistas de conferência
r=sc.render; r.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=False; c.max_bounces=5; c.diffuse_bounces=4; c.transparent_max_bounces=12; c.sample_clamp_indirect=6; c.caustics_reflective=c.caustics_refractive=False
for m in bpy.data.materials:
    k=m.name.split('.')[0]; q=M.get(k,{}); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; N.clear(); L=nt.links; o=N.new('ShaderNodeOutputMaterial'); uv=N.new('ShaderNodeUVMap'); uv.uv_map='UV0'; al=None
    def tex(s,cs): t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f"{T}/{q['tex']}{s}.webp",check_existing=True); t.image.colorspace_settings.name=cs; L.new(uv.outputs[0],t.inputs[0]); return t
    if 'tex' in q: t=tex('_c','sRGB'); mx=N.new('ShaderNodeVectorMath'); mx.operation='MULTIPLY'; L.new(t.outputs[0],mx.inputs[0]); mx.inputs[1].default_value=q.get('tint',[1,1,1]); col=mx.outputs[0]; al=t.outputs[1] if k=='leaf' else None
    else: g=N.new('ShaderNodeRGB'); g.outputs[0].default_value=(*q.get('color',[.5,.5,.5]),1); col=g.outputs[0]
    if mode in('amb','sol'):
        b=N.new('ShaderNodeBsdfDiffuse'); L.new(col,b.inputs[0]); 
        if mode=='sol': b.inputs[0].default_value=(1,1,1,1)
    else: b=N.new('ShaderNodeBsdfPrincipled'); L.new(col,b.inputs['Base Color']); b.inputs['Roughness'].default_value=q.get('rough',.75)
    s=b.outputs[0]
    if al: tr=N.new('ShaderNodeBsdfTransparent'); mi=N.new('ShaderNodeMixShader'); mt=N.new('ShaderNodeMath'); mt.operation='GREATER_THAN'; mt.inputs[1].default_value=.4; L.new(al,mt.inputs[0]); L.new(mt.outputs[0],mi.inputs[0]); L.new(tr.outputs[0],mi.inputs[1]); L.new(s,mi.inputs[2]); s=mi.outputs[0]
    L.new(s,o.inputs[0])
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; N=w.node_tree.nodes; L=w.node_tree.links; N.clear(); im=bpy.data.images.load(os.path.dirname(os.path.abspath(__file__))+'/sky_src.exr'); p=np.empty(len(im.pixels),'f'); im.pixels.foreach_get(p); p=p.reshape(im.size[1],im.size[0],4); lum=p[...,:3].sum(2); iy,ix=np.unravel_index(lum.argmax(),lum.shape); print('sol no HDRI elev',(iy/im.size[1]-.5)*180)
p[...,:3]*=np.minimum(1,14/np.maximum(lum,1e-6))[...,None]; im.pixels.foreach_set(p.ravel()); im.update(); e=N.new('ShaderNodeTexEnvironment'); e.image=im; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); L.new(tc.outputs[0],mp.inputs[0]); L.new(mp.outputs[0],e.inputs[0]); mp.inputs['Rotation'].default_value[2]=(math.atan2(SUN[1],-SUN[0])+math.pi)-ix/im.size[0]*2*math.pi+math.pi; mp.inputs['Rotation'].default_value[2]-=math.pi if False else 0
bg=N.new('ShaderNodeBackground'); SK=2.6; bg.inputs[1].default_value=0 if mode=='sol' else SK; L.new(e.outputs[0],bg.inputs[0]); o=N.new('ShaderNodeOutputWorld'); L.new(bg.outputs[0],o.inputs[0]); print('ceu',p[...,:3].mean((0,1))*SK,flush=True)
l=bpy.data.lights.new('sol','SUN'); so=bpy.data.objects.new('sol',l); sc.collection.objects.link(so); so.rotation_euler=Vector([-x for x in SUN]).to_track_quat('-Z','Y').to_euler(); l.energy=SUNI; l.color=(1,1,1) if mode=='sol' else SUNC; l.angle=.0093
if mode in('amb','sol'):
    img=bpy.data.images.new('b',res,res,alpha=False,float_buffer=True); img.colorspace_settings.name='Non-Color'
    for m in lv.data.materials: t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=img; m.node_tree.nodes.active=t
    lv.data.uv_layers.active=lv.data.uv_layers['UV1']; bpy.ops.object.select_all(action='DESELECT'); lv.select_set(True); bpy.context.view_layer.objects.active=lv
    def go(pf): bpy.ops.object.bake(type='DIFFUSE',pass_filter=pf,margin=4,margin_type='EXTEND',use_clear=True); a=np.empty(res*res*4,'f'); img.pixels.foreach_get(a); return a.reshape(res,res,4)[...,:3].copy()
    if mode=='sol': a=go({'DIRECT'})
    else: a=go({'INDIRECT'}); so.hide_render=True; a=a+go({'DIRECT'})   # rebatidos (céu+sol) + céu direto
    np.save(W+f'/{mode}.npy',a.astype('f2')); print('OK',mode,a.mean(),flush=True)
else:
    wm=bpy.data.meshes.new('agua'); [None]; 
    def sheetw(P): m=bpy.data.meshes.new('a'); m.from_pydata([(x,y,0) for x,y in P],[],[list(range(len(P)))]); o=bpy.data.objects.new('a',m); sc.collection.objects.link(o); g=bpy.data.materials.new('a'); g.use_nodes=True; b=g.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.10,.55,.62,1); b.inputs['Roughness'].default_value=.03; b.inputs['Alpha'].default_value=.45; m.materials.append(g)
    sheetw(J['lag']); cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; c.use_denoising=True
    if mode=='pano': cam.type='PANO'; cam.panorama_type='EQUIRECTANGULAR'; co.location=(3,-1,2.2); co.rotation_euler=(math.pi/2,0,0); r.resolution_x=2*res; r.resolution_y=res; r.image_settings.file_format='HDR'; r.filepath=W+'/pano.hdr'; sc.view_settings.view_transform='Raw'
    else:
        A,B=[((-22,-21,7),(6,6,1)),((-26,-3,1.7),(10,5,1.5)),((6,-16,1.7),(24,18,5)),((2,-46,30),(0,2,0))][int(sys.argv[6]) if len(sys.argv)>6 else 0]; co.location=A; co.rotation_euler=(Vector(B)-Vector(A)).to_track_quat('-Z','Y').to_euler(); cam.lens=22; cam.clip_end=500; r.resolution_x=res; r.resolution_y=res*9//16; r.image_settings.file_format='PNG'; r.filepath=W+f'/ref{sys.argv[6] if len(sys.argv)>6 else 0}.png'; sc.view_settings.view_transform='AgX'; sc.view_settings.exposure=-1.8
    bpy.ops.render.render(write_still=True)
