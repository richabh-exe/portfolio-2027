"""
Re: the desk by the window, Lucknow, 3 PM.

Builds the room for /creative in Blender, headless, from code:
    blender -b -P tools/creative/build_room.py -- <assets_dir> <out_dir> [--render]

assets_dir holds CC0 downloads (see docs/creative/assets.md):
    polyhaven/<id>/<id>_1k.gltf     models from polyhaven.com (CC0)
    textures/<id>/Diffuse.jpg ...   textures from polyhaven.com (CC0)
    ual/AnimationLibrary_Godot_Standard.glb   Quaternius UAL (CC0)

Writes out_dir/room.glb, out_dir/figure.glb and, with --render, a preview
still from the hero camera (out_dir/preview.png).

Conventions the web scene relies on (components/creative/re/scene/room.ts):
    node names below in NAMES; Blender Z-up is exported as glTF Y-up.
"""

import math
import os
import random
import sys

import bpy
import bmesh
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
ASSETS = os.path.abspath(argv[0])
OUT = os.path.abspath(argv[1])
RENDER = "--render" in argv
os.makedirs(OUT, exist_ok=True)
random.seed(14)

# ── Layout (metres, Z up) ────────────────────────────────────────────
WALL_W_X = -1.6  # the window wall, facing +X (the camera looks at it)
WALL_S_Y = 1.1  # the side wall the desk stands against, facing -Y
ROOM_X1 = 3.2
ROOM_Y0 = -2.4
CEILING = 3.0
THICK = 0.22
WIN_Y0, WIN_Y1 = -0.95, 0.45  # window opening along Y
WIN_Z0, WIN_Z1 = 0.92, 2.32  # sill and lintel heights
DESK_TOP = 0.76


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"


def link(obj, name=None):
    if name:
        obj.name = name
    if obj.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(obj)
    return obj


# ── Materials ────────────────────────────────────────────────────────
def principled(name, color=(0.8, 0.8, 0.8), rough=0.6, metal=0.0, **extra):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    for key, value in extra.items():
        socket = bsdf.inputs.get(key)
        if socket is not None:
            socket.default_value = value
    return mat


def textured(name, folder, tint=None, rough_scale=1.0):
    """A Poly Haven texture set; UVs carry the tiling."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    base = os.path.join(ASSETS, "textures", folder)

    def image(file, colorspace):
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = bpy.data.images.load(os.path.join(base, file))
        node.image.colorspace_settings.name = colorspace
        return node

    diffuse = image("Diffuse.jpg", "sRGB")
    if tint:
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MIX"
        mix.inputs["Factor"].default_value = 0.6
        mix.inputs[7].default_value = (*tint, 1.0)
        nt.links.new(diffuse.outputs["Color"], mix.inputs[6])
        nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    else:
        nt.links.new(diffuse.outputs["Color"], bsdf.inputs["Base Color"])
    rough = image("Rough.jpg", "Non-Color")
    nt.links.new(rough.outputs["Color"], bsdf.inputs["Roughness"])
    normal = image("nor_gl.jpg", "Non-Color")
    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(normal.outputs["Color"], nmap.inputs["Color"])
    nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


# ── Geometry helpers ─────────────────────────────────────────────────
def box(name, size, location, material=None, rotation=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.limit_method = "ANGLE"
    if material:
        obj.data.materials.append(material)
    return obj


def cylinder(name, radius, depth, location, material=None, rotation=(0, 0, 0), vertices=32, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=depth, location=location, rotation=rotation, vertices=vertices)
    obj = bpy.context.active_object
    obj.name = name
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.limit_method = "ANGLE"
    if material:
        obj.data.materials.append(material)
    bpy.ops.object.shade_auto_smooth() if hasattr(bpy.ops.object, "shade_auto_smooth") else None
    return obj


def lathe(name, profile, location, material=None, segments=48):
    """Spin a (radius, height) profile around Z."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    for i in range(segments):
        a = 2 * math.pi * i / segments
        ring = [bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, z in profile]
        rings.append(ring)
    for i in range(segments):
        a, b = rings[i], rings[(i + 1) % segments]
        for j in range(len(profile) - 1):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bm.to_mesh(mesh)
    bm.free()
    obj = link(bpy.data.objects.new(name, mesh))
    obj.location = location
    for poly in mesh.polygons:
        poly.use_smooth = True
    if material:
        mesh.materials.append(material)
    return obj


def uv_tile(obj, scale):
    """Box-project UVs, then scale them so textures repeat per metre."""
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.cube_project(cube_size=1.0)
    bpy.ops.object.mode_set(mode="OBJECT")
    for loop in obj.data.uv_layers.active.data:
        loop.uv = loop.uv * scale
    obj.select_set(False)


def apply_modifiers(obj):
    bpy.context.view_layer.objects.active = obj
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)


def import_gltf(asset, name, location, rotation_z=0.0, target_size=None, axis="x"):
    path = os.path.join(ASSETS, "polyhaven", asset, f"{asset}_1k.gltf")
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(name, None)
    link(root)
    for obj in new:
        if obj.parent is None:
            obj.parent = root
    if target_size:
        bpy.context.view_layer.update()
        xs, ys, zs = [], [], []
        for obj in new:
            if obj.type == "MESH":
                for corner in obj.bound_box:
                    w = obj.matrix_world @ Vector(corner)
                    xs.append(w.x), ys.append(w.y), zs.append(w.z)
        extent = {"x": max(xs) - min(xs), "y": max(ys) - min(ys), "z": max(zs) - min(zs)}[axis]
        root.scale = (target_size / extent,) * 3
    root.rotation_euler = (0, 0, rotation_z)
    root.location = location
    return root


# ── The room ─────────────────────────────────────────────────────────
def build_room():
    wall_mat = textured("Wall_Plaster", "painted_plaster_wall", tint=(0.93, 0.85, 0.7))
    floor_mat = textured("Floor_Mosaic", "old_mosaic_floor")
    ceiling_mat = principled("Ceiling", (0.93, 0.9, 0.84), rough=0.9)

    parts = []
    x_mid = (WALL_W_X + ROOM_X1) / 2
    y_mid = (ROOM_Y0 + WALL_S_Y) / 2
    floor = box("Floor", (ROOM_X1 - WALL_W_X, WALL_S_Y - ROOM_Y0, 0.1), (x_mid, y_mid, -0.05), floor_mat)
    uv_tile(floor, 0.9)
    ceiling = box("Ceiling", (ROOM_X1 - WALL_W_X, WALL_S_Y - ROOM_Y0, 0.1), (x_mid, y_mid, CEILING + 0.05), ceiling_mat)

    # The side wall the desk stands against.
    wall_s = box("WallSide", (ROOM_X1 - WALL_W_X + THICK, THICK, CEILING), (x_mid, WALL_S_Y + THICK / 2, CEILING / 2), wall_mat)
    uv_tile(wall_s, 0.55)
    # The two walls behind the camera close the room, so sunlight comes in
    # through the window and nowhere else.
    wall_e = box("WallBack", (THICK, WALL_S_Y - ROOM_Y0, CEILING), (ROOM_X1 + THICK / 2, y_mid, CEILING / 2), wall_mat)
    wall_n = box("WallFront", (ROOM_X1 - WALL_W_X + THICK, THICK, CEILING), (x_mid, ROOM_Y0 - THICK / 2, CEILING / 2), wall_mat)
    uv_tile(wall_e, 0.55)
    uv_tile(wall_n, 0.55)
    parts += [floor, ceiling, wall_s, wall_e, wall_n]

    # The window wall, built around its opening so the reveal has depth.
    wx = WALL_W_X - THICK / 2
    span_y = WALL_S_Y - ROOM_Y0
    pieces = [
        ("WallW_Below", (THICK, span_y, WIN_Z0), (wx, y_mid, WIN_Z0 / 2)),
        ("WallW_Above", (THICK, span_y, CEILING - WIN_Z1), (wx, y_mid, (WIN_Z1 + CEILING) / 2)),
        ("WallW_Left", (THICK, WIN_Y0 - ROOM_Y0, WIN_Z1 - WIN_Z0), (wx, (ROOM_Y0 + WIN_Y0) / 2, (WIN_Z0 + WIN_Z1) / 2)),
        ("WallW_Right", (THICK, WALL_S_Y - WIN_Y1, WIN_Z1 - WIN_Z0), (wx, (WIN_Y1 + WALL_S_Y) / 2, (WIN_Z0 + WIN_Z1) / 2)),
    ]
    for name, size, loc in pieces:
        piece = box(name, size, loc, wall_mat)
        uv_tile(piece, 0.55)
        parts.append(piece)

    # A skirting of the same stone as the floor, and a sill.
    sill_mat = principled("Sill_Kota", (0.42, 0.45, 0.38), rough=0.45)
    parts.append(box("Sill", (THICK + 0.1, WIN_Y1 - WIN_Y0 + 0.12, 0.04), (WALL_W_X - THICK / 2 + 0.05, (WIN_Y0 + WIN_Y1) / 2, WIN_Z0 - 0.02), sill_mat, bevel=0.006))

    for part in parts:
        part.parent = None
    return parts


def build_window():
    """A painted wooden frame and an Indian iron grille: verticals, two rails,
    and a band of diamonds in the middle. Its shadow is the point."""
    frame_mat = principled("WindowFrame_Paint", (0.21, 0.36, 0.33), rough=0.55)
    iron = principled("Grille_Iron", (0.06, 0.07, 0.07), rough=0.5, metal=0.6)
    x = WALL_W_X - THICK + 0.04
    h = WIN_Z1 - WIN_Z0
    w = WIN_Y1 - WIN_Y0
    cy = (WIN_Y0 + WIN_Y1) / 2
    cz = (WIN_Z0 + WIN_Z1) / 2
    bar = 0.012
    objs = []
    # Frame
    objs.append(box("WinFrame_Top", (0.06, w, 0.06), (x, cy, WIN_Z1 - 0.03), frame_mat, bevel=0.004))
    objs.append(box("WinFrame_Bottom", (0.06, w, 0.06), (x, cy, WIN_Z0 + 0.03), frame_mat, bevel=0.004))
    objs.append(box("WinFrame_L", (0.06, 0.06, h), (x, WIN_Y0 + 0.03, cz), frame_mat, bevel=0.004))
    objs.append(box("WinFrame_R", (0.06, 0.06, h), (x, WIN_Y1 - 0.03, cz), frame_mat, bevel=0.004))
    objs.append(box("WinFrame_Mid", (0.05, 0.05, h), (x, cy, cz), frame_mat, bevel=0.004))
    # Grille, slightly inside the frame
    gx = x + 0.05
    n = 10
    for i in range(1, n):
        y = WIN_Y0 + w * i / n
        objs.append(box(f"Grille_V{i}", (bar, bar, h - 0.08), (gx, y, cz), iron))
    for z in (WIN_Z0 + h * 0.3, WIN_Z0 + h * 0.7):
        objs.append(box("Grille_Rail", (bar, w - 0.08, bar * 1.6), (gx, cy, z), iron))
    # Diamonds between the rails
    band_z0, band_z1 = WIN_Z0 + h * 0.3, WIN_Z0 + h * 0.7
    cells = 5
    cell = (w - 0.08) / cells
    for i in range(cells):
        y0 = WIN_Y0 + 0.04 + cell * i
        mid_y = y0 + cell / 2
        mid_z = (band_z0 + band_z1) / 2
        half = (band_z1 - band_z0) / 2
        for (ya, za), (yb, zb) in [
            ((y0, mid_z), (mid_y, band_z1)),
            ((mid_y, band_z1), (y0 + cell, mid_z)),
            ((y0 + cell, mid_z), (mid_y, band_z0)),
            ((mid_y, band_z0), (y0, mid_z)),
        ]:
            length = math.hypot(yb - ya, zb - za)
            angle = math.atan2(zb - za, yb - ya)
            objs.append(box("Grille_D", (bar, length, bar), (gx, (ya + yb) / 2, (za + zb) / 2), iron, rotation=(angle, 0, 0)))
        # A small ring at each diamond's heart
        ring = lathe("Grille_Ring", [(half * 0.22, -bar / 2), (half * 0.22 + bar, -bar / 2), (half * 0.22 + bar, bar / 2), (half * 0.22, bar / 2), (half * 0.22, -bar / 2)], (gx, mid_y, mid_z), iron, segments=24)
        ring.rotation_euler = (0, math.pi / 2, 0)
        objs.append(ring)
    return objs


def build_curtain():
    """A faded cotton curtain bunched at the window's right side."""
    mat = principled("Curtain_Cotton", (0.62, 0.33, 0.22), rough=0.95, **{"Sheen Weight": 0.4})
    mesh = bpy.data.meshes.new("Curtain")
    bm = bmesh.new()
    cols, rows = 28, 20
    width, height = 0.42, WIN_Z1 - WIN_Z0 + 0.35
    grid = []
    for r in range(rows + 1):
        row = []
        for c in range(cols + 1):
            u, v = c / cols, r / rows
            fold = 0.045 * math.sin(u * math.pi * 7) * (0.6 + 0.4 * v)
            row.append(bm.verts.new((fold, u * width, v * height)))
        grid.append(row)
    for r in range(rows):
        for c in range(cols):
            bm.faces.new((grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]))
    bm.to_mesh(mesh)
    bm.free()
    obj = link(bpy.data.objects.new("Curtain", mesh))
    obj.location = (WALL_W_X + 0.06, WIN_Y1 + 0.02, WIN_Z0 - 0.25)
    for p in mesh.polygons:
        p.use_smooth = True
    mesh.materials.append(mat)
    solid = obj.modifiers.new("thick", "SOLIDIFY")
    solid.thickness = 0.006
    return obj


# ── On the desk ──────────────────────────────────────────────────────
def build_packet(location, angle):
    """A thick bid packet: stacked sheets, slightly uneven, with a black
    binder clip on the top edge."""
    paper = principled("Paper", (0.93, 0.91, 0.86), rough=0.85)
    cover = principled("Paper_Cover", (0.86, 0.83, 0.74), rough=0.8)
    clip_mat = principled("Clip_Black", (0.02, 0.02, 0.02), rough=0.35, metal=0.4)
    steel = principled("Clip_Steel", (0.75, 0.76, 0.78), rough=0.25, metal=1.0)
    root = link(bpy.data.objects.new("Packet", None))
    sheets = 9
    for i in range(sheets):
        jitter = (random.uniform(-0.003, 0.003), random.uniform(-0.003, 0.003))
        s = box(
            "Packet_Sheets",
            (0.21, 0.297, 0.0042),
            (jitter[0], jitter[1], 0.0021 + i * 0.0042),
            cover if i == sheets - 1 else paper,
            rotation=(0, 0, math.radians(random.uniform(-0.8, 0.8))),
        )
        s.parent = root
    top = sheets * 0.0042
    clip = box("Packet_Clip", (0.05, 0.016, 0.03), (0, 0.142, top / 2 + 0.002), clip_mat, bevel=0.002)
    clip.parent = root
    for side in (-1, 1):
        handle = box("Packet_ClipHandle", (0.004, 0.003, 0.03), (side * 0.016, 0.15, top + 0.016), steel, rotation=(math.radians(-35), 0, 0))
        handle.parent = root
    root.location = location
    root.rotation_euler = (0, 0, angle)
    return root


def build_pen(location, angle):
    body = principled("Pen_Blue", (0.05, 0.12, 0.42), rough=0.3)
    cap = principled("Pen_Cap", (0.03, 0.05, 0.2), rough=0.3)
    root = link(bpy.data.objects.new("Pen", None))
    b = cylinder("Pen_Body", 0.0045, 0.14, (0, 0, 0.0045), body, rotation=(0, math.pi / 2, 0), vertices=16)
    c = cylinder("Pen_CapPart", 0.0052, 0.045, (0.05, 0, 0.0052), cap, rotation=(0, math.pi / 2, 0), vertices=16)
    for p in (b, c):
        p.parent = root
    root.location = location
    root.rotation_euler = (0, 0, angle)
    return root


def build_stamp(name, ink, location, angle):
    """A rubber stamp: a turned wooden knob on a wooden block, ink on the
    rubber, a little ink on its edges from use."""
    wood = principled(f"{name}_Wood", (0.42, 0.25, 0.13), rough=0.55)
    rubber = principled(f"{name}_Rubber", ink, rough=0.7)
    root = link(bpy.data.objects.new(name, None))
    block = box(f"{name}_Block", (0.06, 0.035, 0.016), (0, 0, 0.012), wood, bevel=0.002)
    pad = box(f"{name}_Pad", (0.056, 0.031, 0.004), (0, 0, 0.002), rubber, bevel=0.001)
    knob = lathe(
        f"{name}_Knob",
        [(0.0, 0.0), (0.009, 0.0), (0.008, 0.01), (0.006, 0.03), (0.007, 0.045), (0.016, 0.062), (0.017, 0.072), (0.012, 0.082), (0.0, 0.085)],
        (0, 0, 0.02),
        wood,
    )
    for p in (block, pad, knob):
        p.parent = root
    root.location = location
    root.rotation_euler = (0, 0, angle)
    return root


def build_chai(location):
    """A cutting-chai glass: small, fluted, thick-bottomed, two-thirds full."""
    glass = principled(
        "Chai_Glass",
        (0.95, 0.97, 0.96),
        rough=0.04,
        **{"Transmission Weight": 1.0, "IOR": 1.5, "Alpha": 0.35},
    )
    glass.blend_method = "BLEND" if hasattr(glass, "blend_method") else None
    chai = principled("Chai", (0.55, 0.34, 0.18), rough=0.18)
    root = link(bpy.data.objects.new("Chai", None))
    profile = [(0.0, 0.0), (0.022, 0.0), (0.023, 0.006), (0.024, 0.012), (0.029, 0.082), (0.0295, 0.085), (0.0275, 0.085), (0.0225, 0.014), (0.0, 0.014)]
    cup = lathe("Chai_Cup", profile, (0, 0, 0), glass, segments=40)
    # Flutes: nudge the outer wall in and out around the glass.
    for v in cup.data.vertices:
        r = math.hypot(v.co.x, v.co.y)
        if r > 0.021 and 0.012 < v.co.z < 0.083:
            a = math.atan2(v.co.y, v.co.x)
            k = 1 + 0.035 * math.cos(a * 12)
            v.co.x *= k
            v.co.y *= k
    tea = lathe("Chai_Tea", [(0.0, 0.014), (0.0235, 0.014), (0.0265, 0.06), (0.0, 0.06)], (0, 0, 0), chai, segments=40)
    for p in (cup, tea):
        p.parent = root
    root.location = location
    return root


def build_screen_plane():
    """A clean plane over the laptop's display, so the web scene can show
    the solicitation on it (it gets a canvas texture at runtime)."""
    mesh = bpy.data.meshes.new("LaptopScreen")
    bm = bmesh.new()
    w, h = 0.27, 0.17
    verts = [bm.verts.new(v) for v in ((-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h))]
    face = bm.faces.new(verts)
    uv = bm.loops.layers.uv.new()
    for loop, coord in zip(face.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop[uv].uv = coord
    bm.to_mesh(mesh)
    bm.free()
    obj = link(bpy.data.objects.new("LaptopScreen", mesh))
    obj.data.materials.append(principled("LaptopScreen_Mat", (0.02, 0.02, 0.025), rough=0.2))
    return obj


# ── Outside ──────────────────────────────────────────────────────────
PASTELS = [(0.91, 0.72, 0.64), (0.92, 0.82, 0.57), (0.73, 0.83, 0.75), (0.9, 0.86, 0.76), (0.86, 0.69, 0.72), (0.95, 0.9, 0.8)]


def build_outside():
    """Lucknow rooftops seen past the grille: pastel houses with parapets,
    black water tanks, cables with a kite caught on one, a neem tree close
    to the window, and far off a dome and a saffron flag."""
    objs = []
    tank = principled("Tank_Black", (0.025, 0.025, 0.028), rough=0.6)
    tank_lid = principled("Tank_Lid", (0.04, 0.04, 0.045), rough=0.5)
    parapet_cap = principled("Parapet", (0.85, 0.82, 0.76), rough=0.9)
    wire = principled("Cable", (0.03, 0.03, 0.03), rough=0.6)

    rows = [(-8.0, -7.2, 6.6, 7.8), (-13.0, -6.6, 6.8, 8.4), (-20.0, -6.0, 7.2, 9.2), (-30.0, -5.6, 7.6, 10.4)]
    for row, (x, base_z, h0, h1) in enumerate(rows):
        y = -6.0
        while y < 6.0 + row * 4.0:
            width = random.uniform(2.6, 4.6)
            depth = random.uniform(4.0, 7.0)
            height = random.uniform(h0, h1)
            color = random.choice(PASTELS)
            mat = principled(f"House_{row}_{len(objs)}", color, rough=0.92)
            top = base_z + height
            objs.append(box("House", (depth, width, height), (x - depth / 2, y + width / 2, base_z + height / 2), mat))
            objs.append(box("Parapet", (depth, width, 0.5), (x - depth / 2, y + width / 2, top + 0.25), mat))
            objs.append(box("ParapetCap", (depth + 0.06, width + 0.06, 0.06), (x - depth / 2, y + width / 2, top + 0.53), parapet_cap))
            if random.random() < 0.75:
                tx = x - random.uniform(0.8, depth - 0.8)
                ty = y + random.uniform(0.7, width - 0.7)
                r = random.uniform(0.5, 0.65)
                body = lathe("WaterTank", [(0.0, 0.0), (r, 0.0), (r, 0.18), (r * 0.98, 0.2), (r, 0.42), (r * 0.98, 0.44), (r, 0.7), (r * 0.98, 0.72), (r, 1.0), (r * 0.94, 1.12), (0.0, 1.16)], (tx, ty, top), tank, segments=28)
                lid = cylinder("WaterTank_Lid", r * 0.32, 0.06, (tx, ty, top + 1.18), tank_lid, vertices=20)
                objs += [body, lid]
            y += width + random.uniform(0.0, 0.5)

    # Far: a dome with a slim minaret, and a temple flag on a pole.
    dome_mat = principled("Dome", (0.94, 0.9, 0.82), rough=0.8)
    objs.append(box("DomeBase", (6, 6, 9), (-62, 17, 0.5), dome_mat))
    dome = lathe("Dome", [(0.0, 0.0), (3.2, 0.0), (3.4, 0.8), (3.1, 2.4), (2.2, 3.8), (0.9, 4.8), (0.25, 5.6), (0.08, 6.4), (0.0, 6.6)], (-62, 17, 5), dome_mat)
    objs.append(dome)
    objs.append(cylinder("Minaret", 0.45, 16, (-58.5, 13.5, 4), dome_mat, vertices=16))
    objs.append(lathe("MinaretTop", [(0.0, 0.0), (0.7, 0.0), (0.5, 1.0), (0.0, 1.6)], (-58.5, 13.5, 12), dome_mat, segments=16))
    pole = principled("FlagPole", (0.3, 0.25, 0.2), rough=0.6)
    saffron = principled("Flag_Saffron", (0.98, 0.5, 0.08), rough=0.8)
    objs.append(cylinder("FlagPole", 0.05, 7, (-44, 9.5, 2.5), pole, vertices=8))
    flag_mesh = bpy.data.meshes.new("Flag")
    bm = bmesh.new()
    a, b, c = bm.verts.new((0, 0, 0)), bm.verts.new((0, 1.6, -0.45)), bm.verts.new((0, 0, -0.9))
    bm.faces.new((a, b, c))
    bm.to_mesh(flag_mesh)
    bm.free()
    flag = link(bpy.data.objects.new("Flag", flag_mesh))
    flag.location = (-44, 9.5, 6.0)
    flag_mesh.materials.append(saffron)
    objs.append(flag)

    # Cables sagging across the view, and the kite caught on one.
    def cable(p0, p1, sag, name="Cable"):
        pts = []
        for i in range(25):
            t = i / 24
            p = p0.lerp(p1, t)
            p.z -= sag * 4 * t * (1 - t)
            pts.append(p)
        curve = bpy.data.curves.new(name, "CURVE")
        curve.dimensions = "3D"
        curve.bevel_depth = 0.008
        spline = curve.splines.new("POLY")
        spline.points.add(len(pts) - 1)
        for point, p in zip(spline.points, pts):
            point.co = (p.x, p.y, p.z, 1)
        obj = link(bpy.data.objects.new(name, curve))
        obj.data.materials.append(wire)
        return obj, pts

    c1, pts1 = cable(Vector((-4.8, -6.0, 2.9)), Vector((-6.6, 6.0, 2.6)), 0.7)
    c2, _ = cable(Vector((-5.2, -6.0, 2.65)), Vector((-7.0, 6.0, 2.35)), 0.6)
    c3, _ = cable(Vector((-9.5, -6.0, 3.4)), Vector((-10.5, 9.0, 3.6)), 0.9)
    objs += [c1, c2, c3]

    kite_mat = principled("Kite_Paper", (0.86, 0.12, 0.42), rough=0.7, **{"Transmission Weight": 0.25})
    kite_mesh = bpy.data.meshes.new("Kite")
    bm = bmesh.new()
    top, right, bottom, left = (bm.verts.new(v) for v in ((0, 0, 0.32), (0, 0.24, 0.02), (0, 0, -0.34), (0, -0.24, 0.02)))
    centre = bm.verts.new((0.02, 0, 0.02))
    for f in ((top, right, centre), (right, bottom, centre), (bottom, left, centre), (left, top, centre)):
        bm.faces.new(f)
    bm.to_mesh(kite_mesh)
    bm.free()
    kite = link(bpy.data.objects.new("Kite", kite_mesh))
    anchor = pts1[13]
    kite.location = (anchor.x + 0.05, anchor.y, anchor.z - 0.28)
    kite.rotation_euler = (math.radians(12), 0, math.radians(18))
    kite.scale = (0.7, 0.7, 0.7)
    kite_mesh.materials.append(kite_mat)
    objs.append(kite)
    tail_mat = principled("Kite_Tail", (0.98, 0.84, 0.2), rough=0.8)
    tail = box("KiteTail", (0.004, 0.06, 0.5), (anchor.x + 0.05, anchor.y + 0.02, anchor.z - 0.85), tail_mat)
    tail.parent = kite
    tail.matrix_parent_inverse = kite.matrix_world.inverted()

    # A neem tree just outside, its leaves breaking the light.
    bark = principled("Neem_Bark", (0.26, 0.2, 0.16), rough=0.9)
    leaf = principled("Neem_Leaf", (0.2, 0.33, 0.12), rough=0.75, **{"Subsurface Weight": 0.2})
    trunk = cylinder("NeemTrunk", 0.16, 6.5, (-3.9, 1.5, -0.6), bark, vertices=12)
    trunk.rotation_euler = (math.radians(-6), math.radians(4), 0)
    objs.append(trunk)
    for i in range(16):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=random.uniform(0.35, 0.75), location=(-3.7 + random.uniform(-0.9, 0.8), 1.25 + random.uniform(-0.6, 1.2), 2.7 + random.uniform(-0.5, 1.1)))
        blob = bpy.context.active_object
        blob.name = "NeemLeaves"
        disp = blob.modifiers.new("lumpy", "DISPLACE")
        tex = bpy.data.textures.new(f"neem_noise_{i}", "VORONOI")
        tex.noise_scale = 0.25
        disp.texture = tex
        disp.strength = 0.25
        blob.data.materials.append(leaf)
        objs.append(blob)
    return objs


# ── The figure (casts his shadow; the camera never sees him) ─────────
def export_figure():
    path = os.path.join(ASSETS, "ual", "AnimationLibrary_Godot_Standard.glb")
    reset()
    bpy.ops.import_scene.gltf(filepath=path)
    keep = {"Sitting_Idle_Loop", "Sitting_Talking_Loop"}
    for action in list(bpy.data.actions):
        if action.name not in keep:
            bpy.data.actions.remove(action)
    for obj in bpy.data.objects:
        if obj.animation_data and obj.animation_data.action is None:
            pass
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(OUT, "figure.glb"),
        export_format="GLB",
        export_animations=True,
        export_animation_mode="ACTIONS",
        export_apply=False,
    )


# ── Assemble ─────────────────────────────────────────────────────────
def build():
    reset()
    build_room()
    build_window()
    build_curtain()

    desk = import_gltf("wooden_table_02", "Desk", (-0.62, WALL_S_Y - 0.38, 0), rotation_z=0.0, target_size=DESK_TOP, axis="z")
    chair = import_gltf("plastic_monobloc_chair_01", "Chair", (-0.64, 0.02, 0), rotation_z=math.pi, target_size=0.82, axis="z")
    laptop = import_gltf("classic_laptop", "Laptop", (-0.64, 0.74, DESK_TOP), rotation_z=0.0, target_size=0.34, axis="x")
    lamp = import_gltf("desk_lamp_arm_01", "Lamp", (-1.04, 0.96, DESK_TOP), rotation_z=math.radians(-35), target_size=0.5, axis="z")
    lota = import_gltf("brass_pot_01", "Lota", (WALL_W_X - 0.03, 0.18, WIN_Z0), target_size=0.16, axis="z")

    build_packet((-0.27, 0.64, DESK_TOP), math.radians(-9))
    build_pen((-0.3, 0.44, DESK_TOP), math.radians(28))
    build_stamp("StampRed", (0.6, 0.05, 0.05), (-0.14, 0.95, DESK_TOP), math.radians(14))
    build_stamp("StampGreen", (0.05, 0.38, 0.12), (-0.23, 0.98, DESK_TOP), math.radians(-6))
    build_chai((-1.03, 0.56, DESK_TOP))

    build_outside()

    # Markers for the web scene.
    for name, loc, rot in [
        ("SeatAnchor", (-0.64, 0.1, 0.44), (0, 0, 0)),
        ("CameraHero", (2.35, -1.75, 1.62), (0, 0, 0)),
        ("CameraTarget", (-0.95, 0.35, 1.02), (0, 0, 0)),
        ("SunTarget", (-0.4, 0.8, 0.9), (0, 0, 0)),
    ]:
        empty = link(bpy.data.objects.new(name, None))
        empty.location = loc
        empty.rotation_euler = rot

    for obj in bpy.data.objects:
        if obj.type in {"MESH", "CURVE"} and obj.modifiers:
            bpy.context.view_layer.objects.active = obj
            try:
                apply_modifiers(obj)
            except RuntimeError:
                pass

    if RENDER:
        render_preview()

    bpy.ops.export_scene.gltf(
        filepath=os.path.join(OUT, "room.glb"),
        export_format="GLB",
        export_apply=True,
        export_cameras=False,
        export_lights=False,
        export_extras=True,
        export_yup=True,
    )


def render_preview():
    scene = bpy.context.scene
    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens_unit = "FOV"
    cam_data.angle = math.radians(38)
    cam = link(bpy.data.objects.new("PreviewCam", cam_data))
    cam.location = bpy.data.objects["CameraHero"].location
    direction = bpy.data.objects["CameraTarget"].location - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam

    sun_data = bpy.data.lights.new("Sun", "SUN")
    sun_data.energy = 4.2
    sun_data.color = (1.0, 0.82, 0.6)
    sun_data.angle = math.radians(1.2)
    sun = link(bpy.data.objects.new("Sun", sun_data))
    sun.rotation_euler = Euler((math.radians(64), 0, math.radians(-128)))

    world = bpy.data.worlds.new("World")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.95, 0.82, 0.62, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6
    scene.world = world

    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys() else "BLENDER_EEVEE"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 800
    scene.render.filepath = os.path.join(OUT, "preview.png")
    bpy.ops.render.render(write_still=True)
    for obj in (cam, sun):
        bpy.data.objects.remove(obj)


if "--figure-only" in argv:
    export_figure()
else:
    build()
    if "--with-figure" in argv:
        export_figure()
