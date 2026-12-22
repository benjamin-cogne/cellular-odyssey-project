// ================= rendu : programmes, lumière, image finale =================
// Trois niveaux (GQ), choisis à l'écran d'accueil ou automatiquement :
//   2 « soignée » : grain des surfaces, occlusion ambiante, halo des sources, profondeur de champ, anticrénelage
//   1 « équilibrée » : halo, anticrénelage
//   0 « légère » : dessin direct, sans passe supplémentaire
// Sphères et tubes : un maillage dont la finesse suit la taille à l'écran, instance par instance (LVS, LVT). Les pixels cachés sont ainsi écartés avant tout calcul,
// ce que ne permet pas un tracé par rayon (il écrit sa propre profondeur) : on ne le garde que pour les très grandes formes, peu nombreuses.
// Tout est calculé en lumière linéaire ; la courbe de tons et le gamma viennent à la fin (niveau 0 : dans le même shader).
let GQ=2,GA=1,DOF=1;      // niveau courant ; GA : 1 = automatique
const HDR=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
gl.getExtension('OES_texture_float_linear');
// enveloppes des formes tracées : carré face à la caméra (sphères), boîte (tubes)
const MQ=mesh([-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0],0),
MB=mesh([[0,1],[1,0],[2,1],[2,0],[0,0],[1,1]].flatMap(([k,s])=>{let g=s?1:0,u=(k+1)%3,v=(k+2)%3,q=(a,b)=>{let p=[0,0,0];p[k]=g;p[u]=a;p[v]=b;return[p[0]*2-1,p[1],p[2]*2-1]};let A=q(0,0),B=q(1,0),C=q(1,1),D=q(0,1);return s?[A,B,C,A,C,D]:[A,C,B,A,D,C]}),1),
// sphères : icosaèdres subdivisés, à peine agrandis pour que leur contour moyen tombe sur le vrai cercle
SPM=[[0,1.08],[1,1.02],[2,1.005],[3,1.001]].map(([k,q])=>mesh(ico(k).flat(2).map(x=>x*q),0,1)),
// tubes à n côtés ; bouts arrondis par des anneaux de rayon e. Sommet : (x, 0 ou 1 = bout, z) ; la hauteur du bout est calculée par le programme
TBM=[[6,[.75,0],1.07],[12,[.9,.55,0],1.017],[24,[.95,.8,.5,0],1.004]].map(([n,E,q])=>{let V=[],I=[],R0,k,j,y,e,P=(e,y,k)=>{let g=k/n*TAU;V.push(cos(g)*e*q,y,sin(g)*e*q);return V.length/3-1},T=(o,a,b,c)=>o?I.push(a,c,b):I.push(a,b,c);
  for(y of[0,1]){let R=[1,...E].map(e=>{let z=e||P(0,y,0);return[...Array(n)].map((_,k)=>e?P(e,y,k):z)});
    for(j=1;j<R.length;j++)for(k=0;k<n;k++){let a=R[j-1][k],b=R[j-1][(k+1)%n],c=R[j][k],d=R[j][(k+1)%n];T(y,a,b,c);E[j-1]&&T(y,b,d,c)}
    if(y)for(k=0;k<n;k++){let a=R0[k],b=R0[(k+1)%n],c=R[0][k],d=R[0][(k+1)%n];I.push(a,c,b,b,c,d)}
    R0=R[0]}
  return mesh(V,1,2,0,0,I)}),
sh=(t,s)=>{let o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler3D;'+s);gl.compileShader(o);return o},
// La compilation se fait en arrière-plan : on ne demande le résultat (lecture de u) qu'au premier usage, sans quoi la page se fige
PSC=gl.getExtension('KHR_parallel_shader_compile'),
prog=(v,f)=>{let p=gl.createProgram(),U=0,a=sh(35633,v),b=sh(35632,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);
  return{p,get ok(){return U||!PSC||gl.getProgramParameter(p,37297)},get u(){if(U)return U;U={};if(!gl.getProgramParameter(p,35714)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(a),gl.getShaderInfoLog(b),gl.getProgramInfoLog(p));
    for(let i=gl.getProgramParameter(p,35718),n;i--;)n=gl.getActiveUniform(p,i).name.replace('[0]',''),U[n]=gl.getUniformLocation(p,n);return U}}};
// ---- bruit 3D périodique : gradient (rvb) et valeur (a), pour le grain des surfaces et les brumes
const NX3=(()=>{let n=32,g=lcgN(7),v=new Float32Array(n**3),o=new Uint8Array(n**3*4),I=(x,y,z)=>((z&31)*32+(y&31))*32+(x&31),i,x,y,z,k,f,q;
  for(k of[[8,1],[16,.5]]){let m=k[0],r=Float32Array.from({length:m**3},g),h=32/m,G=(a,b,c)=>r[((c%m)*m+b%m)*m+a%m];
    for(z=0;z<n;z++)for(y=0;y<n;y++)for(x=0;x<n;x++){let X=x/h|0,Y=y/h|0,Z=z/h|0,s=t=>t*t*(3-2*t),a=s(x/h-X),b=s(y/h-Y),c=s(z/h-Z),L=(p,q,t)=>p+(q-p)*t;
      v[I(x,y,z)]+=k[1]*L(L(L(G(X,Y,Z),G(X+1,Y,Z),a),L(G(X,Y+1,Z),G(X+1,Y+1,Z),a),b),L(L(G(X,Y,Z+1),G(X+1,Y,Z+1),a),L(G(X,Y+1,Z+1),G(X+1,Y+1,Z+1),a),b),c)}}
  for(z=0;z<n;z++)for(y=0;y<n;y++)for(x=0;x<n;x++)i=I(x,y,z)*4,q=e=>max(0,min(255,128+e*420)),
    o[i]=q(v[I(x+1,y,z)]-v[I(x-1,y,z)]),o[i+1]=q(v[I(x,y+1,z)]-v[I(x,y-1,z)]),o[i+2]=q(v[I(x,y,z+1)]-v[I(x,y,z-1)]),o[i+3]=max(0,min(255,(v[i/4]/1.5-.5)*420+128));
  let t=gl.createTexture();gl.activeTexture(33991);gl.bindTexture(32879,t);gl.texImage3D(32879,0,32856,n,n,n,0,6408,5121,o);gl.generateMipmap(32879);gl.texParameteri(32879,10241,9987);gl.activeTexture(33984);return t})();
function lcgN(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ---- lumière commune
// F : couleur du milieu ; J : lampe du vaisseau (position, portée) ; L0 : direction de la lumière principale
const GLS=`uniform vec3 F;uniform mat4 V;uniform sampler3D X;uniform float t;
const vec3 L0=vec3(.396,.792,.446);
vec3 sky1(vec3 d,float n){float u=d.y*.5+.5,k=max(dot(d,L0),0.);return F*(mix(.32,1.75,u*u*(3.-2.*u))+1.9*k*k*k*k)*(.72+.56*n)+F.brg*.25*k*k+F*.35;}
vec3 sky(vec3 d){return sky1(d,textureLod(X,d*.55+vec3(t*.004,t*.003,0.),0.).w);}
vec3 tone(vec3 c){c*=1.12;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);
c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c;c=sqrt(clamp(c,0.,1.));return mix(c,sqrt(c),.12);}`,
VCOM=`layout(location=0)in vec3 p;layout(location=1)in vec4 a;layout(location=2)in vec4 b;layout(location=3)in vec4 c;layout(location=4)in vec4 k;layout(location=5)in vec3 m;layout(location=6)in vec4 y;uniform mat4 V,M;uniform float T;uniform vec3 LR;flat out vec4 q;FL out vec3 yc,ye;
void col(){q=k;vec3 c=k.rgb*y.rgb;ye=max(c-1.,0.);c=pow(min(c,1.),vec3(1.85));yc=mix(vec3(dot(c,vec3(.25,.6,.15))),c,.88);}
bool lod(float r,float d){float x=r*LR.z/max(d,1e-9);if(LR.z>0.&&(x<LR.x||x>=LR.y)){gl_Position=vec4(2,2,2,1);return true;}return false;}`,      // LR : tailles à l'écran dessinées à ce niveau de détail (de x à y), z = échelle ; les autres instances sont écartées
// grain : calculé seulement s'il couvre assez de pixels pour se voir
// matériau : lumière d'ambiance teintée par le milieu, source principale enveloppante, lampe du vaisseau, reflet, liseré ; e = alpha
SHD=`uniform vec4 P,C,Q,H[6],S[4],J;uniform float D,G,A,B,N,px,Z,gs;flat in vec4 q;FL in vec3 yc,ye;layout(location=0)out vec4 o;
#ifdef NC
#define clip(w)
#else
void clip(vec3 w){if(G==0.)return;if(G==3.&&(length(w)<N||distance(w,Q.xyz)<Q.w))discard;if(G==1.){if(distance(w,P.xyz)<P.w)discard;for(int i=0;i<6;i++)if(distance(w,H[i].xyz)<H[i].w)discard;}if(G==2.&&distance(w,C.xyz)>C.w)discard;if(G>3.5){int i=G>5.5?2:0;if(mod(G,2.)<.5?distance(w,S[i].xyz)<S[i].w:distance(w,S[i+1].xyz)>S[i+1].w)discard;}}
#endif
float occ=1.,fi=1.;
float p32(float x){x*=x;x*=x;x*=x;x*=x;return x*x;}
void shade(vec3 w,vec3 n,vec3 l,float z,float two){float d=length(w);vec3 v=-w/d,W=normalize(n);float s=dot(W,v);if(s<0.){W=-W;s=-s;}
vec3 E=ye,y=yc;
#ifdef HQ
{float a=d*px,m=z/a;if(m>4.&&gs<1.6){vec4 r=textureLod(X,l/(z*3.)+q.gbr,max(0.,log2(10.67/m)))-.5;float t=q.a<1.?.1:.22;vec3 N=r.xyz*t;y*=1.+.55*r.w;
float g=log2(max(a*30.,.0003)),h=exp2(floor(g)),u=smoothstep(.7,3.,z/h);if(u>.02){u*=q.a<1.?.45:1.;vec4 e=mix(textureLod(X,l/(h*8.),0.),textureLod(X,l/(h*16.),0.),fract(g))-.5;N+=e.xyz*.55*u;y*=1.+.5*e.w*u;}W=normalize(W-N);s=max(dot(W,v),0.);}}
#endif
vec3 I=mix(F.bgr*.3+F*.6,F*2.2+vec3(.10,.12,.14),W.y*.5+.5)+vec3(.11,.125,.14)*(.35+.65*s);
float k=max((dot(W,L0)+.3)/1.3,0.),r=1.-s,x=p32(max(dot(W,normalize(v+L0)),0.));x*=sqrt(x);vec3 K=vec3(1.,.93,.82)*k*k*1.15;
vec3 j=J.xyz-w;float g=dot(j,j),i=1./(1.+g/(J.w*J.w));j/=sqrt(g);K+=vec3(.95,.93,.86)*max(dot(W,j)*.75+.25,0.)*i*.75;
vec3 c=y*(I+K)*occ+y*y*(.35*r*r)*(1.+k)+vec3(1.,.97,.9)*gs*(x*.34+p32(max(dot(W,normalize(v+j)),0.))*i*.16)+(F*3.+vec3(.05,.075,.09))*r*r*r*(.6+.5*max(dot(W,L0)*.5+.5,0.));
if(gs>1.5){vec3 R=reflect(-v,W);c+=(sky(R)*3.+vec3(.05,.07,.08)*smoothstep(-.2,.9,R.y)+vec3(.5,.48,.44)*smoothstep(.93,.97,dot(R,L0)))*(.16+.84*r*r*r);}c+=E*E*1.1+E*.7;c*=B<1.?B*B:B;
float e=q.a*A*fi;if(q.a<1.){e=pow(e,1.45);e=min(1.,e*(1.+2.6*r*r));if(two>0.)e=1.-(1.-e)*(1.-e*.55);}
g=exp(-d*D);
#ifdef LQ
c=mix(sky1(w/d,.5),c,g);
#else
c=mix(g<.7?sky(w/d):sky1(w/d,.5),c,g);
#endif
#ifdef LQ
c=tone(c);
#endif
o=vec4(c,e);}
`;
const VMESH=VCOM+`out vec3 n,w,l;out vec4 j;flat out float z;
void main(){vec4 h=vec4(p,1);vec3 N=T>1.5?m:T>0.?vec3(p.x,0,p.z):p,s;if(lod(length(vec3(a.x,b.x,c.x)),length((M*vec4(a.w,b.w,c.w,1)).xyz)))return;s=vec3(a.x*a.x+b.x*b.x+c.x*c.x,a.y*a.y+b.y*b.y+c.y*c.y,a.z*a.z+b.z*b.z+c.z*c.z);
N/=s;n=mat3(M)*vec3(dot(a.xyz,N),dot(b.xyz,N),dot(c.xyz,N));s=sqrt(s);l=p*s;z=min(s.x,s.z);
w=(M*vec4(dot(a,h),dot(b,h),dot(c,h),1)).xyz;gl_Position=V*vec4(w,1);col();j=y;if(T>1.5&&s.x<1.5&&j.a>0.)z=.004;}`,
FMESH=`in vec3 n,w,l;in vec4 j;flat in float z;void main(){clip(w);occ=j.a>0.?j.a:1.;shade(w,n,l,z,0.);}`,
// surface d'une sphère : y point de la sphère unité, W position, k vrai si on la voit de l'intérieur.
// Z > 1 : chromatine (fibres tassées, sillons sombres, bord effiloché) ; ic : caméra dans un organite translucide où le vaisseau n'est pas
SPB=`vec3 m=I*y,z=y*s;float R=min(s.x,min(s.y,s.z)),O=1.;

#if !defined(LQ)&&!defined(NC)
if(Z>1.&&R>6.*length(W)*px){float P=max(R,.07);vec3 S=z+q.rgb*7.+I[0]*.001;float A=length(W)*px/P;vec4 a=textureLod(X,S/(P*5.5),max(0.,log2(A*5.8))),b=textureLod(X,S/(P*2.1),max(0.,log2(A*15.)));float v=1.-abs(a.w*2.-1.)*1.7,u=1.-abs(b.w*2.-1.)*1.7,i=max(-dot(normalize(m),W/length(W)),0.);v=max(v,0.)*.65+max(u,0.)*.45;
if(R>.12&&i<.62*(1.-v))discard;m=normalize(m)-(a.xyz-.5)*sign(.5-a.w)*1.5-(b.xyz-.5)*sign(.5-b.w)*.9;O=.22+.95*v;}
#endif
if(k&&max(s.x,max(s.y,s.z))<1.3)fi=ic;occ=O;shade(W,m,z,R,k?0.:1.);`,
VSM=VCOM+`out vec3 h,w;flat out vec3 s;flat out mat3 I;
void main(){mat3 R=mat3(M)*transpose(mat3(a.xyz,b.xyz,c.xyz));vec3 O=(M*vec4(a.w,b.w,c.w,1)).xyz;s=vec3(length(R[0]),length(R[1]),length(R[2]));float S=max(s.x,max(s.y,s.z));if(lod(S,length(O)-S))return;
I=mat3(R[0]/(s.x*s.x),R[1]/(s.y*s.y),R[2]/(s.z*s.z));col();h=p;w=O+R*p;gl_Position=V*vec4(w,1);}`,
FSM=`in vec3 h,w;flat in vec3 s;flat in mat3 I;uniform float ic;
void main(){vec3 W=w,y=normalize(h);bool k=false;clip(W);${SPB}}`,
// sphère ou ellipsoïde très grand : carré exactement posé sur le cercle de contour vu de la caméra, puis intersection exacte
VSPH=VCOM+`out vec3 h,w;flat out vec3 g,s;flat out mat3 I;
void main(){mat3 R=mat3(M)*transpose(mat3(a.xyz,b.xyz,c.xyz));vec3 O=(M*vec4(a.w,b.w,c.w,1)).xyz;mat3 i=inverse(R);g=-i*O;I=transpose(i);s=vec3(length(R[0]),length(R[1]),length(R[2]));col();float S=max(s.x,max(s.y,s.z));if(lod(S,length(O)-S))return;
float L=length(g);if(L>1.0001){vec3 x=g/L,y=normalize(abs(x.y)<.9?cross(x,vec3(0,1,0)):cross(x,vec3(1,0,0)));h=x/L+sqrt(1.-1./(L*L))*(y*p.x+cross(x,y)*p.y);w=O+R*h;}
else{if(k.a>=1.){gl_Position=vec4(2,2,2,1);return;}vec3 X=vec3(V[0][0],V[1][0],V[2][0]),Y=vec3(V[0][1],V[1][1],V[2][1]);w=(vec3(V[0][3],V[1][3],V[2][3])+X/dot(X,X)*p.x+Y/dot(Y,Y)*p.y)*max(s.x,max(s.y,s.z));h=g+i*w;}
vec4 e=V*vec4(w,1);gl_Position=vec4(e.xy,0,e.w);}`,
FSPH=`in vec3 h,w;flat in vec3 g,s;flat in mat3 I;uniform float U,ic;
void main(){vec3 e=h-g;float l=length(e);e/=l;float b=dot(h,e),j=b*b-dot(h,h)+1.;if(j<0.)discard;j=sqrt(j);float r=l-b-j,f=l-b+j;bool k=r<=0.||U>0.;if(k){if(q.a>=1.&&U==0.)discard;r=f;}if(r<=0.)discard;
vec3 y=g+e*r,W=w*(r/l);clip(W);vec4 c=V*vec4(W,1);if(c.z<-c.w)discard;gl_FragDepth=c.z/c.w*.5+.5;${SPB}}`,
// surface d'un tube : e point du tube unité, n sa normale. Microtubule : 13 protofilaments, sous-unités de 4 nm, hélice à 3 départs
CYB=`float R=length(I[0]);R=1./R;float A=length(W)*px/R;
#ifndef LQ
if(Z>1.&&A<.2){vec3 S=e*R;vec4 a=textureLod(X,S/(R*7.)+q.gbr,max(0.,log2(A*4.6))),b=textureLod(X,S/(R*3.)+q.gbr,max(0.,log2(A*10.7)));float v=max(1.-abs(a.w*2.-1.)*1.7,0.),u=max(1.-abs(b.w*2.-1.)*1.7,0.);n=normalize(n)-(a.xyz-.5)*sign(.5-a.w)*1.1-(b.xyz-.5)*sign(.5-b.w)*.8;occ=.34+.5*v+.4*u;}
else if(Z>0.&&R<.014&&n.y==0.){float f=smoothstep(.0035,.0008,length(W)*px);if(f>0.){float u=atan(e.z,e.x),m=u*13./6.2832,i=floor(m),x=fract(m)-.5,o=fract(e.y*R/.004+i*3./13.)-.5;
vec3 y1=vec3(-e.z,0,e.x);n=normalize(n+f*(y1*x*1.5+vec3(0,o*1.1,0)));}}
#endif
shade(W,I*n,e*R,R,k||q.a>=1.?0.:1.);`,
VCM=VCOM+`out vec3 h,w;out float x;flat out vec2 s;flat out mat3 I;
void main(){mat3 R=mat3(M)*transpose(mat3(a.xyz,b.xyz,c.xyz));vec3 O=(M*vec4(a.w,b.w,c.w,1)).xyz;float r=length(R[0]);if(lod(r,length(O+R[1]*clamp(-dot(O,R[1])/dot(R[1],R[1]),0.,1.))))return;float H=length(R[1])/r,K=H>1.6&&k.a>=1.?1.:0.;R[1]/=H;
I=R/(r*r);s=vec2(H,K*r);col();float g=dot(p.xz,p.xz);x=g<.97?1.:0.;g=K*sqrt(max(1.-g,0.));h=vec3(p.x,p.y>.5?H+g:-g,p.z);w=O+R*h;gl_Position=V*vec4(w,1);}`,
FCM=`in vec3 h,w;in float x;flat in vec2 s;flat in mat3 I;
void main(){
#ifndef NC
if(s.y==0.&&x>.001)discard;
#endif
clip(w);vec3 e=h,W=w,n;bool k=!gl_FrontFacing;if(e.y>=0.&&e.y<=s.x)e.xz=normalize(e.xz);n=e;n.y=e.y<0.?e.y:max(e.y-s.x,0.);${CYB}}`,
// très gros tube : capsule (bouts arrondis, qui se raccordent d'un segment au suivant) ; les tubes courts ou translucides gardent des bouts ouverts
VCYL=VCOM+`out vec3 h,w;flat out vec3 g;flat out vec2 s;flat out mat3 I;
void main(){mat3 R=mat3(M)*transpose(mat3(a.xyz,b.xyz,c.xyz));vec3 O=(M*vec4(a.w,b.w,c.w,1)).xyz;float r=length(R[0]);if(lod(r,length(O+R[1]*clamp(-dot(O,R[1])/dot(R[1],R[1]),0.,1.))))return;float H=length(R[1])/r,K=H>1.6&&k.a>=1.?1.:0.;R[1]/=H;I=inverse(R);g=-I*O;I=transpose(I);s=vec2(H,K*r);col();
h=vec3(p.x,p.y>.5?H+K:-K,p.z);w=O+R*h;gl_Position=V*vec4(w,1);}`,
FCYL=`in vec3 h,w;flat in vec3 g;flat in vec2 s;flat in mat3 I;
void main(){vec3 d=h-g;float l=length(d);d/=l;float a=max(dot(d.xz,d.xz),1e-9),b=dot(h.xz,d.xz),c=dot(h.xz,h.xz)-1.,j=b*b-a*c,r=-1.,y;vec3 n;bool k=false;
if(j>=0.){j=sqrt(j);r=(-b-j)/a+l;y=h.y+d.y*(r-l);
if(s.y>0.){if(y<0.||y>s.x||r<0.){vec3 o=h;o.y-=y<0.?0.:s.x;if(r<0.&&y>=0.&&y<=s.x)discard;b=dot(o,d);j=b*b-dot(o,o)+1.;if(j<0.)discard;r=l-b-sqrt(j);}if(r<0.)discard;}
else if(y<0.||y>s.x||r<0.){r=(-b+j)/a+l;y=h.y+d.y*(r-l);k=true;if(y<0.||y>s.x||r<0.)discard;}}else discard;
vec3 e=h+d*(r-l),W=w*(r/l);n=e;n.y=e.y<0.?e.y:max(e.y-s.x,0.);clip(W);vec4 v=V*vec4(W,1);if(v.z<-v.w)discard;gl_FragDepth=v.z/v.w*.5+.5;${CYB}}`;
gl.vertexAttrib4f(6,1,1,1,0);
// programmes d'un niveau : 0 maillage, 1 et 2 formes tracées, 3 sphère, 4 tube ; 5, 6, 7 : maillage, sphère et tube des couches pleines, sans aucun « discard », ce qui laisse la carte graphique écarter d'elle-même tout ce qui est caché
const PGS={},pgs=g=>PGS[g]||(PGS[g]=[[VMESH,FMESH],[VSPH,FSPH],[VCYL,FCYL],[VSM,FSM],[VCM,FCM],[VMESH,FMESH],[VSM,FSM],[VCM,FCM]].map(([v,f],i)=>{let D='\n#define FL '+(i&&i!=5?'flat':'')+(i>4?'\n#define NC':'')+(g>1?'\n#define HQ\n':g?'\n':'\n#define LQ\n');return prog(D+v,D+GLS+SHD+f)}));

// ---- passes plein écran
const VFS=`layout(location=0)in vec3 p;out vec2 u;void main(){u=p.xy*.5+.5;gl_Position=vec4(p.xy,0,1);}`,qva=gl.createVertexArray();
gl.bindVertexArray(qva);gl.bindBuffer(34962,MQ.b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,5126,false,0,0);gl.bindBuffer(34963,MQ.ib);
const FP={},fsp=(k,s)=>FP[k]||s&&(FP[k]=prog(k=='sky'?VFS.replace('0,1);','1,1);'):VFS,'in vec2 u;out vec4 o;'+s)),
fsq=(P,T,f)=>{gl.useProgram(P.p);let i=0,k;for(k in T)gl.activeTexture(33984+i),gl.bindTexture(3553,T[k]),gl.uniform1i(P.u[k],i++);for(k in f){let v=f[k];v.length?v.length>4?gl.uniformMatrix4fv(P.u[k],false,v):gl['uniform'+v.length+'fv'](P.u[k],v):gl.uniform1f(P.u[k],v)}P.u.X&&gl.uniform1i(P.u.X,7);gl.bindVertexArray(qva);gl.drawElements(4,6,5123,0)},
// fond : le milieu lui-même, avec ses nuances ; à la profondeur maximale, donc calculé seulement là où rien ne le cache
FSKY='precision highp sampler3D;'+GLS+`uniform float lq;void main(){vec2 c=u*2.-1.;vec3 x=vec3(V[0][0],V[1][0],V[2][0]),y=vec3(V[0][1],V[1][1],V[2][1]);o=vec4(sky(normalize(vec3(V[0][3],V[1][3],V[2][3])+x/dot(x,x)*c.x+y/dot(y,y)*c.y)),1);if(lq>0.)o.rgb=tone(o.rgb);}`,
// occlusion ambiante (demi-résolution) : ab = projection, f = focales
FAO=`uniform sampler2D d;uniform vec2 ab,f,r;float Z(vec2 u){return ab.y/(textureLod(d,u,0.).r*2.-1.+ab.x);}vec3 P(vec2 u){float z=Z(u);return vec3((u*2.-1.)/f*z,z);}
void main(){vec3 p=P(u),x=P(u+vec2(r.x,0))-p,X=p-P(u-vec2(r.x,0)),y=P(u+vec2(0,r.y))-p,Y=p-P(u-vec2(0,r.y));if(abs(X.z)<abs(x.z))x=X;if(abs(Y.z)<abs(y.z))y=Y;vec3 n=normalize(cross(y,x));
float a=0.,R=p.z*.16,g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
for(int i=0;i<12;i++){float k=(float(i)+.6)/12.,h=g+float(i)*2.4;vec3 v=P(u+vec2(cos(h),sin(h))*f*(k*k*.9+.03)*.08)-p;float l=dot(v,v),w=max(1.-l/(R*R),0.);a+=w*max(dot(v,n)-.012*p.z,0.)/(sqrt(l)+.004*p.z);}
o=vec4(max(1.-a/12.*2.1,0.),p.z,0,1);}`,
// (un pixel de bord sans voisin à sa profondeur prend une ombre moyenne, sinon il brillerait)
// flou (demi-résolution) qui respecte les contours, puis application, avec un léger trait d'ombre derrière les silhouettes
FBL=`uniform sampler2D a;uniform vec2 r;void main(){vec2 c=textureLod(a,u,0.).rg;float A=0.,w=1e-4;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 t=textureLod(a,u+vec2(i,j)*r,0.).rg;float k=max(1.-abs(t.y-c.y)/(.05*c.y),0.);A+=t.x*k;w+=k;}o=vec4(A/w,c.y,0,1);}`,
FAP=`uniform sampler2D a,d;uniform vec2 ab,r,s;uniform float D;float Z(vec2 u){return ab.y/(textureLod(d,u,0.).r*2.-1.+ab.x);}
void main(){float z=Z(u),f=exp(-z*D);if(f<.02){o=vec4(1);return;}float A=.012,w=.02,m;for(int i=0;i<4;i++){vec2 t=textureLod(a,u+(vec2(i&1,i>>1)-.5)*r,0.).rg;float k=max(1.-abs(t.y-z)/(.04*z),0.);A+=t.x*k;w+=k;}
A/=w;m=min(min(Z(u+vec2(s.x,0)),Z(u-vec2(s.x,0))),min(Z(u+vec2(0,s.y)),Z(u-vec2(0,s.y))));A*=1.-.4*smoothstep(.04,.3,(z-m)/z);o=vec4(vec3(mix(1.,A,f)),1);}`,
FDN=`uniform sampler2D c;uniform vec2 r;uniform float h;void main(){vec3 s=vec3(0);for(int i=0;i<4;i++){vec2 e=vec2(i&1,i>>1)*2.-1.;s+=min(textureLod(c,u+e*r,0.).rgb,vec3(24));}s*=.25;if(h>0.){float l=max(s.r,max(s.g,s.b));s*=max(l-.9,0.)/(l+.3);}o=vec4(s,1);}`,
FUP=`uniform sampler2D c;uniform vec2 r;void main(){vec3 s=textureLod(c,u,0.).rgb*4.;for(int i=0;i<4;i++){vec2 e=vec2(i&1,i>>1)*2.-1.;s+=textureLod(c,u+e*r,0.).rgb*2.+textureLod(c,u+vec2(e.x,0)*r*(i<2?1.:0.)+vec2(0,e.y)*r*(i<2?0.:1.),0.).rgb;}o=vec4(s/16.,1);}`,
// image finale : profondeur de champ, halo, courbe de tons, vignettage, grain
FTN=`precision highp sampler3D;`+GLS+`uniform sampler2D c,b,d,k;uniform vec2 ab,sz;uniform float D,zs,dof,bo;void main(){vec2 e=u-.5;vec3 x=textureLod(c,u,0.).rgb;
if(dof>0.){float z=ab.y/(textureLod(d,u,0.).r*2.-1.+ab.x),q=max(smoothstep(.6,3.6,z*D)*.85,smoothstep(1.9*zs,.5*zs,z))*dof;x=mix(x,textureLod(k,u,0.).rgb,q);}
x+=textureLod(b,u,0.).rgb*.42;x*=1.-dot(e,e)*(.75+.6*bo);x=tone(x);x+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(t)*61.,vec2(.06711056,.00583715))))-.5)/170.;o=vec4(x,dot(x,vec3(.3,.59,.11)));}`,
FXA=`uniform sampler2D c;uniform vec2 r;void main(){vec4 m=textureLod(c,u,0.);float a=textureLod(c,u+vec2(-r.x,-r.y),0.).a,b=textureLod(c,u+vec2(r.x,-r.y),0.).a,d=textureLod(c,u+vec2(-r.x,r.y),0.).a,e=textureLod(c,u+r,0.).a,l=min(m.a,min(min(a,b),min(d,e))),h=max(m.a,max(max(a,b),max(d,e)));if(h-l<max(.03,h*.1)){o=vec4(m.rgb,1);return;}
vec2 v=vec2((d+e)-(a+b),(a+d)-(b+e));v=clamp(v/(min(abs(v.x),abs(v.y))+max((a+b+d+e)*.03,.008)),-8.,8.)*r;vec4 A=.5*(textureLod(c,u-v/6.,0.)+textureLod(c,u+v/6.,0.)),B=A*.5+.25*(textureLod(c,u-v*.5,0.)+textureLod(c,u+v*.5,0.));o=vec4((B.a<l||B.a>h?A:B).rgb,1);}`,
// particules en suspension : repère de vitesse et de profondeur, sans signification biologique
VPT=`layout(location=0)in vec3 p;uniform mat4 V;uniform vec3 O;uniform float sz,H,al,t;out float a;void main(){vec3 w=(fract(p+O+vec3(sin(t*.13+p.y*40.),cos(t*.11+p.z*40.),sin(t*.09+p.x*40.))*.006)-.5)*sz;gl_Position=V*vec4(w,1);float d=length(w)/sz;a=al*smoothstep(.5,.3,d)*smoothstep(.02,.07,d)*(.4+.6*fract(p.x*97.));gl_PointSize=clamp(H*.0028*(.4+fract(p.z*53.))/d*.35,1.3,H*.012);}`,
FPT=`in float a;uniform vec3 c;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(c,a*smoothstep(1.,.2,r));}`,
PTN=500,ptv=gl.createVertexArray();
{let g=lcgN(5);gl.bindVertexArray(ptv);buf(Array.from({length:PTN*3},g));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,5126,false,0,0);gl.bindVertexArray(null)}
// ---- tampons
// formats : profondeur, image finale 8 bits, occlusion (2 canaux), lumière 16 bits par canal (niveau 2) ou compacte, deux fois moins lourde (niveau 1)
const TFM={d:[33190,6402,5125],l:[32856,6408,5121],a:[33327,33319,5131],h:[34842,6408,5131],p:gl.getExtension('EXT_color_buffer_float')?[35898,6407,35899]:[34842,6408,5131]};
let RT={W:0};
function tex(w,h,f){let t=gl.createTexture(),i=TFM[f];gl.activeTexture(33984);gl.bindTexture(3553,t);gl.texImage2D(3553,0,i[0],w,h,0,i[1],i[2],null);
  let n=f=='d'?9728:9729;gl.texParameteri(3553,10241,n);gl.texParameteri(3553,10240,n);gl.texParameteri(3553,10242,33071);gl.texParameteri(3553,10243,33071);return t}
const fbo=(c,d)=>{let f=gl.createFramebuffer();gl.bindFramebuffer(36160,f);gl.framebufferTexture2D(36160,36064,3553,c,0);d&&gl.framebufferTexture2D(36160,36096,3553,d,0);return f};
function targets(W,H,g=GQ){if(RT.W==W&&RT.H==H&&RT.g==g)return RT;if(RT.W){RT.T.forEach(t=>gl.deleteTexture(t));RT.B.forEach(f=>gl.deleteFramebuffer(f));RT.R.forEach(b=>gl.deleteRenderbuffer(b))}
  let T=[],B=[],R=[],X=(w,h,f)=>{let t=tex(w,h,f);T.push(t);return t},Y=(c,d)=>{let f=fbo(c,d);B.push(f);return f},l=X(W,H,'l');
  if(!g){let f=gl.createFramebuffer(),n=min(4,gl.getParameter(36183)),b=(a,i)=>{let r=gl.createRenderbuffer();R.push(r);gl.bindRenderbuffer(36161,r);gl.renderbufferStorageMultisample(36161,n,i,W,H);gl.framebufferRenderbuffer(36160,a,36161,r)};B.push(f);gl.bindFramebuffer(36160,f);b(36064,32856);b(36096,33190);return RT={W,H,g,T,B,R,l,f,fl:Y(l)}}       // niveau 0 : anticrénelage matériel, puis copie
  let k=g>1?'h':'p',c=X(W,H,k),d=X(W,H,'d'),h=[max(1,W>>1),max(1,H>>1)],a=g>1&&X(h[0],h[1],'a'),a2=a&&X(h[0],h[1],'a'),m=[],w=W,v=H;
  for(let i=0;i<5;i++){w=max(1,w>>1);v=max(1,v>>1);let t=X(w,v,k);m.push({t,f:Y(t),w,h:v})}
  let q=g>1&&X(m[1].w,m[1].h,k);
  return RT={W,H,g,T,B,R,c,d,l,a,a2,m,q,qf:q&&Y(q),h,f:Y(c,d),fc:Y(c),fl:Y(l),fa:a&&Y(a),fb:a2&&Y(a2)}}
const gqOk=()=>GQ&&!HDR?GQ=0:GQ,
// niveaux de détail d'un maillage : [maillage, programme, taille maximale à l'écran en pixels, minimale]. Sphères et tubes : rayon ; protéines : longueur
LVS=[[SPM[0],3,4,.25],[SPM[1],3,14],[SPM[2],3,55],[SPM[3],3,190],[MQ,1,1e9]],LVT=[[TBM[0],4,6],[TBM[1],4,30],[TBM[2],4,110],[MB,2,1e9]],
lvs=m=>m.s==1?LVS:m.s?LVT:m.lv||(m.lv=[[m.lod[2],0,13,.8],[m.lod[1],0,34],[m.lod[0],0,90],[m,0,260],[0,0,1e9]]);
