# Modela e renderiza as peças 3D da aldeia no Blender (módulo bpy) e monta assets/pecas.webp.
# Uso, dentro de v2/: python tools/make_pecas.py <pasta temporária> [peça ...]   (pip install bpy pillow)
# Cada peça vira uma célula de 256 px, com a base centralizada perto do rodapé da célula.
import bpy, math, random, sys, os
from mathutils import Vector
OUT = sys.argv[1]; ONLY = sys.argv[2:]
NAMES = ['iara', 'fogueira', 'boneco', 'ponte', 'pilar', 'pilarq', 'toco', 'cerca', 'espinho', 'monte', 'canoa', 'pedestal0', 'pedestal1', 'pedestal2', 'seixos', 'tufo']
C = lambda h: tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4)) + (1,)
mats = {}
def mat(h, rough=.65, emit=0, var=.0, sss=0, trans=0, bump=0, scale=6):
    k = (h, rough, emit, var, sss, trans, bump, scale)
    if k in mats: return mats[k]
    m = bpy.data.materials.new(h); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = C(h); b.inputs['Roughness'].default_value = rough
    if emit: b.inputs['Emission Color'].default_value = C(h); b.inputs['Emission Strength'].default_value = emit
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.3, .4, .6)
    if trans: b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = 1.25
    if var or bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 4
        g = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(g.outputs['Object'], n.inputs['Vector'])
        if var:
            r = nt.nodes.new('ShaderNodeValToRGB'); c = C(h)
            r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65
            r.color_ramp.elements[0].color = tuple(v * (1 - var) for v in c[:3]) + (1,)
            r.color_ramp.elements[1].color = tuple(min(1, v * (1 + var)) for v in c[:3]) + (1,)
            nt.links.new(n.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
        if bump:
            u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump
            nt.links.new(n.outputs['Fac'], u.inputs['Height']); nt.links.new(u.outputs['Normal'], b.inputs['Normal'])
    mats[k] = m; return m
def fin(o, m, bevel=0, sub=0, smooth=True, disp=0, dscale=.5):
    o.data.materials.append(m)
    if bevel: x = o.modifiers.new('b', 'BEVEL'); x.width = bevel; x.segments = 3
    if sub: x = o.modifiers.new('s', 'SUBSURF'); x.levels = x.render_levels = sub
    if disp:
        t = bpy.data.textures.new('n', 'CLOUDS'); t.noise_scale = dscale
        x = o.modifiers.new('d', 'DISPLACE'); x.texture = t; x.strength = disp; x.texture_coords = 'GLOBAL'
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o
def ball(p, r, m, s=(1, 1, 1), rot=(0, 0, 0), disp=0, dscale=.5):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r, location=p, rotation=rot); o = bpy.context.object; o.scale = s
    return fin(o, m, disp=disp, dscale=dscale)
def box(p, s, m, rot=(0, 0, 0), bevel=.03, disp=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return fin(o, m, bevel=bevel, sub=2 if disp else 0, smooth=bool(disp), disp=disp)
def cone(p, r1, r2, h, m, rot=(0, 0, 0), v=40, bevel=0, smooth=True):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r1, radius2=r2, depth=h, location=p, rotation=rot); o = bpy.context.object
    return fin(o, m, bevel=bevel, smooth=smooth)
def bar(a, b, r, m, v=16):
    a, b = Vector(a), Vector(b); d = b - a
    return cone((a + b) / 2, r, r, d.length, m, rot=d.to_track_quat('Z', 'Y').to_euler(), v=v)
def torus(p, R, r, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=p, rotation=rot, major_segments=48); return fin(bpy.context.object, m)
def lathe(prof, m, p=(0, 0, 0), fold=0, n=96):
    """Sólido de revolução; fold cria pregas de tecido na barra."""
    vs, fs = [], []
    for r, z, f in prof:
        for k in range(n):
            a = k / n * math.tau; q = r * (1 + fold * f * (math.sin(a * 9) * .6 + math.sin(a * 5 + 1) * .4)); vs.append((p[0] + q * math.cos(a), p[1] + q * math.sin(a), p[2] + z))
    for j in range(len(prof) - 1):
        for k in range(n): fs.append((j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k))
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('l', me); bpy.context.collection.objects.link(o)
    x = o.modifiers.new('t', 'SOLIDIFY'); x.thickness = .03
    return fin(o, m, sub=1)
snow = lambda: mat('eaf2fc', .55, sss=.25, bump=.12, scale=9)
wood = lambda: mat('8a5a35', .7, var=.35, bump=.35, scale=5)
dark = lambda: mat('5b3a26', .75, var=.3, bump=.3)
stone = lambda: mat('8d93a8', .8, var=.28, bump=.5, scale=4)
gold = lambda: mat('e8b64a', .3)
def mound(p, r, h=.35): return ball(p, r, snow(), (1, 1, h), disp=.12 * r, dscale=.5 * r)

def iara():
    robe, trim, skin, hair = mat('2f5fae', .7, var=.12), mat('f3ead6', .8, bump=.3, scale=20), mat('f3c39c', .5, sss=.2), mat('e9eefb', .45)
    lathe([(.62, 0, 1), (.58, .12, 1), (.46, .5, .7), (.34, .95, .35), (.27, 1.2, .1), (.2, 1.33, 0)], robe, fold=.09)
    lathe([(.65, 0, 1), (.63, .09, 1), (.595, .13, 1)], trim, fold=.09)
    lathe([(.52, .72, 1), (.45, .95, .8), (.33, 1.2, .3), (.2, 1.4, 0)], mat('24468a', .7, var=.1), fold=.06)   # capa curta
    lathe([(.54, .70, 1), (.525, .77, 1)], gold(), fold=.06)
    for a in range(9): ball((.27 * math.cos(a * .7), .27 * math.sin(a * .7) - .02, 1.33), .1, trim)
    ball((0, -.02, 1.68), .36, skin, (1, .94, .98))
    ball((0, .07, 1.73), .41, hair, (1.02, .95, 1.0))                                   # cabelo
    for s in (-1, 1):
        ball((s * .30, -.17, 1.62), .13, hair, (.7, .8, 1.9)); ball((s * .33, -.16, 1.36), .09, hair, (.8, .8, 1.9))
        ball((s * .135, -.335, 1.66), .058, mat('1e2c4c', .15), (.85, .4, 1.25)); ball((s * .12, -.362, 1.69), .017, mat('ffffff', .2, emit=1))
        ball((s * .21, -.30, 1.58), .055, mat('f59a8c', .7), (1, .35, .6))
    for k in range(5): ball((-.24 + k * .12, -.30 + abs(k - 2) * .035, 1.90 - abs(k - 2) * .02), .1, hair, (.95, .6, 1.15), rot=(0, (k - 2) * .25, 0))
    h = lathe([(.47, 0, 0), (.44, .1, 0), (.33, .42, 0), (.16, .72, 0), (.02, .95, 0)], robe, (0, .06, 1.86)); h.rotation_euler = (.0, 0, 0)   # gorro
    torus((0, .05, 1.90), .44, .075, trim); ball((0, .06, 2.85), .1, trim); ball((0, -.43, 1.98), .065, mat('7fe0ff', .1, emit=2.5))
    bar((-.3, -.05, 1.14), (-.45, -.32, .86), .1, robe); ball((-.46, -.36, .83), .085, skin)
    bar((.3, -.05, 1.14), (.56, -.30, 1.02), .1, robe); ball((.6, -.33, 1.02), .085, skin)
    bar((.62, -.33, 0.0), (.62, -.33, 1.95), .035, wood()); torus((.74, -.33, 1.93), .12, .024, gold(), (math.pi / 2, 0, 0))
    ball((.86, -.33, 1.66), .11, mat('ffc65a', .3, emit=9)); cone((.86, -.33, 1.80), .15, .03, .11, gold()); cone((.86, -.33, 1.52), .13, .11, .05, gold())
    for a in range(4): bar((.86 + .12 * math.cos(a * 1.57 + .78), -.33 + .12 * math.sin(a * 1.57 + .78), 1.53), (.86 + .12 * math.cos(a * 1.57 + .78), -.33 + .12 * math.sin(a * 1.57 + .78), 1.77), .012, gold(), 8)
def fogueira():
    for k in range(11):
        a = k / 11 * math.tau; ball((.72 * math.cos(a), .72 * math.sin(a), .1), .19, stone(), (1, 1, .8), (0, 0, a), .06, .2)
        if k % 2: ball((.73 * math.cos(a), .73 * math.sin(a), .22), .13, snow(), (1, 1, .45))
    for k in range(6): a = k / 6 * math.tau + .3; bar((.55 * math.cos(a), .55 * math.sin(a), .08), (-.05 * math.cos(a), -.05 * math.sin(a), .52), .085, dark())
    ball((0, 0, .08), .45, mat('ff5a1c', .5, emit=5), (1, 1, .3))
    def flame(x, y, r, h, m):
        o = lathe([(r * .5, 0, 0), (r, h * .22, 0), (r * .85, h * .45, 0), (r * .4, h * .75, 0), (.01, h, 0)], m, (0, 0, 0)); o.location = (x, y, .12); o.rotation_euler = (0, random.uniform(-.12, .12), 0)
    for x, y, r, h in ((0, .1, .30, 1.25), (-.2, 0, .2, .85), (.21, .02, .19, .75)): flame(x, y, r, h, mat('ff6a1a', .6, emit=3.2))
    for x, y, r, h in ((0, -.2, .20, .85), (-.15, -.24, .12, .5), (.15, -.24, .12, .48)): flame(x, y, r, h, mat('ffc437', .6, emit=5))
def boneco():
    s = snow(); ball((0, 0, .5), .62, s, (1, 1, .88), disp=.05); ball((0, 0, 1.24), .45, s, disp=.03); ball((0, 0, 1.83), .33, s, disp=.02)
    k = mat('20232e', .3)
    for x in (-.11, .11): ball((x, -.30, 1.92), .042, k)
    for i in range(5): ball((-.13 + i * .065, -.305, 1.73 - (.03 if i in (1, 2, 3) else 0)), .02, k)
    cone((0, -.45, 1.83), .055, .005, .34, mat('f08a2c', .5), (math.pi / 2, 0, 0))
    for z in (1.12, 1.32): ball((0, -.44, z), .04, k)
    r = mat('d8433b', .8, bump=.3, scale=20); torus((0, 0, 1.56), .29, .085, r); box((.2, -.33, 1.3), (.15, .06, .48), r, (.12, .1, 0))
    for q in (-1, 1): bar((q * .4, 0, 1.3), (q * .95, -.05, 1.68), .03, dark()); bar((q * .8, -.04, 1.58), (q * .86, -.06, 1.82), .02, dark())
    b = mat('27406f', .7); cone((0, .02, 2.13), .40, .40, .05, b, rot=(-.08, .1, 0)); cone((.02, .03, 2.32), .27, .25, .36, b, rot=(-.08, .1, 0)); torus((.01, .02, 2.18), .27, .035, mat('f2c14e', .5), (-.08, .1, 0))
def ponte():
    for y in range(5):
        if y != 3: box((random.uniform(-.03, .03), .95 - y * .36, .42 + random.uniform(-.02, .02)), (1.75 if y < 4 else 1.2, .3, .1), wood(), (random.uniform(-.04, .04), random.uniform(-.03, .03), random.uniform(-.06, .06)))
    box((.5, -.85, .28), (.9, .26, .09), wood(), (.5, .35, .5))
    for x in (-.88, .88):
        for y in (1.0, .1, -.75):
            h = 1.15 if y > -.5 else (.75 if x < 0 else .95); bar((x, y, -.3), (x, y, h), .1, dark()); ball((x, y, h + .02), .14, snow(), (1, 1, .6))
        bar((x, 1.0, .98), (x, .1, .85), .035, mat('d9c08a', .9)); bar((x, .1, .85), (x, -.75, .62), .035, mat('d9c08a', .9))
    for x, y in ((-.5, .95), (.4, .6), (-.3, .23)): ball((x, y, .47), .26, snow(), (1.3, .45, .22), disp=.03)
def pilar(broken=False):
    s = stone(); box((0, 0, .12), (1.0, 1.0, .24), s, bevel=.05); box((0, 0, .32), (.8, .8, .16), s, bevel=.05)
    n = 3 if broken else 5
    for k in range(n): cone((0, 0, .62 + k * .42), .33, .32, .42, s, v=12, bevel=.03, smooth=False)
    top = .42 + n * .42
    if broken:
        o = cone((.03, 0, top + .1), .32, .2, .36, s, rot=(.25, .3, 0), v=9, bevel=.03, smooth=False); ball((.0, -.02, top + .2), .26, snow(), (1, 1, .5), disp=.05)
        cone((.85, -.35, .3), .3, .3, .6, s, rot=(math.pi / 2, 0, .9), v=12, bevel=.03, smooth=False); ball((.85, -.32, .56), .3, snow(), (1.1, .8, .35), disp=.05)
    else:
        box((0, 0, top + .1), (.86, .86, .2), s, bevel=.05); mound((0, 0, top + .2), .46, .42)
        torus((0, 0, 1.2), .345, .04, gold()); ball((0, -.36, 1.62), .09, mat('6fd8ff', .1, emit=3), (1, .5, 1.5))
    for a in (.5, 2.2, 4.3): mound((.52 * math.cos(a), .52 * math.sin(a), .05), .34, .45)
def toco():
    lathe([(.62, 0, 1), (.46, .16, .6), (.41, .4, .2), (.42, .56, .1)], dark(), fold=.1); cone((0, 0, .55), .41, .41, .04, mat('d8a870', .7, var=.2))
    for r in (.12, .22, .32): torus((0, 0, .575), r, .008, mat('9a6a40', .8))
    ball((.14, .1, .58), .29, snow(), (1, .85, .4), disp=.05); mound((-.45, -.2, 0), .35); mound((.5, .1, 0), .4)
    for x, z in ((-.35, .3), (-.28, .22)): ball((x, -.4, z), .085, mat('e0533e', .4), (1, 1, .6)); cone((x, -.4, z - .07), .03, .03, .12, mat('f5e9d0'))
def cerca():
    for x in (-1.0, 0, 1.0): bar((x, 0, -.1), (x + random.uniform(-.04, .04), 0, .95), .09, dark()); ball((x, 0, .97), .14, snow(), (1, 1, .65))
    for z in (.38, .7): box((0, -.09, z), (2.35, .07, .15), wood(), (0, random.uniform(-.03, .03), 0)); ball((random.uniform(-.4, .4), -.09, z + .08), .5, snow(), (1.1, .12, .1), disp=.02)
    for x in (-1, .1, 1): mound((x, -.05, 0), .28, .4)
def espinho():
    ice = mat('8fdcff', .12, emit=.18, sss=.3)
    for k in range(9):
        a = k * 2.4; r = .1 + .055 * k; h = 1.75 - k * .15; cone((r * math.cos(a) * 1.2, r * math.sin(a) * .8, h / 2), .2 - k * .008, .0, h, ice, (random.uniform(-.1, .1) - math.sin(a) * .22 * (k > 0), math.cos(a) * .25 * (k > 0), a), v=6, smooth=False)
    for a in range(5): mound((.55 * math.cos(a * 1.25), .42 * math.sin(a * 1.25), 0), .32, .45)
def monte(): mound((0, 0, 0), .85, .5); mound((.6, -.2, 0), .5, .5); mound((-.62, -.12, 0), .45, .45)
def canoa():
    n, vs, fs = 24, [], []
    for i in range(n + 1):
        t = i / n * 2 - 1; w = .42 * (1 - abs(t) ** 2.6) + .01; lift = .32 * abs(t) ** 3
        for q in (-1, -.72, -.3, .3, .72, 1): vs.append((t * 1.35, q * w, (.5 if abs(q) == 1 else (.2 if abs(q) > .5 else .06)) + lift))
    for i in range(n):
        for j in range(5): fs.append((i * 6 + j, i * 6 + j + 1, i * 6 + j + 7, i * 6 + j + 6))
    me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('c', me); bpy.context.collection.objects.link(o)
    x = o.modifiers.new('t', 'SOLIDIFY'); x.thickness = .06; fin(o, wood()); o.rotation_euler = (.12, 0, .35)
    for x in (-.5, .45): box((x * .94, x * .34, .42), (.2, .74, .05), dark(), (0, 0, .35))
    bar((-.9, -.62, .1), (.55, .45, .72), .035, mat('d9b27a')); box((-1.0, -.7, .05), (.42, .2, .04), mat('d9b27a'), (0, -.35, .63))
    ball((0, .02, .3), .36, snow(), (1.4, .62, .4), (0, 0, .35), disp=.05); mound((-.8, .3, 0), .45); mound((.9, -.05, 0), .4)
def pedestal(col, deep):
    s = stone(); cone((0, 0, .08), 1.12, 1.06, .16, s, v=48, bevel=.03); cone((0, 0, .19), .92, .88, .1, mat('6f7690', .8, var=.2, bump=.4), v=48, bevel=.03)
    torus((0, 0, .24), .76, .045, gold()); g = mat(col, .25, emit=1.6)
    cone((0, 0, .245), .52, .5, .05, mat(deep, .25), v=48); torus((0, 0, .265), .5, .04, g)
    for k in range(8): a = k / 8 * math.tau; ball((.99 * math.cos(a), .99 * math.sin(a), .17), .075, g, (1, 1, .6))
    for k in range(3): a = k / 3 * math.tau + math.pi / 2; ball((.2 * math.cos(a), .2 * math.sin(a), .28), .13, g, (1.3, .55, .35), (0, 0, a))
def seixos():
    for x, y, r in ((-.4, 0, .28), (.12, .15, .36), (.5, -.15, .2), (-.05, -.35, .16), (-.7, -.25, .13)):
        ball((x, y, r * .4), r, stone(), (1.15, 1, .75), (0, 0, x * 5), .08, .3); ball((x, y + .04, r * .85), r * .75, snow(), (1.1, .9, .4), disp=.03)
def tufo():
    for k in range(46):
        a = random.uniform(0, math.tau); r = random.uniform(0, .38); l = random.uniform(.5, 1.05); x, y = r * math.cos(a), r * math.sin(a) * .7
        d = Vector((x * 1.4 + random.uniform(-.1, .1), y, l)); cone(Vector((x, y, 0)) + d / 2, .055, .002, d.length, mat(random.choice(['4f9a78', '76bd86', '3a7d66', 'a7d694']), .7), d.to_track_quat('Z', 'Y').to_euler(), v=5)
    mound((0, 0, -.03), .5, .4)

FN = {'ponte': ponte, 'iara': iara, 'fogueira': fogueira, 'boneco': boneco, 'pilar': pilar, 'pilarq': lambda: pilar(True), 'toco': toco, 'cerca': cerca, 'espinho': espinho, 'monte': monte, 'canoa': canoa,
      'pedestal0': lambda: pedestal('45c4ff', '15467e'), 'pedestal1': lambda: pedestal('ff7a2e', '7e2a12'), 'pedestal2': lambda: pedestal('5fe07f', '17633a'), 'seixos': seixos, 'tufo': tufo}
SIZE = {'iara': 4.0, 'boneco': 3.5, 'pilar': 3.7, 'pilarq': 2.9, 'ponte': 3.3, 'canoa': 3.1, 'cerca': 2.7, 'fogueira': 2.6, 'toco': 2.2, 'seixos': 1.9, 'tufo': 2.0, 'espinho': 2.6, 'monte': 3.0}
ELEV = {'iara': 14, 'boneco': 18, 'ponte': 42}
for name in [n for n in ONLY or NAMES if n != 'montar']:
    bpy.ops.wm.read_factory_settings(use_empty=True); mats.clear(); random.seed(5)
    FN[name]()
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6
    sc.render.resolution_x = sc.render.resolution_y = 512; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    S = SIZE.get(name, 2.6); el = math.radians(ELEV.get(name, 33)); cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = S
    co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; co.rotation_euler = (math.pi / 2 - el, 0, 0)
    up = Vector((0, math.sin(el), math.cos(el))); back = Vector((0, -math.cos(el), math.sin(el))); co.location = up * (S * (.0 if 'pedestal' in name else .30)) + back * 20
    for e, col, rot, ang in ((2.5, (1, .90, .76), (.75, -.35, -.5), .15), (.7, (.55, .70, 1), (.9, .7, .9), .8)):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = col; l.angle = ang; o = bpy.data.objects.new('s', l); o.rotation_euler = rot; sc.collection.objects.link(o)
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .68, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55; sc.world = w
    sc.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True); print('peça', name, flush=True)

# Montagem: base de cada peça alinhada em (128, 240) da célula.
if not ONLY or 'montar' in ONLY:
    from PIL import Image
    sheet = Image.new('RGBA', (1024, 1024))
    for i, n in enumerate(NAMES):
        im = Image.open(os.path.join(OUT, n + '.png')).convert('RGBA').resize((256, 256), Image.LANCZOS)
        b = im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox(); im = im.crop(b)
        if im.height > 238: im = im.resize((int(im.width * 238 / im.height), 238), Image.LANCZOS)
        sheet.alpha_composite(im, (i % 4 * 256 + 128 - im.width // 2, i // 4 * 256 + 244 - im.height))
    sheet.save('assets/pecas.webp', quality=92)
