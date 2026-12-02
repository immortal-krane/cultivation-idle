"""Pictures of the baked clips, with the sword where the game puts it: on the SwordHip socket until
the clip's grip frame, on the SwordHand socket from it (and back at its release frame). The figure
plays the baked action, not the solver, so what is drawn is what the game will play.

Also measures, for every frame the blade is still in the scabbard, how far the sword in the hand is
from the scabbard's line: anything over a centimetre or two means the blade cuts through its wall.
"""
import bpy, math, json
from mathutils import Vector, Matrix
import look

VIEWS = {
    # name: (target, direction, size, lens or None)
    'side': ((0, -0.1, 1.0), (1, 0, 0), 2.3, None),
    'front': ((0, -0.1, 1.0), (0, -1, 0.05), 2.3, None),
    'three': ((0, -0.1, 1.0), (0.8, -1, 0.15), 2.4, None),
    # The walk's camera: 8.5 game units behind, 0.16 up, looking at 1.5 up, a 55 degree view; the
    # figure is drawn 2.35 tall, so in this figure's metres about 6.3 behind and 1.1 up.
    'game': ((0, 0, 1.12), (0, math.cos(0.16), math.sin(0.16)), 6.33, 'game'),
    'hand': (None, (1, -0.2, 0.15), 0.42, None),
    'hand2': (None, (-1, -0.35, 0.1), 0.42, None),
    'handU': (None, (0.25, -0.35, -1), 0.42, None),
}


def socket(arm, name):
    return look.socket_world(arm, name)


def in_hand(events, f):
    g = events.get('grip')
    r = events.get('release')
    if g is None and r is None:
        return events.get('held', True)
    if g is not None and r is not None and r > g:
        return g <= f < r
    if g is not None and (r is None):
        return f >= g
    return f < r


def clips(fig, baked, outdir, jm, sm, views=('side', 'front', 'game'), step=2):
    arm = fig.arm
    fig.ik_on(False)
    sc = bpy.context.scene
    cam = look.setup((360, 480))
    jian = bpy.data.objects.new('Jprev', jm); sc.collection.objects.link(jian)
    scab = bpy.data.objects.new('Sbprev', sm); sc.collection.objects.link(scab)
    for o in bpy.data.objects:
        if o.name == 'Icosphere':
            o.hide_render = True
    report = {}
    for name, (act, events) in baked.items():
        fig.assign(act)
        frames = int(act.frame_range[1])
        worst = 0.0
        for f in range(0, frames + 1):
            sc.frame_set(f)
            bpy.context.view_layer.update()
            hip = socket(arm, 'SwordHip')
            hand = socket(arm, 'SwordHand')
            held = in_hand(events, f)
            S = hand if held else hip
            # Still inside the scabbard: the grip should be on the scabbard's line.
            d = hip.inverted() @ S.translation
            pulled = -d.y
            if 'grip' in events or 'seat' in events:
                inside = events.get('grip', events.get('mouth', 0)) <= f < events.get('clear', events.get('seat', 10 ** 6))
            else:
                inside = False
            if held and inside and pulled < 0.76:
                off = math.hypot(d.x, d.z)
                ang = (hip.to_3x3().col[1]).angle(S.to_3x3().col[1])
                worst = max(worst, off + ang * 0.3)
            if f % step and f != frames and f not in events.values():
                continue
            jian.matrix_world = S
            scab.matrix_world = hip
            for v in views:
                tgt, dirv, size, lens = VIEWS[v]
                if v.startswith('hand'):
                    tgt = hand.translation if held or f >= events.get('grip', 0) - 3 else hip.translation
                if lens == 'game':
                    cam.data.type = 'PERSP'
                    cam.data.sensor_fit = 'VERTICAL'
                    cam.data.angle_y = math.radians(55)
                    d3 = Vector(dirv).normalized()
                    cam.location = Vector(tgt) + d3 * size
                    cam.rotation_euler = (-d3).to_track_quat('-Z', 'Y').to_euler()
                    sc.render.filepath = f'{outdir}/{name}-{v}-{f:03d}.png'
                    bpy.ops.render.render(write_still=True)
                else:
                    look.shot(f'{outdir}/{name}-{v}-{f:03d}.png', tgt, dirv, size)
        report[name] = dict(frames=frames, worst_off_line=round(worst, 4))
        print('PREVIEW', name, json.dumps(report[name]))
    bpy.data.objects.remove(jian)
    bpy.data.objects.remove(scab)
    fig.assign(None)
    return report
