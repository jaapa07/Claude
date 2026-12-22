bpy.ops.object.select_all(action='SELECT'); bpy.context.view_layer.objects.active=OBJ[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); lv=bpy.context.object; lv.name='level'; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); me=lv.data
if 'UVMap' in me.uv_layers: me.uv_layers.remove(me.uv_layers['UVMap'])
u=me.uv_layers.new(name='UV1'); me.uv_layers.active=u; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.dissolve_degenerate(threshold=1e-5); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=0,area_weight=0,correct_aspect=False,scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
K=dict(deck=1,pool=.8,coping=.9,grass=.4,rock=.8,wood=.55,dark=.4,thatch=.7,steel=.3,white=.5); names=[m.name for m in me.materials]; w=np.ones(len(me.loops),'f'); pc=np.empty(len(me.polygons)*3,'f'); me.polygons.foreach_get('center',pc); pc=pc.reshape(-1,3)
for p,c in zip(me.polygons,pc): f=K.get(names[p.material_index],.6); f*=.45 if math.hypot(c[0]*.9,c[1])>42 else 1; w[p.loop_start:p.loop_start+p.loop_total]=f
u=me.uv_layers['UV1']; a=np.empty(len(w)*2,'f'); u.uv.foreach_get('vector',a); a=np.nan_to_num(a.reshape(-1,2)*w[:,None]).ravel(); u.uv.foreach_set('vector',a)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(shape_method='AABB',scale=True,rotate=True,margin_method='FRACTION',margin=.0005); bpy.ops.object.mode_set(mode='OBJECT')
print('TRIS',sum(len(p.vertices)-2 for p in me.polygons),{n:0 for n in names}.keys())
pts=lambda P:[[round(p.x,3),round(p.y,3)] for p in P]
json.dump(dict(lag=pts(LAG),ro=pts(RO),ri=pts(RI),rc=pts(RC),deck=pts(DO),dk=DK,slides=SL,ins=INS,fall=FALL,mush=MUSH,kiosk=KI,tower=TW,ht=HT,t2=T2,h2=H2,stairs=STAIR,bridge=BR),open(W+'/park.json','w'),separators=(',',':'))
bpy.ops.wm.save_as_mainfile(filepath=W+'/park.blend'); bpy.ops.export_scene.gltf(filepath=W+'/park.glb',export_format='GLB',use_selection=True,export_materials='EXPORT',export_yup=True)
