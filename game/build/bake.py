"""Ilumina com o Cycles. uso: python bake.py <trabalho> <texturas> <modo> [res] [amostras]
modos: sky (ceu+lampadas), sun (só rebatido do sol), merge (junta+denoise), pano (reflexo 360), ref (imagem de referencia)"""
import bpy, json, sys, os, math, numpy as np
W,T,mode=os.path.abspath(sys.argv[1]),os.path.abspath(sys.argv[2]),sys.argv[3]
res=int(sys.argv[4]) if len(sys.argv)>4 else 1024; spp=int(sys.argv[5]) if len(sys.argv)>5 else 64
SUN=(.35,-.80,.52); SUNC=(1,.76,.5); SUNI=17.
if mode=='merge':
    import pyoidn
    from PIL import Image
    a=np.load(W+'/sky.npy')+np.load(W+'/sun.npy'); a=np.ascontiguousarray(a.astype('f4'))
    m=a.sum(2)>0
    import pyoidn as o
    d=o.Device(); d.commit(); n=a.shape[0]; out=np.zeros_like(a)
    f=o.Filter(d,'RTLightmap'); f.set_image('color',a,o.OIDN_FORMAT_FLOAT3,n,n); f.set_image('output',out,o.OIDN_FORMAT_FLOAT3,n,n); f.commit(); f.execute()
    E=np.clip(out,0,None)*math.pi; mx=float(np.percentile(E[m],99.95)); print('E media',E[m].mean(0),'mediana',np.median(E[m]),'max',mx)
    s=np.clip(E/mx,0,1); s=np.where(s<=.0031308,s*12.92,1.055*s**(1/2.4)-.055)
    Image.fromarray((s*255+np.random.rand(*s.shape)*.98).clip(0,255).astype('u1')[::-1]).save(W+'/lm.webp',quality=93,method=5)
    json.dump(dict(max=mx,sun=SUN,sunc=SUNC,suni=SUNI),open(W+'/light.json','w')); sys.exit()
bpy.ops.wm.open_mainfile(filepath=W+'/level.blend'); sc=bpy.context.scene; lv=bpy.data.objects['level']; J=json.load(open(W+'/col.json')); M=json.load(open(T+'/mats.json'))
sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=False; c.max_bounces=7; c.diffuse_bounces=6; c.glossy_bounces=2; c.sample_clamp_indirect=6; c.caustics_reflective=False; c.caustics_refractive=False; c.blur_glossy=1
for m in lv.data.materials:
    k=m.name; q=M.get(k,{}); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; N.clear(); L=nt.links; o=N.new('ShaderNodeOutputMaterial')
    if k=='lamp':
        e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,.62,.3,1); e.inputs[1].default_value=0 if mode=='sun' else 70; L.new(e.outputs[0],o.inputs[0]); continue
    uv=N.new('ShaderNodeUVMap'); uv.uv_map='UV0'
    def tex(sfx,cs):
        t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(T+'/'+q['tex']+sfx+'.webp',check_existing=True); t.image.colorspace_settings.name=cs; L.new(uv.outputs[0],t.inputs[0]); return t.outputs[0]
    if 'tex' in q:
        mx=N.new('ShaderNodeVectorMath'); mx.operation='MULTIPLY'; L.new(tex('_c','sRGB'),mx.inputs[0]); mx.inputs[1].default_value=q.get('tint',[1,1,1]); col=mx.outputs[0]
    else: r=N.new('ShaderNodeRGB'); r.outputs[0].default_value=(*q.get('color',[.5,.5,.5]),1); col=r.outputs[0]
    if mode in('sky','sun'): b=N.new('ShaderNodeBsdfDiffuse'); L.new(col,b.inputs[0])
    else:
        b=N.new('ShaderNodeBsdfPrincipled'); L.new(col,b.inputs['Base Color']); b.inputs['Roughness'].default_value=q.get('rough',.7); b.inputs['Metallic'].default_value=q.get('metal',0)
        if 'tex' in q:
            nm=N.new('ShaderNodeNormalMap'); nm.uv_map='UV0'; L.new(tex('_n','Non-Color'),nm.inputs['Color']); L.new(nm.outputs[0],b.inputs['Normal'])
            sp=N.new('ShaderNodeSeparateColor'); L.new(tex('_r','Non-Color'),sp.inputs[0]); L.new(sp.outputs[1],b.inputs['Roughness'])
    L.new(b.outputs[0],o.inputs[0])
# ceu fotografado, sem o disco solar
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; N=w.node_tree.nodes; L=w.node_tree.links; N.clear()
im=bpy.data.images.load(os.path.dirname(os.path.abspath(__file__))+'/sky_src.exr'); p=np.empty(len(im.pixels),'f'); im.pixels.foreach_get(p); p=p.reshape(im.size[1],im.size[0],4)
lum=p[...,:3].sum(2); iy,ix=np.unravel_index(lum.argmax(),lum.shape); sunaz=(ix/im.size[0]-.5)*2*math.pi   # azimute em torno de Z, 0=+X? alinhado abaixo
k=np.minimum(1,9/np.maximum(lum,1e-6)); p[...,:3]*=k[...,None]; im.pixels.foreach_set(p.ravel()); im.update()
np.save(W+'/sky_pix.npy',p[...,:3])
e=N.new('ShaderNodeTexEnvironment'); e.image=im; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); L.new(tc.outputs[0],mp.inputs[0]); L.new(mp.outputs[0],e.inputs[0])
# equirect do blender: u=.5 -> +Y? direcao(u)=(-sin?..): u=(atan2(y,-x)+pi)/2pi
want=(math.atan2(SUN[1],-SUN[0])+math.pi); have=ix/im.size[0]*2*math.pi; mp.inputs['Rotation'].default_value[2]=want-have+math.pi
bg=N.new('ShaderNodeBackground'); bg.inputs[1].default_value=0 if mode=='sun' else 3.2; L.new(e.outputs[0],bg.inputs[0]); o=N.new('ShaderNodeOutputWorld'); L.new(bg.outputs[0],o.inputs[0])
print('ceu',p[...,:3].mean((0,1)),'rot',want-have)
from mathutils import Vector
def light(kind,name,loc,direc,**kw):
    l=bpy.data.lights.new(name,kind); ob=bpy.data.objects.new(name,l); sc.collection.objects.link(ob); ob.location=loc; ob.rotation_euler=Vector(direc).to_track_quat('-Z','Y').to_euler()
    for a,b in kw.items(): 
        if a=='portal': l.cycles.is_portal=True
        else: setattr(l,a,b)
    return ob
if mode!='sky': light('SUN','sol',(0,0,20),[-x for x in SUN],energy=SUNI,color=SUNC,angle=.012)
if mode!='sun':
    P=dict(shape='RECTANGLE',portal=True)
    for x in(-15,-9,-3,3,9,15): light('AREA','p',(x,-10.45,4.65),(0,1,0),size=4.4,size_y=4.3,**P)
    for x in(-9,3,15): light('AREA','p',(x,10.45,5.95),(0,-1,0),size=3.6,size_y=2.3,**P)
    light('AREA','p',(18.6,1,2.5),(-1,0,0),size=6.6,size_y=5.2,**P)
    for x,y,a in((-12,-1.25,4.2),(-3,-1.25,6.2),(7,-1.25,4.2),(-9,3.75,2.2),(-3,1.25,2.2),(11,-3.75,2.2)): light('AREA','p',(x,y,8.6),(0,0,-1),size=a,size_y=2.6,**P)
if mode in('sky','sun'):
    img=bpy.data.images.new('bake',res,res,alpha=False,float_buffer=True); img.colorspace_settings.name='Non-Color'
    for m in lv.data.materials: t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=img; m.node_tree.nodes.active=t
    lv.data.uv_layers.active=lv.data.uv_layers['UV1']; bpy.ops.object.select_all(action='DESELECT'); lv.select_set(True); bpy.context.view_layer.objects.active=lv
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'} if mode=='sky' else {'INDIRECT'},margin=6,margin_type='EXTEND',use_clear=True)
    a=np.empty(res*res*4,'f'); img.pixels.foreach_get(a); np.save(W+'/%s.npy'%mode,a.reshape(res,res,4)[...,:3]); print('OK',mode,a.mean())
else:
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; c.use_denoising=True; r=sc.render
    if mode in('pano','sky360'):
        lv.hide_render=mode=='sky360'
        if mode=='sky360': bpy.data.objects.remove(bpy.data.objects['sol'])
        cam.type='PANO'; cam.panorama_type='EQUIRECTANGULAR'; co.location=(0,-.5,2.4); co.rotation_euler=(math.pi/2,0,0); r.resolution_x=2*res; r.resolution_y=res; r.image_settings.file_format='HDR'; r.filepath=W+'/'+mode+'.hdr'; sc.view_settings.view_transform='Raw'
    else:
        cam.lens=20; co.location=(8.4,-2.4,1.7) if len(sys.argv)>6 else (-15.5,-1.5,1.7); co.rotation_euler=(math.pi/2-.02,0,(math.pi/2-.35) if len(sys.argv)>6 else -math.pi/2+.03); r.resolution_x=res; r.resolution_y=res*9//16; r.image_settings.file_format='PNG'; r.filepath=W+'/ref.png'; sc.view_settings.view_transform='AgX'; sc.view_settings.exposure=.3
    bpy.ops.render.render(write_still=True)
