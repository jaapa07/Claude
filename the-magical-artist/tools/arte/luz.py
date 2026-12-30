"""Luz assada no Blender (Cycles): quanto de céu cada ponto do personagem enxerga e que cor as partes vizinhas rebatem nele.
Precisa do módulo bpy (pip install bpy). uso: python luz.py <modelo.glb> <saida.npz> [lado=1024] [amostras=96] [material principal]
Quem usa o resultado é o realca.py."""
import os, sys
import bpy
import numpy as np

glb, sai = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 1024; AM = int(sys.argv[4]) if len(sys.argv) > 4 else 96
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=glb); C = bpy.context; S = C.scene
for o in list(bpy.data.objects):
    if o.type == 'ARMATURE': o.data.pose_position = 'REST'; o.animation_data_clear()
    if o.type == 'MESH' and not o.material_slots: bpy.data.objects.remove(o)                                  # desenho que o importador usa para os ossos
corpo = max((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: len(o.data.polygons)); qual = sys.argv[5] if len(sys.argv) > 5 else corpo.material_slots[0].material.name

def imagem(n, l): i = bpy.data.images.new(n, l, l, alpha=False, float_buffer=True); i.colorspace_settings.name = 'Non-Color'; return i
alvo = imagem('alvo', N); lixo = imagem('lixo', 16)
for s in corpo.material_slots:
    m = s.material; m.use_nodes = True; t = m.node_tree; tex = next((n.image for n in t.nodes if n.type == 'TEX_IMAGE' and n.image), None); t.nodes.clear()
    sa, d, e = t.nodes.new('ShaderNodeOutputMaterial'), t.nodes.new('ShaderNodeBsdfDiffuse'), t.nodes.new('ShaderNodeTexImage'); t.links.new(d.outputs[0], sa.inputs[0])
    if tex is None:                                                                                           # a pintura fica ao lado do modelo
        base = os.path.splitext(glb)[0]; arq = base + ('_cor.png' if m.name == qual else '_rosto.png'); tex = bpy.data.images.load(arq) if os.path.exists(arq) else None
    if tex: i = t.nodes.new('ShaderNodeTexImage'); i.image = tex; t.links.new(i.outputs[0], d.inputs[0])
    else: d.inputs[0].default_value = (.5, .5, .5, 1)
    e.image = alvo if m.name == qual else lixo; t.nodes.active = e; e.select = True

w = bpy.data.worlds.new('ceu'); S.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); so, bg, tc, sp, rp = (t.nodes.new(n) for n in ('ShaderNodeOutputWorld', 'ShaderNodeBackground', 'ShaderNodeTexCoord', 'ShaderNodeSeparateXYZ', 'ShaderNodeValToRGB'))
e = rp.color_ramp.elements; e[0].position = .0; e[0].color = (.30, .26, .30, 1); e[1].position = 1.; e[1].color = (.90, .95, 1.0, 1); q = rp.color_ramp.elements.new(.52); q.color = (1.0, .84, .70, 1)       # chão, horizonte dourado, céu
mp = t.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1.; t.links.new(tc.outputs['Generated'], sp.inputs[0]); t.links.new(sp.outputs[2], mp.inputs[0]); t.links.new(mp.outputs[0], rp.inputs[0]); t.links.new(rp.outputs[0], bg.inputs[0]); t.links.new(bg.outputs[0], so.inputs[0])
bpy.ops.mesh.primitive_circle_add(vertices=48, radius=3., fill_type='NGON', location=(0, 0, -.004)); ch = C.object; m = bpy.data.materials.new('chao'); m.use_nodes = True; m.node_tree.nodes.clear(); a, b = m.node_tree.nodes.new('ShaderNodeOutputMaterial'), m.node_tree.nodes.new('ShaderNodeBsdfDiffuse'); b.inputs[0].default_value = (.42, .36, .34, 1); m.node_tree.links.new(b.outputs[0], a.inputs[0]); ch.data.materials.append(m)

S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = AM; S.cycles.diffuse_bounces = 3; S.cycles.max_bounces = 3; S.cycles.use_denoising = False; S.render.bake.margin = 6; S.render.bake.use_selected_to_active = False
for o in bpy.data.objects: o.select_set(False)
corpo.select_set(True); C.view_layer.objects.active = corpo; r = {}
for nome, passa in (('ceu', {'DIRECT'}), ('rebate', {'INDIRECT'})):
    bpy.ops.object.bake(type='DIFFUSE', pass_filter=passa, margin=6); p = np.empty(N * N * 4, np.float32); alvo.pixels.foreach_get(p); r[nome] = p.reshape(N, N, 4)[::-1, :, :3].astype(np.float16); print(nome, 'média', r[nome].astype(float).mean((0, 1)).round(3), flush=True)
np.savez_compressed(sai, **r); print('gravou', sai)
