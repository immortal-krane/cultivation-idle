"""Eye shader drawn by position on the ball: iris with fibres, limbal ring, pupil, wet cornea."""
import bpy, math
def eye_material(name, centres, R, iris_r=5.8, colour=((.17, .064, .025), (.70, .32, .14))):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; N = t.nodes; L = t.links; N.clear()
    def n(k, **a):
        x = N.new(k)
        for q, v in a.items(): setattr(x, q, v)
        return x
    def math_(op, a, b=None):
        x = n('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            else: L.new(v, x.inputs[i])
        return x.outputs[0]
    pos = n('ShaderNodeAttribute', attribute_name='eye_uv'); sep = n('ShaderNodeSeparateXYZ'); L.new(pos.outputs['Vector'], sep.inputs[0])
    x, z = sep.outputs[0], sep.outputs[1]
    rad = math_('POWER', math_('ADD', math_('MULTIPLY', x, x), math_('MULTIPLY', z, z)), .5); u = math_('DIVIDE', rad, iris_r)
    ang = math_('ARCTAN2', z, x); comb = n('ShaderNodeCombineXYZ'); L.new(math_('MULTIPLY', ang, 9.), comb.inputs[0]); L.new(math_('MULTIPLY', u, 1.3), comb.inputs[1])
    noise = n('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 1.6; noise.inputs['Detail'].default_value = 5; L.new(comb.outputs[0], noise.inputs['Vector'])
    fib = n('ShaderNodeMix', data_type='RGBA'); fr = n('ShaderNodeMapRange'); L.new(noise.outputs[0], fr.inputs[0]); fr.inputs[1].default_value = .32; fr.inputs[2].default_value = .68; L.new(fr.outputs[0], fib.inputs[0]); fib.inputs[6].default_value = (*colour[0], 1); fib.inputs[7].default_value = (*colour[1], 1)
    ramp = n('ShaderNodeValToRGB'); L.new(u, ramp.inputs[0]); e = ramp.color_ramp.elements
    e[0].position = .33; e[0].color = (0, 0, 0, 1); e[1].position = .39; e[1].color = (1, 1, 1, 1)
    a = e.new(.84); a.color = (.85, .85, .85, 1); a = e.new(.96); a.color = (.12, .12, .12, 1)
    mul = n('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mul.inputs[0].default_value = 1; L.new(fib.outputs[2], mul.inputs[6]); L.new(ramp.outputs[0], mul.inputs[7])
    # the upper lid shades the iris, light gathers low in it
    dk = n('ShaderNodeMapRange'); L.new(z, dk.inputs[0]); dk.inputs[1].default_value = -5; dk.inputs[2].default_value = 4; dk.inputs[3].default_value = 1.6; dk.inputs[4].default_value = .5
    lit = n('ShaderNodeVectorMath', operation='SCALE'); L.new(mul.outputs[2], lit.inputs[0]); L.new(dk.outputs[0], lit.inputs['Scale'])
    edge = n('ShaderNodeMapRange'); L.new(u, edge.inputs[0]); edge.inputs[1].default_value = .94; edge.inputs[2].default_value = 1.09
    whi = n('ShaderNodeMix', data_type='RGBA'); far = n('ShaderNodeMapRange'); L.new(rad, far.inputs[0]); far.inputs[1].default_value = 5.5; far.inputs[2].default_value = 11
    L.new(far.outputs[0], whi.inputs[0]); whi.inputs[6].default_value = (.33, .275, .25, 1); whi.inputs[7].default_value = (.34, .19, .155, 1)
    col = n('ShaderNodeMix', data_type='RGBA'); L.new(edge.outputs[0], col.inputs[0]); L.new(lit.outputs[0], col.inputs[6]); L.new(whi.outputs[2], col.inputs[7])
    p = n('ShaderNodeBsdfPrincipled'); L.new(col.outputs[2], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .32
    p.inputs['Coat Weight'].default_value = .16; p.inputs['Specular IOR Level'].default_value = .0; p.inputs['Coat Roughness'].default_value = .03; p.inputs['Subsurface Weight'].default_value = .08; p.inputs['Subsurface Radius'].default_value = (.004, .002, .001)
    L.new(p.outputs[0], n('ShaderNodeOutputMaterial').inputs[0]); return m
def dress_eyes(eyes, info):
    """keep only the opaque ball, remember where each point lies round its own iris (mm)"""
    me = eyes.data; c = info['eye']; R = info['R']
    at = me.attributes.new('eye_uv', 'FLOAT_VECTOR', 'POINT')
    for v in me.vertices:
        s = 1 if v.co.x > 0 else -1; p = v.co * 1000; at.data[v.index].vector = ((p.x - s * c[0]) * s, p.z - c[2], 0)
        if p.y - c[1] > 0: at.data[v.index].vector = (20, 0, 0)
    me.materials.clear(); me.materials.append(eye_material('eye', c, R))
