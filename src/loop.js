// ================= rendu =================
const MM=new Float32Array(16),VV=new Float32Array(16),TGT=[CF.fg,[.02,.08,.12],[.07,.04,.14]],
OTG={mit:[.24,.08,.06],rer:[.06,.14,.26],gol:[.21,.07,.21],lys:[.17,.19,.13],dya:[.2,.16,.09],icd:[.07,.18,.2],myf:[.15,.06,.12],nol:[.08,.05,.15]},HB=new Float32Array(24);
const ev=L=>min(L.vis,L.vz*z)*(GQ<2&&L.m.lod?.65:1);
// une couche de vue guidée (sx) se voit d'où que l'on vienne : on peut ouvrir une vue depuis le sang, avant d'être entré dans la cellule (ct < 1,5)
function vis(h){if(!h.n||h.A<=0||SX&&SX.solo&&!h.L.sx||h.L.zn&&z<h.L.zn||h.L.zx&&z>=h.L.zx)return 0;let m=h.m,d=sb(m?[m[12],m[13],m[14]]:h.c,E),l=ln(d),s=l-h.r,L=h.L;h.d=d;h.k=l+h.r;
  let g=L.rg,q=ds(p,Nc);if(L.io&&(L.io>0)!=(ORG&&ORG.i=='nol')||L.tx&&TXH||!L.ex&&!h.ex&&!reg&&ct<1.5&&!NX&&!(SX&&L.sx)||g==1&&reg>1&&q<Rn-.35||g==2&&reg<2&&q>Rn+.3||g==3&&(reg>1||q<Rn+.25))return 0;if(m)return 1;if(L.G==3&&q>Rn+.4&&dt(d,sb(Nc,E))>q*q+.4*q)return 0;       // vue de l'extérieur, la moitié arrière de la chromatine est cachée par celle de devant
  if(s>ev(L)||s>FAR||s>4.5*FR()||L.nl&&s<.85*ev(L.nl))return 0;
  return!(l>h.r&&acos(cl(dt(d,vf)/l,-1,1))-asin(h.r/l)>HF)}
// programme courant et réglages communs de l'image, envoyés une fois par programme
let PC=0,PL=[],UF=0,TRI=0;      // TRI : triangles de l'image, pour les mesures
function use(i){if(PC===PL[i])return PC.u;PC=PL[i];gl.useProgram(PC.p);let U=PC.u;
  if(PC.fr!=UF){PC.fr=UF;gl.uniform1i(U.X,7);gl.uniformMatrix4fv(U.V,false,VV);gl.uniform3fv(U.F,FL);gl.uniform1f(U.D,1/FR());gl.uniform1f(U.t,last/1e3%9e3);gl.uniform1f(U.px,2/(fy*cv.height));gl.uniform1f(U.N,FU.N);
    for(let k of'PCQJ')gl.uniform4fv(U[k],FU[k]);gl.uniform4fv(U.H,HB);gl.uniform4fv(U.S,SB)}
  return U}
// envoi d'un réglage seulement s'il change
const u1=(P,n,v)=>{let c=P.c||(P.c={});if(c[n]!==v&&P.u[n]!==undefined)c[n]=v,gl.uniform1f(P.u[n],v)};
let PF=1;      // pixels par unité d'angle ; réduit aux niveaux légers, qui passent plus tôt aux versions simples
// dessine un bloc : une fois par niveau de détail présent, la carte graphique ne gardant à chaque fois que les instances de la bonne taille
function dr(h,i,a,cf){let L=h.L,m=h.m,d=h.d,M=L.m,s=M.s,fc=RX&&ORG&&L.sh,lv=s||M.lod?lvs(M):0,x0=0,x1=1e9,k,e,lo=0;if(m)MM.set(m);else MM.fill(0),MM[0]=MM[5]=MM[10]=MM[15]=1;MM[12]=d[0];MM[13]=d[1];MM[14]=d[2];
  if(!lv||fc)return drl(h,fc&&s?s:0,0,M,fc,cf,0,0);
  let K=PF*(s?1:M.ex);
  if(h.f&&!m){x0=1e9;x1=0;for(k=0;k<h.n;k++){let o=k*16,f=h.f,r=isz(f,o,s),x=d[0]+f[o+3],y=d[1]+f[o+7],w=d[2]+f[o+11],q;if(s>1){let X=f[o+1],Y=f[o+5],Z=f[o+9],t=X*X+Y*Y+Z*Z;t=t?cl(-(x*X+y*Y+w*Z)/t,0,1):0;x+=X*t;y+=Y*t;w+=Z*t}q=sqrt(x*x+y*y+w*w);if(s==1)q-=r;q=q>0?r*K/q:1e9;q<x0&&(x0=q);q>x1&&(x1=q)}x0*=.99;x1*=1.01}
  else if(!m){let l=ln(d);x1=l>h.r?h.r1*K/(l-h.r):1e9;x0=h.r0*K/(l+h.r);
    for(k=0;x1>=lv[k][2]&&k<lv.length-1;)k++;for(lo=0;x0>=lv[lo][2]&&lo<k;)lo++;      // du niveau lo au niveau k
    if(lo==k||!h.sf)return x1>(lv[0][3]||0)&&drl(h,lv[k][1],k+1,lv[k][0]||(lv[k][0]=M.hi()),0,cf,0,0);
    // plusieurs niveaux : les instances sont rangées par niveau dans le tampon du bloc ; le rangement ne sert à nouveau que si la caméra a assez bougé
    if(!h.be||ds(h.be,E)>.07*max(l-h.r,.6*z)||h.bk!=K)lbin(h,lv,s,K);
    for(k=0,lo=0;k<lv.length;k++){let n=h.lb[k];n&&drl(h,lv[k][1],k+1,lv[k][0]||(lv[k][0]=M.hi()),0,cf,0,0,0,lo,n);lo+=n}return}
  for(k=0;k<lv.length;k++){e=lv[k];if(x0<e[2]&&x1>=lo)drl(h,e[1],k+1,e[0]||(e[0]=M.hi()),0,cf,k?lo:e[3]||0,k>lv.length-2?1e30:e[2],K);lo=e[2]}}
let lbF=new Float32Array(1024),lbK=new Uint8Array(64);
function lbin(h,lv,s,K){let f=h.sf,n=h.n,d=h.d,i,j,k,c=Array(lv.length).fill(0),o=[],t=0;if(lbF.length<n*16)lbF=new Float32Array(n*32),lbK=new Uint8Array(n*2);
  for(i=0;i<n;i++){o=i*16;let r=isz(f,o,s),x=d[0]+f[o+3],y=d[1]+f[o+7],w=d[2]+f[o+11],q;if(s>1){let X=f[o+1],Y=f[o+5],Z=f[o+9],t=X*X+Y*Y+Z*Z;t=t?cl(-(x*X+y*Y+w*Z)/t,0,1):0;x+=X*t;y+=Y*t;w+=Z*t}
    q=sqrt(x*x+y*y+w*w);if(s==1)q-=r;q=q>0?r*K/q:1e9;for(k=0;k<lv.length-1&&q>=lv[k][2];)k++;lbK[i]=k;c[k]++}
  o=c.map(x=>(t+=x)-x);for(i=0;i<n;i++){j=o[lbK[i]]++*16;for(k=0;k<16;k++)lbF[j+k]=f[i*16+k]}
  f.set(lbF.subarray(0,n*16));gl.bindBuffer(34962,h.b);gl.bufferSubData(34962,0,f);h.lb=c;h.be=E.slice();h.bk=K}
// i : programme (0 maillage, 1 et 2 formes tracées, 3 sphère, 4 tube) ; v : rang du maillage dans le bloc
// o, n : première instance et nombre d'instances dessinées
function drl(h,i,v,M,fc,cf,lo,hi,K=0,o=0,n=h.n){let L=h.L,nc=!L.G&&!(L.pf>1)&&(!i||i==3||i==4&&!h.op&&!h.f&&!L.al),U=use(nc?i?i+3:5:i),P=PC;gl.uniformMatrix4fv(U.M,false,MM);gl.uniform3f(U.LR,lo,hi,K);u1(P,'G',L.G);u1(P,'A',h.A);u1(P,'gs',L.gs==null?1:L.gs);u1(P,'B',SX&&!L.sx?.22:RX&&!L.rx?.7:NX&&L.nxd?NX.dm:L.dim&&TG.on?.3:1);
  if(i&&i!=2&&i<4)u1(P,'ic',ORG||ct>=0||SX||RX||NX||PM||h.m?1:.25);
  if(i)u1(P,'Z',L.pf&&(i&1?L.pf>1?2:0:L.pf)||0);else u1(P,'T',M.t);
  let c=i==1?0:i==2?1028:i==3?1029:i==4?L.al?1029:h.op||h.f?0:1029:!fc&&(M.t&&!M.lod&&!L.m.lod&&!L.cu||L.al&&!cf||ORG&&!L.m.lod)?0:fc||cf==1?1028:1029;       // faces écartées : aucune, avant (1028) ou arrière (1029)
  if(i==1)u1(P,'U',fc?1:0);if(c!=CFC){c?(gl.enable(2884),gl.cullFace(c)):gl.disable(2884);CFC=c}
  TRI+=n*M.n/3;DRW++;vao(h,v,M);
  if(((h.vo||(h.vo=[]))[v]||0)!=o){h.vo[v]=o;gl.bindBuffer(34962,h.b);for(let j=1;j<5;j++)gl.vertexAttribPointer(j,4,5126,false,64,o*64+j*16-16)}
  gl.drawElementsInstanced(4,M.n,M.it,0,n)}
let CFC=-1,DRW=0;
const FL=[0,0,0],FU={P:0,C:0,Q:[0,0,0,0],J:0,N:0};
let TXH=0;
function draw(){TXH=reg&&(reg>1||shF(p)[1]<-2.5);let W=cv.clientWidth*(Q*QM())|0,H=cv.clientHeight*(Q*QM())|0,n=z*.25,fa=FAR=z*6e3,A=(fa+n)/(n-fa),B=2*fa*n/(n-fa),tl=[],L,h,a,c=vesC();
  if(cv.width!=W||cv.height!=H)cv.width=W,cv.height=H;a=W/H;fy=1.75*min(1,a)**.6;fx=fy/a;HF=Math.atan(hypot(1/fx,1/fy))+.05;
  VV.set([fx*vr[0],fy*vu[0],-A*vf[0],vf[0],fx*vr[1],fy*vu[1],-A*vf[1],vf[1],fx*vr[2],fy*vu[2],-A*vf[2],vf[2],0,0,B,0]);
  // --- réglages de l'image
  UF++;PC=0;TRI=DRW=0;CFC=-1;PF=fy*H/2*[.55,.8,1][GQ];FL[0]=FG[0]**2.2;FL[1]=FG[1]**2.2;FL[2]=FG[2]**2.2;if(SX&&SX.Q.bg)FL[0]+=.005,FL[1]+=.009,FL[2]+=.018;      // fond des vues guidées : un bleu nuit plutôt que du noir
  
  if(reg>1&&AT)FU.P=FU.C=[AT[0]-E[0],AT[1]-E[1],AT[2]-E[2],AT[3]];       // ADN atomique : sphère de fondu autour du vaisseau
  else FU.P=[c[0]-E[0],c[1]-E[1],c[2]-E[2],ct>=0||!reg?rv:0],FU.C=[Ce[0]-E[0],Ce[1]-E[1],Ce[2]-E[2],Re];
  HO.forEach((h,i)=>{HB[i*4]=h[0]-E[0];HB[i*4+1]=h[1]-E[1];HB[i*4+2]=h[2]-E[2];HB[i*4+3]=h[3]});       // ouvertures du soma vers les prolongements
  SY.forEach((s,i)=>{SB.set(sb(s.Cp,E),i*8);SB[i*8+3]=s.Rp+.02;SB.set(sb(s.Cs,E),i*8+4);SB[i*8+7]=.3});
  FU.N=PM?max(.8,3.4*z+.5):2.2*z+.02;FU.Q=TG.U&&!TG.auto?[TG.C[0]-E[0],TG.C[1]-E[1],TG.C[2]-E[2],TG.Rl+.1]:[0,0,0,0];       // les fibres schématiques s'effacent près de la caméra et dans la poche du locus
  {let g=ma(p,f,2*z);FU.J=[g[0]-E[0],g[1]-E[1],g[2]-E[2],(NX||SX||RX||PM?26:15)*z]}      // lampe du vaisseau
  let hq=gqOk(),rt=targets(W,H),ab=[A,B],D=1/FR(),i,o;PL=pgs(hq);
  gl.bindFramebuffer(36160,rt.f);gl.viewport(0,0,W,H);gl.disable(3042);gl.disable(2884);gl.depthMask(true);gl.enable(2929);gl.clearColor(0,0,0,1);gl.clear(16640);
  let op=[];
  // --- opaque, puis occlusion ambiante, puis translucide (du plus lointain au plus proche)
  {let v=ev,ex=E[0],ey=E[1],ez=E[2],lim=min(FAR,4.5*FR()),so=SX&&SX.solo;for(L of LY){if(so&&!L.sx||L.zn&&z<L.zn||L.zx&&z>=L.zx||L.rg==1&&reg>1||L.rg==2&&reg<2)if(!(L.rg&&!(so&&!L.sx||L.zn&&z<L.zn||L.zx&&z>=L.zx)&&abs(ds(p,Nc)-Rn)<.5))continue;let R0=min(v(L),lim);for(h of L.ch){if(!h.n)continue;if(!h.m){let c=h.c,x=c[0]-ex,y=c[1]-ey,w=c[2]-ez,m=R0+h.r;if(x*x+y*y+w*w>m*m)continue}vis(h)&&(L.al?L.two?(tl.push([h,h.k,1]),h.k>2*h.r&&tl.push([h,h.k-2*h.r,2]))  :tl.push([h,h.k,0]):op.push([h,(h.r>1e3?0:max(0,ceil(log2(max(1e-6,(h.k-2*h.r)/z))/2)))*8+(L.m.s?L.m.s:0),h.k-2*h.r]))}}}
  // du plus proche au plus lointain, par coquilles : ce qui est caché est écarté sans être calculé ; dans une coquille, par programme
  op.sort((a,b)=>a[1]-b[1]||a[2]-b[2]);for(let e of op)dr(e[0]);
  gl.disable(2884);gl.depthMask(false);gl.depthFunc(515);fsq(fsp('sky',FSKY),{},{V:VV,F:FL,t:last/1e3%9e3,lq:hq?0:1});gl.depthFunc(513);      // tri rapide par distance avant le test complet
  gl.disable(2884);
  if(hq>1){gl.disable(2929);gl.bindFramebuffer(36160,rt.fa);gl.viewport(0,0,rt.h[0],rt.h[1]);fsq(fsp('ao',FAO),{d:rt.d},{ab,f:[fx,fy],r:[1/W,1/H]});gl.bindFramebuffer(36160,rt.fb);fsq(fsp('bl',FBL),{a:rt.a},{r:[1/rt.h[0],1/rt.h[1]]});
    gl.bindFramebuffer(36160,rt.fc);gl.viewport(0,0,W,H);gl.enable(3042);gl.blendFunc(0,768);fsq(fsp('ap',FAP),{a:rt.a2,d:rt.d},{ab,r:[1/rt.h[0],1/rt.h[1]],s:[1/W,1/H],D});gl.bindFramebuffer(36160,rt.f);gl.enable(2929)}
  gl.enable(3042);gl.blendFuncSeparate(770,771,0,1);gl.depthMask(false);PC=0;CFC=-1;tl.sort((a,b)=>b[1]-a[1]).forEach(e=>dr(e[0],0,0,e[2]));gl.disable(2884);
  if(hq&&!RX&&!(SX&&SX.Q.bg)){let k=floor(log2(z)),q=log2(z)-k,P=fsp('pt',0)||(FP.pt=prog(VPT,FPT)),U=P.u;gl.useProgram(P.p);gl.bindVertexArray(ptv);gl.uniformMatrix4fv(U.V,false,VV);gl.uniform1f(U.t,last/1e3%9e3);gl.uniform1f(U.H,H);gl.uniform3f(U.c,FL[0]*5+.1,FL[1]*5+.12,FL[2]*5+.12);
    for(i=0;i<2;i++){let s=70*2**(k+i);gl.uniform1f(U.sz,s);gl.uniform3f(U.O,...E.map(x=>{x=-x/s;return x-floor(x)}));gl.uniform1f(U.al,.5*(i?q:1-q));gl.drawArrays(0,0,PTN)}}
  gl.depthMask(true);gl.disable(3042);
  if(!hq){gl.bindFramebuffer(36008,rt.f);gl.bindFramebuffer(36009,rt.fl);gl.blitFramebuffer(0,0,W,H,0,0,W,H,16384,9728);gl.bindFramebuffer(36008,rt.fl);gl.bindFramebuffer(36009,null);gl.blitFramebuffer(0,0,W,H,0,0,W,H,16384,9728);gl.bindFramebuffer(36160,null);return}
  // --- halo des sources lumineuses, flou de profondeur, image finale
  gl.disable(2929);let M=rt.m,dn=fsp('dn',FDN),upp=fsp('up',FUP),dof=hq>1&&DOF&&!(SX||NX||RX||PM)?1:0;      // les vues guidées sont des schémas : nettes partout
  
  for(i=0;i<5;i++)o=i?M[i-1]:{t:rt.c,w:W,h:H},gl.bindFramebuffer(36160,M[i].f),gl.viewport(0,0,M[i].w,M[i].h),fsq(dn,{c:o.t},{r:[1/o.w,1/o.h],h:i?0:1});
  if(dof)gl.bindFramebuffer(36160,rt.qf),gl.viewport(0,0,M[1].w,M[1].h),fsq(dn,{c:rt.c},{r:[2/W,2/H],h:0});
  gl.enable(3042);gl.blendFunc(1,1);for(i=4;i>0;i--)gl.bindFramebuffer(36160,M[i-1].f),gl.viewport(0,0,M[i-1].w,M[i-1].h),fsq(upp,{c:M[i].t},{r:[1/M[i].w,1/M[i].h]});gl.disable(3042);
  gl.bindFramebuffer(36160,rt.fl);gl.viewport(0,0,W,H);fsq(fsp('tn',FTN),{c:rt.c,b:M[0].t,d:rt.d,k:dof?rt.q:rt.c},{ab,D,zs:NX||SX||RX||PM?0:3.4*z,dof,bo:BO,t:last/1e3%9e3});
  gl.bindFramebuffer(36160,null);fsq(fsp('fx',FXA),{c:rt.l},{r:[1/W,1/H]})}
function cam(d){let k=min(1,d*8);cf=nm(lp(cf,f,k));cu=nm(lp(cu,u,k));vr=nm(cr(cf,cu));let w=cr(vr,cf),r=cr(f,u);vf=nm(ma(cf,w,NX||SX&&!SX.fly?0:-.2));vu=cr(vr,vf);
  E=ad(ma(p,cf,-3.4*z*(1+.3*BO)),ml(w,NX||SX&&!SX.fly?0:1.05*z));       // influx nerveux : caméra à la hauteur du sujet, sans plongée
  SM.splice(0,16,-r[0]*z,-r[1]*z,-r[2]*z,0,u[0]*z,u[1]*z,u[2]*z,0,f[0]*z,f[1]*z,f[2]*z,0,p[0],p[1],p[2],1)}
function ctl(d){let o=(...a)=>a.some(k=>keys[k])|0,jx=cl(o('ArrowRight','KeyD')-o('ArrowLeft','KeyA')+tjx,-1,1),jy=cl(o('ArrowUp','KeyW')-o('ArrowDown','KeyS')+tjy,-1,1),bo=o('ControlLeft','ControlRight','KeyF')|tbo,      // turbo : Ctrl, F ou le bouton ⚡ (pousse aussi vers l'avant)
  th=cl(o('Space')-o('ShiftLeft','ShiftRight','KeyX')+tth+bo,-1,1),zm=cl(o('KeyE','Equal','NumpadAdd')-o('KeyQ','Minus','NumpadSubtract')+tzm,-1,1);
  f=rot(f,u,-jx*1.5*d);let r=nm(cr(f,u));f=nm(rot(f,r,jy*1.2*d));u=cr(r,f);
  if(!reg&&ct<0){ZM=cl(ZM*2**(zm*1.5*d),.35,4);let zt=cl(.22*DM*ZM,.0032,3);z+=(zt-z)*min(1,d*(zt<z?12:4))}else z=cl(z*2**(zm*1.5*d),reg>1&&TG.nd<.03?.0005:.002,ORG?ORG.zm:.4);       // hors des cellules, la taille suit la distance au plus proche obstacle ; − + règlent un facteur
  BO+=((bo&&th>0?1:0)-BO)*min(1,d*5);TH+=(max(0,th)-TH)*min(1,d*7);$('vg').className=BO>.3?'bo':'';
  vel+=((th>0?th*(1+3*BO):th*.5)*z*7-vel)*min(1,d*(4+4*BO));
  for(let n=cl(Math.ceil(abs(vel)*d/(.3*z)),1,6),i=0;i<n;i++)p=ma(p,f,vel*d/n),phys()}       // déplacement par petits pas : même en turbo on ne traverse pas un obstacle fin

// ================= interface =================
const REG=[['Moelle osseuse','Espace de Disse','Neuropile','Myocarde'][CT],'Cytoplasme','Noyau'],RKN=CT>2?{myf:'Myofibrilles',saa:'Sarcomère, bande A',sai:'Sarcomère, bande I',saz:'Sarcomère, strie Z',mem:'Sous le sarcolemme',cyt:'Zone périnucléaire'}:{ais:'Axone, segment initial',axn:'Axone',den:'Dendrite',btn:'Bouton synaptique',cyt:'Soma'},
POI=[[()=>LU&&LU.bbb?'PASSAGE · point de transcytose':'ENTRÉE · puits à clathrine',()=>LU&&LU.bbb?TCY:e0],['Pore nucléaire',()=>ma(Nc,pore()[1],Rn)],['Gène '+G.sy,()=>[0,0,0]],['Nucléole',()=>NOL],['Corps de Cajal',()=>CBP],['Corps de Barr',()=>XI],['Centrosome et Golgi',()=>CS],['Polysomes '+G.sy,()=>PS]]
 .concat(CT>2?[['Disque intercalaire',()=>ma(Cc,A0,Rc+41.5)],['Myofibrilles',()=>ma(Cc,A0,Rc+12)],['Tubule T et dyade',()=>CDY]]:CT>1?[['Segment initial de l\'axone',()=>ma(Cc,dax,Rc+3)],['Bouton synaptique',()=>Cb],['Fente synaptique (notre bouton)',()=>SY[1].cc],['Synapse reçue (épine)',()=>SY[0].cc],['Dendrite apicale',()=>ma(Cc,A0,Rc+7)]]:CT?[['Canalicule biliaire',()=>ma(Cc,cD,Rc-.3)]]:[],[['Vaisseau sanguin',()=>VS[0].A]]),NP=POI.length,FB=[.3,.07,.06],
CDS=G.ex.map(([a,b])=>SEQ.slice(G.up+max(a,G.cs),G.up+max(min(b,G.ce),max(a,G.cs)))).join(''),
fnm=i=>{let f=ft(i);return f<2?['chromatine flanquante','promoteur'][f]:f>4?'aval du gène':f==4?'intron '+(XN[i]+1):f==2?i<G.cs?'5′UTR':'3′UTR':'exon '+(XN[i]+1)},
cp=m=>m<CM?'-'+(CM-m):m<CME?''+(m-CM+1):'*'+(m-CME+1),          // numérotation HGVS c. d'une position de l'ARNm
hg=i=>{if(i<0)return'c.-'+(CM-i);if(i>=G.L)return'+'+(i-G.L+1)+' nt après le site poly(A)';if(FT[i]!=4)return'c.'+cp(i2m(i));
  let k=XN[i],e=G.ex[k][1],d1=i-e+1,d2=G.ex[k+1][0]-i,m=i2m(e);return d1<=d2?'c.'+cp(m-1)+'+'+d1:'c.'+cp(m)+'-'+d2},
cod=i=>{let k=(i2m(i)-CM)/3|0,t=CDS.substr(k*3,3),x=c=>'TCAG'.indexOf(c);
  return' · codon '+(k+1)+' '+t+' ('+'Ala,Arg,Asn,Asp,Cys,Gln,Glu,Gly,His,Ile,Leu,Lys,Met,Phe,Pro,Ser,Thr,Trp,Tyr,Val,Stop'.split(',')['ARNDCQEGHILKMFPSTWYV*'.indexOf('FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'[x(t[0])*16+x(t[1])*4+x(t[2])])]+')'},
mk=$('mk'),cap=$('cap');
let hS,hI,hQ,hM,hB,Q=1,aT=0,aN=0;      // Q : part de la résolution maximale
// barre d'échelle, juste à la distance du vaisseau
function sbar(){let k=fy*cv.clientHeight/2/max(1e-9,dt(sb(p,E),vf)),m=110/k,e=10**floor(Math.log10(m)),v=m/e>=5?5*e:m/e>=2?2*e:e,s=(v>=1?v+' µm':Math.round(v*1e4)/10+' nm');if(LG!=1)s=s.replace('.',',');s=s+'|'+(v*k|0);if(s!=hB){hB=s;let[a,b]=s.split('|'),o=$('sb');o.firstChild.style.width=b+'px';o.lastChild.textContent=a}}
$('inf').onclick=()=>$('inf').classList.toggle('op');
function hud(d){
  let[na,fp]=POI[poi],T=fp(),v=sb(T,E),w=dt(v,vf),x=fx*dt(v,vr),y=fy*dt(v,vu),s,ar;
  if(w>0)x/=w,y/=w;else s=hypot(x,y)||1,x*=9/s,y*=9/s;
  s=max(abs(x),abs(y));ar=s>.84?'→↗↑↖←↙↓↘'[(Math.round(atan2(y,x)/(PI/4))+8)%8]+' ':'';if(s>.84)x*=.84/s,y*=.84/s;if(y>.6&&abs(x)>.3)y=.6;
  mk.style.left=x*50+50+'%';mk.style.top=50-y*50+'%';
  if(sayT>0&&(sayT-=d)<=0)cap.style.opacity=0;
  $('fl').style.opacity=flT>0?(flT-=d)*2:0;
  if((hT-=d)>0)return;hT=.2;
  s=ar+'◎ '+(na.call?na():na)+' · '+fm(ds(T,p));s!=hM&&(mk.textContent=hM=s);mk.className=!reg&&!poi?'go':'';
  s=(ct>=0?ENP?'Endosome précoce':'Vésicule d\'endocytose':ORG?{mit:'Mitochondrie',rer:'Réticulum endoplasmique',gol:'Appareil de Golgi',nol:'Nucléole',myf:'Sarcomère',lys:'Lysosome',dya:'Dyade',icd:'Disque intercalaire'}[ORG.pl||ORG.i]:reg==1&&CT>1?RKN[rk()]:!reg&&LU?RL:REG[reg])+' · vaisseau '+fm(z)+' ('+(z<.0012?'≈ un nucléotide':z<.0031?'≈ diamètre de l\'ADN':z<.009?'≈ une protéine':z<.016?'≈ un nucléosome':z<.036?'≈ un ribosome':z<.08?'≈ une vésicule':z<.16?'≈ un pore nucléaire':z<.3?'≈ un lysosome':z<.7?'≈ largeur d\'une mitochondrie':z<1.6?'≈ une bactérie':'≈ une plaquette')+')';
  if(s!=hS){hS=s;let i=s.indexOf(' · '),e=$('st'),b=document.createElement('b'),j=document.createElement('i');b.textContent=s.slice(0,i);j.textContent=' · ';e.replaceChildren(b,j,s.slice(i+3))}sbar();
  let k;if(ct>=0)k=ENP?'esI':'pit';else if(XK&&I[XK])k=XK;else if(nI&&(!reg||nD<(/mt|nf|sv|ifl|prt|frt/.test(nI.i)?1.5*z+.01:min(8*z+.03,.4))))k=nI.i;else if(ORG)k=(ORG.pl||ORG.i)+'I';else if(!reg){let m=ds(p,Ce)-Re,e=ds(p,e0);k=LU?'tlu':e<.13?'pit':m<.07?'mem':e<.75?'tfr':'ext'}
  else k=reg<2&&rk()!='cyt'?rk():reg<2&&ds(p,Cc)>Rc-.15-z?mdk(p):abs(ds(p,Nc)-Rn+.02)<.2+z?pore()[0]<.12?'npc':reg>1?'lam':'ne':reg<2?'cyt':'nuc';
  k=='myf'&&z<.3&&reg==1&&(k=rk());sn(k);let t=I[k],ti=t[0],tx=t[1],o=reg>1&&ct<0&&(k=='nuc'||k=='spk')&&nuI();if(o)ti=o[0],tx=o[1];let mg=mgH(pinT>0?pinK:o?0:k);if(pinT>0)pinT-=.2,ti='▸ '+pin[0],tx=pin[1];btT();
  ti+tx+mg!=hI&&($('it').textContent=ti,$('ix').textContent=tx,$('im').innerHTML=mg,hI=ti+tx+mg);
  let q='';if(reg>1&&z<.6&&ln(p)<GR){let b=1e9,j=0,i,g=GP.p,e;for(i=0;i<g.length;i++)e=g[i],x=e[0]-p[0],y=e[1]-p[1],w=e[2]-p[2],x=x*x+y*y+w*w,x<b&&(b=x,j=i);
    if(z>=.1)!PM&&sqrt(b)<.6&&(q='<b>'+G.sy+'</b><br>'+'Rétrécissez le vaisseau sous 100 nm pour lire la séquence (Q, − ou molette).');          // avertissement de taille
    else if(sqrt(b)<6*z+.012){i=j-UP;let F=ft(i),o,c,va;s='';
      for(o=-12;o<13;o++)c=SQ(i+o),s+=(CU[i+o]?'<i class="N">‖</i>':'')+'<i class="'+(c||'N')+(o?'':' m')+'">'+(c||'·')+'</i>';
      va=F&&[0,-1,1,-2,2].map(o=>VAR[i+o]||NT[i+o]).find(x=>x);
      q='<b>'+G.sy+' · '+fnm(i)+(F==4&&G.ir?' ('+fkb(G.I[XN[i]].n)+')':'')+(F?' · '+hg(i):'')+(F==3?cod(i):'')+'</b><br>5′ '+s+' 3′'+(va?'<br><u>'+va+'</u>':'')+kmQ(i)}}
  q=q||lqS();q!=hQ&&($('sq').innerHTML=hQ=q)}
// Résolution maximale, en pixels par pixel CSS : un écran très fin n'a pas besoin de tous ses pixels pour ces images douces, et chaque pixel se paie
const mobi=matchMedia('(pointer:coarse)').matches;let QM=()=>min(DPR,max(.5,sqrt((GA?mobi?[8e5,1e6,1.3e6]:[1.2e6,1.5e6,2.1e6]:[1.6e6,2.2e6,3.7e6])[GQ]/max(1,cv.clientWidth*cv.clientHeight))));
// Réglage automatique : une échelle de paliers [niveau, part de la résolution], du plus beau au plus léger. On vise 60 images par seconde.
const QL_=[[2,1],[2,.82],[2,.68],[1,1],[1,.82],[1,.68],[0,1],[0,.82],[0,.68],[0,.55]];
// T : durée moyenne d'une image (ms). s = [palier, meilleur palier permis, images rapides de suite, palier avant la descente, durée avant la descente, cadence bridée, âge de la dernière montée]
// Si trois descentes de suite n'accélèrent rien, la cadence est limitée ailleurs (économie d'énergie, processeur) : on rend la qualité et on n'insiste plus.
function adQ(T,s,forced){let[k,lim,n,k0,T0,cap,up]=s,g=QL_[k][0],last=QL_.length-1;up++;
  if(cap){if(abs(T-cap)<cap*.2)return[k,lim,0,k,0,cap,up];cap=0}
  if(T>20.5){if(!T0)T0=T,k0=k;if(up<4)lim=k+1;       // montée récente trop chère : on ne la retente pas
    if(k-k0>=3&&T0<45&&T>T0*.93)return[k0,lim,0,k0,0,T,9];
    let e=min(last,k+(T>50?3:T>32?2:1));if(forced)while(QL_[e][0]!=g)e--;return e==k?[k,min(lim,k),0,k,0,T,up]:[e,min(lim,e),0,k0,T0,0,up]}
  if(T<17.8&&k>lim&&(!forced||QL_[k-1][0]==g)&&++n>3)return[k-1,lim,0,k,0,0,0];
  if(n>=0&&up>300&&lim>0)lim--,up=9;       // quelques minutes sans accroc : on s'autorise un essai de plus
  return[k,lim,T<17.8?n:0,k,0,cap,up]}
let AQ=0;
function tick(t){if(gen!=GEN)return;let d=min(.05,(t-last)/1e3)||0;last=t;
  if(!AQ||QL_[AQ[0]][0]!=GQ)AQ=[QL_.findIndex(e=>e[0]==GQ),0,0,0,0,0,9],aN=-12,aT=0;
  if(++aN>0)aT+=d;if(aN>39){let k=AQ[0],A=adQ(aT*1e3/aN,AQ,!GA);if(pgs(QL_[A[0]][0]).every(p=>p.ok)){AQ=A;[GQ,Q]=QL_[AQ[0]];if(GA&&k!=A[0])try{localStorage.oc_ga=GQ}catch(e){}}aT=0;aN=k==AQ[0]?0:-12}       // on ne change de niveau qu'une fois ses programmes compilés, en arrière-plan ; après un changement, les premières images (compilation, tampons) ne comptent pas
  if(go&&!NV)AP?apS(d):PM?pmS(d):RX?rxS(d):NX?nxS(d):SX?sxS(d):ct<0?ctl(d):(cine(d),ctl(d));nvT(d);
  sim(d,ln(E)<GR+1.1,ds(E,PS)<4);PM&&pmD();oT();nolT();lamT();vesi(d);bcn();flm();RX&&rxD();NX&&nxD();SX&&sxD();ntD();synT();mgD();[dA.t,dA.j,dA.s,dB,dC.t,dC.j,dC.s,dD,dV,dE,dG,dF,dQa,dQb,dQe,dLm,dLb].forEach(up);DPL.forEach(up);
  cam(d);FG=lp(FG,SX&&SX.Q.bg||ORG&&OTG[ORG.pl||ORG.i]||(reg?TGT[reg]:LU?FB:TGT[0]),min(1,d*2));draw();hud(d);requestAnimationFrame(tick)}
onkeydown=e=>{if(e.target.id=='q')return;keys[e.code]=1;/Arrow|Space/.test(e.code)&&e.preventDefault()};onkeyup=e=>{keys[e.code]=0};
const PT=new Map;let pd0=0,PT0=0;        // mode polymérase : glisser = tourner, pincer = zoomer
cv.onpointerdown=e=>{if(PM||RX||NX||SX)cv.setPointerCapture(e.pointerId),PT.set(e.pointerId,[e.clientX,e.clientY]),PT0=PT.size>1?0:[e.clientX,e.clientY,performance.now()],pd0=0;else go&&!NV&&pick(e)};
cv.onpointermove=e=>{let a=PT.get(e.pointerId),x=e.clientX,y=e.clientY;if(!a||!(PM||RX||NX||SX))return;PT.set(e.pointerId,[x,y]);
  if(PT.size>1){let[q,r]=[...PT.values()],h=hypot(q[0]-r[0],q[1]-r[1])||1;pd0&&(z=cl(z*pd0/h,RX||NX?.0009:SX?SX.Q.zn||.0015:reg>1&&TG.nd<.03?.0005:.003,(RX||NX||SX).zx||.2),RX&&(RX.zt=0),NX&&(NX.zt=0),SX&&(SX.zt=0));pd0=h}else{let M=PM||RX||NX||SX;M.yaw+=(x-a[0])*.006;M.pit=cl(M.pit-(y-a[1])*.006,-1.2,1.2)}};
cv.onpointerup=cv.onpointercancel=e=>{if(e.type=='pointerup'&&SX&&SX.Q.tp&&PT.size==1&&PT0&&hypot(e.clientX-PT0[0],e.clientY-PT0[1])<7&&performance.now()-PT0[2]<600)SX.Q.tp(SX,e.clientX,e.clientY);PT.delete(e.pointerId);pd0=0};       // toucher sans glisser : la vue peut désigner ce qui est sous le doigt (tp)
onwheel=e=>{ct<0&&(reg||SX?(z=cl(z*2**(-e.deltaY*.002),RX||NX?.0009:SX?SX.Q.zn||.0015:reg>1&&TG.nd<.03?.0005:.002,(RX||NX||SX).zx||.4),RX&&(RX.zt=0),NX&&(NX.zt=0),SX&&(SX.zt=0)):ZM=cl(ZM*2**(-e.deltaY*.002),.35,4))};
{let J=$('joy'),n=J.firstChild;
 J.onpointerdown=J.onpointermove=e=>{if(e.type[7]=='d')J.setPointerCapture(e.pointerId);else if(!J.hasPointerCapture(e.pointerId))return;
   let b=J.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1,l=max(1,hypot(x,y));tjx=x/l;tjy=-y/l;n.style.transform=`translate(${tjx*34}px,${-tjy*34}px)`};
 J.onpointerup=J.onpointercancel=e=>{tjx=tjy=0;n.style.transform=''};
 document.querySelectorAll('#bt b').forEach(b=>{let v=+b.dataset.v,k=b.dataset.k;
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);k=='b'?tbo=1:k?tth=v:tzm=v;b.classList.add('on')};b.onpointerup=b.onpointercancel=e=>{k=='b'?tbo=0:k?tth=0:tzm=0;b.classList.remove('on')}});
 $('dst').onclick=()=>{do poi=(poi+1)%POI.length;while(!poi&&reg);hT=0};
}
$('ov').style.display='none';document.body.classList.add('ig');go=1;say(CF.hi,9);
if(GX){reg=2;ct=-1;chV.A=0;chG.n=chR.n=0;seenN=1;poi=2;z=.03;p=ad(ml(WX,.16),ml(t0,-.12));f=nm(ml(p,-1));u=pp(f);cf=f;cu=u;FG=TGT[2].slice();for(let i=min(9e3,G.L/3+600);i-->0;)sim(.1,0,0);say(G.hi,16)}       // gène chargé depuis UCSC : arrivée directe au locus, transcription déjà lancée
cam(1);requestAnimationFrame(tick);
