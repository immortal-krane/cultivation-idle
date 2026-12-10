"""Pictures of a finished figure (as the game gets it, sleeves and all) playing a run of clips one
after another, the sword on its sockets as the game puts it: for watching a whole performance, idle
through draw, cuts and sheathe, frame by frame from the front and the side.

blender --background --python scripts/blender/swordplay/review.py -- <figure.glb> <timing.json> <outdir>
      [--clips Idle,SwordDraw,SwordReady,SwordCut1,SwordRecover1,SwordSheathe,Idle] [--views front,side] [--step 1]
      [--hold 6]   (frames of each looping clip shown before the next)
      views: front, side, three, hand (the sword hand at the hilt), and close on either hand wherever
      it is: rhf/rhs/rhb, lhf/lhs/lhb (front, outer side, back of the hand)

Writes <outdir>/<n>-<view>.png, numbered through the whole run, and prints which clip each is.
"""
import bpy, sys, os, json
from mathutils import Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import look, gear  # noqa: E402
from preview import VIEWS, in_hand  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:]
src, timing_path, outdir = args[0], args[1], args[2]
opt = {args[i][2:]: args[i + 1] for i in range(3, len(args) - 1) if args[i].startswith('--')}
clips = opt.get('clips', 'Idle,SwordDraw,SwordReady,SwordCut1,SwordRecover1,SwordSheathe,Idle').split(',')
views = opt.get('views', 'front,side').split(',')
step = int(opt.get('step', '1'))
hold = int(opt.get('hold', '8'))
timing = json.load(open(timing_path))['clips']
os.makedirs(outdir, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
for o in bpy.data.objects:
    if o.name == 'Icosphere':
        o.hide_render = True
sc = bpy.context.scene
look.setup((360, 480))
arm.animation_data_create()
# The gear as the game draws it: the sockets keep Blender's bone axes (the file's nodes have the
# same) and the game turns the gear's files back to the blade along +Y (swordDriver.ts, UPRIGHT), so
# the gear built in Blender's own axes sits on the socket as it is.
jian = bpy.data.objects.new('Jrev', gear.jian_mesh()); sc.collection.objects.link(jian)
scab = bpy.data.objects.new('Sbrev', gear.scabbard_mesh()); sc.collection.objects.link(scab)



CLOSE = {
    'rhf': ('RightHand', (0, -1, 0.1)), 'rhs': ('RightHand', (-1, -0.15, 0.1)), 'rhb': ('RightHand', (1, -0.3, 0.2)),
    'lhf': ('LeftHand', (0, -1, 0.1)), 'lhs': ('LeftHand', (1, -0.15, 0.1)), 'lhb': ('LeftHand', (-1, -0.3, 0.2)),
}


def socket(name):
    return look.socket_world(arm, name)


n = 0
for name in clips:
    act = bpy.data.actions.get(name)
    if act is None:
        print('NO CLIP', name)
        continue
    arm.animation_data.action = act
    if hasattr(arm.animation_data, 'action_slot') and act.slots:
        arm.animation_data.action_slot = act.slots[0]
    events = timing.get(name, {})
    f0, f1 = (int(round(x)) for x in act.frame_range)
    last = f0 + hold if not name.startswith('Sword') or name == 'SwordReady' else f1
    for f in range(f0, min(f1, last) + 1, step):
        sc.frame_set(f)
        bpy.context.view_layer.update()
        hip = socket('SwordHip')
        hand = socket('SwordHand')
        held = name.startswith('Sword') and in_hand(events, f)
        jian.matrix_world = hand if held else hip
        scab.matrix_world = hip
        for v in views:
            if v in CLOSE:
                # Close on one hand, wherever it is: rh/lh, then f(ront), s(ide) or b(ack of the hand).
                bone, dirv = CLOSE[v]
                tgt = arm.matrix_world @ arm.pose.bones[bone].head
                look.shot(f'{outdir}/{n:03d}-{v}.png', tgt, dirv, 0.34)
                continue
            tgt, dirv, size, _ = VIEWS[v]
            if v.startswith('hand'):
                tgt = hand.translation if held else hip.translation
            look.shot(f'{outdir}/{n:03d}-{v}.png', tgt, dirv, size)
        print('FRAME', n, name, f, 'held' if held else '')
        n += 1
print('REVIEWED', n)
