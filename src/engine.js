'use strict';
let LG=0,       // langue : 0 français, 1 anglais (le build double chaque chaîne traduite : LG?anglais:français)
MEN=0;          // focus « génétique mendélienne » (case de l'écran d'accueil) : voir mendel.js
const BRAIN=1;  // 1 : le mode « Cerveau » est proposé (bouton de l'écran d'accueil, bouton « 🧠 Explorer le cerveau », ses références) ; 0 : il est masqué. C'est la seule ligne qui diffère entre les branches dev (1) et main (0).
BRAIN||document.body.classList.add('nb');
// ================= utilitaires =================
const {sin,cos,sqrt,PI,min,max,abs,floor,hypot,cbrt,atan2,acos,asin,ceil,atan,tan,sign,log2}=Math,TAU=2*PI,$=i=>document.getElementById(i);
let sd=4242;
const R=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},
rr=(a,b)=>a+(b-a)*R(),
ad=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],
sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
ml=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
ma=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],
dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
ln=a=>hypot(a[0],a[1],a[2]),
nm=a=>ml(a,1/(ln(a)||1)),
ds=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),
lp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],
cl=(x,a,b)=>min(b,max(a,x)),
ss=t=>(t=cl(t,0,1),t*t*(3-2*t)),
pp=a=>nm(cr(a,abs(a[1])<.9*ln(a)?[0,1,0]:[1,0,0])),
fr=y=>{y=nm(y);let x=pp(y);return[x,y,cr(x,y)]},          // repère direct (x,y,z), y imposé
rd=()=>{let z=rr(-1,1),t=rr(0,TAU),s=sqrt(1-z*z);return[s*cos(t),s*sin(t),z]},
rot=(v,k,a)=>{let c=cos(a),s=sin(a),d=dt(k,v)*(1-c),x=cr(k,v);return[v[0]*c+x[0]*s+k[0]*d,v[1]*c+x[1]*s+k[1]*d,v[2]*c+x[2]*s+k[2]*d]},
K=(h,a=1)=>[(h>>8)/15,(h>>4&15)/15,(h&15)/15,a],
hs=(h,s,l)=>{let f=n=>{let k=(n+h*12)%12;return l-s*min(l,1-l)*max(-1,min(k-3,9-k,1))};return[f(0),f(8),f(4),1]};

// ================= mini-moteur WebGL2 (tout est instancié) =================
const cv=$('c'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
function ico(l){
  const t=(1+sqrt(5))/2,v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(nm);
  let f=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],g=[];
  for(let i=0;i<60;i+=3)g.push([v[f[i]],v[f[i+1]],v[f[i+2]]]);
  while(l--)g=g.flatMap(([a,b,c])=>{let x=nm(ad(a,b)),y=nm(ad(b,c)),z=nm(ad(c,a));return[[a,x,z],[b,y,x],[c,z,y],[x,y,z]]});
  return g}
function cylc(n){let o=cyl(n),c=i=>[cos(i/n*TAU),sin(i/n*TAU)];for(let i=1;i<n-1;i++)for(let y of[0,1]){let[a,b]=c(i),[d,e]=c(i+1);o.push(1,y,0,a,y,b,d,y,e)}return o}      // cylindre fermé aux deux bouts
function cyla(n,k){let o=cyl(n),c=i=>[cos(i/n*TAU),sin(i/n*TAU)];for(let i=0;i<n;i++)for(let y of[0,1]){let[a,b]=c(i),[d,e]=c(i+1);o.push(a,y,b,d,y,e,a*k,y,b*k,a*k,y,b*k,d,y,e,d*k,y,e*k)}return o}      // cylindre dont les bouts sont des anneaux (ouvert au centre)
function cyl(n){let o=[];for(let i=0;i<n;i++){let a=i/n*TAU,b=(i+1)/n*TAU,x=cos(a),z=sin(a),X=cos(b),Z=sin(b);o.push(x,0,z,x,1,z,X,0,Z,X,0,Z,x,1,z,X,1,Z)}return o}
const buf=a=>{let b=gl.createBuffer();gl.bindBuffer(34962,b);gl.bufferData(34962,new Float32Array(a),35044);return b},
// Maillages indexés : chaque sommet n'est calculé qu'une fois par la carte graphique. I : indices fournis ; sinon les sommets identiques sont réunis ici.
// n : nombre d'indices (3 par triangle) ; br : rayon englobant du maillage. t : 0 sphère (normale = position), 1 cylindre, 2 maillage à normales propres (n). s : forme tracée par rayon qui le remplace en rendu soigné (1 sphère, 2 tube) ; voir gfx.js
mesh=(a,t,s=0,n,c,I)=>{a=a.flat?a.flat(2):a;n=n&&(n.flat?n.flat(2):n);let br=1;if(t>1){br=0;for(let i=0;i<a.length;i+=3)br=max(br,hypot(a[i],a[i+1],a[i+2]))}
  if(!I){let M=new Map,A=[],B=[],C=[],e=max(1e-9,br)/4e4,q=x=>Math.round(x/e);I=[];for(let i=0,j=0;j<a.length;i++,j+=3){let k=q(a[j])+','+q(a[j+1])+','+q(a[j+2])+(n?','+(n[j]*99|0)+','+(n[j+1]*99|0)+','+(n[j+2]*99|0):'')+(c?','+c.slice(i*4,i*4+4):''),v=M.get(k);
      if(v==null){M.set(k,v=A.length/3);A.push(a[j],a[j+1],a[j+2]);n&&B.push(n[j],n[j+1],n[j+2]);c&&C.push(...c.slice(i*4,i*4+4))}I.push(v)}a=A;n=n&&B;c=c&&C}
  let ib=gl.createBuffer(),w=a.length/3>65535;gl.bindVertexArray(null);gl.bindBuffer(34963,ib);gl.bufferData(34963,w?new Uint32Array(I):new Uint16Array(I),35044);
  return{br,b:buf(a),n:I.length,nv:a.length/3,ib,it:w?5125:5123,t,s,nb:n&&buf(n),cb:c&&buf(c)}};
// surface de révolution autour de y : P = profil fermé [[rayon, hauteur], …], n secteurs ; normales tirées du profil
function lathe(P,n,col){let A=[],B=[],D=[],N=P.map((_,i)=>{let a=P[max(0,i-1)],b=P[min(P.length-1,i+1)];let x=b[1]-a[1],y=a[0]-b[0],l=hypot(x,y)||1;return[x/l,y/l]});
  for(let i=1;i<P.length;i++)for(let k=0;k<n;k++){let q=[[i-1,k],[i,k],[i,k+1],[i-1,k],[i,k+1],[i-1,k+1]];if(!P[i-1][0])q=q.slice(0,3);else if(!P[i][0])q=[q[0],q[1],q[5]];
    for(let[u,v]of q){let g=v/n*TAU,c=cos(g),s=sin(g);A.push(P[u][0]*c,P[u][1],P[u][0]*s);B.push(N[u][0]*c,N[u][1],N[u][0]*s);col&&D.push(...col(P[u][1],v/n),1)}}
  return mesh(A,2,0,B,col&&D)}
const I1F=ico(1),M0=mesh(ico(0),0,1),M1=mesh(I1F,0,1),M2=mesh(ico(2),0,1),M3=mesh(ico(3),0),M4=mesh(ico(4),0),M5=mesh(ico(5),0),MC=mesh(cyl(7),1,2),MD=mesh(cyl(5),1,2),MW=mesh(cyl(28),1),MK=mesh(cylc(18),1),MKa=mesh(cyla(18,.78),1),MO=mesh([1,0,0,0,1,0,0,0,1,0,1,0,-1,0,0,0,0,1,-1,0,0,0,-1,0,0,0,1,0,-1,0,1,0,0,0,0,1,0,1,0,1,0,0,0,0,-1,-1,0,0,0,1,0,0,0,-1,0,-1,0,-1,0,0,0,0,-1,1,0,0,0,-1,0,0,0,-1],0);
// globule rouge au repos : profil biconcave mesuré par Evans et Fung (1972), rayon 3,91 µm, volume 94 fL. En µm.
const MRB=lathe([...Array(49)].map((_,i)=>{let g=i/48*PI,r=sin(g),q=r*r;return[i%48?3.91*r:0,sign(-cos(g))*abs(cos(g))*3.91*.5*(.207+2.003*q-1.123*q*q)]}),40),
// coque du vaisseau Nautile : profil de goutte, nez sombre, liseré safran ; et ses nacelles. y vers l'avant.
MHU=lathe([...Array(41)].map((_,i)=>{let t=i/40,y=.52-t*.98;return[i%40?.158*sin(PI*t**.62)**.72*(1-.18*t)+(t>.9?.02:0):0,y]}).reverse(),36,y=>y>.44?[.09,.12,.16]:abs(y-.405)<.012||abs(y+.2)<.016||y<-.4?[1,.55,.13]:y<-.33&&y>-.36?[.2,.26,.32]:[.93,.95,.96]),
MNA=lathe([[0,-.2],[.03,-.2],[.046,-.17],[.05,-.06],[.05,.04],[.04,.12],[.022,.17],[0,.185]],20,y=>y<-.13?[1,.55,.13]:y>.1?[.09,.12,.16]:[.4,.62,.78]),
// globule rouge dans un capillaire de 5 µm : forme en parachute, creusée à l'arrière ; rayon 2,25 µm, longueur 7,5 µm, ≈ 83 fL
MRP=lathe([...Array(41)].map((_,i)=>{let u=i/40,L=7.5,R=2.25,v=1-u,t,c=2.2,ro=v=>v<.62?R*sqrt(max(0,1-(1-v/.62)**2.2)):R*(1-.1*((v-.62)/.38)**2);
  if(i<13){t=i/12;return[i?ro(1)*.8*t:0,L/2-L+c*(1-t*t)]}u=(i-13)/27;v=(1-u)**1.6;return[i<40?ro(v):0,L/2-L*v]}),32);

let GEN=0;

// couches -> blocs spatiaux (LOD + culling par bloc)
const LY=[];
function Ly(m,vis,g,o){let L=Object.assign({m,vis,g,k:new Map,ch:[],al:0,G:0,vz:1e9},o);LY.push(L);return L}
function put(L,m,c){let g=L.g,k=g?floor(m[3]/g)+'_'+floor(m[7]/g)+'_'+floor(m[11]/g):'',a=L.k.get(k);a||L.k.set(k,a=[]);a.push(m[0],m[1],m[2],m[3],m[4],m[5],m[6],m[7],m[8],m[9],m[10],m[11],c[0],c[1],c[2],c[3])}
const S=(L,p,r,c)=>put(L,[r,0,0,p[0],0,r,0,p[1],0,0,r,p[2]],c),
El=(L,p,X,Y,Z,c)=>put(L,[X[0],Y[0],Z[0],p[0],X[1],Y[1],Z[1],p[1],X[2],Y[2],Z[2],p[2]],c),
Cy=(L,a,b,r,c)=>{let y=sb(b,a),x=pp(y);El(L,a,ml(x,r),y,ml(cr(x,nm(y)),r),c)};
// taille d'une instance : rayon d'une sphère (le plus grand axe), rayon d'un tube, échelle d'une protéine
const isz=(f,o,s)=>{let x=f[o]*f[o]+f[o+4]*f[o+4]+f[o+8]*f[o+8];if(s==1)x=max(x,f[o+1]*f[o+1]+f[o+5]*f[o+5]+f[o+9]*f[o+9],f[o+2]*f[o+2]+f[o+6]*f[o+6]+f[o+10]*f[o+10]);return sqrt(x)};
function mkch(L,a,cap,org,rad){
  let n=a?a.length/16:0,f=new Float32Array(a||cap*16),c=org||[0,0,0],r=rad||0,i,o;
  if(a){if(!org){for(i=0;i<n;i++)o=i*16,c[0]+=f[o+3]/n,c[1]+=f[o+7]/n,c[2]+=f[o+11]/n}
    for(i=0;i<n;i++){o=i*16;let x=a[o+3]-c[0],y=a[o+7]-c[1],z=a[o+11]-c[2];f[o+3]=x;f[o+7]=y;f[o+11]=z;
      r=max(r,hypot(x,y,z)+L.m.br*sqrt(max(a[o]**2+a[o+4]**2+a[o+8]**2,a[o+1]**2+a[o+5]**2+a[o+9]**2,a[o+2]**2+a[o+6]**2+a[o+10]**2)))}}
  // r0, r1 : plus petite et plus grande taille d'instance du bloc ; op : contient un tube court ou translucide, dont on voit l'intérieur
  let r0=1e9,r1=0,op=0;if(a&&(L.m.s||L.m.lod))for(i=0;i<n;i++){let q=isz(f,i*16,L.m.s);r0=min(r0,q);r1=max(r1,q);L.m.s>1&&(f[i*16+15]<1||hypot(f[i*16+1],f[i*16+5],f[i*16+9])<=1.6*q)&&(op=1)}
  let b=gl.createBuffer();gl.bindBuffer(34962,b);gl.bufferData(34962,f,a?35044:35048);
  let h={L,r0,r1,op,sf:a&&r1&&n>4?f:0,be:0,lb:0,n,N:n,f:a?0:f,c,r,A:1,m:0,v:[],b,cap};L.ch.push(h);return h}
// tableau de sommets d'un bloc, créé au premier dessin : i = niveau de détail, m = son maillage
function vao(h,i,m=h.L.m){let v=h.v[i];if(v)return gl.bindVertexArray(v);h.vo&&(h.vo[i]=0);gl.bindVertexArray(h.v[i]=gl.createVertexArray());gl.bindBuffer(34963,m.ib);
  gl.bindBuffer(34962,m.b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,5126,false,0,0);
  if(m.nb)gl.bindBuffer(34962,m.nb),gl.enableVertexAttribArray(5),gl.vertexAttribPointer(5,3,5126,false,0,0);
  if(m.cb)gl.bindBuffer(34962,m.cb),gl.enableVertexAttribArray(6),gl.vertexAttribPointer(6,4,5126,false,0,0);
  gl.bindBuffer(34962,h.b);for(i=1;i<5;i++)gl.enableVertexAttribArray(i),gl.vertexAttribPointer(i,4,5126,false,64,i*16-16),gl.vertexAttribDivisor(i,1)}
const delc=h=>{gl.deleteBuffer(h.b);h.v.forEach(v=>gl.deleteVertexArray(v))},
fin=()=>{for(let L of LY)if(L.k){for(let a of L.k.values())mkch(L,a,0,L.z0&&[0,0,0]);L.k=0}},
dy=(L,cap,org,rad)=>mkch(L,0,cap,org,rad),
clr=L=>{L.ch.forEach(delc);L.ch=[];L.k=new Map},
up=h=>{h.n&&(gl.bindBuffer(34962,h.b),gl.bufferSubData(34962,0,h.f,0,h.n*16))};
function dS(h,p,r,c){if(h.n>=h.cap)return;let f=h.f,o=h.n++*16,q=h.c;f[o]=f[o+5]=f[o+10]=r;f[o+3]=p[0]-q[0];f[o+7]=p[1]-q[1];f[o+11]=p[2]-q[2];f[o+12]=c[0];f[o+13]=c[1];f[o+14]=c[2];f[o+15]=c[3]}
function dCy(h,a,b,r,c){if(h.n>=h.cap)return;let y=sb(b,a),x=pp(y),w=cr(x,nm(y)),f=h.f,o=h.n++*16,q=h.c;
  f[o]=x[0]*r;f[o+1]=y[0];f[o+2]=w[0]*r;f[o+3]=a[0]-q[0];f[o+4]=x[1]*r;f[o+5]=y[1];f[o+6]=w[1]*r;f[o+7]=a[1]-q[1];f[o+8]=x[2]*r;f[o+9]=y[2];f[o+10]=w[2]*r;f[o+11]=a[2]-q[2];f[o+12]=c[0];f[o+13]=c[1];f[o+14]=c[2];f[o+15]=c[3]}
function dT(h,a,b,r,c){if(h.n>=h.cap)return;let yx=b[0]-a[0],yy=b[1]-a[1],yz=b[2]-a[2],l=hypot(yx,yy,yz)||1,xx,xy,xz,f=h.f,o=h.n++*16,q=h.c;
  if(abs(yy)<.9*l)xx=-yz,xy=0,xz=yx;else xx=0,xy=yz,xz=-yy;let m=r/(hypot(xx,xy,xz)||1);xx*=m;xy*=m;xz*=m;
  f[o]=xx;f[o+1]=yx;f[o+2]=(xy*yz-xz*yy)/l;f[o+3]=a[0]-q[0];f[o+4]=xy;f[o+5]=yy;f[o+6]=(xz*yx-xx*yz)/l;f[o+7]=a[1]-q[1];f[o+8]=xz;f[o+9]=yz;f[o+10]=(xx*yy-xy*yx)/l;f[o+11]=a[2]-q[2];f[o+12]=c[0];f[o+13]=c[1];f[o+14]=c[2];f[o+15]=c[3]}
