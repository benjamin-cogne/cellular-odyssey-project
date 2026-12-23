#!/usr/bin/env python3
"""Fabrique src/brain-data.js : maillages allégés du cerveau humain.

Source : Allen Human Reference Atlas - 3D, 2020 (Ding et al., J Comp Neurol 2016, doi:10.1002/cne.24080), mis en maillages par le HuBMAP
Human Reference Atlas, "3D Reference Organ for Brain, Female v1.3" (K. Browne, H. Schlehlein), doi:10.48539/HBM425.NDKM.969, licence CC BY 4.0.
  https://github.com/hubmapconsortium/ccf-releases  v2.0/models/3d-vh-f-allen-brain.glb
Usage : python3 tools/mk-brain.py 3d-vh-f-allen-brain.glb   (numpy, scipy, trimesh, fast-simplification, scikit-image)

L'atlas ne décrit qu'un hémisphère ; le fichier contient son symétrique. On ne garde qu'un côté, que le jeu reflète.
Repère du jeu, en centimètres : x vers l'avant, y vers le haut, z vers la droite ; le plan médian est z = 0. L'hémisphère gauche a donc z < 0.
Huit noms du fichier source sont décalés d'un cran (vérifié par les structures que chacun touche) : voir FIX.
Format d'un maillage (base64) : u16 sommets, u16 triangles, f32 pas, f32 x 3 origine, puis x y z (u8 x 3) par sommet, puis indices (varint, différence avec le plus grand vu).
BFD : surface externe d'un hémisphère, en cinq états de plissement (du plus lisse au cerveau adulte) partageant les mêmes sommets : u16 sommets, u16 triangles,
f32 pas, f32 x 3 origine, un octet de lobe par sommet, 5 x (x y z), indices. Les états lisses viennent d'un lissage de la surface adulte : ce ne sont pas des cerveaux de fœtus mesurés.
"""
import sys, re, json, struct, base64, os
import numpy as np, trimesh, fast_simplification as fs
from scipy.spatial import cKDTree

FIX = {'optic_radiation': 'posteroventral_putamen', 'posteroventral_putamen': 'paracingulate_gyrus', 'atrium_of_lateral_ventricle': 'rostral_gyrus',
       'paracingulate_gyrus': 'frontomarginal_gyrus', 'rostral_gyrus': 'frontal_pole', 'frontomarginal_gyrus': 'perirhinal', 'frontal_pole': 'optic_radiation',
       'perirhinal_gyrus_rostral_part_of_FuGt': 'atrium_of_lateral_ventricle'}
# clé du jeu : (structures sources réunies, triangles gardés)
K = {
 # cortex frontal
 'prg': ('precentral_gyrus', 1500), 'sfg': ('superior_frontal_gyrus', 2300), 'mfg': ('middle_frontal_gyrus', 1700), 'ift': ('inferior_frontal_gyrus_triangular_part', 700),
 'ifo': ('inferior_frontal_gyrus_opercular_part', 460), 'rec': ('gyrus_rectus_straight_gyrus', 300), 'mog': ('medial_orbital_gyrus', 340), 'aog': ('anterior_intermediate_orbital_gyrus', 220),
 'pog': ('posterior_intermediate_orbital_gyrus', 300), 'log': ('lateral_orbital_gyrus', 420), 'pcr': ('paracentral_lobule_rostral_part', 420), 'fop': ('frontal_operculum', 240),
 'pcg': ('paracingulate_gyrus', 420), 'rog': ('rostral_gyrus', 160), 'fmg': ('frontomarginal_gyrus', 200), 'frp': ('frontal_pole', 260),
 # pariétal
 'poc': ('postcentral_gyrus', 1300), 'spl': ('supraparietal_lobule', 1300), 'smg': ('supramarginal_gyrus', 760), 'ang': ('angular_gyrus', 900), 'pcu': ('precuneus', 1200),
 'pcc': ('paracentral_lobule_caudal_part', 320), 'pop': ('parietal_operculum', 240),
 # temporal
 'stg': ('superior_temporal_gyrus', 800), 'mtg': ('middle_temporal_gyrus', 1300), 'itg': ('inferior_temporal_gyrus', 900), 'fug': ('occipitotemporal_fusiform_gyrus_temporal_part', 640),
 'hes': ('transverse_temporal_gyrus_Heschls_gyrus', 260), 'plt': ('planum_temporale', 280), 'tpo': ('temporal_pole', 420), 'plp': ('planum_polare', 360),
 # occipital
 'ocp': ('occipital_pole', 260), 'cun': ('cuneus', 850), 'lig': ('lingual_gyrus_medial_occipitotemporal_gyrus', 1000), 'fuo': ('lateral_occipitotemporal_fusiform_gyrus_occipital_part', 320),
 'iog': ('inferior_occipital_gyrus', 700), 'sog': ('superior_occipital_gyrus', 850),
 # insula et cortex limbique
 'ins': ('short_insular_gyri limen_insula frontal_agranular_insular_cortex_area_Fl temporal_agranular_insular_cortex_area_Tl', 460), 'inl': ('long_insular_gyri', 280),
 'cga': ('cingulate_gyrus_rostral_anterior_part', 560), 'cgp': ('cingulate_gyrus_caudal_posterior_part', 620), 'isc': ('ingulo_parahippocampal_isthmus', 100), 'scg': ('subcallosal_gyrus_parolfactory_gyrus', 120),
 'pha': ('anterior_parahippocampal_gyrus', 260), 'php': ('posterior_parahippocampal_gyrus', 240), 'amb': ('gyrus_ambiens', 80), 'prh': ('perirhinal', 200),
 'hph': ('head_of_hippocampus', 300), 'hpb': ('body_of_hippocampus', 260), 'hpt': ('tail_of_hippocampus', 260),
 # amygdale, septum
 'aml': ('lateral_nucleus', 220), 'amb1': ('basolateral_nucleus_basal_nucleus', 200), 'amb2': ('basomedial_nucleus_accessory_basal_nucleus', 100), 'amc': ('central_nuclear_group', 80),
 'amm': ('medial_nucleus', 70), 'amk': ('anterior_cortical_nucleus posterior_cortical_nucleus', 160), 'ama': ('anterior_amygdaloid_area amygdalohippocampal_area', 160),
 'sep': ('septal_nuclei', 300), 'bst': ('bed_nucleus_of_stria_terminalis', 240),
 # olfaction
 'olb': ('olfactory_bulb', 8), 'olt': ('olfactory_tract', 100), 'aon': ('anterior_olfactory_nucleus', 14), 'pir': ('piriform_region', 220), 'olg': ('lateral_olfactory_gyrus', 90),
 # noyaux de la base
 'cah': ('head_of_caudate', 560), 'cab': ('body_of_caudate', 460), 'cat': ('tail_of_caudate', 300), 'put': ('putamen posteroventral_putamen', 700), 'acb': ('nucleus_accumbens', 240),
 'gpe': ('external_segment_of_globus_pallidus', 280), 'gpi': ('internal_segment_of_globus_pallidus', 220), 'cla': ('claustrum', 560), 'bfb': ('basal_forebrain', 280), 'stn': ('subthalamic_nucleus', 130),
 # thalamus, épithalamus
 'tan': ('anterior_nuclear_complex_of_thalamus', 140), 'tld': ('lateral_dorsal_nucleus_of_thalamus', 120), 'tmd': ('mediodorsal_nucleus_of_thalamus', 240),
 'tre': ('reuniens_nucleus_medioventral_nucleus_of_thalamus midline_nuclear_complex', 200), 'tlp': ('lateral_posterior_nucleus_of_thalamus', 180), 'pul': ('pulvinar_of_thalamus', 280),
 'tva': ('ventral_anterior_nucleus_of_thalamus', 240), 'tvl': ('ventral_lateral_nucleus_of_thalamus', 260), 'vpl': ('ventral_posterior_lateral_nucleus', 200), 'vpm': ('ventral_posterior_medial_nucleus', 130),
 'lgn': ('dorsal_lateral_geniculate_nucleus', 130), 'mgn': ('medial_geniculate_nuclei', 100), 'tcm': ('centromedian_nucleus_of_thalamus', 140), 'tpf': ('parafascicular_nucleus_of_thalamus', 100),
 'hab': ('habenular_nuclei', 100), 'pin': ('pineal_body', 90), 'zin': ('zona_incerta', 200),
 # hypothalamus
 'hpo': ('preoptic_region_of_HTH', 150), 'hso': ('supraoptic_region_of_HTH', 200), 'htu': ('tuberal_region_of_HTH', 260), 'hma': ('mammillary_region_of_HTH', 240),
 # mésencéphale, pont, bulbe
 'suc': ('superior_colliculus', 72), 'ifc': ('inferior_colliculus', 140), 'ptc': ('pretectal_region', 56), 'rdn': ('red_nucleus', 100), 'snr': ('substantia_nigra', 118), 'mbt': ('midbrain_tegmentum', 320),
 'cpd': ('cerebral_peduncle_crus_cerebri', 240), 'pob': ('basilar_part_of_pons', 380), 'pot': ('pontine_tegmentum', 280), 'pyr': ('pyramidal_part_of_medulla_oblongata', 110), 'mdt': ('tegmentum_of_medulla_oblongata', 320), 'ino': ('inferior_olive', 120),
 # cervelet
 'cbv': ('cerebellar_vermis', 1300), 'cbp': ('paravermis_of_cerebellum', 900), 'cbl': ('lateral_hemisphere_of_cerebellum', 2600), 'cbn': ('cerebellar_deep_nuclei', 260),
 'scp': ('superior_cerebellar_peduncle_brachium_conjunctivum', 160), 'mcp': ('middle_cerebellar_peduncle', 220), 'icp': ('inferior_cerebellar_peduncle', 110),
 # faisceaux
 'wmf': ('white_matter_of_forebrain', 5200), 'wmh': ('white_matter_of_hindbrain', 1500), 'cca': ('corpus_callosum', 900), 'aco': ('anterior_commissure', 180), 'fnx': ('fornix', 360), 'mtt': ('mammillothalamic_tract', 120), 'opt': ('optic_tract', 200), 'opr': ('optic_radiation', 500),
 # ventricules
 'lva': ('anterior_horn_of_lateral_ventricle', 500), 'lvb': ('body_of_lateral_ventricle', 360), 'lvt': ('atrium_of_lateral_ventricle', 90), 'lvp': ('posterior_horn_of_lateral_ventricle', 180), 'lvi': ('inferior_horn_of_lateral_ventricle', 340),
 'v3': ('third_ventricle', 320), 'aqd': ('cerebral_aqueduct', 76), 'v4': ('fourth_ventricle', 240), 'ccm': ('central_canal_of_medulla_oblongata', 12)}
MID = {'och': ('VH_F_optic_chiasm', 420)}      # sur la ligne médiane

def main(src, out):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from glb import load
    P = {}
    for path, V, F in load(src):
        n = re.sub('^Allen_', '', path[-1]); P[n] = (V * 100, F)
    mid = np.mean([(P[a + '_L'][0].mean(0) + P[a + '_R'][0].mean(0))[0] / 2 for a in ('corpus_callosum', 'cerebellar_vermis', 'third_ventricle', 'thalamus')])
    A = {}
    for n, (V, F) in P.items():
        if not n.endswith('_L') and n != 'VH_F_optic_chiasm': continue
        W = np.stack([V[:, 2] + 6.2, V[:, 1] - 79, V[:, 0] - mid], 1)      # avant, haut, droite ; le côté gardé a z < 0
        b = n if n.startswith('VH') else FIX.get(n[:-2], n[:-2]); A[b] = (W, F)
    # la moitié gardée ne dépasse pas le plan médian
    used, D, tot, rep = set(), {}, 0, []
    for k, (names, nt) in {**K, **MID}.items():
        vs, fs_, o = [], [], 0
        for n in names.split():
            used.add(n); V, F = A[n]; vs.append(V); fs_.append(F + o); o += len(V)
        V, F = np.concatenate(vs), np.concatenate(fs_)
        if k not in MID: V[:, 2] = np.minimum(V[:, 2], -.012)
        m = trimesh.Trimesh(V, F, process=True); m.merge_vertices(); V, F = np.asarray(m.vertices), np.asarray(m.faces)
        if len(F) > nt * 1.05:
            V, F = fs.simplify(V.astype(np.float32), F.astype(np.int32), target_reduction=max(0, 1 - nt / len(F)), agg=5)
        m = trimesh.Trimesh(V, F, process=True)
        if m.volume < 0: m.invert()
        V, F = np.asarray(m.vertices), np.asarray(m.faces)
        lo = V.min(0); st = float((V.max(0) - lo).max() / 255); Q = np.clip(np.round((V - lo) / st), 0, 255).astype(np.uint8)
        # ordre des triangles : de proche en proche, pour des indices courts
        F = order(F, len(V)); mp = -np.ones(len(V), int); seen = 0; idx = []; vo = []
        for f in F:
            for v in f:
                if mp[v] < 0: mp[v] = seen; seen += 1; vo.append(v)
                idx.append(mp[v])
        b = bytearray(struct.pack('<HHffff', seen, len(F), st, *lo)); b += Q[vo].tobytes(); varint(b, idx)
        D[k] = base64.b64encode(bytes(b)).decode(); tot += len(F); rep.append((k, len(F), len(D[k])))
    left = sorted(set(A) - used); print('non repris :', left)
    with open(out, 'w') as f:
        f.write('// ================= surfaces du cerveau humain (engendré par tools/mk-brain.py, ne pas modifier à la main) =================\n'
                '// Allen Human Reference Atlas - 3D (Ding et al., 2016), maillé par le HuBMAP Human Reference Atlas ; CC BY 4.0. Allégé ici.\nconst BAD={\n' + ',\n'.join(f'{k}:"{v}"' for k, v in D.items()) + '},\n// un hémisphère en cinq états de plissement\nBFD="' + folds(A) + '";\n')
    print(len(D), 'structures', tot, 'triangles', os.path.getsize(out), 'octets'); return rep

def folds(A, nt=8600):
    """surface externe de l'hémisphère, puis lissages successifs (à taille constante)"""
    from scipy import ndimage as nd, sparse as ss
    from skimage.measure import marching_cubes
    out = re.compile('cerebell|hindbrain|pons|pont|medulla|olive|midbrain|collicul|fourth|aqueduct|central_canal|crus|optic_tract|olfactory_(tract|bulb)|mammill|HTH|pretect|nigra|red_nuc|pineal|VH_F')
    st = .075; lo = np.array([-9.2, -6.5, -7.6]); sh = np.ceil((np.array([9, 7.6, .6]) - lo) / st).astype(int); G = np.zeros(sh, bool); rng = np.random.default_rng(1)
    for n, (V, F) in A.items():
        if out.search(n): continue
        T = V[F]; a = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1) / 2; k = int(a.sum() / st / st * 9)
        t = rng.choice(len(F), k, p=a / a.sum()); u, v = rng.random(k), rng.random(k); w = u + v > 1; u[w], v[w] = 1 - u[w], 1 - v[w]
        q = T[t, 0] + (T[t, 1] - T[t, 0]) * u[:, None] + (T[t, 2] - T[t, 0]) * v[:, None]; G[tuple(np.clip(np.round((q - lo) / st).astype(int), 0, sh - 1).T)] = 1
    X, Y, Z = [lo[i] + st * np.arange(sh[i]) for i in range(3)]
    G[np.ix_((X > -1.6) & (X < 2.2), (Y < -1.2) & (Y > -4), Z > -1.05)] = 0      # membrane parasite entre les pédoncules
    C = nd.binary_fill_holes(np.pad(G, 8))
    for k in range(C.shape[2]): C[:, :, k] = nd.binary_fill_holes(C[:, :, k])
    L, n = nd.label(C); C = L == np.argmax(np.bincount(L.ravel())[1:]) + 1
    V, F, _, _ = marching_cubes(nd.gaussian_filter(C.astype(float), .55), .5); V = (V - 8) * st + lo
    V, F = fs.simplify(V.astype(np.float32), F.astype(np.int32), target_count=nt, agg=7.5); m = trimesh.Trimesh(V, F, process=True)
    m = max(m.split(only_watertight=False), key=lambda x: len(x.faces))
    if m.volume < 0: m.invert()
    V, F = np.asarray(m.vertices), np.asarray(m.faces); E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    M = ss.coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (len(V),) * 2); M = ((M + M.T) > 0).astype(float); M = ss.diags(1 / np.asarray(M.sum(1)).ravel()) @ M
    R, X, k = [V], V.copy(), 0
    for t in (2, 7, 26, 120):
        while k < t: X = .35 * X + .65 * (M @ X); k += 1
        R.append((X - X.mean(0)) * (V.max(0) - V.min(0)) / (X.max(0) - X.min(0)) + V.mean(0))
    lobes = [['prg', 'pcr', 'sfg', 'mfg', 'ifo', 'ift', 'fop', 'rec', 'mog', 'aog', 'pog', 'log', 'pcg', 'rog', 'fmg', 'frp'], ['poc', 'spl', 'smg', 'ang', 'pcu', 'pcc', 'pop'], ['stg', 'mtg', 'itg', 'fug', 'hes', 'plt', 'tpo', 'plp'],
             ['ocp', 'cun', 'lig', 'fuo', 'iog', 'sog'], ['ins', 'inl', 'cga', 'cgp', 'isc', 'scg', 'pha', 'php', 'amb', 'prh']]
    P = [np.concatenate([A[n][0] for k in l for n in K[k][0].split()]) for l in lobes]; dist = np.stack([cKDTree(p).query(V)[0] for p in P], 1); lab = dist.argmin(1); lab[dist.min(1) > .35] = 5
    R = R[::-1]; lo = np.min([r.min(0) for r in R], 0); s = float((np.max([r.max(0) for r in R], 0) - lo).max() / 255)
    F = order(F, len(V)); mp = -np.ones(len(V), int); seen = 0; idx = []; vo = []
    for f in F:
        for v in f:
            if mp[v] < 0: mp[v] = seen; seen += 1; vo.append(v)
            idx.append(mp[v])
    b = bytearray(struct.pack('<HHffff', seen, len(F), s, *lo)); b += bytes(lab[vo].astype(np.uint8))
    for r in R: b += np.clip(np.round((r[vo] - lo) / s), 0, 255).astype(np.uint8).tobytes()
    varint(b, idx); print('plissement :', seen, 'sommets', len(F), 'triangles', 'euler', m.euler_number, len(b), 'octets'); return base64.b64encode(bytes(b)).decode()

def varint(b, idx):
    h = 0
    for i in idx:
        x = h - i; h = max(h, i + 1)
        while True:
            c = x & 127; x >>= 7
            if x: b.append(c | 128)
            else: b.append(c); break

def order(F, n):
    adj = {}
    for i, f in enumerate(F):
        for a, b in ((0, 1), (1, 2), (2, 0)): adj.setdefault((min(f[a], f[b]), max(f[a], f[b])), []).append(i)
    done = np.zeros(len(F), bool); out = []
    from collections import deque
    for s in range(len(F)):
        if done[s]: continue
        q = deque([s]); done[s] = True
        while q:
            i = q.popleft(); f = F[i]; out.append(f)
            for a, b in ((0, 1), (1, 2), (2, 0)):
                for j in adj[(min(f[a], f[b]), max(f[a], f[b]))]:
                    if not done[j]: done[j] = True; q.append(j)
    return np.array(out)

if __name__ == '__main__':
    main(sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'brain-data.js'))
