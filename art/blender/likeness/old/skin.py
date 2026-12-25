"""Skin: the CC0 photo texture, evened and tinted towards the sheets, with lips, warmth, pores and light under the skin."""
import bpy
TINT = dict(male=(.80, .74, .70), female=(.93, .87, .85)); SAT = dict(male=.90, female=.80); LIP = dict(male=(.40, .155, .115), female=(.52, .135, .105))
def dress(b, sex, image, info):
    me = b.data; lips = b.vertex_groups['lips'].index
    a = me.attributes.new('lip', 'FLOAT', 'POINT')
    for v in me.vertices:
        if any(g.group == lips for g in v.groups): a.data[v.index].value = 1
    m = bpy.data.materials.new('skin'); m.use_nodes = True; t = m.node_tree; N = t.nodes; L = t.links; N.clear()
    def n(k, **q):
        x = N.new(k)
        for z, v in q.items(): setattr(x, z, v)
        return x
    img = n('ShaderNodeTexImage'); img.image = bpy.data.images.load(image)
    tint = n('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); tint.inputs[0].default_value = 1; hs = n('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = SAT[sex]; L.new(img.outputs[0], hs.inputs['Color']); L.new(hs.outputs[0], tint.inputs[6]); tint.inputs[7].default_value = (*TINT[sex], 1)
    geo = n('ShaderNodeTexCoord'); blot = n('ShaderNodeTexNoise'); blot.inputs['Scale'].default_value = 28; blot.inputs['Detail'].default_value = 4; L.new(geo.outputs['Object'], blot.inputs['Vector'])
    mr = n('ShaderNodeMapRange'); L.new(blot.outputs[0], mr.inputs[0]); mr.inputs[1].default_value = .35; mr.inputs[2].default_value = .75; mr.inputs[4].default_value = .22
    warm = n('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); L.new(mr.outputs[0], warm.inputs[0]); L.new(tint.outputs[2], warm.inputs[6]); warm.inputs[7].default_value = (1, .78, .72, 1)
    lip = n('ShaderNodeAttribute', attribute_name='lip'); lm = n('ShaderNodeMath', operation='MULTIPLY'); L.new(lip.outputs['Fac'], lm.inputs[0]); lm.inputs[1].default_value = .62 if sex == 'male' else .62
    lc = n('ShaderNodeMix', data_type='RGBA'); L.new(lm.outputs[0], lc.inputs[0]); L.new(warm.outputs[2], lc.inputs[6]); lc.inputs[7].default_value = (*LIP[sex], 1)
    p = n('ShaderNodeBsdfPrincipled'); sc = n('ShaderNodeAttribute', attribute_name='hairline'); dk = n('ShaderNodeMix', data_type='RGBA'); L.new(sc.outputs['Fac'], dk.inputs[0]); L.new(lc.outputs[2], dk.inputs[6]); dk.inputs[7].default_value = (.045, .028, .021, 1); L.new(dk.outputs[2], p.inputs['Base Color']); p.inputs['Subsurface Weight'].default_value = .16; p.inputs['Subsurface Radius'].default_value = (1, .34, .18); p.inputs['Subsurface Scale'].default_value = .006
    rg = n('ShaderNodeMix', data_type='FLOAT'); L.new(lip.outputs['Fac'], rg.inputs[0]); rg.inputs[2].default_value = .52; rg.inputs[3].default_value = .36; L.new(rg.outputs[0], p.inputs['Roughness']); p.inputs['Specular IOR Level'].default_value = .38
    pore = n('ShaderNodeTexVoronoi'); pore.inputs['Scale'].default_value = 1300; L.new(geo.outputs['Object'], pore.inputs['Vector'])
    fine = n('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = 420; fine.inputs['Detail'].default_value = 3; L.new(geo.outputs['Object'], fine.inputs['Vector'])
    ad = n('ShaderNodeMath', operation='ADD'); L.new(pore.outputs['Distance'], ad.inputs[0]); L.new(fine.outputs[0], ad.inputs[1])
    bu = n('ShaderNodeBump'); bu.inputs['Strength'].default_value = .16 if sex == 'male' else .09; bu.inputs['Distance'].default_value = .0004; L.new(ad.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], p.inputs['Normal'])
    L.new(p.outputs[0], n('ShaderNodeOutputMaterial').inputs[0])
    me.materials.clear(); me.materials.append(m)
    for q in me.polygons: q.material_index = 0
