import bpy,sys,os,numpy as np
c=sys.argv[-1]; CL=['Breathing_Idle','Clapping','Cheering','Victory','Cheering_2']
if c!='Remy' : pass
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=f'chr/{c}.fbx')
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
ms=[o for o in bpy.data.objects if o.type=='MESH' and 'lash' not in o.name.lower() and 'lashes' not in o.name.lower()]
tot=sum(len(o.data.polygons) for o in ms); bones=[b.name for b in arm.data.bones]; bi={b:i for i,b in enumerate(bones)}
V=[];W=[];I=[];F=[];UV=[];MI=[];CLO=[];imgs=[];n=0
for o in ms:
    for m in list(o.modifiers): o.modifiers.remove(m)
    o.parent=o.parent
    hair='hair' in o.name.lower() or 'beard' in o.name.lower()
    d=o.modifiers.new('d','DECIMATE'); d.ratio=min(1,(2600/tot)*(1.0 if not hair else .7)); 
    t=o.modifiers.new('t','TRIANGULATE')
    ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=ev.to_mesh()
    M=np.array(arm.matrix_world.inverted()@o.matrix_world); v=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3)@M[:3,:3].T+M[:3,3]
    w=np.zeros((len(v),4));ix=np.zeros((len(v),4),int); gn=[g.name for g in o.vertex_groups]
    for k,x in enumerate(me.vertices):
        gs=sorted([(g.weight,bi.get(gn[g.group],0)) for g in x.groups],reverse=True)[:4]
        for j,(a,b) in enumerate(gs): w[k,j]=a;ix[k,j]=b
    w/=np.maximum(w.sum(1,keepdims=True),1e-6)
    f=np.empty(len(me.polygons)*3,int); me.loops.foreach_get('vertex_index',f)
    uv=np.empty(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',uv)
    mi=np.empty(len(me.polygons),int); me.polygons.foreach_get('material_index',mi)
    loc=[]
    for m in o.data.materials:
        im=None
        for nd in m.node_tree.nodes:
            if nd.type=='BSDF_PRINCIPLED':
                s=nd.inputs['Base Color']; q=[l.from_node for l in s.links]
                while q:
                    x=q.pop(); 
                    if x.type=='TEX_IMAGE': im=x.image;break
                    q+=[l.from_node for i in x.inputs for l in i.links]
        nm=im.name if im else 'none'
        if nm not in imgs:
            imgs.append(nm)
            if im:
                im.scale(512,512); im.filepath_raw=os.path.abspath(f'crowd/{c}_{len(imgs)-1}.png'); im.file_format='PNG'; im.save()
        loc.append(imgs.index(nm))
    cl=any(s in o.name for s in ['Shirt','Hood','Sweater','Suit','Coat','Cloth','Tops'])
    V.append(v);W.append(w);I.append(ix);F.append(f.reshape(-1,3)+n);UV.append(uv.reshape(-1,3,2));MI.append(np.array(loc)[mi]);CLO.append(np.full(len(mi),2 if hair else int(cl)));n+=len(v)
R=np.array([np.array(b.matrix_local.inverted()) for b in arm.data.bones]); mw=np.array(arm.matrix_world); out={}
for a in CL:
    before=set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=f'anim/{a}.fbx'); na=[o for o in set(bpy.data.objects)-before if o.type=='ARMATURE'][0]
    act=na.animation_data.action; nf=int(min(act.frame_range[1],120)); L=[]
    for fr in range(1,nf,2):
        bpy.context.scene.frame_set(fr); L.append([mw@np.array(na.pose.bones[b].matrix)@R[i] if b in na.pose.bones else mw for i,b in enumerate(bones)])
    out['P_'+a]=np.array(L,'f4')
np.savez_compressed(f'crowd/{c}.npz',V=np.concatenate(V),W=np.concatenate(W),I=np.concatenate(I),F=np.concatenate(F),UV=np.concatenate(UV),MI=np.concatenate(MI),CLO=np.concatenate(CLO),nimg=len(imgs),**out)
print('OK',c,n,sum(len(f) for f in F),imgs)
