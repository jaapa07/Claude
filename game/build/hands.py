# pose das mãos. base: x=mindinho->indicador, y=direção dos dedos, z=x×y (direita: palma; esquerda: dorso)
def basis(x,y): x,y=Vector(x).normalized(),Vector(y); y=(y-x*x.dot(y)).normalized(); return Matrix((x,y,x.cross(y))).transposed()
g=(1.05,1.15,.7)
rh=hand('right',(.040,-.128,-.052),basis((-.05,.30,.95),(-.10,.97,-.22)),dict(index=(.42,.55,.35),middle=g,ring=g,pinky=(1.1,1.15,.7)),[('metacarpal','fw',.75),('phalanx-proximal','fw',.35),('phalanx-proximal','pn',.45),('phalanx-distal','pn',.35)],name='rhand')
g=(1.0,1.05,.65)
lh=hand('left',(-.079,.262,.016),basis((.14,.97,.1),(.93,-.1,-.12)),dict(index=g,middle=g,ring=g,pinky=g),[('metacarpal','fw',.35),('phalanx-proximal','fw',.2)],name='lhand')
sleeve((.047,-.142,-.056),(.17,-.50,-.24),.036,.060,'rsleeve'); sleeve((-.092,.258,.014),(-.30,-.10,-.22),.036,.060,'lsleeve')
if len(sys.argv)>4 and sys.argv[4]=='look':
    exec(open(os.path.dirname(os.path.abspath(__file__))+'/preview.py').read())
    for m in bpy.data.materials:
        m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; k=KIND.get(m.name,dict(col=(.05,.05,.045) if m.name=='glove' else (.10,.10,.07),rough=.8,metal=0)); b.inputs['Base Color'].default_value=(*k['col'],1); b.inputs['Roughness'].default_value=k['rough']; b.inputs['Metallic'].default_value=k['metal']
    for n,g in PART:
        off=dict(gun=(9,0,0),mag=(9,0,0),sight=(9,0,0),drone=(3,0,0),rotor=(3,0,0),kami=(4.4,0,0),heavy=(6.2,0,0),barrel=(12,0,0),ammo=(12.6,0,0),med=(13.1,0,0),nade=(13.4,0,.06)).get(n,(0,0,0))
        for o in g: o.matrix_world=Matrix.Translation(off)@o.matrix_world
    preview([((-.62,.05,.16),(0,.07,0),32),((4.9,1.0,.35),(4.4,0,0),50),((7.6,2.0,.5),(6.2,0,-.05),50),((12.6,-2.1,.9),(12.65,0,.3),50)],W+'/look',760,500); sys.exit()

# ================= materiais procedurais assados em atlas
TX=os.path.abspath(sys.argv[4]); sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=12; sc.render.bake.margin=6
IM={k:bpy.data.images.load(f'{TX}/{f}') for k,f in dict(gc='denim_fabric_06__baseColor.jpg',gn='denim_fabric_06__normalOpenGL.jpg',lc='brown_leather__baseColor.jpg',ln='brown_leather__normalOpenGL.jpg').items()}
for k in('gn','ln'): IM[k].colorspace_settings.name='Non-Color'
OUT={}; which=sys.argv[5]
def build(m):
    n=m.name; k=KIND.get(n); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; N.clear(); new=N.new
    def math_(op,a,b=None,c=None):
        q=new('ShaderNodeMath'); q.operation=op
        for i,v in enumerate((a,b,c)):
            if v is None: continue
            if isinstance(v,(int,float)): q.inputs[i].default_value=v
            else: L.new(v,q.inputs[i])
        return q.outputs[0]
    def mix(f,a,b):
        q=new('ShaderNodeMix'); q.data_type='RGBA'; L.new(f,q.inputs[0]) if not isinstance(f,(int,float)) else setattr(q.inputs[0],'default_value',f)
        for i,v in((6,a),(7,b)):
            if isinstance(v,tuple): q.inputs[i].default_value=(*v,1)
            else: L.new(v,q.inputs[i])
        return q.outputs[2]
    tc=new('ShaderNodeTexCoord').outputs['Object']
    def noise_(s,d=6,r=.6,st=None):
        q=new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=s; q.inputs['Detail'].default_value=d; q.inputs['Roughness'].default_value=r
        v=tc
        if st: mp=new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=st; L.new(tc,mp.inputs[0]); v=mp.outputs[0]
        L.new(v,q.inputs['Vector']); return q.outputs[0]
    S=.25 if which in('drone','props') else 1
    geo=new('ShaderNodeNewGeometry'); bv=new('ShaderNodeBevel'); bv.samples=8; bv.inputs[0].default_value=.0016/S
    dt=new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; L.new(bv.outputs[0],dt.inputs[0]); L.new(geo.outputs['Normal'],dt.inputs[1])
    edge=math_('MULTIPLY',math_('SUBTRACT',1,dt.outputs['Value']),7)
    ao=new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.02/S; ao.samples=8; cav=ao.outputs['AO']
    big=noise_(28*S); fine=noise_(420*S,3); scr=noise_(90*S,4,.7,(1,.06,1))
    bump=new('ShaderNodeBump'); bump.inputs['Distance'].default_value=.0004/S
    if k:
        w=math_('MULTIPLY',math_('SMOOTH_MIN',edge,1,.2),math_('MULTIPLY',math_('MAXIMUM',math_('SUBTRACT',big,.36),0),4)); w=math_('MINIMUM',math_('MULTIPLY',w,k['wear']*1.6),1)
        sc_=math_('MULTIPLY',math_('MAXIMUM',math_('SUBTRACT',scr,.63),0),4*k['wear']); w=math_('MINIMUM',math_('ADD',w,sc_),1)
        c1=tuple(x*1.35 for x in k['col']); c0=tuple(x*.75 for x in k['col']); col=mix(big,c0,c1); col=mix(w,col,k['wc'])
        dust=math_('MULTIPLY',math_('MULTIPLY',math_('SUBTRACT',1,cav),noise_(60*S)),.9 if not k['emit'] else 0); col=mix(math_('MINIMUM',dust,.6),col,(.13,.105,.075))
        ro=math_('ADD',k['rough'],math_('MULTIPLY',math_('SUBTRACT',big,.5),.45)); ro=math_('ADD',ro,math_('MULTIPLY',math_('SUBTRACT',scr,.5),.25)); ro=math_('ADD',ro,math_('MULTIPLY',dust,.4)); ro=math_('SUBTRACT',ro,math_('MULTIPLY',w,.12))
        me_=math_('ADD',math_('MULTIPLY',k['metal'],math_('SUBTRACT',1,w)),math_('MULTIPLY',w,k['wm'])); me_=math_('SUBTRACT',me_,dust)
        bump.inputs['Strength'].default_value=.5 if k['grain'] else .12; L.new(fine,bump.inputs['Height']); L.new(bv.outputs[0],bump.inputs['Normal']); nrm=bump.outputs[0]
    else:
        def tx(i,s): 
            q=new('ShaderNodeTexImage'); q.image=IM[i]; q.projection='BOX'; q.projection_blend=.3; mp=new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(s,s,s); L.new(tc,mp.inputs[0]); L.new(mp.outputs[0],q.inputs[0]); return q.outputs[0]
        gl=n=='glove'; s=9 if gl else 4.5; base=tx('gc',s); hv=new('ShaderNodeHueSaturation'); hv.inputs['Saturation'].default_value=.25; hv.inputs['Value'].default_value=1.7 if gl else 3.0; L.new(base,hv.inputs['Color'])
        tint=new('ShaderNodeMix'); tint.data_type='RGBA'; tint.blend_type='MULTIPLY'; tint.inputs[0].default_value=1; L.new(hv.outputs[0],tint.inputs[6]); tint.inputs[7].default_value=(1,.97,.86,1) if gl else (1.35,1.25,.78,1); col=tint.outputs[2]
        if gl:   # painel de couro sintético na palma / dorso
            f=math_('MULTIPLY',math_('MAXIMUM',math_('SUBTRACT',noise_(14,2),.5),0),14); f=math_('MINIMUM',f,1); col=mix(f,col,(.030,.028,.025))
        else:
            cam=noise_(22,2,.5); f=math_('MINIMUM',math_('MULTIPLY',math_('MAXIMUM',math_('SUBTRACT',cam,.54),0),22),1); dk=new('ShaderNodeMix'); dk.data_type='RGBA'; dk.blend_type='MULTIPLY'; L.new(f,dk.inputs[0]); L.new(col,dk.inputs[6]); dk.inputs[7].default_value=(.42,.44,.36,1); col=dk.outputs[2]
        dust=math_('MULTIPLY',noise_(18),.35); col=mix(dust,col,(.12,.10,.075)); ro=math_('ADD',.72,math_('MULTIPLY',big,.25)); me_=0
        bw=new('ShaderNodeRGBToBW'); L.new(tx('gn',s),bw.inputs[0]); h=math_('ADD',math_('MULTIPLY',base,1.0) if False else noise_(900,2,.5),math_('MULTIPLY',noise_(75,4),2.5)); bump.inputs['Strength'].default_value=.55; bump.inputs['Distance'].default_value=.0011; L.new(h,bump.inputs['Height']); nrm=bump.outputs[0]
    em=new('ShaderNodeEmission'); o=new('ShaderNodeOutputMaterial'); cmb=new('ShaderNodeCombineColor'); aob=new('ShaderNodeAmbientOcclusion'); aob.inputs['Distance'].default_value=.05/S; aob.samples=16; L.new(aob.outputs['AO'],cmb.inputs[0])
    for i,v in((1,ro),(2,me_)):
        if isinstance(v,(int,float)): cmb.inputs[i].default_value=v
        else: L.new(math_('MINIMUM',math_('MAXIMUM',v,.04 if i==1 else 0),1),cmb.inputs[i])
    df=new('ShaderNodeBsdfDiffuse'); L.new(nrm,df.inputs['Normal'])
    ti=new('ShaderNodeTexImage'); OUT[n]=dict(em=em,o=o,col=col,orm=cmb.outputs[0],df=df,ti=ti,L=L,N=N)
for m in bpy.data.materials: build(m)
def atlas(name,parts,res):
    obs=[]
    for pn,g in parts:
        bpy.ops.object.select_all(action='DESELECT')
        for o in g: o.select_set(True)
        bpy.context.view_layer.objects.active=g[0]; bpy.ops.object.convert(target='MESH')
        if len(g)>1: bpy.ops.object.join()
        o=bpy.context.object; o.name=pn; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); obs.append(o)
        while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='uv')
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=0); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(shape_method='AABB',margin_method='FRACTION',margin=.0015); bpy.ops.object.mode_set(mode='OBJECT')
    for ps in('c','r','n'):
        im=bpy.data.images.new(name+ps,res,res,alpha=False); im.colorspace_settings.name='sRGB' if ps=='c' else 'Non-Color'
        for d in OUT.values():
            d['ti'].image=im; d['N'].active=d['ti']; 
            if ps=='n': d['L'].new(d['df'].outputs[0],d['o'].inputs[0])
            else: d['L'].new(d['col'] if ps=='c' else d['orm'],d['em'].inputs[0]); d['L'].new(d['em'].outputs[0],d['o'].inputs[0])
        bpy.ops.object.bake(type='NORMAL' if ps=='n' else 'EMIT',use_clear=True); im.filepath_raw=f'{W}/{name}_{ps}.png'; im.file_format='PNG'; im.save()
    print('ATLAS',name,[sum(len(p.vertices)-2 for p in o.data.polygons) for o in obs],flush=True); return obs
P=dict(PART)
JOBS=dict(gun=('gun','mag','sight'),shot=('sgun','spump'),drone=('drone','rotor','kami','heavy'),props=('barrel','ammo','med','nade'),arm=None)
if which=='arm': obs=atlas('arm',[('rarm',[rh,bpy.data.objects['rsleeve']]),('larm',[lh,bpy.data.objects['lsleeve']])],RES)
else: obs=atlas(which,[(k,P[k]) for k in JOBS[which]],RES)
mm=bpy.data.materials.new(which)
for o in obs: o.data.materials.clear(); o.data.materials.append(mm)
for o in obs:
    for p in o.data.polygons: p.material_index=0
bpy.ops.export_scene.gltf(filepath=f'{W}/{which}.glb',export_format='GLB',use_selection=True,export_yup=True)
