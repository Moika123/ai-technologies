"""Render bounds for the transparent, orthographic brand intro only."""
from math import isfinite
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view


def set_intro_bounds(scene, enabled=True, margin=0.06):
    """Keep the full output canvas; skip empty borders during rendering.

    This is intended for the intro's opaque geometry on a transparent film.
    Effects extending beyond geometry require a full-frame render.
    """
    render = scene.render
    render.use_border = False
    if (not enabled or not scene.camera or scene.camera.data.type != "ORTHO"
            or not render.film_transparent or render.use_motion_blur
            or getattr(scene, 'compositing_node_group', None) is not None):
        return False
    import bpy
    depsgraph = bpy.context.evaluated_depsgraph_get()
    points = []
    for obj in scene.objects:
        if obj.hide_render or obj.type not in {"MESH", "FONT", "CURVE", "SURFACE", "META"}:
            continue
        evaluated = obj.evaluated_get(depsgraph)
        for corner in evaluated.bound_box:
            p = world_to_camera_view(scene, scene.camera, evaluated.matrix_world @ Vector(corner))
            if p.z > 0 and isfinite(p.x) and isfinite(p.y):
                points.append(p)
    if not points:
        return False
    x0 = max(0.0, min(p.x for p in points) - margin)
    x1 = min(1.0, max(p.x for p in points) + margin)
    y0 = max(0.0, min(p.y for p in points) - margin)
    y1 = min(1.0, max(p.y for p in points) + margin)
    if x0 >= x1 or y0 >= y1:
        return False
    render.use_crop_to_border = False
    render.border_min_x, render.border_max_x = x0, x1
    render.border_min_y, render.border_max_y = y0, y1
    render.use_border = True
    return True
