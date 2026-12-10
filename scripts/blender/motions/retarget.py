"""Puts motions from Quaternius' Universal Animation Library (CC0) on a Meshy-rigged figure.

blender --background --python scripts/blender/motions/retarget.py -- <library.glb> <figure.glb> <out.glb> [--set player] [--only Talk,Kneel] [--preview <dir>]
blender --background --python scripts/blender/motions/retarget.py -- <clips.fbx,...> <figure.glb> <out.glb> --rig iglesias --as SwordTryDraw,SwordTrySheathe
blender --background --python scripts/blender/motions/retarget.py -- <library.glb> <figure.glb> <out.glb> --set player --figure mixamo --fps 30 --extra SwordReady=Sword_Idle,...

--figure mixamo: the figure is rigged by Mixamo (its bones named without "mixamorig:", fingers as
RightIndex1), so its spine runs Hips, Spine, Spine1, Spine2, Neck rather than Meshy's
Hips, Spine02, Spine01, Spine, neck.
--fps: the rate the figure's own clips were made at, kept as they are (otherwise the scene's 24).
--extra Name=LibraryClip,...: more clips to add under the game's names.
--rig manny: the library is on Unreal's UE5 mannequin (the Cosindra combat clips), not Quaternius's.

--rig iglesias: Kevin Iglesias' animations (one clip an FBX, his own 56-bone skeleton, "B-hips",
"B-hand.R"), each FBX's clip added under the name in --as, in order.
--rig mixamo: Mixamo's (one clip an FBX downloaded without skin; "mixamorig:Hips", "...:RightHand").

The players: --set player, on art/models/player-male.glb and player-female.glb (their sword clips
are kept). Everybody else (townsfolk, cast): no --set.

The library is a 65-bone mannequin; the cast and townsfolk are Meshy's 24-bone rig (Hips, three
spine bones, neck, Head, the arms to the hands, the legs to the toes). Each figure bone follows the
library bone it matches (MAP). The two skeletons stand in different rest poses (a T against an A,
bones pointing different ways), so each figure bone is first swung to point where its library bone
points at rest; from then on it turns exactly as the library bone turns from its rest, in the
world. The hips also move as the library's pelvis moves, scaled by the two figures' hip heights.

The library file to use is the one without root motion (UAL1_Standard.glb): the game moves people
itself. The figure keeps the clips it had (Walk, Run, Stand, and a swordsman's sword clips); the new
ones are added under the game's names (CLIPS), which never contain "idle", "walk" or "run", so the
game's clip picker (playerModel.ts, pickClips) does not mistake one for those.
"""
import bpy, sys, os, math
from mathutils import Matrix, Vector

args = sys.argv[sys.argv.index('--') + 1:]
lib_path, fig_path, out_path = args[0], args[1], args[2]
opt = {args[i][2:]: args[i + 1] for i in range(3, len(args) - 1) if args[i].startswith('--')}

# The game's name for each clip, and the library clip it is made from. A name the figure already
# has is replaced: its plain moves (Stand, Walk, Run; the player's Idle, Dodge, Flinch, Cast and
# unarmed strikes) all come from the library now. The sword clips (Sword*) are never touched: the
# library has nothing for drawing, cutting, guarding or sheathing a jian.
PEOPLE = {
    'Stand': 'Idle_Loop',
    'Walk': 'Walk_Loop',
    'Run': 'Jog_Fwd_Loop',
    'Wait': 'Idle_Loop',
    'Talk': 'Idle_Talking_Loop',
    'Kneel': 'Fixing_Kneeling',
    'Lift': 'PickUp_Table',
    'Use': 'Interact',
    'Push': 'Push_Loop',
    'Sit': 'Sitting_Idle_Loop',
    'SitTalk': 'Sitting_Talking_Loop',
    'Crouch': 'Crouch_Idle_Loop',
    'Stroll': 'Walk_Formal_Loop',
    'Dance': 'Dance_Loop',
}

# The player (--set player): the plain moves the sword rig borrows by name (swordPlay.ts, OldClip),
# the unarmed strikes, and what the walk plays when you jump, swim, gather, open a cache or talk.
PLAYER = {
    'Idle': 'Idle_Loop',
    'Stand': 'Idle_Loop',
    'Walk': 'Walk_Loop',
    'Run': 'Sprint_Loop',
    'Dodge': 'Roll',
    'Flinch': 'Hit_Chest',
    'Cast': 'Spell_Simple_Shoot',
    'Attack': 'Punch_Jab',
    'Slash2': 'Punch_Cross',
    'Slash3': 'Punch_Jab',
    'Heavy': 'Sword_Attack',
    'JumpAir': 'Jump_Loop',
    'JumpLand': 'Jump_Land',
    'Swim': 'Swim_Fwd_Loop',
    'Tread': 'Swim_Idle_Loop',
    'Kneel': 'Fixing_Kneeling',
    'Lift': 'PickUp_Table',
    'Talk': 'Idle_Talking_Loop',
}
# The players' files are the biggest (their own sword clips and fingers): near the 6 MB the art
# build ships (scripts/build-art.mjs, MODEL_LIMIT), so they carry only what the walk plays.

CLIPS = dict(PLAYER if opt.get('set') == 'player' else PEOPLE)
for pair in filter(None, opt.get('extra', '').split(',')):
    name, lib_clip = pair.split('=')
    CLIPS[name] = lib_clip
RIG = opt.get('rig', 'quaternius')
FBX_RIGS = ('iglesias', 'mixamo')
if RIG in FBX_RIGS:
    CLIPS = {name: f'fbx{i}' for i, name in enumerate(opt['as'].split(','))}

# Figure bone: (library bone, the bone it points toward, in each skeleton; None: along its own length).
MAP = {
    'Hips': ('pelvis', 'Spine02', 'spine_01'),
    'Spine02': ('spine_01', 'Spine01', 'spine_02'),
    'Spine01': ('spine_02', 'Spine', 'spine_03'),
    'Spine': ('spine_03', 'neck', 'neck_01'),
    'neck': ('neck_01', 'Head', 'Head'),
    'Head': ('Head', None, None),
}
PELVIS, FEET = 'pelvis', ['foot_l', 'foot_r']
for side, s in (('Left', 'l'), ('Right', 'r')) if RIG in ('quaternius', 'manny') else ():
    MAP.update({
        f'{side}Shoulder': (f'clavicle_{s}', f'{side}Arm', f'upperarm_{s}'),
        f'{side}Arm': (f'upperarm_{s}', f'{side}ForeArm', f'lowerarm_{s}'),
        f'{side}ForeArm': (f'lowerarm_{s}', f'{side}Hand', f'hand_{s}'),
        f'{side}Hand': (f'hand_{s}', None, f'middle_01_{s}'),
        f'{side}UpLeg': (f'thigh_{s}', f'{side}Leg', f'calf_{s}'),
        f'{side}Leg': (f'calf_{s}', f'{side}Foot', f'foot_{s}'),
        f'{side}Foot': (f'foot_{s}', f'{side}ToeBase', f'ball_{s}'),
        f'{side}ToeBase': (f'ball_{s}', None, None),
    })
    # The swordsmen's fingers (scripts/blender/swordplay), where the figure has them.
    for finger, lib_finger, n in (('Index', 'index', 3), ('Middle', 'middle', 3), ('Ring', 'ring', 3), ('Pinky', 'pinky', 3), ('Thumb', 'thumb', 2)):
        for k in range(1, n + 1):
            MAP[f'{side}{finger}{k}'] = (f'{lib_finger}_0{k}_{s}', f'{side}{finger}{k + 1}' if k < n else None, f'{lib_finger}_0{k + 1}_{s}' if k < n else None)


if RIG == 'iglesias':
    # His skeleton: one chest bone where the figure has two spine bones under the neck (both follow it).
    MAP = {
        'Hips': ('B-hips', 'Spine02', 'B-spine'),
        'Spine02': ('B-spine', 'Spine01', 'B-chest'),
        'Spine01': ('B-chest', 'Spine', 'B-neck'),
        'Spine': ('B-chest', 'neck', 'B-neck'),
        'neck': ('B-neck', 'Head', 'B-head'),
        'Head': ('B-head', None, None),
    }
    PELVIS, FEET = 'B-hips', ['B-foot.L', 'B-foot.R']
    for side, s in (('Left', 'L'), ('Right', 'R')):
        MAP.update({
            f'{side}Shoulder': (f'B-shoulder.{s}', f'{side}Arm', f'B-upperArm.{s}'),
            f'{side}Arm': (f'B-upperArm.{s}', f'{side}ForeArm', f'B-forearm.{s}'),
            f'{side}ForeArm': (f'B-forearm.{s}', f'{side}Hand', f'B-hand.{s}'),
            f'{side}Hand': (f'B-hand.{s}', None, f'B-middleFinger01.{s}'),
            f'{side}UpLeg': (f'B-thigh.{s}', f'{side}Leg', f'B-shin.{s}'),
            f'{side}Leg': (f'B-shin.{s}', f'{side}Foot', f'B-foot.{s}'),
            f'{side}Foot': (f'B-foot.{s}', f'{side}ToeBase', f'B-toe.{s}'),
            f'{side}ToeBase': (f'B-toe.{s}', None, None),
        })
        for finger, lib_finger, n in (('Index', 'indexFinger', 3), ('Middle', 'middleFinger', 3), ('Ring', 'ringFinger', 3), ('Pinky', 'pinky', 3), ('Thumb', 'thumb', 2)):
            for k in range(1, n + 1):
                MAP[f'{side}{finger}{k}'] = (f'B-{lib_finger}0{k}.{s}', f'{side}{finger}{k + 1}' if k < n else None, f'B-{lib_finger}0{k + 1}.{s}' if k < n else None)


if RIG == 'manny':
    # Unreal's own mannequin (UE5 Manny: the Cosindra combat clips), the library's names but five
    # spine bones and two in the neck: every other one carries the figure's three.
    MAP.update({
        'Hips': ('pelvis', 'Spine02', 'spine_01'),
        'Spine02': ('spine_01', 'Spine01', 'spine_03'),
        'Spine01': ('spine_03', 'Spine', 'spine_05'),
        'Spine': ('spine_05', 'neck', 'neck_01'),
        'neck': ('neck_01', 'Head', 'head'),
        'Head': ('head', None, None),
    })


if opt.get('figure') == 'mixamo':
    # Mixamo's spine and neck names on the figure's side; the library's side is unchanged.
    FIG = {'Spine02': 'Spine', 'Spine01': 'Spine1', 'Spine': 'Spine2', 'neck': 'Neck'}
    MAP = {FIG.get(t, t): (s_, FIG.get(tt, tt) if tt else None, ss) for t, (s_, tt, ss) in MAP.items()}


def clear():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)


def load(path, heuristic):
    before = set(bpy.data.objects)
    acts = set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=path, bone_heuristic=heuristic)
    new = [o for o in bpy.data.objects if o not in before]
    arm = next(o for o in new if o.type == 'ARMATURE')
    return arm, new, [a for a in bpy.data.actions if a not in acts]


def rot(m):
    return m.to_3x3().normalized()


def rest_world(arm, name):
    """A bone's rest, in the world: (rotation, head)."""
    b = arm.data.bones[name]
    M = arm.matrix_world @ b.matrix_local
    return rot(M), M.translation.copy()


SOCKETS = ('SwordHand', 'SwordHip', 'GripLeft')


def direction(arm, name, toward):
    r, h = rest_world(arm, name)
    if toward:
        return (rest_world(arm, toward)[1] - h).normalized()
    b = arm.data.bones[name]
    if arm is not fig:
        return (arm.matrix_world.to_3x3() @ (b.tail_local - b.head_local)).normalized()
    # The figure is read with its bones as the file has them (their tails say nothing), so an end
    # bone points toward its children (a hand to its middle finger, the head to its top), or on
    # along its parent's line if it has none.
    kids = [c for c in b.children if c.name not in SOCKETS]
    mid = [c for c in kids if 'Middle1' in c.name]
    if mid or kids:
        to = sum((rest_world(arm, c.name)[1] for c in (mid or kids)), Vector()) / len(mid or kids)
        return (to - h).normalized()
    return (h - rest_world(arm, b.parent.name)[1]).normalized()


clear()
if 'fps' in opt:
    bpy.context.scene.render.fps = int(opt['fps'])
# The figure as its file has it (Blender's default reading keeps each bone's frame the file's own,
# so the sword sockets come out as they went in); the library with its bones pointed at their
# children, which its offsets below are worked out from.
fig, fig_objs, fig_acts = load(fig_path, 'BLENDER')
# Run again on its own output, the clips it made before are made afresh, not doubled. With --only,
# only those: the figure keeps every other clip it has.
only = set(opt['only'].split(',')) if 'only' in opt else None
for a in fig_acts:
    if a.name.split('.')[0] in CLIPS and (not only or a.name.split('.')[0] in only):
        bpy.data.actions.remove(a)
scene = bpy.context.scene
fps = scene.render.fps
if RIG in FBX_RIGS:
    lib_objs, lib_acts = [], []
    for i, path in enumerate(lib_path.split(',')):
        before, acts = set(bpy.data.objects), set(bpy.data.actions)
        bpy.ops.import_scene.fbx(filepath=path, automatic_bone_orientation=True)
        new = [o for o in bpy.data.objects if o not in before]
        a = next(a for a in bpy.data.actions if a not in acts)
        a.name = f'fbx{i}'  # as CLIPS names it
        # His root is keyed with a quarter turn and a hundredfold scale that undo the file's own
        # (the armature's): gone, the motion stands in the same frame as his rest.
        for bag in (cb for layer in a.layers for strip in layer.strips for cb in strip.channelbags):
            for fc in [fc for fc in bag.fcurves if '"B-root"' in fc.data_path]:
                bag.fcurves.remove(fc)
        lib_objs += new
        lib_acts.append(a)
    lib = next(o for o in lib_objs if o.type == 'ARMATURE')
    if RIG == 'iglesias':
        # The files stand him up along -Y facing -Z; the figure stands up +Z facing -Y.
        lib.matrix_world = Matrix.Rotation(-math.pi / 2, 4, 'X') @ lib.matrix_world
    else:
        # Mixamo's names carry a prefix ("mixamorig:", sometimes with a digit): the same bones as
        # the figure's own (Meshy rigs after Mixamo), but three spine bones where it has three too.
        pre = next(b.name for b in lib.data.bones if b.name.endswith('Hips'))[:-4]
        MAP = {
            'Hips': (pre + 'Hips', 'Spine02', pre + 'Spine'),
            'Spine02': (pre + 'Spine', 'Spine01', pre + 'Spine1'),
            'Spine01': (pre + 'Spine1', 'Spine', pre + 'Spine2'),
            'Spine': (pre + 'Spine2', 'neck', pre + 'Neck'),
            'neck': (pre + 'Neck', 'Head', pre + 'Head'),
            'Head': (pre + 'Head', None, pre + 'HeadTop_End'),
        }
        PELVIS, FEET = pre + 'Hips', [pre + 'LeftFoot', pre + 'RightFoot']
        for side in ('Left', 'Right'):
            M = lambda n: pre + side + n
            MAP.update({
                f'{side}Shoulder': (M('Shoulder'), f'{side}Arm', M('Arm')),
                f'{side}Arm': (M('Arm'), f'{side}ForeArm', M('ForeArm')),
                f'{side}ForeArm': (M('ForeArm'), f'{side}Hand', M('Hand')),
                f'{side}Hand': (M('Hand'), None, M('HandMiddle1')),
                f'{side}UpLeg': (M('UpLeg'), f'{side}Leg', M('Leg')),
                f'{side}Leg': (M('Leg'), f'{side}Foot', M('Foot')),
                f'{side}Foot': (M('Foot'), f'{side}ToeBase', M('ToeBase')),
                f'{side}ToeBase': (M('ToeBase'), None, M('Toe_End')),
            })
            for finger, n in (('Index', 3), ('Middle', 3), ('Ring', 3), ('Pinky', 3), ('Thumb', 2)):
                for k in range(1, n + 1):
                    MAP[f'{side}{finger}{k}'] = (M(f'Hand{finger}{k}'), f'{side}{finger}{k + 1}' if k < n else None, M(f'Hand{finger}{k + 1}'))
    lib_fps = scene.render.fps  # the importer sets the scene's rate to the file's
    scene.render.fps = fps
    for o in lib_objs[1:]:
        if o is not lib and o.type == 'ARMATURE':
            o.hide_render = True
else:
    lib, lib_objs, lib_acts = load(lib_path, 'TEMPERANCE')
    lib_fps = fps

# Each figure bone's turn from its library bone, fixed once at rest.
offset = {}
for t, (s, t_to, s_to) in MAP.items():
    if t not in fig.data.bones or s not in lib.data.bones:
        continue
    S_rest, _ = rest_world(lib, s)
    T_rest, _ = rest_world(fig, t)
    if RIG == 'iglesias' and t == 'Head':
        # His head bone's own direction is a guess (its one child, the jaw, sits on it): both heads
        # are set on along their necks.
        d_fig = (rest_world(fig, t)[1] - rest_world(fig, 'neck')[1]).normalized()
        d_lib = (rest_world(lib, s)[1] - rest_world(lib, 'B-neck')[1]).normalized()
    else:
        d_fig, d_lib = direction(fig, t, t_to), direction(lib, s, s_to)
    swing = d_fig.rotation_difference(d_lib).to_matrix()
    offset[t] = S_rest.inverted() @ (swing @ T_rest)

fig_obj_rot = rot(fig.matrix_world)
fig_obj_inv = fig.matrix_world.inverted()


def foot_height(arm, hips, feet):
    return rest_world(arm, hips)[1].z - min(rest_world(arm, f)[1].z for f in feet)


scale = foot_height(fig, 'Hips', ['LeftFoot', 'RightFoot']) / foot_height(lib, PELVIS, FEET)
_, lib_pelvis_rest = rest_world(lib, PELVIS)
_, fig_hips_rest = rest_world(fig, 'Hips')

# Parents before children.
order = []
def walk(b):
    order.append(b)
    for c in b.children:
        walk(c)
for b in fig.data.bones:
    if not b.parent:
        walk(b)

fig.animation_data_create()
lib.animation_data_create()
made = []
for game_name, lib_name in CLIPS.items():
    if only and game_name not in only:
        continue
    src = next((a for a in lib_acts if a.name == lib_name), None)
    if not src:
        print('MISSING', lib_name)
        continue
    lib.animation_data.action = src
    if hasattr(lib.animation_data, 'action_slot') and src.slots:
        lib.animation_data.action_slot = src.slots[0]
    a0, a1 = src.frame_range
    # Sampled at the figure's rate, whatever the library's.
    f0, f1 = 0, int(round((a1 - a0) * fps / lib_fps))
    act = bpy.data.actions.new(game_name)
    act.use_fake_user = True
    fig.animation_data.action = act
    unit = 1.0
    if RIG in FBX_RIGS or RIG == 'manny':
        # His hips are keyed in their own units (and the mannequin's root moves under its pelvis): they move as his pelvis moves from the clip's
        # first frame (each clip starts standing), measured in his own leg lengths.
        scene.frame_set(int(a0))
        world = lambda n: (lib.matrix_world @ lib.pose.bones[n].matrix).translation
        lib_pelvis_rest = world(PELVIS).copy()
        unit = foot_height(lib, PELVIS, FEET) / (lib_pelvis_rest.z - min(world(n).z for n in FEET))
    for f in range(f0, f1 + 1):
        at = a0 + f * lib_fps / fps
        scene.frame_set(int(math.floor(at)), subframe=at - math.floor(at))
        pose = {}  # figure bone: its pose in armature space, worked out down the chain
        for b in order:
            pb = fig.pose.bones[b.name]
            rest = b.matrix_local
            if b.parent:
                chain = pose[b.parent.name] @ b.parent.matrix_local.inverted() @ rest
            else:
                chain = rest.copy()
            if b.name in offset:
                s = MAP[b.name][0]
                S = rot(lib.matrix_world @ lib.pose.bones[s].matrix)
                R = fig_obj_rot.inverted() @ (S @ offset[b.name])
                if not b.parent or b.name == 'Hips':
                    moved = (lib.matrix_world @ lib.pose.bones[PELVIS].matrix).translation - lib_pelvis_rest
                    p = fig_obj_inv @ (fig_hips_rest + moved * unit * scale)
                else:
                    p = chain.translation
                want = Matrix.Translation(p) @ R.to_4x4()
            else:
                want = chain
            pose[b.name] = want
            pb.rotation_mode = 'QUATERNION'
            pb.matrix_basis = chain.inverted() @ want
            pb.keyframe_insert('rotation_quaternion', frame=f - f0)
            if b.name == 'Hips':
                pb.keyframe_insert('location', frame=f - f0)
    made.append((game_name, f1 - f0))
    print('CLIP', game_name, 'from', lib_name, f1 - f0 + 1, 'frames')

fig.animation_data.action = None
for pb in fig.pose.bones:
    pb.location = (0, 0, 0)
    pb.rotation_quaternion = (1, 0, 0, 0)

if 'preview' in opt:
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import preview
    for o in lib_objs:
        o.hide_render = True
    preview.render(fig, [n for n, _ in made], opt['preview'])

# The library goes; the figure keeps its own clips and gains the new.
for o in lib_objs:
    bpy.data.objects.remove(o)
for a in lib_acts:
    bpy.data.actions.remove(a)
bpy.ops.export_scene.gltf(filepath=out_path, export_format='GLB', use_active_scene=True, export_animations=True, export_animation_mode='ACTIONS',
                          export_yup=True, export_force_sampling=True, export_def_bones=False, export_optimize_animation_size=True)
print('WROTE', out_path, os.path.getsize(out_path))
