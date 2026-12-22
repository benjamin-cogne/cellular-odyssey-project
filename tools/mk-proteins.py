#!/usr/bin/env python3
"""Surfaces de protéines à partir de structures expérimentales de la Protein Data Bank.

  python3 -m venv v && v/bin/pip install numpy scipy scikit-image fast-simplification gemmi
  v/bin/python tools/mk-proteins.py DOSSIER_CIF [nom …]      → src/protein-data.js

DOSSIER_CIF contient les fichiers https://files.rcsb.org/download/XXXX.cif.gz (téléchargés s'ils manquent).
Pour chaque entrée : densité gaussienne des atomes, isosurface (marching cubes), simplification, couleur par
groupe de sous-unités, occlusion ambiante. Repère : y = axe ; pour une protéine membranaire, y = 0 est le milieu
de la membrane, trouvé en cherchant la tranche de 3 nm la plus hydrophobe, et +y pointe vers le groupe « up ».
Unités de sortie : nm. Codage d'un maillage : base64 de [nv u16, nt u16, échelle f32, origine 3×f32,
nv × (x, y, z u16 → 3×u8 quantifiés, couleur<<4|occlusion), indices en varint (hauteur atteinte − indice)].
"""
import sys,os,gzip,base64,struct,urllib.request
import numpy as np,gemmi,fast_simplification
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from skimage.measure import marching_cubes

R=lambda s:s.split()
# nom : pdb, parts [(chaînes, couleur)], kind : mem (membrane) | ax (axe entre deux groupes) | pca ; up/dn : chaînes du côté +y / −y ; n triangles ; s sigma (nm)
L40=R('S2 S6 SA SB SC SD SE SF SG SH SI SJ SK SL SM SN SO SP SQ SR SS ST SU SV SW SX SY SZ Sa Sb Sc Sd Se Sf Sg')
SPEC={
 'r60':dict(pdb='4UG0',parts=[(R('L5 L7 L8'),0xcdb),('L*',0xb95)],kind='ax',up=['L*','L5','L8'],dn=L40,n=1500,s=.42,frame='rib'),
 'r40':dict(pdb='4UG0',parts=[(['S2'],0xa9d),(L40[1:],0x86b)],kind='ax',up=['L*','L5','L8'],dn=L40,n=1000,s=.42,frame='rib'),
 'mrb':dict(pdb='3J9M',parts=[(R('A B'),0xdb9),(R('AA'),0xa9c),(['A?'],0x86a),(['*'],0xc85)],kind='ax',up=R('A'),dn=R('AA'),n=2160,s=.45),
 'f1':dict(pdb='8H9S',parts=[(R('A B C'),0xea4),(R('D E F'),0xf72)],kind='mem',frame='atp',up=R('A B C D E F'),n=936,s=.3),
 'frot':dict(pdb='8H9S',parts=[(R('1 2 3 4 5 6 7 8'),0x4ab),(R('G H I'),0x6cd)],kind='mem',frame='atp',up=R('A B C D E F'),n=936,s=.28),
 'fst':dict(pdb='8H9S',parts=[(R('K L M O'),0x9a8),(R('N P Q R S T'),0x7b6)],kind='mem',frame='atp',up=R('A B C D E F'),n=1008,s=.3),
 'c1':dict(pdb='5XTD',parts=[(R('A B C E F H I J L M O P Q T K S V W h'),0x7ae),(R('i j k l m r s'),0x46c),(['*'],0x58c)],kind='mem',up=R('A M O'),n=1980,s=.36),
 'c2':dict(pdb='8GS8',parts=[(R('A'),0xc9e),(R('B'),0xb7d),(R('C D'),0x85b)],kind='mem',up=R('A B'),n=648,s=.28),
 'c3':dict(pdb='5XTE',parts=[(R('K W L Y'),0x6b6),(R('J V'),0x384),(['*'],0x8c7)],kind='mem',up=R('K W L Y'),n=1440,s=.32),
 'c4':dict(pdb='5Z62',parts=[(R('A B C'),0xe76),(['*'],0xc59)],kind='mem',up=R('E F'),n=864,s=.28),
 'pol2':dict(pdb='5FLM',parts=[(['A'],0x58d),(['B'],0x7be),(R('D G'),0x96c),(R('C E F H I J K L'),0x4a9)],kind='pol',n=1800,s=.32),
 'tfr':dict(pdb='1SUV',parts=[(R('A B'),0x3cb)],kind='ax',frame='tfr',n=1008,s=.3),
 'tf':dict(pdb='1SUV',parts=[(R('C'),0xdb6),(R('E'),0xc95)],kind='ax',frame='tfr',n=648,s=.28),
 'ryr':dict(pdb='7UA5',parts=[(R('A B C D'),0x5b8),(R('E F G H'),0xfd7)],kind='mem',up='wide',n=2700,s=.42),
 'serca':dict(pdb='6JJU',parts=[(['A'],0x58e)],kind='mem',up='wide',n=756,s=.28),
 'cav':dict(pdb='8WE6',parts=[(['A'],0xe93),(['D'],0xfb6),(['C'],0xc62)],kind='mem',up=['D'],n=1116,s=.3),
 'nav':dict(pdb='7DTC',parts=[(['A'],0xec4)],kind='mem',up='+nav',n=792,s=.28),
 'ncx':dict(pdb='8SGJ',parts=[(['A'],0xd6e)],kind='mem',up='-wide',n=648,s=.28,skip=R('L H')),
 'nak':dict(pdb='7E1Z',parts=[(['A'],0xdb5),(['B'],0xed9),(['C'],0xb83)],kind='mem',up=['B'],n=936,s=.28),
 'kcq':dict(pdb='6UZZ',parts=[(R('A C E G'),0x78f),(R('B D F H'),0xabf)],kind='mem',up='-cam',dn=R('B D F H'),n=1116,s=.3),
 'cx':dict(pdb='7F92',parts=[(R('A B C D E F'),0x5c9),(R('G H I J K L'),0x3a7)],kind='ax',up=R('A B C D E F'),dn=R('G H I J K L'),n=1440,s=.28),
 'psm':dict(pdb='6MSB',parts=[(R('G H I J K L M g h i j k l m'),0xd88),(R('N O P Q R S T n o p q r s t'),0xc55),(R('A B C D E F'),0x7ac),(['*'],0x9bd)],kind='ax',up=R('U V W X Y Z a b'),dn=R('g h i j k l m'),n=2340,s=.4,skip=['u','w','v']),
 'spl':dict(pdb='5XJC',parts=[(['A'],0x96d),(R('B F H G'),0xfb5),(R('C D E'),0x6ad),(R('I J'),0xb8e),(['*'],0x85b)],kind='pca',n=2340,s=.5),
 'vat':dict(pdb='6WM2',parts=[(R('A B C'),0xf96),(R('D E F'),0xfc8),(R('H I J K L M O P R'),0x9ab),(R('0 1 2 3 4 5 6 7 8 9 Q'),0x59b),(['*'],0x7bc)],kind='mem',up=R('A B C D E F'),n=1980,s=.36,skip=R('X Y Z')),
 'fer':dict(pdb='2FHA-assembly1',url='2FHA-assembly1',parts=[(['*'],0xda6)],kind='pca',n=1260,s=.3),
 'herg':dict(pdb='5VA1',parts=[(['*'],0x87e)],kind='mem',asm=1,up='-wide',n=900,s=.3),
 'kir':dict(pdb='7ZDZ',parts=[(['*'],0x96e)],kind='mem',up='-wide',n=720,s=.28),
 'kv4':dict(pdb='7W6S',parts=[(R('B D F H'),0xb9f),(['*'],0xdcf)],kind='mem',up='-cam',dn=R('A C E G'),n=1000,s=.32),
 'cav2':dict(pdb='8X90',parts=[(['A'],0xd4d),(['B'],0xf9e),(['*'],0xa3a)],kind='mem',up=['B'],n=1000,s=.3),
 'amp':dict(pdb='5WEO',parts=[(['*'],0x39d)],kind='mem',up='wide',n=1100,s=.3),
 'nmd':dict(pdb='7EOS',parts=[(R('A C'),0xf8c),(['*'],0xc5a)],kind='mem',up='wide',n=1100,s=.3),
 'cmk':dict(pdb='3SOA-assembly1',parts=[(['*'],0xd7b)],kind='pca',n=1100,s=.35),
 'npc':dict(pdb='7R5J',parts=[(R('K? L? M? N? O? P? Q? R? S? T?'),0xb9f),(R('A? B? C? D? E? F?'),0x86d),(R('H? I? J?'),0x6cd),(['1?'],0x548),(['*'],0xdaf)],kind='npc',n=2200,s=.85),
}
HYD=set('LEU ILE VAL PHE ALA MET TRP GLY'.split());CHG=set('ARG LYS ASP GLU ASN GLN HIS'.split())
WATER={'HOH','DOD'}
def match(n,p):
    return p=='*' or p==n or (len(p)>1 and p[-1]=='*' and n.startswith(p[:-1]) and n not in L40) or (len(p)>1 and p[-1]=='?' and len(n)==2 and n[0]==p[0])
def inp(n,ps):return any(match(n,p) for p in ps)
def load(d,s):
    f=os.path.join(d,s['pdb']+'.cif.gz')
    if not os.path.exists(f):urllib.request.urlretrieve('https://files.rcsb.org/download/'+s['pdb']+'.cif.gz',f)
    st=gemmi.read_structure(f);st.setup_entities()
    if s['kind']=='asm' or s.get('asm'):st.transform_to_assembly('1',gemmi.HowToNameCopiedChain.Dup)
    return st
def atoms(st,skip=()):
    X=[];C=[];T=[];CA=[];CR=[];CC=[]
    for ch in st[0]:
        if inp(ch.name,skip):continue
        for r in ch:
            if r.name in WATER or r.entity_type!=gemmi.EntityType.Polymer:continue
            for a in r:
                if a.element==gemmi.Element('H'):continue
                X.append(a.pos.tolist());C.append(ch.name)
                if a.name=='CA':CA.append(a.pos.tolist());CR.append(r.name);CC.append(ch.name)
    return np.array(X)/10,np.array(C),np.array(CA)/10 if CA else np.zeros((0,3)),np.array(CR),np.array(CC)
def slab(CA,CR):      # normale et centre de la tranche hydrophobe (résidus peu entourés, 3 nm d'épaisseur)
    t=cKDTree(CA);nb=np.array([len(q) for q in t.query_ball_point(CA,1.0)]);ex=np.clip((26-nb)/14,0.05,1)
    h=np.array([1. if r in HYD else -1.6 if r in CHG else -.3 for r in CR])*ex
    n=900;i=np.arange(n);y=1-(i+.5)/n;a=i*2.399963;r=np.sqrt(1-y*y);D=np.stack([r*np.cos(a),y,r*np.sin(a)],1);best=(-1e9,)
    def ev(d):
        p=CA@d;o=np.argsort(p);q=p[o];c=np.concatenate([[0],np.cumsum(h[o])]);lo=np.arange(len(q));hi=np.searchsorted(q,q+3.0)
        v=c[hi]-c[lo];k=v.argmax();return v[k],q[k]+1.5
    for d in D:
        v,c=ev(d)
        if v>best[0]:best=(v,d,c)
    for w in(.08,.03,.01):
        for _ in range(120):
            d=best[1]+np.random.normal(0,w,3);d/=np.linalg.norm(d);v,c=ev(d)
            if v>best[0]:best=(v,d,c)
    return best[1],best[2],best[0]
def basis(y,hint):
    x=hint-y*(hint@y);x/=np.linalg.norm(x);return np.stack([x,y,np.cross(x,y)],0)
FR={}
def frame(s,st,X,C,CA,CR,CC):
    k=s.get('frame')
    if k and k in FR:return FR[k]
    m=X.mean(0);g=lambda ps:X[np.array([inp(c,ps) for c in C])].mean(0)
    U,S_,V=np.linalg.svd(X[::7]-m,full_matrices=False);kind=s['kind'];info=''
    if kind=='mem':
        d,c,v=slab(CA,CR);p=X@d-c;up=s['up']
        if up=='wide':f=1 if (p>1.8).sum()>(p<-1.8).sum() else -1
        elif up=='-wide':f=1 if (p>1.8).sum()<(p<-1.8).sum() else -1
        elif up=='-cam':f=-1 if g(s['dn'])@d-c>0 else 1
        elif up=='+nav':      # Nav1.5 : boucles extracellulaires du pore (résidu Asp372/Glu898, filtre) du côté +y
            f=1 if FRNAV(st)@d-c>0 else -1
        else:f=1 if g(up)@d-c>0 else -1
        d=d*f;c=c*f;o=m-d*(m@d-c);info='tranche %.0f, dépasse +%.1f/−%.1f nm'%(v,(X@d-c).max(),-(X@d-c).min())
        if k=='atp':      # centre sur l'axe du rotor
            r=g(R('1 2 3 4 5 6 7 8'));a=g(R('A B C D E F'));ax=a-r;ax/=np.linalg.norm(ax);d=ax;o=r-d*0
        F=(o,basis(d,V[0] if abs(V[0]@d)<.9 else V[1]))
    elif k=='tfr':
        a,b=g(['A']),g(['B']);x=b-a;d=(a+b)/2-(m*0+g(['A','B']));ab=X[np.array([c in('A','B') for c in C])]
        # axe d'ordre 2 du dimère : perpendiculaire à A–B, passe par le centre ; sens : l'extrémité N (tige, vers la membrane) est en bas
        ca=[r['CA'][0].pos.tolist() for ch in st[0] if ch.name in 'AB' for r in ch if r.seqid.num<135 and r.entity_type==gemmi.EntityType.Polymer and 'CA' in r]
        cen=ab.mean(0);n=np.array(ca).mean(0)/10;y=cen-n;x/=np.linalg.norm(x);y-=x*(y@x);y/=np.linalg.norm(y);F=(cen,np.stack([x,y,np.cross(x,y)],0))
    elif kind=='ax':
        a,b=g(s['up']),g(s['dn']);y=a-b;y/=np.linalg.norm(y);F=((a+b)/2 if s['pdb'] in('7F92',) else m,basis(y,V[0] if abs(V[0]@y)<.9 else V[1]))
    elif kind=='pol':      # x = sens de marche (vers l'ADN en aval), y = opposé à la tige
        dna=[(ch.name,r.seqid.num,np.mean([a.pos.tolist() for a in r],0)/10) for ch in st[0] for r in ch if r.name in('DA','DC','DG','DT')]
        rna=np.mean([a.pos.tolist() for ch in st[0] for r in ch if r.name in('A','C','G','U') for a in r],0)/10
        P=np.array([d[2] for d in dna]);u=np.linalg.svd(P-P.mean(0),full_matrices=False)[2][0]
        x=u if (P.mean(0)-rna)@u>0 else -u;st4=g(R('D G') if s['pdb']=='5FLM' else ['G']);F=(P.mean(0)*.5+rna*.5,None);y=F[0]-st4;y-=x*(x@y);y/=np.linalg.norm(y);F=(F[0],np.stack([x,y,np.cross(x,y)],0))
    elif kind=='npc':
        asm=st.assemblies[0];ops=[o.transform for g_ in asm.generators for o in g_.operators];M=[np.array(o.mat.tolist()) for o in ops];t=[np.array(o.vec.tolist())/10 for o in ops]
        i=[j for j in range(len(M)) if abs(np.trace(M[j])-(1+2*np.cos(np.pi/4)))<.02][0];w,v=np.linalg.eig(M[i]);y=np.real(v[:,np.argmin(abs(w-1))])
        o=np.linalg.lstsq(np.eye(3)-M[i],t[i],rcond=None)[0];mm=m;o=o+y*((mm-o)@y)
        cy=X[np.array([inp(c,['0?','V0','W0']) for c in C])].mean(0);nu=X[np.array([inp(c,['T?']) for c in C])].mean(0)
        if (cy-nu)@y<0:y=-y
        ir=X[np.array([inp(c,['A?','C?','H?']) for c in C])].mean(0);o=o+y*((ir-o)@y);x=m-o;F=(o,basis(y,x));info='%d opérateurs, rayon moyen %.1f nm'%(len(ops),np.linalg.norm((m-o)-y*((m-o)@y)))
    else:F=(m,V[[1,0,2]]*np.array([[1],[1],[np.sign(np.linalg.det(V[[1,0,2]]))]]))
    if k:FR[k]=F
    if info:print('    ',info)
    return F
def FRNAV(st):
    q=[r['CA'][0].pos.tolist() for ch in st[0] if ch.name=='A' for r in ch if r.seqid.num in(372,898,1419,1711) and 'CA' in r];print('     filtre de sélectivité DEKA :',[r.name for ch in st[0] if ch.name=='A' for r in ch if r.seqid.num in(372,898,1419,1711)]);return np.array(q).mean(0)/10
def build(d,k,s):
    st=load(d,s);X,C,CA,CR,CC=atoms(st,s.get('skip',()));o,B=frame(s,st,X,C,CA,CR,CC)
    if s['kind']!='npc' and np.linalg.det(B)<0:B=B*np.array([[1],[1],[-1]])
    P=(X-o)@B.T;G=np.full(len(P),-1)
    for i,(ps,_) in enumerate(s['parts']):
        G[(G<0)&np.array([inp(c,ps) for c in C])]=i
    P,G=P[G>=0],G[G>=0];size=P.max(0)-P.min(0);sg=s['s'];vx=max(sg*.62,size.max()/150);lo=P.min(0)-4*sg;n=np.ceil((P.max(0)+4*sg-lo)/vx).astype(int)+1
    def dens(Q,sig):
        h=np.zeros(n);i=((Q-lo)/vx+.5).astype(int);np.add.at(h,tuple(i.T),1.);return gaussian_filter(h,sig/vx,truncate=3.5)/vx**3
    D=dens(P,sg);iso=np.percentile(D[tuple(((P-lo)/vx+.5).astype(int).T)],50)*.30
    v,f,_,_=marching_cubes(D,iso);f=f[:,::-1]
    # morceaux dont le volume compte (retire cavités internes et îlots), puis simplification par passes jusqu'à la cible
    nc,lb=connected_components(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(v),len(v))))
    tv=np.einsum('ij,ij->i',v[f[:,0]],np.cross(v[f[:,1]],v[f[:,2]]))/6;cv=np.bincount(lb[f[:,0]],tv,nc);cv*=np.sign(cv[np.abs(cv).argmax()]);f=f[cv[lb[f[:,0]]]>.02*cv.max()]
    u,f=np.unique(f,return_inverse=True);v=v[u];f=f.reshape(-1,3)
    for _ in range(12):
        if len(f)<=s['n']*1.03:break
        l0=len(f);v,f=fast_simplification.simplify(v.astype(np.float32),f.astype(np.int32),1-max(s['n']/len(f),.3),agg=9)
        if len(f)>l0*.97:break
    v=v*vx+lo;vol=np.einsum('ij,ij->i',v[f[:,0]],np.cross(v[f[:,1]],v[f[:,2]])).sum()/6
    if vol<0:f=f[:,::-1];vol=-vol
    big=dens(P,sg*3.2);w=big[tuple(np.clip((v-lo)/vx+.5,0,n-1).astype(int).T)]/D.max();w=(w-np.percentile(w,4))/(np.percentile(w,97)-np.percentile(w,4)+1e-9);ao=np.clip(1-w,0,1)
    gi=G[cKDTree(P).query(v)[1]]
    # ordre des sommets = ordre d'apparition
    mp={};F=[]
    for t in f:
        for j in t:
            if j not in mp:mp[j]=len(mp)
            F.append(mp[j])
    od=np.array(list(mp));v,ao,gi=v[od],ao[od],gi[od];lo2=v.min(0);sc=(v.max(0)-lo2).max()/255;q=np.round((v-lo2)/sc).astype(np.uint8);b=bytearray(struct.pack('<HH4f',len(v),len(F)//3,sc,*lo2))
    for a,c,e in zip(q,gi,ao):b+=bytes([*a,int(c)<<4|int(round(e*15))])
    hi=0
    for i in F:
        x=hi-i;hi=max(hi,i+1)
        while x>127:b.append(x&127|128);x>>=7
        b.append(x)
    ext=v.max(0)-v.min(0);print(k,s['pdb'],'sommets',len(v),'triangles',len(F)//3,'octets',len(b),'taille nm',np.round(ext,1),'y',np.round([v[:,1].min(),v[:,1].max()],1),'volume %.0f nm3'%vol)
    return base64.b64encode(bytes(b)).decode(),v,np.array(F).reshape(-1,3),gi,ao
if __name__=='__main__':
    np.random.seed(1);d=sys.argv[1];only=sys.argv[2:];O={};import pickle
    for k,s in SPEC.items():
        if only and k not in only and not(s.get('frame') and any(SPEC[o].get('frame')==s['frame'] for o in only)):continue
        O[k]=build(d,k,s)
    pickle.dump({k:(v[1:],SPEC[k]['parts']) for k,v in O.items()},open(os.path.join(d,'meshes.pkl'),'wb'))
    if not only:
        with open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','protein-data.js'),'w') as h:
            h.write('// Généré par tools/mk-proteins.py à partir de structures de la Protein Data Bank. Ne pas modifier à la main.\n// nom : [couleurs des groupes de sous-unités, maillage codé] ; repère et unités : voir l\'outil.\nconst PRD={\n'+',\n'.join('%s:[%s,"%s"]'%(k,'['+','.join('0x%03x'%c for _,c in SPEC[k]['parts'])+']',v[0]) for k,v in O.items())+'};\n')
