# render de checagem: preview(cams, nome)
import numpy as np
def preview(shots,out,rx=640,ry=480,spp=24):
    sc.render.engine='CYCLES'; sc.cycles.samples=spp; sc.cycles.use_denoising=True; sc.render.resolution_x=rx; sc.render.resolution_y=ry; sc.view_settings.view_transform='AgX'
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.6,.7,1); w.node_tree.nodes['Background'].inputs[1].default_value=.8
    l=bpy.data.lights.new('s','SUN'); l.energy=5; lo=bpy.data.objects.new('s',l); CO.objects.link(lo); lo.rotation_euler=(.7,.5,0)
    c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); CO.objects.link(co); sc.camera=co; c.clip_start=.005
    for i,(p,t,lens) in enumerate(shots):
        co.location=p; co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); c.lens=lens; sc.render.filepath=f'{out}{i}.png'; bpy.ops.render.render(write_still=True)
