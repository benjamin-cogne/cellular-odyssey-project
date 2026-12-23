// ================= carte du cerveau en vol libre =================
// Le cerveau de l'atlas (brain-data.js, brain-atlas.js), à taille réelle, que le vaisseau parcourt librement : gyrus, noyaux, tronc cérébral, cervelet, ventricules,
// faisceaux, nerfs crâniens. Chaque structure est une couche à part : on peut la rendre transparente, l'allumer, l'écarter (vue éclatée), la toucher du doigt.
// L'atlas ne décrit qu'un hémisphère : l'autre est son reflet (z → −z). Repère en centimètres : x avant, y haut, z droite ; l'hémisphère gauche a z < 0.
// « Suivre un signal » lance l'un des six parcours de brain.js : le vaisseau se place devant la scène, suit le trajet principal de l'étape avec l'impulsion, puis
// revient ; toute commande de pilotage rend la main au joueur. Vue SXQ.bz du moteur de snrnp.js (pas fs, dessin fd). Une unité du moteur vaut un centimètre.
const BNO=[0,4000,0],Lbm1=Ly(MW,1e9,0,{sx:1,ex:1}),Lbm2=Ly(M3,1e9,0,{sx:1,ex:1,gs:.6}),Lbo1=Ly(MW,1e9,0,{sx:1,ex:1}),Lbo2=Ly(M3,1e9,0,{sx:1,ex:1}),bnA=q=>ad(BNO,q),
// aires fonctionnelles : morceaux de gyrus, allumés sur demande
BNF=[
 ['m1','Cortex moteur primaire (M1)','Dans le gyrus précentral. Ses grands neurones pyramidaux de la couche 5, dont les cellules de Betz, envoient leur axone jusqu\'à la moelle par le faisceau corticospinal. Parcours : Bouger.'],
 ['s1','Cortex somatosensoriel primaire (S1)','Dans le gyrus postcentral, juste derrière le sillon central : il reçoit, par le thalamus, le toucher et la position du corps.'],
 ['pm','Aires prémotrices','En avant du cortex moteur : elles assemblent le plan du geste avant son exécution. Parcours : Bouger.'],
 ['pfc','Cortex préfrontal','Il garde présent ce qui n\'est plus sous les yeux : c\'est la mémoire de travail. Les aires d\'association, dont il fait partie, sont les dernières à mûrir. Parcours : Décider et se contrôler.'],
 ['ofc','Cortex orbitofrontal','À la face inférieure du lobe frontal : il donne une valeur aux options. Parcours : Décider et se contrôler.'],
 ['brc','Aire de Broca','Les deux tiers arrière du gyrus frontal inférieur (aires 44 et 45), à gauche chez la plupart des gens. Une lésion rend la parole lente, laborieuse, réduite aux mots essentiels, alors que la compréhension reste meilleure.'],
 ['wer','Aire de Wernicke','L\'arrière du gyrus temporal supérieur et son voisinage, à gauche chez la plupart des gens ; ses limites varient selon les auteurs. Une lésion laisse la parole fluide mais vide de sens, et trouble la compréhension.'],
 ['ppc','Cortex pariétal postérieur','Aboutissement de la voie visuelle dorsale : il situe les objets et guide le geste qui les saisit. Parcours : Voir.'],
 ['v1','Cortex visuel primaire (V1)','Au pôle occipital, autour de la scissure calcarine. Ses neurones répondent à des bords d\'une orientation précise. Parcours : Voir.'],
 ['it','Cortex temporal inférieur','Aboutissement de la voie visuelle ventrale : il reconnaît les objets ; une région du gyrus fusiforme répond sélectivement aux visages. Parcours : Voir.']],
BNR0=[
 ['me','Moelle épinière','Elle contient les motoneurones, qui commandent les muscles, et les neurones sympathiques, classiquement entre la première vertèbre thoracique et la deuxième lombaire. Parcours : Bouger ; Stress.'],
 ['ey',LG?'Eye':'Œil','La rétine compte environ 92 millions de bâtonnets, 4,6 millions de cônes et un million de cellules ganglionnaires, dont les axones forment le nerf optique. Parcours : Voir.'],
 ['ht',LG?'Heart':'Cœur','Sous l\'effet de l\'adrénaline, il bat plus vite et plus fort. Parcours : Stress.'],
 ['lv','Foie','Sous l\'effet de l\'adrénaline, il dégrade son glycogène et libère du glucose. C\'est l\'organe de l\'hépatocyte que l\'on visite dans ce jeu. Parcours : Stress.'],
 ['kd','Rein','La vasopressine y fait retenir l\'eau, par les aquaporines 2 du tube collecteur. Parcours : Tenir le corps en équilibre.'],
 ['ad','Glande surrénale','Sa partie centrale libère l\'adrénaline, sur ordre des nerfs sympathiques ; son écorce sécrète le cortisol, sur ordre de l\'ACTH. Parcours : Stress.'],
 ['lu','Poumon','Le diaphragme, commandé par le nerf phrénique, le remplit à chaque inspiration. Sous l\'effet de l\'adrénaline, les bronches se dilatent. Parcours : Stress ; Tenir le corps en équilibre.'],
 ['mu','Muscle','À la jonction neuromusculaire, l\'acétylcholine déclenche la contraction. Parcours : Bouger.']],
BNX=[],BNM={},BNGi=Object.fromEntries(BNG.map((g,i)=>[g[0],i])),BNCX=['fr','pa','te','oc','li'],BNHID=['ins','inl','hes','plt','plp','fop','pop','isc','amb'],BNMED=['pcr','pcc','rec','rog','pcg','pcu','cun','lig','cga','cgp','scg','php','pha'],      // enfouies ; visibles sur la face interne
// maillage de l'atlas : sommets, faces, maillage du moteur
bnMs=(V,I)=>{let N=new Float32Array(V.length),i,k;for(i=0;i<I.length;i+=3){let a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x=V[b]-V[a],y=V[b+1]-V[a+1],z=V[b+2]-V[a+2],u=V[c]-V[a],v=V[c+1]-V[a+1],w=V[c+2]-V[a+2],n=[y*w-z*v,z*u-x*w,x*v-y*u];for(let j of[a,b,c])for(k=0;k<3;k++)N[j+k]+=n[k]}
  for(i=0;i<N.length;i+=3){let l=hypot(N[i],N[i+1],N[i+2])||1;for(k=0;k<3;k++)N[i+k]/=l}return{V,I,N}},
bnDc=k=>BNM[k]||(BNM[k]=(()=>{let b=atob(BAD[k]),B=new Uint8Array(b.length),i,j,q=20,h=0;for(i=0;i<b.length;i++)B[i]=b.charCodeAt(i);let D=new DataView(B.buffer),nv=D.getUint16(0,true),nt=D.getUint16(2,true),f=i=>D.getFloat32(i,true),s=f(4),o=[f(8),f(12),f(16)],V=new Float32Array(nv*3),I=new Uint32Array(nt*3);
  for(i=0;i<nv*3;i++)V[i]=o[i%3]+B[q++]*s;for(i=0;i<nt*3;i++){let x=0,c=0,y;do y=B[q++],x|=(y&127)<<c,c+=7;while(y&128);j=h-x;I[i]=j;h=max(h,j+1)}return{V,I}})()),
bnJn=L=>{if(L.length==1)return L[0];let n=0,m=0,V,I;for(let g of L)n+=g.V.length,m+=g.I.length;V=new Float32Array(n);I=new Uint32Array(m);n=m=0;for(let g of L){V.set(g.V,n);for(let i=0;i<g.I.length;i++)I[m+i]=g.I[i]+n/3;n+=g.V.length;m+=g.I.length}return{V,I}},
// morceau d'une surface : faces dont le centre vérifie ok, un peu décollées
bnPt=(ks,ok)=>{let g=bnJn(ks.split(' ').map(bnDc)),{V,I,N}=bnMs(g.V,g.I),J=[];for(let i=0;i<I.length;i+=3){let c=[0,1,2].map(j=>(V[I[i]*3+j]+V[I[i+1]*3+j]+V[I[i+2]*3+j])/3);ok(c)&&J.push(I[i],I[i+1],I[i+2])}
  return{V:V.map((x,i)=>x+N[i]*.03),I:Uint32Array.from(J)}},
bnTo=(ks,step=5)=>{let g=bnJn(ks.split(' ').map(bnDc)),P=[];for(let i=0;i<g.V.length;i+=3*step)P.push([g.V[i],g.V[i+1],g.V[i+2]]);return c=>P.reduce((m,q)=>min(m,(q[0]-c[0])**2+(q[1]-c[1])**2+(q[2]-c[2])**2),1e9)**.5},
// tube le long d'une ligne brisée adoucie, bille
bnTb=(P,r,n=8)=>{let Q=[],V=[],I=[],i,j;for(i=0;i<P.length-1;i++){let a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];for(j=0;j<6;j++){let t=j/6,t2=t*t,t3=t2*t;Q.push([0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)))}}Q.push(P[P.length-1]);
  Q.forEach((q,i)=>{let t=nm(sb(Q[min(Q.length-1,i+1)],Q[max(0,i-1)])),x=pp(t),y=cr(t,x),R=r.call?r(i/(Q.length-1)):r;for(j=0;j<n;j++){let a=j/n*TAU;V.push(...ad(q,ad(ml(x,R*cos(a)),ml(y,R*sin(a)))))}if(i)for(j=0;j<n;j++){let a=(i-1)*n+j,b=(i-1)*n+(j+1)%n,c=a+n,d=b+n;I.push(a,b,c,b,d,c)}});return{V:Float32Array.from(V),I:Uint32Array.from(I)}},
bnBl=L=>bnJn(L.map(([c,r])=>{let V=[],I=[];I1F.forEach(t=>t.forEach(v=>{I.push(V.length/3);V.push(c[0]+v[0]*r,c[1]+v[1]*r,c[2]+v[2]*r)}));return{V:Float32Array.from(V),I:Uint32Array.from(I)}})),
// repères absents de l'atlas : position schématique (côté gauche, ou plan médian si m)
BNP={pi:()=>[bnBl([[[1.95,-3.05,0],.36],[[1.62,-3.02,0],.24],[[1.75,-2.55,0],.1],[[1.72,-2.3,0],.09]]),1],scn:()=>[bnBl([[[2.35,-1.72,-.14],.13]])],os:()=>[bnBl([[[2.1,-1.15,0],.15]]),1],vta:()=>[bnBl([[[.25,-1.95,-.22],.2]])],ew:()=>[bnBl([[[-.75,-1.95,-.12],.12]])],
 rap:()=>[bnBl([-2.3,-3,-3.7,-4.4,-5.3,-6.2].map((y,i)=>[[-.75-.06*i,y,0],.13])),1],lc:()=>[bnBl([[[-1.45,-3.9,-.45],.13],[[-1.42,-4.15,-.48],.11]])],pb:()=>[bnBl([[[-.35,-6.2,-.75],.17]])],
 n1:()=>[bnJn([0,1,2,3,4].map(i=>bnTb([[5.7+i*.22,-2.25,-.2],[5.8+i*.24,-2.7,-.2-(i%2)*.12],[5.9+i*.3,-3.5,-.16-(i%2)*.2]],.03,5)))],n2:()=>[bnTb([[7.9,-3,-3.05],[6.2,-2.75,-2.1],[4.2,-2.35,-.9],[2.95,-2.1,-.35]],.2)],
 n3:()=>[bnTb([[.85,-2.35,-.32],[1.5,-2.6,-.75],[4,-2.75,-1.7],[7.4,-2.7,-2.6]],.09)],n4:()=>[bnTb([[-1.75,-2.75,-.2],[-1.4,-2.8,-1.5],[.3,-2.7,-2],[3.6,-2.45,-2.1],[7.6,-2,-2.9]],.05)],
 n5:()=>[bnJn([bnTb([[-.1,-4,-1.9],[1,-3.9,-2.5],[1.7,-3.8,-2.8]],.2),bnBl([[[1.9,-3.8,-2.9],.34]]),bnTb([[2,-3.7,-2.9],[4.4,-3,-2.9],[8.4,-1.6,-3]],.09),bnTb([[2,-3.9,-2.9],[4.4,-4.4,-3],[7.6,-5,-2.9]],.09),bnTb([[1.9,-4.1,-3],[2.4,-5.4,-3.6],[3.8,-7.6,-3.8]],.1)])],
 n6:()=>[bnTb([[.75,-5.45,-.4],[1.3,-4.4,-1],[3,-3,-1.9],[7.8,-3.1,-3.9]],.05)],n7:()=>[bnTb([[.1,-5.35,-1.6],[0,-5.3,-3],[.1,-5.4,-4.1],[-.3,-6.6,-4.6],[1.6,-7.2,-5.4],[4.6,-6.8,-5.6]],.08)],
 n8:()=>[bnJn([bnTb([[-.2,-5.45,-1.7],[-.2,-5.45,-3],[-.1,-5.5,-3.9]],.1),bnTb([...Array(14)].map((_,i)=>[.2+(.42-i*.026)*cos(i*.9),-5.6+(.42-i*.026)*sin(i*.9),-4-i*.035]),.07),...[[1,0,0],[0,1,0],[.7,.7,0]].map(([a,b],k)=>bnTb([...Array(9)].map((_,i)=>{let c=cos(i*.785)*.34,s=sin(i*.785)*.34;return k<1?[-.5+c,-5.3+s,-4.2]:k<2?[-.5,-5.3+s,-4.2+c]:[-.5+c,-5.3,-4.2+s]}),.04,6))])],
 n9:()=>[bnTb([[-.35,-5.95,-1.15],[0,-6.6,-2.6],[1,-8,-2.9],[3.4,-9,-2.3]],.06)],n10:()=>[bnTb([[-.45,-6.3,-1.15],[-.1,-7.2,-2.6],[0,-10,-2.7],[.6,-15,-2.2],[1.6,-19.2,-1.6]],.09)],n11:()=>[bnTb([[-1.6,-9.6,-.45],[-1.3,-7.8,-1.3],[-.3,-7.2,-2.6],[-1.2,-9,-3.8],[-2.6,-11,-4.6]],.06)],n12:()=>[bnTb([[-.05,-6.5,-.72],[.3,-7.3,-1.8],[1.6,-9,-2],[4.4,-9.2,-1]],.07)],
 olb:()=>[bnJn([bnDc('olb'),bnBl([[[6.35,-2.25,-.3],.22],[[6,-2.22,-.3],.2]])])]},
// aires : [maillages, condition] ; sans condition, les gyrus entiers
BNFA={m1:['prg pcr'],s1:['poc pcc'],ofc:['mog aog pog log rec'],ppc:['spl ang smg'],it:['itg fug prh'],brc:['ift ifo'],pfc:['sfg mfg ift frp fmg rog pcg',()=>c=>c[0]>3.1],pm:['sfg mfg',()=>{let d=bnTo('prg');return c=>c[0]<3.4&&d(c)<1.9}],wer:['stg plt smg',()=>c=>c[0]<-1.6&&c[1]<2.6&&c[0]>-5.2],
 v1:['cun lig ocp pcu',()=>{let a=bnTo('cun',3),b=bnTo('lig',3);return c=>c[0]<-7.1&&c[2]>-2.6||c[0]<-3.4&&max(a(c),b(c))<.75}]};
[Lhu,Lhn,Lsh,Lsha].forEach(L=>L.sx=1);      // le vaisseau reste visible dans cette vue
// organes, moelle, vaisseaux : fixes et schématiques ; BNC sert à les reconnaître
const BNC=[];
{let c=(a,b,r,i)=>BNC.push({a,b,r,i}),g=[.72,.62,.52,1],i;
 [[-.95,-7.6],[-1.15,-8.4],[-1.45,-9.4],[-1.75,-11],[-2,-14],[-2.3,-34]].map(([x,y])=>[x,y,0]).map((q,i,A)=>[A[i-1],q]).slice(1).forEach(([a,b])=>{Cy(Lbm1,bnA(a),bnA(b),.45,g);c(a,b,.45,'me')});
 for(let k in BRO){let o=BRO[k];S(Lbo2,bnA(o[0]),o[1],kd(kc(o[2]),.8));c(o[0],o[0],o[1],k);if(k=='mu')for(let d of[[1.6,-1.4,0],[-1.4,1.3,0]])S(Lbo2,bnA(ad(o[0],d)),1.15,kd(kc(o[2]),.8)),c(ad(o[0],d),ad(o[0],d),1.15,k)}
 for(let s of[1,-1]){let e=bW(BRE);e=[e[0],e[1],e[2]*s];S(Lbm2,bnA(e),1.15,[.8,.8,.83,1]);S(Lbm2,bnA(ad(e,[.72,0,0])),.62,[.3,.5,.7,1]);S(Lbm2,bnA(ad(e,[1.08,0,0])),.33,[.02,.02,.03,1]);c(e,e,1.15,'ey')}
 for(i=1;i<BRV.length;i++)Cy(Lbo1,bnA(bW(BRV[i-1])),bnA(bW(BRV[i])),.12,[.6,.16,.16,1]);
 fin()}
const bnCh=Lbm1.ch.concat(Lbm2.ch),bnCo=Lbo1.ch.concat(Lbo2.ch);bnCh.concat(bnCo).forEach(h=>h.A=0);      // bnCo : organes et vaisseaux, montrés seulement quand ils servent
let BNS={},BNL={},bnOK=0,bnMf=0;try{BNS=JSON.parse(localStorage.oc_bn||'{}');BNL=JSON.parse(localStorage.oc_bq||'{}')}catch(e){}      // structures vues ; structures maîtrisées au quiz
const bnSav=()=>{try{localStorage.oc_bn=JSON.stringify(BNS);localStorage.oc_bq=JSON.stringify(BNL)}catch(e){}};
// construction, à la première ouverture seulement : une couche et un bloc de deux instances (gauche, droite) par structure
function bnMk(){if(bnOK)return;bnOK=1;let n={};
  for(let[k,g,m,t,x]of BNA.concat(BNF.map(e=>[e[0],'fa','',e[1],e[2]]),BNR0.map(e=>[e[0],'co','',e[1],e[2]]))){let s={k,g,gi:BNGi[g],t,x,ix:BNX.length,a:0,mk:3,e:[0,0,0],v:0};BNX.push(s);if(g=='co')continue;
    let F=BNFA[k],P=BNP[k]&&BNP[k](),G=P?P[0]:F?F[1]?bnPt(F[0],F[1]()):bnPt(F[0],()=>1):bnJn(m.split(' ').map(bnDc));s.mid=P&&P[1]||k=='och';if(m&&P&&k!='olb')G=bnJn(m.split(' ').map(bnDc));let{V,I,N}=bnMs(G.V,G.I);s.V=V;s.I=I;
    let c=[0,0,0],i,j,w=V.length/3;for(i=0;i<V.length;i++)c[i%3]+=V[i]/w;s.c=c;s.r=0;for(i=0;i<w;i++)s.r=max(s.r,hypot(V[i*3]-c[0],V[i*3+1]-c[1],V[i*3+2]-c[2]));s.S=[];for(i=0;i<w;i+=max(1,w/90|0))s.S.push([V[i*3],V[i*3+1],V[i*3+2]]);
    let q=n[g]=(n[g]||0)+1,b=kc(BNG[s.gi][2]),l=.8+.42*(q*.618%1),h=(q*.382%1-.5)*.16;s.col=g=='fa'?[1.25,.62,.18]:k=='sn'?[.3,.24,.3]:k=='rdn'?[.85,.36,.33]:k=='lc'?[.35,.55,.95]:[b[0]*l*(1+h),b[1]*l,b[2]*l*(1-h)];
    s.h=dy(Ly(mesh(V,2,0,N,0,I),1e9,0,{sx:1,ex:1,al:1,gs:.7}),2,BNO.slice(),1e4);s.h.A=1}}
const bnG=k=>BNX.find(s=>s.k==k),bnQ=()=>sb(p,BNO),bnZ=()=>(z<.95?Math.round(z*10)+' mm':z.toFixed(1).replace('.',LG?'.':',')+' cm'),
bnCx=s=>BNCX.includes(s.g)&&!/^hp[hbt]$/.test(s.k),      // cortex visible en surface ; l'hippocampe, enfoui, est traité comme un noyau
// centre d'une structure du côté sd (−1 gauche, 1 droite), vue éclatée comprise
bnCe=(s,sd)=>{if(!s.c){let o=BNC.filter(o=>o.i==s.k);o=o[o.length>>1];return lp(o.a,o.b,.5)}return[s.c[0]+s.e[0],s.c[1]+s.e[1],(s.c[2]+s.e[2])*(s.mid?1:-sd)]},
// ---- aspect : ce que montre chaque vue. Rend [opacité, côtés (1 gauche, 2 droite), couleur]
BNV=[['Automatique : le cortex s\'efface quand on y entre',0],['Face interne : un seul hémisphère',0],['Noyaux profonds'],['Thalamus et hypothalamus'],['Système limbique et mémoire'],['Tronc cérébral, cervelet, nerfs crâniens'],['Ventricules'],['Faisceaux et voies optiques'],['Substance blanche, sans le cortex']],
bnTg=(s,M)=>{let g=s.g,k=s.k,c=bnCx(s),v=M.vw||0,q=M.sl,R=M.rd;if(k=='wmf'&&!R&&!M.in&&(q?q!=s:v<2&&!M.ex))return[0,3];      // vue entière : la substance blanche, cachée, ne brille pas dans les jointures
  if(g=='fa'&&!(q==s||R&&M.hl&&M.hl[k]))return[0,3];
  if(R){let H=M.hl&&M.hl[k];return H?[1,1,H]:c?[.1,1]:g=='cn'||g=='vt'||g=='wm'&&k!='cca'&&k!='och'?[0,1]:k=='wmh'?[0,1]:g=='cb'||g=='po'||g=='bu'||g=='ms'?[.3,1]:[.13,1]}
  if(q){if(q==s)return[1,3,'s'];let cq=bnCx(q)&&!BNHID.includes(q.k);if(q.g=='fa')cq=1;if(cq){let m=BNMED.includes(q.k)||q.k=='v1'?M.sd<0?1:2:3;return c||g=='cb'||g=='po'||g=='bu'||k=='wmf'||k=='cca'?[1,m,'d']:g=='fa'?[0,3]:[1,m,'d']}
    if(g=='fa'||k=='wmf'||k=='wmh'||k=='cla'||g=='cn'&&q.g!='cn')return[0,3];return c?[.05,3]:s.g==q.g?[.34,3]:g=='vt'?[0,3]:g=='wm'?[.05,3]:g=='cb'?[.09,3]:[.14,3]}
  let L=(o,w=.05,z0=0)=>o?[1,3]:c||g=='cb'?[w,3]:[z0,3];
  if(v==0)return M.in?c?[.05,3]:k=='wmf'?[0,3]:g=='vt'?[.3,3]:g=='cb'||k=='wmh'?[.3,3]:g=='wm'||k=='cla'?[.5,3]:[1,3]:[1,3];
  if(v==1)return[1,1];if(v==8)return c?[0,3]:[1,3];
  if(v==2)return L(['bg','am','th','hy'].includes(g)||/^hp|rdn|sn$/.test(k)&&k!='hpo');if(v==3)return L(g=='th'||g=='hy',.05);if(v==4)return L(g=='li'&&!/^in/.test(k)||g=='am'||g=='ol'||/fnx|mtt|hma|tan|cca/.test(k),.04);
  if(v==5)return c?[.04,3]:['ms','po','bu','cn','th','hy','cb','ol'].includes(g)||k=='och'||k=='opt'?[1,3]:[0,3];if(v==6)return g=='vt'?[1,3]:c||g=='cb'?[.05,3]:g=='po'||g=='bu'||g=='ms'?[.1,3]:[0,3];return L(g=='wm'&&k!='wmf'||g=='cn'&&k=='n2'||k=='lgn'||k=='ptc'||/cp$|cpd|pyr/.test(k),.05)},
bnDir=s=>{let c=s.c,cx=bnCx(s),w=cx?.62:s.g=='cb'?.5:.42;return[(c[0]+.4)*w,(c[1]-.4)*w,s.mid?0:(c[2]+0)*w-(cx?.9:.3)]};
function bnUp(M,d){{let v=bnQ()[1]<-9||M.rd&&M.bo||M.nk!='bn0'&&!M.sl&&M.go&&(bnG(M.nk)||{}).g=='co'?1:0;bnCo.forEach(h=>h.A=v)}
  let k=min(1,d*5.5),x=M.ex?1:0,q=M.t*3.4;M.ev=(M.ev||0)+(x-(M.ev||0))*min(1,d*2.6);
  for(let s of BNX){let h=s.h;if(!h)continue;let[a,m,c]=bnTg(s,M),o=s.a;s.a+=(a-s.a)*k;if(abs(a-s.a)<.004)s.a=a;if(s.a<.012){h.n=0;s.v=0;continue}
    let D=bnDir(s),e=M.ev,C=s.col,f=1;s.e=[D[0]*e,D[1]*e,D[2]*e];if(c=='s')f=min(1.32,1.02/max(C[0],C[1],C[2]))+.2*sin(q);else if(c=='d'){let g=(C[0]+C[1]+C[2])/3;C=C.map(v=>(v*.35+g*.65)*.62)}else if(c)C=c,f=1.1;
    s.mk=m;s.v=1;h.L.al=s.a<.985?1:0;h.n=0;let F=h.f;for(let j=0;j<(s.mid?1:2);j++){if(!s.mid&&!(m&(j+1)))continue;let i=h.n++*16,z=j?-1:1;F.fill(0,i,i+16);F[i]=F[i+5]=1;F[i+10]=z;F[i+3]=s.e[0];F[i+7]=s.e[1];F[i+11]=s.e[2]*z;F[i+12]=C[0]*f;F[i+13]=C[1]*f;F[i+14]=C[2]*f;F[i+15]=s.a}up(h)}}
// structure visée : celle que le vaisseau a en face de lui ; à défaut, la plus proche d'un point pris juste devant lui, parmi celles que la vue montre
function bnNr(M=SX){let y=bnRy(bnQ(),f,[.5],5.5+8*z);if(y[0]&&y[0].k!='wmf'&&y[0].g!='fa')return y[0].k;let q=ma(bnQ(),f,1.6*z),lim=.7+2.2*z,b=0,bd=lim;for(let s of BNX){if(!s.h){for(let o of BNC)if(o.i==s.k){let ab=sb(o.b,o.a),t=o.a==o.b?0:cl(dt(sb(q,o.a),ab)/dt(ab,ab),0,1),d=max(0,ds(q,ma(o.a,ab,t))-o.r);if(d<bd)bd=d,b=s}continue}
    if(!s.v||s.a<.5||s.k=='wmf'||s.g=='fa')continue;let e=[q[0]-s.e[0],q[1]-s.e[1],s.mid?q[2]:-abs(q[2])-s.e[2]];if(!s.mid&&!(s.mk&(q[2]>0?2:1)))continue;if(ds(e,s.c)-s.r>bd)continue;for(let v of s.S){let d=ds(v,e);if(d<bd)bd=d,b=s}}
  return b?b.k:'bn0'}
// première structure sur un rayon (origine O, direction D) : les opaques d'abord, puis, si W le permet, les transparentes. Rend [structure, distance, côté]
function bnRy(O,D,W=[.5,.2],T0=1e9){let hit=[0,T0,0];
  for(let w of W)if(!hit[0])for(let s of BNX){if(!s.h||!s.v||s.a<w)continue;for(let j=0;j<(s.mid?1:2);j++){if(!s.mid&&!(s.mk&(j+1)))continue;let m=j?-1:1,ox=O[0]-s.e[0],oy=O[1]-s.e[1],oz=O[2]*m-s.e[2],dx=D[0],dy=D[1],dz=D[2]*m,tx=s.c[0]-ox,ty=s.c[1]-oy,tz=s.c[2]-oz,t=tx*dx+ty*dy+tz*dz,V=s.V,I=s.I;
      if(tx*tx+ty*ty+tz*tz-t*t>s.r*s.r||t+s.r<0)continue;for(let i=0;i<I.length;i+=3){let a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,e1=V[b]-V[a],e2=V[b+1]-V[a+1],e3=V[b+2]-V[a+2],g1=V[c]-V[a],g2=V[c+1]-V[a+1],g3=V[c+2]-V[a+2],px=dy*g3-dz*g2,py=dz*g1-dx*g3,pz=dx*g2-dy*g1,det=e1*px+e2*py+e3*pz;if(abs(det)<1e-12)continue;
        let k=1/det,sx=ox-V[a],sy=oy-V[a+1],sz=oz-V[a+2],u=(sx*px+sy*py+sz*pz)*k;if(u<0||u>1)continue;let qx=sy*e3-sz*e2,qy=sz*e1-sx*e3,qz=sx*e2-sy*e1,v=(dx*qx+dy*qy+dz*qz)*k;if(v<0||u+v>1)continue;let T=(g1*qx+g2*qy+g3*qz)*k;if(T>.05&&T<hit[1])hit=[s,T,s.mid?0:-m]}}}return hit}
// structure touchée du doigt
function bnPk(X,Y){let x=(X/innerWidth*2-1)/fx,y=(1-Y/innerHeight*2)/fy,D=nm(ad(vf,ad(ml(vr,x),ml(vu,y)))),O=sb(E,BNO),hit=bnRy(O,D);
  if(!hit[0])for(let o of BNC){let e=sb(lp(o.a,o.b,.5),O),t=dt(e,D);t>0&&t<hit[1]&&ln(ma(e,D,-t))<o.r+.2&&(hit=[bnG(o.i),t,0])}return hit[0]?hit:0}
// le sujet est décalé vers la droite, à côté du panneau, et sous le vaisseau
const bnOf=(q,d,D)=>ad(ma(q,nm(cr([0,1,0],d)),innerWidth>innerHeight?-.26*D:0),[0,.16*D,0]);
// point de vue sur une structure : de l'extérieur, de la face interne, ou à travers le cortex transparent
function bnVw(k,sd){let s=bnG(k);sd=sd||(p[2]<0?-1:1);let c=bnCe(s,sd),r=s.r||BNC.find(o=>o.i==k).r,d=s.g=='co'?[.25,.2,sd]:BNMED.includes(k)||k=='v1'?[.12,.12,-sd]:s.g=='fa'||bnCx(s)&&!BNHID.includes(k)?nm(ad(nm(sb(c,[-.4,.4,2.2*sd])),[0,0,.35*sd])):s.g=='cb'?[-.75,.12,.75*sd]:s.g=='po'||s.g=='bu'?[.75,-.05,.65*sd]:[.42,.3,.9*sd];d=nm(d);
  let D=max(1.3,r*1.9);return{q:bnOf(ma(c,d,D),d,D),f:ml(d,-1),z:cl(D*.2,.1,1.1),k:2.2,c}}
function bnSe(M,k,sd,fly=1){let s=bnG(k);M.sd=sd||(bnQ()[2]<0?-1:1);if(s.mid)M.sd=M.sd||-1;M.sl=s.h?s:0;M.nk=k;M.ls=0;M.oc=0;if(fly){M.go=bnVw(k,M.sd);M.oc=M.go.c}if(!BNS[k]){BNS[k]=1;bnSav()}bnPn(M)}
// pose de départ de l'étape i d'un parcours : devant la scène, comme dans la vue guidée
const bnSv=S=>{let x=S.c[0]/1e3,y=S.c[1]/1e3;return{q:[x-S.z*.9,y+S.z*.25,S.z*3.2],f:nm([.1,-.06,-1]),z:S.z*.12,k:1.8}},
bnAt=(P,s)=>{let L=[0],i;for(i=1;i<P.length;i++)L[i]=L[i-1]+ds(P[i],P[i-1]);s*=L[L.length-1];i=1;while(i<P.length-1&&L[i]<s)i++;return[lp(P[i-1],P[i],(s-L[i-1])/(L[i]-L[i-1]||1)),nm(sb(P[i],P[i-1])),L[L.length-1]]},
// ---- quiz : « où est ? » (toucher la structure) et « quel est son nom ? » (quatre réponses), en alternance
BNE='prg poc sfg mfg stg mtg cun lig pcu spl ang ins cga cgp hpb aml cah put gpi acb stn tmd pul lgn hso hma suc sn cpd pob pyr cbv cb cca fnx och lva v3 v4 tpo ocp fug hes pi'.split(' '),
bnSh=(a,g=Math.random)=>{a=a.slice();for(let i=a.length;i>1;){let j=g()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a},
bnQz=(M,x)=>{let P=BNX.filter(s=>s.h&&s.g!='fa'&&s.g!='cn'&&s.k!='wmf'&&(x||BNE.includes(s.k)));if(x)P=P.concat(BNX.filter(s=>s.g=='cn'));P=bnSh(P).sort((a,b)=>(BNL[a.k]|0)-(BNL[b.k]|0)).slice(0,24);M.rd=0;M.ls=0;M.ex=0;M.qz={x,L:bnSh(P).slice(0,10),i:-1,ok:0,st:0};bnQn(M)},
bnQn=M=>{let Q=M.qz;Q.i++;Q.st=0;Q.an=0;M.sl=0;M.go=0;let s=Q.L[Q.i];if(!s)return bnPn(M);Q.md=s.g=='cn'||Q.i%2?1:0;
  if(Q.md){let O=BNX.filter(o=>o.h&&o!=s&&o.g==s.g&&o.k!='wmf');if(O.length<3)O=O.concat(BNX.filter(o=>o.h&&o.g!=s.g&&o.g!='fa'&&!bnCx(o)));Q.o=bnSh(bnSh(O).slice(0,3).concat(s));M.sd=Math.random()<.5?-1:1;M.sl=s;M.go=bnVw(s.k,M.sd);M.oc=M.go.c}
  else{M.vw=bnCx(s)?BNMED.includes(s.k)?1:BNHID.includes(s.k)?4:0:{li:4,am:4,ol:5,bg:2,th:3,hy:3,ms:5,po:5,bu:5,cb:5,wm:7,vt:6}[s.g]||0;if(BNHID.includes(s.k)&&!/isc|amb/.test(s.k))M.vw=0,Q.hid=1;let v={0:[[9,5,-15],[0,.4,0],.8],1:[[-1,1.5,13],[-1,.3,-1],.7]}[M.vw]||[[7,2.4,-7.5],[.2,-.6,0],.4];M.go={q:v[0],f:nm(sb(v[1],v[0])),z:v[2],k:2};M.oc=v[1]}
  bnPn(M)},
bnQa=(M,k,sd)=>{let Q=M.qz,s=Q.L[Q.i];if(Q.st||!s)return;Q.st=1;Q.an=k;let g=k==s.k;if(g)Q.ok++,BNL[s.k]=min(3,(BNL[s.k]|0)+1);else BNL[s.k]=0;BNS[s.k]=1;bnSav();if(!Q.md){M.sl=s;M.sd=sd||M.sd||-1;if(!g)M.go=bnVw(s.k,M.sd),M.oc=M.go.c}bnPn(M)};
// panneau : fiche de la structure la plus proche ou choisie, listes, quiz, étape du parcours en cours
function bnPn(M){let R=M.rd,b=rxBtn,Q=M.qz,H=(t,x,o)=>{$('pmt').textContent=t;$('pmx').textContent=x;$('pmo').innerHTML=o},side=s=>s.mid||s.g=='co'||/^(cca|cbv|v3|v4|aqd|ccm|pn|tre|aco|pob|pot|mdt|mbt)$/.test(s.k)?'':M.sd<0?' · côté gauche':' · côté droit',vu=BNX.filter(s=>BNS[s.k]).length,ma=BNX.filter(s=>BNL[s.k]>0).length;$('pm').scrollTop=0;
  if(M.ls==1)return H('Suivre un signal','Six parcours. Le vaisseau se place devant la scène, suit le signal le long de son trajet, puis revient ; « Suivant » passe à l\'étape d\'après. Dès que vous touchez aux commandes, vous reprenez la main.',BQ.slice(1).map((q,i)=>b(q[1]+' ('+q[2].length+')','Sh'+(i+1))).join('')+b('Retour','Sh14'));
  if(M.ls==2)return H('Structures du cerveau',vu+' vues sur '+BNX.length+', '+ma+' maîtrisées au quiz. Choisissez une famille.',BNG.map((g,i)=>b(g[1]+' '+BNX.filter(s=>s.gi==i&&BNS[s.k]).length+'/'+BNX.filter(s=>s.gi==i).length,'Sh'+(40+i))).join('')+b('Retour','Sh14'));
  if(M.ls==3)return H(BNG[M.gr][1],'Touchez un nom : le vaisseau s\'y rend, et le reste s\'efface.',BNX.filter(s=>s.gi==M.gr).map(s=>b((BNL[s.k]>0?'★ ':BNS[s.k]?'✓ ':'○ ')+s.t,'Sh'+(1000+s.ix))).join('')+b('Retour','Sh13'));
  if(M.ls==4)return H('Vues','Chaque vue ne garde que l\'essentiel et rend le reste transparent.',BNV.map((v,i)=>b((i==(M.vw||0)?'● ':'')+v[0],'Sh'+(30+i))).join('')+b(M.ex?'Rassembler':'Vue éclatée','Sh17')+b('Retour','Sh14'));
  if(M.ls==5)return H('Quiz d\'anatomie','Dix questions. Une fois sur deux, le nom est donné : touchez la structure. Sinon, elle s\'allume : choisissez son nom. Les structures que vous connaissez le moins reviennent plus souvent.',b('Grandes structures','Sh18')+b('Toutes les structures','Sh19')+b('Retour','Sh14'));
  if(Q){let s=Q.L[Q.i],n=Q.L.length;if(!s)return H('Quiz : '+Q.ok+'/'+n,ma+' structures maîtrisées sur '+BNX.filter(s=>s.h&&s.g!='fa').length+'. '+(Q.ok>8?'Remarquable.':Q.ok>5?'Bien : les structures manquées reviendront.':'Survolez les structures en vol libre, leurs fiches sont faites pour cela, puis recommencez.'),b('Rejouer',Q.x?'Sh19':'Sh18')+b('Vol libre','Sh22'));
    let g=Q.an==s.k,e=Q.an&&BNX.find(o=>o.k==Q.an);if(Q.st)return H((g?'✓ ':'✗ ')+s.t,(g?'':e?'Vous avez répondu : '+e.t+'. ':'')+s.x,b(Q.i<n-1?'Suivant ▸':'Résultat ▸','Sh20')+b('Quitter le quiz','Sh22'));
    return Q.md?H('Question '+(Q.i+1)+'/'+n+' · Quel est son nom ?','La structure allumée appartient à : '+BNG[s.gi][1]+'.',Q.o.map((o,i)=>b(o.t,'Sh'+(60+i))).join('')+b('Quitter le quiz','Sh22')):H('Question '+(Q.i+1)+'/'+n+' · Où est : '+s.t+' ?','Touchez-la. Glissez pour tourner autour du cerveau'+(Q.hid?' ; celle-ci est cachée dans un sillon : la vue éclatée aide':'')+'.',(Q.hid?b(M.ex?'Rassembler':'Vue éclatée','Sh17'):'')+b('Je ne sais pas','Sh21')+b('Quitter le quiz','Sh22'))}
  if(R){let S=R.q[2][R.i],T=R.q[3][R.i],n=R.q[2].length;
    if(!S)return H(R.q[1]+' — bilan',R.q[7],b('Rejouer','Sh'+(BQ.indexOf(R.q)))+b('Autre parcours','Sh0')+b('Vol libre','Sh10'));
    H((R.i+1)+'/'+n+' · '+T[0],T[2],(R.fr?b('▶ Reprendre le parcours','Sh15'):'')+(R.i?b('◂ Précédent','Sh12'):'')+b('Suivant ▸','Sh11')+b('Vol libre','Sh10'));{let e=document.createElement('b');e.className='pw';e.textContent='◎ '+T[1]+' — ';$('pmx').prepend(e)}return}
  let s=bnG(M.nk);if(!s||M.nk=='bn0')return H('Le cerveau'+(LG?' · ship ':' · vaisseau ')+bnZ(),'Un cerveau humain à taille réelle, '+BNX.length+' structures. Approchez le vaisseau ou touchez une structure pour lire sa fiche ; glissez pour regarder autour ; entrez dans le cerveau : le cortex devient transparent. Formes de l\'atlas Allen ; nerfs crâniens, petits noyaux et organes sont placés à la main.',b('Structures','Sh13')+b('Vues','Sh16')+b('Quiz','Sh23')+b('Naissance du cortex ▸','Sh24')+b('Suivre un signal ▸','Sh0')+b('Quitter la carte','Sq'));
  H(s.t,s.x,(M.sl?b('Tout revoir','Sh25'):'')+b('Structures','Sh13')+b('Vues','Sh16')+b('Quiz','Sh23')+(s.g=='vt'&&/^lv/.test(s.k)?b('Naissance du cortex ▸','Sh24'):'')+b('Suivre un signal ▸','Sh0')+b('Quitter la carte','Sq'));
  {let e=document.createElement('b');e.className='pw';e.textContent=BNG[s.gi][1]+side(s)+' — ';$('pmx').prepend(e)}mgSx('bz',s.k)}
function bnRd(M,q,i){M.ls=0;M.go=0;M.sl=0;M.qz=0;M.ex=0;M.oc=0;M.rd=q?{q,i,ph:0,pt:0,at:0,P:0,fr:0}:0;M.pz=0;M.hl=0;bnPn(M)}
// pas : pilotage manuel, ou pilote du parcours
function bnS(d,M){let o=(...a)=>a.some(k=>keys[k])|0,jx=cl(o('ArrowRight','KeyD')-o('ArrowLeft','KeyA')+tjx,-1,1),jy=cl(o('ArrowUp','KeyW')-o('ArrowDown','KeyS')+tjy,-1,1),bo=o('ControlLeft','ControlRight','KeyF')|tbo,
   th=cl(o('Space')-o('ShiftLeft','ShiftRight','KeyX')+tth+bo,-1,1),zm=cl(o('KeyE','Equal','NumpadAdd')-o('KeyQ','Minus','NumpadSubtract')+tzm,-1,1),R=M.rd,S=R&&R.q[2][R.i],a=0,yw=M.yaw,pt=M.pit;
  M.yaw=M.pit=0;M.t+=d;if(abs(jx)+abs(jy)+abs(th)>.05){M.go=0;M.oc=0;if(R&&S&&!R.fr)R.fr=1,bnPn(M);if(M.sl&&!M.qz&&abs(th)>.05&&ds(bnQ(),bnCe(M.sl,M.sd))>M.sl.r+4+6*z)M.sl=0,M.nk='',bnPn(M)}
  if(yw||pt){M.go=0;if(R&&S&&!R.fr)R.fr=1,bnPn(M);if(M.oc){let c=bnA(M.oc),v=sb(p,c),r=nm(cr(f,u));v=rot(v,u,-yw*1.4);f=rot(f,u,-yw*1.4);r=rot(r,u,-yw*1.4);v=rot(v,r,pt*1.4);f=nm(rot(f,r,pt*1.4));u=nm(cr(r,f));p=ad(c,v)}else{let r;f=rot(f,u,yw*.7);r=nm(cr(f,u));f=nm(rot(f,r,-pt*.7));u=cr(r,f)}}      // glisser : tourner autour de la structure choisie, sinon regarder autour de soi
  if(M.go)a=M.go,ds(bnQ(),a.q)<.02+z*.06&&(M.go=0);
  else if(R&&S&&!R.fr&&!M.pz){let V=bnSv(S);R.pt+=d;      // 0 : se placer devant la scène ; 1 : rejoindre le début du trajet ; 2 : le suivre ; 3 : revenir
    if(R.ph==0){a=V;R.pt>4.2&&(R.ph=R.P?1:3,R.pt=0)}
    else if(R.ph==1){let[q,t,L]=bnAt(R.P,0);a={q,f:t,z:cl(L*.035,.07,.5),k:2.4};R.pt>1.8&&(R.ph=2,R.pt=0)}
    else if(R.ph==2){let[,,L]=bnAt(R.P,0),T=cl(L*.5,3.5,8),[q,t]=bnAt(R.P,min(1,R.pt/T));a={q,f:t,z:cl(L*.035,.07,.5),k:7};R.pt>T+.6&&(R.ph=3,R.pt=0)}
    else a=V}
  if(a){let k=min(1,d*a.k);p=lp(p,bnA(a.q),k);f=nm(lp(f,a.f,k));u=nm(cr(cr(f,abs(f[1])>.97?[1,0,0]:[0,1,0]),f));z+=(a.z-z)*min(1,d*2.4);vel=0}
  else{f=rot(f,u,-jx*1.5*d);let r=nm(cr(f,u));f=nm(rot(f,r,jy*1.2*d));u=cr(r,f);z=cl(z*2**(zm*1.5*d),.03,4);BO+=((bo&&th>0?1:0)-BO)*min(1,d*5);TH+=(max(0,th)-TH)*min(1,d*7);
    vel+=((th>0?th*(1+3*BO):th*.5)*z*7-vel)*min(1,d*(4+4*BO));p=ma(p,f,vel*d);let q=bnQ(),e=sb(q,[0,-14,0]),l=ln(e);l>52&&(q=ad([0,-14,0],ml(e,52/l)));p=bnA(q)}
  {let q=bnQ(),v=((q[0]+.4)/8)**2+((q[1]-1.1)/(q[1]<1.1?4.4:5.4))**2+(q[2]/6.4)**2;M.in=v<(M.in?.95:.74)?1:0}      // dans le cerveau : le cortex s'efface
  if(R&&S&&!M.pz){R.at+=d;R.at>S.T*1.45&&(R.at=0);M.ta=min(R.at/S.T,1)}
  if((M.ct=(M.ct||0)+d)>.25&&!R&&!M.ls&&!M.qz&&!M.sl&&!M.go){M.ct=0;let k=bnNr(M),zs=bnZ(),sd=bnQ()[2]<0?-1:1;if(k!=M.nk||k=='bn0'&&zs!=M.zs||sd!=M.sd){M.nk=k;M.zs=zs;M.sd=sd;if(k!='bn0'&&!BNS[k]){BNS[k]=1;bnSav()}bnPn(M)}}
  bnUp(M,d);nI=0}
// dessin : étape du parcours, ou noms des structures proches en vol libre
function bnD(M){let R=M.rd,S=R&&R.q[2][R.i];if(S){M.hl={};M.bo=0;return S.d(M.ta,S)}if(M.qz&&!M.qz.st)return;let q=bnQ(),L=[],n=0;
  if(M.sl){let s=M.sl,c=bnCe(s,M.sd);sxL(ma(bnA(c),vu,min(s.r,2.2)+z*.5),s.t,'e');return}
  for(let s of BNX){if(!s.v&&s.h||s.a<.5&&s.h||s.g=='fa'||s.k=='wmf')continue;let c=bnCe(s,q[2]<0?-1:1),d=ds(ma(q,f,3*z),c)-(s.r||2);if(!s.mid&&s.h&&!(s.mk&(q[2]>0?2:1)))continue;d<1+7*z&&L.push([d+(s.r||2)*.5,s,c])}
  L.sort((a,b)=>a[0]-b[0]).slice(0,9).forEach(([,s,c])=>sxL(ma(bnA(c),vu,min(s.r||1.5,1.2)*.8+z*.3),s.t,s.k==M.nk?'e':'r'))}
const bnShow=v=>{bnCh.forEach(h=>h.A=v);v||bnCo.forEach(h=>h.A=0);for(let s of BNX)if(s.h)s.h.A=v};
SXQ.bz={S:[{c:[0,0],z:1,T:9,leg:[],d:()=>{}}],T:[['','','']],ti:'Carte du cerveau',solo:1,zx:4,bg:[.03,.045,.075],o:()=>BNO.slice(),fs:bnS,fd:bnD,
 pn:M=>{if(!M.fly){M.fly=1;bnMk();document.body.classList.remove('rx');document.body.classList.add('fl');      // vol libre : la manette et les boutons de pilotage restent à l'écran
     M.O=BNO.slice();M.X=[1,0,0];M.Y=[0,1,0];M.Z=[0,0,1];M.st=0;M.yaw=M.pit=0;bnShow(1);shp.forEach(h=>h.A=1);{let v=[13,5.4,-16.6],g=nm(v);p=bnA(bnOf(v,g,15));f=ml(g,-1)}u=nm(cr(cr(f,[0,1,0]),f));cf=f;cu=u;z=.9;vel=0;
     M.rd=0;M.ls=0;M.vw=0;M.sl=0;M.qz=0;M.ex=0;M.nk='bn0';for(let s of BNX)s.a=0;if(SXQ.bz.r0){let q=SXQ.bz.r0;SXQ.bz.r0=0;return bnRd(M,q,0)}}bnPn(M)},
 en:M=>{bnShow(0);document.body.classList.remove('fl')},
 tp:(M,x,y)=>{if(M.pl||M.rd)return;let h=bnPk(x,y);if(M.qz){let Q=M.qz;return!Q.st&&!Q.md&&h&&bnQa(M,h[0].k,h[2]||-1)}if(h)bnSe(M,h[0].k,h[2]);else if(M.sl)M.sl=0,M.nk='',bnPn(M)},      // toucher une structure
 cl:(M,k)=>{let R=M.rd,Q=M.qz;if(k==0){M.ls=1;M.sl=0;return bnPn(M)}if(k==13){M.ls=2;return bnPn(M)}if(k==14){M.ls=0;return bnPn(M)}if(k==10)return bnRd(M,0);
   if(k==16||k==23){M.ls=k==16?4:5;return bnPn(M)}if(k==17){M.ex=!M.ex;if(M.ex&&!Q)M.sl=0;return bnPn(M)}if(k==18||k==19)return bnQz(M,k-18);if(k==20)return bnQn(M);if(k==21)return bnQa(M,'');if(k==22){M.qz=0;M.sl=0;M.vw=0;M.ex=0;M.nk='';return bnPn(M)}if(k==24)return sxEnd(),sxGo('bd');if(k==25){M.sl=0;M.oc=0;M.nk='';return bnPn(M)}
   if(k>=1000)return bnSe(M,BNX[k-1000].k);if(k>=60&&k<64)return bnQa(M,Q.o[k-60].k);if(k>=40&&k<60){M.ls=3;M.gr=k-40;return bnPn(M)}
   if(k>=30&&k<40){M.vw=k-30;M.sl=0;let v=M.vw==1?[[-1,1.4,15],[-1,.3,0],.7]:M.vw&&M.vw<8?[[9,3.4,-10.5],[-.2,-.8,0],.5]:[[13,6,-16],[0,.2,0],.9];let g=nm(sb(v[0],v[1]));M.go={q:bnOf(v[0],g,ds(v[0],v[1])*.8),f:ml(g,-1),z:v[2],k:2};M.oc=v[1];return bnPn(M)}
   if(k<7)return bnRd(M,BQ[k],0);if(!R)return;
   if(k==15){R.fr=0;R.ph=0;R.pt=0;return bnPn(M)}if(k==11||k==12){R.i=cl(R.i+(k==11?1:-1),0,R.q[2].length);R.ph=0;R.pt=0;R.at=0;R.P=0;R.fr=0;M.hl=0;bnPn(M)}}};
// le menu du cerveau mène à la carte : en vol libre, ou directement sur un parcours
function bnGo(i){if(!go||PM||RX||NX||AP)return;SX&&sxEnd();SXQ.bz.r0=i?BQ[i]:0;sxGo('bz')}
{const h0=$('pmo').onclick;$('pmo').onclick=e=>{let b=e.target.closest('button'),r=b&&b.dataset.r;if(!r||r[0]!='B')return h0(e);bnGo(+r.slice(1))}}
